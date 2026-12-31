// Herdfeuer – Rechenkern: Kampf vom Pferd (seit 1.156, WdS S. 101–103)
import { P, regelAn, vnWirkungS } from './werte.js';

const ZWEI = [`Infanteriewaffen`, `Stäbe`, `Zweihandflegel`, `Zweihand-Hiebwaffen`, `Zweihandschwerter/-säbel`],
  NIE = [`Ausfall`, `Festnageln`, `Finte`, `Finte + Wuchtschlag`, `Formation`, `Windmühle`, `Tod von Links`, `Doppelangriff`, `zweite Schild-/Parierwaffenparade`],
  KRIEG = [`Binden`, `Entwaffnen`, `Gegenhalten`, `Gezielter Stich`, `Klingensturm`, `Klingenwand`, `Meisterparade`, `Todesstoß`, `Umreißen`, `Waffe zerbrechen`],
  UM = [`Umgewandelte Abwehraktion`, `Umgewandelte Angriffsaktion`];
/** `fuss` = zu Pferd gegen Fußkämpfer, `reiter` = gegen Reiter, sonst zu Fuß */
export const reitet = (h) => (h?.kampf?.reitet && regelAn(h, `Pferd`) ? h.kampf.reitet : ``);
export const zweihaendig = (w) => !!w && ZWEI.includes(w.talent) && !/einhändig/.test(w.fuehrung ?? ``);
/** Zuschläge auf AT und PA mit der Waffe: [Name, Wert][] */
export function reiterMods(h, w, art) {
  let r = reitet(h),
    l = [];
  if (!r || !w || !(art === `AT` || art === `PA`)) return l;
  let k = P(h, `Kriegsreiterei`) ? -1 : -3;
  r === `fuss` && art === `AT` && P(h, `Reiterkampf`) && l.push([`SF Reiterkampf gegen Fußkämpfer (WdS S. 101)`, 3]);
  zweihaendig(w) ? l.push(r === `fuss` && art === `AT` ? [`Zweihandwaffe zu Pferd gegen Fußkämpfer (WdS S. 103)`, -8] : [`Zweihandwaffe zu Pferd (WdS S. 103)`, k]) : h.kampf.neben === `Schild` && l.push([`Schild zu Pferd (WdS S. 103)`, k]);
  return l;
}
/** Kampfrausch: nur Wuchtschlag und darauf aufbauende Manöver; Blutrausch: keine (WdH S. 254, 261) */
const RAUSCH = [`Wuchtschlag`, `Niederwerfen`, `Sturmangriff`, `Hammerschlag`, `Befreiungsschlag`, `Schildspalter`];
export const rauschSperre = (h, name) => {
  let x = h.kampf?.kr?.rausch;
  return !x || name === `keins` ? `` : x === `Blutrausch` ? `im Blutrausch keine Manöver` : RAUSCH.includes(name) || UM.includes(name) ? `` : `im Kampfrausch nicht möglich`;
};
export const rauschTP = (h) => ({ Kampfrausch: 1, Blutrausch: 5 })[h.kampf?.kr?.rausch] ?? 0;
/** 1.164: Angriffe des Reittiers (WdS S. 104): Grund, warum es nicht geht, sonst leer */
export function rossSperre(h, art) {
  let a = h.kampf?.reittier?.ausb;
  if (!h.talente?.Reiten) return `Talent Reiten ist nicht eingetragen.`;
  if (!P(h, `Kriegsreiterei`)) return `${art} braucht die Sonderfertigkeit Kriegsreiterei.`;
  if (art === `Niederreiten`) return [`erprobt`, `geschult`].includes(a) ? `` : `Niederreiten geht nur mit einem erprobten oder geschulten Tier.`;
  return a === `geschult` ? `` : `${art} geht nur mit einem geschulten Tier.`;
}
/** TP beim Niederreiten nach Anlauf (WdS S. 106) */
export const niederreitTP = (schritt) => (schritt <= 5 ? `1W6` : schritt <= 15 ? `2W6` : `2W6+2`);
/** +2 TP mit Hiebwaffen, Säbeln und Schwertern gegen Fußkämpfer */
export const reiterTP = (h, w) => (reitet(h) === `fuss` && P(h, `Reiterkampf`) && [`Hiebwaffen`, `Säbel`, `Schwerter`].includes(w?.talent) ? 2 : 0);
export function reiterSperre(h, name) {
  let r = reitet(h);
  if (!r) return ``;
  if (name === `Sturmangriff`) return `zu Pferd über die Karte „Reiterkampf“`;
  if (NIE.includes(name)) return `zu Pferd nicht möglich`;
  if (KRIEG.includes(name) && !(r === `reiter` && P(h, `Kriegsreiterei`))) return `zu Pferd nur gegen Reiter und mit Kriegsreiterei`;
  return UM.includes(name) && !P(h, `Reiterkampf`) ? `zu Pferd nur mit Reiterkampf` : ``;
}
/** Gezielter Schlag vom Pferd gegen einen Fußkämpfer (WdS S. 110): Zuschlag je Zone, null = nicht möglich */
export const reiterZone = (h, zo) => (reitet(h) !== `fuss` ? 0 : zo === 5 ? null : zo === 2 ? 2 : zo === 0 || zo === 1 ? -2 : 0);
/** Einarmig/Einhändig: was gar nicht geht (WdH S. 261f.) */
export function eineHand(h, w, nebenPA) {
  let vn = [`Einarmig`, `Einhändig`].find((n) => vnWirkungS(h, n) || h.vn?.[n]);
  if (!vn) return ``;
  if (w && (zweihaendig(w) || w.talent === `Bogen`)) return `${vn}: ${w.name || w.talent} braucht beide Hände (WdH S. 261f.).`;
  return nebenPA && (vn === `Einarmig` || nebenPA === `Parierwaffe`) ? `${vn}: ${nebenPA} braucht die zweite Hand (WdH S. 261f.).` : ``;
}
