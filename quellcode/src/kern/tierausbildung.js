// Herdfeuer – Rechenkern: Tiere erziehen und ausbilden (ZBA S. 17–20, seit 1.165)
// Bücher kennen dafür keine Abenteuerpunkte: es zählen Abrichten-Proben des Halters.
/** [Muster, Start, ab wann erziehbar, frei ab, Ausbildung ab, höchste LO, mögliche Ausbildungen] */
const ARTEN = [
  [/bär/i, 0, 12, 15, 7, 15, [`Zirkustier`]],
  [/dachs/i, 3, 6, 6, 9, 18, [`Suchtier`, `Tragetier`, `Zugtier`]],
  [/elefant|mammut/i, 4, 8, 12, 10, 15, [`Zugtier`, `Tragetier`, `Kampftier`]],
  [/elch|karen/i, 3, 6, 7, 8, 17, [`Tragetier`, `Reittier`, `Zugtier`]],
  [/falke|adler|habicht|sperber|bussard|raubvogel/i, 3, 7, 7, 7, 15, [`Jagdtier`, `Kampftier`]],
  [/flugechse/i, 0, 0, 8, 12, 17, [`Jagdtier`, `Reittier`]],
  [/gepard/i, 2, 5, 8, 8, 18, [`Renntier`, `Jagdtier`, `Kampftier`]],
  [/hund|bracke|dogge|olporter|terrier|spürnase/i, null, 0, 5, 7, 20, null],
  [/katze/i, 6, 0, 0, 7, 20, [`Kampftier`, `Zirkustier`]],
  [/affe/i, 4, 6, 8, 10, 17, [`Wachtier`, `Tragetier`, `Zirkustier`]],
  [/papagei/i, 5, 8, 10, 10, 17, [`Wachtier`, `Zirkustier`]],
  [/hirschkäfer/i, 0, 10, 10, 14, 18, [`Tragetier`, `Wachtier`]],
  [/rind|kuh|ochse/i, 8, 0, 10, 8, 20, [`Tragetier`, `Zugtier`]],
  [/schaf/i, 6, 0, 8, 9, 19, [`Tragetier`, `Zugtier`]],
  [/schwein|ziege/i, 7, 0, 8, 9, 20, [`Suchtier`, `Tragetier`, `Zugtier`, `Zirkustier`]],
  [/strauß/i, 3, 6, 7, 9, 16, [`Reittier`, `Tragetier`, `Zugtier`]],
  [/wolf/i, 3, 6, 9, 9, 14, [`Jagdtier`, `Kampftier`, `Tragetier`, `Wachtier`, `Suchtier`]],
];
/** TaP*, Zuschlag und Werte jeder Ausbildung; eig und kann stehen als Text beim Tier */
export const AUSBILDUNGEN = {
  Hütetier: { tap: 50, mod: 4, eig: `MU +1, IN +2, GE +1`, kann: `Ablegen, Komm, Laut, Sitz, Treiben` },
  Jagdtier: { tap: 40, mod: 4, at: 2, pa: 1, ini: 2, gs: 1, lep: 5, eig: `GE +2, KO +1, AuP +10, Fährtensuchen +5`, kann: `Apport, Fass I, Laut, Still, Such` },
  Apportierhund: { tap: 40, mod: 4, nur: /hund|bracke/i, at: 2, pa: 2, ini: 3, lep: 3, eig: `GE +2, KO +1, KK +1, AuP +5, Fährtensuchen +7`, kann: `Such, Fass I, Still, Apport` },
  Hetzhund: { tap: 40, mod: 4, nur: /hund|bracke/i, at: 2, pa: 1, ini: 1, gs: 1, lep: 5, eig: `GE +1, KO +2, AuP +10, Fährtensuchen +5`, kann: `Such, Fass I, Still, Laut, Zusammenarbeit` },
  Schweißhund: { tap: 40, mod: 4, nur: /hund|bracke/i, at: 3, pa: 1, ini: 1, gs: 1, lep: 5, eig: `MU +1, GE +1, KO +1, AuP +10, Fährtensuchen +5`, kann: `Such, Fass I, Still, Zusammenarbeit` },
  Vorstehhund: { tap: 40, mod: 4, nur: /hund|bracke/i, at: 2, pa: 2, ini: 2, lep: 5, eig: `GE +2, KO +1, AuP +10, Fährtensuchen +8`, kann: `Such, Fass I, Still, Anzeige` },
  Kampftier: { tap: 50, mod: 6, at: 3, pa: 2, tp: 1, ini: 1, lep: 7, eig: `MU +1, KK +1, KO +2, AuP +10`, kann: `Fass I und II` },
  Reittier: { tap: 45, mod: 4, gs: 1, lep: 2, eig: `GE +1, KO +2, KK +2, AuP +10, Tragkraft 5 × KK Stein`, kann: `` },
  Renntier: { tap: 40, mod: 5, ini: 2, gs: 2, lep: 3, eig: `KO +2, AuP +15`, kann: `` },
  Suchtier: { tap: 35, mod: 4, eig: `IN +1, GE +1, Fährtensuchen +10`, kann: `Such` },
  Tragetier: { tap: 40, mod: 3, lep: 2, eig: `KK +2, KO +1, AuP +10, Tragkraft 5 × KK Stein`, kann: `` },
  Wachtier: { tap: 45, mod: 3, at: 2, pa: 1, ini: 1, eig: `MU +2, IN +1`, kann: `Ablegen, Komm, Laut, Sitz, Wache` },
  Zirkustier: { tap: 45, mod: 5, eig: `GE +2 oder FF +2, IN +1`, kann: `Trick` },
  Zugtier: { tap: 45, mod: 3, lep: 2, eig: `KO +2, KK +2, AuP +15, zieht 10 × KK Stein`, kann: `` },
};
const PFERD = /pferd|ross|pony|esel|maultier|kamel|shadif|trallopper|warunker|elenviner/i;
export function tierArt(b) {
  let n = `${b.wesen || ``} ${b.name || ``}`,
    a = ARTEN.find(([re]) => re.test(n));
  return { pferd: PFERD.test(n), max: a?.[5] ?? (PFERD.test(n) ? 20 : 15), schul: a?.[4] ?? null, start: a?.[1] ?? null, frei: a?.[3] ?? null, moeglich: a ? (a[6] ?? Object.keys(AUSBILDUNGEN)) : null, bekannt: !!a };
}
/** Ausbildungen zur Wahl: [Name, laut Tabelle vorgesehen] */
export function ausbildungenFuer(b) {
  let n = `${b.wesen || ``} ${b.name || ``}`, t = tierArt(b);
  return Object.entries(AUSBILDUNGEN).filter(([, x]) => !x.nur || x.nur.test(n)).map(([k]) => [k, !t.moeglich || t.moeglich.includes(k)]);
}
/** Zuschlag der Abrichten-Probe, um die Loyalität um 1 zu heben */
export const loMod = (lo) => (lo >= 0 ? Math.round((lo + 1) / 2) : -lo);
/** Folge einer Probe auf Loyalität; fehlt = Punkte bis zum Gelingen, wurf = W6 beim Patzer */
export function loFolge(b, { ok, patzer = !1, fehlt = 0, wurf = 0 }) {
  let lo = Number(b.lo) || 0;
  if (ok) return { lo: Math.min(tierArt(b).max, lo + 1), malus: 0, text: `Loyalität +1` };
  if (patzer) return { lo: lo - wurf - 1, malus: 5, text: `Patzer: Loyalität −${wurf + 1}${lo - wurf - 1 < 0 ? `. Unter 0 ist die Bindung gestört, du kannst das Tier nicht weiter erziehen` : ``}` };
  return fehlt > 10 ? { lo: lo - 1, malus: 5, text: `Mehr als 10 Punkte gefehlt: Loyalität −1, ein halbes Jahr lang +5 auf Abrichten` } : { lo, malus: 5, text: `Misslungen: im nächsten Monat +5` };
}
const plus = (text, n) => {
  // „8+1W6“, „12“ oder „7 / 12“: der Grundwert steigt, Würfel bleiben
  if (!n || text === `` || text == null) return text;
  return String(text).split(`/`).map((t) => t.replace(/^(\s*)(-?\d+)(?!\s*[Ww]\d)/, (_, v, z) => v + (Number(z) + n))).join(`/`);
};
/** Abgeschlossene Ausbildung auf die Werte legen */
export function ausbildungAnwenden(b, name) {
  let a = AUSBILDUNGEN[name];
  if (!a) return b;
  return {
    ...b,
    lepMax: b.lepMax + (a.lep ?? 0), lep: b.lep + (a.lep ?? 0),
    pa: Number(b.pa) > 0 ? Number(b.pa) + (a.pa ?? 0) : b.pa,
    ini: plus(b.ini, a.ini), gs: plus(b.gs, a.gs),
    at: (b.at ?? []).map((x) => ({ ...x, at: Number(x.at) > 0 ? Number(x.at) + (a.at ?? 0) : x.at, tp: a.tp && /W/i.test(x.tp) ? x.tp.replace(/(W\d+)\s*(?:([+\-−])\s*(\d+))?/i, (_, w, v, z) => { let s = (v === `-` || v === `−` ? -1 : 1) * (Number(z) || 0) + a.tp; return `${w}${s > 0 ? `+${s}` : s < 0 ? `-${-s}` : ``}`; }) : x.tp })),
    ausb: [...(b.ausb ?? []), name], schul: null,
    notiz: [b.notiz, `${name}: ${[a.eig, a.kann && `kann ${a.kann}`].filter(Boolean).join(`; `)}`].filter(Boolean).join(` · `),
  };
}
