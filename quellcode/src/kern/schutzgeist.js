// Herdfeuer – Rechenkern: Vorteil Schutzgeist (seit 1.140, WdH S. 256)
import { J } from './kampf.js';
import { berechneWerte } from './werte.js';
import { eigenschaftsProbe } from './proben.js';
import { talentProbe } from '../seiten/bausteine.js';

export const istPatzer = (erg) => /PATZER/.test(erg.text ?? ``);
const probe = (s, rnd) => (s.art === `eig` ? eigenschaftsProbe : talentProbe)(s.held, s.werte, s.name, s.opt, rnd);
/** Wurf um die eingesetzten AsP senken; auf 1 fällt er dadurch nicht, sonst entstünde ein Glückswurf. */
export const gesenkt = (w, asp) => (w <= 2 ? w : Math.max(2, w - asp));
/**
 * Alle vorhandenen AsP einsetzen: `patzer` abwenden, misslungene Probe `neu` würfeln oder einen `wurf` senken.
 * s = Stand der Probe { art, name, held, werte, opt }, erg = bisheriges Ergebnis.
 */
export function schutzgeist(h, s, erg, weg, nr = 0, rnd = Math.random) {
  let asp = berechneWerte(h).asp, r;
  if (!h.vn?.Schutzgeist) throw Error(`Der Vorteil Schutzgeist fehlt.`);
  if (asp <= 0) throw Error(`Der Schutzgeist braucht mindestens 1 AsP.`);
  if (weg === `patzer`) {
    if (!istPatzer(erg)) throw Error(`Die Probe ist kein Patzer.`);
    r = { ...erg, ok: !1, zwanziger: 0, text: `${s.name}: MISSLUNGEN (Patzer durch den Schutzgeist abgewendet)`, schritte: [...erg.schritte] };
  } else if (weg === `neu`) {
    if (erg.ok) throw Error(`Nur misslungene Proben lassen sich wiederholen.`);
    r = probe(s, rnd);
  } else {
    let w = erg.wuerfel.map((x) => x.w), i = 0;
    w[nr] = gesenkt(w[nr], asp);
    r = probe(s, () => (w[i++ % w.length] - 0.5) / 20);
  }
  let was = { patzer: `Patzer abgewendet`, neu: `Probe wiederholt` }[weg] ?? `Wurf ${erg.wuerfel[nr].w} auf ${gesenkt(erg.wuerfel[nr].w, asp)} gesenkt`;
  r.schritte = [...r.schritte, { text: `Vorteil Schutzgeist (${asp} AsP): ${was}`, wert: `` }];
  weg !== `patzer` && (r.text += ` – Schutzgeist: ${was}`);
  return { erg: r, asp, aenderung: (x) => J(x, `asp`, -asp, !0) };
}
