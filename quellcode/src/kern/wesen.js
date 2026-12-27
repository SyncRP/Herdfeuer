// Herdfeuer – Rechenkern: wesen (seit 1.93.3 aus app.js ausgelagert)
import { Kn, runden } from './werte.js';
import { _i } from './kampf.js';

// 1.89: Wundregel je Wesen (Freigabe 14.12.2026)
//   held    – Hausentscheid 1.82: über WS, über KO, über 1,5×KO (Standard, auch für selbst angelegte Gegner)
//   tier    – ZBA S. 10: eine Wunde je Treffer über KO; Fernkampf/Gezielter Stich schon über KO/2
//   drittel – ZBA S. 10: ohne feste KO eine Wunde, wenn ein Treffer mehr als ⅓ der LeP abzieht
//   keine   – Dämonen (WdZ 206), Elementare (WdZ 200), Geister (WdZ 204), Zombies (WdZ 227), Morfu/Riesenamöbe (ZBA 10)
// nieLE: keine Abzüge durch niedrige LE (Dämonen, Elementare, Geister, Untote – WdZ 200/204/206/226)
var WUNDREGELN = [
  [`held`, `wie Helden`, `über WS, KO, 1,5×KO`],
  [`tier`, `Tier`, `über KO (Fernkampf: KO/2)`],
  [`drittel`, `⅓ LeP`, `Treffer über ⅓ der LeP`],
  [`keine`, `keine`, `erleidet keine Wunden`],
];
function wesenWundregel(w) {
  let ko = String(w.ko ?? ``);
  if ([`daemon`, `elementar`, `geist`].includes(w.k) || /^Zombie/.test(w.n) || /morfu|amöbe|qualle/i.test(w.n)) return `keine`;
  if (w.ws != null) return `held`;
  let feste = /^\s*\d+\s*$/.test(ko) || (w.ko == null && /KO\s*\d+/.test(String(w.eigw ?? ``)));
  if (!feste) return `drittel`;
  return w.k === `tier` ? `tier` : `held`;
}
function wundregelText(g) {
  let r = g?.wr || `held`;
  return r === `keine` ? `keine Wunden` : r === `tier` ? `Wunde über KO ${g.ko ?? `–`}` : r === `drittel` ? `Wunde über ${g.lepMax ? Math.floor(g.lepMax / 3) : `–`} SP` : `WS ${g.ws ?? `–`}`;
}
function gegnerTrefferWunden(g, sp, fern = !1) {
  let r = g?.wr || `held`;
  if (r === `keine`) return 0;
  if (r === `tier`) return g.ko ? (sp > (fern ? g.ko / 2 : g.ko) ? 1 : 0) : 0;
  if (r === `drittel`) return g.lepMax ? (sp > g.lepMax / 3 ? 1 : 0) : 0;
  return gegnerWunden(sp, g.ws || 0, g.ko || 0);
}
// 1.82: Gegner wie Helden (Hausentscheid): Wunde über WS, 2. über KO, 3. über 1,5×KO – WS-Modifikatoren verschieben alle Stufen
function gegnerSchwellen(ws, ko) {
  if (!ws) return null;
  if (!ko) return [ws, 2 * ws, 3 * ws];
  let n = ws - runden(ko / 2);
  return [ws, ko + n, runden(1.5 * ko) + n];
}
function gegnerWunden(sp, ws, ko) {
  let s = gegnerSchwellen(ws, ko);
  return !s ? 0 : sp > s[2] ? 3 : sp > s[1] ? 2 : sp > s[0] ? 1 : 0;
}
// --- 1.55: Bestiarium (Werte aus ZBA, WdZ, TcD; nur Spielwerte) und Begleiter ---

var WESEN_ART = { daemon: `Dämonen`, elementar: `Elementare & Dschinne`, tier: `Tiere & Ungeheuer`, chimaere: `Chimären`, golem: `Golems`, untot: `Untote`, geist: `Geister`, feenwesen: `Feenwesen`, kultur: `Kulturschaffende` },
  BEGLEITER_ARTEN = [`tier`, `daemon`, `elementar`, `golem`, `untot`, `chimaere`, `geist`, `feenwesen`];
