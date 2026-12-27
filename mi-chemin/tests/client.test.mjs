import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanCode, newCode, openSpace, seal, unseal } from "../public/js/crypto.js";
import { addDays, commonSlots, dayGrid, distanceKm, hm, nextYearly, sunTimes, tzGap, wallToTime } from "../public/js/time.js";
import { BLAGUES, DEFIS, PREFERENCES, QUESTIONS, VILLES } from "../public/js/content.js";

test("le code ouvre le même espace partout, et rien d'autre", async () => {
  const code = newCode();
  assert.equal(cleanCode(` ${code.toLowerCase().replaceAll("-", " ")} `), code);
  assert.equal(cleanCode(code.slice(0, -1)), null);
  const [a, b, c] = await Promise.all([openSpace(code), openSpace(code), openSpace(newCode())]);
  assert.equal(a.id, b.id);
  assert.match(a.id, /^[a-f0-9]{32}$/);
  const box = await seal(a.key, { texte: "à toi 💜" });
  assert.deepEqual(await unseal(b.key, box), { texte: "à toi 💜" });
  await assert.rejects(unseal(c.key, box));
});

test("les heures passent d'un fuseau à l'autre, changements d'heure compris", () => {
  const t = wallToTime("2026-07-14", "20:30", "Europe/Paris");
  assert.equal(new Date(t).toISOString(), "2026-07-14T18:30:00.000Z");
  assert.equal(hm(t, "America/Toronto"), "14:30");
  assert.equal(new Date(wallToTime("2026-03-29", "12:00", "Europe/Paris")).toISOString(), "2026-03-29T10:00:00.000Z");
  assert.equal(new Date(wallToTime("2026-10-25", "00:30", "Europe/Paris")).toISOString(), "2026-10-24T22:30:00.000Z");
  assert.equal(tzGap("Europe/Paris", "Asia/Kolkata", t), 210);
  assert.equal(tzGap("Europe/Paris", "Pacific/Auckland", t), 600);
});

test("les créneaux communs respectent le sommeil et le travail des deux", () => {
  const p = (tz) => ({ ville: { tz }, reveil: "07:30", dodo: "23:30", debut: "09:00", fin: "18:00" });
  const slots = (day) => commonSlots(dayGrid(day, p("Europe/Paris"), p("America/Toronto"))).map((s) => `${hm(s.start, "Europe/Paris")}-${hm(s.end, "Europe/Paris")}`);
  assert.deepEqual(slots("2026-07-14"), []);                 // mardi : 18 h à Montréal = minuit à Paris
  assert.deepEqual(slots("2026-07-18"), ["13:30-23:30"]);    // samedi
  assert.equal(dayGrid("2026-03-29", p("Europe/Paris"), p("Europe/Paris")).length, 46);
});

test("dates, distances et soleil", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(nextYearly("2020-02-29", "2027-01-01"), "2027-03-01");
  assert.equal(nextYearly("2020-05-02", "2026-05-02"), "2026-05-02");
  const v = (n) => VILLES.find((x) => x.nom === n);
  assert.ok(Math.abs(distanceKm(v("Paris"), v("Montréal")) - 5500) < 60);
  const s = sunTimes(Date.UTC(2026, 5, 21), v("Paris"));
  assert.ok(Math.abs(s.rise - 5.8) < 0.4 && Math.abs(s.set - 21.95) < 0.4, JSON.stringify(s));
});

test("le contenu est bien formé", () => {
  assert.equal(new Set(QUESTIONS).size, QUESTIONS.length);
  assert.ok(QUESTIONS.length % 37 !== 0 && QUESTIONS.length > 90);
  assert.ok(BLAGUES.every((b) => b.length === 2 && b[0] && b[1]) && new Set(BLAGUES.map((b) => b[0])).size === BLAGUES.length);
  /* Toute la liste passe avant une répétition : pas et longueur premiers entre eux. */
  const cycle = (n, step) => new Set(Array.from({ length: n }, (_, d) => (d * step) % n)).size === n;
  assert.ok(cycle(BLAGUES.length, 32) && cycle(DEFIS.length, 7) && cycle(QUESTIONS.length, 37));
  assert.ok(PREFERENCES.every((p) => p.length === 2));
  for (const v of VILLES) { assert.ok(v.nom && Math.abs(v.lat) <= 90 && Math.abs(v.lon) <= 180); new Intl.DateTimeFormat("fr", { timeZone: v.tz }); }
});
