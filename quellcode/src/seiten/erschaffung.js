import { anz } from '../kern/text.js';
import { ELF5 } from '../daten/zauberkauf.js';
import { SchalterFeld } from './bausteine.js';
import { kulturVarianten, kulturGewaehlt, kulturOffen, kulturWaehlen, kulturVariante, weltlichMoeglich, weltlich, kulturVon, kulturZeilen, zeilenDazu, elfProfessionen, istWanderer, ersOeffnen, kaufKategorie, leitWahl, weltsicht, prof2Boni, zauberKaufListe, zauberKaufStand, zauberKaufVon, zauberKaufen } from '../kern/werte.js';
import { nc } from './held.js';
import { talentDaten } from '../kern/werte.js';
import { _n } from '../kern/werte.js';
import { mz } from '../zeichen.js';
import { HANDWERK_BERUFE, berufVon } from '../daten/handwerker.js';
import { SPEZ_WDS } from '../daten/talente.js';
// Herdfeuer – Oberfläche: erschaffung (seit 1.93.4 aus app.js ausgelagert)
import {
  $l,
  EIG_FARBEN,
  ERSCHAFFUNG_SCHRITTE,
  ERSCHAFFUNG_KURZ,
  ERSCHAFFUNG_TITEL,
  eigGPMax,
  nachteilGPMax,
  schlechtGPMax,
  El,
  Fragment,
  Hs,
  RASSE_KULTUR,
  Rs,
  Us,
  Ws,
  aktHeld,
  cu,
  eu,
  heldAendern,
  heldWerte,
  jsx,
  lu,
  partyDaten,
  partySitzung,
  sc,
  sheetSchliessen,
  tu,
  useEffect,
  useRef,
  useState,
  wdhFarbenHolen,
  wdhPakete,
  wdhPaketeLaden,
  wdhRK,
  wdhRKHolen,
  wu,
} from '../app.js';
import {
  PROF_FIX,
} from '../daten/professionen.js';
import { ZAUBER_DATEN } from '../daten/zauber.js';
import { TALENT_DATEN } from '../daten/talente.js';
import {
  mitVorzeichen,
  Y,
} from '../kern/proben.js';
import {
  EIGENSCHAFTEN,
  EIG_NAMEN,
  Fn,
  Kn,
  Ks,
  Vs,
  berechneWerte,
  Xn,
  Zn,
  en,
  hn,
  nn,
  prof2Werte,
  professionDaten,
  qs,
  rassenDaten,
  tn,
  herkunftVorgaben,
  rkpAnwenden,
  rkpSchluessel,
  vnDaten,
  PROFESSION_VORGABEN,
  professionGP,
  berufVoraussetzung,
  handwerkAnwenden,
  handwerkWahl,
} from '../kern/werte.js';
import {
  Klappkarte,
  FarbLegende,
  G,
  Lr,
  Sheet,
  Zaehler,
  kulturFarbe,
  profFarbe,
  InfoI,
} from './bausteine.js';
import {
  RegelAuswahl,
} from './einstellungen.js';
import {
  Bs,
  Gs,
  Qs,
  Xs,
  Ys,
  Zs,
  _c,
  ac,
  cc,
  ec,
  heldPortrait,
  ic,
  oc,
  rc,
  tc,
} from './held.js';
import {
  Ql,
  du,
  fu,
  pu,
  uu,
} from './kampf.js';
import {
  Hp,
  Vp,
} from './konto.js';
import {
  regelAnwenden,
  regelDiff,
  regelnDerParty,
} from './party.js';
import {
  Avatar,
  Yc,
} from './status.js';
import {
  Cl,
  Fl,
  Pl,
  Rl,
  Sl,
} from './talente.js';

// 1.95: Eigenschaften mindestens auf die Voraussetzungen der Profession heben (Start-Wert ohne Rasse/Kultur, höchstens Maximum)
function mindestwerteSetzen(h) {
  let b = PROFESSION_VORGABEN[h.profession]?.basis,
    v = [berufVoraussetzung(h), istWanderer(h) ? `MU 12` : ``, professionDaten.get(h.profession)?.voraussetzung ?? ``, b ? (professionDaten.get(b)?.voraussetzung ?? ``) : ``].join(`, `),
    mx = Us(h.ers.startGP);
  for (let e of EIGENSCHAFTEN) {
    let i = v.indexOf(e + ` `);
    if (i < 0) continue;
    let soll = parseInt(v.slice(i + 3, i + 5).replace(/[,;)]/g, ``).trim());
    if (!(soll > 0)) continue;
    let mod = (rassenDaten.get(h.rasse)?.eig?.[e] ?? 0) + (kulturVon(h)?.eig?.[e] ?? 0);
    h.eig[e].start = Math.min(mx, Math.max(h.eig[e].start, soll - mod));
  }
}

// 1.95: zeigt, was Rasse bzw. Kultur laut WdH fest mitbringen; „A oder B“ als Auswahl
function VorgabenKarte({ quelle: q }) {
  let h = aktHeld.value,
    v = herkunftVorgaben(h),
    wahl = v.wahl.filter((x) => x.quelle === q),
    vn = v.vn.filter((x) => x.quelle.includes(q) && !wahl.some((w) => w.optionen.some((o) => o[0] === x.name))),
    sonst = v.sonst.filter((x) => x.quelle === q),
    frei = v.frei.filter((x) => x.quelle === q),
    sf = v.sfVerb.filter((x) => x.quelle === q),
    lit = v.lit.filter((x) => x.quelle === q),
    sfFest = v.sf.filter((x) => x.quelle === q && !v.wahl.some((w) => w.sf && w.quelle === q && w.optionen.some((o) => o[0] === x.name))),
    txt = (x) => `${x.name.replace(/ für \[[^\]]+\]/, ``)}${x.ziel ? ` ${x.ziel}` : ``}${x.stufe ? ` ${x.stufe}` : ``}`;
  if (!vn.length && !wahl.length && !frei.length && !sonst.length && !sf.length && !sfFest.length && q !== `Kultur`) return q === `Profession` ? null : jsx(`div`, { class: `vorgaben small muted`, children: `Keine automatischen Vor- und Nachteile.` });
  return jsx(`div`, {
    class: `vorgaben`,
    children: [
      jsx(`div`, { class: `vorgaben-kopf`, children: [`Vorgaben ${q === `Rasse` ? `der Rasse` : q === `Kultur` ? `der Kultur` : `der Profession`}`, jsx(`span`, { class: `small muted`, children: ` – fest gesetzt, kosten keine GP` })] }),
      vn.length > 0 && jsx(`div`, { class: `chips`, children: vn.map((x) => jsx(`span`, { class: `chip ` + (vnDaten.get(x.name)?.typ === `V` ? `gut` : `warn`), children: txt(x) }, x.name)) }),
      wahl.map((w) =>
        jsx(`div`, { class: `vorgaben-wahl`, children: [
          jsx(`span`, { class: `small muted`, children: `Wähle eins: ` }),
          jsx(`div`, { class: `chips`, children: w.optionen.map((o, i) => jsx(`button`, {
            class: `chip` + (w.gewaehlt === i ? ` on` : ``),
            onClick: () => heldAendern((t) => { t.ers.rkpWahl = { ...(t.ers.rkpWahl ?? {}), [w.key]: i }; rkpAnwenden(t); }),
            children: txt({ name: o[0], stufe: o[1], ziel: o[2] }),
          }, i)) }),
        ] }, w.key),
      ),
      frei.map((f) => jsx(FreieWahl, { f }, f.key)),
      sonst.length > 0 && jsx(`div`, { class: `small`, style: `margin-top:6px`, children: [jsx(`span`, { class: `muted`, children: `Außerdem (ohne eigenen Spielwert in der App): ` }), sonst.map((x) => x.t).join(`, `)] }),
      lit.length > 0 && jsx(`div`, { class: `small`, style: `margin-top:6px`, children: [jsx(`span`, { class: `muted`, children: `Liturgien (fest): ` }), lit.map((x) => x.name).join(`, `)] }),
      sfFest.length > 0 && jsx(`div`, { class: `small`, style: `margin-top:6px`, children: [jsx(`span`, { class: `muted`, children: `Sonderfertigkeiten (fest): ` }), sfFest.map((x) => `${x.name}${x.ziel ? ` (${x.ziel})` : ``}`).join(`, `)] }),
      (sf.length > 0 || q === `Kultur`) && jsx(`div`, { class: `small`, style: `margin-top:6px`, children: [jsx(`span`, { class: `muted`, children: `Sonderfertigkeiten: ` }), [q === `Kultur` ? `Kulturkunde (${h.kultur}) automatisch` : null, ...sf.map((x) => `${x.name}${x.ziel ? ` (${x.ziel})` : ``} zum halben Preis`)].filter(Boolean).join(`, `)] }),
    ],
  });
}

// 1.112: freie Wahl aus Herkunftstexten (Übernatürliche Begabungen, Meisterhandwerke, Talentspezialisierung nach Wahl)
var ZAUBER_SORT = ZAUBER_DATEN.map((z) => z.name).sort((a, b) => a.localeCompare(b, `de`));
function freiSetzen(key, patch) {
  heldAendern((t) => {
    t.ers.rkpFrei = { ...(t.ers.rkpFrei ?? {}), [key]: { ...(t.ers.rkpFrei?.[key] ?? {}), ...patch } };
    rkpAnwenden(t);
  });
}
function FreieWahl({ f }) {
  let w = f.wert ?? {},
    chips = (opt, an, setze) => jsx(`div`, { class: `chips`, children: opt.map((o, i) => jsx(`button`, { class: `chip` + (an === i ? ` on` : ``), onClick: () => setze(i), children: o }, o)) }),
    liste = f.art === `mh` ? TALENT_DATEN.filter((t) => t.gruppe === `Handwerk` && !f.fest.includes(t.name)).map((t) => t.name) : f.art === `ueb` ? ZAUBER_SORT.filter((z) => !f.fest.includes(z)) : [],
    auswahl = (i) => {
      let z = [...(w.z ?? [])];
      return jsx(`select`, {
        class: `f`, value: z[i] ?? ``, 'aria-label': `${f.art === `mh` ? `Meisterhandwerk` : `Zauber`} ${i + 1} nach Wahl`,
        onChange: (e) => { z[i] = e.target.value; freiSetzen(f.key, { z }); },
        children: [jsx(`option`, { value: ``, children: `– ${i + 1}. nach Wahl –` }), ...liste.map((n) => jsx(`option`, { value: n, disabled: z.includes(n) && z[i] !== n, children: n }, n))],
      }, i);
    };
  return jsx(`div`, {
    class: `vorgaben-wahl`,
    children: [
      jsx(`span`, { class: `small muted`, children: f.art === `ueb` ? `Übernatürliche Begabungen: ` : f.art === `mh` ? `Meisterhandwerke: ` : `${f.text}: ` }),
      f.art === `ueb` && f.fest.length > 0 && jsx(`div`, { class: `chips`, children: f.fest.map((n) => jsx(`span`, { class: `chip gut`, children: n }, n)) }),
      f.art === `ueb` && f.gruppen.map((g, i) => [jsx(`span`, { class: `small muted`, children: `Wähle eins: ` }), chips(g, Math.min(g.length - 1, w.g?.[i] ?? 0), (k) => { let gw = [...(w.g ?? [])]; gw[i] = k; freiSetzen(f.key, { g: gw }); })]),
      f.art === `mh` && jsx(`div`, { class: `chips`, children: f.fest.map((n) => jsx(`span`, { class: `chip gut`, children: n }, n)) }),
      (f.art === `ueb` || f.art === `mh`) && f.n > 0 && jsx(`div`, { class: `frei-auswahl`, children: Array.from({ length: f.n }, (_, i) => auswahl(i)) }),
      f.art === `spez` && f.talente.length > 1 && chips(f.talente, Math.max(0, f.talente.indexOf(w.t ?? f.talente[0])), (k) => freiSetzen(f.key, { t: f.talente[k] })),
      f.art === `spez` && jsx(`input`, {
        class: `f`, placeholder: `Spezialisierung in ${w.t ?? f.talente[0]} eintragen`, value: w.n ?? ``, 'aria-label': `Spezialisierung nach Wahl`,
        onChange: (e) => freiSetzen(f.key, { n: e.target.value.trim() }),
      }),
      f.art === `spezVerb` && chips(f.namen, w.g ?? 0, (k) => freiSetzen(f.key, { g: k })),
      f.art === `ueb` && jsx(`div`, { class: `small muted`, children: `Die Zauber erscheinen mit ZfW 0 unter Magie und lassen sich dort steigern.` }),
    ],
  });
}

