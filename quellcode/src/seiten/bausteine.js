import { anz } from '../kern/text.js';
import { basiswertPosten, prof2Boni } from '../kern/werte.js';
// Herdfeuer – Oberfläche: bausteine (seit 1.93.4 aus app.js ausgelagert)
import { umwandelnFrei } from '../kern/manoever.js';
import { eineHand, rauschTP, reiterMods, reiterTP, reitet } from '../kern/reiter.js';
import { rueckText, xr } from '../app.js';
import { patzerFolge } from '../kern/kampf.js';
import { partyDaten, partySitzung } from '../app.js';
import { sicherSenden } from './einmal.js';
import { fkAusserReichweite, zielBonus } from '../kern/kampf.js';
import { entfernungKarte } from './kartenwerk.js';
import { mz } from '../zeichen.js';
import { bundPunkte, folgeZuschlag, nachteilProbe, patzerAnpassen, repEigenschaften, repProbe, spontanRep, traegtMetall, zauberRep } from '../kern/repraesentation.js';
import { auPJeWunde, falscheHand, waffenLaenge, zoneMitSchild } from '../kern/manoever.js';
import { ritualVon } from '../daten/rituale.js';
import { EFFEKT_KATALOG } from '../daten/effektkatalog.js';
import { ZAUBER_VARIANTEN } from '../daten/zaubervarianten.js';
import {
  EIG_FARBEN,
  Fragment,
  HELDEN_KEY,
  Hr,
  Icon,
  PROF_KAT,
  PROF_STICH,
  RASSE_KULTUR,
  Rr,
  SF_VORAUS,
  SPAET_MAGIE,
  SPAET_WEIHE,
  Ve,
  aktHeld,
  alleHelden,
  eigModSchritte,
  go,
  heldAendern,
  heldWerte,
  heldenSpeichern,
  jsx,
  letzterWurf,
  lo,
  mo,
  pr,
  scrollSperre,
  sheetSchliessen,
  sheetZurueck,
  useEffect,
  useState,
  useRef,
  wdhFarben,
  wurfLabel,
  wurfVibriert,
  zeigeMeldung,
  zr,
  wirkungKostenNeu,
} from '../app.js';
import {
  PROF_GRUPPE,
} from '../daten/professionen.js';
import {
  Ai,
  Ii,
  J,
  Jr,
  Kr,
  Li,
  Mi,
  Ri,
  Wr,
  Xr,
  Yr,
  _i,
  ai,
  bi,
  ci,
  ei,
  schildEBE,
  ansageMalus,
  nebenMods,
  hi,
  li,
  ni,
  oi,
  q,
  si,
  ti,
  ui,
  fkEntfIndex,
  fkSchritt,
  fkLadezeit,
  rauschAusdauer,
  fkReichweiten,
  geschossRegel,
  munitionVorrat,
  munitionAbziehen,
  geschossName,
} from '../kern/kampf.js';
import { aktionNehmen, imKampf, langUnterbricht, nachHandlung, probeBuchen, schussNach, zweiterSchuss } from '../kern/aktionen.js';
import {
  $i,
  Bi,
  Gi,
  Hi,
  Ji,
  Ki,
  Qi,
  Ui,
  Vi,
  Wi,
  Xi,
  Yi,
  Zi,
  aa,
  ca,
  ea,
  ia,
  qi,
} from '../kern/liturgie.js';
import {
  ELEMENT_NEBEN,
  Aa,
  Pa,
  co,
  io,
  no,
  wirkungAuswerten,
  kostenAuswerten,
  katalogEffekt, effektFormel,
  effektText,
} from '../kern/magie.js';
import { MEISTERHAND, postenName, vnTeilen, armWerte,
  RechenSchritte,
  Y,
  fa,
  fremdRep,
  la,
  mitVorzeichen,
  pa,
  sfBoni,
  eigeneReps,
} from '../kern/proben.js';
import {
  Cn,
  EIGENSCHAFTEN,
  En,
  Ln,
  P,
  Sn,
  TALENTE,
  Tn,
  ZONEN,
  _n,
  awBoni,
  berechneWerte,
  effektiveBE,
  jn,
  liturgieDaten,
  or,
  rassenDaten,
  regelAn,
  rrL,
  ruestungWerte,
  runden,
  sfDaten,
  talentDaten,
  vnWirkungS,
  wn,
  wzText,
  xn,
  zauberDaten,
  effektSumme,
  effektZeilen,
  EFFEKT_WERTE,
  Kn,
  professionDaten,
} from '../kern/werte.js';
import {
  nHelden,
} from './karte.js';
import {
  BEGLEITER_ARTEN,
  begleiterAusWesen,
  begleiterLeer,
  beschwoerungWesen,
} from '../kern/wesen.js';
import {
  WesenWahl,
} from './meister.js';

async function Dr(e) {
  let t;
  try {
    t = JSON.parse(await e.text());
  } catch {
    throw Error(`Die Datei ist keine gültige JSON-Datei.`);
  }
  let n = (Array.isArray(t?.helden) ? t.helden : [t]).filter(
    (e) => e && typeof e == `object` && e.eig && e.talente && e.id,
  );
  if (!n.length) throw Error(`Die Datei enthält keine Helden dieser App.`);
  return n.map((e) => {
    try {
      let h = or(e);
      return (berechneWerte(h), h);
    } catch {
      throw Error(`Der Held „${e.name || `Unbenannt`}“ in der Datei ist unvollständig und lässt sich nicht laden.`);
    }
  });
}

function Or(e, t) {
  let n = [...alleHelden.value];
  // 1.160: Geladenes gilt als neuester Stand, sonst räumt der Online-Abgleich es gleich wieder weg
  e.forEach((r, i) => (r.geaendert = Date.now() + i));
  for (let r of e) {
    let e = n.findIndex((e) => e.id === r.id);
    e >= 0 && t === `ersetzen`
      ? (n[e] = r)
      : (e >= 0 &&
          ((r.id = r.id + `-` + Date.now().toString(36)),
          (r.name = `${r.name} (Kopie)`)),
        (n = [...n, r]));
  }
  ((alleHelden.value = n),
    pr(e[e.length - 1].id),
    heldenSpeichern(),
    zeigeMeldung(`${nHelden(e.length)} geladen`, !1));
}

async function kr() {
  let e = navigator.storage?.persisted
      ? await navigator.storage.persisted().catch(() => !1)
      : !1,
    t = navigator.storage?.estimate
      ? await navigator.storage.estimate().catch(() => null)
      : null;
  return {
    persist: e,
    belegt: t?.usage ?? 0,
    frei: t?.quota ?? 0,
    bytes: new Blob([localStorage.getItem(HELDEN_KEY) ?? ``]).size,
  };
}

function useScrollSperre(aktiv) {
  useEffect(() => {
    if (!aktiv) return;
    scrollSperre(!0);
    return () => scrollSperre(!1);
  }, [aktiv]);
}

function ScrollSperre() {
  useScrollSperre(!0);
  return null;
}

/** hält den Fokus im Fenster und gibt ihn danach zurück */
function fokusHalten(f, sel) {
  let vorher = document.activeElement;
  f?.contains(vorher) || f?.focus({ preventScroll: !0 });
  let taste = (ev) => {
    if (ev.key !== `Tab` || !f || [...document.querySelectorAll(sel)].at(-1) !== f) return;
    let l = [...f.querySelectorAll(`button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])`)].filter((x) => !x.disabled && x.offsetParent);
    if (!l.length) return ev.preventDefault();
    let i = l.indexOf(document.activeElement);
    ev.shiftKey ? i <= 0 && (ev.preventDefault(), l.at(-1).focus()) : (i < 0 || i === l.length - 1) && (ev.preventDefault(), l[0].focus());
  };
  document.addEventListener(`keydown`, taste);
  return () => (document.removeEventListener(`keydown`, taste), vorher?.isConnected && vorher !== document.body && vorher.focus?.({ preventScroll: !0 }));
}
function FokusFalle() {
  useEffect(() => fokusHalten(document.querySelector(`.schublade`), `.schublade`), []);
  return null;
}
function Sheet({ open: e, onClose: t, children: n, voll: r = !1, art = `` }) {
  useScrollSperre(!!e);
  // 1.156: Tastatur und Vorleser – der Fokus bleibt im Fenster und kehrt danach zum Auslöser zurück
  let fenster = useRef(null);
  useEffect(() => {
    if (!e) return;
    return fokusHalten(fenster.current, `.sheet`);
  }, [e]);
  return (
    sheetZurueck(e, t),
    e
      ? jsx(Fragment, {
          children: [
            jsx(`div`, {
              class: `scrim`,
              onClick: sheetSchliessen,
            }),
            jsx(`div`, {
              class: `sheet` + (r ? ` voll` : ``) + (art ? ` ${art}` : ``),
              ref: fenster,
              tabIndex: -1,
              role: `dialog`,
              "aria-modal": `true`,
              children: [
                jsx(`div`, {
                  class: `grab`,
                }),
                n,
              ],
            }),
          ],
        })
      : null
  );
}

function Zaehler({
  value: e,
  onChange: t,
  min: n = -99,
  max: r = 999,
  schritt: i = 1,
  eingabe: a = !0,
}) {
  // 1.81: Eingabe roh halten; nur gültige Werte sofort speichern, sonst erst beim Verlassen begrenzen
  let o = (e) => t(Math.max(n, Math.min(r, e))),
    [roh, setRoh] = useState(null),
    fertig = (v) => {
      setRoh(null);
      let z = Number(v);
      v !== `` && Number.isFinite(z) && z !== e && o(z);
    };
  return jsx(`div`, {
    class: `stepper`,
    children: [
      jsx(`button`, {
        class: `icon-btn`,
        "aria-label": `weniger`,
        onClick: () => o(e - i),
        children: `−`,
      }),
      a
        ? jsx(`input`, {
            type: `number`,
            class: String(roh ?? e).length > 3 ? `lang` : void 0,
            inputMode: `numeric`,
            value: roh ?? e,
            onInput: (ev) => {
              let v = ev.target.value,
                z = Number(v);
              setRoh(v);
              v !== `` && Number.isFinite(z) && z >= n && z <= r && t(z);
            },
            onBlur: (ev) => fertig(ev.target.value),
            onKeyDown: (ev) => ev.key === `Enter` && (fertig(ev.target.value), ev.target.blur()),
          })
        : jsx(`span`, {
            class: `v`,
            children: e,
          }),
      jsx(`button`, {
        class: `icon-btn`,
        "aria-label": `mehr`,
        onClick: () => o(e + i),
        children: `+`,
      }),
    ],
  });
}

function SchalterFeld({ checked: e, onChange: t, label: n, disabled: d }) {
  return jsx(`label`, {
    class: `switch` + (d ? ` gesperrt` : ``),
    "aria-label": n,
    children: [
      jsx(`input`, {
        type: `checkbox`,
        checked: e,
        disabled: !!d,
        onChange: (e) => t(e.target.checked),
      }),
      jsx(`span`, {}),
    ],
  });
}

/** 1.164: einheitlicher Kopf aller Unterseiten: Zurück-Pfeil und Titel in einer Zeile */
function SeitenKopf({ titel, zurueck, was = `Zurück` }) {
  return jsx(`div`, { class: `seiten-kopf`, children: [
    jsx(`button`, { type: `button`, class: `icon-btn`, "aria-label": was, title: was, onClick: zurueck, children: Icon.pfeil }),
    jsx(`h2`, { children: titel }),
  ] });
}
/** 1.164: Knopf in der Kopfzeile (Symbol mit kleiner Beschriftung), z. B. Notizen und letzter Wurf */
function KopfKnopf({ text, label, onClick, bild, klasse = ``, an }) {
  return jsx(`button`, { type: `button`, class: `icon-btn kopf-knopf ` + klasse + (an ? ` offen` : ``), "aria-pressed": an === void 0 ? void 0 : !!an, "aria-label": label, title: label, onClick, children: [bild, jsx(`span`, { class: `kopf-lbl`, children: text })] });
}
function G({ value: e, options: t, onChange: n }) {
  return jsx(`div`, {
    class: `seg`,
    children: t.map(([t, r]) =>
      jsx(
        `button`,
        {
          type: `button`,
          class: t === e ? `on` : ``,
          "aria-pressed": t === e,
          onClick: () => n(t),
          children: r,
        },
        t,
      ),
    ),
  });
}

function Suchfeld({ value: e, onInput: t, placeholder: n = `Suchen …` }) {
  return jsx(`div`, {
    class: `search`,
    children: jsx(`input`, {
      class: `f`,
      type: `search`,
      enterKeyHint: `search`,
      placeholder: n,
      value: e,
      onInput: (e) => t(e.target.value),
      onKeyDown: (e) => {
        e.key === `Enter` && e.target.blur();
      },
    }),
  });
}

function Lr({
  label: e,
  value: t,
  optionen: n,
  onChange: r,
  leerText: i = `– keine –`,
  farbInfo: _fi,
}) {
  let _gew = n.find((e) => e.name === t);
  let [a, o] = useState(!1),
    [s, c] = useState(``),
    l = Ve(() => {
      let e = s.trim().toLowerCase();
      return e ? n.filter((t) => t.name.toLowerCase().includes(e) || (t.gruppe ?? ``).toLowerCase().includes(e)) : n;
    }, [s, n]);
  return jsx(Fragment, {
    children: [
      jsx(`label`, {
        class: `fl`,
        children: e,
      }),
      jsx(`button`, {
        class: `f item`,
        style: `border:1px solid var(--line);border-radius:12px`,
        onClick: () => {
          (c(``), o(!0));
        },
        children: [
          jsx(`span`, {
            class: `grow`,
            children:
              t ||
              jsx(`span`, {
                class: `muted`,
                children: i,
              }),
          }),
          jsx(`span`, { class: `pf auf`, "aria-hidden": `true`, children: Icon.pfeil }),
        ],
      }),
      _gew?.farbe === `schlecht` &&
        jsx(`div`, { class: `small farbe-hinweis schlecht`, children: _gew.farbText || `Laut Regelwerk nicht vorgesehen – nur mit Zustimmung des Meisters.` }),
      jsx(Sheet, {
        open: a,
        onClose: () => o(!1),
        voll: !0,
        children: [
          jsx(`h3`, {
            children: e,
          }),
          _fi && jsx(FarbLegende, { text: _fi }),
          jsx(Suchfeld, {
            value: s,
            onInput: c,
          }),
          jsx(`div`, {
            class: `list sheet-liste`,
            children: [
              jsx(`button`, {
                class: `item`,
                onClick: () => {
                  (r(``), sheetSchliessen());
                },
                children: jsx(`span`, {
                  class: `t muted`,
                  children: i,
                }),
              }),
              l.slice(0, 600).map((e, _i, _a) => [
                e.gruppe && (_i === 0 || _a[_i - 1].gruppe !== e.gruppe) && _a.filter((t) => t.gruppe === e.gruppe).length > 1 &&
                  jsx(`div`, { class: `liste-gruppe`, children: e.gruppe }, `g-` + e.gruppe),
                jsx(
                  `button`,
                  {
                    class: `item` + (e.farbe ? ` farbe-` + e.farbe : ``) + (e.gruppe && e.gruppe !== e.name && _a.filter((t) => t.gruppe === e.gruppe).length > 1 ? ` eingerueckt` : ``),
                    onClick: () => {
                      (r(e.name), sheetSchliessen());
                    },
                    children: [
                      jsx(`div`, {
                        class: `grow`,
                        children: [
                          jsx(`div`, {
                            class: `t`,
                            children: e.name,
                          }),
                          e.info &&
                            jsx(`div`, {
                              class: `s`,
                              children: e.info,
                            }),
                        ],
                      }),
                      e.name === t &&
                        jsx(`span`, {
                          children: mz(`✓`),
                        }),
                    ],
                  },
                  e.name,
                ),
              ]),
              Rr(s) &&
                !l.length &&
                jsx(`div`, {
                  class: `item muted`,
                  children: [`Nichts gefunden für „`, s, `“`],
                }),
            ],
          }),
        ],
      }),
    ],
  });
}

function kulturFarbe(e, t) {
  let n = RASSE_KULTUR[e];
  return !n ? `` : n.u.includes(t) ? `gut` : n.m.includes(t) ? `` : `schlecht`;
}

function _wn(e) {
  return e.toLowerCase().replace(/[^a-zäöüß ]/g, ` `).split(/\s+/).filter(Boolean);
}

function profFarbe(e, t) {
  let n = wdhFarben.value?.kp?.[e];
  if (!n || !t) return ``;
  let r = PROF_GRUPPE[t] ?? t,
    i = r.startsWith(`Geweiht`) || /Priester|Prediger|Rastullah/.test(r) ? `P` : PROF_KAT[r];
  if (!i) return ``;
  let a = i === `P` ? (n.P ?? (/Priesterl|Geweiht/.test(n.M ?? ``) ? n.M : void 0)) : n[i];
  if (a == null) return ``;
  let o = a.trim().toLowerCase();
  if (/^(keine|-|—)/.test(o)) return `schlecht`;
  let s = PROF_STICH[r] ?? (i === `P` ? [`geweiht`] : [_wn(r)[0].slice(0, 5)]),
    c = (e) => _wn(e).some((e) => s.some((t) => e.startsWith(t)));
  if (o.startsWith(`alle`)) {
    let [, e = ``] = o.split(/außer/);
    return c(e.split(/[;.]/)[0]) ? `schlecht` : `gut`;
  }
  if (i === `P`) {
    if (!r.startsWith(`Geweiht`)) return o.includes(_wn(r)[0].slice(0, 5)) ? `gut` : `schlecht`;
    if (!c(o)) return `schlecht`;
    let e = (r.match(/(?:der|des)\s+(\S+)/) ?? [])[1]?.toLowerCase();
    if (!e) return `gut`;
    if (new RegExp(`außer[^;)]*` + e).test(o)) return `schlecht`;
    let t = [`praios`, `rondra`, `efferd`, `travia`, `boron`, `hesinde`, `firun`, `tsa`, `phex`, `peraine`, `ingerimm`, `rahja`];
    return o.includes(e) || (t.includes(e) && /zw(ö|o)lfg(ö|o)tt|alle zwölfgötter/.test(o)) ? `gut` : `schlecht`;
  }
  return c(o) ? `gut` : `schlecht`;
}

