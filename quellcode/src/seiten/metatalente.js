// Herdfeuer – Meta-Talente: Jagen, Sammeln, Kräuter und Nachtwache als eine Probe (WdS S. 190ff., seit 1.156)
import { aktHeld, heldAendern, heldWerte, jsx, letzterWurf, signal, useState } from '../app.js';
import { RechenSchritte, mitVorzeichen, sfBoni } from '../kern/proben.js';
import { Q } from './held.js';
import { P, _n } from '../kern/werte.js';
import { G, ModWahl, SchalterFeld, Sheet, WurfErgebnis, probe3W20 } from './bausteine.js';
import { Wl } from './kampf.js';

const metaOffen = signal(!1),
  JAGD = [`Wildnisleben`, `Tierkunde`, `Fährtensuchen`],
  META = [
    { n: `Pirschjagd`, p: [`MU`, `IN`, `GE`], t: [...JAGD, `Schleichen`], fk: !0, erg: (x) => `${x} ${x === 1 ? `Tagesration` : `Tagesrationen`} nach einer Stunde` },
    { n: `Ansitzjagd`, p: [`MU`, `IN`, `GE`], t: [...JAGD, `Sich Verstecken`], fk: !0, erg: (x) => `${x} ${x === 1 ? `Tagesration` : `Tagesrationen`} nach 90 Minuten` },
    { n: `Nahrung sammeln`, p: [`MU`, `IN`, `FF`], t: [`Wildnisleben`, `Sinnenschärfe`, `Pflanzenkunde`], ersatz: `Ackerbau`, erg: (x) => `${1 + Math.floor(x / 3)} ${x < 3 ? `Tagesration` : `Tagesrationen`}` },
    { n: `Kräuter suchen`, p: [`MU`, `IN`, `FF`], t: [`Wildnisleben`, `Sinnenschärfe`, `Pflanzenkunde`], erg: (x) => `Fund nach Zoo-Botanica, ${x} TaP*` },
    { n: `Wache halten`, p: [`MU`, `IN`, `KO`], t: [`Selbstbeherrschung`, `Sinnenschärfe`, `Wildnisleben`], eigen: !0, erg: () => `Die Wache verläuft aufmerksam` },
  ];
/** Wert: Mittel der Einzeltalente, höchstens das Doppelte des niedrigsten */
function metaWert(h, m, feld = !1) {
  let namen = m.t.map((x) => (feld && m.ersatz && x === `Pflanzenkunde` ? m.ersatz : x)),
    w = namen.map((x) => h.talente?.[x]?.taw ?? null);
  if (m.fk) {
    let fk = Object.entries(h.kampf?.talente ?? {}).filter(([k]) => _n.get(k)?.art === `FK`).sort((a, b) => b[1].taw - a[1].taw)[0];
    (namen.push(fk?.[0] ?? `Fernkampf`), w.push(fk?.[1].taw ?? null));
  }
  let fehlt = namen.filter((_, i) => w[i] == null);
  if (fehlt.length) return { fehlt };
  let mittel = Math.round(w.reduce((a, b) => a + b, 0) / w.length + 1e-9),
    max = 2 * Math.min(...w);
  return { taw: Math.min(mittel, max), mittel, max, namen, w };
}
function MetaFenster() {
  let h = aktHeld.value,
    [nr, setNr] = useState(0),
    [mod, setMod] = useState(0),
    [feld, setFeld] = useState(!1),
    [tier, setTier] = useState(7),
    [rw, setRw] = useState(`7`),
    [erg, setErg] = useState(null),
    m = META[nr],
    e = h && metaWert(h, m, feld);
  if (!metaOffen.value || !h) return null;
  let wuerfeln = () => {
    let s = new RechenSchritte(),
      jagd = m.fk ? (P(h, `Meisterschütze`) ? -7 : P(h, `Scharfschütze`) ? -3 : 0) : 0;
    e.namen.forEach((x, i) => s.z(x, e.w[i]));
    s.z(`Mittelwert`, e.mittel);
    e.taw < e.mittel && s.z(`höchstens doppelt so hoch wie das niedrigste Talent`, e.taw);
    mod && s.z(`Modifikator (eingegeben)`, mitVorzeichen(mod));
    jagd && s.z(jagd === -7 ? `SF Meisterschütze` : `SF Scharfschütze`, jagd);
    // die SF senkt nur den Zuschlag des Tiers, nicht den der Reichweite (WdS S. 189)
    m.fk && (s.z(`Tier`, mitVorzeichen(tier)), Number(rw) && s.z(`Reichweite der Waffe`, `+${rw}`));
    let rest = m.fk ? Math.max(Number(rw), tier + jagd + Number(rw)) - jagd : 0,
      boni = sfBoni(h, heldWerte.value, `TAL`, s);
    let r = probe3W20(m.p, m.p.map((x) => heldWerte.value.probe[x]), e.taw, mod + jagd + rest + boni, s, Math.random),
      x = { titel: m.n, ok: r.ok, text: `${m.n}: ${r.text}${r.ok ? ` – ${m.erg(r.tap)}` : ``}`, wuerfel: r.wu.map((w, i) => ({ w, eig: m.p[i] })), schritte: s.schritte, punkte: r.tap };
    (setErg(x), (letzterWurf.value = x), heldAendern(() => {}, { art: `Talentprobe`, text: x.text }));
  };
  return jsx(Sheet, { open: !0, onClose: () => ((metaOffen.value = !1), setErg(null)), children: [
    jsx(`h3`, { children: `Jagen, Sammeln, Wache` }),
    jsx(`div`, { class: `chips`, children: META.map((x, i) => jsx(`button`, { type: `button`, class: `chip` + (i === nr ? ` on` : ``), onClick: () => (setNr(i), setErg(null)), children: x.n }, x.n)) }),
    jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: `${m.p.join(` / `)} · ${e.fehlt ? `nicht möglich, es fehlt: ${e.fehlt.join(`, `)}` : `TaW ${e.taw}`}` }),
    m.eigen && jsx(`div`, { class: `small muted`, children: `Eigene Festlegung der App: Für die Wache nennen die Regelbücher keine feste Probe.` }),
    m.ersatz && jsx(Wl, { t: `Landwirtschaftliche Gegend`, s: `Ackerbau statt Pflanzenkunde`, children: jsx(SchalterFeld, { checked: feld, onChange: setFeld, label: `Landwirtschaftliche Gegend` }) }),
    m.fk && jsx(Q, { l: `Zuschlag des Tiers (unbekannt: +7)`, v: tier, set: setTier, min: -7, max: 20 }),
    m.fk && jsx(`div`, { class: `fl`, children: `Reichweite der Waffe` }),
    m.fk && jsx(G, { value: rw, options: [[`7`, `bis 20 Schritt`], [`3`, `bis 50`], [`0`, `weiter`]], onChange: setRw }),
    jsx(ModWahl, { value: mod, onChange: setMod }),
    erg && jsx(WurfErgebnis, { e: erg }),
    jsx(`button`, { class: `btn block`, style: `margin-top:14px`, disabled: !!e.fehlt, onClick: wuerfeln, children: erg ? `Noch einmal würfeln` : `Würfeln` }),
  ] });
}

export { MetaFenster, META, metaOffen, metaWert };