// 1.132: Handwerker – Beruf, Haupttalent und Hilfstalente (WdH S. 150)
function HandwerkWahl() {
  let h = aktHeld.value,
    w = handwerkWahl(h),
    b = berufVon(w.beruf),
    fest = (h.ers.pakete ?? []).some((p) => p.platz && p.gebucht),
    setze = (patch, mindest) =>
      heldAendern((t) => {
        t.ers.handwerk = { ...(t.ers.handwerk ?? {}), ...patch };
        mindest && mindestwerteSetzen(t);
        handwerkAnwenden(t);
        rkpAnwenden(t);
      }, mindest ? { art: `Erschaffung`, text: `Handwerksberuf ${patch.beruf}` } : void 0),
    alle = [...w.h, ...w.v4, ...w.v2].filter(Boolean),
    gruppen = (weit) => [`Handwerk`, `Wissen`, ...(weit ? [`Körper`, `Gesellschaft`, `Natur`] : [])].map((g) => [g, TALENT_DATEN.filter((t) => t.gruppe === g).map((t) => t.name).sort((x, y) => x.localeCompare(y, `de`))]),
    wahl = (k, i, label, gr) => {
      let v = w[k][i] ?? ``;
      return jsx(`select`, {
        class: `f`, value: v, disabled: fest, 'aria-label': label,
        onChange: (e) => { let l = [...w[k]]; l[i] = e.target.value; setze({ [k]: l, ...(k === `h` && i === 0 ? { spez: `` } : {}) }); },
        children: [jsx(`option`, { value: ``, children: `– ${label} –` }), ...gr.map(([g, l]) => jsx(`optgroup`, { label: g, children: l.map((n) => jsx(`option`, { value: n, disabled: n !== v && alle.includes(n), children: n }, n)) }, g))],
      }, k + i);
    },
    reihe = (k, n, titel, label, gr) => [jsx(`label`, { class: `fl`, children: titel }), jsx(`div`, { class: `frei-auswahl`, children: Array.from({ length: n }, (_, i) => wahl(k, i, n > 1 ? `${i + 1}. ${label}` : label, gr)) })],
    offen = w.art.haupt + w.art.vier + w.art.zwei - alle.length,
    spez = SPEZ_WDS[w.h[0]]?.l ?? [];
  return jsx(`div`, {
    class: `vorgaben`,
    children: [
      jsx(`div`, { class: `vorgaben-kopf`, children: [`Handwerksberuf`, jsx(InfoI, { text: `Wege der Helden S. 150. Die Berufsliste ist nur eine Auswahl; für einen anderen Beruf lass das Feld leer und wähle die Talente selbst. Beruf, Voraussetzungen und Verteilung der Punkte stehen im Buch. Welche Talente zum Beruf gehören, steht dort nicht: Das Haupttalent ist ein Vorschlag, die Hilfstalente wählst du mit deinem Meister.` })] }),
      jsx(`select`, {
        class: `f`, value: w.beruf ?? ``, disabled: fest, 'aria-label': `Handwerksberuf`,
        onChange: (e) => { let x = berufVon(e.target.value), l = [...w.h], ohne = (k) => w[k].map((n) => (n === x?.h ? `` : n)); l[0] = x?.h ?? ``; l[1] === x?.h && (l[1] = ``); setze({ beruf: e.target.value, h: l, v4: ohne(`v4`), v2: ohne(`v2`), spez: `` }, !0); },
        children: [jsx(`option`, { value: ``, children: `– Beruf wählen –` }), ...HANDWERK_BERUFE.map((x) => jsx(`option`, { value: x.n, children: `${x.n}${x.v ? ` (${x.v}${x.z ? `; nur Angroschim` : ``})` : ``}` }, x.n))],
      }),
      b?.u && jsx(`div`, { class: `small muted`, style: `margin-top:4px`, children: `Für diesen Beruf gibt es kein gleichnamiges Talent. ${b.h} ist nur ein Vorschlag.` }),
      h.profession === `Handwerker` && jsx(`div`, { class: `chips`, style: `margin-top:8px`, children: [[!1, `Städtisch`], [!0, `Dörflich`]].map(([d, n]) => jsx(`button`, { class: `chip` + (!!w.dorf === d ? ` on` : ``), 'aria-pressed': !!w.dorf === d, disabled: fest, onClick: () => setze({ dorf: d }), children: n }, n)) }),
      w.dorf && jsx(`div`, { class: `small muted`, style: `margin-top:4px`, children: `Orientierung, Wettervorhersage und Wildnisleben je +1 statt Etikette und Gassenwissen. Speere oder Zweihandflegel statt Infanteriewaffen wählst du im Schritt „Pakete“.` }),
      ...reihe(`h`, w.art.haupt, `Haupttalent +${w.art.hauptWert} (höchstens TaW 8)`, `Haupttalent`, gruppen(!1).slice(0, 1)),
      ...reihe(`v4`, w.art.vier, `Verwandte Talente je +4`, `Hilfstalent`, gruppen(!1)),
      ...reihe(`v2`, w.art.zwei, `Weitere Hilfstalente je +2`, `Hilfstalent`, gruppen(!0)),
      w.h[0] && jsx(`label`, { class: `fl`, children: `Talentspezialisierung in ${w.h[0]}` }),
      w.h[0] && spez.length > 0 && jsx(`div`, { class: `chips`, children: spez.map((n) => jsx(`button`, { class: `chip` + (w.spez === n ? ` on` : ``), onClick: () => setze({ spez: n }), children: n }, n)) }),
      w.h[0] && jsx(`input`, { class: `f`, style: `margin-top:6px`, placeholder: spez.length ? `oder eigene eintragen` : `Spezialisierung eintragen`, value: w.spez ?? ``, 'aria-label': `Spezialisierung im Haupttalent`, onChange: (e) => setze({ spez: e.target.value.trim() }) }),
      jsx(`div`, { class: `small`, style: `margin-top:8px`, children: fest ? `Das Paket ist gebucht, die Talente stehen fest.` : offen > 0 ? `Noch ${offen} ${offen === 1 ? `Talent` : `Talente`} wählen. Gebucht wird im Schritt „Pakete“.` : `Alles gewählt. Gebucht wird im Schritt „Pakete“.` }),
    ],
  });
}
// 1.95: Körpergröße und Gewicht nach Rasse (WdH): Bereich anzeigen, würfeln, Abweichung melden
function groesseFormel(f) {
  let m = String(f ?? ``).match(/^(\d+)((?:\+\d+W\d+)+)$/);
  if (!m) return null;
  let wuerfel = [...m[2].matchAll(/\+(\d+)W(\d+)/g)].map((x) => [Number(x[1]), Number(x[2])]);
  return { basis: Number(m[1]), wuerfel, min: Number(m[1]) + wuerfel.reduce((a, [n]) => a + n, 0), max: Number(m[1]) + wuerfel.reduce((a, [n, s]) => a + n * s, 0) };
}
function groesseCm(t) {
  let v = parseFloat(String(t ?? ``).replace(`,`, `.`));
  return !v ? null : v < 5 ? Math.round(v * 100) : Math.round(v);
}
function GroesseKarte() {
  let h = aktHeld.value,
    v = herkunftVorgaben(h),
    f = groesseFormel(v.groesse),
    cm = groesseCm(h.groesse),
    schritt = (c) => (c / 100).toFixed(2).replace(`.`, `,`);
  if (!f) return jsx(`div`, { class: `small muted`, style: `margin:8px 2px`, children: h.rasse ? `` : `Wähle zuerst eine Rasse – dann zeigt die App den passenden Bereich für Größe und Gewicht.` });
  let aus = cm !== null && (cm < f.min || cm > f.max),
    gw = cm !== null && v.gewicht !== null ? cm - v.gewicht : null,
    gwAktuell = parseFloat(String(h.gewicht ?? ``).replace(`,`, `.`)) || null;
  return jsx(`div`, {
    class: `vorgaben`,
    children: [
      jsx(`div`, { class: `vorgaben-kopf`, children: [`Größe und Gewicht (${h.rasse})`] }),
      jsx(`div`, { class: `small`, children: [`Größe ${v.groesse.replace(/\+/g, ` + `)} Halbfinger: `, jsx(`b`, { children: [schritt(f.min), `–`, schritt(f.max), ` Schritt`] }), `; Gewicht = Größe in Halbfingern − ${v.gewicht} Stein.`] }),
      aus && jsx(`div`, { class: `small`, style: `color:var(--bad);margin-top:4px`, children: `${schritt(cm)} Schritt liegt außerhalb dessen, was für ${h.rasse} möglich ist (nur mit Zustimmung des Meisters).` }),
      gw !== null && gwAktuell !== null && Math.abs(gwAktuell - gw) > 5 && jsx(`div`, { class: `small`, style: `color:var(--warn);margin-top:4px`, children: `Richtwert für ${schritt(cm)} Schritt: ${gw} Stein.` }),
      jsx(`div`, { class: `row`, style: `gap:8px;margin-top:8px;flex-wrap:wrap`, children: [
        jsx(`button`, {
          class: `btn ton`,
          onClick: () => {
            let wurf = f.wuerfel.flatMap(([n, s]) => Array.from({ length: n }, () => Y(s))),
              c = f.basis + wurf.reduce((a, b) => a + b, 0);
            heldAendern((t) => { t.groesse = schritt(c); t.gewicht = String(c - v.gewicht); }, { art: `Erschaffung`, text: `Größe gewürfelt (${v.groesse}: ${wurf.join(`+`)}): ${schritt(c)} Schritt, ${c - v.gewicht} Stein` });
          },
          children: `Größe und Gewicht würfeln`,
        }),
        cm !== null && gw !== null && gwAktuell !== gw && jsx(`button`, { class: `btn txt`, onClick: () => heldAendern((t) => { t.gewicht = String(gw); }), children: `Gewicht auf ${gw} Stein setzen` }),
      ] }),
    ],
  });
}

