// Herdfeuer – Rechenkern: Voraussetzungen und Werte der Manöver (seit 1.134, WdS S. 59–71, 81, 107f.)
import { effektSumme, P, _n, regelAn, runden, vnWirkungS } from './werte.js';
import { ARSENAL_DATEN } from '../daten/arsenal.js';

const AH = `Anderthalbhänder`, DO = `Dolche`, FE = `Fechtwaffen`, HI = `Hiebwaffen`, IN = `Infanteriewaffen`, KS = `Kettenstäbe`, KW = `Kettenwaffen`, PE = `Peitsche`,
  SA = `Säbel`, SW = `Schwerter`, SP = `Speere`, ST = `Stäbe`, ZF = `Zweihandflegel`, ZH = `Zweihand-Hiebwaffen`, ZS = `Zweihandschwerter/-säbel`, RA = `Raufen`, RI = `Ringen`;

// Erlaubte Kampftalente je Manöver
const TALENTE = {
  'AT:2': [AH, HI, IN, KS, KW, RA, RI, SA, SW, ST, ZF, ZH, ZS],
  'AT:4': [DO, FE, SW, SP],
  'AT:5': [AH, HI, IN, KW, ZF, ZH, ZS],
  'AT:6': [AH, HI, IN, KS, KW, SA, SW, ST, ZF, ZH, ZS],
  'AT:7': [AH, FE, IN, KS, PE, SA, SW, SP, ST],
  'AT:8': [HI, KW, ZF, ZH, ZS],
  'AT:9': [AH, HI, KS, RA, SA, SW, ST],
  'AT:10': [AH, HI, IN, KS, KW, SA, SW, SP, ST, ZF, ZH, ZS],
  'AT:11': [AH, DO, FE, IN, KS, SA, SW, SP, ST],
  'AT:13': [DO, FE, SW, SP],
  'AT:16': [AH, HI, IN, KS, KW, SA, SW, ST, ZF, ZH, ZS],
  'AT:17': [AH, HI, KS, RA, SA, SW, ST],
  'AT:19': [AH, DO, FE, IN, KS, SA, SW, SP, ST],
  'AT:22': [IN, PE, SP, ST],
  'PA:2': [AH, DO, FE, IN, KS, SA, SW, SP, ST],
  'PA:5': [AH, FE, IN, KS, SA, SW, SP, ST],
  'PA:10': [AH, DO, FE, IN, KS, SA, SW, SP, ST],
  'PA:11': [AH, HI, IN, KS, KW, SA, SW, ST, ZF, ZH, ZS],
  'PA:12': [IN, SP, ZS],
};
// Kampftalente, mit denen ein Manöver nicht geht (alle übrigen sind erlaubt)
const NICHT = {
  'AT:1': [KW, PE, ZF, ZH], 'AT:3': [KW, PE, ZF, ZH], 'AT:15': [KW, SP], 'AT:18': [KW, PE, ZF, ZH, ZS], 'AT:23': [KW, ZF],
  'PA:1': [KW, ZF], 'PA:3': [KW, PE, ZF], 'PA:8': [KW, PE, ZF, ZH, ZS],
};
// Mit der SF Halbschwert zusätzlich möglich
const HALB = { 'AT:4': [AH], 'AT:13': [AH], 'AT:7': [ZS], 'AT:22': [ZS], 'PA:5': [ZS] };
const BE4 = [`AT:1`, `AT:3`, `AT:11`, `AT:19`, `AT:21`, `PA:1`, `PA:13`];
const FESTNAGELN = /dreizack|efferdbart|jagdspieß|korspieß|partisane|stoßspeer|wurmspieß/i;

const schildDaten = (e) => ARSENAL_DATEN.schilde.find((n) => n.name === e.kampf.nebenName);
// Buckler, Bock usw. (zugleich Parierwaffen) behindern nicht (WdS S. 70)
export const grosserSchild = (e) => e.kampf.neben === `Schild` && schildDaten(e)?.typ !== `SP`;
/** Finte, Ausfall und Stich mit Schild −2; mit Waffenmeister (Schild) nicht (WdS S. 191) */
export const schildHindert = (e) => grosserSchild(e) && !P(e, `Waffenmeister (Schild)`);
/** Bruchfaktor des geführten Schilds oder der Parierwaffe */
/** Schäfte und Körper aus Holz; Äxte, Beile und Klingenstäbe zählen als Metall */
const HOLZ = /speer|kampfstab|magierstab|wanderstab|zauberstab|\bstab\b|holz(?!fäll|geschäft)|keule|knüppel|dresch|besen|stuhlbein|fackel|bogen|blasrohr|spieß/i,
  KEIN_HOLZ = /axt|beil|flammenschwert|zweililie|eisen|metall|stahl/i;
/** 1.160: Eiszauber machen Waffen spröde: Holz +10, Metall +2 (LC S. 123). `w` fehlt: Schild oder Parierwaffe. Unzerbrechliches bleibt unberührt. */
export function eisBF(h, w = null) {
  if (w && w.bf === null) return 0;
  let n = w ? (w.name ?? ``) : `${h.kampf.nebenName ?? ``} ${schildDaten(h)?.name ?? ``}`,
    holz = w ? !KEIN_HOLZ.test(n) && (HOLZ.test(n) || w.talent === `Stäbe`) : h.kampf.neben === `Schild` && !/metall|stahl|eisen/i.test(n);
  return effektSumme(h, holz ? `bfH` : `bfM`);
}
export const nebenBF = (e) => e.kampf.nebenBf ?? (Number(schildDaten(e)?.bf) || 0);
export function waffenLaenge(w) {
  if (!w) return 0;
  return Number(w.laenge) || ARSENAL_DATEN.nk.find((n) => n.name === w.name)?.laenge || (/P/i.test(w.dk ?? ``) ? 300 : 0);
}

