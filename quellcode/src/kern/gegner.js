// Herdfeuer – Rechenkern: Gegner des Meisters (seit 1.142): Attacke, Schaden, Abwehr, Fähigkeiten, Zauber
import { WESEN } from '../daten/bestiarium.js';
import { _i } from './kampf.js';
import { RechenSchritte, Y, mitVorzeichen } from './proben.js';
import { zauberDaten } from './werte.js';
import { gegnerTrefferWunden, wesenKampfwert, wesenTp, wesenZahl } from './wesen.js';

const zahl = (v) => (v == null || v === `` || !Number.isFinite(Number(v)) ? null : Number(v));
export const wundAbzug = (g) => 2 * (g?.wunden || 0);
// 1.143: Wirkungen von Zaubern auf Gegnern: { id, name, at, pa, fk, ini, rs, rest } – rest in Kampfrunden
export const gegnerEffekt = (g, k) => Object.values(g?.effekte ?? {}).reduce((s, x) => s + (Number(x?.[k]) || 0), 0);
export const gegnerRS = (g) => Math.max(0, (Number(g?.rs) || 0) + gegnerEffekt(g, `rs`));
/** Neue Kampfrunde: Dauer der Effekte zählt herunter; null, wenn sich nichts ändert. */
export function gegnerRunde(g, kr) {
  let l = Object.values(g?.effekte ?? {}).filter(Boolean);
  return l.some((x) => (x.ab ?? kr) < kr) ? l.map((x) => ({ ...x, rest: x.rest - Math.max(0, kr - (x.ab ?? kr)), ab: kr })).filter((x) => x.rest > 0) : null;
}
/** Treffer auf einen Gegner: RS, Wunden, kritischer Treffer; TP(A) zählt zur Hälfte als echter Schaden (WdS S. 57). */
export function trefferAuf(g, { tp, sp = !1, tpA = !1, krit = !1, fern = !1 }) {
  let roh = Math.max(0, tp - (sp ? 0 : gegnerRS(g))),
    schaden = tpA ? Math.round(roh / 2) : roh,
    w = gegnerTrefferWunden(g, tpA ? schaden - 2 : schaden, fern);
  krit && w > 0 && w++;
  let lep = (g.lep ?? g.lepMax) - schaden;
  return { sp: schaden, wunden: w, rs: sp ? 0 : gegnerRS(g), lep, g: { ...g, lep, wunden: (g.wunden || 0) + w, aus: lep <= 0 || !!g.aus } };
}
/** Wirkung eines gelungenen Zaubers auf Werte des Gegners, soweit die App feste Zahlen kennt. */
export function zauberAufGegner(name, { p = 0, tp = 0, element = ``, mods = {}, dauer = null } = {}) {
  let f = Math.floor,
    k = {
      'Corpofrigo Kälteschock': { at: -4, pa: -4, ini: -4, kr: p },
      'Plumbumbarum schwerer Arm': { at: -p, ini: -p },
      Fesselranken: { at: -f(p / 2), pa: -f(p / 2), fk: -f(p / 2), ini: -f(p / 2) },
      'Große Verwirrung': { fk: -Math.round(p / 4), pa: -Math.round(p / 4), ini: -Math.round(p / 4) },
      'Blitz dich find': { fk: -p },
    }[name] ?? (element === `Feuer` ? { rs: -f(tp / 10), kr: 999 } : Object.fromEntries([`at`, `pa`, `fk`, `ini`, `rs`].filter((x) => mods[x]).map((x) => [x, mods[x]]))),
    je = { KR: 1, SR: 100, Stunden: 1200, Tage: 9999 }[dauer?.einheit] ?? 1,
    { kr, ...w } = k;
  return { at: 0, pa: 0, fk: 0, ini: 0, rs: 0, ...w, rest: Math.min(999, Math.max(1, kr ?? (dauer ? dauer.rest * je : 1))) };
}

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
  if (a.auto) return { ok: !0, krit: !1, gluck: !1, patzer: !1, w: null, w2: null, titel: `${g.name}: ${a.n}`, text: `Trifft automatisch (Bestiarium)`, symbole: [{ art: `at`, lbl: `Treffer` }], wuerfel: [], schritte: [{ text: `Trifft ohne Attacke-Wurf`, wert: `` }] };
  let s = new RechenSchritte(),
    ans = ansage ? Math.max(0, x) : 0,
    wu = wundAbzug(g);
  s.z(a.fern ? `FK-Wert ${a.n}` : `AT-Wert ${a.n}`, a.at);
  let eff = gegnerEffekt(g, a.fern ? `fk` : `at`);
  wu && s.z(`Wunden (${g.wunden})`, mitVorzeichen(-wu));
  eff && s.z(`Zauberwirkung`, mitVorzeichen(eff));
  ueberrascht && s.z(`Ziel überrumpelt`, `+5`);
  ans && s.z(`Ansage ${ansage}`, mitVorzeichen(-ans));
  mod && s.z(mod > 0 ? `Erschwernis` : `Erleichterung`, mitVorzeichen(-mod));
  let r = w20Wurf(a.at - wu + eff + (ueberrascht ? 5 : 0) - ans - mod, s, rnd);
  return {
    ...r,
    symbole: [{ art: a.fern ? `fk` : `at`, lbl: r.krit ? `Kritisch` : r.patzer ? `Patzer` : r.ok ? `Treffer` : `Daneben` }],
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
  return { tp, txt: l.txt, wuerfel: l.wuerfel ?? [], schritte: s.schritte };
}
/** Parade eines Gegners; „halb“ nach einer 1 des Helden. */
export function gegnerAbwehr(g, { mod = 0, halb = !1, art = `PA` } = {}, rnd = Math.random) {
  let s = new RechenSchritte(),
    pa = zahl(g.pa) ?? 0,
    wu = wundAbzug(g),
    basis = halb ? Math.round(pa / 2) : pa;
  let eff = gegnerEffekt(g, `pa`);
  s.z(art === `AW` ? `Ausweichen-Wert` : `PA-Wert`, pa);
  halb && s.z(`Glückliche Attacke des Helden: halber Wert`, basis);
  wu && s.z(`Wunden (${g.wunden})`, mitVorzeichen(-wu));
  eff && s.z(`Zauberwirkung`, mitVorzeichen(eff));
  mod && s.z(mod > 0 ? `Erschwernis` : `Erleichterung`, mitVorzeichen(-mod));
  let r = w20Wurf(basis - wu + eff - mod, s, rnd);
  return { ...r, symbole: [{ art: art.toLowerCase(), lbl: r.patzer ? `Patzer` : r.ok ? (art === `AW` ? `Ausgewichen` : `Pariert`) : `Nicht abgewehrt` }], titel: `${g.name}: ${art === `AW` ? `Ausweichen` : `Parade`}`, text: r.krit ? `GLÜCKLICHE PARADE` : r.patzer ? `PATZER!` : r.ok ? `ABGEWEHRT (Wurf ${r.w})` : `NICHT ABGEWEHRT (Wurf ${r.w})`, wuerfel: [{ w: r.w }, ...(r.w2 != null ? [{ w: r.w2 }] : [])], schritte: s.schritte };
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