/** 1.159: was die zweite Profession mitbringt */
function Prof2Automatik({ h }) {
  let p = h.prof2,
    name = p.art === `veteran` ? p.name || h.profession : p.name,
    b = prof2Boni(h),
    boni = [[`LeP`, b.lep], [`AuP`, b.aup], [`MR`, b.mr], [`INI`, b.ini]].filter(([, v]) => v).map(([l, v]) => `${l} ${v > 0 ? `+` : `−`}${Math.abs(v)}`),
    paket = (wdhPaketeLaden(), wdhPakete.value?.[name] ?? wdhPakete.value?.[PROF_FIX[name]]),
    zeilen = (paket?.z ?? []).filter((z) => (z[0] === `Talent` || z[0] === `Kampftalent`) && z[2] > 0);
  if (!name) return null;
  return jsx(`div`, { class: `small`, style: `margin-top:8px`, children: [
    jsx(`div`, { children: `Eingerechnet: ${boni.length ? boni.join(`, `) : `keine Boni auf LeP, AuP, MR oder INI`}${p.art === `breit` ? `, automatische Vor- und Nachteile` : ``}. Ihre Sonderfertigkeiten kosten die Hälfte.` }),
    p.art === `breit` && zeilen.length > 0 && jsx(Klappkarte, { id: `prof2tal`, titel: `Talente für die zusätzlichen AP`, start: !1, karte: !1, children: [
      jsx(`div`, { class: `small muted`, children: `Höchstens um so viele Punkte steigern, wie hier steht (WdH S. 248).` }),
      jsx(`div`, { class: `small`, style: `margin-top:6px`, children: zeilen.map((z) => `${z[3] ? z[3].join(` oder `) : z[1]} +${z[2]}`).join(`, `) }),
    ] }),
  ] });
}
/** 1.159: Startzauber nach Punkten wählen; 1.160: für Elfen getrennt nach Kultur und Profession */
function ZauberKauf({ topf = `p` }) {
  let h = aktHeld.value,
    k = zauberKaufVon(h, topf),
    [such, setSuch] = useState(``);
  if (topf === `p` && h.profession === `Wanderer`) return jsx(`div`, { class: `hinweis`, children: `Der Wanderer baut auf einer elfischen Profession auf. Wähle sie im Schritt Herkunft, dann stehen hier ihre Startzauber.` });
  if (!k) return null;
  let st = zauberKaufStand(h, topf),
    setze = (x, neu = {}) => { let y = { ...x, ...neu }; heldAendern((t) => zauberKaufen(t, y.n, y.w, y.haus, topf, y.leit)); },
    stern = (n) => (k.hz?.includes(n) ? `★★ ` : k.emp.includes(n) ? `★ ` : ``),
    rang = (n) => (k.hz?.includes(n) ? 0 : k.emp.includes(n) ? 1 : 2),
    offen = zauberKaufListe(h, topf).filter((n) => !st.l.some((x) => x.n === n) && n.toLowerCase().includes(such.trim().toLowerCase())).sort((a, b) => rang(a) - rang(b) || a.localeCompare(b)),
    wer = topf === `k` ? `Kultur` : `Profession`;
  return jsx(`div`, { class: `card`, children: [
    jsx(`b`, { children: k.elf ? (k.siedlung ? `Startzauber aus der Siedlung` : `Startzauber der ${wer}`) : `Startzauber nach Punkten` }),
    jsx(`div`, { class: `small muted`, style: `margin:4px 0 8px`, children: [
      `Bis zu ${k.max} Zauber, davon ${k.haus} Hauszauber. Preis: (ZfW + 1) × Steigerungskategorie (A 1 bis E 5), Hauszauber eine Kategorie leichter.`,
      k.elf ? ` ★ ${wer === `Kultur` || k.siedlung ? `passt besonders zu dieser Kultur` : `passt besonders zu dieser Profession`}${k.hz ? `, ★★ empfohlener Hauszauber` : ``}.` : ` ★ empfohlen; mindestens die Hälfte sollte das Merkmal Objekt haben.`,
      k.leit ? ` Dazu ${k.leit} weitere Leitzauber, die später keinen Aufschlag kosten.` : ``,
      k.siedlung ? ` Gilt für Siedlungselfen ohne elfische oder magische Profession (WdH S. 77).` : ``,
      k.nurVariante ? ` ${k.nurVariante}` : ``,
    ] }),
    jsx(`div`, { class: st.summe > k.punkte ? `warn-text` : ``, role: `status`, children: `${st.summe} von ${k.punkte} Punkten · ${st.l.length} von ${k.max} Zaubern · ${st.haus} von ${k.haus} Hauszaubern${k.leit ? ` · ${st.leit} von ${k.leit} Leitzaubern` : ``}` }),
    st.l.sort((a, b) => b.haus - a.haus || a.n.localeCompare(b.n)).map((x) => jsx(`div`, { class: `row`, style: `margin-top:10px;align-items:center;gap:8px;flex-wrap:wrap`, children: [
      jsx(`div`, { class: `row`, style: `width:100%;align-items:center`, children: [jsx(`div`, { class: `grow`, children: [jsx(`div`, { children: x.n }), jsx(`div`, { class: `small muted`, children: `${x.kosten} Punkte (${x.w + 1} × ${kaufKategorie(x.n, x.haus)})` })] }), jsx(`button`, { class: `icon-btn`, "aria-label": `${x.n} abwählen`, onClick: () => setze(x, { w: null }), children: mz(`✕`) })] }),
      jsx(`button`, { type: `button`, class: `chip` + (x.haus ? ` on` : ``), "aria-pressed": x.haus, onClick: () => setze(x, { haus: !x.haus, leit: !1 }), children: `Hauszauber` }),
      // Verbreitung 5 und Hauszauber sind schon Leitzauber
      k.leit > 0 && !x.haus && (ELF5.includes(x.n) ? jsx(`span`, { class: `small muted`, children: `Leitzauber (fest)` }) : jsx(`button`, { type: `button`, class: `chip` + (x.leit ? ` on` : ``), "aria-pressed": x.leit, onClick: () => setze(x, { leit: !x.leit }), children: `Leitzauber` })),
      jsx(Zaehler, { value: x.w, onChange: (w) => setze(x, { w }), min: 0, max: 15 }),
    ] }, x.n)),
    st.fehler.map((t) => jsx(`div`, { class: `small warn-text`, style: `margin-top:8px`, children: t }, t)),
    jsx(`input`, { class: `f`, style: `margin-top:12px`, placeholder: `Zauber suchen`, value: such, "aria-label": `${k.elf ? `Startzauber der ${wer}` : `Startzauber`} suchen`, onInput: (e) => setSuch(e.target.value) }),
    jsx(`div`, { class: `chips`, style: `margin-top:8px;max-height:220px;overflow:auto`, children: offen.map((n) => jsx(`button`, { type: `button`, class: `chip`, disabled: st.l.length >= k.max, onClick: () => setze({ n, w: 3, haus: !1, leit: !1 }), children: `${stern(n)}${n} (${[``, `A`, `B`, `C`, `D`, `E`][kaufKategorie(n)]})` }, n)) }),
  ] });
}
/** 1.160: Leittalente nach Wahl (Elfen) */
function LeittalentWahl() {
  let h = aktHeld.value;
  if (!weltsicht(h)) return null;
  let gruppen = leitWahl(h),
    wahl = (n, an) => heldAendern((x) => { x.leit = { ...(x.leit ?? {}) }; an ? (x.leit[n] = !0) : delete x.leit[n]; });
  return jsx(Klappkarte, { id: `leittal`, titel: `Leittalente`, start: !0, children: [
    jsx(`div`, { class: `small muted`, children: `Durch die Elfische Weltsicht steigt alles eine Spalte teurer, was kein Leittalent ist. Die Leittalente der elfischen Natur, der Kultur und der Profession sind schon eingerechnet (WdH S. 76).` }),
    ...gruppen.map((g) => {
      let da = g.aus.filter((n) => h.leit?.[n]);
      return jsx(`div`, { style: `margin-top:10px`, children: [
        jsx(`div`, { class: da.length > g.n ? `warn-text` : ``, children: `${g.quelle}: ${g.text ?? `aus dieser Liste`}, ${da.length} von ${g.n} gewählt` }),
        g.aus.length > 12
          ? jsx(Fragment, { children: [
              da.length > 0 && jsx(`div`, { class: `chips`, style: `margin-top:6px`, children: da.map((n) => jsx(`button`, { type: `button`, class: `chip on`, "aria-pressed": !0, onClick: () => wahl(n, !1), children: [n, ` ×`] }, n)) }),
              jsx(Lr, { label: `Talent hinzufügen`, value: ``, leerText: `– wählen –`, optionen: g.aus.filter((n) => !h.leit?.[n]).map((n) => ({ name: n })), onChange: (n) => n && wahl(n, !0) }),
            ] })
          : jsx(`div`, { class: `chips`, style: `margin-top:6px`, children: g.aus.map((n) => jsx(`button`, { type: `button`, class: `chip` + (h.leit?.[n] ? ` on` : ``), "aria-pressed": !!h.leit?.[n], onClick: () => wahl(n, !h.leit?.[n]), children: n }, n)) }),
      ] }, g.quelle + g.n + (g.text ?? ``));
    }),
  ] });
}
function Prof2Wahl() {
  let h = aktHeld.value,
    p = h.prof2 ?? {},
    art = p.art ?? ``,
    w = prof2Werte(h),
    // ältere Helden mit Handeinträgen bleiben dabei, bis man umstellt
    setz = (fn, autom = !1) => heldAendern((t) => ((t.prof2 = { ...(t.prof2 ?? {}) }), fn(t.prof2), t.prof2.art ? (autom || !p.art || p.auto) && (t.prof2.auto = !0) : (t.prof2 = null), rkpAnwenden(t))),
    basisName = (n) => n.split(` – `)[0],
    varianten = nn.filter((e) => basisName(e.name) === basisName(h.profession || ``)),
    hinweis = [];
  art === `breit` && p.name && professionDaten.get(p.name)?.typ && hinweis.push(`Zauberer und Geweihte nur als erste Profession (WdH S. 248).`);
  art && art !== `frei` && zauberKaufVon(h)?.elf && hinweis.push(`Elfische Professionen gehen nicht mit Breitgefächerter Bildung oder Veteran zusammen (WdH S. 162).`);
  art === `breit` && p.name === h.profession && hinweis.push(`Für dieselbe Profession ist „Veteran“ gedacht.`);
  art === `breit` && p.name && (() => { let f = Zs({ profession: p.name }, heldWerte.value).fehl; f.length && hinweis.push(`Voraussetzung nicht erfüllt: ${f.join(`, `)}`); })();
  return jsx(`div`, {
    class: `prof2`,
    children: [
      jsx(`label`, { class: `fl`, children: `Zweite Profession` }),
      jsx(`div`, {
        class: `seg prof2-seg`,
        role: `group`,
        "aria-label": `Zweite Profession`,
        children: [[``, `Keine`], [`breit`, `Breitgef. Bildung`], [`veteran`, `Veteran`], [`frei`, `Frei`]].map(([k, l]) =>
          jsx(`button`, { type: `button`, class: art === k ? `on` : ``, "aria-pressed": art === k, onClick: () => setz((q) => (q.art = k || void 0)), children: l }, k),
        ),
      }),
      art === `breit` &&
        jsx(Lr, { label: `Profession 2`, value: p.name ?? ``, leerText: `– Profession wählen –`, optionen: nn.map((e) => ({ name: e.name, gruppe: e.gruppe, info: `${e.gp} GP` })), onChange: (v) => setz((q) => (q.name = v)) }),
      art === `veteran` &&
        varianten.length > 1 &&
        jsx(Lr, { label: `Variante (optional)`, value: p.name ?? ``, leerText: `dieselbe wie oben`, optionen: varianten.map((e) => ({ name: e.name, info: `${e.gp} GP` })), onChange: (v) => setz((q) => (q.name = v)) }),
      art === `frei` &&
        jsx(Fragment, {
          children: [
            jsx(Lr, { label: `Profession 2`, value: p.name ?? ``, leerText: `– Profession wählen –`, optionen: nn.map((e) => ({ name: e.name, gruppe: e.gruppe, info: `${e.gp} GP` })), onChange: (v) => setz((q) => (q.name = v)) }),
            jsx(`div`, {
              class: `imp-drei prof2-frei`,
              children: [
                jsx(`div`, { children: [jsx(`label`, { class: `fl`, children: `Kosten (GP)` }), jsx(`input`, { class: `f`, type: `number`, inputmode: `numeric`, value: p.gp ?? ``, onInput: (e) => setz((q) => (q.gp = e.target.value === `` ? void 0 : Number(e.target.value))) })] }),
                jsx(`div`, { children: [jsx(`label`, { class: `fl`, children: `AP für Talente` }), jsx(`input`, { class: `f`, type: `number`, inputmode: `numeric`, value: p.ap ?? ``, onInput: (e) => setz((q) => (q.ap = e.target.value === `` ? void 0 : Number(e.target.value))) })] }),
              ],
            }),
          ],
        }),
      art &&
        jsx(`div`, {
          class: `small prof2-summe`,
          children: art === `frei` ? `Kostet ${w.gp} GP · ${w.ap} AP zusätzlich für Talente (von Hand).` : [`Kostet ${w.gp} GP (${art === `breit` ? `7` : `3`} + GP der Profession) · ${w.ap} AP zusätzlich für Talente · bis zu ${w.akt} Talente neu aktivieren.`],
        }),
      art && art !== `frei` && (p.auto
        ? jsx(Prof2Automatik, { h })
        : jsx(`div`, { class: `small`, style: `margin-top:8px`, children: [`Boni, Vor-/Nachteile und verbilligte SF der zweiten Profession sind bei diesem Helden von Hand eingetragen. `, jsx(`button`, { class: `btn txt`, onClick: () => confirm(`Ab jetzt rechnet die App die Hälfte von LeP, AuP, MR und INI sowie die automatischen Vor- und Nachteile mit. Eigene Einträge dafür musst du dann selbst entfernen. Umstellen?`) && setz(() => {}, !0), children: `Automatisch rechnen` })] })),
      art === `frei` && jsx(`div`, { class: `small muted`, children: `LeP, AuP, MR und INI sowie Vor-/Nachteile und verbilligte SF trägst du bei der Hausregel selbst ein.` }),
      hinweis.map((t) => jsx(`div`, { class: `small prof2-warn`, children: t }, t)),
    ],
  });
}