/** Grund, warum ein Manöver mit dieser Waffe nicht geht („“ = erlaubt). */
export function manoeverSperre(e, art, id, waffe, talent, be) {
  let k = `${art}:${id}`,
    t = talent || waffe?.talent || ``,
    schildPA = art === `PA` && e.kampf.neben === `Schild`;
  if (be > 4 && BE4.includes(k)) return `nur bis BE 4 (derzeit ${be})`;
  if (art === `PA` && id === 13)
    return e.kampf.neben === `Schild`
      ? !P(e, `Schildkampf II`) ? `SF Schildkampf II fehlt` : /turmschild/i.test(e.kampf.nebenName ?? ``) ? `nicht mit dem Turmschild` : ``
      : e.kampf.neben === `Parierwaffe` ? (P(e, `Parierwaffen II`) ? `` : `SF Parierwaffen II fehlt`) : `nur mit Schild oder Parierwaffe`;
  // K3: Waffe zerbrechen (WdS S. 71)
  if (k === `PA:4`) return !P(e, `Parierwaffen I`) ? `SF Parierwaffen I fehlt` : e.kampf.neben === `Parierwaffe` && /hakendolch|linkhand|drachenklaue/i.test(e.kampf.nebenName ?? ``) ? `` : `nur mit Hakendolch, Linkhand oder Drachenklaue`;
  // K36: nur eine Hand (WdH S. 261f.)
  if (art === `AT` && id === 21 && e.kampf.neben !== `Parierwaffe`) return `nur mit einer Parierwaffe`;
  if (art === `AT` && id === 24) return e.kampf.neben !== `Schild` ? `nur mit einem Schild` : e.kampf.talente.Raufen ? `` : `Kampftalent Raufen fehlt`;
  if (art === `AT` && id === 20 && waffe && !FESTNAGELN.test(waffe.name)) return `nur mit Dreizack, Jagdspieß, Korspieß, Partisane, Stoßspeer, Wurmspieß, Efferdbart`;
  if (grosserSchild(e) && [`AT:7`, `AT:19`, `AT:22`, `PA:5`].includes(k)) return `nicht mit einem Schild`;
  if (k === `AT:22` && e.kampf.neben === `Parierwaffe`) return `zweihändiger Griff nötig`;
  if (k === `PA:1` && schildPA && grosserSchild(e) && !P(e, `Schildkampf II`)) return `mit Schild nur bei SF Schildkampf II`;
  if (k === `PA:12` && schildPA) return ``;
  if (k === `PA:11` && grosserSchild(e)) return `nicht mit einem großen Schild`;
  if ((k === `AT:18` || k === `PA:8`) && waffenLaenge(waffe) >= 200) return `nicht mit Waffen ab zwei Schritt Länge`;
  if (!t || _n.get(t)?.art !== `NK`) return ``;
  if (schildPA && [`PA:1`, `PA:10`].includes(k)) return ``;
  if (NICHT[k]?.includes(t)) return `nicht mit ${t}`;
  if (TALENTE[k] && !TALENTE[k].includes(t) && !(HALB[k]?.includes(t) && P(e, `Halbschwert`))) return `nicht mit ${t}`;
  if (k === `AT:5` && /nachtwind/i.test(waffe?.name ?? ``)) return `nicht mit dem Nachtwind`;
  return ``;
}

/** Umwandeln ohne +4: Stäbe und Kettenstäbe ab TaW 10 oder zwei Waffen mit Beidhändiger Kampf I (WdS S. 72, 81). */
export function umwandelnFrei(e, talent) {
  return ([ST, KS].includes(talent) && (e.kampf.talente[talent]?.taw ?? 0) >= 10) || (P(e, `Beidhändiger Kampf I`) && e.kampf.neben !== `Schild` && e.kampf.nk.length >= 2);
}

// Zonenzuschläge des Gezielten Schlags (WdS S. 107): Nummer wie in ZONEN
export const ZONEN_ZUSCHLAG = { 0: 4, 1: 6, 2: 4, 3: 4, 4: 6, 5: 2 };
export const ZONEN_WAHL = [[0, `Kopf +4`], [1, `Brust +6`], [2, `Bauch +4`], [3, `Schwertarm +4`], [4, `Schildarm +6`], [5, `Bein +2`]];
export const zonenAbwehr = (z) => (z === 0 ? ` (Gegner-PA um 4 erleichtert)` : z === 1 || z === 2 ? ` (Gegner-PA um 2 erleichtert)` : ``);
/** Aufspalten auf mehrere Gegner: halber Wert +2, bei drei Gegnern (Klingentänzer) ein Drittel des Werts +4. */
export function aufspalten(wert, n, anteil, kampfgespuer) {
  if (kampfgespuer && anteil > 0) return Math.max(6, Math.min(wert + 4 - 6, anteil));
  return n >= 3 ? runden((wert + 4) / 3) : runden(wert / 2) + 2;
}
/** Verteilung der Zufallszonen mit Schild: 12 linkes Bein, 13 Brust, 14 Kopf (WdS S. 107). */
export const zoneMitSchild = (w, zone, e) => (e.kampf.neben === `Schild` && { 12: 5, 13: 1, 14: 0 }[w] !== undefined ? { 12: 5, 13: 1, 14: 0 }[w] : zone);
/** Malus der falschen Hand; Beidhändig und Beidhändiger Kampf II: keiner. */
export const falscheHand = (e) => (vnWirkungS(e, `Beidhändig`) || P(e, `Beidhändiger Kampf II`) ? 0 : P(e, `Beidhändiger Kampf I`) ? 3 : P(e, `Linkhand`) ? 6 : 9);
export const auPJeWunde = (e) => regelAn(e, `AuKampf`);
