import { exportAll, forget, importAll, get, local, pending, pushOff, pushOn, pushState, put, session, status, wipe, now } from "../store.js";
import { CityField, duo, Field, Form, Head, html, Icon, plural, toast, useEffect, useState } from "../ui.js";
import { dateIn, deviceTz } from "../time.js";

export const inviteUrl = () => `${location.origin}${location.pathname}#rejoindre=${session.code}`;
export async function shareInvite() {
  const text = `Rejoins-moi sur Mi-chemin, notre espace à nous deux :`;
  if (navigator.share) { try { await navigator.share({ title: "Mi-chemin", text, url: inviteUrl() }); return; } catch (e) { if (e.name === "AbortError") return; } }
  try { await navigator.clipboard.writeText(inviteUrl()); toast("Lien copié. Envoie-le à ton amour, et à personne d'autre."); } catch { toast("Copie impossible. Sélectionne le code affiché."); }
}

/* Champs du profil, partagés avec l'écran d'arrivée. */
export function ProfileForm({ p, submit, done }) {
  const [ville, setVille] = useState(p?.ville ?? null);
  const save = async (d) => {
    if (!d.nom) return "Indique ton prénom.";
    if (!ville) return "Choisis ta ville dans la liste proposée.";
    if (!d.reveil || !d.dodo) return "Indique tes heures de réveil et de coucher.";
    await done({ nom: d.nom, ville, reveil: d.reveil, dodo: d.dodo, debut: d.debut, fin: d.fin });
  };
  return html`<${Form} save=${save} submit=${submit}><${Field} label="Prénom ou petit nom" name="nom" maxlength="30" defaultValue=${p?.nom ?? ""} />
    <${CityField} value=${ville} onChange=${setVille} />
    <div class="pair"><${Field} label="Réveil" name="reveil" type="time" defaultValue=${p?.reveil ?? "07:30"} /><${Field} label="Coucher" name="dodo" type="time" defaultValue=${p?.dodo ?? "23:30"} /></div>
    <div class="pair"><${Field} label="Travail ou cours de" name="debut" type="time" defaultValue=${p ? p.debut : "09:00"} /><${Field} label="à" name="fin" type="time" defaultValue=${p ? p.fin : "18:00"} /></div>
    <small>En semaine. Ces heures servent à trouver vos créneaux d'appel. Laisse vide si tu n'as pas d'horaires fixes.</small><//>`;
}

