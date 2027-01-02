import { ZahlFeld } from './start.js';
import { anz } from '../kern/text.js';
import { gegnerWundenAn, wundAbzug } from '../kern/gegner.js';
import { nm as Fussnote } from './einstellungen.js';
import { effektRahmen } from '../kern/zustand.js';
import { regelAn } from '../kern/werte.js';
import { liturgieDaten, sfDaten } from '../kern/werte.js';
import { xa as REPS, Sa as REP_NAMEN } from '../kern/proben.js';
import { TierAusbildung } from './tierausbildung.js';
import { kopieren } from './einmal.js';
import { MenueText } from './einstellungen.js';
import { SICHT_WAS } from '../app.js';
import { KopfKnopf, SeitenKopf } from './bausteine.js';
import { notizOffen } from '../app.js';
// Herdfeuer – Oberfläche: meister (seit 1.93.4 aus app.js ausgelagert)
import { sheetZurueck } from '../app.js';
import { ap, Gf } from '../app.js';
import { FokusFalle } from './bausteine.js';
import { GegnerForm } from './party.js';
import { tpZerlegen } from '../kern/gegner.js';
import { wesenIni } from '../kern/wesen.js';
import { GeraetWache } from './einmal.js';
import { mz } from '../zeichen.js';
import { effektText } from '../kern/magie.js';
import { beglOffen } from './begleiterkampf.js';
import { kampfGegner } from './heldangriff.js';
import { HeldAngriffRuf, KampfStartWache } from './gegnerkampf.js';
import {
  AV_MONATE,
  AV_WOCHE,
  Fragment,
  Icon,
  KLANG,
  KLANG_PUFFER,
  KLANG_SZENEN,
  LAGE_HAEUFIG,
  MEISTER_PORTRAIT,
  MeisterEinstellungen,
  MenueEinstellungen,
  MenueFuss,
  NSC_AUGEN,
  NSC_BERUF,
  NSC_BERUF_M,
  NSC_BERUF_W,
  NSC_EIGENART,
  NSC_FELDER,
  NSC_HAAR,
  NSC_HERKUNFT,
  NSC_KEY,
  NSC_MOTIV,
  NSC_STATUR,
  UEBERGABE_ZEICHEN,
  _rastGesehen,
  aktHeld,
  alleHelden,
  erholungGlobal,
  heldAendern,
  heldLoeschenId,
  heldWerte,
  hr,
  impIndex,
  impKatIndex,
  istMeister,
  jsx,
  klangAktiv,
  klangDateiSpielt,
  klangDateien,
  klangDb,
  klangLaut,
  klangPause,
  letzterWurf,
  meisterMenue,
  meisterNotiz,
  meisterProfilOffen,
  meisterRecht,
  meisterSicht,
  meldungAktuell,
  modusSetzen,
  nscListe,
  partyDaten,
  partyServer,
  partySitzung,
  schirmBereich,
  schirmOffen,
  schirmSuche,
  sheetSchliessen,
  sitzungsLog,
  sitzungsSchluessel,
  useEffect,
  useRef,
  useState,
  xr,
  zeigeMeldung,
  ziehe,
  tischReiter,
} from '../app.js';
import {
  WESEN,
} from '../daten/bestiarium.js';
import {
  SCHIRM,
} from '../daten/meisterschirm.js';
import {
  J,
  _i,
} from '../kern/kampf.js';
import {
  Y,
} from '../kern/proben.js';
import {
  EIGENSCHAFTEN,
  Kn,
  Xt,
  or,
} from '../kern/werte.js';
import {
  BEGLEITER_ARTEN,
  WESEN_ART,
  begleiterAusWesen,
  begleiterLeer,
  wesenKurz,
  wesenZahl,
} from '../kern/wesen.js';
import {
  G,
  Klappkarte,
  Or,
  SchalterFeld,
  ScrollSperre,
  Sheet,
  Zaehler,
  EffektWerte,
  effektKurz,
  InfoI,
} from './bausteine.js';
import {
  BildBubble,
} from './bilder.js';
import {
  FehlerSeite,
  notizKopf,
} from './einstellungen.js';
import {
  ErholungSheet,
} from './held.js';
import {
  HilfeSeite,
  KontoSeite,
} from './konto.js';
import {
  meisterNotizSetzen,
} from './notizen.js';
import { geteilt,
  Cd,
  PartySeite,
  Spieltisch,
  avDatumText,
  avFeiertage,
  avTagIndex,
  avTageImMonat,
  avWeiter,
  avWochentag,
  kalenderDaten,
  kalenderSetzen,
  meineUid,
  aktiverTischReiter,
  tischReiterListe,
  useBreit,
} from './party.js';
import {
  BelohnungVerlauf,
  EinrichtungsAssistent,
  KontoZeile,
  MeisterNotizSheet,
  MeisterOhneParty,
} from './start.js';
import {
  Avatar,
  AvatarMitStatus,
} from './status.js';

/** 1.172: Tage zwischen zwei aventurischen Daten zählen */
function TageZaehlen({ k }) {
  let [von, setVon] = useState(null),
    [bis, setBis] = useState(null),
    a = von ?? { j: k.j, m: k.m, t: k.t },
    b = bis ?? { j: k.j, m: k.m, t: k.t },
    diff = avTagIndex(b.j, b.m, b.t) - avTagIndex(a.j, a.m, a.t),
    n = Math.abs(diff),
    wochen = Math.floor(n / 7),
    fehlt = !a.j || !b.j,
    datum = (titel, d, set) =>
      jsx(`fieldset`, { class: `tage-datum`, children: [
        jsx(`legend`, { class: `fl`, children: titel }),
        jsx(`select`, { class: `f`, "aria-label": `${titel}: Tag`, value: d.t, onChange: (e) => set({ ...d, t: +e.target.value }), children: Array.from({ length: avTageImMonat(d.m) }, (_, i) => jsx(`option`, { value: i + 1, children: `${i + 1}.` }, i)) }),
        jsx(`select`, { class: `f`, "aria-label": `${titel}: Monat`, value: d.m, onChange: (e) => set({ ...d, m: +e.target.value, t: Math.min(d.t, avTageImMonat(+e.target.value)) }), children: AV_MONATE.map(([x], i) => jsx(`option`, { value: i, children: x }, x)) }),
        jsx(ZahlFeld, { label: `${titel}: Jahr BF`, platz: `Jahr`, wert: d.j, ganz: !0, onChange: (j) => set({ ...d, j }) }),
      ] });
  return jsx(`div`, { class: `card tage-zaehlen`, children: [
    jsx(`h2`, { children: `Tage zählen` }),
    datum(`Starttag`, a, setVon),
    datum(`Endtag`, b, setBis),
    jsx(`div`, { class: `tage-ergebnis`, role: `status`, children: fehlt
      ? jsx(`div`, { class: `small muted`, children: `Trage bei beiden Tagen das Jahr ein.` })
      : [
          jsx(`div`, { class: `wert`, children: anz(n, `Tag`, `Tage`) }),
          jsx(`div`, { class: `small muted`, children: [
            diff < 0 ? `Der Endtag liegt vor dem Starttag. ` : ``,
            n >= 7 ? `Das ${wochen === 1 ? `ist` : `sind`} ${anz(wochen, `Woche`, `Wochen`)}${n % 7 ? ` und ${anz(n % 7, `Tag`, `Tage`)}` : ``}. ` : ``,
            `Start- und Endtag mitgezählt: ${anz(n + 1, `Tag`, `Tage`)}.`,
          ].join(``) }),
        ] }),
  ] });
}

function Kalender() {
  let k = kalenderDaten(),
    meister = istMeister.value,
    [ansicht, setAnsicht] = useState(null),
    [wahl, setWahl] = useState(null),
    [text, setText] = useState(``),
    [einst, setEinst] = useState(!1),
    [vj, vm] = ansicht ?? [k.j, k.m],
    tage = avTageImMonat(vm),
    erster = avWochentag(k, vj, vm, 1),
    ereig = (j, m, t) => Object.entries(k.ereignisse).filter(([, e]) => e && e.j === j && e.m === m && e.t === t),
    blaettern = (d) => {
      let m = vm + d,
        j = vj;
      (m < 0 && ((m = 12), j--), m > 12 && ((m = 0), j++), setAnsicht([j, m]), setWahl(null));
    },
    heute = (t) => vj === k.j && vm === k.m && t === k.t,
    zellen = [];
  for (let i = 0; i < erster; i++) zellen.push(jsx(`span`, { class: `kal-leer` }, `l` + i));
  for (let t = 1; t <= tage; t++) {
    let f = avFeiertage(k, vj, vm, t),
      ev = ereig(vj, vm, t);
    zellen.push(
      jsx(`button`, {
        type: `button`,
        class: `kal-tag` + (heute(t) ? ` heute` : ``) + (f.length ? ` fest` : ``) + (wahl === t ? ` gewaehlt` : ``) + (vm === 12 ? ` namenlos` : ``),
        "aria-label": `${avDatumText(k, vj, vm, t)}${f.length ? `, ` + f.map((x) => x.n).join(`, `) : ``}${ev.length ? `, ${anz(ev.length, `Ereignis`, `Ereignisse`)}` : ``}`,
        onClick: () => setWahl(wahl === t ? null : t),
        children: [jsx(`b`, { children: t }), jsx(`span`, { class: `kal-punkte`, children: [f.length > 0 && jsx(`i`, { class: `p-fest` }), ev.length > 0 && jsx(`i`, { class: `p-ev` })] })],
      }, t),
    );
  }
  let kommend = [];
  for (let n = 0, [j, m, t] = [k.j, k.m, k.t]; n < 45 && kommend.length < 5; n++, [j, m, t] = avWeiter(j, m, t)) {
    for (let f of avFeiertage(k, j, m, t)) kommend.length < 5 && kommend.push({ d: [j, m, t], n: f.n, b: f.b, n0: n });
    for (let [, e] of ereig(j, m, t)) kommend.length < 5 && kommend.push({ d: [j, m, t], n: e.text, b: `Ereignis`, ev: !0, n0: n });
  }
  return jsx(Fragment, { children: [jsx(`div`, {
    class: `card kalender`,
    children: [
      jsx(`div`, {
        class: `kal-heute`,
        children: [
          jsx(`div`, { class: `small muted`, children: `Heute in Aventurien` }),
          jsx(`div`, { class: `kal-heute-datum`, children: avDatumText(k, k.j, k.m, k.t) }),
          jsx(`div`, { class: `small muted`, children: `${k.j - 993} Hal · ${AV_MONATE[k.m][1]}` }),
          meister &&
            jsx(`div`, {
              class: `row`,
              style: `gap:6px;margin-top:10px;flex-wrap:wrap`,
              children: [
                jsx(`button`, { class: `btn ton`, onClick: () => kalenderSetzen(``, { ...k, ...Object.fromEntries([`j`, `m`, `t`].map((x, i) => [x, avWeiter(k.j, k.m, k.t, -1)[i]])) }), children: `Vorheriger Tag` }),
                jsx(`button`, { class: `btn`, onClick: () => kalenderSetzen(``, { ...k, ...Object.fromEntries([`j`, `m`, `t`].map((x, i) => [x, avWeiter(k.j, k.m, k.t, 1)[i]])) }), children: `Nächster Tag` }),
                jsx(`button`, { class: `btn ton`, onClick: () => setEinst(!einst), children: einst ? `Fertig` : `Datum einstellen` }),
              ],
            }),
          !meister && jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: `Das Datum stellt der Meister ein. Leitest du die Runde, wechsle unter „Mehr“ mit „Als Meister leiten“.` }),
          meister &&
            einst &&
            jsx(`div`, {
              class: `kal-einst`,
              children: [
                jsx(`div`, {
                  class: `row`,
                  style: `gap:8px;flex-wrap:wrap`,
                  children: [
                    jsx(`div`, { class: `grow`, style: `flex-basis:170px`, children: [jsx(`label`, { class: `fl`, children: `Jahr (BF)` }), jsx(Zaehler, { value: k.j, min: -2000, max: 3000, onChange: (v) => kalenderSetzen(`j`, v) })] }),
                    jsx(`div`, { class: `grow`, style: `flex-basis:170px`, children: [jsx(`label`, { class: `fl`, children: `Tag` }), jsx(Zaehler, { value: k.t, min: 1, max: avTageImMonat(k.m), onChange: (v) => kalenderSetzen(`t`, v) })] }),
                  ],
                }),
                jsx(`label`, { class: `fl`, children: `Monat` }),
                jsx(`select`, { class: `f`, value: k.m, onChange: (e) => kalenderSetzen(``, { ...k, m: +e.target.value, t: Math.min(k.t, avTageImMonat(+e.target.value)) }), children: AV_MONATE.map(([n, l], i) => jsx(`option`, { value: i, children: `${n}${i < 12 ? ` (${l})` : ``}` }, i)) }),
                jsx(`label`, { class: `fl`, children: `Wochentag von heute` }),
                jsx(`select`, {
                  class: `f`,
                  value: avWochentag(k, k.j, k.m, k.t),
                  onChange: (e) => {
                    let soll = +e.target.value,
                      ist = (((avTagIndex(k.j, k.m, k.t)) % 7) + 7) % 7;
                    kalenderSetzen(`wt`, (((soll - ist) % 7) + 7) % 7);
                  },
                  children: AV_WOCHE.map((w, i) => jsx(`option`, { value: i, children: w }, w)),
                }),
                jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: `Die Woche läuft durchgehend weiter. Passt der Wochentag nicht zu eurem Abenteuer, stell ihn hier einmal richtig ein.` }),
              ],
            }),
        ],
      }),
      jsx(`div`, {
        class: `kal-kopf`,
        children: [
          jsx(`button`, { class: `icon-btn`, "aria-label": `vorheriger Monat`, onClick: () => blaettern(-1), children: mz(`‹`) }),
          jsx(`div`, { class: `grow`, style: `text-align:center`, children: [jsx(`b`, { children: AV_MONATE[vm][0] }), vm < 12 && jsx(`span`, { class: `small muted`, children: ` · ${AV_MONATE[vm][1]}` }), jsx(`div`, { class: `small muted`, children: `${vj} BF` })] }),
          jsx(`button`, { class: `icon-btn`, "aria-label": `nächster Monat`, onClick: () => blaettern(1), children: mz(`›`) }),
        ],
      }),
      ansicht && (vj !== k.j || vm !== k.m) && jsx(`button`, { class: `btn txt block`, onClick: () => (setAnsicht(null), setWahl(null)), children: `Zurück zu heute` }),
      jsx(`div`, { class: `kal-woche`, children: AV_WOCHE.map((w) => jsx(`span`, { title: w, children: w.slice(0, 2) }, w)) }),
      jsx(`div`, { class: `kal-raster`, children: zellen }),
      wahl &&
        jsx(`div`, {
          class: `kal-detail`,
          children: [
            jsx(`b`, { children: avDatumText(k, vj, vm, wahl) }),
            ...avFeiertage(k, vj, vm, wahl).map((f, i) => jsx(`div`, { class: `kal-eintrag fest`, children: [jsx(`span`, { children: f.n }), f.b && jsx(`span`, { class: `small muted`, children: f.b })] }, `f` + i)),
            ...ereig(vj, vm, wahl).map(([id, e]) =>
              jsx(`div`, {
                class: `kal-eintrag ev`,
                children: [jsx(`span`, { class: `grow`, children: e.text }), meister && jsx(`button`, { class: `btn txt`, "aria-label": `Ereignis löschen`, onClick: () => kalenderSetzen(`ereignisse/${id}`, null), children: mz(`✕`) })],
              }, id),
            ),
            !avFeiertage(k, vj, vm, wahl).length && !ereig(vj, vm, wahl).length && jsx(`div`, { class: `small muted`, children: `Kein Feiertag, kein Ereignis.` }),
            meister &&
              jsx(`div`, {
                class: `row`,
                style: `gap:6px;margin-top:8px`,
                children: [
                  jsx(`input`, { class: `f grow`, value: text, placeholder: `Ereignis, z. B. Ankunft in Gareth`, onInput: (e) => setText(e.target.value), onKeyDown: (e) => e.key === `Enter` && text.trim() && (kalenderSetzen(`ereignisse/e${Date.now().toString(36)}`, { j: vj, m: vm, t: wahl, text: text.trim() }), setText(``)) }),
                  jsx(`button`, { class: `btn`, disabled: !text.trim(), onClick: () => (kalenderSetzen(`ereignisse/e${Date.now().toString(36)}`, { j: vj, m: vm, t: wahl, text: text.trim() }), setText(``)), children: `+` }),
                ],
              }),
            meister && !heute(wahl) && jsx(`button`, { class: `btn ton block`, style: `margin-top:8px`, onClick: () => kalenderSetzen(``, { ...k, j: vj, m: vm, t: wahl }), children: `Als heutiges Datum setzen` }),
          ],
        }),
      kommend.length > 0 &&
        jsx(`div`, {
          class: `kal-kommend`,
          children: [
            jsx(`div`, { class: `hud-unter`, children: `Demnächst` }),
            ...kommend.map((x, i) =>
              jsx(`div`, {
                class: `kal-eintrag` + (x.ev ? ` ev` : ` fest`),
                children: [jsx(`span`, { class: `grow`, children: [x.n, x.b && !x.ev && jsx(`span`, { class: `small muted`, children: ` · ${x.b}` })] }), jsx(`span`, { class: `small muted`, style: `white-space:nowrap`, children: x.n0 === 0 ? `heute` : x.n0 === 1 ? `morgen` : `in ${x.n0} Tagen` })],
              }, i),
            ),
          ],
        }),
      jsx(`div`, { class: `kal-legende small muted`, children: [jsx(`i`, { class: `p-fest` }), ` Feiertag `, jsx(`i`, { class: `p-ev` }), ` Ereignis des Meisters`] }),
    ],
  }, `kal`), jsx(TageZaehlen, { k }, `tage`)] });
}

