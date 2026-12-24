// Herdfeuer – Rechenkern: Gegner des Meisters (seit 1.142): Attacke, Schaden, Abwehr, Fähigkeiten, Zauber
import { WESEN } from '../daten/bestiarium.js';
import { _i } from './kampf.js';
import { RechenSchritte, Y, mitVorzeichen } from './proben.js';
import { zauberDaten } from './werte.js';
import { wesenKampfwert, wesenTp, wesenZahl } from './wesen.js';

const zahl = (v) => (v == null || v === `` || !Number.isFinite(Number(v)) ? null : Number(v));
export const wundAbzug = (g) => 2 * (g?.wunden || 0);

/** Eintrag im Bestiarium; auch für ältere Gegner und nummerierte Kopien („Wolf 2“). */
export function gegnerWesen(g) {
  let n = g?.wesen || g?.name || ``;
  return WESEN.find((w) => w.n === n) ?? WESEN.find((w) => w.n === n.replace(/\s+\d+$/, ``)) ?? null;
}
/** „1W6+3 (+Gift)“ → Würfel, TP(A), SP ohne Rüstung, Zusatz */
export function tpZerlegen(tp) {
  let roh = String(tp ?? ``).trim(),
    wurf = wesenTp(roh.replace(/−/g, `-`)),
    rest = roh.replace(/−/g, `-`).replace(/\s*(TP\(A\)|\(A\)|\bSP\b)/g, ``).replace(/\s/g, ``) === wurf ? `` : roh;
  return { tp: wurf, tpA: /\(A\)/.test(roh), sp: /\bSP\b/.test(roh), zusatz: rest };
}
/** Alle Angriffe eines Gegners. Der Hauptangriff nimmt AT und TP aus dem Gegnerblatt (dort änderbar). */
export function gegnerAngriffe(g) {
  let w = gegnerWesen(g),
    roh = w?.at ?? [],
    haupt = Math.max(0, roh.findIndex((x) => wesenTp(x[3]))),
    l = roh.map((x, i) => {
      let t = tpZerlegen(x[3]),
        auto = /automatisch/i.test(String(x[2])),
        rein = auto || /^\d+(\/\d+)?$/.test(String(x[2])) || x[2] === `—`;
      // AT-Angaben wie „20–RS“ stehen als Hinweis dabei
      rein || (t.zusatz = [t.zusatz, `AT laut Bestiarium: ${x[2]}`].filter(Boolean).join(` · `));
      return { ...(auto ? { auto } : {}), n: x[0], dk: x[1] && x[1] !== `—` ? x[1] : ``, at: i === haupt ? (zahl(g.at) ?? 0) : wesenKampfwert(w, x[2]), ...t, tp: i === haupt && g.tp ? g.tp : t.tp };
    });
  if (!l.length) l.push({ n: `Angriff`, dk: ``, at: zahl(g.at) ?? 0, ...tpZerlegen(g.tp) });
  wesenZahl(w?.fk) > 0 && l.push({ n: `Fernkampf`, dk: ``, at: wesenZahl(w.fk), tp: ``, tpA: !1, sp: !1, zusatz: `Schaden nach Waffe`, fern: !0 });
  return l;
}
function w20Wurf(ziel, s, rnd) {
  let w = Y(20, rnd),
    w2 = w === 1 || w === 20 ? Y(20, rnd) : null,
    best = w2 != null && w2 !== 20 && w2 <= ziel;
  (s.z(`= Zielwert`, ziel), s.z(`Wurf (W20)`, w), w2 != null && s.z(`Bestätigungswurf (W20)`, w2));
  return { w, w2, ok: w === 1 || (w !== 20 && w <= ziel), krit: w === 1 && best, gluck: w === 1, patzer: w === 20 && !best };
}
/** Attacke eines Gegners. mod und Ansage erschweren (positiv), „ueberrascht“ erleichtert um 5 (WdS S. 78). */
export function gegnerAttacke(g, a, { mod = 0, ansage = ``, x = 0, ueberrascht = !1 } = {}, rnd = Math.random) {
  if (a.auto) return { ok: !0, krit: !1, gluck: !1, patzer: !1, w: null, w2: null, titel: `${g.name}: ${a.n}`, text: `Trifft automatisch (Bestiarium)`, wuerfel: [], schritte: [{ text: `Trifft ohne Attacke-Wurf`, wert: `` }] };
  let s = new RechenSchritte(),
    ans = ansage ? Math.max(0, x) : 0,
    wu = wundAbzug(g);
  s.z(a.fern ? `FK-Wert ${a.n}` : `AT-Wert ${a.n}`, a.at);
  wu && s.z(`Wunden (${g.wunden})`, mitVorzeichen(-wu));
  ueberrascht && s.z(`Ziel überrumpelt`, `+5`);
  ans && s.z(`Ansage ${ansage}`, mitVorzeichen(-ans));
  mod && s.z(mod > 0 ? `Erschwernis` : `Erleichterung`, mitVorzeichen(-mod));
  let r = w20Wurf(a.at - wu + (ueberrascht ? 5 : 0) - ans - mod, s, rnd);
  return {
    ...r,
    titel: `${g.name}: ${a.n}`,
    text: r.krit ? `KRITISCHER TREFFER: Abwehr nur mit halbem Wert, TP verdoppelt` : r.gluck ? `GLÜCKLICHE ATTACKE: Abwehr nur mit halbem Wert` : r.patzer ? `PATZER!` : r.ok ? `GELUNGEN (Wurf ${r.w})` : `DANEBEN (Wurf ${r.w})`,
    wuerfel: [{ w: r.w }, ...(r.w2 != null ? [{ w: r.w2 }] : [])],
    schritte: s.schritte,
  };
}
/** Schaden: beim kritischen Treffer werden Würfel und Waffenzuschlag verdoppelt, die Ansage nicht. */
export function gegnerSchaden(ausdruck, { krit = !1, plus = 0 } = {}, rnd = Math.random) {
  let s = new RechenSchritte(),
    l = _i(String(ausdruck || ``).replace(/−/g, `-`), rnd);
  if (!l.ok) throw Error(`Schaden bitte als Würfel oder Zahl eingeben, z. B. 1W6+4.`);
  let tp = l.summe;
  s.z(`Trefferpunkte ${ausdruck} (Würfel: ${l.txt})`, tp);
  krit && ((tp *= 2), s.z(`Kritischer Treffer`, `×2`));
  plus && ((tp += plus), s.z(`Wuchtschlag`, mitVorzeichen(plus)));
  tp = Math.max(0, tp);
  s.z(`= TP`, tp);
  return { tp, schritte: s.schritte };
}
/** Parade eines Gegners; „halb“ nach einer 1 des Helden. */
export function gegnerAbwehr(g, { mod = 0, halb = !1 } = {}, rnd = Math.random) {
  let s = new RechenSchritte(),
    pa = zahl(g.pa) ?? 0,
    wu = wundAbzug(g),
    basis = halb ? Math.round(pa / 2) : pa;
  s.z(`PA-Wert`, pa);
  halb && s.z(`Glückliche Attacke des Helden: halber Wert`, basis);
  wu && s.z(`Wunden (${g.wunden})`, mitVorzeichen(-wu));
  mod && s.z(mod > 0 ? `Erschwernis` : `Erleichterung`, mitVorzeichen(-mod));
  let r = w20Wurf(basis - wu - mod, s, rnd);
  return { ...r, titel: `${g.name}: Abwehr`, text: r.krit ? `GLÜCKLICHE PARADE` : r.patzer ? `PATZER!` : r.ok ? `ABGEWEHRT (Wurf ${r.w})` : `NICHT ABGEWEHRT (Wurf ${r.w})`, wuerfel: [{ w: r.w }, ...(r.w2 != null ? [{ w: r.w2 }] : [])], schritte: s.schritte };
}
const teilen = (t) => String(t ?? ``).split(/[,;]\s*(?![^()]*\))/).map((x) => x.trim()).filter(Boolean);
/** Kampfregeln und besondere Eigenschaften einzeln */
export function gegnerFaehigkeiten(g) {
  let w = gegnerWesen(g);
  return w ? { kampf: teilen(w.kampf), eig: teilen(w.eig), hinweis: w.hinweis ?? ``, quelle: w.q ?? `` } : { kampf: [], eig: [], hinweis: ``, quelle: `` };
}
export function gegnerEigenschaften(g) {
  let t = String(gegnerWesen(g)?.eigw ?? ``),
    r = {};
  for (let m of t.matchAll(/\b(MU|KL|IN|CH|FF|GE|KO|KK)\s*(\d+)/g)) r[m[1]] = +m[2];
  return r;
}
// Doppelbuchstaben zusammenziehen: das Bestiarium schreibt „Dupplicatus“, der Katalog „Duplicatus“
const glatt = (x) => x.toLowerCase().replace(/[^a-zäöüß]/g, ``).replace(/(.)\1/g, `$1`);
export function zauberFinden(name) {
  let n = glatt(name);
  return n ? ([...zauberDaten.values()].find((z) => glatt(z.name) === n) ?? [...zauberDaten.values()].find((z) => glatt(z.name).startsWith(n)) ?? null) : null;
}
/** „Zauber: Armatrutz 10, Blitz dich 12, Flüche.“ → Liste mit ZfW und Eintrag im Zauberkatalog */
export function gegnerZauber(g) {
  let m = /Zauber: ([^.;]*(?:;(?= ?[A-ZÄÖÜ][^;.]* \d)[^.;]*)*)/.exec(gegnerWesen(g)?.hinweis ?? ``);
  return m ? teilen(m[1]).map((x) => /^(.*?)\s+(\d+)$/.exec(x)).filter(Boolean).filter((x) => !/^alle |bis [A-H]$/.test(x[1])).map((x) => ({ n: x[1], zfw: +x[2], kat: zauberFinden(x[1])?.name ?? null })) : [];
}