function Notifs() {
  const [st, set] = useState(null);
  const load = () => pushState().then(set, () => set("absent"));
  useEffect(load, []);
  const go = async (f) => { try { await f(); } catch (e) { console.warn(e); toast("Les notifications n'ont pas pu être changées sur cet appareil."); } load(); };
  return html`<section class="card stack"><h2>Notifications</h2>${st === "absent" ? html`<p class="soft">Sur iPhone, ajoute d'abord l'application à l'écran d'accueil (Partager, puis « Sur l'écran d'accueil »), et ouvre-la de là. Sur certains navigateurs, elles n'existent pas.</p>`
    : st === "refuse" ? html`<p class="soft">Tu as bloqué les notifications. Réautorise-les dans les réglages du navigateur.</p>`
    : html`<p class="soft">Une alerte sans détail quand il y a du nouveau : le contenu reste privé, même sur l'écran verrouillé.</p><div><button type="button" class="btn quiet" onClick=${() => go(st === "actif" ? pushOff : pushOn)}>${st === "actif" ? "Désactiver" : "Activer"} sur cet appareil</button></div>`}</section>`;
}

export function Reglages() {
  const { me, you, tz, cfg } = duo();
  const [show, setShow] = useState(false);
  const theme = local("theme") ?? "auto";
  const download = async () => {
    toast("Préparation de la sauvegarde…");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(await exportAll())], { type: "application/json" }));
    a.download = `mi-chemin-${dateIn(now(), tz)}.json`; a.click();
  };
  const restore = async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    try {
      const { added, known } = await importAll(JSON.parse(await f.text()));
      toast(added ? `${plural(added, "élément ajouté", "éléments ajoutés")} pour vous deux` : known ? "Tout était déjà là." : "Ce fichier ne contient rien à importer.");
    } catch (x) { console.warn(x); toast("Ce fichier ne vient pas de Mi-chemin, ou il est abîmé."); }
  };
  const leave = async () => {
    const wait = pending() ? "Attention : des éléments ne sont pas encore envoyés et seront perdus. " : "";
    if (!confirm(`${wait}Déconnecter cet appareil ? Pour revenir, il te faudra le code de l'espace.`)) return;
    await pushOff().catch(() => {}); await forget(); location.replace(location.pathname);
  };
  const destroy = async () => {
    if (prompt("Tout sera effacé du serveur pour vous deux, sans retour possible. Écris EFFACER pour confirmer.") !== "EFFACER") return;
    try { await wipe(); } catch { return toast("Le serveur est injoignable : rien n'a été effacé."); }
    await forget(); location.replace(location.pathname);
  };
  return html`<${Head} title="Réglages" back="#/nous" />
    <div class="cols"><div class="stack"><section class="card stack"><h2>Ton profil</h2><${ProfileForm} p=${me} submit="Enregistrer" done=${(d) => { put("moi", `moi:${session.me}`, d); toast("Profil enregistré"); }} />
          ${me.ville && me.ville.tz !== deviceTz && html`<p class="banner">Ton appareil est réglé sur un autre fuseau que ${me.ville.nom}. En voyage ? Change ta ville pour garder des heures justes.</p>`}</section>
        <section class="card"><h2>Votre couple</h2><${Form} save=${(d) => { put("cfg", "cfg", { depuis: d.depuis || null, devise: d.devise }); toast("C'est noté"); }}>
          <${Field} label="Ensemble depuis le" name="depuis" type="date" max=${dateIn(now(), tz)} defaultValue=${cfg.depuis ?? ""} />
          <${Field} as="select" label="Monnaie" name="devise">${["EUR", "CHF", "CAD", "USD", "GBP", "MAD", "TND", "XOF", "XAF", "JPY"].map((x) => html`<option selected=${x === (cfg.devise ?? "EUR")}>${x}</option>`)}<//><//></section></div>
      <div class="stack"><section class="card stack"><h2>${you ? "Code de votre espace" : "Inviter ton amour"}</h2>
          <p class="soft">${you ? "Garde-le en lieu sûr : il ouvre l'espace sur un nouvel appareil, et personne ne peut le retrouver à votre place." : "Envoie ce lien à une seule personne. Il ouvre tout votre espace."}</p>
          ${show || !you ? html`<code class="code">${session.code}</code>` : html`<div><button type="button" class="btn quiet" onClick=${() => setShow(true)}><${Icon} n="eye" />Afficher le code</button></div>`}
          <div><button type="button" class="btn" onClick=${shareInvite}><${Icon} n="share" size=${20} />Partager le lien</button></div></section>
        <${Notifs} />
        <section class="card stack"><h2>Apparence</h2><div class="chips">${[["auto", "Automatique"], ["clair", "Clair"], ["sombre", "Sombre"]].map(([k, l]) => html`<button type="button" class="chip" aria-pressed=${k === theme} onClick=${() => local("theme", k)}>${l}</button>`)}</div></section>
        <section class="card stack"><h2>Tes données</h2><p class="soft">Tout est chiffré sur ton téléphone avant l'envoi. Le serveur garde des paquets illisibles. ${pending() ? "Des éléments attendent d'être envoyés." : status.online ? "Tout est synchronisé." : "Hors connexion pour l'instant."}</p>
          <div class="row wrap"><button type="button" class="btn quiet" onClick=${download}>Télécharger une copie</button><label class="btn quiet pick">Importer un fichier<input type="file" accept=".json,application/json" onChange=${restore} /></label><button type="button" class="btn quiet" onClick=${leave}>Déconnecter cet appareil</button></div>
          <div><button type="button" class="btn danger" onClick=${destroy}>Effacer l'espace pour vous deux</button></div></section></div></div>`;
}