// --- 1.52: Lagebild – wer ist wo am stärksten, wer schwächelt ---
function lageWerte(liste) {
  let m = {};
  for (let x of liste ?? []) {
    let r = String(x).match(/^(.*?)\s+(-?\d+)(?:\s*\((.*)\))?$/);
    r && (m[r[1].trim()] = +r[2]);
  }
  return m;
}

function LageZelle({ v, max, min, von }) {
  return jsx(`td`, { class: `lage-z` + (v === void 0 ? ` leer` : max !== min && v === max ? ` best` : max !== min && v === min ? ` schwach` : ``), children: v === void 0 ? `–` : von ? [v, jsx(`small`, { class: `muted`, children: ` / ${von}` })] : v });
}

function LageTabelle({ titel, zeilen, helden, suche }) {
  let rows = zeilen.filter(([n]) => !suche || n.toLowerCase().includes(suche.toLowerCase()));
  if (!rows.length) return null;
  return jsx(`section`, {
    class: `lage-block`,
    children: [
      jsx(`h4`, { children: titel }),
      jsx(`div`, {
        class: `lage-scroll`,
        children: jsx(`table`, {
          class: `lage-tab`,
          children: [
            jsx(`thead`, { children: jsx(`tr`, { children: [jsx(`th`, { children: `` }), ...helden.map((h) => jsx(`th`, { title: h.name, children: h.kurz }, h.id))] }) }),
            jsx(`tbody`, {
              children: rows.map(([n, vals, inv, von]) => {
                let zahlen = vals.filter((v) => v !== void 0),
                  max = Math.max(...zahlen),
                  min = Math.min(...zahlen);
                inv && ([max, min] = [min, max]);
                return jsx(`tr`, { children: [jsx(`th`, { scope: `row`, children: n }), ...vals.map((v, i) => jsx(LageZelle, { v, max, min, von: von?.[i] }, i))] }, n);
              }),
            }),
          ],
        }),
      }),
    ],
  });
}

function Lagebild({ mitglieder: mit, eigeneId: _eig }) {
  let meister = istMeister.value,
    [suche, setSuche] = useState(``),
    [nurHaeufig, setNurHaeufig] = useState(!0),
    ids = Object.keys(mit ?? {}).sort((a, b) => (mit[a].held || ``).localeCompare(mit[b].held || ``)),
    anteil = (v, m) => (m ? Math.max(0, Math.min(1, v / m)) : null),
    warn = [];
  for (let id of ids) {
    let m = mit[id],
      n = m.held || `?`,
      lp = anteil(m.lep, m.lepMax),
      au = anteil(m.aup, m.aupMax),
      wz = (m.wundenZonen ?? []).reduce((s, x) => s + (x || 0), 0) || m.wunden || 0;
    (lp !== null && lp <= 0.25 && warn.push([`krit`, `${n}: nur noch ${m.lep} von ${m.lepMax} LeP`]),
      au !== null && au <= 0.25 && warn.push([`warn`, `${n}: erschöpft (${m.aup} von ${m.aupMax} AuP)`]),
      m.aspMax && anteil(m.asp, m.aspMax) <= 0.2 && warn.push([`info`, `${n}: kaum Astralenergie (${m.asp}/${m.aspMax})`]),
      m.kapMax && anteil(m.kap, m.kapMax) <= 0.2 && warn.push([`info`, `${n}: kaum Karmaenergie (${m.kap}/${m.kapMax})`]),
      wz >= 2 && warn.push([wz >= 3 ? `krit` : `warn`, `${n}: ${wz} Wunden`]),
      (m.zustaende ?? []).length && warn.push([`info`, `${n}: ${(m.zustaende ?? []).join(`, `)}`]));
  }
  if (!ids.length) return jsx(`div`, { class: `card leer`, children: `Noch keine Helden in der Party – lade deine Spieler unter Mehr → Party über Code oder QR-Code ein.` });
  let helden = ids.map((id) => ({ id, name: mit[id].held || `?`, kurz: ((x) => (x[0].length > 12 ? x[0].slice(0, 11) + `…` : x[0]) + (/^\(\d+\)$/.test(x.at(-1)) ? ` ${x.at(-1)}` : ``))((mit[id].held || `?`).split(/\s+/)) })),
    energie = [
      [`LeP`, ids.map((id) => mit[id].lep), !1, ids.map((id) => mit[id].lepMax)],
      [`AuP`, ids.map((id) => mit[id].aup), !1, ids.map((id) => mit[id].aupMax)],
      ...(ids.some((id) => mit[id].aspMax) ? [[`AsP`, ids.map((id) => (mit[id].aspMax ? mit[id].asp : void 0)), !1, ids.map((id) => mit[id].aspMax)]] : []),
      ...(ids.some((id) => mit[id].kapMax) ? [[`KaP`, ids.map((id) => (mit[id].kapMax ? mit[id].kap : void 0)), !1, ids.map((id) => mit[id].kapMax)]] : []),
      [`INI`, ids.map((id) => (typeof mit[id].ini == `number` ? mit[id].ini : void 0))],
      ...(gegnerWundenAn() ? [[`Wunden`, ids.map((id) => (mit[id].wundenZonen ?? []).reduce((s, x) => s + (x || 0), 0) || mit[id].wunden || 0), !0]] : []),
    ],
    mitDetails = ids.filter((id) => mit[id].details),
    vergleich = (feld, filter) => {
      let maps = ids.map((id) => (mit[id].details ? lageWerte(mit[id].details[feld]) : null)),
        namen = [...new Set(maps.flatMap((m) => (m ? Object.keys(m) : [])))].sort((a, b) => a.localeCompare(b, `de`));
      filter && (namen = namen.filter(filter));
      return namen.map((n) => [n, maps.map((m) => (m ? m[n] : void 0))]);
    },
    eig = EIGENSCHAFTEN.map((e) => [e, ids.map((id) => mit[id].details?.eig?.[e])]),
    zeigeVergleich = meister && mitDetails.length > 0;
  return jsx(Fragment, {
    children: [
      jsx(`div`, {
        class: `card`,
        children: [
          // 1.95.1: statt eigener Karte nur eine Achtung-Zeile, wenn jemand Hilfe braucht
          warn.some(([a]) => a !== `info`) &&
            jsx(`div`, { class: `lage-achtung`, role: `status`, children: [jsx(`b`, { children: `Achtung: ` }), warn.filter(([a]) => a !== `info`).map(([, t]) => t).join(` · `)] }),
          jsx(LageTabelle, { titel: `Energie und Zustand`, zeilen: energie, helden }),
          helden.length > 1 && jsx(`div`, { class: `small muted`, children: [jsx(`span`, { class: `lage-mark best`, children: `grün` }), ` = bester Wert, `, jsx(`span`, { class: `lage-mark schwach`, children: `rot` }), ` = schlechtester Wert in der Gruppe.`] }),
        ],
      }),
      zeigeVergleich
        ? jsx(`div`, {
            class: `card`,
            children: [
              jsx(`b`, { children: `Werte-Vergleich` }),
              jsx(`div`, { class: `small muted`, style: `margin:2px 0 8px`, children: mitDetails.length < ids.length ? `${ids.length - mitDetails.length === 1 ? `1 Held hat seine` : `${ids.length - mitDetails.length} Helden haben ihre`} Werte nicht freigegeben und ${ids.length - mitDetails.length === 1 ? `fehlt` : `fehlen`} hier.` : `Alle Helden haben ihre Werte freigegeben.` }),
              jsx(`input`, { class: `f`, value: suche, placeholder: `Talent, Zauber … suchen`, "aria-label": `Werte durchsuchen`, onInput: (e) => setSuche(e.target.value) }),
              jsx(`div`, {
                class: `chips`,
                style: `margin:8px 0`,
                children: [
                  jsx(`button`, { class: `chip` + (nurHaeufig ? ` on` : ``), onClick: () => setNurHaeufig(!0), children: `Häufige Proben` }),
                  jsx(`button`, { class: `chip` + (!nurHaeufig ? ` on` : ``), onClick: () => setNurHaeufig(!1), children: `Alle Talente` }),
                ],
              }),
              jsx(LageTabelle, { titel: `Eigenschaften`, zeilen: eig, helden, suche }),
              jsx(LageTabelle, { titel: nurHaeufig && !suche ? `Häufige Proben` : `Talente`, zeilen: vergleich(`talente`, nurHaeufig && !suche ? (n) => LAGE_HAEUFIG.includes(n) : null), helden, suche }),
              jsx(LageTabelle, { titel: `Kampftalente`, zeilen: vergleich(`kampf`), helden, suche }),
              jsx(LageTabelle, { titel: `Zauber`, zeilen: vergleich(`zauber`), helden, suche }),
            ],
          })
        : meister
          ? jsx(`div`, { class: `card small muted`, children: `Für den Werte-Vergleich (Eigenschaften, Talente, Zauber) müssen die Spieler unter Party „Meister darf meine Werte sehen“ einschalten.` })
          : null,
      jsx(BelohnungVerlauf, {}),
    ],
  });
}

function Meisterschirm() {
  let q = schirmSuche.value.trim().toLowerCase(),
    bereiche = [...new Set(SCHIRM.map((e) => e[0]))],
    liste = SCHIRM.filter(([b, t, z, h]) =>
      q ? (t + ` ` + z.map((e) => e.join(` `)).join(` `) + ` ` + (h || ``)).toLowerCase().includes(q) : b === schirmBereich.value,
    );
  return jsx(`div`, {
    class: `schirm`,
    children: [
      jsx(`input`, { class: `f`, type: `search`, placeholder: `Tabelle oder Wert suchen …`, value: schirmSuche.value, onInput: (e) => (schirmSuche.value = e.target.value) }),
      !q &&
        jsx(`div`, {
          class: `chips`,
          style: `margin:8px 0`,
          children: bereiche.map((b) => jsx(`button`, { class: `chip` + (schirmBereich.value === b ? ` on` : ``), onClick: () => (schirmBereich.value = b), children: b }, b)),
        }),
      liste.length === 0 && jsx(`div`, { class: `card leer`, children: `Nichts gefunden.` }),
      liste.map(([b, t, z, h]) => {
        let offen = q || schirmOffen.value === t;
        return jsx(
          `div`,
          {
            class: `card schirm-karte`,
            children: [
              jsx(`button`, { class: `schirm-kopf`, onClick: () => (schirmOffen.value = offen && !q ? `` : t), children: [jsx(`b`, { class: `grow`, children: t }), jsx(`span`, { class: `pf` + (offen ? ` auf` : ``), "aria-hidden": `true`, children: Icon.pfeil })] }),
              offen &&
                jsx(Fragment, {
                  children: [
                    jsx(`table`, {
                      class: `schirm-tab`,
                      children: jsx(`tbody`, { children: z.map(([l, w], i) => jsx(`tr`, { children: [jsx(`td`, { children: l }), jsx(`td`, { children: w })] }, i)) }),
                    }),
                    h && jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: h }),
                  ],
                }),
            ],
          },
          t,
        );
      }),
      jsx(`div`, { class: `small muted`, style: `margin:6px 4px`, children: `Werte nach WdS, WdZ und WdG – Kurzfassung zum Nachschlagen.` }),
    ],
  });
}

function nscPasst(n, g) {
  let m = /(^|\s)(ibn|ben|Sohn)\b|son$/i.test(n),
    w = /(^|\s)(bint|saba|Tochter)\b|dottir$/i.test(n);
  return g === `m` ? !w : !m;
}

function nscBerufForm(b, g) {
  return (g === `w` ? NSC_BERUF_W : NSC_BERUF_M)[b] ?? b;
}

function nscErzeugen(o = {}, r = Math.random) {
  let her = o.herkunft && NSC_HERKUNFT[o.herkunft] ? o.herkunft : ziehe(Object.keys(NSC_HERKUNFT), r),
    h = NSC_HERKUNFT[her],
    g = o.geschlecht === `m` || o.geschlecht === `w` ? o.geschlecht : r() < 0.5 ? `m` : `w`,
    alt = her === `Zwerge` ? 30 + Math.floor(r() * 220) : her === `Elfen` ? 40 + Math.floor(r() * 400) : 16 + Math.floor(r() * 55),
    [a, b] = h.gr,
    gr = (a + Math.floor(r() * (b - a)) - (g === `w` ? 6 : 0)) / 100;
  return {
    id: Date.now().toString(36) + Math.floor(r() * 1e4).toString(36),
    // 1.81: Nachname und Beruf passend zum Geschlecht
    name: `${ziehe(h[g], r)} ${ziehe(h.n.filter((x) => nscPasst(x, g)), r)}`,
    geschlecht: g === `m` ? `männlich` : `weiblich`,
    herkunft: her,
    alter: alt,
    groesse: gr.toFixed(2).replace(`.`, `,`),
    statur: ziehe(NSC_STATUR, r),
    haar: alt > 60 && her !== `Elfen` && r() < 0.6 ? ziehe([`grau`, `weiß`, `kahl`], r) : ziehe(NSC_HAAR.slice(0, 7), r),
    augen: ziehe(NSC_AUGEN, r),
    beruf: nscBerufForm(ziehe(NSC_BERUF, r), g),
    eigenart: ziehe(NSC_EIGENART, r),
    motiv: ziehe(NSC_MOTIV, r),
    notiz: ``,
  };
}

function nscSpeichern(l) {
  ((nscListe.value = l), localStorage.setItem(NSC_KEY, JSON.stringify(l)));
}

