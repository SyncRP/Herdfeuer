// Herdfeuer – Rechenkern: Zauberzeichen erstellen und aktivieren (seit 1.159; WdZ S. 57–59, SRD S. 61–73)
import { ZAUBERZEICHEN, zeichenSF } from '../daten/zauberzeichen.js';
import { P } from './werte.js';

export const zeichenVon = (n) => ZAUBERZEICHEN.find((z) => z.n === n) ?? null;
/** Kreise gegen Dämonen gehen auch ohne die SF, wenn die Invocatio auf mindestens 7 beherrscht wird (WdZ S. 59) */
export const ohneGrundSF = (h, z) => !!z.ohneSF && !P(h, `Zauberzeichen`) && (h.zauber?.[Object.keys(h.zauber ?? {}).find((n) => n.toLowerCase().startsWith(z.ohneSF.toLowerCase()))]?.zfw ?? 0) >= 7;
export const zeichenKennt = (h, z) => P(h, zeichenSF(z)) && (P(h, z.art === `Rune` ? `Runenkunde` : `Zauberzeichen`) || ohneGrundSF(h, z));
export const zeichenGelernt = (h) => ZAUBERZEICHEN.filter((z) => zeichenKennt(h, z));
/** Ritualkenntnisse, die zu diesem Zeichen passen */
export function zeichenRK(h, z) {
  let l = (h.magie?.rk ?? []).filter((r) => r.rkw != null);
  return z.art === `Rune` ? l.filter((r) => /Runen/i.test(r.name)) : ohneGrundSF(h, z) ? l : l.filter((r) => /Gilden|Alchimi|Kristallomant|Zibilja|Geister binden|Schaman/i.test(r.name));
}
/** Gesamte Komplexität: Zeichen, Zusatzzeichen, Satinavs Siegel, Namenssigillen, Auslöser (halber Aufschlag) */
export const zeichenKomplex = (z, o = {}) => z.k + (z.kFrei ? (o.grund ?? 0) : 0) + (o.zusatz ? 3 : 0) + (z.art === `Rune` ? 0 : (o.dauer ?? 0)) + (o.namen ?? 0) + Math.floor((o.ausloeser ?? 0) / 2);
export const zeichenAsP = (k) => 3 * k;
/** Text mit eingesetzten Werten */
export function zeichenText(z, p, w) {
  let r = Math.round,
    e = { p, w, wh: r(w / 2), ph: r(p / 2), p5: Math.ceil(p / 5), pd: r(p / 3), w2x: 2 * w, p2x: 2 * p };
  return z.w.replace(/\{(\w+)\}/g, (_, k) => e[k]);
}
/** Dauer: Glyphen RkW/2 Tage oder mit Siegel länger, Runen bis zur nächsten Sonnenwende */
export const zeichenDauer = (z, w, dauer = 0) => (z.art === `Rune` ? { text: `bis zur nächsten Sonnenwende`, tage: null } : dauer ? { text: [``, `einen Monat`, `ein Quartal`, `bis zur Wintersonnenwende`][dauer], tage: [0, 30, 90, null][dauer] } : { text: `${Math.max(1, Math.round(w / 2))} Tage`, tage: Math.max(1, Math.round(w / 2)) });
