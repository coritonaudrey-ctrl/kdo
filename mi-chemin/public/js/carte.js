/* La carte dessinée : la mer d'un côté, la ville de l'autre, et un cœur pile au milieu de la route. */
import { html } from "./ui.js";
const K = "#3a0d12", R = "#e2453a", W = "#9fd3e0", G = "#ffd166";
export const Carte = ({ ensemble }) => html`<svg class="carte" viewBox="0 14 520 272" aria-hidden="true">
  <path d="M0 0h520v360H0z" fill="#ffe6e2" />
  <path d="M0 0h70q-20 60 10 110q30 50-10 110q-30 60 10 140H0z" fill=${W} />
  <path d="M10 60q14-6 28 0M10 150q14-6 28 0M10 262q14-6 28 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" />
  <path d="M60 250q60-10 110 10t130 30M520 70q-50 20-80 10t-70 30q-30 20-40 0" stroke=${W} stroke-width="13" fill="none" stroke-linecap="round" />
  <g fill="none" stroke=${K}><path d="M70 252q40-40 80 0" stroke-width="3" /><path d="M90 240v14M110 234v20M130 240v14" stroke-width="2" /></g>
  <path d="M44 236l6-60h12l6 60z" fill="#fff" stroke=${K} stroke-width="2" /><path d="M47 210h18l1 10H46zM49 190h14l1 9H48z" fill=${R} />
  <path d="M49 166h14v10H49z" fill=${G} stroke=${K} stroke-width="2" /><path d="M56 158l-8 8h16z" fill=${K} /><path d="M66 171l34-13v26z" fill=${G} opacity=".7" />
  <g fill="#fff" stroke=${K} stroke-width="2" stroke-linejoin="round"><path d="M404 120h70v56h-70zM430 120v-20l9-58 9 58v20zM392 104h16v72h-16zM392 104l8-16 8 16zM470 104h16v72h-16zM470 104l8-16 8 16z" /></g>
  <circle cx="439" cy="138" r="9" fill=${R} stroke=${K} stroke-width="2" /><path d="M428 176v-14q11-14 22 0v14z" fill=${K} />
  <path d="M82 200Q170 120 260 175T432 190" stroke=${K} stroke-width="3.5" fill="none" stroke-dasharray="9 8" stroke-linecap="round" /><circle cx="82" cy="200" r="7" fill=${K} /><circle cx="432" cy="190" r="7" fill=${K} />
  <g class="beat"><path d="M260 222c-36-26-62-45-62-72 0-17 13-30 30-30 13 0 24 8 32 19 8-11 19-19 32-19 17 0 30 13 30 30 0 27-26 46-62 72z" fill=${ensemble ? G : R} stroke=${K} stroke-width="3" /><path d="M219 146q4-12 16-12" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" /></g>
</svg>`;
