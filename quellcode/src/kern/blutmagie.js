// Herdfeuer – Rechenkern: Blutmagie (seit 1.136, WdZ S. 33f., 134, 167)
import { P, runden, zauberDaten } from './werte.js';
import { J } from './kampf.js';
import { RechenSchritte, Y, mitVorzeichen } from './proben.js';
import { zauberRep } from './repraesentation.js';
import { probe3W20, talentProbe } from '../seiten/bausteine.js';

/** Quelle, Anteil der LE, der zu AsP wird. */
export const BLUTQUELLEN = {
  eigen: { name: `eigenes Blut`, anteil: 1 },
  tier: { name: `Tieropfer`, anteil: 0.1 },
  donarium: { name: `Tieropfer als Paraphernalium oder Donarium`, anteil: 0.2 },
  dolch: { name: `Tieropfer mit Opferdolch oder Opferkeule`, anteil: 0.5 },
  person: { name: `intelligentes Lebewesen`, anteil: 0.5 },
  zauberer: { name: `Zauberkundiger`, anteil: 1 },
};
export const hatOpferdolch = (e) => (e.magie?.rituale ?? []).some((r) => /^Opfer(dolch|keule)/i.test(r.name ?? ``));
export const blutVorrat = (e) => Math.max(0, Number(e.magie?.blutAsP) || 0);

const merkmale = (n) => [].concat(zauberDaten.get(n)?.merkmale ?? []).join(` `);
/** Beschwörungszauber: Blutmagie erschwert dort die Kontrolle, nicht die Anrufung. */
export const istBeschwoerung = (n) => /Beschwörung/.test(merkmale(n)) && !/Antimagie/.test(merkmale(n));
/** Blutmagie wirkt nur bei Ritualen, Beschwörungen und borbaradianischen Zaubern (WdZ S. 33, 259). */
export const blutErlaubt = (e, n) => e.magie?.otta > 0 || istBeschwoerung(n) || /^(Chimaeroform|Stein wandle|Staub wandle|Skelettarius|Totes handle)/i.test(n) || zauberRep(e, n).rep === `Bor`;
/** Mehrkosten eines Blutrituals: 5 %, mindestens 2 AsP. */
export const blutAufschlag = (asp, e) => (asp > 0 && !(e?.magie?.otta > 0) ? Math.max(2, runden(asp * 0.05)) : 0);

/** Probe auf MU/MU/KK mit Ritualkenntnis, sonst Selbstbeherrschung +7. */
export function blutRitual(e, t, w, rnd = Math.random) {
  if (!P(e, `Blutmagie`)) throw Error(`Die Sonderfertigkeit Blutmagie fehlt.`);
  let q = BLUTQUELLEN[w.quelle], lep = Math.max(0, Math.round(w.lep || 0)), eigen = w.quelle === `eigen`;
  if (!lep) throw Error(eigen ? `Bitte angeben, wie viele LeP eingesetzt werden.` : `Bitte die Lebensenergie des Opfers angeben.`);
  let a = new RechenSchritte(),
    rk = (e.magie?.rk ?? []).filter((r) => r.rkw !== null && r.rkw !== undefined).sort((x, y) => y.rkw - x.rkw)[0], r;
  if (rk) {
    let probe = [`MU`, `MU`, `KK`], mod = eigen ? lep : 0;
    a.z(`${rk.name} (RkW)`, rk.rkw);
    mod && a.z(`eingesetzte eigene LeP`, mitVorzeichen(mod));
    let x = probe3W20(probe, probe.map((k) => t.probe[k]), rk.rkw, mod, a, rnd);
    r = { ok: x.ok, text: x.text, wuerfel: x.wu.map((v, i) => ({ w: v, eig: probe[i] })) };
  } else {
    if (!e.talente?.Selbstbeherrschung) throw Error(`Ohne Ritualkenntnis ist eine Selbstbeherrschungs-Probe nötig, das Talent fehlt.`);
    let x = talentProbe(e, t, `Selbstbeherrschung`, { mod: 7, sf: {} }, rnd);
    a.schritte.push(...x.schritte);
    r = { ok: x.ok, text: x.text, wuerfel: x.wuerfel };
  }
  let asp = 0, sp = 0;
  if (r.ok) {
    asp = runden(lep * q.anteil);
    a.z(`${q.name}: ${lep} LeP × ${String(q.anteil).replace(`.`, `,`)}`, `${asp} AsP`);
    if (eigen) {
      let z = Y(6, rnd);
      sp = lep + z;
      a.z(`zusätzlicher Blutverlust 1W6`, `${z} SP`);
    }
  }
  return {
    erg: { titel: `Blutmagie: ${q.name}`, ok: r.ok, text: `Blutmagie: ${r.text}${r.ok ? ` – ${asp} AsP aus Blut${sp ? `, −${sp} LeP` : ``}` : ``}`, wuerfel: r.wuerfel, schritte: a.schritte },
    asp, sp,
    aenderung: (h) => { sp && J(h, `lep`, -sp); asp && (h.magie.blutAsP = blutVorrat(h) + asp); },
  };
}
/** Kosten zuerst aus dem Blutvorrat zahlen; gibt zurück, was an eigenen AsP bleibt. */
export function blutZahlen(h, n, hand = !1, rnd = Math.random) {
  // 1.137: Ottagaldr – jeder Zauber 1W6 AsP mehr und 2 Erschöpfung, höchstens RkP* Zauber (SRD S. 72)
  let otta = !hand && h.magie.otta > 0;
  otta && ((n += Y(6, rnd)), (h.erschoepfung = (h.erschoepfung ?? 0) + 2));
  let b = Math.min(blutVorrat(h), n);
  h.magie.blutAsP = blutVorrat(h) - b;
  otta && --h.magie.otta < 1 && (h.magie.blutAsP = 0);
  return n - b;
}