function vnFarbe(e, t) {
  let n = wdhFarben.value?.vn;
  if (!n) return ``;
  let r = [n.r?.[e.rasse], n.k?.[e.kultur], n.p?.[PROF_GRUPPE[e.profession] ?? e.profession] ?? n.p?.[e.profession]].filter(Boolean),
    i = t.toLowerCase().replace(/\s*\[.*$/, ``).replace(/\s*\(.*$/, ``).trim(),
    a = (e) =>
      (e ?? ``)
        .toLowerCase()
        .split(/[,/;]/)
        .map((e) => e.replace(/\(.*?\)/g, ``).replace(/\s+\d+$/, ``).trim())
        .some((e) => e.length > 3 && (e === i || (i.length > 5 && (e.startsWith(i) || i.startsWith(e)))));
  return r.some((e) => a(e.u)) ? `schlecht` : r.some((e) => a(e.e)) ? `gut` : ``;
}

function sfPruefen(e, t, n) {
  let r = SF_VORAUS[n];
  if (!r) return null;
  let i = [],
    a = (e, n) => i.push([e, n]);
  for (let [, n, o] of r.matchAll(/\b(MU|KL|IN|CH|FF|GE|KO|KK)\s*(\d+)/g)) a(`${n} ${o}`, (t.eig?.[n] ?? 0) >= +o);
  for (let [, e, n] of r.matchAll(/(AT|PA|INI)-Basiswert(?: mindestens)?\s*(\d+)/g))
    a(`${e}-Basis ${n}`, ((e === `AT` ? t.atBasis : e === `PA` ? t.paBasis : t.iniBasis) ?? 0) >= +n);
  let o = r.match(/TaW ([A-ZÄÖÜ][\wäöüß]+)(?: und ([A-ZÄÖÜ][\wäöüß]+))?(?: je)?\s*(\d+)/);
  if (o) for (let t of [o[1], o[2]].filter(Boolean)) a(`TaW ${t} ${o[3]}`, ((e.talente[t]?.taw ?? e.kampf.talente[t]?.taw) ?? -99) >= +o[3]);
  let s = r.match(/SF ([^;.]+)/);
  if (s)
    for (let t of s[1].split(/,| und /).map((e) => e.trim()).filter(Boolean)) {
      let n = t.split(/ oder /).map((e) => e.trim());
      a(`SF ${t}`, n.some((t) => Object.keys(e.sf).some((e) => e.toLowerCase() === t.toLowerCase())));
    }
  return i.length ? i : null;
}

function sfFarbe(e, t, n) {
  if (n in e.sf) return ``;
  let r = sfPruefen(e, t, n);
  return r ? (r.every((e) => e[1]) ? `gut` : `schlecht`) : ``;
}

function FarbLegende({ text: e }) {
  return jsx(`div`, {
    class: `farb-legende small`,
    children: [
      jsx(`span`, { class: `punkt gut` }), `passend`,
      jsx(`span`, { class: `punkt neutral` }), `möglich`,
      jsx(`span`, { class: `punkt schlecht` }), `unpassend`,
      e && jsx(`div`, { class: `muted`, style: `flex-basis:100%;margin-top:2px`, children: e }),
    ],
  });
}

function Br(e, t) {
  try {
    let n = localStorage.getItem(zr + e);
    return n === null ? t : n === `1`;
  } catch {
    return t;
  }
}

function spaetKosten(e, o) {
  if (o.art === `magie`) return o.modus === `ap` ? 50 * SPAET_MAGIE[o.typ].gp : 0;
  let t = SPAET_WEIHE[o.typ];
  if (o.modus !== `ap`) return 0;
  return t.ap[e.vn.Vollzauberer ? 2 : e.vn.Halbzauberer ? 1 : 0];
}

function spaetBegabung(e, o) {
  let t = structuredClone(e),
    w = berechneWerte(t),
    k = spaetKosten(t, o),
    txt;
  if (!t.ers.fertig) throw Error(`Der Assistent ist für Helden nach der Erschaffung gedacht.`);
  if (k > w.apFrei) throw Error(`Nicht genug freie AP: nötig ${k}, frei ${w.apFrei}.`);
  if (o.art === `magie`) {
    let d = SPAET_MAGIE[o.typ];
    if (!d) throw Error(`Bitte die Art der Begabung wählen.`);
    if (Object.keys(t.vn).some((e) => /zauberer/i.test(e)))
      throw Error(`Der Held hat bereits einen Zauberer-Vorteil.`);
    ((t.vn[o.typ] = {}),
      (t.magiebegabt = !0),
      (t.mods.mr = (t.mods.mr ?? 0) + d.mr),
      (t.energie.asp = null));
    let n = berechneWerte(t).aspMax;
    txt = `Nachträgliche Magiebegabung: ${o.typ} (${d.text}) → ${n} AsP${o.grund ? ` – Anlass: ${o.grund}` : ``}${k ? ` – ${k} AP gebucht` : ` – Meisterentscheid, keine AP`}`;
  } else {
    let d = SPAET_WEIHE[o.typ];
    if (!d) throw Error(`Bitte die Art der Weihe wählen.`);
    if (!(o.gottheit || ``).trim()) throw Error(`Bitte die Gottheit angeben.`);
    if (t.geweiht || (t.karma?.spaet ?? 0) > 0) throw Error(`Der Held ist bereits geweiht.`);
    ((t.sf[d.sf] = {}),
      (t.vn.Geweiht = t.vn.Geweiht ?? {}),
      (t.geweiht = !0),
      (t.karma.spaet = d.kap),
      (t.mods.mr = (t.mods.mr ?? 0) + 1),
      (t.liturgiekenntnis.gottheit = o.gottheit.trim()),
      (t.liturgiekenntnis.taw = Math.max(3, t.liturgiekenntnis.taw ?? 0)),
      (t.energie.kap = null));
    txt = `Spätweihe (${o.gottheit.trim()}, ${o.typ}): ${d.text}, MR +1${o.grund ? ` – Anlass: ${o.grund}` : ``}${k ? ` – ${k} AP gebucht` : ` – Meisterentscheid, keine AP`}`;
  }
  return ((t.ap.ausgegeben += k), { h: t, text: txt, kosten: k });
}

function SpaetKnopf() {
  let [o, setO] = useState(!1),
    h = aktHeld.value;
  if (!h?.ers?.fertig) return null;
  return jsx(Fragment, {
    children: [
      jsx(`button`, {
        class: `spaet-zeile`,
        onClick: () => setO(!0),
        children: [
          jsx(`span`, { class: `grow`, children: [jsx(`span`, { children: `Magie oder Weihe nachträglich erhalten` }), jsx(`span`, { class: `small muted`, children: `Für Helden, die erst im Spiel Zauberkräfte oder Karmaenergie bekommen` })] }),
          jsx(`span`, { class: `muted`, children: mz(`›`) }),
        ],
      }),
      o && jsx(SpaetSheet, { open: !0, onClose: () => setO(!1) }),
    ],
  });
}

function SpaetSheet({ open: e, onClose: n }) {
  let h = aktHeld.value,
    [art, setArt] = useState(`magie`),
    [typ, setTyp] = useState(`Halbzauberer`),
    [modus, setModus] = useState(`meister`),
    [gott, setGott] = useState(``),
    [grund, setGrund] = useState(``),
    [fehler, setFehler] = useState(``);
  if (!e || !h) return null;
  let o = { art, typ, modus, gottheit: gott, grund },
    k = 0;
  try {
    k = spaetKosten(h, o);
  } catch {}
  return jsx(Sheet, {
    open: !0,
    onClose: n,
    children: [
      jsx(`h3`, { children: `Nachträgliche Magiebegabung / Spätweihe` }),
      jsx(`div`, {
        class: `hinweis`,
        style: `margin-top:8px`,
        children: `Wofür ist das? Für Helden, die erst im Spiel – durch ein Abenteuer, einen Pakt, ein Erweckungserlebnis oder die Weihe durch eine Kirche – magische Kräfte oder Karmaenergie erhalten. In DSA 4.1 gibt es keine zweite Profession: Der Assistent trägt Vorteil bzw. Sonderfertigkeit ein, setzt AsP/KaP-Grundwert, MR und Liturgiekenntnis nach Regelwerk und vermerkt das Ereignis im Protokoll. Nur mit Zustimmung des Meisters verwenden (WdS S. 169, WdH S. 257f., WdG S. 238).`,
      }),
      jsx(`label`, { class: `fl`, children: `Was erhält der Held?` }),
      jsx(G, {
        value: art,
        options: [[`magie`, `Magiebegabung`], [`weihe`, `Spätweihe`]],
        onChange: (e) => (setArt(e), setTyp(e === `magie` ? `Halbzauberer` : `alveranisch`), setModus(e === `magie` ? `meister` : `ap`), setFehler(``)),
      }),
      jsx(`label`, { class: `fl`, children: art === `magie` ? `Art der Begabung` : `Gottheit ist` }),
      jsx(`div`, {
        class: `chips`,
        children: Object.keys(art === `magie` ? SPAET_MAGIE : SPAET_WEIHE).map((e) =>
          jsx(`button`, { class: `chip` + (typ === e ? ` on` : ``), onClick: () => setTyp(e), children: e }, e),
        ),
      }),
      jsx(`div`, {
        class: `small muted`,
        style: `margin-top:4px`,
        children: (art === `magie` ? SPAET_MAGIE : SPAET_WEIHE)[typ]?.text,
      }),
      art === `weihe` &&
        jsx(Fragment, {
          children: [
            jsx(`label`, { class: `fl`, children: `Gottheit` }),
            jsx(`input`, { class: `f`, value: gott, placeholder: `z. B. Rondra`, onInput: (e) => setGott(e.target.value) }),
          ],
        }),
      jsx(`label`, { class: `fl`, children: `Anlass (für das Protokoll)` }),
      jsx(`input`, { class: `f`, value: grund, placeholder: `z. B. Berührung mit dem Splitter`, onInput: (e) => setGrund(e.target.value) }),
      jsx(`label`, { class: `fl`, children: `Kosten` }),
      jsx(G, {
        value: modus,
        options: art === `magie`
          ? [[`meister`, `Meisterentscheid (0 AP)`], [`ap`, `50 × GP in AP`]]
          : [[`ap`, `SF-Kosten (WdG)`], [`meister`, `Meisterentscheid (0 AP)`]],
        onChange: setModus,
      }),
      jsx(`div`, {
        class: `small muted`,
        style: `margin-top:4px`,
        children: art === `magie`
          ? `Laut WdS S. 169 entsteht eine Begabung durch Ereignisse im Spiel als Meisterentscheid ohne AP. Ein Kauf für 50 × GP ist für Zauberer-Vorteile im Buch nicht vorgesehen – nur als Hausregel.`
          : `Spätweihe kostet laut WdG S. 238 AP als Sonderfertigkeit (mehr für Halb-/Vollzauberer).`,
      }),
      jsx(`div`, { style: `margin-top:8px`, children: [`AP-Kosten: `, jsx(`b`, { children: k }), ` · frei: ${berechneWerte(h).apFrei}`] }),
      fehler && jsx(`div`, { class: `warn`, style: `margin-top:8px`, children: fehler }),
      jsx(`button`, {
        class: `btn block`,
        style: `margin-top:14px`,
        onClick: () => {
          try {
            let e = spaetBegabung(h, o);
            (heldAendern((t) => Object.assign(t, e.h), { art: art === `magie` ? `Magiebegabung` : `Spätweihe`, text: e.text }), n());
          } catch (e) {
            setFehler(e.message);
          }
        },
        children: art === `magie` ? `Magiebegabung eintragen` : `Spätweihe eintragen`,
      }),
    ],
  });
}

// 1.99: Infotext hinter einem kleinen „i“ – Antippen zeigt ihn als Pille
function InfoI({ text, label = `Erklärung anzeigen` }) {
  let [auf, setAuf] = useState(!1),
    [dx, setDx] = useState(0),
    ref = useRef(null),
    pille = useRef(null);
  useEffect(() => {
    if (!auf) return;
    let el = pille.current, w = ref.current;
    if (el && w) {
      let r = w.getBoundingClientRect(), b = el.offsetWidth, vw = document.documentElement.clientWidth,
        links = Math.min(Math.max(8, r.left + r.width / 2 - b / 2), vw - 8 - b);
      setDx(links - r.left);
    }
    let zu = (e) => ref.current && !ref.current.contains(e.target) && setAuf(!1),
      esc = (e) => e.key === `Escape` && setAuf(!1);
    return document.addEventListener(`pointerdown`, zu, !0), document.addEventListener(`keydown`, esc), () => (document.removeEventListener(`pointerdown`, zu, !0), document.removeEventListener(`keydown`, esc));
  }, [auf]);
  let umschalten = (e) => (e.stopPropagation(), e.preventDefault(), setAuf(!auf));
  return jsx(`span`, {
    class: `info-wrap`,
    ref,
    children: [
      jsx(`span`, { class: `info-i` + (auf ? ` auf` : ``), role: `button`, tabIndex: 0, "aria-label": label, "aria-expanded": auf, onClick: umschalten, onKeyDown: (e) => (e.key === `Enter` || e.key === ` `) && umschalten(e), children: `i` }),
      auf && jsx(`span`, { class: `info-pille`, role: `note`, ref: pille, style: `left:${dx}px`, onClick: (e) => e.stopPropagation(), children: text }),
    ],
  });
}

function Klappkarte({
  id: e,
  titel: t,
  info: n,
  hilfe,
  start: r = !0,
  children: i,
  aktion: a,
  karte: o = !0,
}) {
  let [s, c] = useState(() => Br(e, r));
  return jsx(`section`, {
    class: (o ? `card ` : ``) + `bereich` + (s ? ` auf` : ``),
    children: [
      jsx(`div`, {
        class: `bereich-kopf`,
        children: [
          jsx(`button`, {
            class: `klapp`,
            onClick: () => {
              let t = !s;
              c(t);
              try {
                localStorage.setItem(zr + e, t ? `1` : `0`);
              } catch {}
            },
            "aria-expanded": s,
            children: [
              jsx(`h2`, {
                children: hilfe ? [t, jsx(InfoI, { text: hilfe })] : t,
              }),
              !s &&
                n !== void 0 &&
                jsx(`span`, {
                  class: `grow kurz`,
                  children: n,
                }),
              (s || n === void 0) &&
                jsx(`span`, {
                  class: `grow`,
                }),
              jsx(`span`, {
                class: `pf` + (s ? ` auf` : ``),
                "aria-hidden": `true`,
                children: Icon.pfeil,
              }),
            ],
          }),
          s && a,
        ],
      }),
      s &&
        jsx(`div`, {
          class: `bereich-inhalt`,
          children: i,
        }),
    ],
  });
}

function tawZeilen(e, n, a) {
  effektZeilen(e, `taw:${n}`).forEach(([k, w]) => a.z(`Effekt ${k} (TaW)`, mitVorzeichen(w)));
}
function kampftalentWerte(e, t) {
  let n = new Map();
  for (let [r, i] of Object.entries(e.kampf.talente)) {
    let a = _n.get(r);
    if (!a) continue;
    let o0 = effektiveBE(a.be, t.beEff),
      // 1.156: zu Pferd trägt das Tier mit, eBE halbiert (WdS S. 103)
      o = reitet(e) && o0 > 0 ? runden(o0 / 2) : o0,
      s = Hr(e, `AT/PA (Wert)`, r),
      // 1.131: Effekte auf den Kampftalentwert; die Punkte gehen in die Attacke (Lanzenreiten kennt nur AT)
      tawE = effektSumme(e, `taw:${r}`);
    if (a.art === `FK`)
      n.set(r, {
        name: r,
        art: `FK`,
        taw: i.taw,
        atA: i.taw,
        paA: 0,
        ebe: o,
        tawE,
        at: t.fkBasis + i.taw + tawE - o - t.wm.fk,
        pa: null,
        hinweis: ``,
      });
    else {
      let e = i.taw - i.at,
        a =
          Math.abs(i.at - e) > 5
            ? `AT/PA-Differenz > 5!`
            : i.at < 0 || e < 0
              ? `Anteil negativ!`
              : ``;
      n.set(r, {
        name: r,
        art: `NK`,
        taw: i.taw,
        atA: i.at,
        paA: e,
        ebe: o,
        tawE,
        at: t.atBasis + i.at + tawE - Math.floor(o / 2) - t.wm.atpa + s,
        pa: t.paBasis + e - Math.ceil(o / 2) - t.wm.atpa + s,
        hinweis: a,
      });
    }
  }
  return n;
}

function Zr(e, t, n, r) {
  let i = e.talente.Selbstbeherrschung
    ? e
    : {
        ...e,
        talente: {
          ...e.talente,
          Selbstbeherrschung: {
            taw: 0,
          },
        },
      };
  return talentProbe(
    i,
    t,
    `Selbstbeherrschung`,
    {
      mod: n,
      spez: /wunden/i.test(i.talente.Selbstbeherrschung.spez ?? ``),
    },
    r,
  );
}

function kleinMalus(e, w) {
  return vnWirkungS(e, `Kleinwüchsig`) && w.talent !== `Speere` && waffenLaenge(w) > 150;
}
function nahkampfWerte(e, t, n = kampftalentWerte(e, t)) {
  let nb = regelAn(e, `WM`) ? nebenMods(e) : { at: 0, ini: 0 };
  return e.kampf.nk.map((r) => {
    let i = Math.max(0, Sn.indexOf(r.fuehrung)),
      a = regelAn(e, `Waffen`),
      o = null,
      wmT = Wr(e, r.name) && [`Dolche`, `Fechtwaffen`].includes(r.talent) ? Math.min(2, e.kampf.wms.tpkk || 0) : 0;
    if (r.tpkk.includes(`/`)) {
      if (!regelAn(e, `TPKK`)) o = 0;
      else {
        let [e, n] = r.tpkk.split(`/`).map((e) => Number(e.trim()));
        (e -= wmT), (n = Math.max(1, n - wmT));
        let
          s = a ? En[i] : 0;
        o =
          Number.isFinite(e) && Number.isFinite(n) && n + s !== 0
            ? Math.trunc((t.eig.KK - e - s) / (n + s))
            : null;
      }
    }
    let s = n.get(r.talent),
      c = Wr(e, r.name),
      l = Kr(e, r),
      // 1.135: Kleinwüchsige mit Waffen über 1,5 Schritt (außer Speeren) AT/PA −3, TP −2 (WdH S. 265)
      klein = kleinMalus(e, r),
      u = (t, n, s, u) =>
        (regelAn(e, `WM`) ? t : 0) +
        +!!r.spez +
        (c ? s : 0) +
        (a ? n[i] : 0) +
        Math.min(0, o ?? 0) -
        (klein ? 3 : 0) +
        (l && u ? 1 : 0);
    return {
      w: r,
      tpkk: o,
      at: s ? s.at + reiterMods(e, r, `AT`).reduce((n, x) => n + x[1], 0) + u(r.wmAt, Cn, e.kampf.wms.at, r.pers?.at ?? !1) + nb.at : null,
      pa:
        s && s.pa !== null
          ? s.pa + reiterMods(e, r, `PA`).reduce((n, x) => n + x[1], 0) + u(r.wmPa, wn, e.kampf.wms.pa, r.pers?.pa ?? !1)
          : null,
      ini:
        t.iniEff +
        (regelAn(e, `WM`) ? r.ini : 0) +
        nb.ini +
        (c ? e.kampf.wms.ini : 0) +
        (l && r.pers?.ini ? 1 : 0),
      tpMod: a ? Tn[i] : 0,
      klein,
      improv: a && r.fuehrung === `improvisiert`,
    };
  });
}

function fernkampfWerte(e, t, n = kampftalentWerte(e, t)) {
  let h = e;
  return e.kampf.fk.map((e) => ({
    w: e,
    fk: n.get(e.talent) ? n.get(e.talent).at + (e.spez ? 2 : 0) + (Wr(h, e.name) ? h.kampf.wms.at || 0 : 0) : null,
  }));
}

function gi(e, t, n = Math.random) {
  let r = berechneWerte(e),
    i = new RechenSchritte(),
    a = kampftalentWerte(e, r),
    o = nahkampfWerte(e, r, a),
    s = fernkampfWerte(e, r, a),
    c = o.find((e) => e.w.id === t.waffeId) ?? null,
    l = s.find((e) => e.w.id === t.waffeId) ?? null,
    u = t.art;
  l && u === `AT` && (u = `FK`);
  let d = c?.w.talent ?? l?.w.talent ?? t.talent ?? ``,
    f = a.get(d);
  if (!c && !l && !f && u !== `AW`)
    throw new q(`Bitte eine Waffe oder ein Kampftalent wählen.`);
  if (
    (f?.art === `FK` && !l && (u = u === `PA` ? u : `FK`),
    u === `PA` && (l || f?.art === `FK`) && t.neben !== `Schild`)
  )
    throw new q(`Mit einer Fernkampfwaffe kann man nicht parieren.`);
  if (u === `FK` && l && munitionVorrat(l.w) !== null && munitionVorrat(l.w) <= 0)
    throw new q(l.w.koecher ? `Keine ${geschossName(l.w)} mehr im Köcher!` : `Keine Munition mehr!`);
  if (regelAn(e, `Schmerz`) && e.kampf.kr.amBoden > 0)
    throw new q(
      `Wunden und Schmerzen: noch ${e.kampf.kr.amBoden} KR am Boden – keine Aktion möglich (WdS S. 82).`,
    );
  {
    let eh = eineHand(e, u === `PA` && t.neben && t.neben !== `keine` ? null : (c?.w ?? l?.w), u === `PA` && t.neben && t.neben !== `keine` ? t.neben : ``);
    if (eh) throw new q(eh);
    sprintSperre(e);
    if (e.kampf.kr?.rausch === `Blutrausch` && (u === `PA` || u === `AW`)) throw new q(`Im Blutrausch wehrst du nicht ab (WdH S. 261).`);
    if (reitet(e) && u === `PA` && t.neben === `Parierwaffe` && !(reitet(e) === `reiter` && P(e, `Kriegsreiterei`))) throw new q(`Zu Pferd parierst du mit der Parierwaffe nur gegen Reiter und mit Kriegsreiterei (WdS S. 102).`);
    if (reitet(e) && u === `AW`) throw new q(`Zu Pferd weichst du mit einer Reiten-Probe aus (Kampf → Reiterkampf → Ausweichen).`);
    if (reitet(e) === `fuss` && u === `AT` && c && String(c.w.dk ?? ``).trim() === `H`) throw new q(`Mit Waffen der Distanzklasse H erreichst du vom Pferd aus keinen Fußkämpfer (WdS S. 103).`);
    if (reitet(e) && u === `FK` && /langbogen|stabschleuder|arbalone/i.test(l?.w.name ?? ``)) throw new q(`${l.w.name} geht nicht vom Pferd aus (WdS S. 103).`);
  }
  let rauschMan = Number(t.man) > 0;
  let p = t.neben ?? e.kampf.neben,
    // 1.134: SF Improvisierte Waffen – keine Einschränkung der Manöver, kein Patzer bei 19 (WdS S. 74)
    m = !!c?.improv && !P(e, `Improvisierte Waffen`),
    h,
    g,
    _ = (t, n) => {
      if (!f) {
        i.z(`Kampfwert`, n);
        return;
      }
      let a;
      t === `FK`
        ? (i.z(`FK-Basis` + effHinweis(e, `fk`), r.fkBasis),
          i.z(`TaW ${f.name}`, mitVorzeichen(f.taw)),
          tawZeilen(e, f.name, i),
          i.z(`eBE`, mitVorzeichen(-f.ebe)),
          (a = r.fkBasis + f.taw + (f.tawE ?? 0) - f.ebe))
        : t === `PA`
          ? (i.z(`PA-Basis` + effHinweis(e, `pa`), r.paBasis),
            i.z(`PA-Anteil ${f.name}`, mitVorzeichen(f.paA)),
            i.z(
              `eBE (halbe, aufgerundet – erster Punkt geht von der PA ab)`,
              mitVorzeichen(-Math.ceil(f.ebe / 2)),
            ),
            (a = r.paBasis + f.paA - Math.ceil(f.ebe / 2)))
          : (i.z(`AT-Basis` + effHinweis(e, `at`), r.atBasis),
            i.z(`AT-Anteil ${f.name}`, mitVorzeichen(f.atA)),
            tawZeilen(e, f.name, i),
            i.z(
              `eBE (halbe, abgerundet)`,
              mitVorzeichen(-Math.floor(f.ebe / 2)),
            ),
            (a = r.atBasis + f.atA + (f.tawE ?? 0) - Math.floor(f.ebe / 2)));
      let o = t === `FK` ? r.wm.fk : r.wm.atpa;
      if (
        (o && i.z(wzText(e, t === `FK` ? `fk` : `atpa`), mitVorzeichen(-o)),
        (a -= o),
        c && t !== `FK`)
      ) {
        let n = Math.max(0, Sn.indexOf(c.w.fuehrung)),
          r = regelAn(e, `WM`) ? (t === `PA` ? c.w.wmPa : c.w.wmAt) : 0;
        c.klein && (i.z(`Kleinwüchsig: Waffe über 1,5 Schritt`, `−3`), (a -= 3));
        for (let [n, w] of reiterMods(e, c.w, t)) (i.z(n, mitVorzeichen(w)), (a += w));
        let nbA = t === `AT` && regelAn(e, `WM`) ? nebenMods(e).at : 0;
        (r && i.z(`Waffenmodifikator (WM)`, mitVorzeichen(r)),
          (a += r),
          nbA && (i.z(`AT-WM ${e.kampf.nebenName || e.kampf.neben} (WdS S. 70)`, mitVorzeichen(nbA)), (a += nbA)),
          (c.tpkk ?? 0) < 0 &&
            (i.z(
              `TP/KK: KK unter der Schwelle (je Schritt −1)`,
              mitVorzeichen(c.tpkk),
            ),
            (a += c.tpkk)));
        let o = regelAn(e, `Waffen`) ? (t === `PA` ? wn : Cn)[n] : 0;
        (o && (i.z(`Führung: ${c.w.fuehrung}`, mitVorzeichen(o)), (a += o)),
          c.w.spez && (i.z(`Waffenspezialisierung`, `+1`), (a += 1)),
          Wr(e, c.w.name) && (t === `PA` ? e.kampf.wms.pa : e.kampf.wms.at) && (i.z(`Waffenmeister (WdS S. 190)`, mitVorzeichen(t === `PA` ? e.kampf.wms.pa : e.kampf.wms.at)), (a += t === `PA` ? e.kampf.wms.pa : e.kampf.wms.at)),
          Kr(e, c.w) &&
            (t === `PA` ? c.w.pers?.pa : c.w.pers?.at) &&
            (i.z(`Persönliche Waffe`, `+1`), (a += 1)));
      } else
        (l && l.w.spez && (i.z(`Waffenspezialisierung (FK)`, `+2`), (a += 2)),
          l && Wr(e, l.w.name) && e.kampf.wms.at && (i.z(`Waffenmeister (WdS S. 190)`, mitVorzeichen(e.kampf.wms.at)), (a += e.kampf.wms.at)));
      if (f && n - a)
        for (let k of Object.keys(e.sf)) {
          let d = sfDaten.get(k);
          d && d.typ === `AT/PA (Wert)` && String(d.ziel) === f.name && Number(d.wert) && n - a && (i.z(`SF ${k}`, mitVorzeichen(Number(d.wert))), (a += Number(d.wert)));
        }
      (n - a && i.z(`nicht zugeordnet (bitte melden)`, mitVorzeichen(n - a)),
        i.z(`= ${t}-Wert`, n));
    };
  if (u === `AW`) {
    ((h = r.ausweichen),
      (g = `Ausweichen`),
      i.z(`PA-Basis`, r.paBasis),
      i.z(`BE (effektiv)`, mitVorzeichen(-r.beEff)),
      r.wm.aw && i.z(wzText(e, `aw`), mitVorzeichen(-r.wm.aw)));
    let _aw = 0;
    for (let t of Object.keys(e.sf)) {
      let n = sfDaten.get(t);
      if (n && n.typ === `Ausweichen (Wert)` && Number(n.wert)) {
        i.z(`SF ${t}`, mitVorzeichen(Number(n.wert)));
        _aw += Number(n.wert);
      }
    }
    for (let [t, n] of awBoni(e).filter(([x]) => !(x === `Vorteil Flink` && r.beEff >= 5))) (i.z(t, mitVorzeichen(n)), (_aw += n));
    for (let [t, n] of effektZeilen(e, `aw`)) (i.z(`Effekt ${t}`, mitVorzeichen(n)), (_aw += n));
    let _rest = h - r.paBasis + r.beEff + r.wm.aw - _aw;
    (_rest && i.z(`nicht zugeordnet (bitte melden)`, mitVorzeichen(_rest)),
      i.z(`= Ausweichen`, h));
  } else if (u === `PA` && p === `Schild`)
    ((h = ei(e, r, d || void 0)),
      (g = `Schild-Parade`),
      i.z(`PA-Basis`, r.paBasis),
      i.z(`WM Schild`, mitVorzeichen(e.kampf.nebenWM)),
      schildEBE(e, r, d || void 0) && i.z(`halbe eBE (aufgerundet, WdS S. 70)`, mitVorzeichen(-schildEBE(e, r, d || void 0))),
      r.wm.schild && i.z(wzText(e, `schild`), mitVorzeichen(-r.wm.schild)),
      P(e, `Waffenmeister (Schild)`) && i.z(`Waffenmeister (Schild), WdS S. 191`, `+2`),
      i.z(
        `SF Linkhand/Schildkampf`,
        mitVorzeichen(h - r.paBasis - e.kampf.nebenWM + schildEBE(e, r, d || void 0) + r.wm.schild - (P(e, `Waffenmeister (Schild)`) ? 2 : 0)),
      ),
      i.z(`= Schild-Parade`, h));
  else if (u === `PA` && p === `Parierwaffe` && c) {
    let t = ti(e, c.pa ?? 0);
    if (t === null)
      throw new q(`Für eine Parierwaffe wird die SF Linkhand benötigt.`);
    ((h = t),
      (g = `Parade mit Parierwaffe (${c.w.name})`),
      _(`PA`, c.pa ?? 0),
      i.z(`WM Parierwaffe`, mitVorzeichen(e.kampf.nebenWM)),
      i.z(
        `SF Linkhand/Parierwaffen`,
        mitVorzeichen(t - (c.pa ?? 0) - e.kampf.nebenWM),
      ),
      i.z(`= Parade mit Parierwaffe`, t));
  } else
    u === `FK`
      ? ((h = l ? (l.fk ?? 0) : (f?.at ?? 0)),
        (g = `Fernkampf ${l?.w.name ?? d}`),
        _(`FK`, h))
      : u === `PA`
        ? ((h = c ? (c.pa ?? 0) : (f?.pa ?? 0)),
          (g = `Parade ${c?.w.name ?? d}`),
          _(`PA`, h))
        : ((h = c ? (c.at ?? 0) : (f?.at ?? 0)),
          (g = `Attacke ${c?.w.name ?? d}`),
          _(`AT`, h));
  if (
    (c && (c.at === null || c.pa === null) && u !== `AW` && u !== `FK`) ||
    (l && l.fk === null)
  )
    throw new q(
      `Das Kampftalent „${d}“ ist nicht gelernt – bitte unter Kampftalente aktivieren.`,
    );
  let v = [];
  if (
    (u === `PA` || u === `AW`) &&
    regelAn(e, `Ueberr`) &&
    e.kampf.kr.ueberrPA
  ) {
    let a = bi(e, r, t.hinterhaltFK ? 3 : 0, i, n);
    if (!a.ok)
      return {
        titel: g,
        ok: !1,
        treffer: !1,
        text: `Hinterhalt: ${a.text} – gegen diesen Angriff ist keine Abwehr möglich.`,
        wuerfel: [
          {
            w: a.w,
            eig: `IN`,
          },
        ],
        schritte: i.schritte,
        aenderung: () => {},
      };
  }
  // 1.134: Tod von Links und Schildattacke würfeln auf eigene Werte
  if (u === `AT` && t.man === 21) {
    let w = a.get(`Dolche`) ?? a.get(`Raufen`),
      hm = falscheHand(e),
      am = nebenMods(e).eigenAT ?? 0;
    if (!w) throw new q(`Tod von Links: Kampftalent Dolche ist nicht aktiviert.`);
    ((h = w.at + am - hm), i.z(`Tod von Links: AT ${w.name}`, w.at), am && i.z(`AT-WM ${e.kampf.nebenName || `Parierwaffe`}`, mitVorzeichen(am)), hm && i.z(`falsche Hand`, mitVorzeichen(-hm)), i.z(`= AT Parierwaffe`, h));
  } else if (u === `AT` && t.man === 24) {
    let w = a.get(`Raufen`),
      am = nebenMods(e).at,
      m3 = P(e, `Schildkampf II`) || P(e, `Knaufschlag`) || P(e, `Schmutzige Tricks`) ? 0 : 3;
    if (!w) throw new q(`Schildattacke: Kampftalent Raufen ist nicht aktiviert.`);
    ((h = w.at + am - m3), i.z(`Schildattacke: AT Raufen`, w.at), am && i.z(`AT-WM des Schildes`, mitVorzeichen(am)), m3 && i.z(`Schildattacke (ohne Schildkampf II, Knaufschlag, Schmutzige Tricks)`, `−3`), i.z(`= AT Schild`, h));
  }
  let y = {
      erschw: 0,
      effekt: ``,
      name: ``,
      wuchtTP: 0,
      tpFaktor: 1,
      tpA: !1,
      schwierig: !1,
      bruch: !1,
      fkTP: 0,
      mp: 0,
      gegenhalten: !1,
    },
    b = !1,
    x = 0;
  if (u === `AW`) {
    let n = t.aw ?? {
      art: 1,
    };
    if (n.art === 3) {
      if (!regelAn(e, `FKOpt`))
        throw new q(
          `Ausweichen vor Fernkampf: Optionalregel Fernkampf ist ausgeschaltet.`,
        );
      ((x = (n.fk === 1 ? 4 : 8) + (n.nah ? 2 : 0)),
        i.z(
          `Ausweichen vor Fernkampfangriff (nur ohne Nahkampf, Schütze beobachtet)`,
          mitVorzeichen(-x),
        ),
        (y.erschw = x));
    } else if (n.art === 2) {
      if (!P(e, `Ausweichen I`))
        throw new q(
          `Gezieltes Ausweichen erfordert die Sonderfertigkeit Ausweichen I (WdS S. 67).`,
        );
      ((b = !0), (y.name = `Gezieltes Ausweichen`));
      let c = Math.max(0, Math.round(n.x ?? 0));
      if (c > h) throw new q(`Die Ansage darf nicht höher sein als der Ausweichen-Wert (${h}).`);
      c && ((y.erschw = c), (y.mp = c), i.z(`Ansage (wirkt wie eine Meisterparade)`, mitVorzeichen(-c)), (y.effekt = ` – nächste Angriffs- oder Abwehraktion +${c} erleichtert`));
    }
  } else
    ((y = hi(
      e,
      r,
      u === `FK` ? `FK` : u,
      t.man,
      t.p,
      {
        improv: m,
        talent: u === `FK` ? `` : d,
        taw: f?.taw ?? null,
        wert: h,
        waffe: c?.w ?? null,
        ktTaW: f?.taw ?? 0,
        fkWert: u === `FK` ? h : 0,
      },
      i,
    )),
      u === `PA` &&
        y.gegenhalten &&
        ((h = c ? (c.at ?? 0) : (f?.at ?? 0)),
        i.z(`Gegenhalten: Wurf auf den AT-Wert statt PA`, h)));
  t.mod && i.z(`Erschwernis (eingegeben)`, mitVorzeichen(-t.mod));
  let S = 0,
    C = 0;
  ((u === `AT` || (u === `PA` && p !== `Schild`)) &&
    (S = oi(e, c?.w ?? null, u, i)),
    u !== `FK` && (C = ai(e, u === `AW` ? `AW` : u, i, b, x)));
  let ee = 0;
  if (u === `AT` || u === `PA`)
    for (let n of fa(e, u, d)) {
      let e = t.sf[n.name];
      if (n.abfrage === `fragen` && !e) continue;
      let r =
        String(n.wert).trim() === `?` ? Number(e) || 0 : Number(n.wert) || 0;
      r && ((ee += r), i.z(`SF ` + n.name, mitVorzeichen(-r)));
    }
  let te = u === `AT` || (u !== `FK` && !e.kampf.mpNurAT) ? e.kampf.mpBonus : 0,
    am = e.kampf.ansageMalus || 0;
  te && i.z(e.kampf.mpNurAT ? `Bonus aus dem Binden` : `Meisterparade-Bonus aus letzter Parade`, mitVorzeichen(te));
  am && (i.z(`misslungene Ansage davor (WdS S. 59)`, mitVorzeichen(-am)), (ee -= am));
  let w = 0,
    T = 0;
  if (u === `FK`) {
    if (fkAusserReichweite(e)) throw new q(`Das Ziel ist ${fkSchritt(e)} Schritt entfernt und damit außer Reichweite (höchstens ${fkReichweiten(e).at(-1)} Schritt).`);
    let _fn = [];
    w = si(e, _fn);
    let t = e.kampf.fkm, zb = zielBonus(e);
    zb && i.z(`Zielen (${t.zielen} ${t.zielen === 1 ? `Aktion` : `Aktionen`})`, mitVorzeichen(zb));
    (i.z(
      `Fernkampf-Modifikatoren (${t.maxEntf ? `günstigste Entfernung` : fkSchritt(e) > 0 && fkReichweiten(e) ? `${jn.entf[fkEntfIndex(e)]}, ${fkSchritt(e)} Schritt${entfernungKarte(e) ? ` laut Karte` : ``}` : t.entf}, Ziel ${t.gr}, Deckung ${t.deck}, Bewegung ${t.bew}, Sicht ${t.sicht}, ${t.schuss})`,
      mitVorzeichen(-w - zb),
    ),
      _fn.forEach((e) => i.z(e, `eingerechnet`)),
      geschossRegel(l?.w)?.probe && (i.z(`Geschoss ${l.w.geschoss} (Arsenal S. ${geschossRegel(l.w).seite})`, mitVorzeichen(-geschossRegel(l.w).probe)), (w += geschossRegel(l.w).probe)),
      vnWirkungS(e, `Einäugig`) &&
        (Yr.includes(d) || fkEntfIndex(e) === 0) &&
        (i.z(`Nachteil Einäugig (Wurfwaffe bzw. unter 10 Schritt)`, `−4`), (w += 4)),
      // 1.136: Eisenhagel und Geschützmeister (WdH S. 279)
      P(e, `Eisenhagel`) && t.hagel > 1 && Yr.includes(d) && ((T0) => (i.z(`Eisenhagel: ${T0} Geschosse (doppelte Zahl), TP einzeln würfeln`, mitVorzeichen(-2 * T0)), (w += 2 * T0), t.hagelZiele > 1 && (i.z(`Eisenhagel: ${t.hagelZiele} Ziele (je weiteres +5)`, mitVorzeichen(-5 * (t.hagelZiele - 1))), (w += 5 * (t.hagelZiele - 1)))))(Math.min(5, t.hagel)),
      P(e, `Geschützmeister`) && d === `Belagerungswaffen` && (i.z(`SF Geschützmeister`, `+2`), (w -= 2)),
      vnWirkungS(e, `Entfernungssinn`) && (i.z(`Vorteil Entfernungssinn`, `+2`), (w -= 2)),
      vnWirkungS(e, `Farbenblind`) && (fkSchritt(e) > 0 ? fkSchritt(e) : (fkReichweiten(e, l?.w)?.[Math.max(0, fkEntfIndex(e) - 1)] ?? 0)) > 50 && (i.z(`Nachteil Farbenblind (über 50 Schritt)`, `−4`), (w += 4)),
      l &&
        regelAn(e, `FKOpt`) &&
        (T = t.maxEntf
          ? Math.max(...[1, 2, 3, 4, 5].map((k) => ci(l.w.reichweiten, k)))
          : ci(l.w.reichweiten, fkEntfIndex(e) + 1)),
        l && fkLadezeit(e, l.w).n && (i.z(`Ladezeit ${l.w.name} (Tabelle)`, `${fkLadezeit(e, l.w).roh} Aktionen`), fkLadezeit(e, l.w).posten.forEach(([t, v]) => i.z(t, `${v} Aktionen`))));
  }
  let ne = ``;
  if (u === `FK`) {
    let t = Xr(e, d, l?.w.name ?? ``);
    if (t.grund) throw new q(t.grund);
    for (let [e, n] of t.schritte) i.z(e, n);
    if (((w += t.z), t.reiten !== null)) {
      if (!e.talente.Reiten)
        throw new q(
          `Für den Schuss vom Pferd ist eine Reiten-Probe nötig – Talent Reiten ist nicht eingetragen.`,
        );
      let a = new RechenSchritte(),
        o = talentProbe(
          e,
          r,
          `Reiten`,
          {
            mod: Ii(e, t.reiten, a),
            ohneBE: !0,
          },
          n,
        );
      if (
        (a.schritte.forEach((e) => i.z(`Reiten-Probe: ` + e.text, e.wert)),
        i.z(`Reiten-Probe vor dem Schuss`, o.ok ? `gelungen` : `misslungen`),
        (ne = ` (${o.text})`),
        !o.ok)
      )
        return {
          titel: `Fernkampf ${l?.w.name ?? d}`,
          ok: !1,
          treffer: !1,
          text: `Fernkampf vom Pferd: Reiten-Probe misslungen – die Schuss-Aktion ist verloren (kein Sturz). ${o.text}`,
          wuerfel: o.wuerfel,
          schritte: i.schritte,
          aenderung: (h) => aktionNehmen(h, `at`),
        };
    }
  }
  let re = sfBoni(e, r, u === `FK` ? `FK` : `AT`, i),
    E =
      (u === `PA` || u === `AW`) && regelAn(e, `HoheINI`)
        ? Jr(e.kampf.kr.ini)
        : 0;
  E &&
    i.z(
      `Hohe Initiative (INI ${e.kampf.kr.ini}): Abwehr erleichtert`,
      mitVorzeichen(E),
    );
  // 1.142: glückliche Attacke eines Gegners – Abwehr nur mit halbem Wert (WdS S. 84)
  let halb = t.halb && (u === `PA` || u === `AW`) ? Math.max(0, h - runden(h / 2)) : 0;
  halb && i.z(`Glückliche Attacke des Gegners: halber Abwehrwert`, mitVorzeichen(-halb));
  let D,
    zielwert = 0,
    // 1.155: Lage des Ziels (am Boden, überrumpelt) gilt nur für diesen Wurf (WdS S. 58)
    // 1.158: Bewegen in derselben Kampfrunde erschwert Angriff und Abwehr um 4 (WdS S. 54)
    fkNach = u === `FK` && !aktionFrei(y.name) ? schussNach(e) : ``,
    bew = u !== `FK` && e.kampf.kr.schritt > 0 && imKampf(e) && !reitet(e) && !aktionFrei(y.name) ? 4 : 0,
    nach4 = u !== `FK` && !bew && nachHandlung(e) && !aktionFrei(y.name) && !/^umgewandelte/.test(y.name ?? ``) && !umwandelnFrei(e, c?.w?.talent),
    zweit = u === `FK` ? zweiterSchuss(e, d) : null,
    lage = [...(t.lage ?? []), ...(u === `AT` && e.kampf.kr?.rausch === `Kampfrausch` && rauschMan ? [[`Kampfrausch: Manöver (WdH S. 254)`, 2]] : []), ...(zweit ? [zweit] : []), ...(fkNach ? [[fkNach, -4]] : bew ? [[`Bewegen in dieser Kampfrunde (WdS S. 54)`, -4]] : nach4 ? [[`zweite Aktion nach einer längeren Handlung (WdS S. 54)`, -4]] : [])].reduce((z, [n, v]) => (i.z(n, mitVorzeichen(v)), z + v), 0);
  let fkLage = u === `FK` ? (zweit ? 4 : 0) + (fkNach ? 4 : 0) : 0;
  // 1.169: auch zweiter Schuss und Nachladen zählen zu den Erschwernissen (WdS S. 93)
  u === `FK` && t.mod + y.erschw + w + fkLage > h
    ? (i.z(
        `Erschwernisse (${t.mod + y.erschw + w + fkLage}) größer als FK-Wert (${h})`,
        `daneben`,
      ),
      (D = {
        ok: !1,
        wu: [],
        typ: 0,
        best: 0,
        text: `AUTOMATISCH DANEBEN (Erschwernisse ${t.mod + y.erschw + w + fkLage} > FK-Wert ${h})`,
      }))
    : ((zielwert = h - halb - t.mod - y.erschw - w - C - S + ee + te - re + E + lage),
      (D = li(
        e,
        zielwert,
        i,
        n,
        m,
      )),
      u === `FK` &&
        D.typ <= -1 &&
        ((D.typ = D.best === 20 || D.best > h ? -1 : -2),
        i.z(
          `Prüfwurf gegen unmodifizierten FK-Wert ${h}`,
          D.typ === -1 ? `Patzer` : `kein Patzer`,
        ),
        (D.text =
          D.typ === -1
            ? `PATZER! (20, Prüfwurf ${D.best}${D.best > h ? ` > ${h}` : ``})`
            : `MISSLUNGEN (20, kein Patzer: ${D.best})`)));
  let ie = ``,
    ae = !1,
    oe = u === `AW` ? `PA` : u;
  D.typ === 2
    ? oe === `AT` || oe === `FK`
      ? ((ae = !0),
        (ie = ` – KRITISCHER TREFFER: Gegner wehrt nur mit halbem PA-/Ausweichen-Wert ab; TP werden verdoppelt; bei überschrittener Wundschwelle eine Wunde zusätzlich.`),
        i.z(`Kritischer Treffer (1 bestätigt)`, `TP ×2`))
      : (ie = u === `AW` && !b ? ` – GLÜCKLICHES AUSWEICHEN: kein INI-Verlust.` : ` – GLÜCKLICHE PARADE: zählt als freie Aktion (Abwehr nicht verbraucht).`)
    : D.typ === 1 && (oe === `AT` || oe === `FK`)
      ? (ie = ` – Glückliche Attacke: auf jeden Fall ein Treffer; Gegner wehrt nur mit halbem PA-/Ausweichen-Wert ab.`)
      : D.typ === -1 && (ie = ` – ` + ui(oe === `FK` ? `FK` : `NK`, i, n, e, oe !== `FK` && !c?.w && /raufen|ringen/i.test(d)));
  let se = ``,
    ce = 0;
  let t0 = e;
  if (u !== `FK` && regelAn(e, `AuKampf`)) {
    let e = [], frei = (u === `AW` && !b) || aktionFrei(y.name), grossSchild = u === `PA` && p === `Schild` && /groß|turm|sehr/i.test(t0.kampf.nebenName ?? ``);
    // 1.169: freie Aktionen kosten nichts, freies Ausweichen genau 1 (WdS S. 83)
    ((y.schwierig || u === `AW` || grossSchild) && !aktionFrei(y.name) &&
      ((ce = 1), e.push(u === `AW` ? `Ausweichen` : y.schwierig ? y.name : `großer Schild`)),
      !frei && r.beEff >= 3 &&
        ((ce += Math.floor(r.beEff / 3)), e.push(`BE ` + r.beEff)),
      !frei && u !== `AW` && c && c.w.gewicht > r.eig.KK * 10 && (ce++, e.push(`schwere Waffe`)),
      ce && (se = ` – AuP −${ce} (${e.join(`, `)})`));
  }
  let amN = D.ok ? 0 : ansageMalus(e, y),
    awI = u !== `AW` || (D.typ === 2 && !b) ? 0 : (t.aw?.art ?? 1) === 2 ? (D.ok ? 0 : 2) : (t.aw?.art ?? 1) === 1 ? 4 : 0;
  let le = `${g}: ${D.text}${ie}${D.ok || !y.name ? y.effekt : ` – ${y.name} misslungen`}${amN ? `: nächste Aktion +${amN} erschwert` : ``}${awI ? ` – INI −${awI}${awI === 4 ? `, danach Aktion Position nötig` : ``}` : ``}${se}${ne ? ` – Reiten-Probe gelungen` : ``}`,
    ue = regelAn(e, `Abwarten`) && e.kampf.kr.abwarten;
  (ue &&
    (le +=
      u === `PA` || u === `AW`
        ? ` – Abwarten: die aufgesparte Aktion verfällt (Abwehraktion, WdS S. 81)`
        : ` – verzögerte Aktion ausgeführt`),
    b && (le = `Gezieltes ` + le + ` – Abwehraktion verbraucht`),
    u === `FK` &&
      l &&
      munitionVorrat(l.w) !== null &&
      (le += ` – ${l.w.koecher ? `${geschossName(l.w).split(` /`)[0]}` : `Munition`}: noch ${munitionVorrat(l.w) - 1}`),
    v.push((e) => {
      if (
        (ue && (e.kampf.kr.abwarten = !1),
        probeBuchen(e, u, t.man, y.name, { frei: D.typ === 2 && (u === `PA` || (u === `AW` && !!b)), teile: y.teile }),
        ce && (J(e, `aup`, -ce), (e.kampf.kr.aup += ce)),
        te && ((e.kampf.mpBonus = 0), (e.kampf.mpNurAT = !1)),
        // 1.134: Ausweichen kostet Initiative (WdS S. 67)
        u === `AT` && rauschAusdauer(e),
        // 1.158: geschossen – nachladen und neu zielen
        u === `FK` && l && imKampf(e) && ((e.kampf.fkm.zielen = 0), (e.kampf.kr.fk = (e.kampf.kr.fk || 0) + 1), fkLadezeit(e, l.w).n > 0 && e.kampf.fk.forEach((w) => w.id === l.w.id && (w.leer = !0))),
        awI && e.kampf.kr.ini != null && (e.kampf.kr.ini -= awI),
        (u === `PA` || u === `AW`) && D.ok && (y.mp || y.mpAT) && ((e.kampf.mpBonus = y.mp || y.mpAT), (e.kampf.mpNurAT = !y.mp)),
        // freies Ausweichen ist keine Aktion und hebt die Erschwernis nicht auf (WdS S. 59)
        (u === `AW` && !b) || aktionFrei(y.name) || (e.kampf.ansageMalus = D.ok ? 0 : ansageMalus(e, y)),
        u === `FK` && l && munitionVorrat(l.w) !== null)
      ) {
        let t = e.kampf.fk.find((e) => e.id === l.w.id);
        t && munitionAbziehen(t, P(e, `Eisenhagel`) && Yr.includes(d) ? Math.max(1, e.kampf.fkm.hagel || 1) : 1);
      }
    }));
  imKampf(e) && langUnterbricht(e, u, t.man, y.name, D.typ === 2 && (u === `PA` || (u === `AW` && !!b))) && (le += ` – ${e.kampf.kr.lang.name} unterbrochen, war noch nicht fertig`);
  u === `AT` && e.kampf.kr.rausch === `Blutrausch` && (le += ` – Blutrausch: −2 AuP${r.aup <= 2 ? `, damit endet er entkräftet` : ``}`);
  let O = {
    titel: g,
    ok: D.ok,
    treffer: D.ok && !y.ohneSchaden && (u === `AT` || u === `FK` || !!y.treffer || !!y.gegenhalten),
    // 1.155: was der Meister vom Manöver wissen muss
    meld: {
      name: y.name,
      teile: y.teile ?? 1,
      gegenhalten: !!y.gegenhalten,
      windmuehle: !!y.treffer,
      rest: zielwert - (D.wu[0] ?? 0),
      paPlus: (Number(/PA \+(\d+)/.exec(y.effekt)?.[1]) || 0) + (y.paPlus ?? 0) + (e.kampf.mpNurAT && u === `AT` ? te : 0),
      ohneAbwehr: !!y.ohneAbwehr || !!t.ueberr,
      treff: y.treff ?? (l && u === `FK` ? { ...(geschossRegel(l.w)?.rsF != null ? { rsF: geschossRegel(l.w).rsF } : {}), ...([`Bogen`, `Armbrust`].includes(l.w.talent) && !geschossRegel(l.w)?.tpA ? { ws: -2 } : {}) } : null),
      folgen: y.folgen ?? null,
      iniWurf: y.iniWurf ?? ``,
      hinweis: [y.hinweis, l && u === `FK` && geschossRegel(l.w)?.rs && geschossRegel(l.w).rsF == null && geschossRegel(l.w).rs, y.zone != null && [4, 13, 23].includes(t.man) && `Zone: ${ZONEN[y.zone]}`].filter(Boolean).join(` `),
      // 1.158: für das Binden durch den Gegner (WdS S. 67)
      zonePA: y.paPlus ?? 0,
      ansage: y.name && u === `AT` && !/^Klingen/.test(y.name) ? Math.max(0, y.ansage ?? (y.erschw || 0) - Math.max(0, y.ohne ?? 0)) : 0,
      tal: u === `AT` ? (c?.w?.talent ?? ``) : ``,
      ohneSchaden: !!y.ohneSchaden,
      ziele: y.ziele ?? 1,
      wurfwaffe: u === `FK` && !!l && ![`Bogen`, `Armbrust`, `Belagerungswaffen`, `Blasrohr`].includes(l.w.talent),
    },
    text: le,
    wuerfel: D.wu.map((e) => ({
      w: e,
    })),
    schritte: i.schritte,
    patzer: D.typ === -1,
    folge: D.typ === -1 ? patzerFolge(ie) : null,
    kritisch: ae,
    aenderung: (e) => {
      // 1.125: gegriffene Klinge gilt nur für das nächste Entwaffnen
      y.name === `Entwaffnen` && e.kampf.ks.mantelGriff && (e.kampf.ks.mantelGriff = !1);
      /^Finte/.test(y.name) && e.kampf.ks.mantelFinte && (e.kampf.ks.mantelFinte = !1);
      v.forEach((t) => t(e));
    },
  };
  return (
    O.treffer &&
      (O.schaden = {
        waffeId: [21, 24].includes(u === `AT` ? t.man : 0) ? null : (c?.w.id ?? l?.w.id ?? null),
        talent: u === `AT` && t.man === 21 ? `Dolche` : u === `AT` && t.man === 24 ? `Raufen` : d,
        zone: y.zone,
        tp: (u === `AT` && [21, 24].includes(t.man) && `1W6+1`) || c?.w.tp || l?.w.tp || ([`Raufen`, `Ringen`].includes(d), `1W6`),
        kritisch: ae,
        wuchtTP: y.wuchtTP,
        tpFaktor: y.tpFaktor,
        kkBonus: u === `AT` && t.man === 21 ? (P(e, `Beidhändiger Kampf I`) ? [12, 4] : null) : u === `AT` && t.man === 24 ? [13, 3] : null,
        tpA: y.tpA || (![21].includes(t.man) && [`raufen`, `ringen`].includes(d.toLowerCase())) || !!geschossRegel(l?.w)?.tpA,
        fkTP: y.fkTP,
        nurProbe: !!y.nurProbe,
        entfTP: T,
      }),
    D.ok &&
      u === `PA` &&
      y.bruch &&
      (O.bruchtest = {
        waffeId: p === `Schild` ? null : (c?.w.id ?? null),
        titel: p === `Schild` ? `Schild` : (c?.w.name ?? d),
      }),
    O
  );
}

// 1.139: Vor- und Nachteile zum Antippen, im Probenfenster und bei Proben des Meisters
function VNWahl({ liste, sf, setze }) {
  let { vorteile, nachteile } = vnTeilen(liste), um = (q) => (q.wert > 0 ? `−${q.wert}` : `+${-q.wert}`);
  if (!vorteile.length && !nachteile.length) return null;
  let gruppe = (titel, l) => l.length > 0 && jsx(`div`, { style: `margin-top:12px`, role: `group`, 'aria-label': titel, children: [
    jsx(`label`, { class: `fl`, children: titel }),
    jsx(`div`, { class: `chips`, children: l.filter((q) => q.wert !== `?`).map((q) => jsx(`button`, { type: `button`, class: `chip` + (sf[q.name] ? ` on` : ``), 'aria-pressed': !!sf[q.name], onClick: () => setze({ ...sf, [q.name]: !sf[q.name] }), children: `${q.label} (${um(q)})` }, q.name)) }),
    l.filter((q) => q.wert !== `?` && sf[q.name] && q.text).map((q) => jsx(`div`, { class: `small muted`, style: `margin-top:4px`, children: `${q.label}: ${q.text}` }, q.name)),
    l.filter((q) => q.wert === `?`).map((q) => jsx(`div`, { class: `row`, style: `margin-top:8px`, children: [
      jsx(`div`, { class: `grow`, children: [jsx(`div`, { children: q.label }), jsx(`div`, { class: `small muted`, children: q.text })] }),
      jsx(Zaehler, { value: Number(sf[q.name]) || 0, onChange: (v) => setze({ ...sf, [q.name]: v }), min: 0, max: q.max }),
    ] }, q.name)),
  ] });
  return jsx(Fragment, { children: [gruppe(`Vorteil`, vorteile), gruppe(`Nachteil`, nachteile)] });
}
/** Überlange Spieße für zwei: Pike, Drachentöter */
function gespannWaffe(w) {
  return !!w && w.talent === `Speere` && (/Pike|Drachentöter/i.test(w.name ?? ``) || waffenLaenge(w) >= 350);
}
function vi(e, t, n, r = Math.random) {
  let i = berechneWerte(e),
    a = new RechenSchritte(),
    o = nahkampfWerte(e, i).find((e) => e.w.id === t.waffeId),
    s = e.kampf.fk.find((e) => e.id === t.waffeId),
    c = o?.w.name ?? s?.name ?? t.talent,
    l = _i(n.ausdruck || `1W6`, r);
  if (!l.ok) throw new q(`„${n.ausdruck}“ ist kein Schaden. Bitte Würfel oder Zahl eingeben, z. B. 1W6+4.`);
  // 1.155: „(A)“ in der Waffe heißt Ausdauerschaden
  let tpA = t.tpA || /\(A\)/i.test(n.ausdruck ?? ``);
  a.z(`Trefferpunkte ${n.ausdruck} (Würfel: ${l.txt})`, l.summe);
  let u = l.summe,
    wu = [...(l.wuerfel ?? [])];
  (s &&
    t.entfTP &&
    (a.z(`Entfernung (TP-Modifikator der Waffe)`, mitVorzeichen(t.entfTP)),
    (u += t.entfTP)),
    t.kritisch &&
      // 1.133: mehrere Multiplikatoren – nur der höchste zählt (WdS S. 84)
      !(t.tpFaktor === 3 && n.hammerVerfehlt) &&
      (a.z(`Kritischer Treffer: Würfel + Waffenzuschlag verdoppelt`, `×2`),
      (u *= 2)));
  // 1.137: Spießgespann – doppelte TP der Waffe, gemeinsame KK (WdS S. 76); von mehreren Multiplikatoren zählt nur der höchste (S. 84)
  let gesp = n.gespann && o && gespannWaffe(o.w) && P(e, `Spießgespann`);
  gesp && !t.kritisch && ((u *= 2), a.z(`Spießgespann: doppelte TP`, `×2`));
  let d = t.wuchtTP;
  t.tpFaktor === 3 &&
    n.hammerVerfehlt &&
    (a.z(`Hammerschlag: TP und Ansage verdreifacht`, `×3`), (u *= 3), (d *= 3));
  let f = 0;
  if (t.kkBonus && regelAn(e, `TPKK`)) {
    let k = Math.trunc((i.eig.KK - t.kkBonus[0]) / t.kkBonus[1]);
    k && ((f += k), a.z(`KK-Bonus (TP/KK ${t.kkBonus.join(`/`)})`, mitVorzeichen(k)));
  }
  (o &&
    ((f = o.tpkk ?? 0),
    gesp && o.w.tpkk && regelAn(e, `TPKK`) && ((f = Math.trunc((i.eig.KK + n.gespann - Number(String(o.w.tpkk).split(`/`)[0])) / Number(String(o.w.tpkk).split(`/`)[1]))), a.z(`Spießgespann: gemeinsame KK`, i.eig.KK + n.gespann)),
    // 1.134: mit der falschen Hand erst ab Beidhändiger Kampf I (WdS S. 72)
    f > 0 && e.kampf.ks.hand === `falsche Hand` && !P(e, `Beidhändiger Kampf I`) && !vnWirkungS(e, `Beidhändig`) && ((f = 0), a.z(`KK-Bonus entfällt mit der falschen Hand (SF Beidhändiger Kampf I fehlt)`, `0`)),
    f && a.z(`KK-Bonus (TP/KK ${o.w.tpkk})`, mitVorzeichen(f)),
    rauschTP(e) && ((f += rauschTP(e)), a.z(e.kampf.kr.rausch, mitVorzeichen(rauschTP(e)))),
    reiterTP(e, o.w) && ((f += 2), a.z(`SF Reiterkampf gegen Fußkämpfer (WdS S. 101)`, `+2`)),
    o.klein && ((f -= 2), a.z(`Kleinwüchsig: Waffe über 1,5 Schritt`, `−2`)),
    o.tpMod &&
      (a.z(`Führung: ${o.w.fuehrung} (BRW S. 156ff.)`, mitVorzeichen(o.tpMod)),
      (f += o.tpMod))),
    d && a.z(`Wuchtschlag`, mitVorzeichen(d)),
    t.fkTP && a.z(`Angesagter Schuss`, mitVorzeichen(t.fkTP)));
  // 1.105: Nahkampf-TP aus laufenden Effekten (z. B. Axxeleratus +2)
  (o || _n.get(t.talent)?.art === `NK`) && !t.fkTP && _n.get(o?.w?.talent ?? t.talent)?.art !== `FK` &&
    effektZeilen(e, `tp`).forEach(([n, w]) => (a.z(`Effekt ${n}`, mitVorzeichen(w)), (f += w)));
  let p = 0;
  for (let n of fa(e, `TP`, t.talent)) {
    let e = Number(n.wert) || 0;
    e &&
      n.abfrage !== `fragen` &&
      ((p += e), a.z(`SF ` + n.name, mitVorzeichen(e)));
  }
  // 1.112: Zusatzschaden, der separat verrechnet wird (z. B. Ewige Flamme +1W3 Feuer, WdZ S. 109)
  let extra = null;
  if (o?.w?.tpExtra) {
    extra = _i(o.w.tpExtra, r);
    wu.push(...(extra.wuerfel ?? []).map((x) => ({ ...x, lbl: o.w.tpExtraName ?? `extra` })));
    a.z(`${o.w.tpExtraName ?? `Zusatzschaden`}: ${o.w.tpExtra} (Würfel: ${extra.txt}) – separat verrechnen`, `+${extra.summe} TP extra`);
  }
  let gr = s ? geschossRegel(s) : null;
  if (gr?.tpW) {
    let g = _i(gr.tpW, r);
    wu.push(...(g.wuerfel ?? []).map((x) => ({ ...x, lbl: gr.name })));
    a.z(`Geschoss ${gr.name}: +${gr.tpW} (Würfel: ${g.txt})`, mitVorzeichen(g.summe));
    p += g.summe;
  }
  gr?.tpA && a.z(`Geschoss ${gr.name}: Schaden als TP(A)`, `TP(A)`);
  gr?.rs && a.z(`Geschoss ${gr.name}: ${gr.rs}`, `beim Ziel`);
  let m = Math.max(0, u + f + d + t.fkTP + p);
  // Gegenhalten: die schlechtere Attacke macht halben gewürfelten Schaden ohne TP/KK und Ansage (WdS S. 68)
  n.halbiert && ((m = runden(l.summe / 2)), a.z(`Gegenhalten: schlechtere Attacke`, `halber Wurf ${m}`));
  return (
    n.unterWasserHalb &&
      !s &&
      (a.z(`unter Wasser: halbe TP`, mitVorzeichen(-(m - runden(m / 2)))),
      (m = runden(m / 2))),
    a.z(`= Trefferpunkte${tpA ? ` (Ausdauerschaden)` : ``}`, m),
    {
      titel: `Schaden ${c}`,
      ok: !0,
      // die gefallenen Würfel; feste TP ohne Würfel als Summe
      wuerfel: wu.length ? wu : [{ w: m, s: 0 }],
      symbole: [schadenSymbol(m, tpA ? `TP(A)` : `TP`), ...(extra ? [{ art: `schaden`, wert: extra.summe, lbl: `TP extra` }] : [])],
      schritte: a.schritte,
      punkte: m,
      tpA,
      extraName: o?.w?.tpExtraName ?? `Zusatzschaden`,
      text: `${t.nurProbe ? `Erschwernis der GE-Probe` : `Schaden`} ${c} (${n.ausdruck}${t.kritisch ? `, KRITISCH` : ``}): ${m}${tpA ? ` TP(A) – gehen gegen die Ausdauer des Gegners (RS zählt)` : ` TP`}${extra ? ` + ${extra.summe} TP ${o.w.tpExtraName ?? `extra`} (separat)` : ``}`,
      extraTP: extra?.summe,
    }
  );
}

// 1.133: Eine Wunde senkt die laufende Initiative sofort (WdS S. 55, Kopfwunde zusätzlich 2W6, S. 108)
/** Wer sprintet, greift nicht an und wehrt nicht ab (WdS S. 54) */
function sprintSperre(h) {
  if (h.kampf.kr.sprint && imKampf(h) && !reitet(h)) throw new q(`Beim Sprinten kannst du weder angreifen noch abwehren (WdS S. 54). Zu weit gezogen? Unter „Initiative, Atem holen und mehr“ nimmst du das Bewegen zurück.`);
}
const aktionFrei = (name) => name === `Passierschlag`;
function wundINI(e, vorher, extra) {
  let ini = e.kampf.kr?.ini;
  if (ini == null) return [];
  let d = Math.max(0, vorher - berechneWerte(e).iniEff) + extra;
  if (!d) return [];
  e.kampf.kr.ini = ini - d;
  extra && (e.kampf.kr.iniWund = (e.kampf.kr.iniWund || 0) + extra);
  return [`Initiative sinkt um ${d} auf ${ini - d}`];
}
function yi(e, t, n = Math.random) {
  let held0 = e;
  let r = berechneWerte(e),
    i = new RechenSchritte();
  if (t.tpA) {
    let n = t.rsAbziehen ? ruestungWerte(e.kampf, regelAn(e, `Zonen`)).grs : 0;
    (i.z(`TP(A)`, t.tp), t.rsAbziehen && i.z(`gRS`, mitVorzeichen(-n)));
    let a = Math.max(0, t.tp - n);
    i.z(`= SP(A) gegen AuP`, a);
    // 1.133: halbe SP(A) sind echte SP; Wundschwelle um 2 erhöht (WdS S. 57, 87)
    let o = Math.min(a, r.aup),
      lp = runden(a / 2),
      wd = 0;
    lp && i.z(`davon echte SP gegen LeP (die Hälfte)`, mitVorzeichen(-lp));
    if (regelAn(e, `Wunden`) && lp) {
      let d = r.ws - runden(r.eig.KO / 2) + 2,
        K = r.eig.KO;
      wd = lp > runden(1.5 * K) + d ? 3 : lp > K + d ? 2 : +(lp > r.ws + 2);
      i.z(`Wundschwelle bei TP(A): ${String(r.ws + 2).replace(`.`, `,`)}`, wd ? `${wd === 1 ? `1 Wunde` : `${wd} Wunden`}` : `keine Wunde`);
    }
    return {
      titel: `Ausdauerschaden`,
      symbole: [schadenSymbol(a, `SP(A)`), ...(wd ? [{ art: `wunde`, wert: wd, lbl: wd === 1 ? `Wunde` : `Wunden` }] : [])],
      ok: !0,
      wuerfel: [
        {
          w: a,
          s: 0,
        },
      ],
      schritte: i.schritte,
      wunden: wd,
      zone: 7,
      text: `${a} SP(A) erlitten – AuP jetzt ${r.aup - o} / ${r.aupMax}${r.aup - o <= 0 ? ` – AuP 0: kampfunfähig` : ``}${lp ? `; LeP −${lp}, jetzt ${r.lep - lp} / ${r.lepMax}` : ``}${wd ? ` – ${wd === 1 ? `1 Wunde` : `${wd} Wunden`}` : ``}`,
      aenderung: (e) => {
        let t = [J(e, `aup`, -o, !0), lp && J(e, `lep`, -lp)].filter(Boolean),
          v = berechneWerte(e).iniEff;
        wd && ((e.wunden[7] += wd), t.push(...wundINI(e, v, 0)));
        return t;
      },
    };
  }
  i.z(`Trefferpunkte (TP)`, t.tp);
  let a = 7;
  if (regelAn(e, `Zonen`)) {
    if (t.zone === null) {
      let e = Y(20, n);
      ((a = xn(e)), (a = zoneMitSchild(e, a, held0)), i.z(`Trefferzone gewürfelt (W20 = ${e})`, ZONEN[a]));
    } else a = t.zone;
  }
  let o = Ln(e.kampf, a, regelAn(e, `Zonen`));
  // 1.94: Trefferzone nur einmal im Rechenweg (gewürfelt oder gewählt)
  (regelAn(e, `Zonen`) && t.zone === null ? 0 : i.z(`Trefferzone`, ZONEN[a]),
    i.z(
      `Rüstungsschutz ${a === 7 ? `(gRS)` : `der Zone`}`,
      t.rsAbziehen ? mitVorzeichen(-o) : `nicht abgezogen`,
    ));
  let s = Math.max(0, t.tp - (t.rsAbziehen ? o : 0));
  i.z(`= Schadenspunkte (SP)`, s);
  let c = 0;
  if (regelAn(e, `Wunden`) && !t.keineWunde) {
    // 1.134: Kritischer Treffer (+1 Wunde über der Schwelle), Gezielter Stich (Schwelle −2, +1), Todesstoß (Schwelle −2, +2) (WdS S. 62, 65, 84)
    let KO = r.eig.KO,
      art = t.art ?? ``,
      // Erz-Schaden wundet schon 2 Punkte früher (LC S. 123)
      ws = r.ws - (art === `stich` || art === `todes` || art === `erz` ? 2 : 0),
      d = ws - runden(KO / 2),
      w2 = KO + d,
      w3 = runden(1.5 * KO) + d,
      l = (e) => String(e).replace(`.`, `,`);
    for (let [n, w] of basiswertPosten(e, r).ws.posten) i.z(`Wundschwelle: ${n}`, mitVorzeichen(w));
    i.z(`Wundschwellen (1 / 2 / 3 Wunden bei SP über)`, `${l(ws)} / ${l(w2)} / ${l(w3)}`);
    c = s > w3 ? 3 : s > w2 ? 2 : +(s > ws);
    let ex = art === `krit` ? +(c > 0) : art === `stich` ? 1 : art === `todes` ? 2 : 0;
    ex && ((c += ex), i.z({ krit: `Kritischer Treffer: zusätzliche Wunde`, stich: `Gezielter Stich: zusätzliche Wunde`, todes: `Todesstoß: zwei zusätzliche Wunden` }[art], `+${ex}`));
    regelAn(e, `Zonen`) && e.wunden[a] + c > 3 && ((c = Math.max(0, 3 - e.wunden[a])), i.z(`höchstens drei Wunden je Zone (WdS S. 108)`, c));
    i.z(c ? `= Wunden` : `Keine Wunde (SP nicht über WS)`, c || ``);
  }
  let e0 = e,
    l = [],
    u = e.wunden[a];
  for (let e = 1; e <= c; e++) {
    let t = u + e,
      r = {
        // AuP-Verlust gehört zur Expertenregel Ausdauer im Kampf (WdS S. 83)
        aup: auPJeWunde(e0) ? Y(6, n) : 0,
        lep: 0,
        hinweis: ``,
      };
    if (
      (i.z(`Wunde ${t} (${ZONEN[a]})${r.aup ? `: AuP −1W6` : ``}`, r.aup ? mitVorzeichen(-r.aup) : ``), !0)
    ) {
      // 1.134: Zusatzschaden und INI-Verlust gelten für jede Wunde, auch die dritte (WdS S. 107f.)
      if (a === 0) {
        let e = Y(6, n) + Y(6, n);
        ((r.hinweis = `INI sofort −${e} (2W6)`),
          (r.ini = e),
          i.z(`Kopfwunde: INI sofort −2W6`, mitVorzeichen(-e)));
      } else
        (a === 1 || a === 2) &&
          ((r.lep = Y(6, n)),
          i.z(`Wundfolge ${ZONEN[a]}: +1W6 SP`, mitVorzeichen(-r.lep)));
    }
    if (t > 2)
      a === 0
        ? ((r.lep += Y(6, n) + Y(6, n)),
          i.z(`3. Kopfwunde: +2W6 SP`, mitVorzeichen(-r.lep)),
          (r.hinweis = `INI sofort −${r.ini} (2W6); 3. Kopfwunde: bewusstlos, Blutverlust`))
        : a === 1 || a === 2
          ? (r.hinweis = `3. Wunde ${ZONEN[a]}: bewusstlos, Blutverlust`)
          : a === 3 || a === 4
            ? (r.hinweis = `3. Wunde ${ZONEN[a]}: Arm handlungsunfähig`)
            : (a === 5 || a === 6) &&
              (r.hinweis = `3. Wunde ${ZONEN[a]}: Sturz, kampfunfähig`);
    l.push(r);
  }
  let d = r.lep - s - l.reduce((e, t) => e + t.lep, 0),
    f = [],
    p = !1,
    m = 0,
    h = !1,
    g = (t, a) => {
      let o = Zr(e, r, a, n);
      return (
        i.z(
          `${t}: Selbstbeherrschung ${mitVorzeichen(a)}`,
          o.ok ? `gelungen` : `misslungen`,
        ),
        o.schritte.forEach((e) => i.z(`  ` + e.text, e.wert, e.eig)),
        o
      );
    };
  if (s > 0 && regelAn(e, `Abwarten`) && e.kampf.kr.abwarten) {
    let e = g(`Weiter abwarten trotz Schaden (+SP)`, s);
    ((h = !e.ok),
      f.push(
        e.ok
          ? `Abwarten: weiter handlungsbereit`
          : `Abwarten: die verzögerte Aktion verfällt`,
      ));
  }
  if (c > 0 && t.ignorieren && regelAn(e, `Selbstbeh`)) {
    let t = e.wunden.reduce((e, t) => e + t, 0) + c,
      n = g(`Wunden ignorieren (4 × ${t === 1 ? `1 Wunde` : `${t} Wunden`})`, 4 * t);
    ((p = n.ok),
      f.push(
        n.ok
          ? `die neue${c > 1 ? `n` : ``} Wunde${c > 1 ? `n wirken` : ` wirkt`} bis Kampfende nicht auf Eigenschaften und Kampfwerte`
          : `Wunden ignorieren misslungen`,
      ));
  }
  if (c > 0 && regelAn(e, `Schmerz`)) {
    let e = Math.max(0, s - r.ws),
      t = g(`Schmerz: auf den Beinen bleiben (SP über WS: ${e})`, e);
    (t.ok || ((m = Y(6, n) + 3), i.z(`zu Boden (1W6+3 KR)`, m)),
      f.push(
        t.ok
          ? `bleibt trotz Schmerz auf den Beinen`
          : `SCHMERZ: geht für ${m} KR zu Boden und kann nicht handeln`,
      ));
  }
  return {
    titel: `Schaden nehmen`,
    symbole: [{ art: `schaden`, wert: s, lbl: `SP` }, ...(c ? [{ art: `wunde`, wert: c, lbl: c === 1 ? `Wunde` : `Wunden` }] : [])],
    ok: c === 0,
    wuerfel: [
      {
        w: s,
        s: 0,
      },
    ],
    schritte: i.schritte,
    wunden: c,
    zone: a,
    text: `${s} SP erlitten (${ZONEN[a]}).${c ? ` ${c === 1 ? `1 Wunde` : `${c} Wunden`}: ${ZONEN[a]}.` : ``} LeP jetzt: ${Math.min(r.lepMax, d)} / ${r.lepMax}${f.length ? ` – ` + f.join(`; `) : ``}`,
    aenderung: (e) => {
      let t = [];
      (h && (e.kampf.kr.abwarten = !1),
        p && (e.kampf.wundIgn[a] += c),
        m && (e.kampf.kr.amBoden = m));
      let n = J(e, `lep`, -s);
      n && t.push(n);
      let v = berechneWerte(e).iniEff;
      for (let n of l) {
        e.wunden[a]++;
        let r = J(e, `aup`, -n.aup, !0);
        if ((r && t.push(r), n.lep)) {
          let r = J(e, `lep`, -n.lep);
          r && t.push(r);
        }
        n.hinweis && t.push(n.hinweis);
      }
      l.length && t.push(...wundINI(e, v, l.reduce((e, t) => e + (t.ini ?? 0), 0)));
      return t;
    },
  };
}

/** Reiten-Probe im Kampf mit den üblichen Zuschlägen (WdS S. 101) */
function reitenInKampf(e, r, n = Math.random) {
  let a = new RechenSchritte(),
    x = talentProbe(e, r, `Reiten`, { ohneBE: !0, mod: Ii(e, 0, a) }, n);
  return { ...x, sturz: !x.ok && (x.typ === -1 || (x.fehl ?? 0) >= 10 || (x.wuerfel ?? []).filter((w) => w.w === 20).length >= 2), schritte: [...a.schritte, ...(x.schritte ?? [])] };
}
function initiativeWurf(e, t, n = Math.random) {
  let r = berechneWerte(e),
    i = new RechenSchritte(),
    a = nahkampfWerte(e, r).find((e) => e.w.id === t),
    o = a ? a.ini : r.iniEff,
    s = P(e, `Rüstungsgewöhnung III`) ? Math.floor(r.beEff / 2) : reitet(e) ? runden(r.beEff / 2) : r.beEff;
  {
    let t = r.eigBasis ?? r.eig,
      n = runden((t.MU * 2 + t.IN + t.GE) / 5),
      c = rassenDaten.get(e.rasse)?.ini ?? 0,
      l = n;
    i.z(`INI-Grundwert (2×MU ${t.MU} + IN ${t.IN} + GE ${t.GE}) / 5${t !== r.eig && [`MU`, `IN`, `GE`].some((k) => t[k] !== r.eig[k]) ? ` – ohne Eigenschaftsboni, die keine Basiswerte ändern` : ``}`, n);
    c && (i.z(`Rasse ${e.rasse}`, mitVorzeichen(c)), (l += c));
    let pIni = professionDaten.get(e.profession)?.ini ?? 0;
    pIni && (i.z(`Profession ${e.profession}`, mitVorzeichen(pIni)), (l += pIni));
    let p2 = prof2Boni(e).ini;
    p2 && (i.z(`zweite Profession (Hälfte)`, mitVorzeichen(p2)), (l += p2));
    for (let [t, n] of rrL(e, `INI`)) (i.z(t, mitVorzeichen(n)), (l += n));
    {
      let x2 = (e.kampf?.effekte ?? []).filter((x) => x.rest > 0 && x.x2?.includes(`ini`));
      x2.length && (i.z(`Effekt ${x2.map((x) => x.name).join(`, `)}: INI-Basis ×2`, mitVorzeichen(l)), (l += l));
    }
    e.mods.ini &&
      (i.z(`eigene Anpassung (Charakter)`, mitVorzeichen(e.mods.ini)),
      (l += e.mods.ini));
    for (let [t, n] of effektZeilen(e, `ini`)) (i.z(`Effekt ${t}`, mitVorzeichen(n)), (l += n));
    for (let t of Object.keys(e.sf)) {
      let n = sfDaten.get(t);
      n &&
        n.typ === `INI (Wert)` &&
        Number(n.wert) &&
        (n.bed !== `BE4` || r.beEff <= 4) &&
        (i.z(`SF ${t}`, mitVorzeichen(Number(n.wert))), (l += Number(n.wert)));
    }
    let u = r.iniEff + s + r.wm.ini - l;
    u && i.z(`nicht zugeordnet (bitte melden)`, mitVorzeichen(u));
  }
  (i.z(
    `BE-Abzug (eBE ${r.beEff}${s !== r.beEff ? `, halbiert durch SF Rüstungsgewöhnung III` : ``})`,
    mitVorzeichen(-s),
  ),
    r.wm.ini && i.z(wzText(e, `ini`), mitVorzeichen(-r.wm.ini)),
    a && regelAn(e, `WM`) && nebenMods(e).ini && i.z(`INI-Mod. ${e.kampf.nebenName || e.kampf.neben}`, mitVorzeichen(nebenMods(e).ini)),
    o - r.iniEff - (a && regelAn(e, `WM`) ? nebenMods(e).ini : 0) && i.z(`Waffen-INI-Mod.`, mitVorzeichen(o - r.iniEff - (a && regelAn(e, `WM`) ? nebenMods(e).ini : 0))),
    (o -= sfBoni(e, r, `INI`, i)));
  let c = Math.min(4, e.kampf.ks.ueberzahl);
  (c > 0 &&
    regelAn(e, `Ueberzahl`) &&
    (i.z(`Überzahl (${c} Köpfe, WdS S. 80)`, mitVorzeichen(c)), (o += c)),
    i.z(`= INI-Wert`, o));
  // 1.158: zu Pferd zählt die Hälfte der TaP* einer Reiten-Probe mit (WdS S. 101)
  let reit = reitet(e) && e.talente?.Reiten ? reitenInKampf(e, r, n) : null,
    reitPlus = reit?.ok ? runden((reit.punkte ?? 0) / 2) : 0,
    reitSetzen = (h) => ((h.kampf.kr.reitPlus = reitPlus), (h.kampf.kr.reitFehl = !!reitet(h) && !!reit && !reit.ok), (h.kampf.kr.iniWund = 0)),
    reitText = reit ? (reit.ok ? `; Reiten-Probe: INI +${reitPlus}` : `; Reiten-Probe misslungen: in dieser Kampfrunde keine Angriffsaktion${reit.sturz ? `. Du stürzt vom Pferd (Reiterkampf → Sturz, WdS S. 100)` : ``}`) : ``;
  reit && (reit.schritte.forEach((x) => i.z(`Reiten-Probe: ${x.text}`, x.wert)), i.z(`Reiten-Probe: halbe TaP*`, reit.ok ? `+${reitPlus}` : `misslungen`), (o += reitPlus));
  let l = e.kampf.kr;
  if (regelAn(e, `Ueberr`) && l.ueberr) {
    let t = bi(e, r, -2 * l.ueberrN, i, n);
    if (!t.ok)
      return (
        i.z(`= Initiative (ohne W6, überrascht)`, o),
        {
          titel: `Initiative`,
          ok: !1,
          treffer: !1,
          wuerfel: [
            {
              w: t.w,
              eig: `IN`,
            },
          ],
          schritte: i.schritte,
          text: `Initiative (überrascht): ${o} ohne W6 – ${t.text}; zu Beginn jeder weiteren KR erneut (je 2 leichter)${reitText}`,
          aenderung: (e) => {
            reitSetzen(e);
            ((e.kampf.kr.ueberrPA = 0),
              e.kampf.kr.ueberrN++,
              (e.kampf.kr.ini = o));
          },
        }
      );
    i.z(`Überraschung überwunden`, `W6`);
  }
  let u =
      Object.keys(e.sf).some((e) => sfDaten.get(e)?.typ === `INI 2W6`) &&
      r.beEff <= 2,
    d = Y(6, n),
    f = u ? Y(6, n) : 0;
  i.z(u ? `2W6 (Klingentänzer)` : `1W6`, u ? `${d} + ${f}` : d);
  let p = o + d + f;
  return (
    i.z(`= Initiative`, p),
    {
      titel: `Initiative`,
      ok: !0,
      treffer: !1,
      wuerfel: u
        ? [
            {
              w: d,
              s: 6,
            },
            {
              w: f,
              s: 6,
            },
          ]
        : [
            {
              w: d,
              s: 6,
            },
          ],
      schritte: i.schritte,
      text: `Initiative: ${o} + ${u ? `2W6 (${d}+${f})` : `1W6 (${d})`} = ${p}${p < 0 ? ` – INI unter 0: Angriffsaktion entfällt` : ``}${reitText}`,
      aenderung: (e) => {
        (reitSetzen(e), (e.kampf.kr.ini = p),
          l.ueberr &&
            ((e.kampf.kr.ueberr = ``),
            (e.kampf.kr.ueberrN = 0),
            (e.kampf.kr.ueberrPA = 0)));
      },
    }
  );
}

function Ti(e, t = Math.random) {
  let n = e.wunden.reduce((e, t) => e + t, 0);
  if (!regelAn(e, `Selbstbeh`))
    throw new q(`Optionalregel Selbstbeherrschung ist ausgeschaltet.`);
  if (n === 0) throw new q(`Keine Wunden vorhanden.`);
  let r = Zr(e, berechneWerte(e), 4 * n, t);
  return {
    ...r,
    titel: `Wunden ignorieren`,
    text: `Wunden ignorieren (4 × ${n === 1 ? `1 Wunde` : `${n} Wunden`}): ${r.text}${r.ok ? ` – bis zum Kampfende ohne Wundabzüge` : ``}`,
    aenderung: (e) => {
      r.ok && (e.kampf.wundIgn = [...e.wunden]);
    },
  };
}

function Ei(e, t, n = Math.random) {
  if (!regelAn(e, `Taktik`))
    throw new q(`Optionalregel Aktion Taktik ist ausgeschaltet.`);
  let r = e.talente.Kriegskunst;
  if (!r) throw new q(`Talent Kriegskunst ist nicht eingetragen.`);
  let i = t.aufheben ? 2 * Math.max(0, t.ueberzahl) : 0,
    a = talentProbe(
      e,
      berechneWerte(e),
      `Kriegskunst`,
      {
        mod: i,
        spez: /taktik/i.test(r.spez ?? ``),
      },
      n,
    ),
    o;
  return (
    (o = a.ok
      ? t.aufheben
        ? `gelungen – der Überzahl-Modifikator der Gegner entfällt, der Anführer bestimmt die Kampfpaarungen`
        : `gelungen – ${((n) => (n === 1 ? `1 Punkt` : `${n} Punkte`))(Math.min(6, a.punkte ?? 0))} möglichst gleichmäßig auf die INI von Mitkämpfern mit Kriegskunst-TaW über 0 verteilen (nicht auf sich selbst; darf INI-Basis +6 übersteigen)`
      : `misslungen – jeder positionierte Mitkämpfer verliert 1 INI`),
    {
      ...a,
      titel: `Aktion Taktik`,
      text: `Taktik${t.aufheben ? ` (Überzahl aufheben, +${i})` : ``}: ${o}${e.kampf.kr.taktik ? ` – Hinweis: in diesem Kampf wurde Taktik bereits eingesetzt (einmal pro Kampf)` : ``}. ${a.text}`,
      aenderung: (e) => {
        ((e.kampf.kr.taktik = !0), aktionNehmen(e, `x`));
      },
    }
  );
}

function Ni(e, t, n = Math.random) {
  let r = berechneWerte(e),
    i = new RechenSchritte(),
    a = kampftalentWerte(e, r).get(t.tal);
  if (!a) throw new q(`Kampftalent ${t.tal} ist nicht aktiviert.`);
  let o = t.art === `AT` ? a.at : (a.pa ?? 0);
  i.z(`${t.tal}-${t.art}`, o);
  let s = 0,
    c = ``,
    l = Ai.find((e) => e.name === t.man && e.tal === t.tal && e.art === t.art);
  if (l) {
    let n = Mi(e, l.name);
    if (!n)
      throw new q(
        `${l.name} ist nicht verfügbar: weder als Sonderfertigkeit angekreuzt noch Teil eines angekreuzten waffenlosen Kampfstils (WdS S. 89).`,
      );
    ((s = l.erschw),
      s && i.z(`${l.name}: Grunderschwernis`, mitVorzeichen(-s)),
      (l.ansage !== `-` || l.name === `Klammer`) &&
        t.ansage &&
        i.z(`Ansage`, mitVorzeichen(-t.ansage)),
      (c = ` – ${l.name} (${n}${l.tp === `0` ? `` : `, TP(A) ` + l.tp}): ${l.text}`));
  }
  let u = l && (l.ansage !== `-` || l.name === `Klammer`) ? t.ansage : 0;
  if (t.bewaffnet) {
    if (
      (i.z(`gegen Bewaffneten: WM`, t.art === `AT` ? `−1` : `−2`),
      (s += t.art === `AT` ? 1 : 2),
      t.art === `AT` && e.kampf.ks.dk.startsWith(`N`))
    ) {
      let t = P(e, `Mercenario`) ? 3 : 6;
      (i.z(`Angriff in DK Nahkampf`, mitVorzeichen(-t)), (s += t));
    }
    t.art === `PA` &&
      (c += ` – Parade gegen Waffe: auch gelungen trifft halber Waffenschaden (außer DK Handgemenge oder Eisenarm)`);
  }
  // 1.127: Blutgeist verstärkt Raufen bzw. Ringen (WdZ S. 172)
  let bg = e.magie?.blutgeist, bgn = bg && bg.kampfTal === t.tal ? (t.art === `AT` ? bg.at : bg.pa) || 0 : 0;
  bgn && (i.z(`Blutgeist ${bg.tier}`, mitVorzeichen(bgn)), (s -= bgn));
  let am = e.kampf.ansageMalus || 0;
  am && (i.z(`misslungene Ansage davor (WdS S. 59)`, mitVorzeichen(-am)), (s += am));
  let mpb = t.art === `AT` || !e.kampf.mpNurAT ? e.kampf.mpBonus || 0 : 0;
  mpb && (i.z(`Meisterparade-Bonus aus letzter Parade`, mitVorzeichen(mpb)), (s -= mpb));
  if (e.kampf.kr.schritt > 0 && imKampf(e) && !reitet(e)) (sprintSperre(e), i.z(`Bewegen in dieser Kampfrunde (WdS S. 54)`, `−4`), (s += 4));
  else if (nachHandlung(e)) (i.z(`zweite Aktion nach einer längeren Handlung (WdS S. 54)`, `−4`), (s += 4));
  t.mod && i.z(`Erschwernis (eingegeben)`, mitVorzeichen(-t.mod));
  let d = ai(e, t.art, i),
    f = 0;
  for (let n of fa(e, t.art, t.tal))
    if (n.abfrage !== `fragen`) {
      let e = Number(n.wert) || 0;
      e && ((f += e), i.z(`SF ` + n.name, mitVorzeichen(-e)));
    }
  let p = li(e, o - s - u - t.mod - d + f - sfBoni(e, r, `AT`, i), i, n, !1),
    m = ``,
    // Klammer, Schwitzkasten, Sprung, Sprungtritt und Wurf kosten Ausdauer, dazu je 3 BE (WdS S. 83)
    wAup = regelAn(e, `AuKampf`) ? (/^(Klammer|Schwitzkasten|Sprung|Sprungtritt|Wurf)$/.test(l?.name ?? ``) ? 1 : 0) + Math.floor(r.beEff / 3) : 0;
  wAup && (c += ` – AuP −${wAup}`);
  return (
    p.typ === 2 && t.art === `AT`
      ? (m = ` – KRITISCHER TREFFER: Gegner wehrt nur mit halbem PA-/Ausweichen-Wert ab; TP werden verdoppelt.`)
      : p.typ === 2
        ? (m = ` – GLÜCKLICHE PARADE: zählt als freie Aktion.`)
        : p.typ === 1 && t.art === `AT`
          ? (m = ` – Glückliche Attacke: auf jeden Fall ein Treffer.`)
          : p.typ === -1 && (m = ` – ` + ui(`NK`, i, n, e, !0)),
    {
      titel: `${t.tal}-${t.art}${l ? ` (${l.name})` : ``}`,
      ok: p.ok,
      treffer: p.ok && t.art === `AT` && (l?.tp !== `0` || l?.name === `Versteckte Klinge`),
      kritisch: p.typ === 2 && t.art === `AT`,
      halb: p.typ >= 1 && t.art === `AT`,
      text: `${t.tal}-${t.art}: ${p.text}${m}${c}`,
      wuerfel: p.wu.map((e) => ({
        w: e,
      })),
      schritte: i.schritte,
      aenderung: (e) => {
        p.typ === 2 && t.art === `PA` || aktionNehmen(e, t.art === `PA` ? `pa` : `at`);
        t.art === `AT` && rauschAusdauer(e);
        wAup && (J(e, `aup`, -wAup), (e.kampf.kr.aup += wAup));
        mpb && ((e.kampf.mpBonus = 0), (e.kampf.mpNurAT = !1));
        e.kampf.ansageMalus = p.ok ? 0 : u ? ansageMalus(e, { name: l.name, erschw: u + l.erschw }) : 0;
        bgn && e.magie.blutgeist?.einmal && Object.assign(e.magie.blutgeist, { at: 0, pa: 0, einmal: !1 });
      },
    }
  );
}

function zi(e, t, n = Math.random) {
  let r = berechneWerte(e),
    i = kampftalentWerte(e, r).get(`Lanzenreiten`);
  if (!i) throw new q(`Kampftalent Lanzenreiten ist nicht aktiviert.`);
  if (t.ansage > (e.kampf.talente.Lanzenreiten?.taw ?? 0)) throw new q(`Die Ansage darf nicht höher sein als der TaW Lanzenreiten (${e.kampf.talente.Lanzenreiten?.taw ?? 0}).`);
  let a = new RechenSchritte(),
    o = i.at;
  (a.z(`AT Lanzenreiten`, o - (i.tawE ?? 0)),
    tawZeilen(e, `Lanzenreiten`, a),
    P(e, `Turnierreiterei`) && (a.z(`Turnierreiterei`, `+5`), (o += 5)));
  let s = Ri[t.ziel][1] + t.bewegung;
  (a.z(`Ziel und Bewegung`, mitVorzeichen(-s)),
    t.ansage && a.z(`Ansage`, mitVorzeichen(-t.ansage)));
  let c = li(e, o - s - t.ansage - sfBoni(e, r, `AT`, a), a, n, !1),
    erg = null,
    l;
  if (c.ok) {
    let e = Li(t.typ, t.anlauf, n);
    c.typ === 2 && ((e.tp *= 2), a.z(`Kritischer Treffer`, `TP ×2`));
    // Ansage zählt als Wuchtschlag
    e.tp += t.ansage;
    erg = e;
    (a.z(
      `Schaden nach Anlauf (${t.anlauf} Schritt)`,
      `${e.tp} ${e.a ? `TP(A)` : `TP`}`,
    ),
      (l = `Lanzenangriff: ${c.text} – ${e.tp} ${e.a ? `TP(A)` : `TP`}${t.ansage > 0 ? ` (mit Ansage ${t.ansage})` : ``}; der Getroffene legt eine Reiten-Probe um die TP ab (bzw. zählt als Niederwerfen); Lanze ggf. Bruchtest`));
  } else
    l = `Lanzenangriff: ${c.text} – ${c.typ === -1 ? `PATZER: Sturz vom Pferd` : `misslungen: unmodifizierte Reiten-Probe, sonst Sturz`}`;
  return {
    titel: `Lanzenangriff`,
    punkte: erg?.tp,
    tpA: !!erg?.a,
    kritisch: c.typ === 2,
    halb: c.typ >= 1,
    ok: c.ok,
    treffer: !1,
    text: l,
    wuerfel: c.wu.map((e) => ({
      w: e,
    })),
    schritte: a.schritte,
    aenderung: () => {},
  };
}

function ta(e, t, n, r, i = Math.random) {
  let a = e.liturgiekenntnis,
    o = liturgieDaten.get(n),
    s = Number(o?.grad) || 0,
    c = ea(e, n),
    l = Math.max(0, Math.min(4, r.aufstufen ?? 0)),
    u = Math.min(8, (c ? 0 : s) + l),
    d = a.taw ?? 0;
  // 1.133: Was schon gelernt ist (etwa aus der Profession), wirkt auch mit zu niedriger LkW; nur Aufstufen verlangt sie (WdG S. 242, 248)
  if (l > 0 && u * 3 > d)
    throw Error(
      `Aufstufen auf Grad ${Bi[u]} erfordert eine Liturgiekenntnis von mindestens ${u * 3} (vorhanden: ${d}).`,
    );
  let f = new RechenSchritte(),
    // 1.133: primäre Segnung, um eine Stufe erhöht: Zuschlag ±0 (WdG S. 243)
    p = Vi(u) + 2 * (c ? Math.max(0, l - 1) : l);
  (f.z(`Liturgiekenntnis (LkW)`, d),
    c
      ? f.z(l ? `Primäre Segnung, aufgestuft auf ${Bi[u]}` : `Primäre Segnung: wie Grad 0`, mitVorzeichen(p))
      : f.z(
          `Grad ${Bi[s]}${l ? ` (aufgestuft auf ${Bi[u]}, je Stufe +2)` : ``}`,
          mitVorzeichen(p),
        ));
  let m = r.ort ?? 0,
    h = r.zeit ?? 0;
  (m && f.z(`Ort`, mitVorzeichen(m)), h && f.z(`Zeit`, mitVorzeichen(h)));
  let g = 0,
    _ = 0,
    v = 0;
  if (regelAn(e, `Mitbeter`)) {
    let e = r.mitbeter ?? 0;
    ((g = e >= 60 ? -5 : e >= 13 ? -3 : e >= 7 ? -2 : e >= 1 ? -1 : 0),
      g && f.z(`Mitbeter (${e})`, mitVorzeichen(g)),
      (_ = Math.max(0, Math.min(10, r.akoluthen ?? 0))),
      _ && f.z(`Akoluthen`, mitVorzeichen(-_)),
      (v = Math.max(0, r.bonusLkP ?? 0)));
  }
  let y = Math.max(1, r.versuch ?? 1);
  y > 1 && f.z(`Wiederholung (${y}. Versuch)`, mitVorzeichen(3 * (y - 1)));
  let b = Yi(e);
  (b && f.z(`Entrückung`, mitVorzeichen(-b)),
    f.z(`Motivation/Umstände (eingegeben)`, mitVorzeichen(r.mod)));
  let x = 0;
  for (let t of fa(e, `Liturgieprobe`, n)) {
    let e = r.sf?.[t.name];
    if (t.abfrage === `fragen` && (e === void 0 || e === !1)) continue;
    let n =
      String(t.wert).trim() === `?` ? Number(e) || 0 : Number(t.wert) || 0;
    n && ((x += n), f.z(postenName(t), mitVorzeichen(-n)));
  }
  let S =
      p + m + h + g - _ + 3 * (y - 1) - b + r.mod - x + sfBoni(e, t, `TAL`, f),
    C = probe3W20(
      a.probe,
      a.probe.map((e) => t.probe[e]),
      d,
      S,
      f,
      i, !0),
    ee = C.tap;
  C.ok && v && ((ee += v), f.z(`Bonus-LkP* mitwirkender Geweihter`, `+` + v));
  let te = Hi(u);
  // 1.97: Wirkung nach gelungener Liturgie (LkP* einsetzen, Schaden/Heilung würfeln)
  let wk = C.ok && o?.wirkung ? wirkungAuswerten(o.wirkung, { k: `LkP*`, p: ee, w: d, name: n }, i) : null;
  wk && ((wk.name = n), (wk.wd = o.wd), wirkungSchritte(wk, f));
  return {
    wirkung: wk,
    titel: `Liturgie ${n}`,
    ok: C.ok,
    text: `${n}: ${C.ok ? C.text.replace(`Punkte übrig`, `LkP*`) : C.text}${C.ok && v ? ` (mit Bonus ${ee} LkP*)` : ``}${wk ? wirkungKurz(wk) : ``}`,
    wuerfel: C.wu.map((e, t) => ({
      w: e,
      eig: a.probe[t],
    })),
    schritte: f.schritte,
    punkte: ee,
    einsen: C.einsen,
    zwanziger: C.zwanziger,
    kap: C.ok ? te : Wi(te),
    perm: C.ok ? Ui(u) : 0,
    grad: u,
    primaer: c,
  };
}

function ra(e, t, n, r, i = Math.random) {
  let a = structuredClone(e),
    o = berechneWerte(a);
  if (($i(a, o), o.kap < 5))
    throw Error(`Ein Mirakel kostet 5 KaP (vorhanden: ${o.kap}).`);
  let s = a.liturgiekenntnis,
    c = s.taw ?? 0,
    l = EIGENSCHAFTEN.includes(t),
    u = new RechenSchritte(),
    d = [0, 0, 6, 18][n],
    f = Math.sign(r) * Math.floor(Math.abs(r) / 2 + 0.5),
    p = Yi(a);
  (u.z(`Liturgiekenntnis (LkW)`, c),
    u.z([``, `Mirakel+`, `neutral`, `Mirakel−`][n], mitVorzeichen(d)),
    r && u.z(`Umstände ${mitVorzeichen(r)}, halb`, mitVorzeichen(f)),
    p && u.z(`Entrückung`, mitVorzeichen(-p)));
  let m = probe3W20(
      s.probe,
      s.probe.map((e) => o.probe[e]),
      c,
      d + f - p + sfBoni(a, o, `TAL`, u),
      u,
      i, !0),
    h,
    g = 0;
  return (
    m.ok
      ? ((g = runden(m.tap / 2) + (l ? 2 : 5)),
        u.z(`Wirkung: LkP*/2 + ${l ? 2 : 5}`, `+` + g),
        J(a, `kap`, -5, !0),
        Xi(a, 5),
        (h = `Mirakel ${t}: gelungen (LkP* ${m.tap}) → ${t} +${g} für eine Handlung`))
      : (J(a, `kap`, -1, !0),
        Xi(a, 1),
        (h = `Mirakel ${t}: ${m.text} → 1 KaP verloren`)),
    {
      erg: {
        titel: `Mirakel: ${t}`,
        ok: m.ok,
        text: h,
        wuerfel: m.wu.map((e, t) => ({
          w: e,
          eig: s.probe[t],
        })),
        schritte: u.schritte,
        punkte: m.tap,
      },
      h: a,
      bonus: g,
    }
  );
}

function oa(e, t, n, r = Math.random) {
  let i = structuredClone(e),
    a = berechneWerte(i);
  if (($i(i, a), t in i.liturgien)) throw Error(`${t} ist bereits gelernt.`);
  let o = i.liturgiekenntnis,
    s = o.taw ?? 0,
    c = aa(i, t),
    l = !ia(i, t);
  if (c * 3 > s)
    throw Error(
      `Grad ${Bi[c]} erfordert eine Liturgiekenntnis von mindestens ${c * 3} (vorhanden: ${s}).`,
    );
  if (i.ap.gesamt - i.ap.ausgegeben < n.ap)
    throw Error(
      `Nicht genug AP (${n.ap} nötig, frei ${i.ap.gesamt - i.ap.ausgegeben}).`,
    );
  let u = new RechenSchritte();
  (u.z(`Unterricht`, `${2 * Math.max(1, c)} Tage`),
    u.z(`Liturgiekenntnis (LkW)`, s),
    u.z(`Grad ${Bi[c]}${l ? ` (fremde Kirche +1)` : ``}`, mitVorzeichen(Vi(c))),
    n.ort && u.z(`Ort`, mitVorzeichen(n.ort)),
    n.zeit && u.z(`Zeit`, mitVorzeichen(n.zeit)),
    u.z(`Motivation/Umstände (eingegeben)`, mitVorzeichen(n.mod)));
  let d = Yi(i);
  d && u.z(`Entrückung`, mitVorzeichen(-d));
  let f = probe3W20(
      o.probe,
      o.probe.map((e) => a.probe[e]),
      s,
      Vi(c) + n.ort + n.zeit + n.mod - d + sfBoni(i, a, `TAL`, u),
      u,
      r, !0),
    p = Hi(c),
    m = Math.min(a.kap, f.ok ? p : Wi(p));
  m > 0 && (J(i, `kap`, -m, !0), Xi(i, m));
  let h;
  return (
    f.ok
      ? ((i.liturgien[t] = !0),
        (i.ap.ausgegeben += n.ap),
        Qi(i, Ui(c)),
        (h = `${t} erlernt (${f.text.replace(`Punkte übrig`, `LkP*`)}), ${n.ap} AP, ${m} KaP`))
      : (h = `${t}: Erlernen misslungen (${f.text}), ${m} KaP verloren; Wiederholung nach weiterer Lernperiode +3`),
    {
      erg: {
        titel: `Liturgie erlernen: ${t}`,
        ok: f.ok,
        text: h,
        wuerfel: f.wu.map((e, t) => ({
          w: e,
          eig: o.probe[t],
        })),
        schritte: u.schritte,
        punkte: f.tap,
      },
      h: i,
    }
  );
}

function sa(e, t, n = Math.random) {
  let r = structuredClone(e),
    i = berechneWerte(r);
  $i(r, i);
  let a = r.liturgiekenntnis.taw ?? 0,
    o = r.talente[`Götter/Kulte`]?.taw ?? 0;
  if (a < 7 || o < 7)
    throw Error(
      `Karmalqueste: Voraussetzung Götter/Kulte 7 und Liturgiekenntnis 7 (vorhanden: ${o} / ${a}).`,
    );
  let s = qi(r);
  if (!s) throw Error(`Bitte zuerst die Gottheit wählen.`);
  let c = s.alveranisch ? 300 : 250;
  if (r.ap.gesamt - r.ap.ausgegeben < c)
    throw Error(`Nicht genug AP (${c} nötig).`);
  let l = r.liturgiekenntnis,
    u = new RechenSchritte(),
    d = r.karma.pkapSeit;
  (u.z(`Liturgiekenntnis (LkW)`, a),
    t.ort && u.z(`Ort`, mitVorzeichen(t.ort)),
    t.zeit && u.z(`Zeit`, mitVorzeichen(t.zeit)),
    d && u.z(`pKaP seit der letzten Queste (Experte)`, mitVorzeichen(-d)),
    u.z(`Motivation/Umstände (eingegeben)`, mitVorzeichen(t.mod)),
    (r.ap.ausgegeben += c));
  let f = probe3W20(
    l.probe,
    l.probe.map((e) => i.probe[e]),
    a,
    t.ort + t.zeit - d + t.mod + sfBoni(r, i, `TAL`, u),
    u,
    n, !0);
  t.jahr > 0 && (r.karma.questeJahr = t.jahr);
  let p = 0,
    m;
  if (f.ok) {
    ((p =
      runden(i.eig.IN / (s.alveranisch ? 4 : 5) + f.tap / 10)),
      u.z(`Zugewinn: IN/${s.alveranisch ? 4 : 5} + LkP*/10`, `+` + p));
    let e = r.energie.kap;
    ((r.karma.queste += p),
      (r.karma.pkapSeit = 0),
      e !== null && (r.energie.kap = e + p),
      Xi(r, 10 * p),
      (m = `Karmalqueste gelungen (LkP* ${f.tap}): KaP-Grundwert +${p}${regelAn(r, `Entrueck`) ? `, Entrückung +${10 * p}` : ``}`));
  } else m = `Karmalqueste misslungen: ${f.text} – kein Zugewinn`;
  f.einsen >= 2 &&
    (m += ` – ${f.einsen === 3 ? `Dreifach` : `Doppel`}-1: Der Meister kann eine inspirierte Liturgie gewähren (ohne AP, WdG S. 247).`);
  return {
    erg: {
      titel: `Karmalqueste (Mirakelprobe)`,
      ok: f.ok,
      text: m,
      wuerfel: f.wu.map((e, t) => ({
        w: e,
        eig: l.probe[t],
      })),
      schritte: u.schritte,
      punkte: f.tap,
    },
    h: r,
    gewinn: p,
  };
}

function probe3W20(e, t, n, r, i, a, mir = !1) {
  let o = [Y(20, a), Y(20, a), Y(20, a)],
    s = o.filter((e) => e === 1).length,
    c = o.filter((e) => e === 20).length,
    l = n - r,
    u,
    d = 0,
    f = 0;
  if (
    (i.z(`= Ausgleichspunkte (Wert ${n} − Erschwernis ${r})`, l),
    eigModSchritte(e, t, n, i),
    l >= 0)
  ) {
    f = l;
    for (let n = 0; n < 3; n++) {
      let r = Math.max(0, o[n] - t[n]);
      ((f -= r),
        i.z(
          `Würfel ${n + 1}: ${e[n]} ${t[n]}, gewürfelt ${o[n]} (${r ? mitVorzeichen(-r) : `0`})`,
          o[n],
          e[n],
        ));
    }
    (i.z(`= Restpunkte`, f),
      (u = f >= 0),
      u &&
        ((d = f),
        d > n && ((d = n), i.z(`TaP*/ZfP* höchstens Wert`, n)),
        d < 1 && ((d = 1), c < 2 && i.z(`Gelungen mit 0 Punkten zählt als 1`, 1))));
  } else {
    ((u = !0),
      i.z(
        `Erschwernis über Wert: jede Eigenschaft um ${-l} gesenkt`,
        mitVorzeichen(l),
      ));
    for (let n = 0; n < 3; n++) {
      let r = t[n] + l;
      (i.z(
        `Würfel ${n + 1}: ${e[n]} ${t[n]}${mitVorzeichen(l)} = ${r}, gewürfelt ${o[n]} ${o[n] > r ? `(zu hoch)` : `(ok)`}`,
        o[n],
        e[n],
      ),
        o[n] > r && (u = !1));
    }
    u && ((d = 1), c < 2 && i.z(`Gelungen mit 0 Punkten zählt als 1`, 1));
  }
  let p = ``;
  mir && (s >= 2 || c >= 2)
    ? (i.z(`Mirakelprobe: ${s >= 2 ? (s === 3 ? `Dreifach-1` : `Doppel-1`) : c === 3 ? `Dreifach-20` : `Doppel-20`} ohne automatischen Erfolg/Patzer (WdG S. 242)`, `–`),
      (p = s >= 2 ? (s === 3 ? `DREIFACH-1 ` : `DOPPEL-1 `) : ``))
    : s >= 2
    ? ((u = !0),
      // 1.81: Doppel-/Dreifach-1 = meisterhaft: volle TaP*/ZfP* in Höhe des Werts (Hausentscheid der Runde)
      (d = Math.max(n, 1)),
      (p = s === 3 ? `DREIFACH-1! ` : `DOPPEL-1! `),
      i.z(p + `automatisch gelungen, TaP*/ZfP* = voller Wert`, d))
    : c >= 2 &&
      ((u = !1),
      (d = 0),
      (p = c === 3 ? `DREIFACH-20 – PATZER! ` : `DOPPEL-20 – PATZER! `),
      i.z(p + `automatisch misslungen`));
  let m;
  return (
    (m = u
      ? `${p}GELUNGEN, Punkte übrig: ${d}`
      : p
        ? p + `MISSLUNGEN`
        : l >= 0
          ? `MISSLUNGEN (${-f} Punkte zu wenig)`
          : `MISSLUNGEN`),
    {
      ok: u,
      tap: u ? d : 0,
      // 1.127: um wie viele Punkte die Probe verfehlt wurde
      fehl: u ? 0 : l >= 0 ? Math.max(0, -f) : o.reduce((s, w, k) => s + Math.max(0, w - (t[k] + l)), 0),
      wu: o,
      einsen: s,
      zwanziger: c,
      text: m,
    }
  );
}

function talentProbe(e, t, n, r, i = Math.random) {
  let a = talentDaten.get(n),
    o = e.talente[n],
    s = new RechenSchritte(),
    c = o.taw,
    // 1.139: Meisterhandwerk (WdH S. 255)
    mhF = r.sf?.[MEISTERHAND] > 0 ? fa(e, `Talentprobe`, n, a.gruppe).find((x) => x.name === MEISTERHAND) : null,
    mh = mhF ? Math.min(mhF.max, Number(r.sf[MEISTERHAND])) : 0,
    // 1.133: ohneBE – die Behinderung steckt schon in den Zuschlägen (Reiten im Kampf)
    l = r.ohneBE ? 0 : effektiveBE(a.be, t.beEff);
  (s.z(`Talentwert (TaW)`, c),
    r.spez &&
      o.spez &&
      ((c += 2), s.z(`Talentspezialisierung ${o.spez} (TaW)`, `+2`)),
    mh && ((c += Math.min(2 * mh, o.taw)), s.z(`Vorteil Meisterhandwerk (${mh} AsP): TaW`, `+${Math.min(2 * mh, o.taw)}`)),
    // 1.131: Effekte, die den Talentwert heben (z. B. Lied der Lieder)
    effektZeilen(e, `taw:${n}`).forEach(([k, w]) => ((c += w), s.z(`Effekt ${k} (TaW)`, mitVorzeichen(w)))),
    s.z(`Erschwernis (eingegeben)`, mitVorzeichen(r.mod)),
    s.z(`eBE (effektive Behinderung)`, mitVorzeichen(l)));
  let toll = vnWirkungS(e, `Tollpatsch`),
    u = pa(fa(e, `Talentprobe`, n, a.gruppe), r.sf ?? {}, s),
    d = Zi(e, n);
  d &&
    s.z(
      `Entrückung (${d < 0 ? `Mirakel+` : d > Yi(e) ? `Mirakel−` : `neutral`})`,
      mitVorzeichen(d),
    );
  let f = r.mod + l - u + sfBoni(e, t, `TAL`, s) + d,
    p = a.probe,
    // 1.136: verletzte Arme; Schwanzlose mit GE −1 bei Körpertalenten
    pw = armWerte(e, p, p.map((e) => t.probe[e]), r.sf, s),
    m = probe3W20(
      p,
      vnWirkungS(e, `Schwanzlos`) && a.gruppe === `Körper` && p.includes(`GE`) ? (s.z(`Nachteil Schwanzlos: GE`, `−1`), pw.map((w, i) => (p[i] === `GE` ? w - 1 : w))) : pw,
      c,
      f,
      s,
      i,
    );
  // 1.135: Tollpatsch – Patzer schon bei zwei Würfen ab 19 (WdH S. 271)
  toll && m.einsen < 2 && m.zwanziger < 2 && m.wu.filter((e) => e >= 19).length >= 2 && ((m.ok = !1), (m.tap = 0), (m.zwanziger = 2), (m.text = `PATZER! MISSLUNGEN (Tollpatsch: zwei Würfe ab 19)`), s.z(`Tollpatsch: zwei Würfe ab 19`, `Patzer`));
  return {
    titel: `Talentprobe ${n} (${p.join(`/`)})`,
    ok: m.ok,
    text: `${n}: ${m.text.replace(`Punkte übrig`, `TaP*`)}`,
    wuerfel: m.wu.map((e, t) => ({
      w: e,
      eig: p[t],
    })),
    schritte: s.schritte,
    punkte: m.tap,
    fehl: m.fehl,
    einsen: m.einsen,
    zwanziger: m.zwanziger,
  };
}

// 1.110: Stabzauber Kraftfokus – jeder Zauber kostet 1 AsP weniger, mindestens 1 (WdZ S. 110)
function kraftfokus(h, k) {
  if (!k || typeof k.asp !== `number` || !(h.magie?.rituale ?? []).some((r) => /^Kraftfokus/i.test(r.name ?? ``))) return k;
  let neu = Math.max(1, k.asp - 1);
  return neu === k.asp ? k : { ...k, asp: neu, zeilen: [...k.zeilen, `Kraftfokus −1 AsP → ${neu} AsP (WdZ S. 110)`] };
}
// 1.106: Variante bzw. Reversalis eines Zaubers (LC); Reversalis muss in der Zauberwerkstatt erlernt sein (WdZ S. 43)
function zauberVariante(n, wahl) {
  let d = ZAUBER_VARIANTEN[n];
  if (!d || wahl == null || wahl === ``) return null;
  if (wahl === `rev`) return d.rev ? { rev: true, name: `Reversalis` } : null;
  let v = d.v?.[Number(wahl)];
  return v ? { name: v[0], zuschlag: v[1] ?? 0, abZfW: v[2] ?? 0 } : null;
}
function va(e, t, n, r, i = Math.random) {
  let a = zauberDaten.get(n),
    o = e.zauber[n],
    s = new RechenSchritte(),
    c = o.zfw,
    l = r.mod;
  if (
    (s.z(`Zauberfertigkeitswert (ZfW)`, c),
    r.spez &&
      o.spez &&
      ((c += 2), s.z(`Zauberspezialisierung ${o.spez} (ZfW)`, `+2`)),
    // 1.137: Druidenrache verdreifacht alle ZfW (WdZ S. 106)
    e.magie?.rache && ((c *= 3), s.z(`Druidenrache: ZfW verdreifacht`, c)),
    e.vn?.[`Feste Gewohnheit`] && s.z(`Feste Gewohnheit${e.vn[`Feste Gewohnheit`].ziel ? `: ${e.vn[`Feste Gewohnheit`].ziel}` : ``} – ohne sie misslingt der Zauber (WdH S. 263)`, `±0`),
    r.mod && s.z(`Erschwernis (eingegeben)`, mitVorzeichen(r.mod)),
    /\+MR/i.test(a.notiz) &&
      r.mr &&
      // 1.119: Vorteil Unbeschwertes Zaubern – MR bis 7 zählt in schelmischer Repräsentation nicht (WdH S. 257)
      // 1.135: Schelme ohnehin bis MR 3, mit SF Lockeres Zaubern bis 12; bei mehreren Gegnern zählt nur deren Zahl (WdZ S. 329)
      (zauberRep(e, n).rep === `Sch` && (r.mr <= (P(e, `Lockeres Zaubern`) ? 12 : e.vn?.[`Unbeschwertes Zaubern`] ? 7 : 3) || r.spontan?.schritte?.some((x) => /^Mehrere Gegner/.test(x[0])))
        ? s.z(`MR des Ziels ${r.mr} – zählt in schelmischer Repräsentation nicht${e.vn?.[`Unbeschwertes Zaubern`] ? ` (Unbeschwertes Zaubern)` : ``}`, `±0`)
        : (s.z(`MR des Ziels`, mitVorzeichen(r.mr)), (l += r.mr))),
    regelAn(e, `ZauberOpt`) &&
      (r.folgeversuche &&
        (s.z(
          `Folgeversuch Nr. ${r.folgeversuche} (je +${folgeZuschlag(e, n)})`,
          mitVorzeichen(folgeZuschlag(e, n) * r.folgeversuche),
        ),
        (l += folgeZuschlag(e, n) * r.folgeversuche)),
      r.gesten &&
        t.beEff > 2 &&
        (s.z(`Behinderung (BE−2)`, mitVorzeichen(t.beEff - 2)),
        (l += t.beEff - 2)),
      r.gewandung && (s.z(`Passende Gewandung`, `−2`), (l -= 2))),
    r.spontan)
  ) {
    if (fremdRep(e, o) > 0 && !P(e, `Matrixverständnis`))
      throw Error(
        `Spontane Modifikationen sind bei Zaubern in fremder Repräsentation (${o.rep}) nur mit der SF Matrixverständnis möglich (WdZ S. 18).`,
      );
    for (let [e, t] of r.spontan.schritte) s.z(e, t);
    l += r.spontan.erschw;
  }
  for (let [t, w] of repProbe(e, n, r.rep)) (s.z(t, mitVorzeichen(w)), (l += w));
  // 1.136: ohne Artefakt bzw. Thesis nur ab ZfW 7 und ohne Spontane Modifikationen
  for (let k of [`Artefaktgebunden`, `Thesisgebunden`]) if (e.vn?.[k] && r.sf?.[`VN ${k}`]) {
    if (c < 7) throw Error(`${k}: Unter ZfW 7 misslingt der Zauber ohne ${k === `Artefaktgebunden` ? `das Artefakt` : `die Thesis`} automatisch (WdH S. 260, 271).`);
    if (r.spontan) throw Error(`${k}: Ohne ${k === `Artefaktgebunden` ? `das Artefakt` : `die Thesis`} sind keine weiteren Spontanen Modifikationen möglich (WdH S. 260, 271).`);
  }
  let vari = zauberVariante(n, r.variante);
  // Transversalis: der Zuschlag gilt je mitgenommener Person (LC S. 262)
  vari && r.varMal > 1 && (vari = { ...vari, name: `${vari.name} × ${r.varMal}`, zuschlag: vari.zuschlag * r.varMal });
  // Scharlatane: Zuschlag einer Illusionsvariante halbiert (WdZ S. 305)
  vari && vari.zuschlag > 0 && spontanRep(e, n).halbEinzeln && (vari = { ...vari, zuschlag: runden(vari.zuschlag / 2) });
  if (vari && !vari.rev) {
    if (vari.abZfW && c < vari.abZfW) throw Error(`Die Variante „${vari.name}“ setzt ZfW ${vari.abZfW} voraus (${n}: ZfW ${c}).`);
    s.z(`Variante ${vari.name} (${a.quelle || `LC`})`, vari.zuschlag ? mitVorzeichen(vari.zuschlag) : `±0`);
    l += vari.zuschlag;
  }
  vari?.rev && s.z(`Reversalis (erlernte Umkehrung, WdZ S. 43)`, `±0`);
  // 1.110: Stabzauber Merkmalsfokus – Zauberprobe um 1 erleichtert, wenn der Zauber das gewählte Merkmal hat (WdZ S. 110)
  for (let rt of e.magie?.rituale ?? []) {
    let m = /^Merkmalsfokus\s*\(([^)]+)\)/i.exec(rt.name ?? ``)?.[1]?.trim();
    m && [].concat(a.merkmale ?? []).join(` `).toLowerCase().includes(m.toLowerCase()) && (s.z(`Stabzauber Merkmalsfokus (${m}), WdZ S. 110`, `−1`), (l -= 1));
  }
  let u = pa(fa(e, `Zauberprobe`, n, ``, a.merkmale), r.sf ?? {}, s),
    d0 = a.probe.map((e) => (e === `*` ? r.attrEig || `KK` : e)),
    d = repEigenschaften(e, t, n, d0);
  for (let [t, w] of nachteilProbe(e, d)) (s.z(t, mitVorzeichen(w)), (l += w));
  let f = probe3W20(
      d,
      d.map((e) => t.probe[e]),
      c,
      l - u + sfBoni(e, t, `ZAU`, s),
      s,
      i,
    ),
    zPatzer = patzerAnpassen(e, f, s),
    eb = f.ok && zauberRep(e, n).rep === `Hex` ? Math.min(3, Math.max(0, r.rep?.einstimmen ?? 0)) : 0,
    p;
  d.some((x, k) => x !== d0[k]) && s.z(`Repräsentation: Probe auf ${d.join(`/`)} statt ${d0.join(`/`)}`, ``);
  // Hexen: Einstimmen gibt je Aktion 1 ZfP* (WdZ S. 308)
  eb && ((f.tap += eb), s.z(`Eingestimmt (je Aktion 1 Erschöpfung)`, `+${eb} ZfP*`));
  let bp = f.ok ? bundPunkte(f.tap, c, r.rep) : 0;
  bp && ((f.tap += bp), s.z(`UNITATIO-Bund (höchstens doppelter ZfW, LC S. 265)`, `+${bp} ZfP*`));
  // 1.156: Spruchhemmung und Rückschlag (WdH S. 268, 270)
  let hemmt = !!e.vn?.Spruchhemmung && f.einsen < 2 && f.zwanziger < 2 && new Set(f.wu).size < 3,
    rueck = !f.ok && !hemmt && !!e.vn?.[`Rückschlag`];
  hemmt && ((f.ok = !1), (f.tap = 0), s.z(`Nachteil Spruchhemmung: zwei gleiche Würfel`, `verpufft`), (f.text = `VERPUFFT durch Spruchhemmung, volle AsP`));
  p = `${n}${vari ? ` (${vari.name})` : ``}: ${f.text.replace(`Punkte übrig`, `ZfP*`)}${eb ? ` + ${eb} durch Einstimmen = ${f.tap - bp} ZfP*` : ``}${bp ? ` + ${bp} aus dem Bund = ${f.tap} ZfP*` : ``}${r.spontan?.text ?? ``}${f.ok && spontanRep(e, n).halbEinzeln ? ` – scharlatanisch: doppelte Wirkungsdauer` : ``}`;
  // 1.97: Wirkung nach gelungener Probe (ZfP* einsetzen, Schaden/Heilung würfeln)
  let wName = vari?.rev ? `${n} (Reversalis)` : vari && EFFEKT_KATALOG[`${n} | ${vari.name}`] ? `${n} | ${vari.name}` : n,
    wText = wName === n ? a.wirkung : EFFEKT_KATALOG[wName] ? `` : null;
  let wk = f.ok && (wText || EFFEKT_KATALOG[wName]) ? wirkungAuswerten(wText ?? ``, { k: `ZfP*`, p: f.tap, w: c, name: wName, anzahl: r.wuerfelAnzahl }, i) : null;
  wk && ((wk.name = wName), (wk.wd = a.wd), (wk.kosten = EFFEKT_KATALOG[wName]?.heil ? null : kraftfokus(e, kostenAuswerten(a.kosten, wk, i))), wirkungSchritte(wk, s), (p += wirkungKurz(wk)));
  rueck && !hemmt && (p += ` – RÜCKSCHLAG: Der Zauber trifft dich selbst mit ${f.zwanziger >= 2 ? `voller` : `halber`} Stärke, volle AsP (WdH S. 268)`);
  return (
    zPatzer &&
      (p += ` – ZAUBERPATZER: Folgen nach Meisterentscheid (WdZ)${rueck ? `` : `, Kosten wie bei Misslingen`}.`),
    {
      wirkung: wk,
      volleKosten: hemmt || rueck,
      titel: `Zauber ${n} (${d.join(`/`)})`,
      ok: f.ok,
      text: p,
      wuerfel: f.wu.map((e, t) => ({
        w: e,
        eig: d[t],
      })),
      schritte: s.schritte,
      punkte: f.tap,
      einsen: f.einsen,
      zwanziger: f.zwanziger,
    }
  );
}

function ya(e, t, n, r, i = Math.random) {
  let a = e.liturgiekenntnis,
    o = new RechenSchritte(),
    s = n ?? `Liturgiekenntnis`,
    c = (n && Number(liturgieDaten.get(n)?.mod)) || 0;
  (o.z(`Liturgiekenntnis (TaW)`, a.taw ?? 0),
    c && o.z(`Probe-Mod. laut Liste`, mitVorzeichen(c)),
    o.z(`Erschwernis (eingegeben)`, mitVorzeichen(r.mod)));
  let l = pa(fa(e, `Liturgieprobe`, s), r.sf ?? {}, o),
    u = probe3W20(
      a.probe,
      a.probe.map((e) => t.probe[e]),
      a.taw ?? 0,
      r.mod + c - l + sfBoni(e, t, `TAL`, o),
      o,
      i, !0);
  return {
    titel: `Liturgie ${s}`,
    ok: u.ok,
    text: `${s}: ${u.text}`,
    wuerfel: u.wu.map((e, t) => ({
      w: e,
      eig: a.probe[t],
    })),
    schritte: o.schritte,
    punkte: u.tap,
    einsen: u.einsen,
    zwanziger: u.zwanziger,
  };
}

// 1.119: Vor-/Nachteile, die Ritualproben erschweren (WdH S. 266, 269); w = Auswahl im Ritualfenster
/** 1.140: Begabung für ein Ritual, gilt auch für dessen Aktivierung (WdH S. 248) */
function ritualBegabung(h, name) {
  let n = String(name ?? ``).toLowerCase();
  return Object.entries(h.vn ?? {}).some(([k, x]) => k.startsWith(`Begabung für [Ritual]`) && String(x?.ziel ?? ``).trim() && n.startsWith(String(x.ziel).trim().toLowerCase()));
}
function ritualErschwernis(h, w = {}, name = ``) {
  let erg = [], madas = h.vn?.[`Madas Fluch`];
  ritualBegabung(h, name) && erg.push([`Vorteil Begabung für dieses Ritual (WdH S. 248)`, -3]);
  // 1.136: mit Blutmagie bezahlte Rituale (WdZ S. 34)
  w.blut && erg.push([h.magie?.otta > 0 ? `Ottagaldr (SRD S. 72)` : `Blutmagie (WdZ S. 34)`, 2]);
  // 1.127: Bindungsrituale in den Kammern zu Kuslik (Hallen arkaner Macht)
  w.kuslik && erg.push([`Halle der Metamorphosen zu Kuslik`, -3]);
  madas && w.vollmond && erg.push([`Madas Fluch (Vollmond ±3 Tage)`, Math.max(1, madas.stufe || 1)]);
  let sm = h.vn?.[`Seffer Manich`] ? SEFFER_WAHL.find((x) => x[0] === (w.seffer ?? `voll`)) : null;
  sm?.[2] && erg.push([`Seffer Manich: ${sm[1]}`, sm[2]]);
  return erg;
}
const SEFFER_WAHL = [
  [`voll`, `Seffer Manich und Neroth vorhanden`, 0],
  [`eins`, `eines von beiden fehlt`, 6],
  [`reise`, `auf Reisen: kleines Neroth und Auszüge, oder junge Sippenchronik`, 4],
  [`reise1`, `auf Reisen, eines von beiden fehlt`, 8],
  [`ohne`, `beides fehlt`, 12],
];
// 1.121: Elfenlieder – Probe auf Musizieren oder Singen statt Ritualkenntnis (WdZ S. 136–139)
function liedProbe(e, t, n, kat, mod, wahl, i) {
  let taw = (x) => e.talente?.[x]?.taw ?? null,
    da = [`Musizieren`, `Singen`].filter((x) => taw(x) !== null);
  if (kat.beide ? da.length < 2 : !da.length) throw Error(`${n.name}: Dafür ${kat.beide ? `müssen die Talente Musizieren und Singen` : `muss das Talent Musizieren oder Singen`} aktiviert sein.`);
  let erst = da.includes(wahl.lied) ? wahl.lied : [...da].sort((a, b) => taw(b) - taw(a))[0],
    wurf = (tal) => {
      let beg = ritualBegabung(e, n.name) ? 3 : 0,
        x = talentProbe(e, t, tal, { mod: mod + kat.m - beg, sf: {} }, i);
      x.schritte = x.schritte.flatMap((y) => (y.text === `Erschwernis (eingegeben)` ? [...(beg ? [{ ...y, text: `Vorteil Begabung für dieses Ritual (WdH S. 248)`, wert: `-3` }] : []), ...(kat.m ? [{ ...y, text: `${kat.n} (WdZ S. ${kat.s})`, wert: mitVorzeichen(kat.m) }] : []), ...(mod ? [{ ...y, wert: mitVorzeichen(mod) }] : [])] : [y]));
      return { ...x, titel: `${kat.n} – ${tal}`, text: `${kat.n}, ${x.text}`, einsen: 0, ritual: n };
    },
    a = wurf(erst);
  if (!kat.beide || !a.ok) return a;
  let b = wurf(da.find((x) => x !== erst));
  return { ...b, schritte: [{ text: `${erst}-Probe gelungen: TaP*`, wert: String(a.punkte) }, ...b.schritte], punkte: Math.min(a.punkte ?? 0, b.punkte ?? 0) };
}
function Fa(e, t, n, r, i = Math.random, wahl = {}) {
  let kat = n.katalog ? ritualVon(n.name) : null;
  if (kat?.passiv) throw Error(`${kat.n} wirkt dauerhaft, dafür ist keine Probe nötig.`);
  if (kat?.tal) return liedProbe(e, t, n, kat, r, wahl, i);
  // 1.135: In Metallrüstung sind keine Rituale möglich (WdZ S. 32)
  if (traegtMetall(e)) throw Error(`In Metallrüstung sind keine Rituale möglich (WdZ S. 32). Bitte zuerst ablegen.`);
  let a = Pa(e, n);
  if (!a || a.rkw === null)
    throw Error(
      `${n.name}: Bitte die Ritualkenntnis wählen und deren RkW eintragen.`,
    );
  let o = new RechenSchritte();
  (o.z(`${a.name} (RkW)`, a.rkw),
    r && o.z(`Erschwernis (eingegeben)`, mitVorzeichen(r)));
  for (let [t, v] of wahl.posten ?? []) v && (o.z(t, mitVorzeichen(v)), (r += v));
  // 1.120: Grunderschwernis aus dem Ritualkatalog, Grad-Erhöhung bei Schamanen (WdZ S. 155)
  kat && !wahl.aktivierung && kat.m && (o.z(kat.g ? `Grad ${kat.g} (WdZ S. ${kat.s})` : `${kat.n} (WdZ S. ${kat.s})`, mitVorzeichen(kat.m)), (r += kat.m));
  kat?.g && wahl.grad > 0 && (o.z(`um ${wahl.grad} Grad erhöht (je +2)`, mitVorzeichen(2 * wahl.grad)), (r += 2 * wahl.grad));
  // Hilfe der Keule: Schamanenrituale je Ritual um 1 erleichtert, höchstens 3 (WdZ S. 167)
  let hilfe = kat?.g ? Math.min(3, (e.magie?.rituale ?? []).filter((x) => /^Hilfe der Keule/i.test(x.name ?? ``)).length) : 0;
  hilfe && (o.z(`Hilfe der Keule (WdZ S. 167)`, mitVorzeichen(-hilfe)), (r -= hilfe));
  // 1.121: Vorprobe – Zaubertanz auf Tanzen (WdZ S. 141), Trommelzauber auf Musizieren (WdZ S. 173); TaP* als zusätzliche Punkte
  let vorTal = kat?.t === `Zaubertanz` ? `Tanzen` : kat?.mus ? `Musizieren` : null, bonus = 0;
  if (vorTal) {
    if ((e.talente?.[vorTal]?.taw ?? null) === null) throw Error(`${n.name}: Zuerst ist eine Probe auf ${vorTal} nötig, das Talent ist nicht aktiviert.`);
    let v = talentProbe(e, t, vorTal, { mod: (kat.mus ?? 0) + (wahl.vorMod ?? 0), sf: {} }, i);
    if (!v.ok) return { ...v, titel: `${n.name}: Vorprobe ${vorTal}`, text: `${n.name} – Vorprobe ${v.text}`, einsen: 0, ritual: n, vorprobe: !0 };
    bonus = v.punkte ?? 0;
    o.z(`Vorprobe ${vorTal}${kat.mus ? ` (${mitVorzeichen(kat.mus)})` : ``} gelungen (${v.wuerfel.map((x) => x.w).join(`, `)}): TaP* zusätzlich`, mitVorzeichen(bonus));
  }
  for (let [name, w] of [...ritualErschwernis(e, wahl, n.name), ...nachteilProbe(e, n.probe)]) (o.z(name, mitVorzeichen(w)), (r += w));
  let s = probe3W20(
      n.probe,
      n.probe.map((e) => t.probe[e]),
      a.rkw + bonus,
      r + sfBoni(e, t, `ZAU`, o),
      o,
      i,
    ),
    rPatzer = patzerAnpassen(e, s, o),
    c = `${n.name}: ${s.text.replace(`Punkte übrig`, `RkP*`)}`;
  return (
    rPatzer && (c += ` – PATZER: Folgen nach Meisterentscheid (WdZ).`),
    {
      titel: `Ritual ${n.name} (${n.probe.join(`/`)})`,
      ok: s.ok,
      text: c,
      wuerfel: s.wu.map((e, t) => ({
        w: e,
        eig: n.probe[t],
      })),
      schritte: o.schritte,
      punkte: s.tap,
      einsen: s.einsen,
      zwanziger: s.zwanziger,
      ritual: n,
    }
  );
}

function Ra(e, t, n, r = Math.random) {
  if (!t.magiebegabt) throw Error(`Nur für magiebegabte Helden.`);
  if (!P(e, `Astrale Meditation`))
    throw Error(`Die Sonderfertigkeit Astrale Meditation fehlt.`);
  if (!n.thonnys && t.asp < 1)
    throw Error(`Zum Anstoßen der Umwandlung wird 1 AsP benötigt.`);
  if (n.n <= 0) throw Error(`Bitte die Zahl der umzuwandelnden LeP angeben.`);
  let i = new RechenSchritte();
  (i.z(
    `Erleichterung (halber RkW / halber TaW Musizieren)`,
    mitVorzeichen(-n.erl),
  ),
    n.thonnys && i.z(`Thonnys`, `−3`));
  // 1.125: besondere Orte (Hallen arkaner Macht): Donnerbach −2; Kuslik −3 und 1 AsP mehr
  let ortErl = { donnerbach: 2, kuslik: 3 }[n.ort] ?? 0,
    ortAsp = n.ort === `kuslik` ? 1 : 0;
  // 1.133: SF Konzentrationsstärke erleichtert die Meditation um 2 (WdZ S. 16)
  P(e, `Konzentrationsstärke`) && i.z(`SF Konzentrationsstärke`, `−2`);
  ortErl && i.z(n.ort === `kuslik` ? `Halle der Metamorphosen zu Kuslik` : `Seminar zu Donnerbach (Nodix)`, mitVorzeichen(-ortErl));
  let a = [`IN`, `CH`, `KO`],
    o = probe3W20(
      a,
      a.map((e) => t.probe[e]),
      0,
      -n.erl - ortErl - (n.thonnys ? 3 : 0) - (P(e, `Konzentrationsstärke`) ? 2 : 0) + sfBoni(e, t, `ZAU`, i),
      i,
      r,
    ),
    s = 0;
  o.ok &&
    (n.thonnys || i.z(`Einsatz zum Anstoßen`, `−1 AsP`),
    i.z(`Umwandlung (${n.n} Spielrunden)`, `${n.n} LeP → ${n.n} AsP`),
    ortAsp && i.z(`Halle der Metamorphosen zu Kuslik`, `+1 AsP`),
    n.thonnys ||
      ((s = Y(3, r) - 1),
      i.z(`Erschöpfung der Meditation: 1W3−1 LeP`, mitVorzeichen(-s))));
  let c = t.lep - n.n - s,
    l = Math.min(t.aspMax, t.asp - +!n.thonnys + n.n + ortAsp),
    u = o.ok
      ? `Astrale Meditation gelungen: ${n.n} LeP in ${n.n + ortAsp} AsP umgewandelt (${n.n} SR)${s > 0 ? `, danach −${s} LeP` : ``}. LeP ${c}, AsP ${l}`
      : `Astrale Meditation misslungen: ${o.text}`;
  return {
    erg: {
      titel: `Astrale Meditation (IN/CH/KO)`,
      ok: o.ok,
      text: u,
      wuerfel: o.wu.map((e, t) => ({
        w: e,
        eig: a[t],
      })),
      schritte: i.schritte,
    },
    aenderung: (e) => {
      o.ok && ((e.energie.lep = c), (e.energie.asp = l >= t.aspMax ? null : l));
    },
  };
}

function Ja(e, t, n, r, i = Math.random) {
  if (traegtMetall(e)) throw Error(`In Metallrüstung sind keine Beschwörungen möglich (WdZ S. 32). Bitte zuerst ablegen.`);
  let a = new RechenSchritte();
  (a.z(`Beschwörungsschwierigkeit`, mitVorzeichen(r.bs)),
    r.wn > 0 && a.z(`Wahrer Name Qualität ${r.wn}`, mitVorzeichen(-r.wn)));
  let meister = /^Chimaeroform/i.test(n) && P(e, `Chimärenmeister`) ? `Chimärenmeister` : /^(Stein|Staub) wandle/i.test(n) && P(e, `Golembauer`) ? `Golembauer` : null;
  let o = r.ausr + r.faeh + r.zeit + r.ort + r.gesch + r.mat + r.eig + r.sonst,
    s = r.bs - r.wn + o;
  (r.typ === 2 &&
    P(e, `Elementarist`) &&
    (a.z(`SF Elementarist (EG S. 142)`, `−3`), (s -= 3)),
    // 1.136: Chimärenmeister und Golembauer (WdZ S. 195, 197)
    meister && (a.z(`SF ${meister}`, `−3`), (s -= 3)),
    // 1.125: jeder Posten einzeln benannt
    [[`Ausrüstung`, r.ausr], [`Fähigkeiten des Beschwörers`, r.faeh], [`Zeit / Sternkonstellation`, r.zeit], [r.raum || `Ort`, r.ort], [`Geschenke / Donarien`, r.gesch], [`Qualität der Materialien`, r.mat], [`Besondere Eigenschaften`, r.eig], [`Sonstiges`, r.sonst]].forEach(([k, v]) => v && a.z(k, mitVorzeichen(v))));
  let c = Aa(e);
  if (e.magie.ort.typ === `in einem Nodix` && c > 0 && r.typ !== 4) {
    let e = r.typ === 2 ? runden(c / 4) : runden(c / 2);
    e > 0 && (a.z(`Nodix (KS ${c})`, mitVorzeichen(-e)), (s -= e));
  }
  let l = va(
    e,
    t,
    n,
    {
      mod: s,
    },
    i,
  );
  return {
    ...l,
    titel: `Anrufung: ${n}`,
    schritte: [...a.schritte, ...l.schritte],
    text: `Anrufung ${l.text.replace(`${n}: `, `${n}: `)}`,
  };
}

function to(e, t, n = Math.random) {
  let r = e.magie.werkstatt;
  if (!r) throw Error(`Keine laufende Forschung.`);
  let i = {
    ...r,
  };
  if (!e.zauber[i.zauber]) throw Error(`${i.zauber} ist nicht gelernt.`);
  if (!e.talente.Magiekunde)
    throw Error(`Talent Magiekunde ist nicht eingetragen.`);
  let a = new RechenSchritte(),
    halb = runden(i.zuschlag / 2),
    o = halb - (i.kuslik && P(e, `Kraftlinienmagie I`) ? 3 : 0),
    s = 0,
    c = 0,
    l = 0,
    u = !1,
    d = [];
  a.z(`halber Zuschlag der Forschung`, mitVorzeichen(halb));
  i.kuslik && P(e, `Kraftlinienmagie I`) && a.z(`Halle der Metamorphosen zu Kuslik (Kraftlinienmagie I)`, `−3`);
  for (let r = 0; r < 2; r++) {
    let f = talentProbe(
      e,
      t,
      `Magiekunde`,
      {
        mod: o,
      },
      n,
    );
    (a.z(`Magiekunde Probe ${r + 1}`, f.ok ? `${f.punkte} TaP*` : `misslungen`),
      f.wuerfel.forEach((e) => d.push(e)),
      (f.zwanziger ?? 0) >= 2 && (u = !0),
      f.ok ? (s += f.punkte ?? 0) : l++);
    let p = va(
      e,
      t,
      i.zauber,
      {
        mod: o,
      },
      n,
    );
    (p.wuerfel.forEach((e) => d.push(e)),
      a.z(
        `${i.zauber} Probe ${r + 1}`,
        p.ok ? `${p.punkte} ZfP*` : `misslungen`,
      ),
      (p.zwanziger ?? 0) >= 2 && (u = !0),
      p.ok ? (c += p.punkte ?? 0) : l++);
  }
  i.monate++;
  let f;
  if (u || l === 4) {
    ((i.schritt = 0), (i.tap = 0), (i.zfp = 0));
    let e = i.art === `groß` ? Y(6, n) + 1 : Math.floor((Y(6, n) + 1) / 2) + 1;
    ((i.kosten += e),
      (f = `Zauberwerkstatt: ${u ? `Patzer` : `alle vier Proben misslungen`} – zurück auf Schritt 1; Grundkosten +${e} AsP`));
  } else if (l > 0) {
    let e = i.art === `groß` ? Y(6, n) - 1 : Math.floor((Y(6, n) + 1) / 2) - 1;
    ((i.kosten += e),
      (f = `Zauberwerkstatt: ${anz(l, `Probe`, `Proben`)} misslungen – die Punkte dieses Monats verfallen; Grundkosten +${e} AsP`));
  } else
    ((i.tap = Math.min(i.zuschlag, i.tap + s)),
      (i.zfp = Math.min(i.zuschlag, i.zfp + c)),
      (f = `Zauberwerkstatt Monat ${i.monate}: TaP* ${i.tap} / ${i.zuschlag}, ZfP* ${i.zfp} / ${i.zuschlag}`),
      i.tap >= i.zuschlag &&
        i.zfp >= i.zuschlag &&
        (i.schritt++,
        (i.tap = 0),
        (i.zfp = 0),
        (f += ` – Schritt ${i.schritt} von ${i.schritte} geschafft`),
        i.schritt >= i.schritte &&
          (f += `. FORSCHUNG ABGESCHLOSSEN: neuen Zauber eintragen (ZfW = niedrigster ZfW − ${halb}, mind. 0; Kosten ${mitVorzeichen(i.kosten)} AsP) und ${i.ap} AP bezahlen.`)));
  return (
    a.z(`Ergebnis`, ``),
    {
      erg: {
        titel: `Zauberwerkstatt: Monat ${i.monate}`,
        ok: l === 0,
        text: f,
        wuerfel: d,
        schritte: a.schritte,
      },
      neu: i,
    }
  );
}

function ro(e, t, n, r, i, a, o = Math.random) {
  if (!e.talente[n] || !e.talente[r])
    throw Error(`Beide Talente müssen aktiviert sein.`);
  let s = new RechenSchritte(),
    c = talentProbe(
      e,
      t,
      r,
      {
        mod: i,
      },
      o,
    ),
    l = c.ok ? runden((c.punkte ?? 0) / 2) : -7;
  s.z(
    c.ok
      ? `Hilfstalent ${r} gelungen (${c.punkte} TaP*): halbe TaP* als Erleichterung`
      : `Hilfstalent ${r} misslungen: Hauptprobe erschwert`,
    c.ok ? mitVorzeichen(-l) : `+7`,
  );
  let u = talentProbe(
    e,
    t,
    n,
    {
      mod: a - l,
    },
    o,
  );
  return {
    ...u,
    titel: `${n} mit Hilfstalent ${r}`,
    schritte: [...s.schritte, ...u.schritte],
    wuerfel: [...c.wuerfel, ...u.wuerfel],
    text: `${n} (Hilfstalent ${r}: ${c.ok ? `${c.punkte} TaP*` : `misslungen`}): ${no(u.text.replace(`${n}: `, ``))}`,
  };
}

function ao(e, t, n, r, i, a = Math.random) {
  let o = talentProbe(
      e,
      t,
      n,
      {
        mod: r,
      },
      a,
    ),
    s = io(o.ok ? (o.punkte ?? 0) : 0, i);
  return {
    ...o,
    titel: `${n} – Zusammenarbeit`,
    ok: s.summe > 0,
    punkte: s.summe,
    schritte: [...o.schritte, ...s.schritte],
    text: `${n} – Zusammenarbeit: eigene Probe ${no(o.text.replace(`${n}: `, ``))}; zusammen ${s.summe} TaP*`,
  };
}

function oo(e, t, n, r, i, a, o, s, c = Math.random) {
  let l = new RechenSchritte(),
    u = i && vnWirkungS(e, `Unstet`) ? 3 : 0;
  u && l.z(`Unstet (über 6 Stunden)`, `+3`);
  let d = talentProbe(
      e,
      t,
      n,
      {
        mod: r + u,
      },
      c,
    ),
    f = e.talente[n]?.taw ?? 0,
    p = a;
  if (d.einsen === 3)
    (l.z(`Dreifach-1: Aufgabe sofort erfolgreich beendet`, ``), (p = o));
  else if (d.einsen === 2)
    (l.z(`Doppel-1: alle TaP zählen als TaP*`, f), (p += f));
  else if (d.zwanziger === 3)
    (l.z(`Dreifach-20: angesammelte TaP* auf 0`, ``), (p = 0));
  else if (d.zwanziger === 2) {
    let e = Y(6, c) + Y(6, c);
    (l.z(`Doppel-20: 2W6 angesammelte TaP* verloren`, mitVorzeichen(-e)),
      (p = Math.max(0, p - e)));
  } else d.ok && (p += d.punkte ?? 0);
  return (
    l.z(`= angesammelt`, `${p} / ${o}`),
    {
      erg: {
        ...d,
        titel: `${n} – längerfristig, Probe ${s}`,
        schritte: [...d.schritte, ...l.schritte],
        text: `${n} längerfristig, Probe ${s}: ${no(d.text.replace(`${n}: `, ``))} – angesammelt ${p} / ${o}`,
      },
      summe: p,
      fertig: p >= o,
    }
  );
}

function so(e, t, n, r, i, a, o = Math.random) {
  if (r && i <= 0)
    throw Error(
      `Die gegnerische Probe ist misslungen – keine Gegenprobe nötig.`,
    );
  let s = talentProbe(
      e,
      t,
      n,
      {
        mod: a + (r ? i : 0),
      },
      o,
    ),
    c = no(s.text.replace(`${n}: `, ``));
  return {
    ...s,
    titel: `${n} – vergleichende Probe`,
    schritte: r
      ? [
          {
            text: `TaP* des Gegners`,
            wert: mitVorzeichen(i),
          },
          ...s.schritte,
        ]
      : s.schritte,
    text: r
      ? `${n} (gegen ${i} TaP* des Gegners): ${c}${s.ok ? ` – abgewehrt` : ` – der Gegner setzt sich durch`}`
      : `${n}: ${c}${s.ok ? ` – die Gegenprobe ist um ${s.punkte} erschwert` : ` – keine Gegenprobe nötig`}`,
  };
}

function fo({ l: e, v: t, set: n, min: r = -99 }) {
  return jsx(`div`, {
    class: `row`,
    style: `margin-top:10px`,
    children: [
      jsx(`span`, {
        class: `grow small`,
        children: e,
      }),
      jsx(Zaehler, {
        value: t,
        onChange: n,
        min: r,
      }),
    ],
  });
}

function po() {
  let e = lo.value,
    t = aktHeld.value,
    n = heldWerte.value,
    [r, i] = useState(`hilf`),
    [a, o] = useState(0),
    [s, c] = useState(``),
    [l, u] = useState(0),
    [d, f] = useState(``),
    [p, m] = useState(10),
    [h, g] = useState(`1 Stunde`),
    [_, v] = useState(!1),
    [y, b] = useState(null),
    [x, S] = useState(!1),
    [C, ee] = useState(0),
    [te, w] = useState(null),
    [T, ne] = useState(``);
  if (
    (useEffect(() => {
      (w(null), ne(``), b(null), o(0));
    }, [e]),
    !e || !t || !n)
  )
    return null;
  let re = (e) => {
      (w(e),
        (letzterWurf.value = e),
        heldAendern(() => {}, {
          art: `Talentprobe`,
          text: e.text,
        }));
    },
    D = () => {
      ne(``);
      try {
        if (r === `hilf`) {
          if (!s) throw Error(`Bitte ein Hilfstalent wählen.`);
          re(ro(t, n, e, s, l, a));
        } else if (r === `zus`)
          re(
            ao(
              t,
              n,
              e,
              a,
              d
                .split(/[;,\s]+/)
                .map(Number)
                .filter((e) => e > 0),
            ),
          );
        else if (r === `vgl`) re(so(t, n, e, x, C, a));
        else if (r === `zeit`) re(co(t, e));
        else {
          let r = y ?? {
              n: 0,
              summe: 0,
              fertig: !1,
            },
            i = oo(t, n, e, a, _, r.summe, p, r.n + 1);
          ((i.erg.text =
            i.erg.text.replace(`längerfristig,`, `längerfristig (${h}),`) +
            (i.fertig ? ` – Aufgabe erledigt nach ${anz(r.n + 1, `Probe`, `Proben`)}` : ``)),
            b({
              n: r.n + 1,
              summe: i.summe,
              fertig: i.fertig,
            }),
            re(i.erg));
        }
      } catch (e) {
        ne(e.message);
      }
    },
    ie = TALENTE.filter((n) => n.name !== e && n.name in t.talente).map(
      (e) => ({
        name: e.name,
        info: `TaW ${t.talente[e.name].taw}`,
      }),
    );
  return jsx(Sheet, {
    open: !0,
    onClose: () => {
      lo.value = null;
    },
    children: [
      jsx(`h3`, {
        children: [e, ` – erweiterte Probe`],
      }),
      jsx(`div`, {
        class: `small muted`,
        children: [`TaW `, t.talente[e]?.taw ?? `–`, ` · WdS S. 15f.`],
      }),
      jsx(`div`, {
        class: `chips`,
        style: `margin-top:10px`,
        children: [
          [`hilf`, `Hilfstalent`],
          [`zus`, `Zusammenarbeit`],
          [`lang`, `Längerfristig`],
          [`vgl`, `Vergleichend`],
          [`zeit`, `Sich Zeit lassen`],
        ].map(([e, t]) =>
          jsx(
            `button`,
            {
              class: `chip` + (r === e ? ` on` : ``),
              onClick: () => {
                (i(e), w(null), ne(``), b(null));
              },
              children: t,
            },
            e,
          ),
        ),
      }),
      r === `hilf` &&
        jsx(Fragment, {
          children: [
            jsx(`div`, {
              class: `small muted`,
              style: `margin-top:8px`,
              children: `Gelingt das Hilfstalent, erleichtern seine halben TaP* die Hauptprobe; misslingt es, ist sie um 7 erschwert.`,
            }),
            jsx(Lr, {
              label: `Hilfstalent`,
              value: s,
              optionen: ie,
              onChange: c,
              leerText: `Talent wählen …`,
            }),
            jsx(fo, {
              l: `Erschwernis der Hilfstalent-Probe`,
              v: l,
              set: u,
            }),
          ],
        }),
      r === `zus` &&
        jsx(Fragment, {
          children: [
            jsx(`div`, {
              class: `small muted`,
              style: `margin-top:8px`,
              children: `Vorarbeiter (höchste TaP*) zählt voll, der erste Mitarbeiter halb, der zweite ein Drittel …`,
            }),
            jsx(`label`, {
              class: `fl`,
              children: `TaP* der anderen Beteiligten (z. B. 6;4;2)`,
            }),
            jsx(`input`, {
              class: `f`,
              inputMode: `numeric`,
              value: d,
              onInput: (e) => f(e.target.value),
            }),
          ],
        }),
      r === `lang` &&
        jsx(Fragment, {
          children: [
            jsx(fo, {
              l: `Benötigte TaP* insgesamt`,
              v: p,
              set: (e) => {
                (m(e), b(null));
              },
              min: 1,
            }),
            jsx(`label`, {
              class: `fl`,
              children: `Zeit je Probe`,
            }),
            jsx(`input`, {
              class: `f`,
              value: h,
              onInput: (e) => g(e.target.value),
            }),
            vnWirkungS(t, `Unstet`) &&
              jsx(`div`, {
                class: `row`,
                style: `margin-top:10px`,
                children: [
                  jsx(`span`, {
                    class: `grow small`,
                    children: `Unstet: Aufgabe dauert mehr als sechs Stunden (+3)`,
                  }),
                  jsx(SchalterFeld, {
                    checked: _,
                    onChange: v,
                  }),
                ],
              }),
            y &&
              jsx(`div`, {
                class: `hinweis`,
                children: [
                  `Angesammelt: `,
                  y.summe,
                  ` / `,
                  p,
                  ` TaP* nach `,
                  anz(y.n, `Probe`, `Proben`),
                  y.fertig ? ` – erledigt` : ``,
                ],
              }),
          ],
        }),
      r === `vgl` &&
        jsx(Fragment, {
          children: [
            jsx(`div`, {
              style: `margin-top:8px`,
              children: jsx(G, {
                value: x ? `a` : `w`,
                options: [
                  [`w`, `${e} wirkt`],
                  [`a`, `${e} wehrt ab`],
                ],
                onChange: (e) => S(e === `a`),
              }),
            }),
            jsx(`div`, {
              class: `small muted`,
              style: `margin-top:6px`,
              children: x
                ? `Meine Probe ist um die TaP* des Gegners erschwert.`
                : `Der Gegner muss danach eine Probe um meine TaP* erschwert schaffen.`,
            }),
            x &&
              jsx(fo, {
                l: `TaP* der gegnerischen Probe`,
                v: C,
                set: ee,
                min: 0,
              }),
          ],
        }),
      r === `zeit` &&
        jsx(`div`, {
          class: `small muted`,
          style: `margin-top:8px`,
          children: `Ab TaW 10, ganz ohne Erschwernis und mit doppelter Zeit: gelingt ohne Wurf mit TaW − 10 TaP* (mindestens 1).`,
        }),
      r !== `zeit` &&
        (r === `hilf` || r === `lang`
          ? jsx(fo, {
              l: r === `hilf` ? `Erschwernis der Hauptprobe` : `Erschwernis je Probe`,
              v: a,
              set: o,
            })
          : jsx(ModWahl, { value: a, onChange: o })),
      T &&
        jsx(`div`, {
          class: `hinweis`,
          children: T,
        }),
      te &&
        jsx(WurfErgebnis, {
          e: te,
          kompakt: !0,
        }),
      jsx(`div`, {
        class: `row`,
        style: `margin-top:16px`,
        children: [
          jsx(`button`, {
            class: `btn ton grow`,
            onClick: sheetSchliessen,
            children: `Fertig`,
          }),
          !(r === `lang` && y?.fertig) &&
            jsx(`button`, {
              class: `btn grow`,
              onClick: D,
              children:
                r === `lang` && y
                  ? `Nächste Probe`
                  : r === `zeit`
                    ? `Anwenden`
                    : `Würfeln`,
            }),
        ],
      }),
    ],
  });
}

// 1.42: Einheitliche Auswahl für Erschwernis / Erleichterung
function ModWahl({ value: v = 0, onChange: set, label: lbl = `Modifikator` }) {
  let [richt, setRicht] = useState(v < 0 ? -1 : 1),
    r = v < 0 ? -1 : v > 0 ? 1 : richt,
    b = Math.abs(v);
  return jsx(`div`, {
    class: `modwahl`,
    children: [
      jsx(`div`, {
        class: `row`,
        style: `align-items:baseline;margin-top:12px`,
        children: [
          jsx(`label`, { class: `fl grow`, style: `margin:0`, children: lbl }),
          jsx(`span`, { class: `modwahl-txt` + (v > 0 ? ` schwer` : v < 0 ? ` leicht` : ``), children: v === 0 ? `ohne Modifikator` : v > 0 ? `um ${b} erschwert` : `um ${b} erleichtert` }),
        ],
      }),
      jsx(`div`, {
        class: `seg`,
        style: `margin-top:6px`,
        children: [
          [1, `Erschwert`],
          [-1, `Erleichtert`],
        ].map(([k, t]) => jsx(`button`, { type: `button`, class: r === k ? `on` : ``, onClick: () => (setRicht(k), set(k * b)), children: t }, k)),
      }),
      jsx(`div`, {
        class: `modwahl-chips`,
        children: [0, 1, 2, 3, 5, 7].map((k) => jsx(`button`, { type: `button`, class: `chip` + (b === k ? ` on` : ``), "aria-label": k ? `um ${k}` : `ohne Modifikator`, onClick: () => set(r * k), children: k || `0` }, k)),
      }),
      jsx(`div`, {
        class: `row modwahl-reihe`,
        children: [
          jsx(`span`, { class: `small muted grow`, children: `Anderer Wert` }),
          jsx(Zaehler, { value: b, onChange: (x) => set(r * Math.max(0, x)), min: 0, max: 30 }),
        ],
      }),
    ],
  });
}

function _o({ l: e, s: t, v: n, set: r, min: i = -99, max: a = 999 }) {
  return jsx(`div`, {
    class: `row`,
    style: `margin-top:10px`,
    children: [
      jsx(`div`, {
        class: `grow`,
        children: [
          jsx(`div`, {
            class: `small`,
            children: e,
          }),
          t &&
            jsx(`div`, {
              class: `small muted`,
              children: t,
            }),
        ],
      }),
      jsx(Zaehler, {
        value: n,
        onChange: r,
        min: i,
        max: a,
      }),
    ],
  });
}

function vo({ ort: e, zeit: t, setOrt: n, setZeit: r }) {
  return jsx(Fragment, {
    children: [
      jsx(`label`, {
        class: `fl`,
        children: `Ort`,
      }),
      jsx(`select`, {
        class: `f`,
        value: e,
        onChange: (e) => n(Number(e.target.value)),
        children: Gi.map(([e, t], n) =>
          jsx(
            `option`,
            {
              value: n,
              children: [e, ` (`, t === 0 ? `±0` : mitVorzeichen(t), `)`],
            },
            n,
          ),
        ),
      }),
      jsx(`label`, {
        class: `fl`,
        children: `Zeit`,
      }),
      jsx(`select`, {
        class: `f`,
        value: t,
        onChange: (e) => r(Number(e.target.value)),
        children: Ki.map(([e, t], n) =>
          jsx(
            `option`,
            {
              value: n,
              children: [e, ` (`, t === 0 ? `±0` : mitVorzeichen(t), `)`],
            },
            n,
          ),
        ),
      }),
    ],
  });
}

function yo() {
  let e = mo.value,
    t = aktHeld.value,
    n = heldWerte.value,
    [r, i] = useState(null),
    [a, o] = useState(``),
    [s, c] = useState(``),
    [l, u] = useState(`2`),
    [d, f] = useState(0),
    [p, m] = useState(0),
    [h, g] = useState(0),
    [_, v] = useState(0),
    [y, b] = useState(0),
    [x, S] = useState(0),
    [C, ee] = useState(1),
    [te, w] = useState(!1);
  if (
    (useEffect(() => {
      (i(null),
        o(``),
        c(``),
        u(`2`),
        f(0),
        m(0),
        g(0),
        v(0),
        ee(1),
        w(!1),
        e?.art === `lernen` &&
          e.name &&
          t &&
          b(50 * Math.max(1, aa(t, e.name))),
        e?.art === `queste` &&
          t &&
          S(t.karma.questeJahr ? t.karma.questeJahr + 1 : 0));
    }, [e?.art, e?.name]),
    !e || !t || !n)
  )
    return null;
  let T = qi(t),
    ne = (e) => {
      o(``);
      try {
        e();
      } catch (e) {
        o(e.message);
      }
    },
    re = (e) => {
      (c(e), u(String(Ji(t, e, la(e)))));
    },
    D = Object.keys(t.talente).sort((e, t) => e.localeCompare(t, `de`));
  return jsx(Sheet, {
    open: !0,
    onClose: () => {
      mo.value = null;
    },
    children: [
      e.art === `mirakel` &&
        jsx(Fragment, {
          children: [
            jsx(`h3`, {
              children: [`Mirakel erbitten`, jsx(InfoI, { text: `5 KaP; gelungen: Talent oder Gabe +LkP*/2+5, Eigenschaft +LkP*/2+2 für eine Handlung (WdG S. 241f.). Misslungen: 1 KaP.` })],
            }),
            !r &&
              jsx(Fragment, {
                children: [
                  jsx(`label`, {
                    class: `fl`,
                    children: `Eigenschaft`,
                  }),
                  jsx(`div`, {
                    class: `chips`,
                    children: EIGENSCHAFTEN.map((e) =>
                      jsx(
                        `button`,
                        {
                          class: `chip` + (s === e ? ` on` : ``),
                          onClick: () => re(e),
                          children: e,
                        },
                        e,
                      ),
                    ),
                  }),
                  jsx(`label`, {
                    class: `fl`,
                    children: `oder Talent / Gabe`,
                  }),
                  jsx(`input`, {
                    class: `f`,
                    list: `mir-tal`,
                    value: la(s) ? `` : s,
                    onInput: (e) => re(e.target.value),
                    placeholder: `Talentname`,
                  }),
                  jsx(`datalist`, {
                    id: `mir-tal`,
                    children: D.map((e) =>
                      jsx(
                        `option`,
                        {
                          value: e,
                        },
                        e,
                      ),
                    ),
                  }),
                  jsx(`label`, {
                    class: `fl`,
                    children: [`Einstufung`, T ? ` bei ${T.name}` : ``],
                  }),
                  jsx(G, {
                    value: l,
                    options: [
                      [`1`, `Mirakel+ (±0)`],
                      [`2`, `neutral (+6)`],
                      [`3`, `Mirakel− (+18)`],
                    ],
                    onChange: u,
                  }),
                  T &&
                    jsx(`div`, {
                      class: `small muted`,
                      style: `margin-top:6px`,
                      children: [
                        `Vorschlag nach der Kirchenliste. Mirakel+: `,
                        T.mirakel_plus,
                        ` · Mirakel−: `,
                        T.mirakel_minus,
                      ],
                    }),
                  jsx(_o, {
                    l: `Ort, Zeit, Motivation (Summe; zählt halb)`,
                    s: `Notlage −3, göttlicher Auftrag bis −7, eigensüchtig bis +7, beherrscht +12, frisch konvertiert +3, Eidbrecher +3 / Frevler +7, Harmonie mit der Gottheit −2 bis +7, Ziel ist Eidbrecher +2 / Frevler +5 (WdG S. 244)`,
                    v: d,
                    set: f,
                  }),
                  jsx(`button`, {
                    class: `btn block`,
                    style: `margin-top:16px`,
                    disabled: !s.trim(),
                    onClick: () =>
                      ne(() => {
                        let e = ra(t, s.trim(), Number(l), d);
                        (i(e.erg), go(e.erg, `Mirakel`, e.h));
                      }),
                    children: `Mirakelprobe würfeln`,
                  }),
                ],
              }),
          ],
        }),
      e.art === `lernen` &&
        e.name &&
        jsx(Fragment, {
          children: [
            jsx(`h3`, {
              children: [`Liturgie erlernen: `, e.name],
            }),
            jsx(`div`, {
              class: `small muted`,
              children: [
                `Grad `,
                Bi[aa(t, e.name)],
                ia(t, e.name)
                  ? ``
                  : ` (fremde Kirche: ein Grad höher; bekannt bei ${liturgieDaten.get(e.name)?.bekannt})`,
                ` · LkW mind. `,
                3 * aa(t, e.name),
                ` · `,
                2 * Math.max(1, aa(t, e.name)),
                ` Tage Unterricht · Mirakelprobe, KaP je Grad (WdG S. 242).`,
              ],
            }),
            !ia(t, e.name) &&
              jsx(`div`, {
                class: `hinweis`,
                children: `Spezielle Liturgien anderer Kulte können nicht erlernt werden – nur allgemeine (Meisterentscheid).`,
              }),
            !r &&
              jsx(Fragment, {
                children: [
                  jsx(vo, {
                    ort: p,
                    zeit: h,
                    setOrt: m,
                    setZeit: g,
                  }),
                  jsx(_o, {
                    l: `Motivation, Umstände`,
                    s: `Notlage −3, göttlicher Auftrag bis −7, eigensüchtig bis +7, beherrscht +12, frisch konvertiert +3, Eidbrecher +3 / Frevler +7, Harmonie mit der Gottheit −2 bis +7, Ziel ist Eidbrecher +2 / Frevler +5 (WdG S. 244); Wiederholung nach weiterer Lernperiode +3`,
                    v: _,
                    set: v,
                  }),
                  jsx(_o, {
                    l: `AP-Kosten (50 je Grad; Varianten 50 je Grad Unterschied)`,
                    v: y,
                    set: b,
                    min: 0,
                  }),
                  jsx(`button`, {
                    class: `btn block`,
                    style: `margin-top:16px`,
                    onClick: () =>
                      ne(() => {
                        let n = oa(t, e.name, {
                          ort: Gi[p][1],
                          zeit: Ki[h][1],
                          mod: _,
                          ap: y,
                        });
                        (i(n.erg), go(n.erg, `Liturgie`, n.h));
                      }),
                    children: `Mirakelprobe würfeln`,
                  }),
                ],
              }),
          ],
        }),
      e.art === `queste` &&
        jsx(Fragment, {
          children: [
            jsx(`h3`, {
              children: [`Karmalqueste`, jsx(InfoI, { text: [
                `Zwei Wochen Meditation, einmal im Jahr; `,
                T?.alveranisch === !1 ? 250 : 300,
                ` AP. Gelungen: IN/`,
                T?.alveranisch === !1 ? 5 : 4,
                ` + LkP*/10 KaP dauerhaft, Entrückung ×10. Jeder seit der letzten Queste permanent eingesetzte KaP erleichtert um 1 (WdG S. 240).`,
              ] })],
            }),
            jsx(`div`, {
              class: `small`,
              style: `margin-top:6px`,
              children: [
                `Bisher: `,
                t.karma.queste,
                ` KaP aus Questen · pKaP seit der letzten Queste: `,
                t.karma.pkapSeit,
                t.karma.questeJahr
                  ? ` · letzte Queste ${t.karma.questeJahr} BF`
                  : ``,
              ],
            }),
            !r &&
              jsx(Fragment, {
                children: [
                  jsx(_o, {
                    l: `Jahr (BF; 0 = nicht erfassen)`,
                    v: x,
                    set: S,
                    min: 0,
                    max: 9999,
                  }),
                  x > 0 &&
                    x <= t.karma.questeJahr &&
                    jsx(`div`, {
                      class: `hinweis`,
                      children: `In diesem Jahr gab es schon eine Karmalqueste – nur mit Zustimmung des Meisters.`,
                    }),
                  jsx(vo, {
                    ort: p,
                    zeit: h,
                    setOrt: m,
                    setZeit: g,
                  }),
                  jsx(_o, {
                    l: `Motivation, Umstände`,
                    s: `Notlage −3, göttlicher Auftrag bis −7, eigensüchtig bis +7, beherrscht +12, frisch konvertiert +3, Eidbrecher +3 / Frevler +7, Harmonie mit der Gottheit −2 bis +7, Ziel ist Eidbrecher +2 / Frevler +5 (WdG S. 244)`,
                    v: _,
                    set: v,
                  }),
                  jsx(`button`, {
                    class: `btn block`,
                    style: `margin-top:16px`,
                    onClick: () =>
                      ne(() => {
                        let e = sa(t, {
                          ort: Gi[p][1],
                          zeit: Ki[h][1],
                          mod: _,
                          jahr: x,
                        });
                        (i(e.erg), go(e.erg, `Karmalqueste`, e.h));
                      }),
                    children: `Mirakelprobe würfeln`,
                  }),
                ],
              }),
          ],
        }),
      e.art === `entr` &&
        jsx(Fragment, {
          children: [
            jsx(`h3`, {
              children: [`Entrückung`, jsx(InfoI, { text: [
                `+1 je eingesetztem oder regeneriertem KaP. Abbau: 1 je Stunde weltlicher Tätigkeit, 1 je 2 Stunden Schlaf; Meditation und Gebet bauen nichts ab (WdG S. 243f.).`,
              ] })],
            }),
            jsx(`div`, {
              class: `row`,
              style: `margin-top:10px`,
              children: [
                jsx(`span`, {
                  class: `grow`,
                  children: `Entrückung`,
                }),
                jsx(`span`, {
                  class: `wert`,
                  children: t.karma.entrueckung,
                }),
              ],
            }),
            jsx(`div`, {
              class: `small muted`,
              children: [
                `Bonus/Malus `,
                Yi(t),
                `: Mirakel, Liturgien und Mirakel+-Talente leichter, übrige Proben schwerer, Mirakel− doppelt.`,
                t.karma.entrueckung >= 20
                  ? ` Ab 20 deutlich weltabgewandt (Meisterentscheid).`
                  : ``,
              ],
            }),
            jsx(`div`, {
              style: `margin-top:12px`,
              children: jsx(G, {
                value: te ? `s` : `w`,
                options: [
                  [`w`, `Weltliche Tätigkeit`],
                  [`s`, `Schlaf`],
                ],
                onChange: (e) => w(e === `s`),
              }),
            }),
            jsx(_o, {
              l: `Stunden`,
              v: C,
              set: ee,
              min: 1,
              max: 48,
            }),
            jsx(`div`, {
              class: `row`,
              style: `margin-top:14px`,
              children: [
                jsx(`button`, {
                  class: `btn ton grow`,
                  onClick: () =>
                    heldAendern(
                      (e) => {
                        ca(e, C, te);
                      },
                      {
                        art: `Entrückung`,
                        text: `Entrückung −${te ? Math.floor(C / 2) : C} (${C} Std. ${te ? `Schlaf` : `weltlich`})`,
                      },
                    ),
                  children: `Abbauen`,
                }),
                jsx(`button`, {
                  class: `btn ton grow`,
                  onClick: () =>
                    heldAendern(
                      (e) => {
                        e.karma.entrueckung = 0;
                      },
                      {
                        art: `Entrückung`,
                        text: `Entrückung auf 0`,
                      },
                    ),
                  children: `Auf 0`,
                }),
              ],
            }),
            jsx(_o, {
              l: `Wert direkt setzen`,
              v: t.karma.entrueckung,
              set: (e) =>
                heldAendern((t) => {
                  t.karma.entrueckung = Math.max(0, e);
                }),
              min: 0,
            }),
          ],
        }),
      a &&
        jsx(`div`, {
          class: `hinweis`,
          children: a,
        }),
      r &&
        jsx(WurfErgebnis, {
          e: r,
        }),
      jsx(`div`, {
        class: `row`,
        style: `margin-top:14px`,
        children: [
          r &&
            e.art === `mirakel` &&
            jsx(`button`, {
              class: `btn ton grow`,
              onClick: () => i(null),
              children: `Neues Mirakel`,
            }),
          jsx(`button`, {
            class: `btn grow`,
            onClick: sheetSchliessen,
            children: `Fertig`,
          }),
        ],
      }),
    ],
  });
}

function wurfArt(e) {
  let t = e?.text || ``;
  return e?.patzer || /PATZER/.test(t)
    ? `patzer`
    : e?.kritisch || /DOPPEL-1|DREIFACH-1|GLÜCKLICHER|KRITISCH/.test(t)
      ? `krit`
      : e?.ok
        ? `ok`
        : `bad`;
}

function wurfVibrieren(e) {
  if (!e || wurfVibriert.has(e) || !e.wuerfel?.length) return;
  wurfVibriert.add(e);
  let t = wurfArt(e);
  try {
    t === `krit`
      ? navigator.vibrate?.([60, 50, 60, 50, 160])
      : t === `patzer` && navigator.vibrate?.([350, 80, 120]);
  } catch {}
}

// 1.129: W20 im Umriss eines Ikosaeders; W6 und Summen (z. B. Schaden) bleiben eckig
// s: Seitenzahl, 0 = Summe; ältere Einträge im Verlauf haben kein s, dann entscheiden Beschriftung und Titel
function istIkosaeder(x, erg) {
  if (x?.s !== void 0) return x.s === 20;
  if (x?.eig) return !0;
  return !/W6/.test(x?.lbl ?? ``) && !/^(Schaden|Ausdauerschaden|Waffenloser Schaden|Initiative|Verschnauf|Sturz$)/.test(erg?.titel ?? ``) && x?.w >= 1 && x.w <= 20;
}
/** W6 am Wurf erkennen; ohne Angabe (älterer Verlauf) an der Beschriftung. */
function istWuerfel6(x) {
  return x?.s === 6 || (x?.s === void 0 && /1W6/.test(x?.lbl ?? ``));
}
// 1.130: die Zahl steht als SVG-Text genau in der Mitte der vorderen Fläche (Ziffern sind rund 0,71 em hoch)
function WuerfelBild({ x, w20 }) {
  let zahl = (cx, cy) => jsx(`text`, { class: `zahl`, x: cx, y: cy, dy: `.355em`, "text-anchor": `middle`, children: x.w });
  return w20
    ? jsx(`svg`, { class: `w-umriss`, viewBox: `0 0 100 104`, role: `img`, "aria-label": `W20: ${x.w}`, children: [
        jsx(`polygon`, { class: `rand`, points: `50,3 94,27 94,77 50,101 6,77 6,27` }),
        jsx(`path`, { class: `kante`, d: `M50 15 83 71H17ZM50 3V15M6 27 50 15 94 27 83 71 94 77M83 71 50 101 17 71 6 77M17 71 6 27` }),
        zahl(50, 52),
      ] })
    : jsx(`svg`, { class: `w-umriss`, viewBox: `0 0 100 104`, role: `img`, "aria-label": `W6: ${x.w}`, children: [
        // gerade von vorn, damit die Zahl auch im ganzen Umriss mittig steht
        jsx(`rect`, { class: `rand`, x: 6, y: 8, width: 88, height: 88, rx: 12 }),
        jsx(`path`, { class: `kante`, d: `M22 24H78V80H22ZM9.5 11.5 22 24M90.5 11.5 78 24M90.5 92.5 78 80M9.5 92.5 22 80` }),
        zahl(50, 52),
      ] });
}
// 1.143: Ergebnis auf einen Blick – Symbole im Stil der Würfel; Zahl steht in der Mitte
// 1.145: vom User ausgewählt – Bruchherz (TP), Blitz (Ausdauer), Kristall (AsP), Strahlenkranz (KaP), Pflaster (Wunden), Heilkreuz; ganzes Herz = LeP übrig
const SYMBOLE = {
  schaden: [[`path`, { class: `rand`, d: `M44 24C41 14 34 9 26 9C13 9 1 19 1 37C1 59 15 77 44 99L52 88 41 78 47 70M44 24 52 31 42 38` }], [`path`, { class: `rand`, d: `M56 20C60 12 66 7 74 7C87 7 99 17 99 35C99 57 86 75 58 95L64 85 54 76M56 20 63 27 54 34` }]],
  aup: [[`path`, { class: `rand`, d: `M62 2 10 58H40L32 102 90 42H58Z` }]],
  asp: [[`path`, { class: `rand`, d: `M50 2 88 26V78L50 102 12 78V26Z` }], [`path`, { class: `kante`, d: `M12 26 34 30 50 2 66 30 88 26M34 30H66M12 78 34 74 50 102 66 74 88 78M34 74H66` }]],
  kap: [[`path`, { class: `kante stark`, d: `M44.8 17.4L50.0 1.0L55.2 17.4M64.9 16.0L66.5 12.3M70.8 23.8L86.1 15.9L78.2 31.2M86.0 37.1L89.7 35.5M84.6 46.8L101.0 52.0L84.6 57.2M86.0 66.9L89.7 68.5M78.2 72.8L86.1 88.1L70.8 80.2M64.9 88.0L66.5 91.7M55.2 86.6L50.0 103.0L44.8 86.6M35.1 88.0L33.5 91.7M29.2 80.2L13.9 88.1L21.8 72.8M14.0 66.9L10.3 68.5M15.4 57.2L-1.0 52.0L15.4 46.8M14.0 37.1L10.3 35.5M21.8 31.2L13.9 15.9L29.2 23.8M35.1 16.0L33.5 12.3` }], [`circle`, { class: `rand`, cx: 50, cy: 52, r: 32 }]],
  wunde: [[`g`, { transform: `rotate(-35 50 52)`, children: [[`path`, { class: `rand`, d: `M24 28H76A24 24 0 0 1 76 76H24A24 24 0 0 1 24 28Z` }], [`path`, { class: `kante`, d: `M26 28V76M74 28V76` }], [`circle`, { class: `kante stark`, cx: 13, cy: 45, r: 1 }], [`circle`, { class: `kante stark`, cx: 13, cy: 59, r: 1 }], [`circle`, { class: `kante stark`, cx: 87, cy: 45, r: 1 }], [`circle`, { class: `kante stark`, cx: 87, cy: 59, r: 1 }]] }]],
  heil: [[`path`, { class: `rand`, d: `M30 4H70V32H98V72H70V100H30V72H2V32H30Z` }]],
  lep: [[`path`, { class: `rand`, d: `M50 98C20 76 5 58 5 36C5 18 18 8 30 8C40 8 47 14 50 22C53 14 60 8 70 8C82 8 95 18 95 36C95 58 80 76 50 98Z` }]],
};
const SYMBOL_Y = { schaden: 54, aup: 50, lep: 49 },
  symbolForm = ([t, p], i) => jsx(t, { ...p, children: p.children?.map(symbolForm) }, i),
  /** Schaden an LeP oder Ausdauer: TP, SP bzw. TP(A), SP(A) */
  schadenSymbol = (wert, lbl) => ({ art: /\(A\)|^AuP/.test(lbl) ? `aup` : `schaden`, wert, lbl });
function SymbolBild({ art, wert, lbl, ohneText }) {
  let f = SYMBOLE[art] ?? SYMBOLE.schaden;
  return jsx(`div`, { class: `w20 w-form w-symbol s-${art}`, children: [
    jsx(`svg`, { class: `w-umriss`, viewBox: `0 0 100 104`, role: `img`, "aria-label": [wert, lbl].filter((x) => x != null).join(` `), children: [
      ...f.map(symbolForm),
      wert != null && jsx(`text`, { class: `zahl`, x: 50, y: SYMBOL_Y[art] ?? 52, dy: `.355em`, style: String(wert).length > 2 ? `font-size:27px` : void 0, "text-anchor": `middle`, children: wert }),
    ] }),
    lbl && !ohneText && jsx(`small`, { class: `w-lbl`, children: lbl }),
  ] });
}
// 1.141: Rechenweg zuerst zugeklappt; „offen“ nur dort, wo er ausdrücklich verlangt wurde
/** 1.168: Symbole eines gemerkten Wurfs; Zauber und Liturgien tragen Schaden und Kosten in der Wirkung */
function wurfSymbole(e) {
  if (e.symbole) return e.symbole;
  let wk = e.ok && e.wirkung;
  if (!wk) return [];
  return [
    ...(wk.schaden ?? []).filter((q) => /^(TP|SP)/.test(q.art)).map((q) => schadenSymbol(q.wert, q.art)),
    ...(EFFEKT_KATALOG[wk.name]?.heil ? [] : (wk.schaden ?? []).filter((q) => q.art === `LeP` || q.art === `AuP`)).map((q) => ({ art: q.art === `AuP` ? `aup` : wk.name === `Schwarz und Rot` ? `schaden` : `heil`, wert: q.wert, lbl: q.art })),
    ...(wk.kosten?.asp > 0 ? [{ art: `asp`, wert: wk.kosten.asp, lbl: `AsP` }] : []),
    ...(e.kap > 0 ? [{ art: `kap`, wert: e.kap, lbl: `KaP` }] : []),
  ];
}
function WurfErgebnis({ e, kompakt: t = !1, offen = !1, symbole = wurfSymbole(e) }) {
  let erg = e, [n, r] = useState(offen),
    _a = wurfArt(e);
  useEffect(() => {
    t || wurfVibrieren(e);
  }, [e]);
  return jsx(`div`, {
    class: `wurf wurf-` + _a + (t ? `` : ` wurf-neu`),
    children: [
      e.wuerfel?.length > 0 &&
        jsx(`div`, {
          class: `wurf-art`,
          children: wurfLabel[_a],
        }),
      jsx(`div`, {
        class: `wuerfel` + (symbole.length ? ` mit-symbol` : ``),
        // 1.144: erst die Würfel, dann Schaden, Wunden und Kosten
        children: [...e.wuerfel.filter((x) => !(x.s === 0 && symbole.length)).map((e, t) =>
          jsx(
            `div`,
            {
              class: `w20` + (istIkosaeder(e, erg) || istWuerfel6(e) ? ` w-form` : ``),
              style: {
                "--c": e.eig ? EIG_FARBEN[e.eig] : void 0,
              },
              title: e.lbl ?? e.eig,
              children: [istIkosaeder(e, erg) || istWuerfel6(e) ? jsx(WuerfelBild, { x: e, w20: istIkosaeder(e, erg) }) : e.w, e.lbl && jsx(`small`, { class: `w-lbl`, children: e.lbl })],
            },
            t,
          ),
        ), symbole.length > 0 && e.wuerfel.length > 2 && jsx(`i`, { class: `umbruch` }), ...symbole.map((x, i) => jsx(SymbolBild, { ...x, ohneText: x.lbl !== `TP extra` }, `s` + i))],
      }),
      jsx(`div`, {
        class: `ergebnis ` + (e.ok ? `ok` : `bad`) + ` ` + _a,
        children: e.text,
      }),
      e.wirkung && jsx(WirkungBlock, { w: e.wirkung }),
      // 1.156: Rückgängig auch im offenen Fenster (im Party-Kampf nicht, dort ist der Wurf schon beim Meister)
      !t && e.text && rueckText.value === e.text && !partyDaten.value?.kampf?.aktiv && jsx(`button`, { class: `btn txt`, style: `padding-left:0;margin-right:16px`, onClick: () => (xr(), sheetSchliessen()), children: `Rückgängig` }),
      jsx(`button`, {
        class: `btn txt`,
        style: `padding-left:0`,
        onClick: () => r(!n),
        children: n ? `Berechnung ausblenden` : `Berechnung zeigen`,
      }),
      n &&
        jsx(`div`, {
          class: `schritte`,
          children: e.schritte.map((e, t) =>
            jsx(
              `div`,
              {
                children: [
                  jsx(`span`, {
                    children: e.text,
                  }),
                  jsx(`span`, {
                    children: e.wert,
                  }),
                ],
              },
              t,
            ),
          ),
        }),
    ],
  });
}

// 1.94: Link ins Wiki Aventurica (Suche springt bei genauem Treffer direkt auf die Seite)
function wikiUrl(name) {
  let n = String(name ?? ``).replace(/\s*\[[^\]]*\]/g, ``).replace(/\s*\((?:Talente|GE-Proben|Parade)\)$/, ``).trim();
  return `https://de.wiki-aventurica.de/index.php?title=Spezial:Suche&go=Seite&search=${encodeURIComponent(n)}`;
}

