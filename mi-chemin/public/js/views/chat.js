import { add, addMedia, all, del, get, mediaUrl, now, put, session, status } from "../store.js";
import { Avatar, duo, Empty, html, Icon, Photo, savePhoto, toast, useEffect, useHot, useLayoutEffect, useRef, useState, useTick } from "../ui.js";
import { REACTIONS } from "../content.js";
import { dateIn, dayLabel, hm } from "../time.js";
import { callPartner } from "./call.js";

const readKey = (uid) => `lu:${uid}`;
export function unread() {
  const t = get(readKey(session.me))?.t ?? 0;
  return all("msg").filter((m) => m.by !== session.me && m.c > t).length;
}
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function Voice({ id, dur }) {
  const [src, set] = useState(null);
  useEffect(() => { let on = true; mediaUrl(id).then((u) => on && set(u), () => on && set(false)); return () => { on = false; }; }, [id]);
  if (src === false) return "Message vocal indisponible pour l'instant";
  return html`<audio controls preload="metadata" src=${src || undefined}></audio><small>Vocal, ${mmss(dur)}</small>`;
}

/* Enregistrement vocal, deux minutes au plus. */
function useRecorder(done) {
  const [since, set] = useState(null);
  const ref = useRef(null);
  const stop = (keep) => { if (ref.current) { ref.current.keep = keep; ref.current.rec.stop(); } };
  useEffect(() => () => stop(false), []);
  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const type = ["audio/mp4", "audio/webm;codecs=opus", "audio/ogg"].find((x) => MediaRecorder.isTypeSupported(x));
      const recorder = new MediaRecorder(stream, { mimeType: type, audioBitsPerSecond: 32000 });
      const chunks = [], t0 = Date.now();
      const limit = setTimeout(() => stop(true), 120_000);
      ref.current = { rec: recorder };
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        clearTimeout(limit);
        stream.getTracks().forEach((x) => x.stop());
        const { keep } = ref.current; ref.current = null; set(null);
        const dur = (Date.now() - t0) / 1000;
        if (keep && dur > 0.6) done(new Blob(chunks, { type: recorder.mimeType }), dur);
      };
      recorder.start(); set(t0);
    } catch { toast("Autorise le micro dans ton navigateur pour envoyer un vocal."); }
  };
  return { since, start, stop };
}

