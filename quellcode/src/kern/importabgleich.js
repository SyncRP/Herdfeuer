// Herdfeuer – Rechenkern: Abgleich zwischen eingelesenem Bogen und angelegtem Helden (seit 1.165)
import { anz } from './text.js';
import { eigeneReps } from './proben.js';
import { EIGENSCHAFTEN, berechneWerte, talentDaten, vnDaten } from './werte.js';

export const IMP_ARTEN = { tal: `Talent`, kt: `Kampftalent`, zau: `Zauber`, lit: `Liturgie`, vn: `Vor- oder Nachteil`, sf: `Sonderfertigkeit`, sonst: `Angabe` };
const NAMEN = { eig: `Eigenschaften`, tal: `Talente`, kt: `Kampftalente`, zau: `Zauber`, vn: `Vor- und Nachteile`, sf: `Sonderfertigkeiten`, waffen: `Waffen`, ruestung: `Rüstung` };

/** nicht: Zeilen vom Bogen ohne Gegenstück · werte: [Name, Bogen, App] · fehlt: [Text, Schritt] · unsicher: [gelesen, genommen] · uebernommen: Text */
export function importAbgleich(h) {
  let i = h?.ers?.imp;
  if (!i) return null;
  let b = i.bogen ?? {},
    w = berechneWerte(h),
    // Einträge ohne Zuordnung; erledigte fallen weg
    nicht = Object.values(i.nicht ?? []).filter((x) => x && !x.ok),
    werte = [],
    fehlt = [],
    an = (i.t ?? 0) > 0,
    v = (name, bogen, app) => bogen != null && bogen !== `` && Number(bogen) !== Number(app) && werte.push([name, bogen, app]);
  if (!i.schau) return { alt: an, nicht, werte, fehlt, unsicher: [], uebernommen: `` };
  for (let k of EIGENSCHAFTEN) i.eig?.[k] != null && v(k, i.eig[k], (w.eigBasis?.[k] ?? w.eig[k]) - (h.eig[k].temp || 0));
  v(`LeP`, b.lep || null, w.lepMax);
  v(`AuP`, b.aup || null, w.aupMax);
  h.magiebegabt && v(`AsP`, b.asp || null, w.aspMax);
  h.geweiht && v(`KaP`, b.kap || null, w.kapMax);
  v(`MR`, b.mr, w.mr);
  v(`AP gesamt`, i.ap, h.ap.gesamt);
  for (let [k, x] of Object.entries(i.kt ?? {})) {
    let t = h.kampf.talente[k];
    if (!t) continue;
    v(`AT ${k}`, x.at, w.atBasis + t.at);
    x.pa > 0 && v(`PA ${k}`, x.pa, w.paBasis + t.taw - t.at);
  }
  // Angaben, die weder auf dem Bogen standen noch inzwischen nachgetragen sind
  let f = (text, schritt = ``) => fehlt.push([text, schritt]);
  /^Eingelesener Held$/.test(h.name) && f(`Name des Helden`, `grund`);
  !h.rasse && f(i.gelesen?.rasse ? `Rasse: „${i.gelesen.rasse}“ kennt die App nicht` : `Rasse`, `herkunft`);
  !h.kultur && f(i.gelesen?.kultur ? `Kultur: „${i.gelesen.kultur}“ kennt die App nicht` : `Kultur`, `herkunft`);
  !h.profession && f(i.gelesen?.profession ? `Profession: „${i.gelesen.profession}“ kennt die App nicht` : `Profession`, `herkunft`);
  h.prof2 && h.prof2.art !== `veteran` && !h.prof2.name && f(`zweite Profession`, `herkunft`);
  let eigL = EIGENSCHAFTEN.filter((k) => !(i.eig?.[k] != null) && !i.eigOk);
  eigL.length && f(eigL.length === 8 ? `alle Eigenschaften (stehen auf dem Startwert)` : `${eigL.length === 1 ? `Eigenschaft` : `Eigenschaften`} ${eigL.join(`, `)} (${eigL.length === 1 ? `steht` : `stehen`} auf dem Startwert)`, `seite:held`);
  !h.geschlecht && f(`Geschlecht`, `grund`);
  !String(h.so ?? ``).trim() && f(`Sozialstatus`, `grund`);
  !h.ers.mutter && f(`Muttersprache`, `grund`);
  let koerper = [[`alter`, `Alter`], [`groesse`, `Größe`], [`gewicht`, `Gewicht`]].filter(([k]) => !h[k]).map(([, n]) => n);
  koerper.length && f(koerper.join(`, `), `grund`);
  for (let [k, x] of Object.entries(h.vn ?? {})) {
    let d = vnDaten.get(k);
    d?.stufig && !(i.vnStufe ?? []).includes(k) && (x.stufe ?? 1) === 1 && !x.ausRKP && !i.erledigt?.details && f(`Stufe von „${k}“ (angenommen: 1)`, `details`);
    /\[(Talent|Talentgruppe|Zauber|Merkmal)\]/.test(k) && !String(x.ziel ?? ``).trim() && f(`Wofür „${k}“ gilt`, `details`);
  }
  h.magiebegabt && !eigeneReps(h).length && f(`Repräsentation`, `details`);
  h.magiebegabt && !Object.keys(h.zauber ?? {}).length && f(`Zauber (keine erkannt)`, `seite:magie`);
  h.geweiht && !h.liturgiekenntnis?.gottheit && f(`Gottheit`, `details`);
  h.geweiht && !Object.keys(h.liturgien ?? {}).length && f(`Liturgien (keine erkannt)`, `seite:magie`);
  !Object.keys(h.talente ?? {}).some((k) => talentDaten.get(k)?.gruppe !== `Sprachen` && (h.talente[k]?.taw ?? 0) !== 0) && f(`Talentwerte (keine erkannt)`, `seite:tal`);
  !Object.values(h.kampf.talente).some((t) => t.taw > 0) && f(`Kampftalente (keine erkannt)`, `seite:kampf`);
  let geteilt = i.ktOk ? [] : Object.entries(i.kt ?? {}).filter(([k, x]) => x.at == null && !x.fk && h.kampf.talente[k]?.taw > 0).map(([k]) => k);
  geteilt.length && f(`Verteilung auf AT und PA bei ${geteilt.slice(0, 4).join(`, `)}${geteilt.length > 4 ? ` und ${geteilt.length - 4} weiteren` : ``} (von der App je zur Hälfte gesetzt)`, `seite:kampf`);
  !h.kampf.nk.length && !h.kampf.fk.length && f(`Waffen`, `waffen`);
  !h.kampf.ruestung.length && f(`Rüstung`, `waffen`);
  for (let x of h.kampf.nk) /^Eingelesen/.test(x.notiz ?? ``) && !(i.kat ?? []).includes(x.name) && f(`${x.name}: steht nicht im Arsenal, fehlende Werte sind Standard`, `seite:kampf`);
  !(b.lep > 0) && f(`LeP (nur Grundwert, ohne Zukauf)`, `werte`);
  !(b.aup > 0) && f(`AuP (nur Grundwert, ohne Zukauf)`, `werte`);
  i.ap == null && !(h.ap.gesamt > 0) && f(`Abenteuerpunkte`, `seite:held`);
  !(h.verw?.inventar ?? []).length && f(`Ausrüstung und Inventar`, `seite:inv`);
  let g = h.verw?.geld ?? {};
  !(g.D || g.S || g.H || g.K) && f(`Geld`, `seite:inv`);
  let z = i.zahl ?? {},
    aus = Object.entries(i.aus ?? {}).filter(([, x]) => x).map(([k]) => NAMEN[k] ?? k);
  return {
    alt: !1, nicht, werte, fehlt, aus,
    unsicher: Object.values(i.unsicher ?? []).filter((x) => x && !x.ok),
    zukauf: [[`LeP`, h.zukauf.lep, b.lep], [`AuP`, h.zukauf.aup, b.aup], [`AsP`, h.zukauf.asp, b.asp], [`KaP`, h.zukauf.kap, b.kap], [`MR`, h.zukauf.mr, b.mr]].filter(([, x, y]) => x && y != null).map(([n, x]) => [n, x]),
    uebernommen: [z.eig && `${z.eig} von 8 Eigenschaften`, z.tal && anz(z.tal, `Talent`, `Talente`), z.kt && anz(z.kt, `Kampftalent`, `Kampftalente`), z.zau && `${z.zau} Zauber`, z.lit && anz(z.lit, `Liturgie`, `Liturgien`), z.vn && `${z.vn} Vor-/Nachteile`, z.sf && anz(z.sf, `Sonderfertigkeit`, `Sonderfertigkeiten`), z.waffen && anz(z.waffen, `Waffe`, `Waffen`), z.ruestung && anz(z.ruestung, `Rüstungsteil`, `Rüstungsteile`), z.inv && anz(z.inv, `Gegenstand`, `Gegenstände`)].filter(Boolean).join(`, `),
  };
}
/** Offene Punkte des Abgleichs (für den Hinweis auf der Statusseite) */
export const abgleichOffen = (a) => (a && !a.alt ? a.nicht.length + a.werte.length + a.fehlt.length + a.unsicher.length : 0);