function WikiLink({ name }) {
  return jsx(`a`, {
    class: `wiki-link`,
    href: wikiUrl(name),
    target: `_blank`,
    rel: `noopener`,
    title: `„${name}“ im Wiki Aventurica`,
    "aria-label": `${name} im Wiki Aventurica öffnen`,
    onClick: (e) => e.stopPropagation(),
    children: `Wiki`,
  });
}

// 1.94: nennt laufende Effekte, die in einem Basiswert stecken
function effHinweis(e, k) {
  let z = effektZeilen(e, k);
  return z.length ? ` (inkl. ${z.map(([n, w]) => `${n} ${mitVorzeichen(w)}`).join(`, `)})` : ``;
}

// 1.94: Werte eines Effekts oder Zustands (positiv = Bonus, negativ = Malus); wirken auf Werte und Proben
function EffektWerte({ mods: m = {}, onChange: set }) {
  let aktiv = EFFEKT_WERTE.filter(([k]) => Number(m[k])),
    frei = EFFEKT_WERTE.filter(([k]) => !Number(m[k]));
  return jsx(`div`, {
    class: `eff-werte`,
    children: [
      jsx(`label`, { class: `fl`, children: `Auswirkung auf Werte` }),
      aktiv.map(([k, l]) =>
        jsx(`div`, { class: `row eff-wert`, children: [
          jsx(`span`, { class: `grow`, children: l }),
          jsx(Zaehler, { value: Number(m[k]) || 0, min: -20, max: 20, onChange: (v) => set({ ...m, [k]: v }) }),
          jsx(`button`, { class: `btn txt`, "aria-label": `${l} entfernen`, onClick: () => { let n = { ...m }; delete n[k]; set(n); }, children: mz(`✕`) }),
        ] }, k),
      ),
      frei.length > 0 &&
        jsx(`select`, {
          class: `f`,
          value: ``,
          "aria-label": `Wert hinzufügen`,
          onChange: (x) => x.target.value && set({ ...m, [x.target.value]: x.target.value === `probe` ? -1 : 1 }),
          children: [jsx(`option`, { value: ``, children: aktiv.length ? `Weiteren Wert hinzufügen …` : `Wert hinzufügen (z. B. AT +2, alle Proben −2) …` }), ...frei.map(([k, l]) => jsx(`option`, { value: k, children: l }, k))],
        }),
      aktiv.length > 0 && jsx(`div`, { class: `small muted`, style: `margin-top:4px`, children: `Plus = Bonus, Minus = Malus. Wirkt auf Werte, Proben und Rechenwege, solange der Effekt läuft.` }),
    ],
  });
}

