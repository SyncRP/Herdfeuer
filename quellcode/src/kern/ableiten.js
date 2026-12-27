// Herdfeuer – Rechenkern: ein unbekanntes Talent von einem verwandten ableiten (WdS S. 13f., seit 1.164)
import { ERSATZ_TALENTE } from '../daten/ersatztalente.js';
import { P, runden, talentDaten } from './werte.js';

/** Bekannte Ersatztalente mit Zuschlag: [{ n, z, hinweis, sf }], das beste zuerst */
export function ersatzFuer(held, name) {
  let gruppe = talentDaten.get(name)?.gruppe,
    sf = gruppe === `Handwerk` && P(held, `Meister der Improvisation`) ? `Meister der Improvisation` : /^Wissen/.test(gruppe ?? ``) && P(held, `Nandusgefälliges Wissen`) ? `Nandusgefälliges Wissen` : ``;
  return (ERSATZ_TALENTE[name] ?? [])
    .filter(([n]) => held.talente?.[n])
    .map(([n, z, hinweis = ``]) => ({ n, z: sf ? runden(z / 2) : z, hinweis, sf }))
    .sort((a, b) => held.talente[b.n].taw - b.z - (held.talente[a.n].taw - a.z));
}
/** Mindestzuschlag der Eigenschaftsprobe, wenn sich nichts ableiten lässt */
export const ABLEITEN_EIG = 7;