function mu() {
  let e = Gs(aktHeld.value);
  return jsx(`table`, {
    class: `werte`,
    children: jsx(`tbody`, {
      children: [
        [
          [`Start-GP`, e.start],
          [`Rasse`, -e.rasse],
          [`Kultur`, -e.kultur],
          [`Profession`, -e.prof],
          [`2. Profession`, -e.prof2],
          [`Korrektur`, -e.korr],
          [`Eigenschaften`, -e.eig],
          [`SO-Punkte gekauft`, -e.so],
          [`Vorteile + SF (GP)`, -(e.vorteile + e.sf)],
          [`Nachteile`, e.nachteile],
          [`Schlechte Eigenschaften`, e.schlecht],
        ]
          .filter(([e, t]) => t !== 0 || e === `Start-GP`)
          .map(([e, t]) =>
            jsx(
              `tr`,
              {
                children: [
                  jsx(`td`, {
                    children: e,
                  }),
                  jsx(`td`, {
                    class: `n`,
                    children: e === `Start-GP` ? t : mitVorzeichen(t),
                  }),
                ],
              },
              e,
            ),
          ),
        jsx(`tr`, {
          children: [
            jsx(`td`, {
              children: jsx(`b`, {
                children: `Rest`,
              }),
            }),
            jsx(`td`, {
              class: `n`,
              children: jsx(`b`, {
                children: e.rest,
              }),
            }),
          ],
        }),
      ],
    }),
  });
}

// 1.142: Haar- und Augenfarbe stehen bei „Persönliches“
function HaarAugen() {
  let t = aktHeld.value;
  return (
        t.rasse &&
          Rs.haar[t.rasse] &&
          jsx(Fragment, {
            children: [
              jsx(`label`, {
                class: `fl`,
                children: `Haarfarbe`,
              }),
              jsx(`div`, {
                class: `chips`,
                children: Rs.haar[t.rasse].map((e) =>
                  jsx(
                    `button`,
                    {
                      class: `chip` + (t.haar === e ? ` on` : ``),
                      onClick: () =>
                        heldAendern((t) => {
                          t.haar = e;
                        }),
                      children: e,
                    },
                    e,
                  ),
                ),
              }),
              jsx(`label`, {
                class: `fl`,
                children: `Augenfarbe`,
              }),
              jsx(`div`, {
                class: `chips`,
                children: (Rs.augen[t.rasse] ?? []).map((e) =>
                  jsx(
                    `button`,
                    {
                      class: `chip` + (t.augen === e ? ` on` : ``),
                      onClick: () =>
                        heldAendern((t) => {
                          t.augen = e;
                        }),
                      children: e,
                    },
                    e,
                  ),
                ),
              }),
              Rs.farbtab[t.rasse] &&
                jsx(`details`, {
                  class: `ers-hilfe small muted`,
                  children: [
                    jsx(`summary`, { children: `Würfeltabelle für Haar- und Augenfarbe (W20)` }),
                    jsx(`div`, { children: [Rs.farbtab[t.rasse], ` (Wege der Helden S. 24ff.)`] }),
                  ],
                }),
            ],
          })
  );
}

const PFLICHTIG = (g) => [`Kaste`, `Stamm`, `Geschlecht`].includes(g);
/** 1.161: Varianten der Kultur und verweltlichte Elfen (WdH S. 76 f., 81) */
function KulturVarianten() {
  let h = aktHeld.value, l = kulturVarianten(h), da = kulturGewaehlt(h), offen = kulturOffen(h), w = weltlich(h),
    gruppen = [...new Set(l.map((x) => x.g ?? ``))].sort((a, b) => PFLICHTIG(b) - PFLICHTIG(a)),
    gp = (n) => (n ? `${n > 0 ? `+` : `−`}${Math.abs(n)} GP` : `±0 GP`),
    setze = (fn, text) => heldAendern((t) => { fn(t); rkpAnwenden(t); mindestwerteSetzen(t); }, { art: `Erschaffung`, text });
  if (!l.length && !weltlichMoeglich(h)) return null;
  return jsx(`div`, { class: `vorgaben`, children: [
    gruppen.map((g) => {
      let x = l.filter((y) => (y.g ?? ``) === g), mehr = x.some((y) => y.mehr), an = da.filter((y) => (y.g ?? ``) === g);
      return jsx(`div`, { style: `margin-bottom:10px`, children: [
        jsx(`div`, { class: `vorgaben-kopf`, children: [g || `Variante der Kultur`, jsx(`span`, { class: `small ` + (offen.includes(g) ? `warn-text` : `muted`), children: offen.includes(g) ? ` – bitte wählen` : mehr ? ` – mehrere möglich` : g && PFLICHTIG(g) ? `` : ` – freiwillig` })] }),
        jsx(`div`, { class: `chips`, children: x.map((y) => jsx(`button`, { type: `button`, class: `chip` + (an.includes(y) ? ` on` : ``), "aria-pressed": an.includes(y), onClick: () => setze((t) => kulturWaehlen(t, y.n), an.includes(y) ? `Ohne Variante ${y.n}` : `Variante ${y.n}`), children: `${y.n} (${gp(y.gp)})` }, y.n)) }),
        an.map((y) => y.t && jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: an.length > 1 ? `${y.n}: ${y.t}` : y.t }, y.n)),
      ] }, g);
    }),
    weltlichMoeglich(h) && jsx(`div`, { class: `row`, style: `margin-top:10px;gap:8px;align-items:center`, children: [
      jsx(`div`, { class: `grow`, children: [jsx(`div`, { children: `Verweltlicht (+5 GP)` }), jsx(`div`, { class: `small muted`, children: `Ohne Elfische Weltsicht, Große Meditation und verbilligte Regeneration I; AsP −3, MR −1 (WdH S. 76).` })] }),
      jsx(SchalterFeld, { checked: w, onChange: (an) => setze((x) => (an ? (x.ers.weltlich = !0) : delete x.ers.weltlich), an ? `Verweltlichter Elf` : `Nicht mehr verweltlicht`) }),
    ] }),
  ] });
}
/** 1.161: Der Wanderer ist ein Zusatz zu einer elfischen Profession (WdH S. 166) */
function WandererWahl() {
  let h = aktHeld.value, elf = elfProfessionen(),
    setze = (fn, text) => heldAendern((t) => { fn(t); mindestwerteSetzen(t); rkpAnwenden(t); }, { art: `Erschaffung`, text });
  if (h.profession === `Wanderer`) return jsx(`div`, { class: `vorgaben`, children: [
    jsx(`div`, { class: `vorgaben-kopf`, children: `Grundprofession des Wanderers` }),
    jsx(`div`, { class: `small muted`, children: `Der Wanderer hat vorher eine elfische Profession erlernt. Ihre Werte kommen dazu, der Wanderer kostet 2 GP extra.` }),
    jsx(Lr, { label: `Elfische Profession`, value: ``, leerText: `– wählen –`, optionen: elf.map((n) => ({ name: n, info: `${professionGP(n)} GP` })), onChange: (n) => n && setze((t) => { t.profession = n; t.ers.wanderer = !0; }, `Wanderer mit Grundprofession ${n}`) }),
  ] });
  if (!elf.includes(h.profession)) return null;
  return jsx(`div`, { class: `row`, style: `margin-top:10px;gap:8px;align-items:center`, children: [
    jsx(`div`, { class: `grow`, children: [jsx(`div`, { children: `Wanderer (+2 GP)` }), jsx(`div`, { class: `small muted`, children: `Zusatz: Nachteil Sippenlosigkeit, weitere Talente, Voraussetzung MU 12 (WdH S. 166).` })] }),
    jsx(SchalterFeld, { checked: istWanderer(h), onChange: (an) => setze((t) => (an ? (t.ers.wanderer = !0) : delete t.ers.wanderer), an ? `Wanderer` : `Kein Wanderer mehr`) }),
  ] });
}
function hu({ art: e }) {
  let t = aktHeld.value,
    n = heldWerte.value,
    r = rassenDaten.get(t.rasse),
    i = kulturVon(t),
    a = professionDaten.get(t.profession),
    o = (e) =>
      e
        ? EIGENSCHAFTEN.filter((t) => e[t])
            .map((t) => `${t} ${mitVorzeichen(e[t])}`)
            .join(`, `)
        : ``;
  if (e === `rasse`)
    return jsx(Fragment, {
      children: [
        jsx(Lr, {
          label: `Rasse`,
          value: t.rasse,
          optionen: en.map((e) => ({
            name: e.name,
            info: `${e.gp} GP`,
          })),
          onChange: (e) =>
            heldAendern((t) => {
              t.rasse = e;
              rkpAnwenden(t);
              mindestwerteSetzen(t);
            }, { art: `Erschaffung`, text: `Rasse ${e}: Vorgaben übernommen` }),
        }),
        r &&
          jsx(`div`, {
            class: `card`,
            style: `background:var(--surface2);box-shadow:none`,
            children: [
              jsx(`div`, {
                children: [r.gp, ` GP`, o(r.eig) ? ` · ${o(r.eig)}` : ``],
              }),
              jsx(`div`, {
                class: `small muted`,
                children: [
                  `LeP `,
                  mitVorzeichen(r.lep),
                  `, AuP `,
                  mitVorzeichen(r.aup),
                  `, AsP `,
                  mitVorzeichen(r.asp),
                  `, MR `,
                  mitVorzeichen(r.mr),
                  `, INI `,
                  mitVorzeichen(r.ini),
                ],
              }),
              (r.vn || r.hinweis) &&
                jsx(`div`, {
                  class: `small`,
                  style: `margin-top:6px`,
                  children: [r.vn, r.hinweis].filter(Boolean).join(` `),
                }),
            ],
          }),
        t.rasse && jsx(VorgabenKarte, { quelle: `Rasse` }),
      ],
    });
  if (e === `kultur`)
    return jsx(Fragment, {
      children: [
        jsx(Lr, {
          label: `Kultur`,
          value: t.kultur,
          farbInfo: t.rasse
            ? `Grün: übliche Kultur der Rasse ${t.rasse}. Ohne Farbe: möglich, mit dem Meister absprechen. Rot: laut Wege der Helden (S. 25–38) nicht vorgesehen.`
            : `Erst eine Rasse wählen, dann zeigen die Farben, welche Kulturen passen.`,
          optionen: tn.map((e) => ({
            name: e.name,
            info: `${e.gp} GP` + (kulturFarbe(t.rasse, e.name) === `gut` ? ` · üblich` : kulturFarbe(t.rasse, e.name) === `schlecht` ? ` · unpassend` : t.rasse && RASSE_KULTUR[t.rasse] ? ` · möglich` : ``),
            farbe: kulturFarbe(t.rasse, e.name),
            farbText: `${e.name} ist für ${t.rasse} laut Wege der Helden nicht vorgesehen – nur mit Zustimmung des Meisters.`,
          })),
          onChange: (e) =>
            heldAendern((t) => {
              t.kultur = e;
              rkpAnwenden(t);
              mindestwerteSetzen(t);
            }, { art: `Erschaffung`, text: `Kultur ${e}: Vorgaben übernommen` }),
        }),
        jsx(KulturVarianten, {}),
        t.kultur && jsx(VorgabenKarte, { quelle: `Kultur` }),
        i &&
          jsx(`div`, {
            class: `card`,
            style: `background:var(--surface2);box-shadow:none`,
            children: [
              jsx(`div`, {
                children: [i.gp, ` GP`, o(i.eig) ? ` · ${o(i.eig)}` : ``],
              }),
              jsx(`div`, {
                class: `small muted`,
                children: [
                  `LeP `,
                  mitVorzeichen(i.lep),
                  `, AuP `,
                  mitVorzeichen(i.aup),
                  `, MR `,
                  mitVorzeichen(i.mr),
                  ` · SO-Max `,
                  i.soMax ?? `keines`,
                ],
              }),
              i.hinweis &&
                jsx(`div`, {
                  class: `small`,
                  style: `margin-top:6px`,
                  children: i.hinweis,
                }),
            ],
          }),
        jsx(fu, {
          children: [jsx(FarbLegende, {}), `In der Auswahl sind die Kulturen nach der gewählten Rasse eingefärbt: grün = üblich, ohne Farbe = möglich (mit dem Meister absprechen), rot = nicht vorgesehen (Wege der Helden S. 25–38).`],
        }),
      ],
    });
  let s = Zs(t, n);
  return jsx(Fragment, {
    children: [
      jsx(Lr, {
        label: `Profession`,
        value: t.profession,
        farbInfo: t.kultur ? `Grün: laut Wege der Helden für ${t.kultur} üblich, rot: nicht vorgesehen, ohne Farbe: keine Angabe im Buch.` : `Erst eine Kultur wählen, dann zeigen die Farben, welche Professionen passen.`,
        optionen: (wdhFarbenHolen(), nn).map((e) => ({
          farbe: profFarbe(t.kultur, e.name),
          farbText: `${e.name} ist laut Wege der Helden für die Kultur ${t.kultur} nicht vorgesehen – nur mit Zustimmung des Meisters.`,
          gruppe: e.gruppe,
          name: e.name,
          info: [
            PROFESSION_VORGABEN[e.name]?.basis ? `Variante von ${PROFESSION_VORGABEN[e.name].basis}: ${professionGP(e.name)} GP (+${e.gp})` : `${e.gp} GP`,
            e.typ === `magie`
              ? `zauberkundig`
              : e.typ === `geweiht`
                ? `geweiht`
                : ``,
          ]
            .filter(Boolean)
            .join(` · `),
        })),
        onChange: (e) =>
          heldAendern((t) => {
            t.profession = e;
            mindestwerteSetzen(t);
            rkpAnwenden(t);
          }, { art: `Erschaffung`, text: `Profession ${e}: Mindestwerte und Vorgaben eingestellt` }),
      }),
      jsx(WandererWahl, {}),
      t.profession && jsx(VorgabenKarte, { quelle: `Profession` }),
      handwerkWahl(t) && jsx(HandwerkWahl, {}),
      a &&
        jsx(`div`, {
          class: `card`,
          style: `background:var(--surface2);box-shadow:none`,
          children: [
            jsx(`div`, {
              children: [
                professionGP(t.profession) + (istWanderer(t) ? 2 : 0),
                ` GP`,
                PROFESSION_VORGABEN[t.profession]?.basis ? ` (${PROFESSION_VORGABEN[t.profession].basis} + ${a.gp})` : ``,
                ` · SO `,
                a.soMin ?? `–`,
                ` bis `,
                a.soMax ?? `–`,
                a.typ
                  ? ` · ${a.typ === `magie` ? `zauberkundig` : `geweiht`}`
                  : ``,
              ],
            }),
            jsx(`div`, {
              class: `small muted`,
              children: [
                `LeP `,
                mitVorzeichen(a.lep),
                `, AuP `,
                mitVorzeichen(a.aup),
                `, AsP `,
                mitVorzeichen(a.asp),
                `, KaP `,
                mitVorzeichen(a.kap),
                `, MR `,
                mitVorzeichen(a.mr),
              ],
            }),
            s.text &&
              jsx(`div`, {
                class: `small`,
                style: `margin-top:6px`,
                children: [`Voraussetzungen: `, s.text],
              }),
            s.fehl.length > 0 &&
              jsx(`div`, {
                class: `small`,
                style: `color:var(--bad);margin-top:4px`,
                children: [
                  `Fehlt: `,
                  s.fehl.join(`, `),
                  ` (kann nach den Eigenschaften erfüllt sein)`,
                ],
              }),
          ],
        }),
      t.profession && jsx(Prof2Wahl, {}),
      jsx(du, {
        l: `Sozialstatus (höchstens ${Ys(t)})`,
        v: Number(t.so) || 0,
        set: (e) =>
          heldAendern((t) => {
            t.so = e || ``;
          }),
        min: 0,
        max: 20,
      }),
      jsx(du, {
        l: `SO-Punkte über dem Mindestwert gekauft (je 1 GP)`,
        s: a?.soMin ? `Mindestwert der Profession: ${a.soMin}` : void 0,
        v: t.ers.soKauf,
        set: (e) =>
          heldAendern((t) => {
            t.ers.soKauf = e;
          }),
        min: 0,
        max: 20,
      }),
      jsx(du, {
        l: `Korrektur / Sonstiges (GP)`,
        v: t.ers.korrGP,
        set: (e) =>
          heldAendern((t) => {
            t.ers.korrGP = e;
          }),
      }),
    ],
  });
}