function NscKarte() {
  let [her, setHer] = useState(``),
    [gs, setGs] = useState(``),
    [akt, setAkt] = useState(null),
    [geg, setGeg] = useState(null),
    liste = nscListe.value;
  return jsx(`div`, {
    class: `card`,
    children: [
      jsx(`b`, { children: [`NSC erstellen`, jsx(InfoI, { text: `Würfelt Name, Alter, Aussehen, Beruf, Eigenart und Motiv – ohne Kampfwerte. Bleibt auf diesem Gerät gespeichert.` })] }),
      jsx(`div`, {
        class: `row`,
        style: `gap:8px`,
        children: [
          jsx(`select`, { class: `f`, style: `flex:1 1 0;min-width:0;width:auto`, "aria-label": `Herkunft`, value: her, onChange: (e) => setHer(e.target.value), children: [jsx(`option`, { value: ``, children: `Herkunft: zufällig` }), ...Object.keys(NSC_HERKUNFT).map((e) => jsx(`option`, { value: e, children: e }, e))] }),
          jsx(`select`, { class: `f`, style: `flex:1 1 0;min-width:0;width:auto`, "aria-label": `Geschlecht`, value: gs, onChange: (e) => setGs(e.target.value), children: [[``, `m/w zufällig`], [`m`, `männlich`], [`w`, `weiblich`]].map(([v, l]) => jsx(`option`, { value: v, children: l }, v)) }),
        ],
      }),
      jsx(`button`, { class: `btn block`, style: `margin-top:8px`, onClick: () => setAkt(nscErzeugen({ herkunft: her, geschlecht: gs })), children: mz(`🎲 NSC würfeln`) }),
      liste.length > 0 &&
        jsx(`div`, {
          class: `list`,
          style: `margin-top:10px`,
          children: liste.map((n) =>
            jsx(`button`, { class: `item`, style: `text-align:left;width:100%`, onClick: () => setAkt({ ...n, _alt: !0 }), children: [jsx(`div`, { class: `grow`, children: [jsx(`div`, { children: n.name }), jsx(`div`, { class: `small muted`, children: `${n.beruf} · ${n.herkunft} · ${n.alter} J.` })] }), mz(`›`)] }, n.id),
          ),
        }),
      jsx(Sheet, {
        open: !!akt,
        onClose: () => setAkt(null),
        children:
          akt &&
          jsx(Fragment, {
            children: [
              jsx(`h3`, { children: akt.name || `NSC` }),
              NSC_FELDER.map(([k, l]) =>
                jsx(
                  `div`,
                  {
                    children: [
                      jsx(`label`, { class: `fl`, children: l }),
                      jsx(`input`, { class: `f`, value: akt[k] ?? ``, onInput: (e) => setAkt({ ...akt, [k]: e.target.value }) }),
                    ],
                  },
                  k,
                ),
              ),
              jsx(`div`, {
                class: `row`,
                style: `gap:8px;margin-top:14px`,
                children: [
                  // 1.157: mit eigenen Werten in den Kampf
                  partySitzung.value && jsx(`button`, { class: `btn ton grow`, onClick: () => (setGeg({ id: null, name: akt.name || `NSC`, lepMax: 30, at: 12, pa: 8, rs: 1, ws: 6, iniBasis: 10, iniWurf: `1W6`, ini: null, tp: `1W6+4`, notiz: [akt.beruf, akt.eigenart].filter(Boolean).join(`, `) }), setAkt(null)), children: `In den Kampf` }),
                  !akt._alt && jsx(`button`, { class: `btn ton grow`, onClick: () => setAkt(nscErzeugen({ herkunft: her, geschlecht: gs })), children: `Neu würfeln` }),
                  akt._alt && jsx(`button`, { class: `btn ton grow gefahr`, onClick: () => { let alt = liste; nscSpeichern(liste.filter((e) => e.id !== akt.id)); setAkt(null); zeigeMeldung(`${akt.name} gelöscht`, () => nscSpeichern(alt)); }, children: `Löschen` }),
                  jsx(`button`, {
                    class: `btn grow`,
                    onClick: () => {
                      let { _alt, ...n } = akt;
                      (nscSpeichern([{ ...n, name: n.name?.trim() || `NSC` }, ...liste.filter((e) => e.id !== n.id)]), setAkt(null));
                    },
                    children: `Speichern`,
                  }),
                ],
              }),
            ],
          }),
      }),
      jsx(Sheet, { open: !!geg, onClose: () => setGeg(null), children: geg && jsx(GegnerForm, { g: geg, set: setGeg, k: partyDaten.value?.kampf }) }),
    ],
  });
}

function impNorm(t) {
  return String(t ?? ``)
    .toLowerCase()
    .replace(/ä/g, `ae`).replace(/ö/g, `oe`).replace(/ü/g, `ue`).replace(/ß/g, `ss`)
    .replace(/[^a-z]/g, ``);
}

function impLev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  let d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

