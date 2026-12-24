// Herdfeuer – Rechenkern: Kosten der Beschwörung, gebundene Dämonen, Druidenrache, Ottagaldr (seit 1.137)
import { P, berechneWerte, runden } from './werte.js';
import { J } from './kampf.js';
import { Y } from './proben.js';
import { talentProbe } from '../seiten/bausteine.js';
import { blutVorrat, blutZahlen } from './blutmagie.js';

/** Untote: Kontrollkosten je Spielrunde und Loyalität (WdZ S. 193) */
export const UNTOTE = {
  leichnam: { name: `Lebender Leichnam`, asp: 3, lo: 10 },
  mumie: { name: `Mumie`, asp: 5, lo: 7 },
  skelett: { name: `Skelett`, asp: 3, lo: 9 },
  tier: { name: `Tierkadaver`, asp: 3, lo: 12 },
  zombie: { name: `Zombie`, asp: 2, lo: 12 },
};
export const istSkelettarius = (n) => /^Skelettarius/i.test(n ?? ``);
/** SKELETTARIUS: 11 AsP, mehrere je 8, Nekromanten je 7; Kontrolle je SR, bei mehreren oder als Nekromant je 2 SR (LC S. 243, WdZ S. 193). */
export function skelettKosten(e, art, n) {
  let nek = P(e, `Nekromant`), z = Math.max(1, n);
  return { asp: z === 1 ? 11 : z * (nek ? 7 : 8), kontrolle: z * UNTOTE[art].asp, sr: nek || z > 1 ? 2 : 1 };
}
/** Dienstkosten: bis 3× 20 % Aufschlag; Höhere Dämonenbindung zwei Drittel, sonst je 3 ZfP* 10 % (höchstens 50 %) (WdZ S. 176, 181). */
export function dienstKosten(e, typ, asp, { bez = 0, zfp = 0 } = {}) {
  if (asp <= 0) return 0;
  let k = asp * (1 + 0.2 * Math.min(3, Math.max(0, bez)));
  k *= typ === 1 && P(e, `Höhere Dämonenbindung`) ? 2 / 3 : 1 - 0.1 * Math.min(5, Math.floor(Math.max(0, zfp) / 3));
  return Math.max(1, runden(k));
}
/** Aus Blutvorrat (falls gewählt), Rest aus eigenen AsP; wirft, wenn es nicht reicht. */
export function beschwoerungZahlen(h, n, blut) {
  let eigen = berechneWerte(h).asp, aus = blut ? Math.min(blutVorrat(h), n) : 0;
  if (n - aus > eigen) throw Error(`Dafür sind ${n} AsP nötig, vorhanden: ${eigen}${blut ? ` und ${blutVorrat(h)} aus Blut` : ``}.`);
  let rest = blut ? blutZahlen(h, n) : n;
  rest > 0 && J(h, `asp`, -rest, !0);
}

// ---------- Dämonenbindung (WdZ S. 181f., 189) ----------
/** Welche Dämonen der Held binden kann: niedere mit I, gehörnte mit II. */
export const bindbar = (e, zauber) => (/^Invocatio maior/i.test(zauber) ? P(e, `Dämonenbindung II`) : /^Invocatio minor/i.test(zauber) ? P(e, `Dämonenbindung I`) || P(e, `Dämonenbindung II`) : !1);
/** Jede Nacht 1W6 AsP oder LeP je gebundenem Dämon. */
export function nachtBindung(h, id, quelle, rnd = Math.random) {
  let d = (h.magie.gebunden ?? []).find((x) => x.id === id);
  if (!d) throw Error(`Der Dämon ist nicht mehr gebunden.`);
  let n = Y(6, rnd), hat = quelle === `blut` ? blutVorrat(h) : berechneWerte(h)[quelle];
  if (hat < n) return { ok: !1, n, text: `${d.name}: ${n} ${quelle === `lep` ? `LeP` : `AsP`} nötig, nur ${hat} vorhanden – der Dämon greift an, wenn nicht anders bezahlt wird (WdZ S. 181).` };
  quelle === `blut` ? (h.magie.blutAsP = hat - n) : J(h, quelle, -n, !0);
  return { ok: !0, n, text: `${d.name}: Bindung für diese Nacht bezahlt, −${n} ${quelle === `lep` ? `LeP` : quelle === `blut` ? `AsP aus Blut` : `AsP`}` };
}

// ---------- Druidenrache (WdZ S. 106) ----------
export function druidenrache(h) {
  if (h.magie.rache) throw Error(`Die Druidenrache wirkt bereits.`);
  let w = berechneWerte(h), plus = Math.max(0, w.lep) + Math.max(0, w.aup) + w.eig.KO + w.eig.CH + w.eig.MU;
  h.magie.rache = { asp: plus, vorher: h.energie.asp ?? null };
  h.energie.asp = w.asp + plus;
  return plus;
}
export function racheZurueck(h) {
  h.energie.asp = h.magie.rache?.vorher ?? null;
  h.magie.rache = null;
}

// ---------- Ottagaldr (SRD S. 72) ----------
/** Bundsänger: Selbstbeherrschung +7; AuP und Erschöpfung kostet es immer, LeP nur bei Gelingen. */
export function bundsaenger(e, t, { lep, rune, hilfe = 0 }, rnd = Math.random) {
  if (!P(e, `Ottagaldr`)) throw Error(`Die Sonderfertigkeit Ottagaldr fehlt.`);
  if (lep > rune) throw Error(`Höchstens ${rune} LeP – so viele RkP* hat die eigene Ottarune.`);
  let r = talentProbe(e, t, `Selbstbeherrschung`, { mod: 7 - hilfe, sf: {} }, rnd);
  return {
    erg: { ...r, titel: `Ottagaldr: Bundsänger`, text: `${r.text} – ${r.ok ? `${lep} LeP gespendet` : `keine LeP gespendet`}, −${lep} AuP, 1 Erschöpfung` },
    aenderung: (h) => { r.ok && J(h, `lep`, -lep); J(h, `aup`, -lep, !0); h.erschoepfung = (h.erschoepfung ?? 0) + 1; },
  };
}
/** Nutznießer: LeP der Mannschaft als AsP, für höchstens RkP* Zauber. */
export function ottaBeginnen(h, lep, rune) {
  if (!P(h, `Ottagaldr`)) throw Error(`Die Sonderfertigkeit Ottagaldr fehlt.`);
  if (lep < 1 || rune < 1) throw Error(`Bitte gespendete LeP und RkP* der eigenen Ottarune angeben.`);
  h.magie.blutAsP = lep;
  h.magie.otta = rune;
}