function gu() {
  let e = aktHeld.value,
    t = heldWerte.value,
    n = Us(e.ers.startGP),
    r = eigGPMax(e),
    i = Ws(e);
  return jsx(Fragment, {
    children: [
      jsx(ErsHilfe, {
        children: [
          `Je Eigenschaft 8 bis `,
          n,
          ` GP, zusammen höchstens `,
          r,
          ` GP. Start = GP-Wert + Rasse/Kultur, Maximum = Start × 1,5.`,
        ],
      }),
      jsx(`div`, {
        class: `list`,
        style: `box-shadow:none`,
        children: EIGENSCHAFTEN.map((r) =>
          jsx(
            `div`,
            {
              class: `item`,
              children: [
                jsx(`span`, {
                  style: {
                    width: `6px`,
                    height: `28px`,
                    borderRadius: `3px`,
                    background: EIG_FARBEN[r],
                  },
                }),
                jsx(`div`, {
                  class: `grow`,
                  children: [
                    jsx(`div`, {
                      class: `t`,
                      children: [EIG_NAMEN[r], ` (`, r, `)`],
                    }),
                    jsx(`div`, {
                      class: `s`,
                      children: [
                        `Mod. `,
                        mitVorzeichen(t.startwert[r] - e.eig[r].start),
                        ` · Start `,
                        t.startwert[r],
                        ` · Max `,
                        t.max[r],
                      ],
                    }),
                  ],
                }),
                jsx(Zaehler, {
                  value: e.eig[r].start,
                  min: 8,
                  max: n,
                  eingabe: !1,
                  onChange: (e) =>
                    heldAendern((t) => {
                      t.eig[r].start = e;
                    }),
                }),
              ],
            },
            r,
          ),
        ),
      }),
      jsx(`div`, {
        class: `row`,
        style: `margin-top:10px`,
        children: [
          jsx(`span`, {
            class: `grow`,
            children: `Summe GP Eigenschaften`,
          }),
          jsx(`b`, {
            style: {
              color: i > r ? `var(--bad)` : void 0,
            },
            children: [i, ` / `, r],
          }),
        ],
      }),
    ],
  });
}

function _u() {
  let e = aktHeld.value,
    t = heldWerte.value,
    n = ec(e, t),
    [r, i] = useState(``),
    a = Rs.sprachen.map((e) => ({
      name: e,
    }));
  return jsx(Fragment, {
    children: [
      jsx(Lr, {
        label: `Muttersprache (TaW KL − 2 = ${Math.max(0, t.startwert.KL - 2)})`,
        value: e.ers.mutter,
        optionen: a,
        onChange: (e) =>
          heldAendern((t) => {
            t.ers.mutter = e;
          }),
      }),
      jsx(Lr, {
        label: `Zweitsprache (TaW KL − 4 = ${Math.max(0, t.startwert.KL - 4)})`,
        value: e.ers.zweit,
        optionen: a,
        onChange: (e) =>
          heldAendern((t) => {
            t.ers.zweit = e;
          }),
      }),
      jsx(`div`, {
        class: `row`,
        style: `margin-top:14px`,
        children: [
          jsx(`span`, {
            class: `grow`,
            children: `Startkapital (SO² × Adel 2, + 20 × SO je Stufe Ausrüstungsvorteil)`,
          }),
          jsx(`b`, {
            children: [Xs(e), ` S`],
          }),
        ],
      }),
      jsx(`div`, {
        class: `card`,
        style: `background:var(--surface2);box-shadow:none`,
        children: [
          jsx(`div`, {
            class: `small muted`,
            children: `„Startwerte eintragen“ setzt:`,
          }),
          n.zeilen.length
            ? n.zeilen.map((e) =>
                jsx(
                  `div`,
                  {
                    class: `small`,
                    children: [`· `, e],
                  },
                  e,
                ),
              )
            : jsx(`div`, {
                class: `small`,
                children: `nichts – Sprachen wählen, Begabung mit Ziel ankreuzen oder Sozialstatus eintragen`,
              }),
          e.ers.startGebucht &&
            jsx(`div`, {
              class: `small`,
              style: `color:var(--warn);margin-top:6px`,
              children: [`Bereits eingetragen am `, e.ers.startGebucht, `.`],
            }),
          jsx(`button`, {
            class: `btn block`,
            style: `margin-top:10px`,
            disabled: !n.zeilen.length,
            onClick: () => {
              if (e.ers.startGebucht && !confirm(`Die Startwerte sind schon eingetragen. Noch einmal eintragen zählt Geld und Begabungen doppelt. Trotzdem?`)) return;
              let t = tc(e);
              (heldAendern(
                (e) => {
                  Object.assign(e, t.h);
                },
                {
                  art: `Erschaffung`,
                  text: `Startwerte: ${t.text}`,
                },
              ),
                i(`Eingetragen: ${t.text}`));
            },
            children: `Startwerte eintragen`,
          }),
          r &&
            jsx(`div`, {
              class: `small`,
              style: `margin-top:6px`,
              children: r,
            }),
        ],
      }),
    ],
  });
}

/** Kennung des Kulturpakets; seit 1.161 mit Handwerk und Sprachen, darum lädt es sich bei halbfertigen Helden neu */
const kulturPaket = (h) => `${h.kultur}#3${kulturVariante(h) ? `|${kulturVariante(h).n}` : ``}`,
  profPaket = (h) => h.profession + (istWanderer(h) ? `, Wanderer` : ``);
function wdhRKZeilen(e, t, n) {
  let e0 = e;
  let r = e.ers.pakete.filter((e) => e.quelle !== t || e.gebucht);
  for (let [e, i, a, o] of t === `Kultur` ? kulturZeilen(e0, n.z) : n.z) r.push({ id: Kn(), quelle: t, art: e, name: i, wert: a, gebucht: !1, ...(o ? { alt: o } : {}) });
  e.ers.pakete = r;
  t === `Rasse` ? (e.ers.wdhRasse = e.rasse) : (e.ers.wdhKultur = kulturPaket(e));
}

function wdhVorschlag(e) {
  let t = wdhPakete.value;
  return t ? (t[e] ?? t[PROF_FIX[e]] ?? null) : null;
}

/** 1.156: gebuchte Zeilen der alten Profession wieder abziehen */
function paketZurueck(h) {
  for (let z of h.ers.pakete.filter((x) => x.quelle === `Profession` && x.gebucht)) {
    // wie beim Buchen: „Lesen/Schreiben: …“, „Sprachen kennen: …“
    let n = String(nc(z, h)).trim().toLowerCase(),
      ziel = z.art === `Kampftalent` ? h.kampf.talente : z.art === `Zauber` ? h.zauber : z.art === `SF` ? h.sf : h.talente,
      k = Object.keys(ziel ?? {}).find((x) => x.toLowerCase() === n),
      feld = z.art === `Zauber` ? `zfw` : `taw`;
    if (!k) continue;
    if (z.art === `SF`) { ziel[k].bez === `frei` && delete ziel[k]; continue; }
    let x = ziel[k];
    ((x[feld] = (x[feld] ?? 0) - z.wert), (x.pk = (x.pk ?? 0) - z.wert));
    z.art === `Kampftalent` && (x.at = Math.max(0, Math.min(x[feld], (x.at ?? 0) - (_n.get(k)?.art === `NK` ? Math.floor((z.wert + 1) / 2) : 0))));
    // Basistalente bleiben auf 0 stehen
    x.pk <= 0 && x[feld] <= 0 && (talentDaten.get(k)?.basis || [`Raufen`, `Ringen`].includes(k) ? ((x[feld] = 0), delete x.pk) : delete ziel[k]);
  }
  h.ers.pakete = h.ers.pakete.filter((x) => x.quelle !== `Profession`);
}
function wdhZeilenUebernehmen(e, t) {
  let n = e.ers.pakete.filter((e) => e.quelle !== `Profession` || e.gebucht);
  for (let [e, r, i, a] of t.z)
    n.push({ id: Kn(), quelle: `Profession`, art: e, name: r, wert: i, gebucht: !1, ...(a ? { alt: a } : {}) });
  ((e.ers.pakete = n), (e.ers.wdhProf = profPaket(e)));
  handwerkAnwenden(e);
}