function effektKurz(x) {
  // 1.105: auch Verdoppeln, Sonderfertigkeiten, einzelne Talente und Flags
  return effektText(x);
}

// 1.97: Wirkung im Rechenweg und als Kurztext
function wirkungSchritte(wk, rs) {
  rs.z(`— Wirkung (${wk.k} ${wk.p}) —`, ``);
  for (let [t, v] of wk.schritte) rs.z(t, v);
  wk.kosten && rs.z(`Kosten`, wk.kosten.zeilen.join(`, `));
}
function wirkungKurz(wk) {
  let s = wk.schaden.map((x) => `${x.wert} ${x.art}`).join(`, `);
  return (s ? ` – Wirkung: ${s}` : ``) + (wk.kosten ? ` – Kosten: ${wk.kosten.zeilen.join(`, `)}` : ``);
}
// Dauer aus der Wirkungsdauer des Zaubers für „Als Effekt starten“ (ZfP*/LkP* eingesetzt)
function wirkungDauer(wk) {
  let t = String(wk.wd ?? ``), z = wirkungAuswerten(t, { k: wk.k, p: wk.p, w: 0 }, () => 0.5).teile.map((x) => x.t ?? ` ${x.wert} `).join(``),
    m = z.match(/(\d+)\s*(KR|SR|Spielrunde|Stunde|Tag|Woche|Akt|Minute)/i),
    einheit = m ? ({ kr: `KR`, sr: `SR`, spielrunde: `SR`, stunde: `Stunden`, tag: `Tage`, woche: `Tage`, akt: `KR`, minute: `KR` })[m[2].toLowerCase()] : `SR`;
  return { rest: m ? Math.ceil(Number(m[1]) * (/woche/i.test(m[2]) ? 7 : /akt/i.test(m[2]) ? 0.5 : /minute/i.test(m[2]) ? 20 : 1)) : Math.max(1, wk.p), einheit };
}
// 1.105: Wirkung auf Werte aus dem Katalog – auf den Helden oder einen Begleiter anwenden
/** 1.158: Zauber und Heilung für Mitspieler gehen direkt an sie; ohne die neuen Server-Regeln reicht der Meister sie weiter */
function MitspielerHilfe({ h, daten, label, sperre = !1, nachher }) {
  let s = partySitzung.value,
    mit = s?.rolle === `spieler` && s.heldId === h.id ? Object.entries(partyDaten.value?.mitglieder ?? {}).filter(([id, m]) => id !== h.id && m?.held) : [],
    [weg, setWeg] = useState([]);
  if (!mit.length) return null;
  return mit.map(([id, m]) => jsx(`button`, { class: `btn ton`, style: `margin:6px 6px 0 0`, disabled: sperre || weg.includes(id), onClick: () => {
    let post = JSON.parse(JSON.stringify({ von: h.name || `Held`, vonId: h.id, ...daten(), t: Date.now() })),
      nr = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}${h.id.slice(0, 4)}`;
    sicherSenden(`aktionen/${id}/${nr}`, { ...post, art: `hilfeAn` }, () => sicherSenden(`aktionen/${h.id}/${nr}`, { ...post, art: `hilfe`, an: id })).then((ok) => ok && zeigeMeldung(`An ${m.held} geschickt`, !1));
    (setWeg([...weg, id]), nachher?.());
  }, children: weg.includes(id) ? mz(`${label(m.held)} ✓`) : label(m.held) }, id));
}
/** 1.156: gelungene Heilkunde Wunden wirkt bei der nächsten Regeneration, ab 7 TaP* schließt sie eine Wunde (WdS) */
/** Wunden schließen: zuerst in der Zone mit den meisten, bei Gleichstand die mit dem geringsten Zuschlag (WdS S. 161) */
function wundenSchliessen(h, n = 1) {
  let mal = [4, 6, 4, 4, 6, 2, 2, 0], zu = 0;
  for (; n > 0 && h.wunden.some((x) => x > 0); n--) {
    let z = h.wunden.reduce((a, x, i) => (x > h.wunden[a] || (x === h.wunden[a] && mal[i] < mal[a]) ? i : a), 0);
    (h.wunden[z]--, zu++);
  }
  return zu;
}
function HeilkundeFolge({ h, tap }) {
  let [weg, setWeg] = useState(!1),
    halb = Math.ceil(tap / 2),
    zonen = regelAn(h, `Zonen`),
    anz = Math.floor(tap / 7),
    // ohne Trefferzonen wirkt eine Probe auf beides (WdS S. 37)
    beides = !zonen && anz > 0,
    wn = anz === 1 ? `eine Wunde` : `${anz} Wunden`,
    art = (l, w) => (l && w ? `+${halb} LeP bei der nächsten Regeneration und ${wn} geschlossen` : l ? `+${halb} LeP bei der nächsten Regeneration` : `${wn} geschlossen`),
    ich = (l, w) => (setWeg(!0), heldAendern((t) => { l && (t.verw.behandlung = Math.max(Number(t.verw.behandlung) || 0, halb)); w && wundenSchliessen(t, anz); }, { art: `Heilung`, text: `Heilkunde Wunden: ${art(l, w)}` }));
  // eine Probe gilt für einen Verletzten
  return jsx(`div`, { class: `card`, style: `margin-top:10px`, children: [
    jsx(`div`, { class: `small`, children: weg ? `Behandlung eingetragen. Für den Nächsten brauchst du eine neue Probe.` : `Für einen Verletzten: +${halb} LeP bei der nächsten Regeneration${anz ? `${beides ? ` und` : ` oder`} ${wn} sofort schließen` : ``}.` }),
    !weg && jsx(`button`, { class: `btn ton`, style: `margin:6px 6px 0 0`, onClick: () => ich(!0, beides), children: `Mich behandeln` }),
    !weg && !beides && anz > 0 && (h.wunden ?? []).some((x) => x > 0) && jsx(`button`, { class: `btn ton`, style: `margin:6px 6px 0 0`, onClick: () => ich(!1, !0), children: `Eigene Wunde schließen` }),
    !weg && jsx(MitspielerHilfe, { h, label: (n) => `${n} behandeln`, daten: () => ({ name: `Heilkunde Wunden`, behandlung: halb, ...(beides ? { wunde: anz } : {}) }), nachher: () => setWeg(!0) }),
    !weg && !beides && anz > 0 && jsx(MitspielerHilfe, { h, label: (n) => `Wunde bei ${n} schließen`, daten: () => ({ name: `Heilkunde Wunden`, wunde: anz }), nachher: () => setWeg(!0) }),
  ] });
}
function KatalogWirkung({ wk, zfw, bezahlt = !1, fenster = !1 }) {
  let h = aktHeld.value,
    [eig, setEig] = useState(`KK`),
    [x, setX] = useState(1),
    [fertig, setFertig] = useState([]),
    [vert, setVert] = useState({}),
    [yw, setY] = useState(null),
    [talW, setTal] = useState(``),
    def = EFFEKT_KATALOG[wk.name],
    y = yw ?? def?.zahl2?.start ?? 0,
    talente = Array.isArray(def?.talWahl) ? def.talWahl.filter((n) => n === `beide` ? def.talWahl.every((m) => m === `beide` || h.talente[m]) : h.talente[n]).sort((a, b) => (h.talente[b]?.taw ?? -1) - (h.talente[a]?.taw ?? -1)) : def?.talWahl === `handwerk` ? Object.keys(h.talente).filter((n) => talentDaten.get(n)?.gruppe === `Handwerk`).sort((a, b) => (h.talente[b].taw ?? 0) - (h.talente[a].taw ?? 0)) : [],
    tal = talente.includes(talW) ? talW : (talente[0] ?? ``),
    opt = { p: wk.p, w: zfw, y, eig, tal, taw: h.talente[tal]?.taw ?? 0 },
    k0 = katalogEffekt(wk.name, { ...opt, x }),
    maxX = Math.max(1, k0?.maxWahl ?? 1),
    k = k0?.wahl?.art === `zahl` && x > maxX ? katalogEffekt(wk.name, { ...opt, x: maxX }) : k0;
  if (!k) return null;
  let summeV = Object.values(vert).reduce((a, b) => a + b, 0), restV = (k.maxWahl ?? 0) - summeV;
  if (k.wahl?.art === `verteilen`) for (let [n, v] of Object.entries(vert)) v && (k.mods[n] = (k.mods[n] ?? 0) + v);
  if (k.heil) return jsx(HeilWirkung, { k, zfw, h, p: wk.p, bezahlt, fenster });
  if (k.begleiter) return jsx(BegleiterWirkung, { k, h, p: wk.p, name: wk.name });
  let d = wirkungDauer(k.dauer ? { wd: k.dauer, k: wk.k, p: wk.p } : wk),
    eintrag = () => ({ id: Kn(), name: k.name, rest: d.rest, einheit: d.einheit, mods: k.mods, x2: k.x2, halb: k.halb, sf: k.sf, flags: k.flags, rsSetzen: k.rsSetzen, hinweis: k.hinweis }),
    text = effektText(k),
    begl = h.begleiter ?? [],
    knopf = (id, label, fn) =>
      jsx(`button`, { class: `btn ton`, style: `margin:6px 6px 0 0`, disabled: fertig.includes(id), onClick: () => (fn(), setFertig([...fertig, id])), children: fertig.includes(id) ? mz(`${label} ✓`) : label }, id);
  return jsx(`div`, {
    class: `katalog-wirkung`,
    children: [
      jsx(`div`, { class: `small`, style: `margin-top:8px`, children: [jsx(`b`, { children: `Auf Werte: ` }), text || `keine festen Werte`, ` · ${d.rest} ${d.einheit}`] }),
      k.hinweis && jsx(`div`, { class: `small muted`, style: `margin-top:4px`, children: k.hinweis }),
      k.wahl?.art === `eig` && jsx(`label`, { class: `row`, style: `gap:8px;align-items:center;margin-top:6px`, children: [
        jsx(`span`, { class: `small`, children: `Eigenschaft:` }),
        jsx(`select`, { class: `f`, style: `width:auto`, value: eig, onChange: (e) => setEig(e.target.value), children: EIGENSCHAFTEN.map((n) => jsx(`option`, { value: n, children: n }, n)) }),
      ] }),
      k.wahl?.art === `verteilen` && jsx(`div`, { style: `margin-top:6px`, children: [
        jsx(`div`, { class: `small`, children: `${k.wahl.label}: noch ${restV} von ${k.maxWahl}` }),
        k.wahl.auf.length > 4 && jsx(`select`, { class: `f`, style: `margin-top:4px`, value: ``, onChange: (e) => { let n = e.target.value; n && setVert({ ...vert, [n]: vert[n] ?? 0 }); e.target.value = ``; }, children: [jsx(`option`, { value: ``, children: `Wert hinzufügen …` }), ...k.wahl.auf.filter((n) => !(n in vert)).map((n) => jsx(`option`, { value: n, children: n.replace(/^t:/, ``).replace(/^(at|pa|tp|gs)$/, (s) => s.toUpperCase()) }, n))] }),
        ...(k.wahl.auf.length > 4 ? Object.keys(vert) : k.wahl.auf).map((n) => jsx(`div`, { class: `row`, style: `gap:8px;align-items:center;margin-top:6px`, children: [
          jsx(`span`, { class: `small grow`, children: n.replace(/^t:/, ``).replace(/^(at|pa|tp|gs)$/, (s) => s.toUpperCase()) }),
          jsx(Zaehler, { value: vert[n] ?? 0, min: 0, max: (vert[n] ?? 0) + Math.max(0, restV), onChange: (v) => setVert({ ...vert, [n]: v }) }),
        ] }, n)),
      ] }),
      k.wahl?.art === `zahl` && jsx(`div`, { class: `row`, style: `gap:8px;align-items:center;margin-top:6px`, children: [
        jsx(`span`, { class: `small grow`, children: `${k.wahl.label} (höchstens ${maxX})${k.kostenText ? ` · Kosten: ${k.kostenText}` : ``}` }),
        jsx(Zaehler, { value: Math.min(x, maxX), min: 1, max: maxX, onChange: setX }),
      ] }),
      k.zahl2 && jsx(`div`, { class: `row`, style: `gap:8px;align-items:center;margin-top:6px`, children: [
        jsx(`span`, { class: `small grow`, children: k.zahl2.label }),
        jsx(Zaehler, { value: y, min: 0, max: k.zahl2.max, onChange: setY }),
      ] }),
      k.talWahl && (talente.length
        ? jsx(`label`, { class: `row`, style: `gap:8px;align-items:center;margin-top:6px`, children: [
            jsx(`span`, { class: `small`, children: `Talent:` }),
            jsx(`select`, { class: `f`, "aria-label": `Talent für die Wirkung`, value: tal, onChange: (e) => setTal(e.target.value), children: talente.map((n) => jsx(`option`, { value: n, children: n === `beide` ? `beide (je 2 SR +1)` : `${n} (TaW ${h.talente[n]?.taw ?? 0})` }, n)) }),
          ] })
        : jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: `Kein passendes Talent aktiviert.` })),
      jsx(`div`, { children: [
        k.ziel !== `fremd` && knopf(k.ersetzt ? `ich${x}${tal}` : `ich`, `Auf ${h.name || `mich`} anwenden`, () => heldAendern((t) => {
          t.kampf.effekte = [...(t.kampf.effekte ?? []).filter((z) => !k.ersetzt || z.name !== k.name), eintrag()];
          // zusätzliche AuP kommen auch zum aktuellen Stand dazu
          k.mods.aup && typeof t.energie.aup === `number` && (t.energie.aup += k.mods.aup);
        }, { art: `Effekt`, text: `${k.name}: ${text} (${d.rest} ${d.einheit})` })),
        k.ziel !== `selbst` && begl.map((b) => knopf(b.id, `Auf ${b.name} anwenden`, () => heldAendern((t) => { let z = (t.begleiter ?? []).find((y) => y.id === b.id); z && (z.effekte = [...(z.effekte ?? []), eintrag()]); }, { art: `Effekt`, text: `${k.name} auf ${b.name}: ${text}` }))),
        k.ziel !== `selbst` && jsx(MitspielerHilfe, { h, label: (n) => `Auf ${n} anwenden`, daten: () => ({ name: k.name, eff: eintrag() }) }),
      ] }),
    ],
  });
}

/** 1.166: Wirkungen, für die das Buch keine feste Zahl nennt: Dauer mitzählen und nach Meisterentscheid Werte eintragen */
function FreieWirkung({ wk, text = ``, onMods }) {
  let h = aktHeld.value,
    [auf, setAuf] = useState(!1),
    [mods, setMods] = useState({}),
    [fertig, setFertig] = useState([]),
    d0 = wirkungDauer(wk),
    [rest, setRest] = useState(Math.max(1, d0.rest)),
    [einheit, setEinheit] = useState(d0.einheit);
  if (!h || /augenblicklich|permanent|dauerhaft/i.test(wk.wd ?? ``) || !String(wk.wd ?? ``).trim()) return null;
  let eintrag = () => ({ id: Kn(), name: wk.name, rest, einheit, mods, ...(text ? { hinweis: text.slice(0, 220) } : {}) }),
    kurz = effektKurz({ mods }),
    knopf = (id, label, fn) => jsx(`button`, { class: `btn ton`, style: `margin:6px 6px 0 0`, disabled: fertig.includes(id), onClick: () => (fn(), setFertig([...fertig, id])), children: fertig.includes(id) ? mz(`${label} ✓`) : label }, id),
    log = (n) => ({ art: `Effekt`, text: `${wk.name}${n ? ` auf ${n}` : ``}: ${rest} ${einheit}${kurz ? ` (${kurz})` : ``}` });
  return jsx(`div`, { class: `katalog-wirkung freie-wirkung`, children: [
    jsx(`button`, { type: `button`, class: `klapp`, style: `margin-top:8px`, "aria-expanded": auf, onClick: () => setAuf(!auf), children: [jsx(`span`, { class: `grow`, children: `Wirkung mitzählen` }), jsx(`span`, { class: `small muted`, children: `${rest} ${einheit}${kurz ? ` · ${kurz}` : ``}` }), jsx(`span`, { class: `pf` + (auf ? ` auf` : ``), "aria-hidden": `true`, children: Icon.pfeil })] }),
    auf && jsx(Fragment, { children: [
      jsx(`div`, { class: `small muted`, children: `Das Buch nennt keine feste Zahl. Trage Werte nach Absprache mit dem Meister ein oder zähle nur die Dauer mit.` }),
      jsx(`div`, { class: `row`, style: `gap:8px;align-items:center;margin-top:6px;flex-wrap:wrap`, children: [
        jsx(`span`, { class: `small grow`, style: `flex-basis:60px`, children: `Dauer` }),
        jsx(Zaehler, { value: rest, min: 1, max: 999, onChange: setRest }),
        jsx(`select`, { class: `f`, style: `width:auto`, "aria-label": `Einheit der Dauer`, value: einheit, onChange: (e) => setEinheit(e.target.value), children: [`KR`, `SR`, `Stunden`, `Tage`].map((u) => jsx(`option`, { value: u, children: u }, u)) }),
      ] }),
      jsx(EffektWerte, { mods, onChange: (m) => (setMods(m), onMods?.(m)) }),
      jsx(`div`, { children: [
        knopf(`ich`, `Auf ${h.name || `mich`} anwenden`, () => heldAendern((t) => { t.kampf.effekte = [...(t.kampf.effekte ?? []), eintrag()]; mods.aup && typeof t.energie.aup === `number` && (t.energie.aup += mods.aup); }, log(``))),
        (h.begleiter ?? []).map((b) => knopf(b.id, `Auf ${b.name} anwenden`, () => heldAendern((t) => { let z = (t.begleiter ?? []).find((y) => y.id === b.id); z && (z.effekte = [...(z.effekte ?? []), eintrag()]); }, log(b.name)))),
        jsx(MitspielerHilfe, { h, label: (n) => `Auf ${n} anwenden`, daten: () => ({ name: wk.name, eff: eintrag() }) }),
      ] }),
    ] }),
  ] });
}

// 1.107: Zauber und Liturgien, die Wesen erschaffen (Serpentialis, Schlangenstab) – als Begleiter anlegen
function BegleiterWirkung({ k, h, p = 0, name }) {
  let [fertig, setFertig] = useState(false),
    b = k.begleiter,
    n = Math.max(b.min ?? 1, b.anzahl ? effektFormel(b.anzahl, { p }) : 1),
    wert = (v) => (typeof v === `string` && /[pw]/.test(v) ? effektFormel(v, { p }) : v),
    dauer = k.dauer ? effektFormel(k.dauer.split(` `)[0], { p }) + ` ` + k.dauer.split(` `).slice(1).join(` `) : ``;
  let anlegen = () => {
    heldAendern((t) => {
      let neu = Array.from({ length: n }, (_, i) => ({
        ...begleiterLeer(),
        name: n > 1 ? `${b.name} ${i + 1}` : b.name,
        art: b.art ?? `tier`,
        lepMax: b.lep, lep: b.lep, ini: String(wert(b.ini)), pa: wert(b.pa ?? 0), rs: wert(b.rs ?? 0), mr: String(b.mr ?? ``), gs: String(b.gs ?? ``),
        at: (b.at ?? []).map((a) => ({ n: a.n, dk: a.dk ?? ``, at: wert(a.at), tp: a.tp })),
        notiz: `${name}${dauer ? `, wirkt ${dauer}` : ``}. ${b.notiz ?? ``}`.trim(),
      }));
      t.begleiter = [...(t.begleiter ?? []), ...neu];
    }, { art: `Begleiter`, text: `${name}: ${n} × ${b.name} angelegt` });
    setFertig(true);
  };
  return jsx(`div`, { class: `katalog-wirkung`, children: [
    jsx(`div`, { class: `small`, style: `margin-top:8px`, children: [jsx(`b`, { children: `Erschafft: ` }), `${n} × ${b.name}${dauer ? ` für ${dauer}` : ``}`] }),
    k.hinweis && jsx(`div`, { class: `small muted`, style: `margin-top:4px`, children: k.hinweis }),
    jsx(`button`, { class: `btn ton`, style: `margin-top:6px`, disabled: fertig, onClick: anlegen, children: fertig ? mz(`Als Begleiter angelegt ✓`) : n > 1 ? `${n} Begleiter anlegen` : `Als Begleiter anlegen` }),
  ] });
}

// 1.106: Heilzauber – eingesetzte AsP in LeP umrechnen und auf Held oder Begleiter anwenden
function HeilWirkung({ k, zfw, h, p = 0, bezahlt = !1, fenster = !1 }) {
  let arten = k.heil.arten ?? [[`Wunden`, k.heil.proAsp ?? 1]],
    [art, setArt] = useState(0),
    [asp, setAsp] = useState(Math.min(10, h.energie?.asp ?? 10)),
    [fertig, setFertig] = useState([]),
    faktor = arten[art][1],
    maxLep = k.heil.max ? effektFormel(k.heil.max, { w: zfw }) : 999,
    fest = k.heil.fest ? effektFormel(k.heil.fest, { p, w: zfw }) : k.heil.wunde ? 0 : null,
    lep = fest ?? Math.min(maxLep, Math.floor(asp * faktor)),
    // 1.145: Im Zauberfenster laufen die Kosten allein über „Fertig“, sonst würden sie doppelt abgezogen
    mind = Number(/min\.?\s*(\d+)/.exec(zauberDaten.get(k.name)?.kosten ?? ``)?.[1]) || 0,
    aspKosten = fest == null && !bezahlt && !fenster ? asp : 0,
    begl = h.begleiter ?? [],
    werte = berechneWerte(h),
    knopf = (id, label, fn) => jsx(`button`, { class: `btn ton`, style: `margin:6px 6px 0 0`, disabled: fertig.includes(id) || !lep, onClick: () => (fn(), setFertig([...fertig, id])), children: fertig.includes(id) ? mz(`${label} ✓`) : label }, id);
  useEffect(() => {
    fest == null && !bezahlt && fenster && (wirkungKostenNeu.value = { asp: Math.max(mind, asp) });
  }, [asp]);
  return jsx(`div`, { class: `katalog-wirkung`, children: [
    lep > 0 && jsx(`div`, { class: `wuerfel mit-symbol`, children: jsx(SymbolBild, { art: `heil`, wert: lep, lbl: `LeP`, ohneText: !0 }) }),
    fest != null ? jsx(`div`, { class: `small`, style: `margin-top:8px`, children: [jsx(`b`, { children: `Heilung: ` }), `${lep} LeP`] }) : jsx(`div`, { class: `small`, style: `margin-top:8px`, children: [jsx(`b`, { children: `Heilung: ` }), `${faktor === 1 ? `1 LeP je AsP` : faktor < 1 ? `1 LeP je ${Math.round(1 / faktor)} AsP` : `${faktor} LeP je AsP`}${k.heil.max ? `, höchstens ${maxLep} LeP (ZfW ${zfw})` : ``}`] }),
    fest == null && arten.length > 1 && jsx(`select`, { class: `f`, style: `margin-top:6px`, value: art, onChange: (e) => setArt(Number(e.target.value)), children: arten.map((a, i) => jsx(`option`, { value: i, children: a[0] }, i)) }),
    fest == null && jsx(`div`, { class: `row`, style: `gap:8px;align-items:center;margin-top:6px`, children: [jsx(`span`, { class: `small grow`, children: `Eingesetzte AsP → ${lep} LeP` }), jsx(Zaehler, { value: asp, min: 1, max: 99, onChange: setAsp })] }),
    k.hinweis && jsx(`div`, { class: `small muted`, style: `margin-top:4px`, children: k.hinweis }),
    // 1.107: Wunden schließen (Wundsegen)
    k.heil.wunde && jsx(`div`, { children: (h.wunden ?? []).some((x) => x > 0)
      ? (h.wunden ?? []).map((x, i) => x > 0 && knopf(`w${i}`, `Wunde ${ZONEN[i]} schließen (${x})`, () => heldAendern((t) => { t.wunden[i] = Math.max(0, t.wunden[i] - 1); }, { art: `Heilung`, text: `${k.name}: eine Wunde (${ZONEN[i]}) geschlossen` })))
      : jsx(`div`, { class: `small muted`, style: `margin-top:4px`, children: `${h.name || `Der Held`} hat keine Wunden. Bei anderen über die Knöpfe unten.` }) }),
    k.heil.wunde && jsx(MitspielerHilfe, { h, label: (n) => `Wunde bei ${n} schließen`, daten: () => ({ name: k.name, wunde: !0 }) }),
    !k.heil.wunde && jsx(`div`, { children: [
      k.ziel !== `fremd` && knopf(`ich`, `${h.name || `Mich`} heilen (+${lep} LeP${aspKosten ? `, −${aspKosten} AsP` : ``})`, () => heldAendern((t) => { J(t, `lep`, Math.min(lep, Math.max(0, werte.lepMax - werte.lep))); aspKosten && J(t, `asp`, -aspKosten); }, { art: `Heilung`, text: `${k.name}: +${lep} LeP${aspKosten ? `, −${aspKosten} AsP` : ``}` })),
      k.ziel !== `selbst` && begl.map((b) => knopf(b.id, `${b.name} heilen (+${lep} LeP)`, () => heldAendern((t) => { let z = (t.begleiter ?? []).find((y) => y.id === b.id); z && (z.lep = Math.min(z.lepMax ?? 999, (z.lep ?? z.lepMax ?? 0) + lep)); aspKosten && J(t, `asp`, -aspKosten); }, { art: `Heilung`, text: `${k.name} auf ${b.name}: +${lep} LeP${aspKosten ? `, −${aspKosten} AsP` : ``}` }))),
      k.ziel !== `selbst` && jsx(MitspielerHilfe, { h, sperre: !lep, label: (n) => `${n} heilen (+${lep} LeP)`, daten: () => ({ name: k.name, lep }), nachher: () => aspKosten && heldAendern((t) => J(t, `asp`, -aspKosten), { art: `Heilung`, text: `${k.name}: −${aspKosten} AsP` }) }),
      k.ziel === `fremd` && !begl.length && jsx(`div`, { class: `small muted`, style: `margin-top:4px`, children: `Heilt andere: LeP beim Ziel eintragen, die AsP zieht „Fertig“ ab.` }),
    ] }),
  ] });
}

// 1.99: Nach gelungener Beschwörung das Wesen wählen und als Begleiter anlegen
function BeschwoerungWahl({ name, p }) {
  let bw = beschwoerungWesen(name),
    [auf, setAuf] = useState(!1),
    [fertig, setFertig] = useState(null);
  if (!bw) return null;
  let anlegen = (b) => {
    let notiz = `Beschworen mit ${name} (ZfP* ${p})` + (b.notiz ? ` · ${b.notiz}` : ``);
    // 1.102: SF Elementarist – AE beschworener Elementare +5 (Geist) / +10 (Dschinn) / +20 (Meister), EG S. 142
    let h0 = aktHeld.value;
    if (h0?.sf?.Elementarist && b.art === `elementar`) {
      let plus = /meister/i.test(b.wesen ?? b.name) ? 20 : /dschinn/i.test(b.wesen ?? b.name) ? 10 : 5;
      b = { ...b, aspMax: (b.aspMax ?? 0) + plus, asp: (b.asp ?? 0) + plus };
      notiz += ` · Elementarist: AE +${plus}`;
    }
    heldAendern((h) => {
      h.begleiter = [...(h.begleiter ?? []), { ...b, notiz }];
    }, { art: `Begleiter`, text: `${b.name} beschworen (${name})` });
    setFertig(b.name), setAuf(!1);
  };
  return jsx(`div`, {
    class: `beschwoerung`,
    children: fertig
      ? jsx(`div`, { class: `small`, children: [jsx(`b`, { children: fertig }), ` ist jetzt dein Begleiter – Werte und LeP unter Menü → Begleiter.`] })
      : [
          jsx(`div`, { class: `row`, style: `gap:8px;align-items:center;flex-wrap:wrap`, children: [
            jsx(`span`, { class: `small grow`, children: [`Beschworen: `, jsx(`b`, { children: bw.text })] }),
            bw.eigen
              ? jsx(`button`, { class: `btn ton`, onClick: () => anlegen({ ...begleiterLeer(), name: bw.eigen, art: name === `Krähenruf` ? `tier` : `feenwesen` }), children: `Als Begleiter anlegen` })
              : jsx(`button`, { class: `btn ton`, "aria-expanded": auf, onClick: () => setAuf(!auf), children: auf ? `Auswahl schließen` : `Wesen wählen` }),
          ] }),
          auf && jsx(`div`, { style: `margin-top:8px`, children: jsx(WesenWahl, { arten: BEGLEITER_ARTEN, nur: bw.nur, onWahl: (w) => anlegen(begleiterAusWesen(w)) }) }),
        ],
  });
}

function WirkungBlock({ w }) {
  let [anzahl, setAnzahl] = useState(w.sonder?.anzahl ? (w.anzahl ?? Math.max(1, w.teile.find((x) => x.wuerfel?.length)?.wuerfel.length ?? 1)) : null),
    [wk, setWk] = useState(w),
    [gestartet, setGestartet] = useState(!1),
    h = aktHeld.value,
    zfw = h?.zauber?.[w.name]?.zfw ?? 0,
    mods = Object.keys(wk.mods ?? {}).length > 0;
  return jsx(`div`, {
    class: `wirkung-block`,
    children: [
      jsx(`div`, { class: `wirkung-kopf`, children: [`Wirkung `, jsx(`span`, { class: `small muted`, children: [`(${wk.k} ${wk.p})`] })] }),
      jsx(`div`, { class: `wirkung-text`, children: wk.teile.map((x, i) => (x.t !== void 0 ? x.t : jsx(`b`, { class: `wirkung-wert` + (x.art ? ` art` : ``), title: `${x.expr}${x.wuerfel?.length ? ` – Würfel ${x.wuerfel.join(`, `)}` : ``}`, children: [x.wert, x.wuerfel?.length ? jsx(`small`, { children: [` (${x.expr}: ${x.wuerfel.join(`+`)})`] }) : null] }, i))) }),
      jsx(BeschwoerungWahl, { name: w.name, p: wk.p }),
      wk.abstand && jsx(`div`, { class: `wirkung-abstand`, children: [jsx(`div`, { class: `small muted`, children: `Schaden nach Abstand vom Zentrum (LC S. 124):` }), jsx(`div`, { class: `row`, style: `gap:6px;flex-wrap:wrap`, children: wk.abstand.map((a) => jsx(`span`, { class: `chip`, children: [a.schritt === 1 ? `bis 1 Schritt` : `${a.schritt} Schritt`, `: `, jsx(`b`, { children: [a.tp, ` TP`] })] }, a.schritt)) })] }),
      w.name === `Zorn der Elemente` && jsx(Fragment, { children: [
        jsx(`label`, { class: `fl`, children: `Element` }),
        jsx(`div`, { class: `chips`, children: Object.keys(ELEMENT_NEBEN).map((x) => jsx(`button`, { type: `button`, class: `chip` + (wk.element === x ? ` on` : ``), "aria-pressed": wk.element === x, onClick: () => ((w.element = x), (w.neben = ELEMENT_NEBEN[x](w.schaden[0]?.wert ?? 0)), setWk({ ...wk, element: x, neben: w.neben })), children: x }, x)) }),
      ] }),
      wk.neben && jsx(`div`, { class: `small`, style: `margin-top:6px`, children: [jsx(`b`, { children: `Elementare Nebenwirkung (LC S. 123): ` }), wk.neben] }),
      wk.kosten && jsx(`div`, { class: `small`, style: `margin-top:6px`, children: [jsx(`b`, { children: `Kosten: ` }), wk.kosten.zeilen.join(`, `), w.name === `Fulminictus Donnerkeil` ? ` (höchstens so viele SP, wie AsP vorhanden sind)` : ``, wk.kosten.lep || wk.kosten.ersch ? ` – LeP und Erschöpfung werden mit dem AsP-Abzug unten abgebucht.` : ``] }),
      w.sonder?.anzahl && jsx(`div`, { class: `small`, style: `margin-top:8px`, children: w.sonder.einsatz ? w.sonder.einsatz(zfw) : `Eingesetzte Würfel (vor der Probe angesagt, höchstens ZfW ${zfw}):` }),
      w.sonder?.anzahl && jsx(`div`, { class: `row`, style: `gap:8px;align-items:center;margin-top:4px`, children: [
        jsx(Zaehler, { value: anzahl, min: 1, max: w.sonder.max ? w.sonder.max(zfw) : Math.max(1, zfw), onChange: setAnzahl }),
        jsx(`button`, { class: `btn ton`, onClick: () => { let n = { ...wirkungAuswerten(``, { k: w.k, p: w.p, w: zfw, name: w.name, anzahl }), name: w.name, wd: w.wd }; n.kosten = kostenAuswerten(``, n); w.kosten = n.kosten; w.schaden = n.schaden; w.neben = n.neben; w.teile = n.teile; setWk(n); wirkungKostenNeu.value = n.kosten; }, children: w.sonder.knopf ?? `Schaden würfeln` }),
      ] }),
      wk.katalog && h && jsx(KatalogWirkung, { wk, zfw: wk.wert || zfw, fenster: !0 }),
      // Werte aus der freien Wirkung gehen beim Senden auch an den Gegner (w.mods liest das Zauberfenster)
      !wk.katalog && !mods && !beschwoerungWesen(w.name) && !wk.schaden?.length && jsx(FreieWirkung, { wk, text: wk.teile.map((x) => x.t ?? x.wert).join(``), onMods: (m) => (w.mods = m) }),
      !wk.katalog && mods && h && jsx(`button`, {
        class: `btn ton`,
        style: `margin-top:8px`,
        disabled: gestartet,
        onClick: () => {
          let d = wirkungDauer(wk);
          heldAendern((t) => { t.kampf.effekte = [...(t.kampf.effekte ?? []), { id: Kn(), name: wk.name, rest: d.rest, einheit: d.einheit, mods: wk.mods }]; }, { art: `Effekt`, text: `${wk.name}: ${d.rest} ${d.einheit} (${effektKurz({ mods: wk.mods })})` });
          setGestartet(!0);
        },
        children: gestartet ? mz(`Als Effekt gestartet ✓`) : `Als laufenden Effekt starten (${effektKurz({ mods: wk.mods })})`,
      }),
    ],
  });
}

export {
  SeitenKopf,
  KopfKnopf,
  reitenInKampf,
  VNWahl,
  gespannWaffe,
  FokusFalle,
  HeilkundeFolge,
  wundenSchliessen,
  KatalogWirkung,
  FreieWirkung,
  zauberVariante,
  InfoI,
  WirkungBlock,
  wirkungDauer,
  SymbolBild,
  schadenSymbol,
  wirkungKurz,
  EffektWerte,
  effektKurz,
  effHinweis,
  WikiLink,
  wikiUrl,
  Dr,
  Or,
  kr,
  useScrollSperre,
  ScrollSperre,
  Sheet,
  Zaehler,
  SchalterFeld,
  G,
  Suchfeld,
  Lr,
  kulturFarbe,
  _wn,
  profFarbe,
  vnFarbe,
  sfPruefen,
  sfFarbe,
  FarbLegende,
  Br,
  spaetKosten,
  spaetBegabung,
  SpaetKnopf,
  SpaetSheet,
  Klappkarte,
  kampftalentWerte,
  Zr,
  nahkampfWerte,
  fernkampfWerte,
  gi,
  vi,
  yi,
  initiativeWurf,
  Ti,
  Ei,
  Ni,
  zi,
  ta,
  ra,
  oa,
  sa,
  probe3W20,
  kraftfokus,
  talentProbe,
  va,
  ya,
  Fa,
  SEFFER_WAHL,
  Ra,
  Ja,
  to,
  ro,
  ao,
  oo,
  so,
  fo,
  po,
  ModWahl,
  _o,
  vo,
  yo,
  wurfArt,
  wurfVibrieren,
  WurfErgebnis,
  istIkosaeder,
};
