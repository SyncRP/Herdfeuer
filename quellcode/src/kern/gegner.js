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
export function trefferAuf(g, { tp, sp = !1, tpA = !1, krit = !1, fern = !1, erz = !1, rsF = 1, ws = 0, wPlus = 0, keineWunde = !1, faktor = 1 }) {
  let rs = sp ? 0 : Math.round(gegnerRS(g) * rsF),
    roh = Math.max(0, Math.round((tp - rs) * faktor)),
    // TP(A) gehen voll gegen die Ausdauer, zur Hälfte gegen die LeP (WdS S. 57)
    schaden = tpA ? Math.round(roh / 2) : roh,
    // Erz verwundet schon 2 SP früher (LC S. 123), Pfeile, Stich und Todesstoß senken die Wundschwelle um 2
    w = keineWunde || (g.wr === `keine`) ? 0 : gegnerTrefferWunden(g, schaden + (tpA ? -2 : 0) + (erz && schaden > 0 ? 2 : 0) - (schaden > 0 ? ws : 0), fern || (wPlus > 0 && g.wr === `tier`));
  krit && w > 0 && w++;
  !keineWunde && g.wr !== `keine` && roh > 0 && (w += wPlus);
  let lep = (g.lep ?? g.lepMax) - schaden,
    aupMax = gegnerAupMax(g),
    aup = tpA && aupMax ? Math.max(0, (g.aup ?? aupMax) - roh) : null;
  return { sp: schaden, wunden: w, rs, lep, aup, spA: tpA ? roh : 0, g: { ...g, lep, ...(aup != null ? { aup } : {}), wunden: (g.wunden || 0) + w, aus: lep <= 0 || aup === 0 || !!g.aus } };
}
/** Ausdauer aus dem Bestiarium; 0 = unbekannt oder unerschöpflich */
export const gegnerAupMax = (g) => (typeof g?.aupMax == `number` ? g.aupMax : wesenZahl(gegnerWesen(g)?.aup));
/** Optionale Regel: Abzug bei weniger als ½, ⅓, ¼ der LeP (WdS S. 56); nicht bei Dämonen, Geistern und Untoten */
export function lepAbzug(g, an = !0) {
  let l = g?.lep ?? g?.lepMax, m = g?.lepMax;
  return !an || g?.nieLE || !m || l * 2 >= m ? 0 : l * 4 < m ? 3 : l * 3 < m ? 2 : 1;
}
/** Tiere fliehen bei einem Drittel ihrer LeP, Vögel schon nach dem Verlust eines Drittels (WdS S. 112) */
export function gegnerFlieht(g) {
  let w = gegnerWesen(g), l = g?.lep ?? g?.lepMax;
  if (w?.k !== `tier` || !(l > 0)) return !1;
  return /vogel|adler|falke|geier|rabe|krähe|eule|möwe/i.test(w.n) ? l <= (2 * g.lepMax) / 3 : l <= g.lepMax / 3;
}
/** Größe aus dem Bestiarium: groß → nur Schild oder Ausweichen, sehr groß → nur Ausweichen (WdS S. 111) */
export function gegnerGroesse(g) {
  let t = gegnerWesen(g)?.kampf ?? ``;
  return /sehr groß/i.test(t) ? 2 : /großer Gegner|\bgroß\b/i.test(t) ? 1 : 0;
}
/** Angaben zu Resistenz, Immunität und Verwundbarkeit */
export const gegnerSchutz = (g) => teilen(gegnerWesen(g)?.eig).filter((x) => /resisten|immun|verwundbar|körperlos|formlos/i.test(x));
/** Aktionen, die ein Gegner in dieser Kampfrunde schon verbraucht hat */
export const gegnerAktionen = (g, kr) => (g?.akt?.kr === kr ? g.akt : { kr, at: zauberBelegt(g, kr) > 0 ? 1 : 0, pa: zauberBelegt(g, kr) > 1 ? 1 : 0 });
/** 1.159: Aktionen, die ein laufender Zauber in dieser Kampfrunde belegt (zwei, in der letzten oft nur eine) */
export const zauberBelegt = (g, kr) => { let z = g?.zaubert; return !z || kr > z.kr ? 0 : kr === z.kr ? (z.akt % 2 ? 1 : 2) : 2; };
/** Elementare Nebenwirkung auf einen Gegner (LC S. 123): laufende Wirkung und Proben, die er ablegen muss */
export function elementFolge(element, tp, p = 0) {
  let z = Math.floor(tp / 10),
    boden = (mod) => ({ eig: `KK`, mod, folge: { name: `am Boden`, boden: !0, at: -3, pa: -3, rest: 1 } });
  return {
    Feuer: { eff: { rs: -z, kr: 999 }, proben: [] },
    Eis: { eff: { ersch: z, kr: 999 }, proben: [] },
    Erz: { eff: {}, proben: [boden(Math.floor(tp / 5))], erz: !0 },
    Luft: { eff: { ersch: z, kr: 999 }, proben: [boden(z)] },
    Wasser: { eff: {}, proben: [boden(z), { eig: `KO`, mod: z, folge: { name: `kampfunfähig`, kampfunf: !0, aupWieLep: !0, rest: Math.max(1, p) } }] },
    Humus: { eff: z ? { eig: { n: `KK`, w: -z }, kr: Math.max(1, p) * 100 } : {}, proben: [] },
  }[element] ?? { eff: {}, proben: [] };
}
/** 1.160: dieselben Nebenwirkungen am Helden: was sofort gilt und welche Proben er ablegt (RS-Verlust durch Feuer kommt als eigene Wirkung) */
export function elementHeld(element, tp, p = 0) {
  let z = Math.floor(tp / 10),
    f = elementFolge(element, tp, p);
  return {
    ersch: f.eff.ersch ?? 0,
    effekt: element === `Eis` && tp > 0 ? { name: `Vereiste Waffen`, rest: tp, einheit: `KR`, mods: { bfH: 10, bfM: 2 } } : null,
    humus: element === `Humus` && z > 0 ? { w: -z, sr: Math.max(1, p) } : null,
    proben: f.proben.map((q) => ({ eig: q.eig, mod: q.mod, boden: !!q.folge.boden, rest: q.folge.rest, ...(element === `Luft` && z > 0 ? { schritt: z } : {}) })),
  };
}
/** Wert einer Eigenschaft samt laufender Abzüge (Humus); 0 = unbekannt */
export function gegnerEig(g, e) {
  let w = gegnerEigenschaften(g)[e] || (e === `KO` ? Number(g?.ko) || 0 : 0);
  return w ? w + Object.values(g?.effekte ?? {}).reduce((s, x) => s + (x?.eig?.n === e ? x.eig.w : 0), 0) : 0;
}
/** Eigenschaftsprobe eines Gegners */
export function gegnerProbe(wert, mod, rnd = Math.random) {
  let w = Y(20, rnd);
  return { w, ok: w === 1 || (w !== 20 && w <= wert - mod) };
}
// 1.155: Diese Zauber verletzen ihr Ziel nicht unmittelbar
export const OHNE_SCHADEN_AM_ZIEL = /^(Leidensbund|Ignifugo|Hexenkrallen|Wand aus|Herzschlag ruhe|Kulminatio)/;
/** Wirkung eines gelungenen Zaubers auf Werte des Gegners, soweit die App feste Zahlen kennt. */
export function zauberAufGegner(name, { p = 0, w: zfw = 0, tp = 0, element = ``, mods = {}, dauer = null } = {}) {
  let f = Math.floor,
    k = {
      'Corpofrigo Kälteschock': { at: -4, pa: -4, ini: -4, kr: p },
      'Plumbumbarum schwerer Arm': { at: -p, ini: -p },
      Fesselranken: { at: -f(p / 2), pa: -f(p / 2), fk: -f(p / 2), ini: -f(p / 2) },
      'Große Verwirrung': { fk: -Math.round(p / 4), pa: -Math.round(p / 4), ini: -Math.round(p / 4) },
      // LC: ZfP* gleichmäßig auf AT und PA, bei ungerader Zahl zuerst AT, dazu INI −ZfW
      'Blitz dich find': { at: -Math.ceil(p / 2), pa: -f(p / 2), ini: -zfw, fk: -p },
    }[name] ?? (element ? elementFolge(element, tp, p).eff : Object.fromEntries([`at`, `pa`, `fk`, `ini`, `rs`].filter((x) => mods[x]).map((x) => [x, mods[x]]))),
    je = { Aktionen: 0.5, KR: 1, Minuten: 20, SR: 100, Stunden: 1200, Tage: 9999 }[dauer?.einheit] ?? 1,
    { kr, ...w } = k;
  return { at: 0, pa: 0, fk: 0, ini: 0, rs: 0, ...w, rest: Math.min(999, Math.max(1, Math.ceil(kr ?? (dauer ? dauer.rest * je : 1)))) };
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
export function gegnerAttacke(g, a, { mod = 0, ansage = ``, x = 0, ueberrascht = !1, lage = [], le = !0 } = {}, rnd = Math.random) {
  if (a.auto) return { ok: !0, krit: !1, gluck: !1, patzer: !1, w: null, w2: null, titel: `${g.name}: ${a.n}`, text: `Trifft automatisch (Bestiarium)`, wuerfel: [], schritte: [{ text: `Trifft ohne Attacke-Wurf`, wert: `` }] };
  let s = new RechenSchritte(),
    ans = ansage === `Passierschlag` ? 4 : ansage ? Math.max(0, x) : 0,
    wu = wundAbzug(g);
  s.z(a.fern ? `FK-Wert ${a.n}` : `AT-Wert ${a.n}`, a.at);
  let eff = gegnerEffekt(g, a.fern ? `fk` : `at`);
  wu && s.z(`Wunden (${g.wunden})`, mitVorzeichen(-wu));
  eff && s.z(`Zauberwirkung`, mitVorzeichen(eff));
  let lz = lepAbzug(g, le),
    ma = g.malus || 0,
    li = lage.reduce((z, [, v]) => z + v, 0);
  lz && s.z(`Niedrige LeP`, mitVorzeichen(-lz));
  ma && s.z(`misslungene Ansage davor (WdS S. 59)`, mitVorzeichen(-ma));
  lage.forEach(([t, v]) => s.z(t, mitVorzeichen(v)));
  ueberrascht && s.z(`Ziel überrumpelt`, `+5`);
  ans && s.z(ansage === `Passierschlag` ? `Passierschlag (WdS S. 83)` : `Ansage ${ansage}`, mitVorzeichen(-ans));
  mod && s.z(mod > 0 ? `Erschwernis` : `Erleichterung`, mitVorzeichen(-mod));
  let ziel = a.at - wu + eff - lz - ma + li + (ueberrascht ? 5 : 0) - ans - mod,
    r = w20Wurf(ziel, s, rnd);
  return {
    ...r,
    rest: ziel - r.w,
    titel: `${g.name}: ${a.n}`,
    text: r.krit ? `KRITISCHER TREFFER: Abwehr nur mit halbem Wert, TP verdoppelt` : r.gluck ? `GLÜCKLICHE ATTACKE: Abwehr nur mit halbem Wert` : r.patzer ? `PATZER! Folge nach der Patzertabelle im Meisterschirm` : r.ok ? `GELUNGEN (Wurf ${r.w})` : `DANEBEN (Wurf ${r.w})`,
    wuerfel: [{ w: r.w }, ...(r.w2 != null ? [{ w: r.w2 }] : [])],
    schritte: s.schritte,
  };
}
/** Schaden: beim kritischen Treffer werden Würfel und Waffenzuschlag verdoppelt, die Ansage nicht. */
export function gegnerSchaden(ausdruck, { krit = !1, plus = 0, halbiert = !1 } = {}, rnd = Math.random) {
  let s = new RechenSchritte(),
    l = _i(String(ausdruck || ``).replace(/−/g, `-`), rnd);
  if (!l.ok) throw Error(`Schaden bitte als Würfel oder Zahl eingeben, z. B. 1W6+4.`);
  let tp = l.summe;
  s.z(`Trefferpunkte ${ausdruck} (Würfel: ${l.txt})`, tp);
  krit && ((tp *= 2), s.z(`Kritischer Treffer`, `×2`));
  halbiert ? ((tp = Math.round(tp / 2)), s.z(`Gegenhalten: schlechtere Attacke, halber Schaden ohne Ansage`, `÷2`)) : plus && ((tp += plus), s.z(`Wuchtschlag`, mitVorzeichen(plus)));
  tp = Math.max(0, tp);
  s.z(`= TP`, tp);
  return { tp, txt: l.txt, wuerfel: l.wuerfel ?? [], schritte: s.schritte };
}
/** Parade eines Gegners; „halb“ nach einer 1 des Helden. */
export function gegnerAbwehr(g, { mod = 0, halb = !1, art = `PA`, lage = [], le = !0 } = {}, rnd = Math.random) {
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
  let lz = lepAbzug(g, le),
    ma = g.malus || 0,
    li = lage.reduce((z, [, v]) => z + v, 0);
  lz && s.z(`Niedrige LeP`, mitVorzeichen(-lz));
  ma && s.z(`misslungene Ansage davor (WdS S. 59)`, mitVorzeichen(-ma));
  lage.forEach(([t, v]) => s.z(t, mitVorzeichen(v)));
  let r = w20Wurf(basis - wu + eff - lz - ma + li - mod, s, rnd);
  return { ...r, titel: `${g.name}: ${art === `AW` ? `Ausweichen` : `Parade`}`, text: r.krit ? `GLÜCKLICHE PARADE` : r.patzer ? `PATZER!` : r.ok ? `ABGEWEHRT (Wurf ${r.w})` : `NICHT ABGEWEHRT (Wurf ${r.w})`, wuerfel: [{ w: r.w }, ...(r.w2 != null ? [{ w: r.w2 }] : [])], schritte: s.schritte };
}
/** 1.158: Ein Gegner bindet die Waffe des Helden (WdS S. 67f.): Zuschlag auf die Parade und Gesamt-Ansage danach */
const NICHT_BINDBAR = [`Hiebwaffen`, `Kettenstäbe`, `Kettenwaffen`, `Peitsche`, `Zweihandflegel`, `Zweihand-Hiebwaffen`, `Zweihandschwerter/-säbel`];
export const bindbar = (talent) => !NICHT_BINDBAR.includes(talent);
export function gegnerBinden(ansageHeld = 0, { parierwaffe = !1, ansage = 0 } = {}) {
  let grund = Math.max(4, ansageHeld);
  return { mod: grund + ansage, gesamt: (parierwaffe ? grund : 0) + ansage };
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
  let w = gegnerWesen(g);
  for (let [k, v] of [[`KK`, w?.kk], [`KO`, w?.ko]]) r[k] || (/^\s*\d+\s*$/.test(String(v ?? ``)) && (r[k] = +v));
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