function wesenKo(w) {
  let ko = w.ko != null ? wesenZahl(w.ko) : +(String(w.eigw ?? ``).match(/KO\s*(\d+)/)?.[1] ?? NaN);
  return Number.isFinite(ko) && ko > 0 ? ko : null;
}
function wesenWs(w) {
  if (w.ws != null) return wesenZahl(w.ws);
  let ko = wesenKo(w);
  return ko ? runden(ko / 2) : null;
}
function wesenIni(w) {
  // „9+2W6“, „8/16+1W6“, „LE/20+1W6“: letzte Angabe Basis+Würfel nehmen
  let t = String(w.ini ?? ``).replace(/\s/g, ``),
    le = t.match(/^LE\/(\d+)\+(\d*W\d+)/i);
  // 1.89: „LE/20+1W6“ (Nachtalp): Basis = LeP ÷ 20
  if (le) return [Math.max(1, Math.round(wesenZahl(w.lep) / +le[1])), le[2].toUpperCase()];
  let m = [...t.matchAll(/(\d+)\+(\d*W\d+)/gi)].pop();
  let d = t.match(/\d*W\d+/i);
  return m ? [+m[1], m[2].toUpperCase()] : [wesenZahl(t), d ? d[0].toUpperCase() : `1W6`];
}
function wesenRs(rs) {
  // gemischte Angaben („8 (Kopf) / 5 (Leib)“): Rumpf/Leib-Wert, sonst der kleinste
  let t = String(rs ?? ``),
    leib = t.match(/(\d+)\s*\((?:Leib|Rumpf|Körper)\)/i);
  if (leib) return +leib[1];
  let z = [...t.matchAll(/\d+/g)].map((m) => +m[0]);
  return z.length ? Math.min(...z) : 0;
}
function gegnerIniWurf(g) {
  return (g.iniBasis || 0) + _i(g.iniWurf || `1W6`).summe;
}
function wesenZahl(v) {
  let m = String(v ?? ``).match(/-?\d+/);
  return m ? +m[0] : 0;
}
function wesenTp(tp) {
  let m = String(tp ?? ``).replace(/\s/g, ``).replace(/−/g, `-`).match(/^(\d*W\d+(?:[+-]\d+)?|\d+)/i);
  return m ? m[1] : ``;
}
function wesenKurz(w) {
  return [w.lep != null && `LeP ${w.lep}`, w.at?.[0] && `AT ${w.at[0][2]}`, w.pa != null && `PA ${w.pa}`, w.rs != null && `RS ${w.rs}`, w.mr != null && `MR ${w.mr}`].filter(Boolean).join(` · `);
}
// 1.123: „6/14“ mit Hinweis „am Boden / in der Luft“ – fliegende Tiere greifen aus der Luft an, also zählt der zweite Wert
function wesenKampfwert(w, v) {
  return /in der Luft/.test(w.hinweis ?? ``) && /^\d+\/\d+$/.test(String(v)) ? +String(v).split(`/`)[1] : wesenZahl(v);
}
function wesenZuGegner(w) {
  let a = (w.at ?? []).find((x) => wesenTp(x[3])) ?? w.at?.[0];
  return {
    name: w.n,
    // 1.142: Verweis ins Bestiarium für alle Angriffe, Fähigkeiten und Zauber
    wesen: w.n,
    ...(wesenZahl(w.asp) ? { asp: wesenZahl(w.asp) } : {}),
    lepMax: Math.max(1, wesenZahl(w.lep)),
    at: a ? wesenKampfwert(w, a[2]) : 0,
    pa: wesenKampfwert(w, w.pa),
    rs: wesenRs(w.rs),
    // 1.81: KO notfalls aus den Eigenschaften lesen; ohne KO bleibt die WS offen statt 0
    ws: wesenWs(w),
    ko: wesenKo(w),
    wr: wesenWundregel(w),
    nieLE: [`daemon`, `elementar`, `geist`, `untot`].includes(w.k) || void 0,
    iniBasis: wesenIni(w)[0],
    iniWurf: wesenIni(w)[1],
    tp: a ? wesenTp(a[3]) : ``,
    notiz: [w.at?.length > 1 && w.at.map((x) => `${x[0]} AT ${x[2]} TP ${x[3]}`).join(`; `), w.gs && `GS ${w.gs}`, w.mr != null && `MR ${w.mr}`, w.kampf, w.eig, w.q].filter(Boolean).join(` · `),
  };
}
// --- Begleiter eines Helden ---
function begleiterAusWesen(w) {
  return {
    id: Kn(),
    name: w.n,
    wesen: w.n,
    art: w.k,
    lepMax: Math.max(1, wesenZahl(w.lep)),
    lep: Math.max(1, wesenZahl(w.lep)),
    aspMax: wesenZahl(w.asp),
    asp: wesenZahl(w.asp),
    ini: w.ini || ``,
    pa: wesenKampfwert(w, w.pa),
    rs: wesenRs(w.rs),
    mr: w.mr != null ? String(w.mr) : ``,
    gs: w.gs || ``,
    // 1.164: Loyalität, bei „1W6+7“ einmal ausgewürfelt
    ...(w.lo ? { lo: /W/i.test(String(w.lo)) ? _i(String(w.lo)).summe : wesenZahl(w.lo) } : {}),
    at: (w.at ?? []).map((a) => ({ n: a[0], dk: a[1], at: wesenKampfwert(w, a[2]), tp: String(a[3] ?? ``), ...(/automatisch/i.test(String(a[2])) ? { auto: !0 } : {}) })),
    notiz: [w.kampf, w.eig].filter(Boolean).join(` · `),
    q: w.q || ``,
  };
}
// 1.99: Beschwörungszauber → passende Wesen aus dem Bestiarium (oder ein selbst angelegtes Wesen)
var BESCHWOERUNG = {
  'Elementarer Diener': { text: `Elementargeist`, nur: (w) => w.k === `elementar` && /^Geist de/.test(w.n) },
  Dschinnenruf: { text: `Dschinn`, nur: (w) => /^Dschinn/.test(w.n) },
  'Meister der Elemente': { text: `Elementarer Meister`, nur: (w) => /^Elementarer Meister/.test(w.n) },
  'Invocatio minor': { text: `niederer Dämon`, nur: (w) => w.k === `daemon` },
  'Invocatio maior': { text: `gehörnter Dämon`, nur: (w) => w.k === `daemon` },
  'Skelettarius Totenherr': { text: `Untoter`, nur: (w) => w.k === `untot` },
  'Totes handle!': { text: `Untoter`, nur: (w) => w.k === `untot` },
  "Weiße Mähn' und gold'ner Huf": { text: `magisches Pferd`, nur: (w) => /^Pferd/.test(w.n) },
  'Meister minderer Geister': { text: `Mindergeist`, eigen: `Mindergeist` },
  'Komm Kobold Komm': { text: `Kobold`, eigen: `Kobold` },
  Krähenruf: { text: `Krähenschwarm`, eigen: `Krähenschwarm` },
};
function beschwoerungWesen(zauber) {
  return BESCHWOERUNG[zauber] ?? null;
}
function begleiterLeer() {
  return { id: Kn(), name: `Neuer Begleiter`, wesen: ``, art: `tier`, lepMax: 20, lep: 20, aspMax: 0, asp: 0, ini: `10+1W6`, pa: 5, rs: 1, mr: ``, gs: ``, at: [{ n: `Biss`, dk: `H`, at: 10, tp: `1W6+2` }], notiz: ``, q: `` };
}

export {
  BESCHWOERUNG,
  beschwoerungWesen,
  WUNDREGELN,
  wesenWundregel,
  wundregelText,
  gegnerTrefferWunden,
  gegnerSchwellen,
  gegnerWunden,
  WESEN_ART,
  BEGLEITER_ARTEN,
  wesenKo,
  wesenWs,
  wesenIni,
  wesenRs,
  gegnerIniWurf,
  wesenZahl,
  wesenTp,
  wesenKampfwert,
  wesenKurz,
  wesenZuGegner,
  begleiterAusWesen,
  begleiterLeer,
};