function WdhPaketKarte() {
  let e = aktHeld.value;
  useEffect(() => {
    (wdhPaketeLaden(), wdhRKHolen());
  }, []);
  let _rk = wdhRK.value,
    _ra = _rk?.rasse?.[e.rasse],
    _ku = _rk?.kultur?.[e.kultur];
  useEffect(() => {
    _ra && e.ers.wdhRasse !== e.rasse && !e.ers.pakete.some((e) => e.quelle === `Rasse` && e.gebucht) &&
      heldAendern((e) => wdhRKZeilen(e, `Rasse`, _ra), { art: `Erschaffung`, text: `Paket-Vorschlag Rasse ${e.rasse}` });
  }, [e.rasse, !!_ra]);
  useEffect(() => {
    _ku && e.ers.wdhKultur !== kulturPaket(e) && !e.ers.pakete.some((e) => e.quelle === `Kultur` && e.gebucht) &&
      heldAendern((e) => wdhRKZeilen(e, `Kultur`, _ku), { art: `Erschaffung`, text: `Paket-Vorschlag Kultur ${e.kultur}` });
  }, [kulturPaket(e), !!_ku]);
  let t = wdhVorschlag(e.profession),
    wa = istWanderer(e) ? wdhVorschlag(`Wanderer`) : null;
  if (t && wa) t = { ...t, z: zeilenDazu(t.z, wa.z) };
  if (
    (useEffect(() => {
      t &&
        e.ers.wdhProf !== profPaket(e) &&
        !e.ers.pakete.some((e) => e.quelle === `Profession` && e.gebucht) &&
        heldAendern((e) => wdhZeilenUebernehmen(e, t), { art: `Erschaffung`, text: `Paket-Vorschlag ${e.profession} (${String(t.q ?? ``).split(` – `)[0]})` });
    }, [profPaket(e), !!t]),
    !e.profession)
  )
    return null;
  return jsx(`div`, {
    class: `card`,
    style: `background:var(--surface2);box-shadow:none`,
    children: !wdhPakete.value
      ? jsx(`div`, { class: `small muted`, children: `Lade Vorschlag aus Wege der Helden …` })
      : !t
        ? jsx(`div`, { class: `small muted`, children: [`Für „`, e.profession, `“ gibt es noch keinen Vorschlag – Paketzeilen bitte von Hand eintragen.`] })
        : [
            jsx(`div`, { class: `small`, style: `margin-bottom:6px`, children: [
              `Rasse: `, e.rasse ? (_ra ? `${_ra.z.length} Zeilen (${_ra.q})` : _rk ? `keine Talentänderungen bzw. kein Vorschlag` : `…`) : `–`, ` · Kultur: `,
              e.kultur ? (_ku ? `${_ku.z.length} Zeilen (${_ku.q})` : _rk ? `noch kein Vorschlag – bitte von Hand eintragen` : `…`) : `–`] }),
            e.ers.wdhProf && e.ers.wdhProf !== profPaket(e) && e.ers.pakete.some((x) => x.quelle === `Profession` && x.gebucht) && jsx(`div`, { class: `hinweis`, children: [
              `Gebucht ist noch das Paket von „${e.ers.wdhProf}“. `,
              jsx(`button`, { class: `btn ton`, style: `margin-top:8px`, onClick: () => heldAendern((h) => (paketZurueck(h), wdhZeilenUebernehmen(h, t)), { art: `Erschaffung`, text: `Paket ${e.ers.wdhProf} zurückgenommen` }), children: `Zurücknehmen und ${e.profession} laden` }),
            ] }),
            _ku?.h && jsx(`div`, { class: `small`, style: `color:var(--warn);margin-bottom:6px`, children: `Kultur: ${_ku.h}` }),
            jsx(`div`, { children: [jsx(`b`, { children: `Profession vorausgewählt` }), ` · `, String(t.q ?? ``).split(` – `)[0]] }),
            jsx(`div`, {
              class: `small muted`,
              style: `margin-top:4px`,
              children: /am Buch/.test(t.q)
                ? `Direkt von der Buchseite in Wege der Helden übernommen. Zeilen mit „oder“ antippen und Talent wählen.`
                : /geprüft 1\.11\d/.test(t.q)
                ? `Aus Wege der Helden übernommen und mit zwei Texterkennungen gegengeprüft, einzelne Fehler sind möglich. Zeilen mit „oder“ antippen und Talent wählen.`
                : `Aus Wege der Helden per Texterkennung übernommen. Bitte mit dem Buch vergleichen, bevor du buchst. Zeilen mit „oder“ antippen und Talent wählen.`,
            }),
            t.u?.length > 0 && jsx(`div`, { class: `small`, style: `color:var(--warn);margin-top:4px`, children: [`Unsicher, bitte im Buch nachsehen: `, t.u.join(`, `)] }),
            t.h && jsx(`div`, { class: `small`, style: `color:var(--warn);margin-top:4px`, children: t.h }),
            t.sf && jsx(`div`, { class: `small`, style: `margin-top:6px`, children: [`Sonderfertigkeiten laut Buch: `, t.sf] }),
            jsx(`button`, {
              class: `btn ton block`,
              style: `margin-top:10px`,
              onClick: () => heldAendern((e) => wdhZeilenUebernehmen(e, t), { art: `Erschaffung`, text: `Paket-Vorschlag neu geladen` }),
              children: `Vorschlag neu laden (ungebuchte Profession-Zeilen ersetzen)`,
            }),
          ],
  });
}

function vu() {
  let e = aktHeld.value,
    [t, n] = useState(``),
    [r, i] = useState(null),
    a = e.ers.pakete.find((e) => e.id === r),
    o = (e) => heldAendern((t) => e(t.ers.pakete.find((e) => e.id === r))),
    s = e.ers.pakete.filter((e) => !e.gebucht && e.name).length;
  return jsx(Fragment, {
    children: [
      jsx(fu, {
        children: `Ein Paket sind die Talente, Zauber und Sonderfertigkeiten, die Rasse, Kultur und Profession laut Wege der Helden mitbringen (z. B. Krieger: Schwerter +6). Zeilen eintragen, dann „Paket buchen“.`,
      }),
      jsx(WdhPaketKarte, {}),
      jsx(`div`, {
        class: `list`,
        children: [
          e.ers.pakete.filter((e) => e.name || e.id === r).map((e) =>
            jsx(
              `button`,
              {
                class: `item` + (e.gebucht ? ` off` : ``),
                onClick: () => i(e.id),
                children: [
                  jsx(`div`, {
                    class: `grow`,
                    children: [
                      jsx(`div`, {
                        class: `t`,
                        children: e.name || `Neue Zeile`,
                      }),
                      e.name && !e.gebucht && !ic(e.art).includes(e.name) &&
                        jsx(`div`, { class: `small`, style: `color:var(--bad)`, children: `Kein gültiger Eintrag – antippen und aus der Liste wählen` }),
                      jsx(`div`, {
                        class: `s`,
                        children: [
                          e.art,
                          ` · `,
                          e.quelle,
                          e.alt ? ` · oder: ${e.alt.filter((t) => t !== e.name).join(`, `)}` : ``,
                          e.gebucht ? ` · gebucht` : ``,
                        ],
                      }),
                    ],
                  }),
                  jsx(`span`, {
                    class: `wert`,
                    children: e.art === `SF` ? `` : mitVorzeichen(e.wert),
                  }),
                ],
              },
              e.id,
            ),
          ),
          jsx(`button`, {
            class: `item`,
            onClick: () => {
              let e = Kn();
              (heldAendern((t) => {
                t.ers.pakete.push({
                  id: e,
                  name: ``,
                  art: `Talent`,
                  wert: 1,
                  quelle: `Profession`,
                  gebucht: !1,
                });
              }),
                i(e));
            },
            children: jsx(`span`, {
              class: `grow t`,
              style: `color:var(--text);font-weight:600`,
              children: `+ Paketzeile`,
            }),
          }),
        ],
      }),
      jsx(`button`, {
        class: `btn block`,
        style: `margin-top:12px`,
        disabled: !s,
        onClick: () => {
          let t = rc(e);
          (heldAendern(
            (e) => {
              Object.assign(e, t.h);
              // die Spezialisierung im Haupttalent braucht das gebuchte Talent
              handwerkWahl(e) && rkpAnwenden(e);
            },
            {
              art: `Erschaffung`,
              text: `Paket: ${t.n} Zeilen gebucht${t.fehl.length ? `; nicht gefunden: ${t.fehl.join(`, `)}` : ``}`,
            },
          ),
            n(
              `${anz(t.n, `Zeile`, `Zeilen`)} gebucht.${t.fehl.length ? ` Nicht gefunden (Name prüfen): ${t.fehl.join(`, `)}` : ``}`,
            ));
        },
        children: [`Paket buchen (`, s, ` offen)`],
      }),
      t &&
        jsx(`div`, {
          class: `hinweis`,
          children: t,
        }),
      jsx(Sheet, {
        open: !!a,
        onClose: () => {
          a && !a.name && heldAendern((e) => { e.ers.pakete = e.ers.pakete.filter((e) => e.id !== a.id); });
          i(null);
        },
        children:
          a &&
          jsx(Fragment, {
            children: [
              jsx(`h3`, {
                children: `Paketzeile`,
              }),
              a.alt &&
                jsx(Fragment, {
                  children: [
                    jsx(`label`, { class: `fl`, children: `Wahl laut Buch („oder“)` }),
                    jsx(`div`, {
                      class: `chips`,
                      children: a.alt.map((e) =>
                        jsx(`button`, { class: `chip` + (a.name === e ? ` on` : ``), onClick: () => o((t) => { t.name = e; }), children: e }, e),
                      ),
                    }),
                  ],
                }),
              jsx(`label`, {
                class: `fl`,
                children: `Art`,
              }),
              jsx(`div`, {
                class: `chips`,
                children: Xn.map((e) =>
                  jsx(
                    `button`,
                    {
                      class: `chip` + (a.art === e ? ` on` : ``),
                      onClick: () =>
                        o((t) => {
                          ((t.art = e), (t.name = ``));
                        }),
                      children: e,
                    },
                    e,
                  ),
                ),
              }),
              jsx(Lr, {
                label: `Talent / Zauber / SF`,
                value: a.name,
                optionen: ic(a.art).map((e) => ({
                  name: e,
                })),
                onChange: (e) =>
                  o((t) => {
                    t.name = e;
                  }),
                leerText: `wählen …`,
              }),
              a.art !== `SF` &&
                jsx(du, {
                  l: `Wert laut Buch`,
                  v: a.wert,
                  set: (e) =>
                    o((t) => {
                      t.wert = e;
                    }),
                }),
              jsx(`label`, {
                class: `fl`,
                children: `Quelle`,
              }),
              jsx(`div`, {
                class: `chips`,
                children: Zn.map((e) =>
                  jsx(
                    `button`,
                    {
                      class: `chip` + (a.quelle === e ? ` on` : ``),
                      onClick: () =>
                        o((t) => {
                          t.quelle = e;
                        }),
                      children: e,
                    },
                    e,
                  ),
                ),
              }),
              a.gebucht &&
                jsx(`div`, {
                  class: `hinweis`,
                  children: `Bereits gebucht – Änderungen wirken nicht mehr.`,
                }),
              jsx(`div`, {
                class: `row`,
                style: `margin-top:16px`,
                children: [
                  jsx(`button`, {
                    class: `btn ton grow gefahr`,
                    onClick: () => {
                      (heldAendern((e) => {
                        e.ers.pakete = e.ers.pakete.filter(
                          (e) => e.id !== a.id,
                        );
                      }),
                        sheetSchliessen());
                    },
                    children: `Löschen`,
                  }),
                  jsx(`button`, {
                    class: `btn grow`,
                    onClick: sheetSchliessen,
                    children: `Fertig`,
                  }),
                ],
              }),
            ],
          }),
      }),
    ],
  });
}

function yu() {
  let e = aktHeld.value,
    _wv = (wdhPaketeLaden(), wdhVorschlag(e.profession)),
    // schon übernommen: nicht noch einmal vorausfüllen
    da = e.ers.ausrFuer === e.profession,
    [t, n] = useState(() => (da ? `` : (_wv?.a ?? ``))),
    _vg = useRef(da);
  useEffect(() => {
    _wv?.a && !_vg.current && !t && ((_vg.current = !0), n(_wv.a));
  }, [_wv?.a]);
  let _dummy = 0,
    [r, i] = useState(``);
  return jsx(Fragment, {
    children: [
      jsx(fu, {
        children: [
          `Startkapital: `,
          Xs(e),
          ` Silbertaler.`,
        ],
      }),
      jsx(`label`, {
        class: `fl`,
        children: `Startausrüstung aus Wege der Helden (mit Komma oder Semikolon getrennt)`,
      }),
      _wv?.a && jsx(`div`, { class: `small muted`, style: `margin-bottom:4px`, children: [da ? `Schon ins Inventar übernommen (` : `Vorausgefüllt aus `, _wv.q.replace(/\s*–\s*geprüft.*$/, ``), da ? `).` : `. Bitte prüfen: Bei „oder“ nur das Gewählte stehen lassen, Waffen und Rüstung unten antippen.`] }),
      jsx(`textarea`, {
        class: `f`,
        rows: 3,
        value: t,
        onInput: (e) => n(e.target.value),
      }),
      jsx(`button`, {
        class: `btn block ton`,
        style: `margin-top:8px`,
        disabled: !t.trim(),
        onClick: () => {
          let r = ac(e, t);
          (heldAendern(
            (e) => {
              Object.assign(e, r.h);
              e.ers.ausrFuer = e.profession;
            },
            {
              art: `Inventar`,
              text: `Startausrüstung: ${r.n} Gegenstände`,
            },
          ),
            i(
              `${r.n} Gegenstände eingetragen – Gewicht und Wert bitte ergänzen.`,
            ),
            n(``));
        },
        children: `Ins Inventar übernehmen`,
      }),
      r &&
        jsx(`div`, {
          class: `hinweis`,
          children: r,
        }),
      jsx(StartWaffen, { text: t || (_wv?.a ?? ``) }),
      jsx(_c, {}),
    ],
  });
}

