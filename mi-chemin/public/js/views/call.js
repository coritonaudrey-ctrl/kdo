/* Appel audio et vidéo directement entre les deux appareils (WebRTC).
 * La mise en relation passe par les fiches chiffrées. */
import { add, all, get, hot, now, patch, session, sync } from "../store.js";
import { Avatar, duo, html, Icon, toast, useEffect, useRef, useState, useTick } from "../ui.js";

const RING = 45_000;
let live = null; // { id, pc, local, remote, video, caller, answered, startedAt }
let redraw = () => {};

async function peer(video) {
  const local = await navigator.mediaDevices.getUserMedia({ audio: true, video: video && { facingMode: "user", width: { ideal: 960 } } });
  const pc = new RTCPeerConnection({ iceServers: [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }] });
  const remote = new MediaStream();
  local.getTracks().forEach((t) => pc.addTrack(t, local));
  pc.ontrack = (e) => { remote.addTrack(e.track); redraw(); };
  pc.onconnectionstatechange = () => {
    if (live?.pc !== pc) return;
    if (pc.connectionState === "connected") live.startedAt ??= Date.now();
    if (pc.connectionState === "failed") { hang(); toast("La connexion directe a échoué. Essayez en passant du Wi-Fi à la 4G, ou l'inverse."); }
    redraw();
  };
  return { pc, local, remote, video };
}
/* On attend les adresses réseau pour n'échanger que deux messages. */
const gathered = (pc) => new Promise((ok) => {
  if (pc.iceGatheringState === "complete") return ok();
  const x = setTimeout(ok, 2500);
  pc.addEventListener("icegatheringstatechange", () => { if (pc.iceGatheringState === "complete") { clearTimeout(x); ok(); } });
});
const denied = () => toast("Autorise le micro et la caméra dans ton navigateur pour appeler.");

export async function callPartner(video) {
  if (live) return;
  live = { starting: true, video, caller: true }; redraw();
  let p;
  try { p = await peer(video); } catch { live = null; redraw(); return denied(); }
  if (!live) return p.local.getTracks().forEach((t) => t.stop());
  live = { ...p, caller: true };
  await p.pc.setLocalDescription(await p.pc.createOffer());
  await gathered(p.pc);
  if (live?.pc !== p.pc) return;
  live.id = add("appel", { etat: "sonne", video, offre: p.pc.localDescription.sdp }, { ring: true });
  hot(180_000); redraw();
}
async function pickUp(c) {
  live = { starting: true, video: c.video, id: c.id }; redraw();
  let p;
  try { p = await peer(c.video); } catch { live = null; redraw(); return denied(); }
  if (!live) return p.local.getTracks().forEach((t) => t.stop());
  live = { ...p, id: c.id };
  await p.pc.setRemoteDescription({ type: "offer", sdp: c.offre });
  await p.pc.setLocalDescription(await p.pc.createAnswer());
  await gathered(p.pc);
  patch(c.id, { etat: "decroche", reponse: p.pc.localDescription.sdp });
  hot(60_000); redraw();
}
function close() {
  live?.pc?.close();
  live?.local?.getTracks().forEach((t) => t.stop());
  live = null; redraw();
}
export function hang() {
  const { id, startedAt } = live ?? {};
  close();
  if (id && get(id)?.etat !== "fini") patch(id, { etat: "fini", offre: null, reponse: null, duree: startedAt ? Math.round((Date.now() - startedAt) / 1000) : 0 });
}

const Video = ({ stream, ...rest }) => {
  const ref = useRef();
  useEffect(() => { if (ref.current.srcObject !== stream) ref.current.srcObject = stream; ref.current.play().catch(() => {}); });
  return html`<video ref=${ref} autoplay playsinline ...${rest}></video>`;
};

export function Call() {
  const [, set] = useState(0);
  redraw = () => set((n) => n + 1);
  useTick(1000);
  const { you } = duo();
  const calls = all("appel");
  const incoming = !live && calls.findLast((c) => c.by !== session.me && c.etat === "sonne" && now() - c.c < RING);
  const mine = live?.id && get(live.id);

  useEffect(() => {
    if (!live?.id || live.starting) return;
    if (mine?.etat === "fini") { close(); toast("Appel terminé."); }
    else if (live.caller && mine?.reponse && !live.answered) {
      live.answered = true;
      live.pc.setRemoteDescription({ type: "answer", sdp: mine.reponse }).catch(hang);
    } else if (live.caller && mine?.etat === "sonne" && now() - mine.c > RING) { hang(); toast(`${you?.nom ?? "Ton amour"} ne répond pas.`); }
  });
  useEffect(() => { if (incoming) { hot(60_000); navigator.vibrate?.([300, 200, 300]); } }, [incoming?.id]);
  useEffect(() => { const bye = () => live && hang(); addEventListener("pagehide", bye); return () => removeEventListener("pagehide", bye); }, []);

  if (incoming) return html`<div class="call" role="dialog" aria-label="Appel entrant"><div class="info"><${Avatar} p=${you} size=${96} /><h2>${you?.nom} t'appelle</h2><p>${incoming.video ? "Appel vidéo" : "Appel audio"}</p></div>
    <div class="bar-call"><button type="button" class="hang" aria-label="Refuser" onClick=${() => patch(incoming.id, { etat: "fini", offre: null })}><${Icon} n="x" size=${28} /></button>
      <button type="button" class="take" aria-label="Décrocher" onClick=${() => pickUp(incoming)}><${Icon} n="phone" size=${28} /></button></div></div>`;
  if (!live) return null;
  const on = live.pc?.connectionState === "connected";
  const toggle = (kind) => { live.local.getTracks().filter((t) => t.kind === kind).forEach((t) => { t.enabled = !t.enabled; }); redraw(); };
  const off = (kind) => live.local?.getTracks().some((t) => t.kind === kind && !t.enabled);
  const s = live.startedAt ? Math.floor((Date.now() - live.startedAt) / 1000) : 0;
  return html`<div class="call" role="dialog" aria-label="Appel en cours">
    ${live.remote && html`<${Video} stream=${live.remote} class="far" />`}
    ${live.video && live.local && html`<${Video} stream=${live.local} class="near" muted />`}
    ${(!on || !live.video) && html`<div class="info"><${Avatar} p=${you} size=${96} /><h2>${you?.nom ?? "Ton amour"}</h2><p class="num" role="status">${on ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : live.starting ? "Micro et caméra…" : mine?.etat === "decroche" ? "Connexion…" : "Ça sonne…"}</p></div>`}
    <div class="bar-call"><button type="button" class=${off("audio") ? "off" : ""} aria-pressed=${!!off("audio")} aria-label="Couper le micro" onClick=${() => live.local && toggle("audio")}><${Icon} n="mic" size=${26} /></button>
      ${live.video && html`<button type="button" class=${off("video") ? "off" : ""} aria-pressed=${!!off("video")} aria-label="Couper la caméra" onClick=${() => live.local && toggle("video")}><${Icon} n="video" size=${26} /></button>`}
      <button type="button" class="hang" aria-label="Raccrocher" onClick=${hang}><${Icon} n="x" size=${28} /></button></div></div>`;
}
