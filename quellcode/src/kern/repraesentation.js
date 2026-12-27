// Herdfeuer – Rechenkern: Besonderheiten der Repräsentationen und Metallrüstung (seit 1.135, WdZ S. 16–34, 259, 305–329)
import { anz } from './text.js';
import { P, runden, vnWirkungS, zauberDaten } from './werte.js';
import { eigeneReps } from './proben.js';

/** Repräsentation, in der der Held den Zauber spricht (ohne Angabe: die erste eigene). */
export function zauberRep(e, name) {
  let r = e.zauber?.[name]?.rep || eigeneReps(e)[0] || ``;
  return { rep: r, eigen: eigeneReps(e).includes(r) };
}
const merkmalText = (name) => [].concat(zauberDaten.get(name)?.merkmale ?? []).join(` `).toLowerCase();
const istIllusion = (name) => /illusion/.test(merkmalText(name));
/** Gildenmagische Vorteile bei Spontanen Modifikationen: Zuschläge halbiert, doppelte Zauberdauer −4. */
export const gildenVorteil = (e, r) => r.eigen && (r.rep === `Mag` || (r.rep === `Bor` && eigeneReps(e).includes(`Mag`)));

/** Regeln der Repräsentation für die Spontanen Modifikationen. */
export function spontanRep(e, name) {
  let r = zauberRep(e, name);
  return {
    ...r,
    halbSumme: gildenVorteil(e, r),
    halbEinzeln: r.rep === `Srl` && istIllusion(name),
    doppelBonus: gildenVorteil(e, r) ? 4 : 3,
    reichweite: r.rep === `Bor` ? 7 : 5,
    nichtVerdoppeln: r.rep === `Bor` || r.rep === `Sch`,
    nichtSparen: r.rep === `Bor` || r.rep === `Sch`,
    nichtErzwingen: r.rep === `Sch`,
    erzwHalb: r.rep === `Dru` && r.eigen,
    schelm: r.rep === `Sch`,
  };
}
export const sperreRep = (id, s) => (id === 2 && s.nichtVerdoppeln) || (id === 3 && s.nichtSparen);

export const ZIEL_STUFEN = [`kein Zielen nötig`, `bis 1 Schritt`, `bis 3 Schritt`, `bis 7 Schritt`, `bis 21 Schritt`, `bis 49 Schritt`, `Horizont`];
/** 1.137: ZfP* des UNITATIO-Bundes: je gelungener Probe 1, dazu Beiträge aus „Zauber vereinigen“; zusammen höchstens doppelter ZfW. */
export function bundPunkte(tap, zfw, opt = {}) {
  if (!opt.bund) return 0;
  return Math.max(0, Math.min(2 * zfw, tap + (opt.bundOk || 0) + (opt.bundSF || 0)) - tap);
}
/** Eigener Anteil an den Kosten: gleichmäßig verteilt, der Rest beim Bundführer. */
export const bundAnteil = (k, opt = {}) => (opt.bund && opt.bundN > 0 && k > 0 ? Math.floor(k / (opt.bundN + 1)) + (k % (opt.bundN + 1)) : k);
/** Zuschläge der Repräsentation auf die Zauberprobe: [[Text, Erschwernis], …]. */
export function repProbe(e, name, opt = {}) {
  let r = zauberRep(e, name),
    z = [];
  if (r.rep === `Ach` && opt.kristalle > 0) z.push([`${anz(opt.kristalle, `fehlender Kristall`, `fehlende Kristalle`)} (je +4, WdZ S. 325)`, 4 * opt.kristalle]);
  opt.pforten && z.push([`Verbotene Pforten geöffnet (WdZ S. 33)`, 2]);
  opt.blut && (e.magie?.otta > 0 ? z.push([`Ottagaldr (SRD S. 72)`, 2]) : !opt.blutBesch && z.push([`Blutmagie (WdZ S. 34)`, 2]));
  // 1.137: UNITATIO-Bund – je fremder Repräsentation +1 für den Bundführer (LC S. 265)
  opt.bund && opt.bundFremd > 0 && z.push([`UNITATIO: fremde Repräsentationen im Bund`, opt.bundFremd]);
  // 1.136: Zielschwierigkeiten – je Entfernungsstufe +2, dazu Größe, Sicht und Deckung; Farbenblinde +4 (WdH S. 263, 274)
  if (vnWirkungS(e, `Zielschwierigkeiten`) && opt.zielStufe > 0) {
    z.push([`Nachteil Zielschwierigkeiten: ${ZIEL_STUFEN[opt.zielStufe]}`, 2 * opt.zielStufe]);
    opt.zielMod && z.push([`Größe, Bewegung, Sicht und Deckung des Ziels`, opt.zielMod]);
    vnWirkungS(e, `Farbenblind`) && z.push([`Nachteil Farbenblind beim Zielen`, 4]);
  }
  let m = metallMalus(e);
  m.z && z.push([`Metallrüstung: ${m.faktor}× BE ${String(m.be).replace(`.`, `,`)} (WdZ S. 31)`, m.z]);
  return z;
}
// Magische Nachteile, die an einer Eigenschaft der Probe hängen (WdH S. 260–274)
const EIG_NACHTEIL = { 'Animalische Magie': `KL`, 'Festgefügtes Denken': `IN`, 'Schwache Ausstrahlung': `CH`, 'Zögerlicher Zauberer': `MU` };
export function nachteilProbe(e, probe) {
  let z = [];
  for (let [n, k] of Object.entries(EIG_NACHTEIL)) {
    let st = Number(e.vn?.[n]?.stufe) || 0,
      x = probe.filter((p) => p === k).length;
    st && x && z.push([`Nachteil ${n}${x > 1 ? ` (${k} zweimal)` : ``}`, st * Math.min(2, x)]);
  }
  return z;
}
/** Zauberpatzer: Wilde Magie schon bei zwei Würfen ab 19, Feste Matrix erst mit einem dritten Wurf ab 18. */
export function zauberPatzer(e, wu) {
  let z = wu.filter((w) => w === 20).length;
  if (vnWirkungS(e, `Feste Matrix`)) return z >= 2 && wu.filter((w) => w >= 18).length >= 3;
  if (vnWirkungS(e, `Wilde Magie`)) return wu.filter((w) => w >= 19).length >= 2;
  return z >= 2;
}
/** Ergebnis der Probe an Wilde Magie und Feste Matrix anpassen (WdH S. 251, 274). */
export function patzerAnpassen(e, f, s) {
  let p = zauberPatzer(e, f.wu);
  if (p && f.zwanziger < 2 && f.einsen < 2) {
    (f.ok = !1), (f.tap = 0), (f.text = `PATZER! MISSLUNGEN`);
    s.z(`Nachteil Wilde Magie: zwei Würfe ab 19`, `Patzer`);
  } else if (!p && f.zwanziger >= 2) {
    f.text = `MISSLUNGEN (Doppel-20, dank Fester Matrix kein Patzer)`;
    s.z(`Vorteil Feste Matrix: dritter Wurf unter 18`, `kein Patzer`);
  }
  return p;
}
/** Eigenschaften der Probe: Elfen dürfen einmal, Kristallomanten bei zwei Klugheitswürfen einmal KL durch IN ersetzen. */
export function repEigenschaften(e, t, name, probe) {
  let r = zauberRep(e, name);
  if (!r.eigen) return probe;
  let kl = probe.indexOf(`KL`),
    inn = probe.indexOf(`IN`),
    nKL = probe.filter((x) => x === `KL`).length,
    nIN = probe.filter((x) => x === `IN`).length,
    neu = [...probe];
  if (r.rep === `Elf` && kl >= 0 && nIN < 2 && t.probe.IN > t.probe.KL) neu[kl] = `IN`;
  if (r.rep === `Ach` && nKL >= 2 && t.probe.IN > t.probe.KL) neu[kl] = `IN`;
  if (r.rep === `Ach` && nIN >= 2 && t.probe.KL > t.probe.IN) neu[inn] = `KL`;
  return neu;
}
/** Zuschlag je Folgeversuch: Zauberroutine 0, elfisch 5, sonst 3. */
export const folgeZuschlag = (e, name) => (P(e, `Zauberroutine`) ? 0 : zauberRep(e, name).rep === `Elf` ? 5 : 3);
export const kraftkontrolleMoeglich = (e, name) => P(e, `Kraftkontrolle`) && ![`Elf`, `Ach`, `Sch`].includes(zauberRep(e, name).rep);