export function Chat() {
  useHot(); useTick(1000);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(null);
  const [count, setCount] = useState(80);
  const flow = useRef(), file = useRef(), stick = useRef(true), box = useRef();
  const { me, you, tz } = duo();
  const msgs = all("msg"), shown = msgs.slice(-count), last = msgs.at(-1);
  const seenAt = you ? get(readKey(you.uid))?.t ?? 0 : 0;
  const lastSeen = msgs.findLast((m) => m.by === session.me && m.c <= seenAt)?.id;
  const reacts = new Map();
  for (const r of all("re")) reacts.set(r.m, [...(reacts.get(r.m) ?? []), r]);
  const rec = useRecorder(async (blob, dur) => { const media = await addMedia(blob); post({ genre: "voix", media, dur }); });

  useLayoutEffect(() => { if (stick.current) flow.current.scrollTop = flow.current.scrollHeight; }, [last?.id, reacts.size]);
  useEffect(() => {
    const read = () => { if (document.visibilityState === "visible" && unread()) put("lu", readKey(session.me), { t: Math.max(now(), last.c) }); };
    read();
    document.addEventListener("visibilitychange", read);
    return () => document.removeEventListener("visibilitychange", read);
  }, [last?.id]);

  const post = (d) => { stick.current = true; add("msg", d, { ring: true }); };
  const send = () => {
    if (!text.trim()) return;
    post({ texte: text.trim().slice(0, 8000) });
    setText(""); box.current.style.height = ""; box.current.focus();
  };
  const pick = async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    try { post({ genre: "photo", media: await savePhoto(f) }); } catch { toast("Cette image n'a pas pu être lue. Essaie en JPEG ou PNG."); }
  };
  const react = (m, e) => {
    const id = `re:${m.id}:${session.me}`;
    if (get(id)?.e === e) del(id); else put("re", id, { m: m.id, e });
    setOpen(null);
  };
  const online = you && now() - status.partnerSeen < 60_000;
  let prev;
  return html`<div class="chat"><header class="head">${you && html`<${Avatar} p=${you} />`}
      <h1>${you?.nom ?? "Messages"}<small class="soft">${you ? `${online ? "En ligne" : "Hors ligne"}, ${hm(now(), you.ville.tz)} à ${you.ville.nom}` : "En attente de ton amour"}</small></h1>
      ${you && html`<button type="button" class="ibtn" onClick=${() => callPartner(false)} aria-label="Appel audio"><${Icon} n="phone" /></button>
        <button type="button" class="ibtn" onClick=${() => callPartner(true)} aria-label="Appel vidéo"><${Icon} n="video" /></button>`}</header>
    <div class="flow" ref=${flow} onScroll=${(e) => { const f = e.currentTarget; stick.current = f.scrollHeight - f.scrollTop - f.clientHeight < 80; }}>
      ${!msgs.length && html`<${Empty}>${you ? `Écris le premier message à ${you.nom}.` : "Tu peux déjà écrire : tes messages seront là à son arrivée."}<//>`}
      ${msgs.length > count && html`<button type="button" class="link" style="align-self:center" onClick=${() => { stick.current = false; setCount(count + 200); }}>Messages plus anciens</button>`}
      ${shown.map((m) => {
        const mine = m.by === session.me, day = dateIn(m.c, tz);
        const newDay = !prev || dateIn(prev.c, tz) !== day, gap = prev && prev.by !== m.by;
        prev = m;
        const rs = reacts.get(m.id) ?? [];
        return html`<${Frag} key=${m.id}>${newDay && html`<p class="day">${dayLabel(m.c, tz)}</p>`}
          <div class="msg p-${mine ? me.slot : you?.slot ?? "b"} ${mine ? "mine" : ""} ${gap ? "gap" : ""} ${rs.length ? "reacted" : ""}">
            ${m.genre === "photo" ? html`<div class="bubble pic"><${Photo} id=${m.media} alt=${`Photo de ${mine ? "toi" : you?.nom}`} zoom /></div>
                <button type="button" class="link" style="font-size:.8rem;padding:2px 4px" onClick=${() => setOpen(open === m.id ? null : m.id)}>Réagir</button>`
              : m.genre === "voix" ? html`<div class="bubble"><${Voice} id=${m.media} dur=${m.dur} /></div>
                <button type="button" class="link" style="font-size:.8rem;padding:2px 4px" onClick=${() => setOpen(open === m.id ? null : m.id)}>Réagir</button>`
              : html`<button type="button" class="bubble" aria-expanded=${open === m.id} onClick=${() => !getSelection().toString() && setOpen(open === m.id ? null : m.id)}>${m.texte}</button>`}
            ${rs.length > 0 && html`<span class="reacts">${rs.map((r) => r.e).join("")}</span>`}</div>
          ${open === m.id && html`<div class="tools" style=${{ alignSelf: mine ? "flex-end" : "flex-start" }}>
            ${REACTIONS.map((e) => html`<button type="button" aria-pressed=${rs.some((r) => r.by === session.me && r.e === e)} onClick=${() => react(m, e)} aria-label=${`Réagir ${e}`}>${e}</button>`)}
            <small>${hm(m.c, tz)}${you && tz !== you.ville.tz ? `, ${hm(m.c, you.ville.tz)} à ${you.ville.nom}` : ""}</small>
            ${mine && html`<button type="button" aria-label="Supprimer le message" onClick=${() => confirm("Supprimer ce message pour vous deux ?") && del(m.id)}><${Icon} n="trash" size=${20} /></button>`}</div>`}
          ${m.id === lastSeen && html`<p class="seen">Vu</p>`}<//>`;
      })}</div>
    <div class="compose">
      ${rec.since ? html`<button type="button" class="ibtn" onClick=${() => rec.stop(false)} aria-label="Annuler le vocal"><${Icon} n="trash" /></button>
          <p class="rec num">${mmss((Date.now() - rec.since) / 1000)}</p>
          <button type="button" class="ibtn fill" onClick=${() => rec.stop(true)} aria-label="Envoyer le vocal"><${Icon} n="send" /></button>`
        : html`<button type="button" class="ibtn" onClick=${() => file.current.click()} aria-label="Envoyer une photo"><${Icon} n="photo" /></button>
          <input ref=${file} type="file" accept="image/*" hidden onChange=${pick} />
          <textarea ref=${box} class="bare" rows="1" aria-label="Ton message" placeholder="Ton message" value=${text}
            onInput=${(e) => { setText(e.target.value); e.target.style.height = "auto"; e.target.style.height = `${e.target.scrollHeight + 2}px`; }}
            onKeyDown=${(e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing && matchMedia("(pointer: fine)").matches) { e.preventDefault(); send(); } }}></textarea>
          ${text.trim() ? html`<button type="button" class="ibtn fill" onClick=${send} aria-label="Envoyer"><${Icon} n="send" /></button>`
            : html`<button type="button" class="ibtn" onClick=${rec.start} aria-label="Enregistrer un vocal"><${Icon} n="mic" /></button>`}`}
    </div></div>`;
}
const Frag = ({ children }) => children;
