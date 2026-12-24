import { abandon, all, connect, keepSession, put, session, status } from "../store.js";
import { Avatar, Field, Form, html, useState } from "../ui.js";
import { cleanCode, newCode } from "../crypto.js";
import { ProfileForm, shareInvite } from "./reglages.js";

export function Arrivee({ done }) {
  const invited = cleanCode(decodeURIComponent(location.hash.match(/^#rejoindre=(.+)/)?.[1] ?? ""));
  const [step, setStep] = useState(invited ? "join" : "start");
  const [created, setCreated] = useState(false);
  const back = async () => { await abandon(); setStep("start"); };
  const wrap = (x) => html`<div class="welcome"><div class="panel"><div class="duskline" aria-hidden="true"><i></i></div>${x}</div></div>`;

  if (step === "start") return wrap(html`<h1>Mi-chemin</h1><p>L'endroit où vous vous retrouvez entre deux retrouvailles. Vos messages, vos appels, vos jeux, vos projets : un espace pour deux, chiffré, sans compte ni publicité.</p>
    <button type="button" class="btn" onClick=${async () => { await connect(newCode()); setCreated(true); setStep("profile"); }}>Créer notre espace</button>
    <button type="button" class="btn quiet" onClick=${() => setStep("join")}>J'ai reçu une invitation</button>`);

  if (step === "join") return wrap(html`<h1>Rejoindre</h1><${Form} submit="Entrer" extra=${html`<button type="button" class="btn danger" style="color:var(--us)" onClick=${() => setStep("start")}>Retour</button>`} save=${async ({ code }) => {
      const c = cleanCode(code.includes("rejoindre=") ? code.split("rejoindre=")[1] : code);
      if (!c) return "Ce code n'est pas complet. Il contient 20 lettres et chiffres.";
      await connect(c);
      if (!status.online) { await abandon(); return "Connexion impossible. Vérifie ton réseau et réessaie."; }
      if (!all("moi").length) { await abandon(); return "Aucun espace ne correspond à ce code. Vérifie-le auprès de ton amour."; }
      setStep("who");
    }}><${Field} label="Code ou lien d'invitation" name="code" autocapitalize="characters" spellcheck="false" defaultValue=${invited ?? ""} placeholder="XXXX-XXXX-XXXX-XXXX-XXXX" /><//>`);

  if (step === "who") {
    const people = all("moi");
    return wrap(html`<h1>${people.length > 1 ? "Qui es-tu ?" : `L'espace de ${people[0]?.nom}`}</h1><div class="stack">
      ${people.length < 2 && html`<button type="button" class="btn" onClick=${() => setStep("profile")}>Je suis son amour</button>`}
      ${people.map((p) => html`<button type="button" class="ev" style="min-height:60px" onClick=${() => { history.replaceState(null, "", "#/"); keepSession(p.id.slice(4)); done(); }}><${Avatar} p=${{ ...p, slot: people.indexOf(p) ? "b" : "a" }} /><b>Je suis ${p.nom}</b><span class="soft">nouvel appareil</span></button>`)}
      <button type="button" class="link" onClick=${back}>Ce n'est pas le bon espace</button></div>`);
  }
  if (step === "profile") return wrap(html`<h1>Et toi ?</h1><${ProfileForm} submit="Continuer" done=${(d) => {
      put("moi", `moi:${session.me}`, d); history.replaceState(null, "", "#/"); keepSession();
      if (created) setStep("invite"); else done();
    }} />`);
  return wrap(html`<h1>Fais-lui une place</h1><p>Envoie ce lien à ton amour. Il contient la clé de votre espace : ne le donne à personne d'autre.</p>
    <code class="code">${session.code}</code><button type="button" class="btn" onClick=${shareInvite}>Partager l'invitation</button>
    <button type="button" class="btn quiet" onClick=${done}>Entrer</button>`);
}
