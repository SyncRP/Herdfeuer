// Herdfeuer – Rechenkern: Auslöser und Ende eines Zustands in einem Satz (seit 1.168)
import { effektListe, zauberDaten, liturgieDaten } from './werte.js';
import { effektText } from './magie.js';

const MUSTER = { lep: /[−-]\d+ LeP|LeP [−-]\d+|\d+ SP(?!\(A\))/, aup: /[−-]\d+ AuP|AuP [−-]\d+|SP\(A\)/, ersch: /Erschöpfung \+|\+\d+ Erschöpfung|\d Erschöpfung/ };
/** letzter Eintrag im Protokoll, der diese Energie gesenkt hat */
function zuletzt(h, k) {
  let x = (h.protokoll ?? []).slice(0, 60).find((p) => (k === `lep` && p.art === `Schaden`) || MUSTER[k].test(p.text ?? ``));
  if (!x) return ``;
  let t = String(x.text ?? ``).replace(/\s+/g, ` `).trim();
  return ` Zuletzt: ${t.length > 70 ? t.slice(0, 69).trim() + `…` : t}.`;
}
const teil = (n, z) => (n < z / 4 ? `¼` : n < z / 3 ? `⅓` : `½`);
/** Text für die Pille: warum besteht der Zustand, wie lange hält er an? */
export function zustandGrund(h, w, text) {
  let t = String(text ?? ``), lep = `${w.lep} von ${w.lepMax} LeP`, m;
  if (/^LeP-Abzug|^GS −/.test(t)) return `${t.startsWith(`GS`) ? t + ` durch niedrige LeP` : `Niedrige Lebensenergie`}: ${lep}, unter ${teil(w.lep, w.lepMax)}.${zuletzt(h, `lep`)} Endet ab ${Math.ceil(w.lepMax / 2)} LeP.`;
  if (/^AuP-Abzug/.test(t)) return `Niedrige Ausdauer: ${w.aup} von ${w.aupMax} AuP, unter ${teil(w.aup, w.aupMax)}.${zuletzt(h, `aup`)} Endet ab ${Math.ceil(w.aupMax / 3)} AuP.`;
  if (/^bricht vor Erschöpfung/.test(t)) return `Erschöpfung ${h.erschoepfung}: Die Überanstrengung ist so hoch wie deine KO.${zuletzt(h, `ersch`)} Endet, sobald Erschöpfung abgebaut ist.`;
  if (/^Überanstrengung/.test(t)) return `Erschöpfung ${h.erschoepfung} liegt über deiner KO.${zuletzt(h, `ersch`)} Endet, wenn du dich ausruhst und die Erschöpfung höchstens so hoch wie die KO ist.`;
  if ((m = t.match(/^(\d+) Zauber aufrecht/))) return `Du hältst ${m[1]} Zauber aufrecht. Endet, wenn du sie unter Magie beendest.`;
  if (/^im (Kampfrausch|Blutrausch)/.test(t)) return `${t.slice(3)}: endet, wenn du ihn auf der Seite Kampf beendest oder der Kampf vorbei ist${/Blut/.test(t) ? `, spätestens bei 0 AuP` : ``}.`;
  if (/^AP-Konto/.test(t)) return `Es sind mehr AP ausgegeben als eingetragen. Endet, wenn die gesamten AP unter Charakter → Abenteuerpunkte stimmen.`;
  if (/handlungsunfähig$/.test(t)) return `${t}: drei Wunden in dieser Zone (WdS S. 108). Endet, wenn dort eine Wunde geheilt ist.`;
  if ((m = t.match(/\(3 Wunden: (.+)\)/))) return /^bewusstlos/.test(t) ? `Drei Wunden: ${m[1]}. Bewusstlos für 1W20 KR (WdS S. 108), je KR 1 LeP Verlust, bis die Wunde versorgt ist.` : `Drei Wunden: ${m[1]}. Endet, wenn dort eine Wunde geheilt ist.`;
  if (/^tot/.test(t)) return `${lep}: tiefer als die KO zulässt.${zuletzt(h, `lep`)}`;
  if (/^LeP ≤ 0/.test(t)) return `${lep}: lebensbedrohlich, ohne Hilfe stirbt der Held.${zuletzt(h, `lep`)} Endet ab 1 LeP.`;
  if (/^kampfunfähig \(LeP/.test(t)) return `Nur noch ${lep}.${zuletzt(h, `lep`)} Endet ab 6 LeP.`;
  if (/^kampfunfähig \(AuP/.test(t)) return `Keine Ausdauer mehr (${w.aup} von ${w.aupMax} AuP).${zuletzt(h, `aup`)} Endet ab 1 AuP.`;
  if ((m = t.match(/^kampfunfähig \((.+)\)$/))) { let x = effektListe(h).find((e) => e.name === m[1]); return x ? effektGrund(x) : t; }
  return t;
}
/** laufender Effekt, Krankheit, Gift oder magischer Gegenstand */
export function effektGrund(x) {
  let woher = x.quelle === `Gegenstand` ? `Magischer Gegenstand` : x.quelle && x.quelle !== `Effekt` ? x.quelle : zauberDaten.has(x.name) ? `Zauber` : liturgieDaten.has(x.name) ? `Liturgie` : `Laufender Effekt`,
    was = effektText(x), n = Number(x.rest),
    einh = n === 1 ? { Tage: `Tag`, Stunden: `Stunde` }[x.einheit] ?? x.einheit : x.einheit,
    ende = x.quelle === `Gegenstand` ? `Wirkt, solange er im Inventar angelegt ist.` : n >= 999 ? `Hält an, bis du ihn beendest.` : n > 0 ? `Hält noch ${n} ${einh ?? `Runden`} an.` : `Hält an, bis du ihn unter „Effekte und Zustände“ beendest.`;
  let grund = [x.von, x.hinweis].map((z) => String(z ?? ``).trim()).filter((z, i, l) => z && l.indexOf(z) === i).join(`. `);
  return `${x.name}: ${x.art && !x.quelle?.startsWith(x.art) ? x.art : woher}${was ? ` (${was})` : ``}.${grund ? ` Auslöser: ${grund.slice(0, 120)}.` : ``} ${ende}`;
}
/** 1.169: Rahmenfarbe eines Effekts – `gut` (nur Boni), `schlecht` (nur Mali), `misch` (beides) oder leer (ohne Werte) */
const HOCH_SCHLECHT = [`be`, `bfH`, `bfM`, `gat`, `gfk`];
export function effektArt(x) {
  let w = Object.entries(x?.mods ?? {}).map(([k, v]) => (HOCH_SCHLECHT.includes(k) ? -1 : 1) * (Number(v) || 0)),
    plus = w.some((v) => v > 0) || !!x?.x2?.length || !!x?.sf?.length || Number(x?.rsSetzen) > 0 || (x?.flags ?? []).some((f) => /^keine.*Mali$/.test(f)),
    minus = w.some((v) => v < 0) || !!x?.halb?.length || !!x?.kampfunf || !!x?.boden || [`Krankheit`, `Gift`].includes(x?.art ?? x?.quelle);
  return plus && minus ? `misch` : plus ? `gut` : minus ? `schlecht` : ``;
}
export const effektRahmen = (x) => ((a) => (a ? ` rahmen-${a}` : ``))(effektArt(x));
/** Rahmen für die Zustandstexte aus berechneWerte; Rausch hat Boni und Mali, aufrechterhaltene Zauber sind keins von beidem */
export const zustandRahmen = (t) => (/^im (Kampf|Blut)rausch/.test(t) ? ` rahmen-misch` : /Zauber aufrecht/.test(t) ? `` : ` rahmen-schlecht`);