/** Grundkosten nach Repräsentation: kristallomantisch ¾, schelmisch ⅔ (WdZ S. 324, 329). */
export function kostenBasisRep(e, name, asp) {
  let r = zauberRep(e, name).rep;
  // 1.160: Schelmenzauber mit eigener Angabe im Liber Cantiones (Sch 4 statt 7)
  if (r === `Sch` && asp === 7 && /^(Juckreiz|Koboldgeschenk|Schabernack|Somnigravis)/.test(name)) return 4;
  return asp > 0 && r === `Ach` ? Math.max(1, runden(asp * 0.75)) : asp > 0 && r === `Sch` ? Math.max(1, runden((asp * 2) / 3)) : asp;
}
/** Endkosten: Hexen zahlen bei Misslingen ein Drittel, Elfen 1 AsP weniger, Kraftkontrolle 1 AsP weniger. */
export function kostenEndeRep(e, name, voll, ok, opt = {}) {
  if (!(voll > 0)) return voll;
  let r = zauberRep(e, name),
    k = voll;
  r.rep === `Elf` && r.eigen && (k = Math.max(1, k - 1));
  opt.kraftkontrolle && kraftkontrolleMoeglich(e, name) && (k = Math.max(1, k - 1));
  return ok ? k : Math.max(1, r.rep === `Hex` ? runden(k / 3) : Math.ceil(k / 2));
}

const OHNE_METALL = /kleidung|gambeson|wattiert|matten|tuch|leder|lindwurm|kurbul|iryan|hartholz|mammut|anaurak|fell|pelz|löwenmähne|stiefel|hose|unterzeug$|kappe|umhang|robe|mantel$|^brustplatte$/i,
  DOCH_METALL = /ketten|eisen|stahl|bronze|ring|metall|platte \(|schuppen/i;
/** Zählt ein Rüstungsteil als metallen? Von Hand gesetzte Angabe geht vor. */
export function istMetall(r) {
  if (typeof r.metall === `boolean`) return r.metall;
  let n = r.name ?? ``;
  return DOCH_METALL.test(n) || !OHNE_METALL.test(n);
}
export function metallBE(e) {
  return (e.kampf?.ruestung ?? []).filter((r) => r.an && istMetall(r)).reduce((s, r) => s + (Number(r.be) || 0) * (/krötenhaut/i.test(r.name ?? ``) ? 0.5 : 1), 0);
}
export const traegtMetall = (e) => (e.kampf?.ruestung ?? []).some((r) => r.an && istMetall(r));
export function metallMalus(e) {
  if (!traegtMetall(e)) return { be: 0, faktor: 0, z: 0 };
  let be = metallBE(e),
    un = vnWirkungS(e, `Unverträglichkeit mit verarbeitetem Metall`),
    af = vnWirkungS(e, `Eisenaffine Aura`),
    faktor = un ? 5 : af ? 1 : 3;
  return { be, faktor, z: un ? Math.max(7, runden(5 * be)) : runden(faktor * be) };
}