function arsenalTreffer(e) {
  let t = ` ` + String(e ?? ``).toLowerCase().replace(/[^a-zäöüß ]/g, ` `) + ` `,
    n = (e) => e.toLowerCase().replace(/\(.*?\)|-\)/g, ``).replace(/[^a-zäöüß ]/g, ` `).trim(),
    r = [];
  for (let [i, a] of [[`nk`, El.nk], [`fk`, El.fk], [`ruestung`, El.ruestungen]])
    for (let o of a ?? []) {
      let a = n(o.name);
      if (/\(einhändig\)$/.test(o.name)) continue; // 1.123: einhändige Fassung nur in der Waffenliste
      a.length > 3 && t.includes(` ` + a + ` `) && !r.some((e) => e.name === o.name) && r.push({ art: i, name: o.name, d: o });
    }
  return r;
}

function StartWaffen({ text: e }) {
  let t = aktHeld.value,
    n = arsenalTreffer(e);
  if (!n.length) return null;
  let r = (e) =>
    e.art === `ruestung`
      ? t.kampf.ruestung.some((t) => t.name === e.name)
      : t.kampf[e.art].some((t) => t.name === e.name);
  return jsx(`div`, {
    class: `card`,
    style: `background:var(--surface2);box-shadow:none;margin-top:10px`,
    children: [
      jsx(`b`, { children: [`Waffen und Rüstung aus der Startausrüstung`, jsx(InfoI, { text: `Im Text erkannt – antippen trägt sie mit den Arsenal-Werten auf der Seite „Kampf“ ein.` })] }),
      jsx(`div`, {
        class: `chips`,
        children: n.map((e) =>
          jsx(
            `button`,
            {
              class: `chip` + (r(e) ? ` on` : ``),
              disabled: r(e),
              onClick: () =>
                heldAendern(
                  (t) => {
                    let n = Fn();
                    if (e.art === `nk`) {
                      let r = { ...$l(), id: n };
                      (Pl(r, e.d, () => !1), t.kampf.nk.push(r), t.kampf.waffe || (t.kampf.waffe = n));
                    } else if (e.art === `fk`) {
                      let r = { ...eu(), id: n };
                      (Fl(r, e.d, () => !1), t.kampf.fk.push(r));
                    } else {
                      let r = { ...tu(), id: n };
                      (Rl(r, e.d), t.kampf.ruestung.push(r));
                    }
                  },
                  { art: `Ausrüstung`, text: `${e.name} aus dem Arsenal (Startausrüstung)` },
                ),
              children: [r(e) ? mz(`✓ `) : `+ `, e.name],
            },
            e.name,
          ),
        ),
      }),
    ],
  });
}