function impKat(text, arten, ausruestung) {
  let k = impNorm(String(text ?? ``).split(/[(:\[]/)[0]);
  if (k.length < 4) return null;
  // Talentnamen gehen vor (z. B. „Dolche“ ist ein Talent, „Dolch“ eine Waffe)
  let tal = impIndex().idx.get(k);
  if (!ausruestung && tal && (tal[0] === `tal` || tal[0] === `kt`)) return null;
  let { idx, liste } = impKatIndex(),
    t = idx.get(k);
  if (t && (!arten || arten.includes(t[0]))) return t;
  if (k.length < 8) return null;
  let best = null,
    bd = 2;
  for (let [n, v] of liste) {
    if ((arten && !arten.includes(v[0])) || Math.abs(n.length - k.length) > 1) continue;
    let d = impLev(k, n);
    d < bd && ((bd = d), (best = v));
  }
  return best;
}

function impProf2Vorteil(r, text) {
  let k = impNorm(text);
  if (/^breitgef/.test(k)) return ((r.prof2Art = `breit`), !0);
  if (/^veteran/.test(k)) return ((r.prof2Art = `veteran`), !0);
  return !1;
}

function impTp(text) {
  let m = /(\d?)\s*[Ww]\s*(6|20)?\s*(?:([+\-−])\s*(\d{1,2}))?/.exec(String(text ?? ``));
  return m ? `${m[1] || 1}W${m[2] ?? 6}${m[3] ? m[3] + m[4] : ``}` : null;
}

function impWaffeMerken(r, name, kat, werte = {}) {
  let n = String(name ?? ``).trim();
  if (!n) return;
  if (kat?.[0] === `rue`) return r.ruestung.some((e) => e.n === n) || r.ruestung.push({ n, kat: kat[1]?.name ?? null });
  r.waffen.some((e) => e.n === n) || r.waffen.push({ n, art: kat?.[0] ?? werte.art ?? `nk`, kat: kat?.[1]?.name ?? null, ...werte, ...(kat ? { art: kat[0] } : {}) });
}

// Text einer Zelle/Zeile einem bekannten Namen zuordnen
function impFinde(text, arten) {
  let ganz = String(text ?? ``).split(`*`)[0],
    { idx, liste } = impIndex(),
    // 1.166: „Heilkunde: Wunden“ steht mit Doppelpunkt auf vielen Bögen
    v = idx.get(impNorm(ganz));
  if (v && (!arten || arten.includes(v[0]))) return v;
  let roh = ganz.split(/[(:\[]/)[0],
    k = impNorm(roh),
    t = idx.get(k);
  if (k.length < 3) return null;
  if (t && (!arten || arten.includes(t[0]))) return t;
  if (k.length < 6) return null;
  let best = null,
    bd = 3;
  for (let [n, v] of liste) {
    if (arten && !arten.includes(v[0])) continue;
    if (Math.abs(n.length - k.length) > 2) continue;
    let d = impLev(k, n);
    d < bd && ((bd = d), (best = v));
  }
  if (bd <= (k.length > 10 ? 2 : 1)) return best;
  // 1.166: „Frigifaxius Eisstrahl“ – das erste Wort steht im Katalog
  if (!arten || arten.includes(`zau`)) {
    let e = impNorm(roh.trim().split(/\s+/)[0]), q = e.length >= 7 && e !== k && idx.get(e);
    if (q && q[0] === `zau`) return q;
  }
  // 1.166: abgeschnittene oder verschriebene Zaubernamen am Anfang bzw. am ersten Wort erkennen
  if (arten?.length === 1 && arten[0] === `zau`) {
    let erst = impNorm(roh.trim().split(/\s+/)[0]),
      tr = liste.filter(([n, v]) => v[0] === `zau` && (k.length >= 10 && n.startsWith(k)));
    if (tr.length) return tr[0][1];
    if (erst.length >= 7) for (let [n, v] of liste) if (v[0] === `zau` && impLev(erst, impNorm(v[1].split(/[\s,!]/)[0])) <= 2 && n) return v;
  }
  return null;
}

/** 1.165: steht der Name genau so im Katalog, oder war es nur ein ähnlicher? */
const impGenau = (text) => impIndex().idx.has(impNorm(String(text ?? ``).split(`*`)[0])) || impIndex().idx.has(impNorm(String(text ?? ``).split(/[(:\[*]/)[0]));
/** Zeile vom Bogen, zu der die App nichts kennt – für den Abgleich nach dem Einlesen */
function impNicht(r, art, text, wert = ``) {
  let t = String(text ?? ``).replace(/\s+/g, ` `).trim().slice(0, 80);
  if (impNorm(t).length < 3 || r.nicht.length >= 80 || r.nicht.some((x) => x.text === t)) return;
  r.nicht.push({ art, text: t, wert: wert == null ? `` : String(wert) });
}
/** Liturgie nach Namen, auch ohne Zusatz in Klammern */
function impLit(text) {
  let k = impNorm(text), n = impNorm(String(text ?? ``).split(/[(\[]/)[0]);
  return [...liturgieDaten.values()].find((x) => [k, n].includes(impNorm(x.name)) || (x.alias && [k, n].includes(impNorm(x.alias))))?.name ?? null;
}
/** Feste Angaben zur Person; true, wenn die Bezeichnung passt */
function impAngabe(r, label, wert) {
  let l = impNorm(label), w = String(wert ?? ``).trim(), z = /-?\d+(?:[.,]\d+)?/.exec(w)?.[0];
  if (!w) return !1;
  if (/^(so|sozialstatus)$/.test(l) && z) return (r.so ??= Number(z)), !0;
  if (/^(aup|ausdauer|ausdauerpunkte)$/.test(l) && z) return (r.aup ??= Number(z)), !0;
  if (l === `alter` && z) return (r.alter ||= z), !0;
  if (l === `groesse` && z) return (r.groesse ||= (Number(z.replace(`,`, `.`)) > 10 ? (Number(z.replace(`,`, `.`)) / 100).toFixed(2).replace(`.`, `,`) : z.replace(`.`, `,`))), !0;
  if (l === `gewicht` && z) return (r.gewicht ||= z), !0;
  if (/^(haarfarbe|haare|haar)$/.test(l) && !/\d/.test(w)) return (r.haar ||= w), !0;
  if (/^(augenfarbe|augen)$/.test(l) && !/\d/.test(w)) return (r.augen ||= w), !0;
  if (/^(muttersprache)$/.test(l)) return (r.mutter ||= w), !0;
  if (/^(gottheit|gott|kirche)$/.test(l) && !/\d/.test(w)) return (r.gottheit ||= w), !0;
  if (/^(dukaten|silbertaler|heller|kreuzer)$/.test(l) && z) return ((r.geld ??= {})[{ d: `D`, s: `S`, h: `H`, k: `K` }[l[0]]] = Number(z.replace(`,`, `.`))), !0;
  return !1;
}
/** „Merkmalskenntnis: Hellsicht“, „Kulturkunde (Orks)“, „Liturgie: …“, „Repräsentation: Magier“ */
function impSonderform(r, name) {
  let m = /^(Liturgie|Repräsentation|Merkmalsk[a-zß]+|Kulturkunde|Ortskenntnis|Geländekunde|Akklimatisierung|Runenkunde|Talentspezialisierung|Zauberspezialisierung)\s*[:(]?\s*(.+?)\)?$/i.exec(String(name ?? ``).trim());
  if (!m || !m[2]) return !1;
  let art = /^merkmalsk/i.test(m[1]) ? `Merkmalskenntnis` : m[1][0].toUpperCase() + m[1].slice(1).toLowerCase(), ziel = m[2].trim();
  /\([^)]*$/.test(ziel) && (ziel += `)`);
  if (art === `Liturgie`) {
    let l = impLit(ziel);
    return l ? (r.lit[l] = !0) : impNicht(r, `lit`, ziel), !0;
  }
  if (art === `Repräsentation`) {
    let k = REPS.find((x) => impNorm(REP_NAMEN[x]).slice(0, 4) === impNorm(ziel).slice(0, 4) || impNorm(x) === impNorm(ziel) || (x === `Mag` && /magier|gilden/i.test(ziel)) || (x === `Srl` && /scharl/i.test(ziel)));
    return k ? r.reps.includes(k) || r.reps.push(k) : impNicht(r, `sf`, name), !0;
  }
  if (art === `Talentspezialisierung`) {
    let q = /^(.+?)\s*[(:]\s*(.+?)\)?$/.exec(ziel), f = q && impFinde(q[1], [`tal`, `kt`]);
    return f ? (f[0] === `kt` ? r.waffenSpez.push(q[2].replace(/\)+$/, ``)) : r.spez.push([f[1], q[2].replace(/\)+$/, ``)])) : impNicht(r, `sf`, name), !0;
  }
  if (art === `Zauberspezialisierung`) return impNicht(r, `sf`, name), !0;
  if (!sfDaten.has(art)) return !1;
  if (art === `Merkmalskenntnis`) {
    let n = [`Merkmalskenntnis`, `Merkmalskenntnis (2.)`, `Merkmalskenntnis (3.)`].find((x) => !r.sf[x]);
    return n ? ((r.sf[n] = !0), (r.sfZiel[n] = ziel)) : impNicht(r, `sf`, name), !0;
  }
  r.sf[art] = !0;
  r.sfZiel[art] = [r.sfZiel[art], ziel].filter(Boolean).join(`, `);
  return !0;
}
function impLeer() {
  return { name: ``, geschlecht: ``, rasse: ``, kultur: ``, profession: ``, eig: {}, lep: null, asp: null, kap: null, mr: null, ap: null, tal: {}, kt: {}, zau: {}, vn: {}, sf: {}, waffen: [], ruestung: [], hinweise: [], nicht: [], unsicher: [], lit: {}, aup: null, so: null, alter: ``, groesse: ``, gewicht: ``, haar: ``, augen: ``, mutter: ``, gottheit: ``, lkw: null, reps: [], spez: [], sfZiel: {}, apFrei: null, inv: [], geld: null, rituale: [], rk: [], waffenSpez: [], wmWaffe: ``, tiere: [], geschosse: {}, titel: ``, stand: ``, quelle: `` };
}

function impZahl(v) {
  if (typeof v == `number` && isFinite(v)) return Math.round(v);
  let m = /^\s*(-?\d{1,4})\s*$/.exec(String(v ?? ``));
  return m ? Number(m[1]) : null;
}

function MeisterApp() {
  let s = partySitzung.value,
    d = partyDaten.value,
    sicht = meisterSicht.value,
    bel = 0,
    setze = (v) => ((meisterSicht.value = v), menueZu(), window.scrollTo(0, 0)),
    breit = useBreit(940),
    // 1.141: am Handy die vier wichtigsten Bereiche unten, der Rest unter „Mehr“; am Laptop stehen die Reiter über den Spalten
    tabs = s ? tischReiterListe(d, s, !0) : [],
    tab = s ? aktiverTischReiter(tabs, d) : ``,
    haupt = [`kampf`, `karte`, `gruppe`, `meister`],
    zuReiter = (k) => ((tischReiter.value = k), setze(`tisch`)),
    schmal = !!s && !breit,
    reiter = schmal ? haupt.map((k) => tabs.find((x) => x[0] === k)) : [[`tisch`, `Spieltisch`, Icon.flamme]],
    weitere = schmal ? tabs.filter((x) => !haupt.includes(x[0])) : [],
    neben = { party: `Party & Regeln`, einst: `Einstellungen`, konto: `Konto`, hilfe: `Hilfe & Begriffe`, fehler: `Fehlerprotokoll`, setup: `Einrichtung` };
  return jsx(Fragment, {
    children: [
      jsx(SitzungsBeobachter, {}),
      jsx(KampfStartWache, {}),
      jsx(`header`, {
        class: `topbar`,
        children: [
          // 1.63: Meister-Portrait oben links
          jsx(AvatarMitStatus, { bild: MEISTER_PORTRAIT, name: `Meister`, groesse: 36, label: `Profilmenü`, onClick: () => (meisterProfilOffen.value = !0) }),
          jsx(`button`, {
            class: `held-btn`,
            onClick: () => (meisterProfilOffen.value = !0),
            "aria-label": `Profilmenü`,
            children: [
              jsx(`h1`, { children: [`Meister `, jsx(`span`, { class: `pf auf`, "aria-hidden": `true`, children: Icon.pfeil })] }),
              jsx(`span`, { class: `sub`, children: s ? d?.info?.name || `Party ${s.code}` : `keine Party geöffnet` }),
            ],
          }),
          jsx(`div`, {
            class: `kopf-knoepfe`,
            children: [jsx(KopfKnopf, { text: `Notizen`, label: `Notizen öffnen`, bild: Icon.notiz, onClick: () => (notizOffen.value = !0) }), jsx(`button`, { class: `icon-btn kopf-mehr` + (!breit && (schmal ? sicht !== `tisch` || !haupt.includes(tab) : !1) ? ` offen` : ``), "aria-label": `Mehr`, onClick: () => (meisterMenue.value = !0), children: [jsx(`span`, { class: `ic`, children: [Icon.burger, weitere.some((x) => x[3] && x[0] !== tab) && jsx(`i`, { class: `tr-punkt`, "aria-label": `neu` })] }), jsx(`span`, { class: `kopf-lbl`, children: `Mehr` })] })],
          }),
        ],
      }),
      jsx(Sheet, {
        open: meisterProfilOffen.value,
        onClose: () => (meisterProfilOffen.value = !1),
        children: [
          jsx(`h3`, { children: `Meister` }),
          jsx(`div`, {
            class: `list`,
            style: `margin-top:10px`,
            children: [
              jsx(KontoZeile, { onOeffnen: () => ((meisterProfilOffen.value = !1), setze(`konto`)) }),
              jsx(`button`, {
                class: `item`,
                onClick: () => ((meisterProfilOffen.value = !1), setze(`party`)),
                children: [jsx(`div`, { class: `grow`, children: [jsx(`div`, { class: `t`, children: `Party wählen` }), jsx(`div`, { class: `s`, children: s ? d?.info?.name || `Party ${s.code}` : `keine Party geöffnet` })] }), jsx(`span`, { class: `muted`, children: mz(`›`) })],
              }),
            ],
          }),
        ],
      }),
      jsx(`main`, {
        children: [
          jsx(HeldAngriffRuf, {}),
          neben[sicht] &&
            jsx(Fragment, {
              children: [
                jsx(SeitenKopf, { titel: neben[sicht].trim() || `Einrichtung`, zurueck: () => setze([`konto`, `hilfe`, `fehler`].includes(sicht) ? `einst` : `tisch`) }),
              ],
            }),
          sicht === `tisch` && (s ? jsx(Spieltisch, {}) : jsx(MeisterOhneParty, {})),
          sicht === `party` && jsx(`div`, { class: `meister-spalte`, children: jsx(PartySeite, {}) }),
          sicht === `einst` && jsx(MeisterEinstellungen, {}),
          sicht === `konto` && jsx(KontoSeite, {}),
          sicht === `setup` && jsx(EinrichtungsAssistent, { onFertig: (z) => setze(z) }),
          sicht === `hilfe` && jsx(HilfeSeite, {}),
          sicht === `fehler` && jsx(FehlerSeite, {}),
          !(sicht === `tisch` && s && breit) && jsx(Fussnote, {}),
        ],
      }),
      jsx(`nav`, {
        class: `bottom` + (geteilt.value || breit ? ` weg` : ``),
        "aria-label": `Meister-Bereiche`,
        children: [
          ...reiter.map(([k, l, ic, punkt]) => {
            let an = sicht === (schmal ? `tisch` : k) && (!schmal || tab === k);
            return jsx(`button`, { class: an ? `on` : ``, "aria-current": an ? `page` : void 0, onClick: () => (schmal ? zuReiter(k) : setze(k)), children: [jsx(`span`, { class: `ic`, children: [ic, punkt && !an && jsx(`i`, { class: `tr-punkt`, "aria-label": `neu` })] }), l] }, k);
          }),
        ],
      }),
      meisterMenue.value &&
        jsx(Fragment, {
          children: [
            jsx(MenueZurueck, {}),
            jsx(ScrollSperre, {}),
            jsx(`div`, { class: `scrim`, onClick: () => menueZu() }),
            jsx(FokusFalle, {}),
            jsx(`nav`, {
              class: `schublade`,
              tabIndex: -1,
              "aria-label": `Meister-Menü`,
              children: [
                jsx(`div`, {
                  class: `sb-kopf`,
                  children: [
                    jsx(`img`, { src: `icon.svg`, alt: ``, width: `40`, height: `40` }),
                    jsx(`div`, { class: `grow`, children: [jsx(`div`, { class: `sb-app`, children: `Herdfeuer` }), jsx(`div`, { class: `small muted`, children: `Meister-Modus` })] }),
                    jsx(`button`, { class: `icon-btn`, "aria-label": `Menü schließen`, onClick: () => menueZu(), children: Icon.schliessen }),
                  ],
                }),
                // 1.88: gleiches Gerüst wie beim Spieler – Profilkarte (Party), Einstellungen, Fußzeile
                jsx(`button`, {
                  class: `sb-held`,
                  onClick: () => setze(`party`),
                  "aria-label": `Party wechseln oder gründen`,
                  children: [
                    jsx(Avatar, { bild: MEISTER_PORTRAIT, name: `Meister`, groesse: 44 }),
                    jsx(`div`, { class: `grow`, children: [jsx(`div`, { class: `t`, children: s ? d?.info?.name || `Party ${s.code}` : `Keine Party geöffnet` }), jsx(`div`, { class: `small muted`, children: s ? `Party wechseln oder gründen` : `Party gründen oder öffnen` })] }),
                    jsx(`span`, { class: `sb-wechsel`, "aria-hidden": `true`, children: mz(`⇄`) }),
                  ],
                }),
                weitere.length > 0 && jsx(`div`, { class: `sb-gruppe`, children: `Am Spieltisch` }),
                ...weitere.map(([k, l, ic, punkt]) =>
                  jsx(`button`, { class: `sb-item` + (sicht === `tisch` && tab === k ? ` on` : ``), onClick: () => zuReiter(k), children: [ic, MenueText(k === `schirm` ? `Meisterschirm` : l, SICHT_WAS[k === `chronik` ? `protokoll` : k]), punkt && jsx(`span`, { class: `sb-punkt`, "aria-label": `neu` })] }, k),
                ),
                s && jsx(`div`, { class: `sb-gruppe`, children: `Runde` }),
                s && jsx(`button`, { class: `sb-item` + (sicht === `party` ? ` on` : ``), onClick: () => setze(`party`), children: [Icon.gruppe, jsx(`span`, { class: `grow`, children: [`Party & Regeln`, jsx(`span`, { class: `small muted`, style: `display:block`, children: `Einladen, Mitglieder, optionale Regeln` })] })] }),
                jsx(`div`, { class: `sb-trenner` }),
                jsx(MenueEinstellungen, { text: `Konto, Ansicht, Hilfe`, an: [`einst`, `konto`, `hilfe`, `fehler`].includes(sicht), onClick: () => setze(`einst`) }),
                jsx(MenueFuss, { modus: `Als Spieler spielen`, onModus: () => menueZu(() => modusSetzen(`spieler`)), zu: (f) => menueZu(f) }),
                jsx(`div`, { style: `height:calc(20px + env(safe-area-inset-bottom))` }),
              ],
            }),
          ],
        }),
      jsx(MeisterNotizSheet, {}),
      jsx(GeraetWache, {}),
      jsx(BildBubble, {}),
      meldungAktuell.value && jsx(MeldungZeile, {}),
    ],
  });
}

function MeldungZeile() {
  let m = meldungAktuell.value;
  return m
    ? jsx(`div`, {
        class: `meldung ` + (m.art || `info`),
        children: [
          jsx(`span`, { children: m.text }),
          m.undo && jsx(`button`, { onClick: () => (typeof m.undo === `function` ? (m.undo(), (meldungAktuell.value = null)) : xr()), children: `Rückgängig` }),
          jsx(`button`, { "aria-label": `schließen`, onClick: () => (meldungAktuell.value = null), children: mz(`✕`) }),
        ],
      }, m.id)
    : null;
}

function HeldLoeschenDialog() {
  let id = heldLoeschenId.value,
    h = id ? alleHelden.value.find((e) => e.id === id) : null;
  return jsx(Sheet, {
    open: !!h,
    onClose: () => (heldLoeschenId.value = null),
    children: h && [
      jsx(`h3`, { children: `Held löschen?` }),
      jsx(`p`, { children: [`„`, h.name || `Unbenannt`, `“ wird ${ap() && Gf.value ? `auf allen Geräten deines Kontos` : `von diesem Gerät`} gelöscht. Das lässt sich nicht rückgängig machen – vorher unter „Helden verwalten“ sichern, wenn du ihn behalten willst.`] }),
      jsx(`div`, {
        class: `row`,
        children: [
          jsx(`button`, { class: `btn ton grow`, onClick: sheetSchliessen, children: `Abbrechen` }),
          jsx(`button`, { class: `btn grow gefahr voll`, onClick: () => (hr(h.id), sheetSchliessen()), children: `Löschen` }),
        ],
      }),
    ],
  });
}

function ErholungGlobal() {
  return erholungGlobal.value ? jsx(ErholungSheet, { open: !0, start: erholungGlobal.value, onClose: () => (erholungGlobal.value = null) }) : null;
}

function zauberKosten(name, lit) {
  let z = lit ? null : Xt.find((x) => x.name === name),
    k = String(z?.kosten ?? ``),
    m = k.match(/min\.?\s*(\d+)/i) || k.match(/(\d+)/);
  return m ? +m[1] : lit ? 2 : 4;
}

function SchnellMagie() {
  let e = aktHeld.value,
    t = heldWerte.value,
    fav = e.verw?.magieFav ?? [],
    [neu, setNeu] = useState(``),
    [auf, setAuf] = useState(!1),
    hatAsp = t.aspMax > 0,
    hatKap = t.kapMax > 0;
  if (!hatAsp && !hatKap) return null;
  let optionen = [
      ...(hatAsp ? Object.keys(e.zauber ?? {}).map((n) => [`z:` + n, n, `Zauber`]) : []),
      ...(hatKap ? Object.keys(e.liturgien ?? {}).map((n) => [`l:` + n, n, `Liturgie`]) : []),
    ].filter(([k]) => !fav.some((f) => (f.lit ? `l:` : `z:`) + f.n === k)),
    setFav = (fn) =>
      heldAendern((h) => {
        h.verw.magieFav = fn([...(h.verw.magieFav ?? [])]);
      }),
    wirken = (f) => {
      let k = f.lit ? `kap` : `asp`,
        hat = t[k] ?? 0;
      if (f.kosten > hat) return zeigeMeldung(`Nicht genug ${f.lit ? `KaP` : `AsP`}: ${hat} übrig, ${f.kosten} nötig.`, !1);
      heldAendern((h) => J(h, k, -f.kosten), { art: f.lit ? `Liturgie` : `Zauber`, text: `${f.n}: −${f.kosten} ${f.lit ? `KaP` : `AsP`}` });
      zeigeMeldung(`${f.n}: −${f.kosten} ${f.lit ? `KaP` : `AsP`} (${hat - f.kosten} übrig)`, !0);
    };
  // 1.141: schmale Zeile mit Favoriten zum Antippen, Einrichten im Fenster
  return jsx(Fragment, { children: [
    jsx(`div`, {
      class: `sm-leiste`,
      children: [
        jsx(`span`, { class: `sm-energie`, children: [hatAsp && jsx(`span`, { children: [`AsP `, jsx(`b`, { children: t.asp }), `/${t.aspMax}`] }), hatKap && jsx(`span`, { children: [`KaP `, jsx(`b`, { children: t.kap }), `/${t.kapMax}`] })] }),
        jsx(`div`, { class: `sm-favs`, children: fav.map((f, i) => jsx(`button`, { class: `chip`, title: `${f.n}: ${f.kosten} ${f.lit ? `KaP` : `AsP`} abziehen`, onClick: () => wirken(f), children: [f.n, jsx(`b`, { children: ` −${f.kosten}` })] }, f.n + i)) }),
        jsx(`button`, { class: `btn txt`, onClick: () => setAuf(!0), children: fav.length ? `Ändern` : mz(`☆ Favoriten`) }),
      ],
    }),
    jsx(Sheet, { open: auf, onClose: () => setAuf(!1), children: auf && jsx(`div`, {
    class: `schnell-magie`,
    children: [
      jsx(`div`, {
        class: `row`,
        style: `align-items:baseline`,
        children: [
          jsx(`h3`, { class: `grow`, style: `margin:0`, children: `Favoriten` }),
          jsx(`span`, { class: `small muted`, children: [hatAsp && `${t.asp}/${t.aspMax} AsP`, hatAsp && hatKap && ` · `, hatKap && `${t.kap}/${t.kapMax} KaP`] }),
        ],
      }),
      jsx(`div`, { class: `small muted`, style: `margin:2px 0 8px`, children: `Ein Tipp auf einen Favoriten zieht seine Kosten ab. Die Probe würfelst du wie gewohnt im Zauber- bzw. Liturgie-Fenster.` }),
      fav.map((f, i) =>
        jsx(`div`, {
          class: `sm-zeile`,
          children: [
            jsx(`span`, { class: `grow`, children: [jsx(`b`, { children: f.n }), jsx(`span`, { class: `small muted`, style: `display:block`, children: f.lit ? `Liturgie` : `Zauber` })] }),
            jsx(Zaehler, { value: f.kosten, min: 0, max: 99, onChange: (v) => setFav((l) => ((l[i] = { ...l[i], kosten: v }), l)) }),
            jsx(`button`, { class: `btn`, onClick: () => wirken(f), children: `−${f.kosten} ${f.lit ? `KaP` : `AsP`}` }),
            jsx(`button`, { class: `btn txt`, "aria-label": `${f.n} aus den Favoriten entfernen`, onClick: () => setFav((l) => (l.splice(i, 1), l)), children: mz(`✕`) }),
          ],
        }, f.n + i),
      ),
      optionen.length > 0 &&
        jsx(`div`, {
          class: `row`,
          style: `gap:6px;margin-top:8px`,
          children: [
            jsx(`select`, {
              class: `f grow`,
              value: neu,
              "aria-label": `Zauber oder Liturgie als Favorit hinzufügen`,
              onChange: (x) => setNeu(x.target.value),
              children: [jsx(`option`, { value: ``, children: `Favorit hinzufügen …` }), ...optionen.map(([k, n, a]) => jsx(`option`, { value: k, children: `${n} (${a})` }, k))],
            }),
            jsx(`button`, {
              class: `btn ton`,
              disabled: !neu,
              onClick: () => {
                let lit = neu.startsWith(`l:`),
                  n = neu.slice(2);
                (setFav((l) => [...l, { n, lit, kosten: zauberKosten(n, lit) }]), setNeu(``));
              },
              children: `+`,
            }),
          ],
        }),
    ],
  }) }),
  ] });
}

function LaufendeEffekte() {
  let e = aktHeld.value,
    eff = e.kampf?.effekte ?? [],
    [name, setName] = useState(``),
    [dauer, setDauer] = useState(5),
    [einheit, setEinheit] = useState(`KR`),
    [mods, setMods] = useState({}),
    // 1.141: Eingabe nur auf Wunsch zeigen
    [neuAuf, setNeuAuf] = useState(!1),
    setEff = (fn, log) =>
      heldAendern((h) => {
        h.kampf.effekte = fn([...(h.kampf.effekte ?? [])]).filter((x) => x.rest > 0);
      }, log);
  return jsx(`div`, {
    class: `card bereich` + (neuAuf || eff.length ? ` auf` : ``),
    children: [
      // 1.150.1: die ganze Zeile öffnet die Eingabe, wie bei den anderen Zeilen mit Pfeil
      jsx(`div`, { class: `bereich-kopf`, children: jsx(`button`, { type: `button`, class: `klapp`, "aria-expanded": neuAuf, onClick: () => setNeuAuf(!neuAuf), children: [
        jsx(`h2`, { children: [`Laufende Effekte`, jsx(InfoI, { text: `Zauber, Tränke oder Zustände mit Dauer. Effekte in KR zählen mit jeder neuen Kampfrunde automatisch herunter.` })] }),
        jsx(`span`, { class: `grow kurz`, children: neuAuf ? `Neuer Effekt` : eff.length ? `Effekt hinzufügen` : `keine` }),
        jsx(`span`, { class: `pf` + (neuAuf ? ` auf` : ``), "aria-hidden": `true`, children: Icon.pfeil }),
      ] }) }),
      eff.map((x, i) =>
        jsx(`div`, {
          class: `eff-zeile` + (x.rest <= 1 ? ` endet` : ``) + effektRahmen(x),
          children: [
            jsx(`span`, { class: `grow`, children: [jsx(`b`, { children: x.name }), jsx(`span`, { class: `small muted`, style: `display:block`, children: [`noch ${x.rest} ${x.einheit}`, effektKurz(x) ? ` · ${effektKurz(x)}` : ``] }), x.hinweis && jsx(`span`, { class: `small muted`, style: `display:block`, children: x.hinweis })] }),
            jsx(`button`, { class: `btn ton`, onClick: () => setEff((l) => ((l[i] = { ...l[i], rest: l[i].rest - 1 }), l), { art: `Effekt`, text: `${x.name}: noch ${x.rest - 1} ${x.einheit}` }), children: `−1` }),
            jsx(`button`, { class: `btn txt`, "aria-label": `${x.name} beenden`, onClick: () => setEff((l) => (l.splice(i, 1), l), { art: `Effekt`, text: `${x.name} beendet` }), children: mz(`✕`) }),
          ],
        }, x.id),
      ),
      neuAuf && jsx(`div`, {
        class: `eff-neu`,
        children: [
          jsx(`input`, { class: `f`, value: name, placeholder: `z. B. Armatrutz, Axxeleratus`, "aria-label": `Name des Effekts`, onInput: (x) => setName(x.target.value) }),
          jsx(`div`, {
            class: `row`,
            style: `gap:6px;margin-top:6px;align-items:center`,
            children: [
              jsx(Zaehler, { value: dauer, min: 1, max: 999, onChange: setDauer }),
              jsx(`select`, { class: `f`, style: `width:auto`, value: einheit, onChange: (x) => setEinheit(x.target.value), children: [`KR`, `SR`, `Stunden`, `Tage`].map((u) => jsx(`option`, { value: u, children: u }, u)) }),
              jsx(`button`, {
                class: `btn grow`,
                disabled: !name.trim(),
                onClick: () => (setEff((l) => [...l, { id: Kn(), name: name.trim(), rest: dauer, einheit, mods }], { art: `Effekt`, text: `${name.trim()}: ${dauer} ${einheit}${effektKurz({ mods }) ? ` (${effektKurz({ mods })})` : ``}` }), setName(``), setMods({}), setNeuAuf(!1)),
                children: `Starten`,
              }),
            ],
          }),
          name.trim() && jsx(EffektWerte, { mods, onChange: setMods }),
        ],
      }),
    ],
  });
}

// 1.60: nur echte W20-Würfe zählen (keine W6, keine Schadenssummen)
function istW20Wurf(e) {
  let t = `${e?.titel ?? ``} ${e?.text ?? ``}`;
  if (/^\s*(Schaden|Initiative|Regeneration|Nachtruhe|Verschnauf|Trank)/i.test(e?.titel ?? ``) || /\bTP\b.*Schaden|Schaden \d/.test(t)) return !1;
  return (e?.wuerfel ?? []).some((w) => w?.eig) || /-(AT|PA|FK|AW)\b|Attacke|Parade|Ausweich|Fernkampf|probe|Probe/.test(t);
}

function wurfStatistik(liste) {
  let w20 = [];
  for (let [, x] of liste) {
    let d = (x.wuerfel ?? []).filter((v) => typeof v == `number`);
    (x.w20 === !0 || (x.w20 === void 0 && !/^Schaden|^Initiative/.test(x.titel ?? ``) && d.length && Math.max(...d) > 6)) &&
      w20.push(...d.filter((v) => v >= 1 && v <= 20));
  }
  return { n: liste.length, w20: w20.length, schnitt: w20.length ? w20.reduce((a, b) => a + b, 0) / w20.length : null, einsen: w20.filter((v) => v === 1).length, zwanziger: w20.filter((v) => v === 20).length };
}

async function heldUebergeben(h) {
  let srv = partyServer.value;
  if (srv?.art !== `firebase` || !srv.db) {
    let blob = new Blob([JSON.stringify(h)], { type: `application/json` }),
      datei = new File([blob], `${(h.name || `Held`).replace(/[^\p{L}\d _-]/gu, ``)}.json`, { type: `application/json` });
    if (navigator.canShare?.({ files: [datei] })) return (await navigator.share({ files: [datei], title: h.name }), null);
    let a = document.createElement(`a`);
    return ((a.href = URL.createObjectURL(blob)), (a.download = datei.name), a.click(), null);
  }
  let code = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => UEBERGABE_ZEICHEN[b % UEBERGABE_ZEICHEN.length]).join(``);
  await srv.db.setzen(`uebergabe/${code}`, { held: JSON.stringify(h), t: Date.now(), name: h.name || `` });
  return code;
}

async function heldEmpfangen(code) {
  let srv = partyServer.value;
  if (srv?.art !== `firebase` || !srv.db) throw Error(`Zum Empfangen braucht die App den Online-Speicher der Runde (Menü → Konto).`);
  code = String(code || ``).toUpperCase().replace(/[^A-Z0-9]/g, ``);
  if (!code) throw Error(`Bitte den Code eintragen, zum Beispiel „K7M2QX“.`);
  let d = await srv.db.lesen(`uebergabe/${code}`);
  if (!d?.held) throw Error(`Unter diesem Code liegt kein Held (schon abgeholt oder Tippfehler?).`);
  if (Date.now() - (d.t || 0) > 864e5) throw (await srv.db.setzen(`uebergabe/${code}`, null).catch(() => {}), Error(`Der Code ist abgelaufen (gilt 24 Stunden).`));
  let h = or(JSON.parse(d.held));
  (Or([h], `kopie`), await srv.db.setzen(`uebergabe/${code}`, null).catch(() => {}));
  return h;
}

function HeldUebergabe() {
  let [wahl, setWahl] = useState(aktHeld.value?.id ?? ``),
    [code, setCode] = useState(null),
    [eingabe, setEingabe] = useState(``),
    [laeuft, setLaeuft] = useState(!1),
    [fehler, setFehler] = useState(``),
    online = partyServer.value?.art === `firebase`,
    link = code ? `${location.origin}${location.pathname}?held=${code}` : ``;
  return jsx(`div`, {
    class: `card`,
    children: [
      jsx(`h2`, { children: `Held übergeben` }),
      jsx(`div`, { class: `small muted`, style: `margin-bottom:8px`, children: online ? `Ein Held wandert per QR-Code auf ein anderes Gerät – ohne Konto. Der Code gilt 24 Stunden und wird beim Abholen gelöscht.` : `Ohne Online-Speicher wird der Held als Datei geteilt (z. B. per Messenger); auf dem anderen Gerät unter „Sicherung laden“ öffnen.` }),
      jsx(`div`, {
        class: `row`,
        style: `gap:6px`,
        children: [
          jsx(`select`, { class: `f grow`, value: wahl, "aria-label": `Held auswählen`, onChange: (x) => (setWahl(x.target.value), setCode(null)), children: alleHelden.value.map((h) => jsx(`option`, { value: h.id, children: h.name || `Unbenannt` }, h.id)) }),
          jsx(`button`, {
            class: `btn`,
            disabled: laeuft || !wahl,
            onClick: async () => {
              (setLaeuft(!0), setFehler(``));
              try {
                setCode(await heldUebergeben(alleHelden.value.find((h) => h.id === wahl)));
              } catch (x) {
                x?.name !== `AbortError` && setFehler(x.message);
              }
              setLaeuft(!1);
            },
            children: online ? `QR erzeugen` : `Teilen`,
          }),
        ],
      }),
      code && jsx(`div`, { class: `uebergabe-qr`, children: [jsx(Cd, { text: link }), jsx(`div`, { class: `einricht-code`, children: code }), jsx(`div`, { class: `small muted`, children: `Mit der Kamera des anderen Handys scannen – oder dort unter „Held empfangen“ den Code eingeben.` })] }),
      online &&
        jsx(Fragment, {
          children: [
            jsx(`h3`, { style: `margin:16px 0 6px;font-size:var(--fs-text)`, children: `Held empfangen` }),
            jsx(`div`, {
              class: `row`,
              style: `gap:6px`,
              children: [
                jsx(`input`, { class: `f grow`, value: eingabe, maxLength: 6, placeholder: `Code, z. B. K7QX2M`, style: `text-transform:uppercase;letter-spacing:.15em`, onInput: (x) => setEingabe(x.target.value) }),
                jsx(`button`, {
                  class: `btn ton`,
                  disabled: laeuft || eingabe.trim().length < 6,
                  onClick: async () => {
                    (setLaeuft(!0), setFehler(``));
                    try {
                      (await heldEmpfangen(eingabe), setEingabe(``));
                    } catch (x) {
                      setFehler(x.message);
                    }
                    setLaeuft(!1);
                  },
                  children: `Abholen`,
                }),
              ],
            }),
          ],
        }),
      fehler && jsx(`div`, { class: `warn`, style: `margin-top:8px`, children: fehler }),
    ],
  });
}

function sitzungLaden(code) {
  try {
    sitzungsLog.value = JSON.parse(localStorage.getItem(sitzungsSchluessel(code)) || `[]`);
  } catch {
    sitzungsLog.value = [];
  }
}

function sitzungEintragen(code, eintraege) {
  if (!eintraege.length) return;
  let l = [...sitzungsLog.value, ...eintraege.map((text) => ({ t: Date.now(), text }))].slice(-400);
  sitzungsLog.value = l;
  try {
    localStorage.setItem(sitzungsSchluessel(code), JSON.stringify(l));
  } catch {}
}

function sitzungsEreignisse(a, b) {
  let ev = [],
    neu = (x, y) => Object.keys(y ?? {}).filter((k) => y[k] && !(x ?? {})[k]),
    mit = b.mitglieder ?? {},
    name = (id) => mit[id]?.held ?? b.kampf?.gegner?.[id]?.name ?? `?`;
  for (let id of neu(a.mitglieder, b.mitglieder)) ev.push(`${mit[id].held || `Ein Held`} ist der Runde beigetreten`);
  let ka = a.kampf ?? {},
    kb = b.kampf ?? {};
  !ka.aktiv && kb.aktiv && ev.push(`⚔ Kampf begonnen`);
  ka.aktiv && !kb.aktiv && ev.push(`⚔ Kampf beendet nach ${ka.kr || 1} KR`);
  ka.aktiv && kb.aktiv && kb.kr > (ka.kr || 0) && ev.push(`Kampfrunde ${kb.kr}`);
  for (let [id, g] of Object.entries(kb.gegner ?? {})) {
    let v = ka.gegner?.[id];
    if (!g) continue;
    !v ? ev.push(`Gegner erscheint: ${g.name}`) : (v.lep ?? v.lepMax) > 0 && (g.lep ?? g.lepMax) <= 0 && ev.push(`${g.name} ist kampfunfähig`);
  }
  for (let [id, v] of Object.entries(ka.gegner ?? {})) v && !kb.gegner?.[id] && ev.push(`Gegner entfernt: ${v.name}`);
  for (let id of neu(a.verlauf, b.verlauf)) ev.push(`Belohnung an ${b.verlauf[id].anName}: ${b.verlauf[id].text}`);
  for (let id of neu(a.anfragen, b.anfragen)) {
    let q = b.anfragen[id];
    ev.push(`Probe angefordert: ${q.name}${q.mod ? ` (${q.mod > 0 ? `+` : ``}${q.mod})` : ``}`);
  }
  for (let [qid, q] of Object.entries(b.anfragen ?? {}))
    for (let hid of neu(a.anfragen?.[qid]?.antworten, q?.antworten)) {
      let r = q.antworten[hid];
      ev.push(`${name(hid)} – ${q.name}: ${r?.text ?? (r?.ok ? `gelungen` : `misslungen`)}`);
    }
  let gesehen = _rastGesehen;
  for (let [hid, akt] of Object.entries(b.aktionen ?? {}))
    // 1.169: ein Gegnerangriff wird erst beim Trefferwurf zum Schaden (gleiche Kennung)
    for (let id of [...neu(a.aktionen?.[hid], akt), ...Object.keys(akt ?? {}).filter((i) => akt[i]?.art === `schaden` && a.aktionen?.[hid]?.[i] && a.aktionen[hid][i].art !== `schaden`)]) {
      let x = akt[id];
      if (![`rast`, `schaden`, `zustand`, `auffuellen`, `hilfeAn`].includes(x?.art) && !(x?.art == null && x?.name)) continue;
      if (x.art === `auffuellen`) ev.push(`Alles aufgefüllt bei ${name(hid)}`);
      else if (x.art === `hilfeAn`) ev.push(`${x.von} hilft ${name(hid)}: ${x.name}`);
      else if (x.art === `rast`) {
        gesehen.has(id) || (gesehen.add(id), ev.push(`🌙 Nachtruhe für die Gruppe`));
      } else ev.push(x.art === `schaden` ? `Treffer an ${x.beglName ?? name(hid)}: ${x.tp} ${x.tpA ? `TP(A)` : `TP`}${x.text ? ` – ${x.text}` : ``}` : `Zustand an ${name(hid)}: ${x.name}`);
    }
  for (let id of neu(a.bilder, b.bilder)) ev.push(`Bild geteilt${b.bilder[id].titel ? `: ${b.bilder[id].titel}` : ``}`);
  let ca = a.info?.kalender,
    cb = b.info?.kalender;
  cb && ca && (ca.j !== cb.j || ca.m !== cb.m || ca.t !== cb.t) && ev.push(`📅 ${avDatumText(cb, cb.j, cb.m, cb.t)}`);
  return ev;
}

function SitzungsBeobachter() {
  let s = partySitzung.value,
    d = partyDaten.value,
    vor = useRef(null);
  useEffect(() => {
    s?.code && (sitzungLaden(s.code), (vor.current = null));
  }, [s?.code]);
  useEffect(() => {
    if (!s?.code || !d) return;
    vor.current && sitzungEintragen(s.code, sitzungsEreignisse(vor.current, d));
    vor.current = d;
  }, [d]);
  return null;
}

function SitzungsProtokoll() {
  let s = partySitzung.value,
    l = sitzungsLog.value,
    [alle, setAlle] = useState(!1),
    zeit = (t) => new Date(t).toLocaleTimeString(`de-DE`, { hour: `2-digit`, minute: `2-digit` }),
    heute = new Date().toDateString(),
    sicht = (alle ? l : l.filter((e) => new Date(e.t).toDateString() === heute)).slice().reverse();
  if (!s) return null;
  let inChronik = () => {
    let _d = new Date(),
      kopf = notizKopf(`${_d.getFullYear()}-${String(_d.getMonth() + 1).padStart(2, `0`)}-${String(_d.getDate()).padStart(2, `0`)}`),
      zeilen = sicht.slice().reverse().map((e) => `${zeit(e.t)} ${e.text}`),
      esc = (x) => x.replace(/&/g, `&amp;`).replace(/</g, `&lt;`).replace(/>/g, `&gt;`),
      html = `<div class="nz-datum">${esc(kopf)} – Sitzungs-Protokoll</div>` + zeilen.map((z) => `<div>${esc(z)}</div>`).join(``) + `<div><br></div>`,
      alt = meisterNotiz.value ?? {};
    meisterNotizSetzen(html + (alt.notizenHtml || ``), `${kopf} – Sitzungs-Protokoll\n${zeilen.join(`\n`)}\n\n${alt.notizen || ``}`);
    zeigeMeldung(`Protokoll in deine Notizen übernommen`, !1);
  };
  return jsx(Klappkarte, { hilfe: `Schreibt automatisch mit, was in der Runde passiert: Kämpfe, Treffer, Proben, Belohnungen, Bilder und neue Tage. Nur auf diesem Gerät gespeichert.`,
    id: `sitzung`,
    start: !0,
    titel: `Sitzungs-Protokoll`,
    info: `${sicht.length} Einträge`,
    children: [
      jsx(G, { value: alle ? `alle` : `heute`, options: [[`heute`, `Heute`], [`alle`, `Alle Sitzungen`]], onChange: (v) => setAlle(v === `alle`) }),
      sicht.length === 0
        ? jsx(`div`, { class: `small muted`, style: `margin-top:10px`, children: `Noch nichts passiert. Sobald die Runde spielt, erscheinen hier die Ereignisse.` })
        : jsx(`ol`, { class: `sitzung-liste`, children: sicht.slice(0, 120).map((e, i) => jsx(`li`, { children: [jsx(`time`, { children: zeit(e.t) }), jsx(`span`, { children: mz(e.text) })] }, e.t + `-` + i)) }),
      jsx(`div`, {
        class: `row`,
        style: `gap:8px;margin-top:10px`,
        children: [
          jsx(`button`, { class: `btn grow`, disabled: !sicht.length, onClick: inChronik, children: `In Notizen übernehmen` }),
          jsx(`button`, {
            class: `btn ton`,
            disabled: !l.length,
            onClick: () => {
              let alt = sitzungsLog.value;
              sitzungsLog.value = [];
              localStorage.removeItem(sitzungsSchluessel(s.code));
              zeigeMeldung(`Protokoll geleert`, () => ((sitzungsLog.value = alt), localStorage.setItem(sitzungsSchluessel(s.code), JSON.stringify(alt))));
            },
            children: `Leeren`,
          }),
        ],
      }),
    ],
  });
}

function klangCtx() {
  if (!KLANG.ctx) {
    let C = window.AudioContext || window.webkitAudioContext;
    KLANG.ctx = new C();
    KLANG.master = KLANG.ctx.createGain();
    KLANG.master.gain.value = klangLaut.value.gesamt ?? 0.8;
    KLANG.master.connect(KLANG.ctx.destination);
  }
  KLANG.ctx.state === `suspended` && KLANG.ctx.resume();
  return KLANG.ctx;
}

function klangRauschen(art) {
  if (KLANG.rausch[art]) return KLANG.rausch[art];
  let c = KLANG.ctx,
    n = c.sampleRate * 4,
    b = c.createBuffer(1, n, c.sampleRate),
    d = b.getChannelData(0),
    letzt = 0;
  for (let i = 0; i < n; i++) {
    let w = Math.random() * 2 - 1;
    art === `braun` ? ((letzt = (letzt + 0.02 * w) / 1.02), (d[i] = letzt * 3.5)) : (d[i] = w);
  }
  return (KLANG.rausch[art] = b);
}

function klangQuelle(art, ziel) {
  let s = KLANG.ctx.createBufferSource();
  return ((s.buffer = klangRauschen(art)), (s.loop = !0), s.connect(ziel), s.start(), s);
}

function klangFilter(typ, f, q = 1) {
  let x = KLANG.ctx.createBiquadFilter();
  return ((x.type = typ), (x.frequency.value = f), (x.Q.value = q), x);
}

function klangGain(v, ziel) {
  let g = KLANG.ctx.createGain();
  return ((g.gain.value = v), ziel && g.connect(ziel), g);
}

function klangLfo(f, tiefe, param) {
  let o = KLANG.ctx.createOscillator(),
    g = klangGain(tiefe);
  return ((o.frequency.value = f), o.connect(g), g.connect(param), o.start(), o);
}

function klangPling(ziel, f, dauer, laut, typ = `sine`, bis) {
  let c = KLANG.ctx,
    t = c.currentTime,
    o = c.createOscillator(),
    g = klangGain(0, ziel);
  o.type = typ;
  o.frequency.setValueAtTime(f, t);
  bis && o.frequency.exponentialRampToValueAtTime(bis, t + dauer);
  g.gain.setValueAtTime(laut, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  o.connect(g);
  o.start(t);
  o.stop(t + dauer + 0.05);
}

function klangKnacks(ziel, laut, dauer = 0.02, hp = 1800) {
  let c = KLANG.ctx,
    t = c.currentTime,
    s = c.createBufferSource(),
    f = klangFilter(`highpass`, hp),
    g = klangGain(0, ziel);
  s.buffer = klangRauschen(`weiss`);
  s.connect(f);
  f.connect(g);
  g.gain.setValueAtTime(laut, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  s.start(t, Math.random() * 3, dauer + 0.02);
}

function klangZufall(fn, min, max) {
  let an = !0,
    id,
    lauf = () => {
      an && (fn(), (id = setTimeout(lauf, min + Math.random() * (max - min))));
    };
  id = setTimeout(lauf, Math.random() * min);
  return () => ((an = !1), clearTimeout(id));
}

function klangTrommel(out, f, laut) {
  let c = KLANG.ctx,
    t = c.currentTime,
    o = c.createOscillator(),
    g = klangGain(0, out);
  o.type = `sine`;
  o.frequency.setValueAtTime(f * 1.6, t);
  o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
  o.frequency.exponentialRampToValueAtTime(f * 0.8, t + 0.6);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(laut, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
  o.connect(g);
  o.start(t);
  o.stop(t + 0.7);
  // Fell-Anschlag: kurzes, dumpfes Rauschen
  let s = c.createBufferSource(),
    lp = klangFilter(`lowpass`, 900),
    g2 = klangGain(0, out);
  s.buffer = klangRauschen(`weiss`);
  s.connect(lp);
  lp.connect(g2);
  g2.gain.setValueAtTime(laut * 0.5, t);
  g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
  s.start(t, Math.random() * 3, 0.1);
}

function klangPuffer(datei) {
  return (KLANG_PUFFER[datei] ??= fetch(datei)
    .then((r) => {
      if (!r.ok) throw Error(`Klang nicht gefunden`);
      return r.arrayBuffer();
    })
    .then((b) => new Promise((ok, fehl) => KLANG.ctx.decodeAudioData(b, ok, fehl)))
    .catch((e) => {
      delete KLANG_PUFFER[datei];
      throw e;
    }));
}

function klangDateiSzene(id, name, datei) {
  return {
    id,
    name,
    datei,
    start(out) {
      let src = null,
        aus = !1,
        c = KLANG.ctx,
        g = klangGain(0, out);
      klangPuffer(datei)
        .then((b) => {
          if (aus) return;
          src = c.createBufferSource();
          src.buffer = b;
          src.loop = !0;
          src.connect(g);
          src.start();
          g.gain.setTargetAtTime(1, c.currentTime, 0.4);
        })
        .catch(() => zeigeMeldung(`${name} konnte nicht geladen werden (offline?)`, !1, `fehler`));
      return () => {
        aus = !0;
        g.gain.setTargetAtTime(0, c.currentTime, 0.15);
        src && src.stop(c.currentTime + 0.6);
      };
    },
  };
}

function klangUmschalten(id) {
  klangCtx();
  klangPause.value && klangPauseUmschalten();
  let a = { ...klangAktiv.value };
  if (a[id]) (KLANG.laeufe[id]?.(), delete KLANG.laeufe[id], delete a[id]);
  else {
    let sz = KLANG_SZENEN.find((x) => x.id === id),
      g = klangGain(klangLaut.value[id] ?? 0.7, KLANG.master),
      stopp = sz.start(g);
    KLANG.laeufe[id] = () => (stopp(), setTimeout(() => g.disconnect(), 600));
    KLANG.laeufe[id].gain = g;
    a[id] = !0;
  }
  klangAktiv.value = a;
}

function klangLautSetzen(id, v) {
  klangLaut.value = { ...klangLaut.value, [id]: v };
  try {
    localStorage.setItem(`dsa41.klanglaut`, JSON.stringify(klangLaut.value));
  } catch {}
  id === `gesamt` ? KLANG.master && (KLANG.master.gain.value = v) : (KLANG.laeufe[id]?.gain && (KLANG.laeufe[id].gain.gain.value = v), KLANG.audios[id] && (KLANG.audios[id].volume = Math.min(1, v)));
}

function klangPauseUmschalten() {
  let p = !klangPause.value;
  klangPause.value = p;
  if (KLANG.ctx) p ? KLANG.ctx.suspend() : KLANG.ctx.resume();
  for (let [id, a] of Object.entries(KLANG.audios)) klangDateiSpielt.value[id] && (p ? a.pause() : a.play().catch(() => {}));
}

function klangAllesStopp() {
  klangPause.value = !1;
  KLANG.ctx?.state === `suspended` && KLANG.ctx.resume();
  for (let id of Object.keys(KLANG.laeufe)) KLANG.laeufe[id]();
  KLANG.laeufe = {};
  klangAktiv.value = {};
  for (let a of Object.values(KLANG.audios)) a.pause();
  klangDateiSpielt.value = {};
}

async function klangDb_(modus, fn) {
  let db = await klangDb();
  return new Promise((ok, fehl) => {
    let tx = db.transaction(`dateien`, modus),
      r = fn(tx.objectStore(`dateien`));
    tx.oncomplete = () => ok(r?.result);
    tx.onerror = () => fehl(tx.error);
  });
}

async function klangDateienLaden() {
  try {
    klangDateien.value = ((await klangDb_(`readonly`, (s) => s.getAll())) ?? []).map(({ id, name, groesse }) => ({ id, name, groesse })).sort((a, b) => a.name.localeCompare(b.name, `de`));
  } catch {
    klangDateien.value = [];
  }
}

async function klangDateiAbspielen(id) {
  let sp = { ...klangDateiSpielt.value };
  if (sp[id]) return (KLANG.audios[id]?.pause(), delete sp[id], (klangDateiSpielt.value = sp));
  if (!KLANG.audios[id]) {
    let d = await klangDb_(`readonly`, (s) => s.get(id)),
      a = new Audio(URL.createObjectURL(d.blob));
    a.loop = !0;
    a.volume = Math.min(1, klangLaut.value[id] ?? 0.7);
    a.onpause = () => {
      if (klangPause.value) return;
      let x = { ...klangDateiSpielt.value };
      (delete x[id], (klangDateiSpielt.value = x));
    };
    KLANG.audios[id] = a;
  }
  await KLANG.audios[id].play();
  klangDateiSpielt.value = { ...klangDateiSpielt.value, [id]: !0 };
}

function KlangRegler({ id, label }) {
  return jsx(`input`, { type: `range`, class: `klang-regler`, min: 0, max: 1, step: 0.05, value: klangLaut.value[id] ?? (id === `gesamt` ? 0.8 : 0.7), "aria-label": `Lautstärke ${label}`, onInput: (e) => klangLautSetzen(id, +e.target.value) });
}

/** schließt das Menü über den Verlauf, damit kein leerer Schritt für die Zurück-Taste bleibt */
function menueZu(danach) {
  meisterMenue.value && sheetSchliessen();
  danach && setTimeout(danach, meisterMenue.value ? 60 : 0);
}
/** 1.160: Zurück-Taste und Escape schließen das Menü des Meisters */
function MenueZurueck() {
  sheetZurueck(!0, () => (meisterMenue.value = !1));
  return null;
}
/** Lässt sich die Datei abspielen? */
const klangPruefen = (f) => new Promise((ja) => {
  if (!f.size) return ja(!1);
  let a = new Audio(), url = URL.createObjectURL(f), fertig = (ok) => (clearTimeout(uhr), URL.revokeObjectURL(url), ja(ok)), uhr = setTimeout(() => fertig(!0), 8000);
  a.preload = `metadata`; a.onloadedmetadata = () => fertig(!0); a.onerror = () => fertig(!1); a.src = url;
});
function SzenenKlaenge() {
  let akt = klangAktiv.value,
    sp = klangDateiSpielt.value,
    [fehler, setFehler] = useState(``),
    laeuft = Object.keys(akt).length + Object.keys(sp).length;
  useEffect(() => {
    klangDateienLaden();
  }, []);
  return jsx(Klappkarte, { hilfe: `Atmosphäre für den Spieltisch – spielt über dieses Gerät. Mehrere Klänge lassen sich mischen; beim ersten Abspielen wird der Klang geladen.`,
    id: `klaenge`,
    start: !1,
    titel: `Klänge`,
    info: laeuft ? `${laeuft} läuft` : `aus`,
    children: [
      jsx(`div`, {
        class: `klang-transport`,
        children: [
          jsx(`button`, { class: `btn` + (laeuft && !klangPause.value ? `` : ` ton`), disabled: !laeuft, "aria-label": klangPause.value ? `Abspielen` : `Pausieren`, onClick: klangPauseUmschalten, children: klangPause.value || !laeuft ? mz(`▶ Abspielen`) : `Pause` }),
          jsx(`button`, { class: `btn ton`, disabled: !laeuft, onClick: klangAllesStopp, children: mz(`■ Stoppen`) }),
        ],
      }),
      jsx(`div`, {
        class: `klang-raster`,
        children: KLANG_SZENEN.map((k) =>
          jsx(`div`, {
            class: `klang-kachel` + (akt[k.id] ? ` an` : ``),
            children: [
              jsx(`button`, { class: `klang-knopf`, "aria-pressed": !!akt[k.id], onClick: () => klangUmschalten(k.id), children: [jsx(`span`, { children: k.name })] }),
              jsx(KlangRegler, { id: k.id, label: k.name }),
            ],
          }, k.id),
        ),
      }),
      jsx(`h3`, { class: `klang-h`, children: `Eigene Musik` }),
      klangDateien.value.length === 0 && jsx(`div`, { class: `small muted`, children: `Lade MP3-Dateien hoch, z. B. Tavernenmusik oder ein Kampfthema. Sie bleiben auf diesem Gerät gespeichert und laufen in Schleife.` }),
      klangDateien.value.map((f) =>
        jsx(`div`, {
          class: `klang-datei` + (sp[f.id] ? ` an` : ``),
          children: [
            jsx(`button`, { class: `btn` + (sp[f.id] ? `` : ` ton`), "aria-label": `${f.name} ${sp[f.id] ? `anhalten` : `abspielen`}`, onClick: () => klangDateiAbspielen(f.id).catch(() => setFehler(`„${f.name}“ lässt sich auf diesem Gerät nicht abspielen.`)), children: sp[f.id] ? mz(`■`) : mz(`▶`) }),
            jsx(`div`, { class: `grow`, style: `min-width:0`, children: [jsx(`button`, { type: `button`, class: `klang-name btn-leer`, title: `Umbenennen`, onClick: async () => { let n = prompt(`Name des Klangs`, f.name)?.trim(); if (!n || n === f.name) return; let d = await klangDb_(`readonly`, (s) => s.get(f.id)); await klangDb_(`readwrite`, (s) => s.put({ ...d, name: n })); klangDateienLaden(); }, children: [f.name, ` ✎`] }), jsx(KlangRegler, { id: f.id, label: f.name })] }),
            jsx(`button`, {
              class: `btn txt`,
              "aria-label": `${f.name} löschen`,
              onClick: async () => {
                if (!confirm(`„${f.name}“ von diesem Gerät löschen?`)) return;
                (KLANG.audios[f.id]?.pause(), delete KLANG.audios[f.id]);
                (await klangDb_(`readwrite`, (s) => s.delete(f.id)), klangDateienLaden());
              },
              children: mz(`✕`),
            }),
          ],
        }, f.id),
      ),
      jsx(`label`, {
        class: `btn ton klein klang-hoch`,
        children: [
          `+ Musikdatei hinzufügen`,
          jsx(`input`, {
            type: `file`,
            accept: `audio/*`,
            multiple: !0,
            style: `display:none`,
            onChange: async (e) => {
              let liste = [...(e.target.files ?? [])];
              e.target.value = ``;
              setFehler(``);
              try {
                let schlecht = [];
                for (let f of liste) if (!(await klangPruefen(f))) schlecht.push(f.name); else await klangDb_(`readwrite`, (s) => s.put({ id: Kn(), name: f.name.replace(/\.[^.]+$/, ``), groesse: f.size, blob: f }));
                klangDateienLaden();
                schlecht.length && setFehler(`Keine abspielbare Musikdatei: ${schlecht.join(`, `)}`);
              } catch (x) {
                setFehler(`Speichern fehlgeschlagen: ${x.message}`);
              }
            },
          }),
        ],
      }),
      fehler && jsx(`div`, { class: `warn`, style: `margin-top:8px`, children: fehler }),
      jsx(`div`, {
        class: `row klang-fuss`,
        children: [jsx(`span`, { class: `small`, children: `Gesamt` }), jsx(KlangRegler, { id: `gesamt`, label: `gesamt` }), jsx(`button`, { class: `btn ton`, disabled: !laeuft, onClick: klangAllesStopp, children: `Alle stoppen` })],
      }),
    ],
  });
}

function WesenWahl({ arten, onWahl, nur }) {
  let erlaubt = (arten ?? Object.keys(WESEN_ART)).filter((k) => !nur || WESEN.some((w) => w.k === k && nur(w))),
    [art, setArt] = useState(``),
    [such, setSuch] = useState(``),
    [offen, setOffen] = useState(null),
    q = such.trim().toLowerCase(),
    liste = WESEN.filter((w) => erlaubt.includes(w.k) && (!nur || nur(w)) && (!art || w.k === art) && (!q || w.n.toLowerCase().includes(q))),
    // 1.142: zuerst Namen, die mit der Eingabe beginnen, dann Wortanfänge, dann der Rest
    rang = (n) => (n.startsWith(q) ? 0 : n.split(/[^\p{L}\d]+/u).some((x) => x.startsWith(q)) ? 1 : 2),
    gezeigt = (q ? [...liste].sort((a, b) => rang(a.n.toLowerCase()) - rang(b.n.toLowerCase())) : liste).slice(0, 80);
  return jsx(`div`, {
    class: `wesen-wahl`,
    children: [
      jsx(`input`, { class: `f`, type: `search`, value: such, placeholder: `Suchen, z. B. Wolf, Shruuf, Dschinn …`, "aria-label": `Bestiarium durchsuchen`, onInput: (e) => setSuch(e.target.value) }),
      jsx(`div`, {
        class: `chips kw-gruppen`,
        style: `margin:8px 0`,
        children: [jsx(`button`, { class: `chip` + (!art ? ` on` : ``), onClick: () => setArt(``), children: `Alle` }), ...erlaubt.map((k) => jsx(`button`, { class: `chip` + (art === k ? ` on` : ``), onClick: () => setArt(k), children: WESEN_ART[k] }, k))],
      }),
      jsx(`div`, {
        class: `wesen-liste`,
        role: `list`,
        children: [
          gezeigt.map((w) =>
            jsx(`div`, {
              class: `wesen-eintrag` + (offen === w.n ? ` auf` : ``),
              role: `listitem`,
              children: [
                jsx(`button`, {
                  class: `wesen-kopf`,
                  "aria-expanded": offen === w.n,
                  onClick: () => setOffen(offen === w.n ? null : w.n),
                  children: [jsx(`span`, { class: `grow`, children: [jsx(`b`, { children: w.n }), jsx(`span`, { class: `small muted`, style: `display:block`, children: `${WESEN_ART[w.k]} · ${wesenKurz(w)}` })] }), jsx(`span`, { class: `wesen-pfeil`, "aria-hidden": `true`, children: mz(`›`) })],
                }),
                offen === w.n &&
                  jsx(`div`, {
                    class: `wesen-details`,
                    children: [
                      jsx(WesenWerte, { w }),
                      jsx(`button`, { class: `btn block`, style: `margin-top:10px`, onClick: () => onWahl(w), children: `Übernehmen` }),
                    ],
                  }),
              ],
            }, w.n),
          ),
          liste.length > gezeigt.length && jsx(`div`, { class: `small muted`, style: `padding:8px`, children: `${liste.length - gezeigt.length} weitere – bitte genauer suchen.` }),
          liste.length === 0 && jsx(`div`, { class: `small muted`, style: `padding:8px`, children: `Nichts gefunden.` }),
        ],
      }),
    ],
  });
}

function WesenWerte({ w }) {
  let z = [
    [`INI`, w.ini],
    [`LeP`, w.lep],
    [`AsP`, w.asp],
    [`KaP`, w.kap],
    [`AuP`, w.aup],
    [`PA`, w.pa],
    [`RS`, w.rs],
    [`WS`, w.ws],
    [`KO`, w.ko],
    [`GS`, w.gs],
    [`MR`, w.mr],
    [`GW`, w.gw],
    [`FK`, w.fk],
    [`LO`, w.lo],
  ].filter(([, v]) => v != null && v !== ``);
  return jsx(Fragment, {
    children: [
      jsx(`div`, { class: `wesen-werte`, children: z.map(([k, v]) => jsx(`span`, { children: [jsx(`small`, { children: k }), jsx(`b`, { children: String(v) })] }, k)) }),
      (w.at ?? []).length > 0 &&
        jsx(`table`, {
          class: `wesen-at`,
          children: jsx(`tbody`, { children: w.at.map((a, i) => jsx(`tr`, { children: [jsx(`th`, { scope: `row`, children: a[0] }), jsx(`td`, { children: `DK ${a[1]}` }), jsx(`td`, { children: `AT ${a[2]}` }), jsx(`td`, { children: `TP ${a[3]}` })] }, i)) }),
        }),
      [
        [`Beschwörung`, w.bes && `${w.bes} · Beherrschung ${w.beh ?? `–`}${w.kosten ? ` · Basiskosten ${w.kosten} AsP` : ``}${w.wn ? ` · Wahrer Name ${w.wn}` : ``}`],
        [`Loyalität`, w.lo && w.unterhalt ? `Start-LO ${w.lo} · Unterhalt ${w.unterhalt}` : null],
        [`Eigenschaften`, w.eigw],
        [`Kampfregeln`, w.kampf],
        [`Besonderes`, w.eig],
        [`Hinweis`, w.hinweis],
        [`Quelle`, w.q],
      ]
        .filter(([, v]) => v)
        .map(([k, v]) => jsx(`div`, { class: `small wesen-zeile`, children: [jsx(`b`, { children: `${k}: ` }), v] }, k)),
    ],
  });
}

function begleiterWurf(b, titel, text, wuerfel, schritte) {
  let e = { titel: `${b.name}: ${titel}`, text, wuerfel, schritte, ok: /Treffer|pariert/.test(text) && !/nicht/.test(text), patzer: /Patzer/.test(text) };
  try {
    letzterWurf.value = e;
  } catch {}
  zeigeMeldung(`${b.name} – ${titel}: ${text}`, !1);
}

// 1.81: 1 und 20 mit Bestätigungswurf (WdS): bestätigte 1 = Glückstreffer mit doppelten TP, bestätigte 20 = Patzer
function begleiterBestaetigt(w, wert) {
  if ((w !== 1 && w !== 20) || !regelAn(aktHeld.value, `Glueck`)) return { w2: null, gluck: !1, patzer: !1 };
  let w2 = Y(20),
    gelingt = w2 !== 20 && w2 <= wert;
  return { w2, gluck: w === 1 && gelingt, patzer: w === 20 && !gelingt };
}

// 1.105: laufende Effekte (Zauber/Liturgien) auf Begleitern
function begleiterEff(b, k) {
  return (b.effekte ?? []).filter((x) => x.rest > 0).reduce((s, x) => s + (Number(x.mods?.[k]) || 0), 0);
}
function begleiterMitEffekten(b) {
  // 1.144: Wunden wirken wie bei Gegnern, je −2 auf AT und PA (INI rechnet die Zugfolge)
  let wu = wundAbzug(b);
  if (!wu && !(b.effekte ?? []).some((x) => x.rest > 0)) return b;
  let at = begleiterEff(b, `at`) - wu, pa = begleiterEff(b, `pa`) - wu, rs = begleiterEff(b, `rs`), tp = begleiterEff(b, `tp`), gs = begleiterEff(b, `gs`), mr = begleiterEff(b, `mr`),
    x2 = (k) => (b.effekte ?? []).some((x) => x.rest > 0 && x.x2?.includes(k)),
    zahl = (v, d) => (d && v !== `` && v != null && Number.isFinite(Number(v)) ? Number(v) + d : v),
    tpPlus = (t, d) => {
      if (!d) return t;
      let m = String(t).match(/^(.*?)([+-]\d+)$/), n = (m ? Number(m[2]) : 0) + d, kern = m ? m[1] : t;
      return n ? `${kern}${n > 0 ? `+` : ``}${n}` : kern;
    },
    g = zahl(b.gs, gs);
  return {
    ...b,
    pa: zahl(b.pa, pa),
    rs: zahl(b.rs, rs),
    gs: Number.isFinite(Number(g)) && g !== `` ? Math.max(1, Math.floor((Number(g) * (x2(`gs`) ? 2 : 1)) / ((b.effekte ?? []).some((x) => x.rest > 0 && x.halb?.includes(`gs`)) ? 2 : 1))) : g,
    ini: x2(`ini`) ? String(b.ini ?? ``).replace(/^(\d+)/, (z) => String(Number(z) * 2)) : b.ini,
    mr: zahl(b.mr, mr),
    at: (b.at ?? []).map((a) => ({ ...a, at: (Number(a.at) || 0) + at, tp: tpPlus(a.tp, tp) })),
  };
}
function begleiterAngriff(b, a) {
  let w = Y(20),
    bs = begleiterBestaetigt(w, a.at),
    ok = w === 1 || (w !== 20 && w <= a.at),
    tp = ok ? _i(tpZerlegen(a.tp || `1W6`).tp || `1W6`) : null,
    summe = tp ? (bs.gluck ? 2 * tp.summe : tp.summe) : 0,
    ohneTp = ok && !(tp.summe > 0),
    txt = ohneTp ? `Treffer, Schaden nach Angabe: ${a.tp || `siehe Notiz`}` : bs.gluck ? `Glückstreffer! ${summe} TP` : bs.patzer ? `Patzer` : ok ? `Treffer: ${summe} TP` : `daneben`,
    best = bs.w2 != null ? [[`Bestätigung W20`, `${bs.w2} gegen AT ${a.at} – ${w === 1 ? (bs.gluck ? `bestätigt` : `nicht bestätigt, normaler Treffer`) : bs.patzer ? `Patzer bestätigt` : `kein Patzer, nur daneben`}`]] : [];
  begleiterWurf(b, `${a.n} (AT ${a.at})`, txt, [w], [[`W20`, `${w} gegen AT ${a.at}`], ...best, ...(tp ? [[`TP ${a.tp}`, `${tp.txt} = ${tp.summe}${bs.gluck ? ` ×2 = ${summe}` : ``}`]] : [])]);
}

function begleiterParade(b) {
  let w = Y(20),
    bs = begleiterBestaetigt(w, b.pa),
    ok = w === 1 || (w !== 20 && w <= b.pa),
    best = bs.w2 != null ? [[`Bestätigung W20`, `${bs.w2} gegen PA ${b.pa}`]] : [];
  begleiterWurf(b, `Parade (PA ${b.pa})`, bs.patzer ? `Patzer` : bs.gluck ? `Glückliche Parade` : ok ? `pariert` : `nicht pariert`, [w], [[`W20`, `${w} gegen PA ${b.pa}`], ...best]);
}

/** INI-Wurf eines Begleiters ohne Anzeige */
function begleiterIniWert(b) {
  // 1.156: wie beim Gegner, auch „8/16+1W6“ und „LE/20+1W6“
  let [basis, wuerfel] = wesenIni({ ini: b.ini, lep: b.lepMax }),
    hatW = /W/i.test(b.ini || ``),
    r = _i(wuerfel),
    eff = begleiterEff(b, `ini`),
    sum = (hatW ? basis + r.summe : basis) + eff;
  return { summe: sum, zeile: [`INI ${b.ini}`, hatW ? `${basis} + ${r.txt}${eff ? ` ${eff > 0 ? `+` : `−`} ${Math.abs(eff)} (Effekte)` : ``} = ${sum}` : String(sum)] };
}
function begleiterIni(b) {
  let r = begleiterIniWert(b);
  begleiterWurf(b, `Initiative`, `INI ${r.summe}`, [], [r.zeile]);
  // 1.155: im laufenden Kampf gilt der Wurf auch in der Zugfolge
  aktHeld.value?.kampf?.kr?.ini != null && heldAendern((h) => { let z = (h.begleiter ?? []).find((x) => x.id === b.id); z && (z.kini = { v: r.summe, t: h.kampf.lage?.t ?? 0 }); });
}

function BegleiterKarte({ b: b0, i, setze, loesche }) {
  let b = begleiterMitEffekten(b0),
    effL = (b0.effekte ?? []).filter((x) => x.rest > 0),
    [bearb, setBearb] = useState(!1),
    s = (f) => setze((x) => ({ ...x, ...f(x) })),
    feld = (k, l, typ = `text`) =>
      jsx(`label`, {
        class: `begl-feld`,
        children: [jsx(`span`, { class: `small muted`, children: l }), jsx(`input`, { class: `f`, type: typ, value: b0[k] ?? ``, onInput: (e) => s(() => ({ [k]: typ === `number` ? +e.target.value || 0 : e.target.value })) })],
      });
  return jsx(`div`, {
    class: `card begl-karte`,
    children: [
      jsx(`div`, {
        class: `row`,
        style: `align-items:flex-start;gap:8px`,
        children: [
          jsx(`div`, { class: `grow`, children: [jsx(`h3`, { class: `begl-name`, children: b.name }), jsx(`div`, { class: `small muted`, children: [WESEN_ART[b.art] ?? `Begleiter`, b.wesen && b.wesen !== b.name ? ` · ${b.wesen}` : ``] })] }),
          jsx(`button`, { class: `btn txt`, "aria-expanded": bearb, onClick: () => setBearb(!bearb), children: bearb ? `Fertig` : `Bearbeiten` }),
        ],
      }),
      jsx(`div`, {
        class: `begl-energie`,
        children: [
          jsx(`div`, { class: `begl-balken`, children: [jsx(`span`, { children: `LeP` }), jsx(`div`, { class: `begl-bar`, children: jsx(`i`, { style: { width: `${Math.max(0, Math.min(100, (b.lep / Math.max(1, b.lepMax)) * 100))}%` }, class: b.lep <= b.lepMax / 4 ? `kritisch` : `` }) }), jsx(Zaehler, { value: b.lep, min: -99, max: b.lepMax * 2, onChange: (v) => s(() => ({ lep: v })) }), jsx(`span`, { class: `small muted`, children: `/ ${b.lepMax}` })] }),
          b.aspMax > 0 && jsx(`div`, { class: `begl-balken`, children: [jsx(`span`, { children: `AsP` }), jsx(`div`, { class: `begl-bar asp`, children: jsx(`i`, { style: { width: `${Math.max(0, Math.min(100, (b.asp / b.aspMax) * 100))}%` } }) }), jsx(Zaehler, { value: b.asp, min: 0, max: b.aspMax * 2, onChange: (v) => s(() => ({ asp: v })) }), jsx(`span`, { class: `small muted`, children: `/ ${b.aspMax}` })] }),
        ],
      }),
      effL.length > 0 && jsx(`div`, { class: `begl-effekte small`, children: effL.map((x) => jsx(`div`, { class: `row eff-zeile` + effektRahmen(x), style: `gap:6px;align-items:center`, children: [
        jsx(`span`, { class: `grow`, children: [jsx(`b`, { children: x.name }), ` · noch ${x.rest} ${x.einheit}`, effektText(x) ? ` · ${effektText(x)}` : ``] }),
        jsx(`button`, { class: `btn txt`, "aria-label": `${x.name}: eine Einheit weniger`, onClick: () => s((y) => ({ effekte: (y.effekte ?? []).map((z) => (z.id === x.id ? { ...z, rest: z.rest - 1 } : z)).filter((z) => z.rest > 0) })), children: `−1` }),
        jsx(`button`, { class: `btn txt`, "aria-label": `${x.name} beenden`, onClick: () => s((y) => ({ effekte: (y.effekte ?? []).filter((z) => z.id !== x.id) })), children: mz(`✕`) }),
      ] }, x.id)) }),
      jsx(`div`, { class: `wesen-werte`, children: [[`INI`, b.ini], [`PA`, b.pa], [`RS`, b.rs], [`MR`, b.mr], [`GS`, b.gs], [`LO`, b0.lo]].filter(([, v]) => v !== `` && v != null).map(([k, v]) => jsx(`span`, { children: [jsx(`small`, { children: k }), jsx(`b`, { children: String(v) })] }, k)) }),
      jsx(`div`, {
        class: `begl-aktionen`,
        children: [
          ...(b.at ?? []).map((a, j) => jsx(`button`, { class: `btn`, onClick: () => (kampfGegner(aktHeld.value).length ? (beglOffen.value = { id: b.id, nr: j }) : begleiterAngriff(b, a)), children: [a.n, jsx(`small`, { children: ` AT ${a.at} · ${a.tp}` })] }, j)),
          b.pa > 0 && jsx(`button`, { class: `btn ton`, onClick: () => (kampfGegner(aktHeld.value).length ? (beglOffen.value = { id: b.id, nr: -1 }) : begleiterParade(b)), children: `Parade ${b.pa}` }),
          b.ini && jsx(`button`, { class: `btn ton`, onClick: () => begleiterIni(b), children: `INI würfeln` }),
          Number(b0.lo) > 0 && jsx(`button`, { class: `btn ton`, onClick: () => { let w = Y(20), ok = w === 1 || (w !== 20 && w <= Number(b0.lo)); begleiterWurf(b, `Loyalitätsprobe (LO ${b0.lo})`, ok ? `gehorcht` : `verweigert den Befehl`, [w], [[`W20`, `${w} gegen LO ${b0.lo}`]]); }, children: `Loyalität ${b0.lo}` }),
          b0.art === `tier` && jsx(TierAusbildung, { b: b0, setze }),
        ],
      }),
      b0.lep < b0.lepMax && jsx(`button`, { class: `btn txt`, style: `margin-top:8px;padding-left:0`, onClick: () => { let w = Y(6); s((x) => ({ lep: Math.min(x.lepMax, x.lep + w), ...(x.aspMax > 0 ? { asp: Math.min(x.aspMax, (x.asp ?? 0) + Y(6)) } : {}) })); zeigeMeldung(`${b0.name}: Nachtruhe, LeP +${w}`, !1); }, children: `Nachtruhe (+1W6 LeP${b0.aspMax > 0 ? ` und AsP` : ``})` }),
      b0.wunden > 0 && gegnerWundenAn() && jsx(`div`, { class: `row`, style: `margin-top:8px;align-items:center`, children: [jsx(`span`, { class: `grow small`, children: `${b0.wunden === 1 ? `1 Wunde` : `${b0.wunden} Wunden`}: AT, PA und INI −${2 * b0.wunden}` }), jsx(`button`, { class: `btn txt`, onClick: () => s((x) => ({ wunden: Math.max(0, (x.wunden || 0) - 1) })), children: `Wunde heilen` })] }),
      jsx(`div`, { class: `begl-kampf`, children: [jsx(`span`, { class: `grow`, children: [`Kämpft mit`, b0.versteckt && b0.kampf !== !1 && jsx(`div`, { class: `small muted`, children: `Erst möglich, wenn er für die Gruppe sichtbar ist.` })] }), jsx(SchalterFeld, { label: `${b.name} kämpft mit`, checked: b0.kampf !== !1, onChange: (v) => s(() => ({ kampf: v })) })] }),
      b.notiz && !bearb && jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: b.notiz }),
      bearb &&
        jsx(`div`, {
          class: `begl-bearb`,
          children: [
            jsx(`div`, { class: `begl-raster`, children: [feld(`name`, `Name`), feld(`ini`, `INI`), feld(`lepMax`, `LeP max.`, `number`), feld(`aspMax`, `AsP max.`, `number`), feld(`pa`, `PA`, `number`), feld(`rs`, `RS`, `number`), feld(`mr`, `MR`), feld(`lo`, `Loyalität`, `number`), feld(`gs`, `GS`)] }),
            jsx(`h4`, { style: `margin:12px 0 4px`, children: `Angriffe` }),
            (b0.at ?? []).map((a, j) =>
              jsx(`div`, {
                class: `begl-at-zeile`,
                children: [
                  jsx(`input`, { class: `f`, value: a.n, "aria-label": `Name des Angriffs`, onInput: (e) => s((x) => ({ at: x.at.map((y, k) => (k === j ? { ...y, n: e.target.value } : y)) })) }),
                  jsx(`input`, { class: `f`, type: `number`, value: a.at, "aria-label": `AT`, onInput: (e) => s((x) => ({ at: x.at.map((y, k) => (k === j ? { ...y, at: +e.target.value || 0 } : y)) })) }),
                  jsx(`input`, { class: `f`, value: a.tp, "aria-label": `TP`, onInput: (e) => s((x) => ({ at: x.at.map((y, k) => (k === j ? { ...y, tp: e.target.value } : y)) })) }),
                  jsx(`button`, { class: `btn txt`, "aria-label": `Angriff entfernen`, onClick: () => s((x) => ({ at: x.at.filter((_, k) => k !== j) })), children: mz(`✕`) }),
                ],
              }, j),
            ),
            jsx(`button`, { class: `btn ton`, onClick: () => s((x) => ({ at: [...(x.at ?? []), { n: `Angriff`, dk: `H`, at: 10, tp: `1W6` }] })), children: `+ Angriff` }),
            jsx(`label`, { class: `fl`, children: `Notiz` }),
            jsx(`textarea`, { class: `f`, rows: 3, value: b.notiz, onInput: (e) => s(() => ({ notiz: e.target.value })) }),
            jsx(`div`, { class: `row`, style: `align-items:center;margin-top:10px`, children: [jsx(`span`, { class: `grow`, children: `Für die Gruppe sichtbar` }), jsx(SchalterFeld, { label: `Für die Gruppe sichtbar`, checked: b.versteckt !== !0, onChange: (v) => s(() => ({ versteckt: !v })) })] }),
            jsx(`button`, { class: `btn ton block gefahr`, style: `margin-top:12px`, onClick: loesche, children: `Begleiter entlassen` }),
          ],
        }),
    ],
  });
}

function BegleiterSeite() {
  let e = aktHeld.value,
    liste = e.begleiter ?? [],
    [neu, setNeu] = useState(!1),
    aendern = (fn, log) =>
      heldAendern((h) => {
        h.begleiter = fn([...(h.begleiter ?? [])]);
      }, log);
  return jsx(Fragment, {
    children: [
      jsx(`div`, { class: `small muted`, style: `margin:0 4px 10px`, children: `Tiere, Dämonen, Elementare, Golems oder Untote an deiner Seite. Die Werte kommen aus dem Bestiarium und lassen sich anpassen.` }),
      liste.length === 0 && jsx(`div`, { class: `card leer`, children: `Noch kein Begleiter. Wähle unten einen aus dem Bestiarium.` }),
      liste.map((b, i) =>
        jsx(BegleiterKarte, {
          b,
          i,
          setze: (f) => aendern((l) => ((l[i] = f(l[i])), l)),
          loesche: () => {
            let alt = liste;
            aendern((l) => (l.splice(i, 1), l), { art: `Begleiter`, text: `${b.name} entlassen` });
            zeigeMeldung(`${b.name} entlassen`, () => heldAendern((h) => (h.begleiter = alt)));
          },
        }, b.id),
      ),
      jsx(`button`, { class: `btn block`, style: `margin:4px 0 12px`, onClick: () => setNeu(!0), children: `+ Begleiter hinzufügen` }),
      jsx(Sheet, {
        open: neu,
        onClose: () => setNeu(!1),
        children: neu &&
          jsx(Fragment, {
            children: [
              jsx(`h3`, { children: `Begleiter wählen` }),
              jsx(WesenWahl, { arten: BEGLEITER_ARTEN, onWahl: (w) => (aendern((l) => [...l, begleiterAusWesen(w)], { art: `Begleiter`, text: `${w.n} schließt sich an` }), setNeu(!1), zeigeMeldung(`${w.n} begleitet dich jetzt`, !1)) }),
              jsx(`button`, { class: `btn ton block`, style: `margin-top:10px`, onClick: () => (aendern((l) => [...l, begleiterLeer()]), setNeu(!1)), children: `Eigenen Begleiter anlegen` }),
            ],
          }),
      }),
    ],
  });
}

function BegleiterParty({ m }) {
  let l = (m?.begleiter ?? []).filter(Boolean);
  if (!l.length) return null;
  return jsx(`div`, {
    class: `begl-party`,
    children: l.map((b, i) =>
      jsx(`div`, {
        class: `begl-chip`,
        children: [jsx(`span`, { "aria-hidden": `true`, children: mz(`🐾`) }), jsx(`b`, { children: b.n }), jsx(`span`, { class: `small muted`, children: `LeP ${b.lep}/${b.lepMax}${b.at ? ` · AT ${b.at}` : ``}${b.pa != null ? ` · PA ${b.pa}` : ``}` })],
      }, i),
    ),
  });
}

// null = unbekannt, {ok, uid, info}
function schluesselNeu() {
  let z = `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`;
  let a = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => z[b % z.length]).join(``);
  return `${a.slice(0, 4)}-${a.slice(4, 8)}-${a.slice(8)}`;
}

function schluesselLokal(code, neu) {
  try {
    let m = JSON.parse(localStorage.getItem(`dsa41.meisterschluessel`) || `{}`);
    if (neu !== void 0) (m[code] = neu), localStorage.setItem(`dsa41.meisterschluessel`, JSON.stringify(m));
    return m[code] ?? null;
  } catch {
    return null;
  }
}

async function meisterRechtPruefen() {
  let s = partySitzung.value,
    srv = partyServer.value;
  if (!s || s.rolle !== `meister` || srv?.art !== `firebase`) return (meisterRecht.value = { ok: !0, lokal: !0 });
  try {
    let uid = await meineUid(),
      info = (await srv.lesen(s.code, `info`)) ?? {},
      ok = !info.meisterUid || info.meisterUid === uid;
    meisterRecht.value = { ok, uid, code: s.code };
    if (ok) {
      // Schlüssel einmalig anlegen, solange dieses Gerät Meister ist
      let k = schluesselLokal(s.code);
      if (!k) {
        k = schluesselNeu();
        try {
          await srv.db.setzen(`meisterschluessel/${s.code}`, k);
          schluesselLokal(s.code, k);
        } catch {}
      }
      meisterRecht.value = { ok, uid, code: s.code, schluessel: schluesselLokal(s.code) };
    }
  } catch (e) {
    meisterRecht.value = { ok: !0, fehler: e.message };
  }
}

async function meisterRechtUebernehmen(k) {
  let s = partySitzung.value,
    srv = partyServer.value,
    uid = await meineUid();
  // auch ohne Bindestriche oder mit Leerzeichen
  k = String(k || ``).toUpperCase().replace(/[^A-Z0-9]/g, ``).replace(/(.{4})(?=.)/g, `$1-`);
  await srv.db.setzen(`meisterwechsel/${s.code}/${uid}`, k).catch(() => {
    throw Error(`Der Schlüssel passt nicht – oder die Firebase-Regeln sind noch alt (neu seit 1.56).`);
  });
  await srv.ergaenzen(s.code, `info`, { meisterUid: uid });
  schluesselLokal(s.code, k);
  await meisterRechtPruefen();
}

function MeisterRechtKarte() {
  let r = meisterRecht.value,
    [k, setK] = useState(``),
    [laeuft, setLaeuft] = useState(!1),
    [fehler, setFehler] = useState(``);
  useEffect(() => {
    meisterRechtPruefen();
  }, [partySitzung.value?.code]);
  if (!r || r.ok) return null;
  return jsx(`div`, {
    class: `card meister-recht`,
    role: `alert`,
    children: [
      jsx(`h3`, { children: `Dieses Gerät ist noch nicht als Meister eingetragen` }),
      jsx(`p`, { class: `small`, children: `Die Runde wurde auf einem anderen Gerät oder Browser gegründet. Darum lehnt der Server Kalender, Nachtruhe, Kampf und Karte von hier ab. Gib den Meister-Schlüssel ein – du findest ihn auf dem ursprünglichen Gerät unter Party.` }),
      jsx(`div`, {
        class: `row`,
        style: `gap:6px`,
        children: [
          jsx(`input`, { class: `f grow`, value: k, placeholder: `XXXX-XXXX-XXXX`, "aria-label": `Meister-Schlüssel`, style: `text-transform:uppercase;letter-spacing:.08em`, onInput: (e) => setK(e.target.value) }),
          jsx(`button`, {
            class: `btn`,
            disabled: laeuft || k.trim().length < 12,
            onClick: async () => {
              (setLaeuft(!0), setFehler(``));
              try {
                (await meisterRechtUebernehmen(k), zeigeMeldung(`Dieses Gerät ist jetzt Meister`, !1, `ok`));
              } catch (e) {
                setFehler(e.message);
              }
              setLaeuft(!1);
            },
            children: `Übernehmen`,
          }),
        ],
      }),
      fehler && jsx(`div`, { class: `warn`, style: `margin-top:8px`, children: fehler }),
      jsx(`details`, {
        style: `margin-top:10px`,
        children: [
          jsx(`summary`, { class: `small`, children: `Kein Schlüssel vorhanden?` }),
          jsx(`p`, { class: `small muted`, children: [`Dann einmalig in der Firebase-Konsole unter Realtime Database den Eintrag `, jsx(`code`, { children: `parties/${r.code}/info/meisterUid` }), ` auf diese Kennung setzen:`] }),
          jsx(`code`, { class: `uid-code`, children: r.uid }),
          jsx(`button`, { class: `btn ton`, style: `margin-top:6px`, onClick: () => kopieren(r.uid).then(() => zeigeMeldung(`Kennung kopiert`, !1, `ok`)), children: `Kennung kopieren` }),
        ],
      }),
    ],
  });
}

function MeisterSchluesselAnzeige() {
  let r = meisterRecht.value;
  if (!r?.ok || !r.schluessel) return null;
  return jsx(Klappkarte, { hilfe: `Mit diesem Meister-Schlüssel leitest du die Runde auch von einem anderen Gerät oder Browser. Nicht an Spieler weitergeben.`,
    id: `party.schluessel`,
    titel: `Anderes Gerät als Meister`,
    info: `Meister-Schlüssel`,
    start: !1,
    children: [
      jsx(`div`, { class: `row`, style: `align-items:center;gap:8px`, children: [jsx(`code`, { class: `einricht-code schluessel-code grow`, children: r.schluessel }), jsx(`button`, { class: `btn ton`, onClick: () => kopieren(r.schluessel).then(() => zeigeMeldung(`Schlüssel kopiert`, !1, `ok`)), children: `Kopieren` })] }),
    ],
  });
}

export { impGenau, impNicht, impLit, impAngabe, impSonderform };
export {
  Kalender,
  lageWerte,
  LageZelle,
  LageTabelle,
  Lagebild,
  Meisterschirm,
  nscPasst,
  nscBerufForm,
  nscErzeugen,
  nscSpeichern,
  NscKarte,
  impNorm,
  impLev,
  impKat,
  impProf2Vorteil,
  impTp,
  impWaffeMerken,
  impFinde,
  impLeer,
  impZahl,
  MeisterApp,
  MeldungZeile,
  HeldLoeschenDialog,
  ErholungGlobal,
  zauberKosten,
  SchnellMagie,
  LaufendeEffekte,
  istW20Wurf,
  wurfStatistik,
  heldUebergeben,
  heldEmpfangen,
  HeldUebergabe,
  sitzungLaden,
  sitzungEintragen,
  sitzungsEreignisse,
  SitzungsBeobachter,
  SitzungsProtokoll,
  klangCtx,
  klangRauschen,
  klangQuelle,
  klangFilter,
  klangGain,
  klangLfo,
  klangPling,
  klangKnacks,
  klangZufall,
  klangTrommel,
  klangPuffer,
  klangDateiSzene,
  klangUmschalten,
  klangLautSetzen,
  klangPauseUmschalten,
  klangAllesStopp,
  klangDb_,
  klangDateienLaden,
  klangDateiAbspielen,
  KlangRegler,
  SzenenKlaenge,
  WesenWahl,
  WesenWerte,
  begleiterWurf,
  begleiterBestaetigt,
  begleiterAngriff,
  begleiterParade,
  begleiterIni,
  begleiterIniWert,
  begleiterMitEffekten,
  BegleiterKarte,
  BegleiterSeite,
  BegleiterParty,
  schluesselNeu,
  schluesselLokal,
  meisterRechtPruefen,
  meisterRechtUebernehmen,
  MeisterRechtKarte,
  MeisterSchluesselAnzeige,
};