function bu({ fertig: e, start }) {
  let t = aktHeld.value,
    n = heldWerte.value,
    r = Qs(t, n),
    [i, a] = useState(!1),
    o = r.some((e) => e.s === `fehler` || e.s === `offen`),
    s = () => {
      let n = oc(t);
      (heldAendern(
        (e) => {
          Object.assign(e, n.h);
        },
        {
          art: `Erschaffung`,
          text: n.text,
        },
      ),
        e());
    };
  // 1.142: „Abschließen“ steht in der unteren Leiste
  start.current = () => (o ? a(!0) : s());
  return jsx(Fragment, {
    children: [
      jsx(`div`, {
        class: `card`,
        style: `margin-top:0`,
        children: [
          jsx(`h2`, {
            children: `Prüfung`,
          }),
          r.map((e, t) =>
            jsx(
              `div`,
              {
                class: `row`,
                style: `margin:4px 0;align-items:flex-start`,
                children: [
                  jsx(`b`, {
                    style: {
                      color: lu[e.s],
                      width: `16px`,
                    },
                    children: cu[e.s],
                  }),
                  jsx(`span`, {
                    class: `grow small`,
                    children: e.t,
                  }),
                ],
              },
              t,
            ),
          ),
        ],
      }),
      jsx(`div`, {
        class: `card`,
        children: [
          jsx(`h2`, {
            children: `GP-Bilanz`,
          }),
          jsx(mu, {}),
        ],
      }),
      jsx(fu, {
        children: [
          `Mit „Abschließen“ ist die Erschaffung beendet: Die Start-AP (`,
          Ks(n, t),
          `) gelten als erhalten, übrige Talent-AP bleiben als freie AP stehen, und beim Steigern gelten die normalen Regeln.`,
        ],
      }),
      jsx(Sheet, {
        open: i,
        onClose: () => a(!1),
        children: [
          jsx(`h3`, {
            children: `Offene Punkte`,
          }),
          jsx(`p`, {
            children: `Die Prüfung meldet noch Fehler oder offene Punkte. Trotzdem abschließen?`,
          }),
          jsx(`div`, {
            class: `row`,
            children: [
              jsx(`button`, {
                class: `btn ton grow`,
                onClick: sheetSchliessen,
                children: `Zurück`,
              }),
              jsx(`button`, {
                class: `btn grow`,
                onClick: () => {
                  (sheetSchliessen(), setTimeout(s, 50));
                },
                children: `Abschließen`,
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

function xu(e, t, n) {
  if (!n) return ``;
  switch (t) {
    case 2:
      return e.name.trim() && e.name !== `Neuer Held`
        ? ``
        : `Der Held hat noch keinen Namen.`;
    case 4:
      return e.rasse
        ? e.kultur
          ? xu(e, 6, n)
          : `Es ist noch keine Kultur gewählt.`
        : `Es ist noch keine Rasse gewählt.`;
    case 5:
      return e.kultur ? `` : `Es ist noch keine Kultur gewählt.`;
    case 6:
      return e.profession
        ? Zs(e, n).fehl.length
          ? `Laut Prüfung fehlt eine Voraussetzung der Profession (kann nach den Eigenschaften erfüllt sein).`
          : ``
        : `Es ist noch keine Profession gewählt.`;
    case 7: {
      let t = [],
        r = Us(e.ers.startGP);
      for (let n of EIGENSCHAFTEN)
        (e.eig[n].start < 8 || e.eig[n].start > r) &&
          t.push(`${n} ${e.eig[n].start} liegt nicht zwischen 8 und ${r}.`);
      return (
        Ws(e) > eigGPMax(e) &&
          t.push(`Die Eigenschaften kosten ${Ws(e)} GP, erlaubt sind ${eigGPMax(e)} GP.`),
        Zs(e, n).fehl.length &&
          t.push(`Eine Voraussetzung der Profession ist nicht erfüllt.`),
        t.join(` `)
      );
    }
    case 8: {
      let t = Bs(e),
        n = Gs(e),
        r = [];
      return (
        t.N + t.S < -nachteilGPMax(e) && r.push(`Die Nachteile bringen ${-(t.N + t.S)} GP, erlaubt sind ${nachteilGPMax(e)} GP.`),
        t.S < -schlechtGPMax(e) && r.push(`Die Schlechten Eigenschaften bringen ${-t.S} GP, erlaubt sind ${schlechtGPMax(e)} GP.`),
        n.rest < 0 && r.push(`Das GP-Konto ist um ${-n.rest} überzogen.`),
        r.join(` `)
      );
    }
    case 11: {
      let t = [],
        r = qs(e, n);
      return (
        r < 0 && t.push(`Die Talent-AP sind um ${-r} überzogen.`),
        e.ers.neuAkt > prof2Werte(e).akt && t.push(`Es sind mehr als ${prof2Werte(e).akt} Talente neu aktiviert.`),
        t.join(` `)
      );
    }
  }
  return ``;
}

function erschaffungsStand(e, t) {
  let n = ERSCHAFFUNG_SCHRITTE.filter((e) => cc(t, e)),
    r = wu(e.ers.schritt),
    i = n.includes(r) ? r : n[0];
  return {
    nr: n.indexOf(i) + 1,
    von: n.length,
    titel: ERSCHAFFUNG_TITEL[i] ?? sc[i - 1],
  };
}

// 1.94: Erklärtexte der Erschaffung nur auf Wunsch
function ErsHilfe({ children: e, titel: t = `So funktioniert dieser Schritt` }) {
  return jsx(`details`, { class: `ers-hilfe`, children: [jsx(`summary`, { children: t }), jsx(`div`, { children: e })] });
}

// 1.94: Schritt „Punkte festlegen“ (WdH: 110 GP, Nachteile ≤ 50, Schlechte Eigenschaften ≤ 30, Eigenschaften ≤ 100 GP)
function PunkteSchritt() {
  let e = aktHeld.value,
    setz = (fn) => heldAendern(fn),
    standard = e.ers.startGP === 110 && eigGPMax(e) === 100 && nachteilGPMax(e) === 50 && schlechtGPMax(e) === 30,
    zeile = (l, info, v, set, min, max, schritt = 1) =>
      jsx(`div`, {
        class: `ers-punkt`,
        children: [
          jsx(`div`, { class: `grow`, children: [jsx(`div`, { class: `t`, children: l }), jsx(`div`, { class: `small muted`, children: info })] }),
          jsx(Zaehler, { value: v, min, max, step: schritt, onChange: set }),
        ],
      });
  return jsx(Fragment, {
    children: [
      jsx(`p`, { class: `ers-lead`, children: `Legt fest, wie viele Punkte für diesen Helden zur Verfügung stehen. Im Zweifel die Standardwerte aus Wege der Helden lassen oder den Meister fragen.` }),
      jsx(`label`, { class: `fl`, children: `Generierungspunkte (GP)` }),
      jsx(G, {
        value: String(e.ers.startGP),
        options: [[`110`, `110 Standard`], [`120`, `120`], [`130`, `130`], [`140`, `140`]],
        onChange: (v) => setz((t) => { t.ers.startGP = Number(v); t.ers.eigMax = Hs(Number(v)); }),
      }),
      jsx(`div`, { class: `small muted`, style: `margin:6px 2px 14px`, children: `Mehr als 110 GP sind eine Expertenregel (WdH); sie erhöhen auch die Grenze für Eigenschaften.` }),
      jsx(`div`, {
        class: `list`,
        children: [
          zeile(`Eigenschaften höchstens`, `GP für die acht Eigenschaften (Standard ${Hs(e.ers.startGP)})`, eigGPMax(e), (v) => setz((t) => { t.ers.eigMax = v; }), 64, 160),
          zeile(`Nachteile höchstens`, `GP, die Nachteile insgesamt bringen dürfen (Standard 50)`, nachteilGPMax(e), (v) => setz((t) => { t.ers.maxNachteile = v; }), 0, 100),
          zeile(`Schlechte Eigenschaften höchstens`, `davon aus Schlechten Eigenschaften (Standard 30)`, schlechtGPMax(e), (v) => setz((t) => { t.ers.maxSchlecht = v; }), 0, 100),
        ],
      }),
      !standard &&
        jsx(`button`, {
          class: `btn ton block`,
          style: `margin-top:12px`,
          onClick: () => setz((t) => { t.ers.startGP = 110; t.ers.eigMax = 100; t.ers.maxNachteile = 50; t.ers.maxSchlecht = 30; }),
          children: `Standardwerte wiederherstellen`,
        }),
    ],
  });
}

// 1.94: Übersicht aller Schritte; erledigte Schritte lassen sich direkt anspringen
function ErsSchrittLeiste({ schritte: s, aktuell: l, springe: d }) {
  let ref = useRef(null),
    u = s.indexOf(l);
  useEffect(() => { ref.current?.querySelector(`.akt`)?.scrollIntoView({ inline: `center`, block: `nearest` }); }, [l]);
  return jsx(`ol`, {
    class: `ers-schritte`,
    ref,
    children: s.map((k, i) =>
      jsx(`li`, {
        class: i === u ? `akt` : i < u ? `fertig` : ``,
        children: jsx(`button`, {
          disabled: i > u,
          "aria-current": i === u ? `step` : void 0,
          onClick: () => d(k),
          children: [jsx(`span`, { class: `nr`, children: i < u ? mz(`✓`) : i + 1 }), ERSCHAFFUNG_KURZ[k] ?? ERSCHAFFUNG_TITEL[k] ?? sc[k - 1]],
        }),
      }, k),
    ),
  });
}

function ErschaffungSeite({ fertig: e }) {
  useEffect(() => {
    let h = aktHeld.value;
    h && !h.ers.fertig && (h.rasse || h.kultur) && h.ers.rkpFuer !== rkpSchluessel(h) && heldAendern((t) => rkpAnwenden(t), { art: `Erschaffung`, text: `Vorgaben von Rasse und Kultur übernommen` });
  }, [aktHeld.value?.id]);
  let t = aktHeld.value,
    n = heldWerte.value,
    [r, i] = useState(``),
    [a, o] = useState(!1),
    abschluss = useRef(null),
    s = ERSCHAFFUNG_SCHRITTE.filter((e) => cc(n, e)),
    c = wu(t.ers.schritt),
    l = s.includes(c) ? c : s[0],
    u = s.indexOf(l),
    d = (e) => {
      (heldAendern((t) => {
        t.ers.schritt = e;
      }),
        window.scrollTo(0, 0));
    },
    f = (e = !1) => {
      let r = xu(t, l, n);
      r && !e
        ? (i(r),
          setTimeout(
            () =>
              document.getElementById(`ers-warn`)?.scrollIntoView({
                behavior: `smooth`,
                block: `center`,
              }),
            60,
          ))
        : (i(``), u < s.length - 1 && d(s[u + 1]));
    };
  return t.ers.fertig
    ? jsx(`div`, {
        class: `card`,
        children: [
          jsx(`h2`, {
            children: `Erschaffung`,
          }),
          jsx(`p`, {
            children: `Die Erschaffung dieses Helden ist abgeschlossen.`,
          }),
          jsx(`button`, {
            class: `btn ton`,
            onClick: () =>
              heldAendern(
                (e) => {
                  ersOeffnen(e);
                },
                {
                  art: `Erschaffung`,
                  text: `Erschaffung wieder geöffnet`,
                },
              ),
            children: `Erschaffung wieder öffnen`,
          }),
          jsx(fu, {
            children: `Beim Wiederöffnen gelten beim Steigern wieder die Erschaffungsregeln (Talent-AP). Bereits gebuchte Start-AP bleiben stehen.`,
          }),
        ],
      })
    : jsx(Fragment, {
        children: [
          jsx(`div`, {
            class: `ers-kopf`,
            children: [
              jsx(ErsSchrittLeiste, { schritte: s, aktuell: l, springe: (k) => { i(``); d(k); } }),
              jsx(`h2`, {
                class: `ers-titel`,
                children: [jsx(`span`, { class: `ers-nr`, children: [u + 1, `/`, s.length] }), ERSCHAFFUNG_TITEL[l] ?? sc[l - 1]],
              }),
              jsx(pu, {}),
            ],
          }),
          l === 16 && jsx(PunkteSchritt, {}),
          l === 1 &&
            jsx(Fragment, {
              children: [
                jsx(ErsHilfe, {
                  children: `Leg zuerst fest, mit welchen Regeln eure Runde spielt – davon hängt ab, welche Werte, Proben und Knöpfe dein Held bekommt. Frag im Zweifel deinen Meister. Später änderst du sie unter Einstellungen → Optionale Regeln.`,
                }),
                regelnDerParty() &&
                  regelDiff(t, regelnDerParty()).length > 0 &&
                  jsx(`div`, {
                    class: `card`,
                    style: `background:var(--accent-soft)`,
                    children: [
                      jsx(`b`, {
                        children: `Dein Meister hat Regeln vorgegeben`,
                      }),
                      jsx(`div`, {
                        class: `small`,
                        style: `margin:4px 0 10px`,
                        children: `Die Party „${partyDaten.value?.info?.name ?? partySitzung.value?.code}“ weicht in ${anz(regelDiff(t, regelnDerParty()).length, `Regel`, `Regeln`)} von deiner Auswahl ab.`,
                      }),
                      jsx(`button`, {
                        class: `btn block`,
                        onClick: () =>
                          heldAendern(
                            (e) => {
                              (regelAnwenden(e, regelnDerParty()),
                                partySitzung.value &&
                                  (e.regelnGesehen = `${partySitzung.value.code}:${regelnDerParty().t}`));
                            },
                            {
                              art: `Regeln`,
                              text: `Regeln der Party übernommen`,
                            },
                          ),
                        children: `Regeln der Party übernehmen`,
                      }),
                    ],
                  }),
                jsx(RegelAuswahl, {}),
              ],
            }),
          l === 2 &&
            jsx(Fragment, {
              children: [
                jsx(uu, {
                  l: `Name des Helden`,
                  k: `name`,
                }),
                jsx(uu, {
                  l: `Spieler`,
                  k: `spieler`,
                }),
                jsx(`label`, {
                  class: `fl`,
                  children: `Stand`,
                }),
                jsx(`div`, {
                  class: `chips`,
                  children: Rs.stand.map((e) =>
                    jsx(
                      `button`,
                      {
                        class: `chip` + (t.stand === e ? ` on` : ``),
                        onClick: () =>
                          heldAendern((t) => {
                            t.stand = e;
                          }),
                        children: e,
                      },
                      e,
                    ),
                  ),
                }),
                jsx(uu, {
                  l: `Stand (eigene Angabe)`,
                  k: `stand`,
                }),
                jsx(uu, {
                  l: `Titel`,
                  k: `titel`,
                }),
                jsx(HaarAugen, {}),
              ],
            }),
          (l === 2 || l === 3) &&
            jsx(Fragment, {
              children: [
                jsx(`div`, {
                  class: `row`,
                  style: `margin-top:14px`,
                  children: [
                    jsx(Avatar, {
                      bild: t.bild || heldPortrait(t),
                      name: t.name,
                      groesse: 56,
                      onClick: () => o(!0),
                    }),
                    jsx(`div`, {
                      class: `grow`,
                      children: [
                        jsx(`div`, {
                          children: [
                            `Profilbild `,
                            jsx(`span`, {
                              class: `small muted`,
                              children: `(freiwillig)`,
                            }),
                          ],
                        }),
                        jsx(`button`, {
                          class: `btn txt`,
                          style: `padding:4px 0`,
                          onClick: () => o(!0),
                          children: t.bild
                            ? `Bild ändern`
                            : `Foto oder Bild wählen`,
                        }),
                      ],
                    }),
                  ],
                }),
                jsx(Yc, {
                  open: a,
                  onClose: () => o(!1),
                }),
                jsx(`label`, {
                  class: `fl`,
                  children: `Geschlecht`,
                }),
                jsx(G, {
                  value: t.geschlecht || ``,
                  options: [
                    [`männlich`, `männlich`],
                    [`weiblich`, `weiblich`],
                    [``, `offen`],
                  ],
                  onChange: (e) =>
                    heldAendern((t) => {
                      t.geschlecht = e;
                    }),
                }),
                jsx(uu, {
                  l: `Alter (Jahre)`,
                  k: `alter`,
                }),
                jsx(uu, {
                  l: `Größe (Schritt, z. B. 1,78)`,
                  k: `groesse`,
                }),
                jsx(uu, {
                  l: `Gewicht (Stein, z. B. 78)`,
                  k: `gewicht`,
                }),
                jsx(GroesseKarte, {}),
              ],
            }),
          l === 4 &&
            jsx(Fragment, {
              children: [
                jsx(ErsHilfe, {
                  children: `Wähle nacheinander Rasse, Kultur und Profession. Was sie mitbringen (Eigenschaften, Vor- und Nachteile, Talente), rechnet die App ein; die GP oben zeigen, was übrig bleibt.`,
                }),
                jsx(`h2`, {
                  class: `sec`,
                  style: `margin:12px 4px 4px`,
                  children: `1. Rasse`,
                }),
                jsx(hu, {
                  art: `rasse`,
                }),
                jsx(`h2`, {
                  class: `sec`,
                  style: `margin:18px 4px 4px`,
                  children: `2. Kultur`,
                }),
                jsx(hu, {
                  art: `kultur`,
                }),
                jsx(`h2`, {
                  class: `sec`,
                  style: `margin:18px 4px 4px`,
                  children: `3. Profession`,
                }),
                jsx(hu, {
                  art: `profession`,
                }),
              ],
            }),
          l === 7 && jsx(gu, {}),
          l === 8 &&
            jsx(Fragment, {
              children: [
                jsx(ErsHilfe, {
                  children: `Grenzen: Nachteile höchstens ${nachteilGPMax(t)} GP, davon Schlechte Eigenschaften höchstens ${schlechtGPMax(t)} GP (festgelegt im Schritt „Punkte festlegen“). Schlechte Eigenschaften beginnen bei 5 (WdH S. 268). Was Rasse, Kultur oder Profession mitbringen, mit „aus R/K/P“ markieren (kostet keine GP).`,
                }),
                jsx(Vp, {}),
                jsx(`div`, {
                  class: `card`,
                  children: [
                    jsx(`h2`, {
                      children: `GP-Bilanz`,
                    }),
                    jsx(mu, {}),
                  ],
                }),
              ],
            }),
          l === 9 && jsx(_u, {}),
          l === 10 && jsx(vu, {}),
          l === 11 &&
            jsx(Fragment, {
              children: [
                jsx(ErsHilfe, {
                  children: [
                    `Talente steigerst du direkt mit + und − (die kleine Zahl am + sind die AP für den nächsten Punkt). Bezahlt wird aus den Talent-AP ((KL + IN) × 20 = `,
                    Ks(n, t),
                    `). Höchstens ${prof2Werte(t).akt} Talente dürfen neu aktiviert werden (bisher `,
                    t.ers.neuAkt,
                    `).`,
                  ],
                }),
                jsx(FarbLegende, { text: `Grün: Begabung oder von Rasse, Kultur bzw. Profession mitgebracht. Rot: Unfähigkeit – bei der Erschaffung nicht steigerbar. Ohne Farbe: frei wählbar.` }),
                jsx(LeittalentWahl, {}),
                jsx(Sl, {}),
                jsx(Ql, {}),
              ],
            }),
          l === 12 &&
            jsx(Fragment, {
              children: [
                jsx(ErsHilfe, {
                  children: `Bezahlart je Sonderfertigkeit: GP (AP ÷ 50, zählt im GP-Konto), AP (von den Talent-AP) oder frei (durch Rasse, Kultur oder Profession).`,
                }),
                jsx(Hp, {}),
              ],
            }),
          l === 13 && jsx(ZauberKauf, { topf: `k` }, `k`),
          l === 13 && jsx(ZauberKauf, { topf: `p` }, `p`),
          l === 13 && jsx(Cl, {}),
          l === 14 && jsx(yu, {}),
          l === 15 &&
            jsx(bu, {
              fertig: e,
              start: abschluss,
            }),
          r &&
            jsx(`div`, {
              id: `ers-warn`,
              role: `alert`,
              class: `hinweis`,
              style: `margin-top:14px`,
              children: [
                r,
                jsx(`div`, {
                  class: `row`,
                  style: `margin-top:8px`,
                  children: [
                    jsx(`button`, {
                      class: `btn ton`,
                      onClick: () => i(``),
                      children: `Korrigieren`,
                    }),
                    jsx(`button`, {
                      class: `btn`,
                      onClick: () => f(!0),
                      children: `Trotzdem weiter`,
                    }),
                  ],
                }),
              ],
            }),
          jsx(`div`, {
            class: `ers-nav`,
            children: [
              jsx(`button`, {
                class: `btn ton`,
                disabled: u === 0,
                onClick: () => {
                  (i(``), d(s[u - 1]));
                },
                children: `Zurück`,
              }),
              l === 15 && jsx(`button`, { class: `btn grow`, onClick: () => abschluss.current?.(), children: `Abschließen` }),
              l !== 15 &&
                jsx(`button`, {
                  class: `btn grow`,
                  onClick: () => f(),
                  children: [`Weiter: `, ERSCHAFFUNG_KURZ[s[u + 1]] ?? ``],
                }),
            ],
          }),
        ],
      });
}

export {
  mindestwerteSetzen,
  Prof2Wahl,
  mu,
  hu,
  gu,
  _u,
  wdhRKZeilen,
  wdhVorschlag,
  wdhZeilenUebernehmen,
  WdhPaketKarte,
  vu,
  yu,
  arsenalTreffer,
  StartWaffen,
  bu,
  xu,
  erschaffungsStand,
  ErschaffungSeite,
};
