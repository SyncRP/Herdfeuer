import { kopieren } from './einmal.js';
import { nm as Fussnote } from './einstellungen.js';
import { useEffect, useRef } from '../app.js';
// Herdfeuer – Oberfläche: start (seit 1.93.4 aus app.js ausgelagert)
import { Vd } from './party.js';
import { einladungGemerkt } from '../app.js';
import { mz } from '../zeichen.js';
import {
  Af,
  BILD_MAX,
  Dd,
  Df,
  EINRICHT_SCHRITTE,
  Ff,
  Fragment,
  Icon,
  If,
  MEISTER_PORTRAIT,
  Qu,
  aktHeld,
  alleHelden,
  heldAendern,
  anmeldung,
  fehlerText,
  firebaseKonfig,
  heldenSpeichern,
  hf,
  importNachfrage,
  istMeister,
  jsx,
  meisterNotiz,
  meisterSicht,
  modusSetzen,
  mr,
  notizOffen,
  offeneSicht,
  partyDaten,
  partyServer,
  partySitzung,
  pr,
  sheetSchliessen,
  startWahl,
  useState,
  zeigeMeldung,
  zeitKurz,
} from '../app.js';
import {
  EIGENSCHAFTEN,
} from '../kern/werte.js';
import {
  Klappkarte,
  Lr,
  SchalterFeld,
  Sheet,
  Zaehler,
  InfoI,
} from './bausteine.js';
import {
  FotoSeite,
  heldAusImport,
  heldEinlesen,
  heldStarten,
  importOffen,
} from './einlesen.js';
import {
  KatalogWahl,
  portraitPfad,
} from './held.js';
import {
  Wl,
} from './kampf.js';
import {
  KontoSeite,
} from './konto.js';
import {
  NotizMitSeiten,
} from './notizen.js';
import {
  $d,
  $u,
  Cd,
  Ld,
  SpielKarte,
  SpielKarteBasis,
  WerteVoll,
  _f,
  belohnungSenden,
  ed,
  nd,
  SE_WAHL,
  gf,
  kampfReihe,
  partyGruenden,
} from './party.js';
import {
  Avatar,
} from './status.js';

function StartWahl() {
  let [lauf, setLauf] = useState(``),
    [erg, setErg] = useState(null),
    [fehler, setFehler] = useState(``),
    [aus, setAus] = useState({}),
    // 1.92: fotografierte Seiten sammeln, dann gemeinsam einlesen
    [seiten, setSeiten] = useState([]),
    zu = () => ((startWahl.value = !1), setErg(null), setFehler(``), setLauf(``), setSeiten([])),
    einlesen = async (f) => {
      if (!f || (Array.isArray(f) && !f.length)) return;
      setSeiten([]);
      (setFehler(``), setLauf(`Wird gelesen …`));
      try {
        let r = await heldEinlesen(f, setLauf),
          n = Object.keys(r.eig).length + Object.keys(r.tal).length + Object.keys(r.kt).length + Object.keys(r.zau).length;
        if (!n) throw Error(`In der Datei wurden keine Werte erkannt.`);
        setErg(r);
      } catch (e) {
        setFehler(e.message || String(e));
      }
      setLauf(``);
    };
  if (!startWahl.value) return null;
  let anz = erg && { eig: Object.keys(erg.eig).length, tal: Object.keys(erg.tal).length, kt: Object.keys(erg.kt).length, zau: Object.keys(erg.zau).length, vn: Object.keys(erg.vn).length, sf: Object.keys(erg.sf).length, waffen: erg.waffen?.length ?? 0, ruestung: erg.ruestung?.length ?? 0 },
    zeile = (k, t, l) => jsx(Wl, { t: `${t} (${anz[k]})`, s: l, children: jsx(SchalterFeld, { checked: aus[k] !== !1 && anz[k] > 0, onChange: (e) => setAus({ ...aus, [k]: e }), label: t }) });
  return jsx(Sheet, {
    open: !0,
    onClose: zu,
    children: [
      jsx(`h3`, { children: erg ? `Eingelesen: ${erg.name || `ohne Namen`}` : `Neuer Held` }),
      !erg &&
        jsx(Fragment, {
          children: [
            jsx(`button`, {
              class: `btn block`,
              style: `margin-top:10px`,
              onClick: () => (zu(), mr(`Neuer Held`), setTimeout(() => (offeneSicht.value = `ers`), 30)),
              children: `Neu erschaffen (Assistent)`,
            }),
            jsx(`div`, { class: `small muted`, style: `margin:14px 0 6px`, children: `Oder einen bestehenden Helden einlesen: dein Excel-Heldenbogen (.xlsx), ein Export der Helden-Software (.xml), ein PDF-Heldenbogen oder Fotos der Bogenseiten (je Seite ein Foto). Fotos und eingescannte PDFs werden per Texterkennung gelesen – das ist ungenauer und braucht beim ersten Mal Internet.` }),
            jsx(`label`, {
              class: `btn ton block`,
              style: `display:block;text-align:center;position:relative`,
              children: [
                lauf ? lauf : `Datei oder Foto wählen …`,
                jsx(`input`, {
                  type: `file`,
                  accept: `.xlsx,.xlsm,.xls,.ods,.xml,.pdf,image/*`,
                  multiple: !0,
                  style: `display:none`,
                  disabled: !!lauf,
                  onChange: (e) => einlesen([...(e.target.files ?? [])]),
                }),
              ],
            }),
            jsx(`label`, {
              class: `btn txt block`,
              style: `display:block;text-align:center;position:relative;margin-top:6px`,
              children: [seiten.length ? mz(`📷 Seite ${seiten.length + 1} fotografieren`) : mz(`📷 Foto aufnehmen`), jsx(`input`, { type: `file`, accept: `image/*`, capture: `environment`, style: `display:none`, disabled: !!lauf, onChange: (e) => (e.target.files?.[0] && setSeiten([...seiten, e.target.files[0]]), (e.target.value = ``)) })],
            }),
            seiten.length > 0 &&
              jsx(`div`, {
                class: `foto-seiten`,
                children: [
                  jsx(`div`, { class: `foto-reihe`, children: seiten.map((f, i) => jsx(FotoSeite, { datei: f, nr: i + 1, onWeg: () => setSeiten(seiten.filter((_, j) => j !== i)) }, i)) }),
                  jsx(`div`, { class: `small muted`, children: `Ein Foto je Seite des Bogens. Fotografiere alle Seiten, dann einlesen.` }),
                  jsx(`button`, { class: `btn block`, disabled: !!lauf, onClick: () => einlesen(seiten), children: lauf || `${seiten.length} ${seiten.length === 1 ? `Seite` : `Seiten`} einlesen` }),
                ],
              }),
            fehler && jsx(`div`, { class: `warn`, style: `margin-top:10px`, children: fehler }),
          ],
        }),
      erg &&
        jsx(Fragment, {
          children: [
            jsx(`div`, { class: `small muted`, children: `Quelle: ${erg.quelle}. Bitte nach dem Anlegen alle Werte prüfen – besonders bei PDF und Foto.` }),
            jsx(`label`, { class: `fl`, children: `Name` }),
            jsx(`input`, { class: `f`, value: erg.name, onInput: (e) => setErg({ ...erg, name: e.target.value }) }),
            jsx(`div`, { class: `small`, style: `margin-top:8px`, children: [erg.rasse || erg.kultur || erg.profession ? `${[erg.rasse, erg.kultur, erg.profession].filter(Boolean).join(` · `)}` : ``, erg.lep ? ` · LeP ${erg.lep}` : ``, erg.asp ? ` · AsP ${erg.asp}` : ``, erg.kap ? ` · KaP ${erg.kap}` : ``] }),
            zeile(`eig`, `Eigenschaften`, EIGENSCHAFTEN.map((k) => `${k} ${erg.eig[k] ?? `–`}`).join(` · `)),
            zeile(`tal`, `Talente`, Object.entries(erg.tal).slice(0, 6).map(([k, v]) => `${k} ${v}`).join(`, `) + (anz.tal > 6 ? ` …` : ``)),
            zeile(`kt`, `Kampftalente`, Object.entries(erg.kt).slice(0, 5).map(([k, v]) => `${k} ${v.taw}`).join(`, `)),
            zeile(`zau`, `Zauber`, Object.entries(erg.zau).slice(0, 5).map(([k, v]) => `${k} ${v}`).join(`, `) + (anz.zau > 5 ? ` …` : ``)),
            zeile(`vn`, `Vor-/Nachteile`, Object.keys(erg.vn).slice(0, 5).join(`, `)),
            zeile(`sf`, `Sonderfertigkeiten`, Object.keys(erg.sf).slice(0, 5).join(`, `)),
            zeile(`waffen`, `Waffen`, erg.waffen.slice(0, 5).map((w) => w.n + (w.tp ? ` ${w.tp}` : ``)).join(`, `)),
            zeile(`ruestung`, `Rüstung`, erg.ruestung.slice(0, 5).map((w) => w.n).join(`, `)),
            erg.nicht.length > 0 && jsx(`div`, { class: `small warn-text`, style: `margin-top:8px`, children: `${erg.nicht.length === 1 ? `1 Eintrag` : `${erg.nicht.length} Einträge`} kennt die App nicht. Nach dem Anlegen zeigt der Abgleich, welche das sind.` }),
            jsx(`div`, {
              class: `row`,
              style: `gap:8px;margin-top:14px`,
              children: [
                jsx(`button`, { class: `btn ton grow`, onClick: () => setErg(null), children: `Zurück` }),
                jsx(`button`, {
                  class: `btn grow`,
                  onClick: () => {
                    let h = heldAusImport(erg, aus);
                    ((alleHelden.value = [...alleHelden.value, h]), pr(h.id), heldenSpeichern(), zu());
                    importOffen(h).length ? setTimeout(() => (importNachfrage.value = importOffen(h)), 60) : zeigeMeldung(`${h.name} eingelesen – bitte Werte prüfen`, !1);
                  },
                  children: `Helden anlegen`,
                }),
              ],
            }),
          ],
        }),
    ],
  });
}

// 1.39: HUD-Leiste mit Porträts (Zugreihenfolge bzw. Gruppe)
function TischHud({ mitglieder: mit, eigeneId: eig }) {
  let k = partyDaten.value?.kampf,
    meister = istMeister.value,
    reihe = k?.aktiv
      ? kampfReihe(mit, k)
      : Object.entries(mit ?? {})
          .map(([id, m]) => ({ id, art: `held`, name: m.held, ini: m.ini, m }))
          .sort((a, b) => (typeof b.ini == `number` ? b.ini : -99) - (typeof a.ini == `number` ? a.ini : -99) || (a.name || ``).localeCompare(b.name || ``)),
    [sel, setSel] = useState(null),
    leiste = useRef(null);
  // 1.163: in großen Runden rückt die Figur, die dran ist, von selbst ins Bild
  useEffect(() => {
    let l = leiste.current, d = l?.querySelector(`.hud-port.dran`);
    d && l.scrollTo({ left: d.offsetLeft - (l.clientWidth - d.offsetWidth) / 2, behavior: `smooth` });
  }, [k?.aktiv && k.dran, k?.kr]);
  if (!reihe.length) return null;
  let selM = sel ? mit?.[sel] : null;
  let anteil = (v, m) => (m ? Math.max(0, Math.min(1, v / m)) : 0);
  return jsx(`div`, {
    class: `tisch-hud`,
    ref: leiste,
    children: [
      k?.aktiv && jsx(`div`, { class: `hud-kr`, children: [`KR`, jsx(`b`, { children: k.kr || 1 })] }),
      ...reihe.map((e, i) => {
        let dran = k?.aktiv && e.id === k.dran,
          g = e.art === `gegner`,
          bg = e.art === `begl`,
          lep = bg ? anteil(e.b.lep, e.b.lepMax) : g ? anteil(e.g.lep ?? e.g.lepMax, e.g.lepMax) : anteil(e.m.lep, e.m.lepMax),
          aup = g || bg ? null : anteil(e.m.aup, e.m.aupMax);
        return jsx(
          g || bg ? `div` : `button`,
          {
            class: `hud-port` + (dran ? ` dran` : ``) + (g ? ` gegner` : ``) + (bg ? ` begl` : ``) + (e.id === eig ? ` eigen` : ``) + (lep <= 0.25 && (g ? e.g.lepMax : bg ? e.b.lepMax : e.m.lepMax) ? ` kritisch` : ``),
            title: `${e.name}${k?.aktiv && typeof e.ini == `number` ? ` · INI ${e.ini}` : ``}`,
            ...(g || bg ? {} : { type: `button`, "aria-label": `${e.name}: Werte anzeigen`, onClick: () => setSel(e.id) }),
            children: [
              jsx(`div`, {
                class: `hud-bild`,
                children: [
                  g || bg ? jsx(`span`, { class: `hud-skull`, children: bg ? mz(`🐾`) : mz(`☠`) }) : jsx(Avatar, { bild: e.m.bild || portraitPfad(e.m.klasse, e.m.geschlecht), name: e.name, groesse: 52 }),
                  k?.aktiv && typeof e.ini == `number` && jsx(`span`, { class: `hud-ini`, children: e.ini }),
                ],
              }),
              jsx(`div`, { class: `hud-pname`, children: e.name }),
              (!g || meister) && jsx(`div`, { class: `hud-balken`, children: jsx(`i`, { style: `width:${Math.round(lep * 100)}%` }) }),
              aup !== null && jsx(`div`, { class: `hud-balken au`, children: jsx(`i`, { style: `width:${Math.round(aup * 100)}%` }) }),
            ],
          },
          e.art + e.id,
        );
      }),
      jsx(Sheet, {
        open: !!selM,
        onClose: () => setSel(null),
        children:
          selM &&
          jsx(Fragment, {
            children: [
              jsx(SpielKarteBasis, { m: selM, eigen: sel === eig, platz: 0 }),
              meister || sel === eig
                ? selM.details
                  ? jsx(WerteVoll, { m: selM })
                  : jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: sel === eig ? `Deine vollständigen Werte stehen auf deinem Heldenbogen.` : `Weitere Werte (Talente, Sonderfertigkeiten, Inventar) sind privat. Der Spieler kann sie unter Party → „Meister darf meine Werte sehen“ freigeben.` })
                : jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: `Talente, Sonderfertigkeiten und Inventar der Mitspieler bleiben privat.` }),
            ],
          }),
      }),
    ],
  });
}

/** Belohnung nach dem Abenteuer: der Meister verteilt sie an die Runde; mit `selbst` trägt der Spieler sie bei sich ein */
function Lf({ open: e, an: t = [], onClose: n, empf: _empf, selbst = !1 }) {
  let neu = () => ({ ...Qu(), ...(selbst ? { selbst: !0, von: `` } : {}) }),
    [r, i] = useState(neu()),
    [a, o] = useState(``),
    [s, c] = useState(!1),
    l = partyDaten.value?.mitglieder ?? {},
    u = (e) =>
      i((t) => {
        let n = structuredClone(t);
        return (e(n), n);
      });
  return jsx(Sheet, {
    open: e,
    onClose: n,
    children: [
      jsx(`h3`, {
        children: selbst ? `AP und Erfahrungen eintragen` : `AP und Belohnung verteilen`,
      }),
      selbst
        ? jsx(`div`, { class: `small muted`, children: `Was du nach dem Abenteuer bekommen hast. In einer Party am besten nur eintragen, was der Meister nicht schon verteilt hat.` })
        : _empf
        ? jsx(Fragment, { children: [_empf, jsx(`div`, { class: `small muted`, children: `Jeder ausgewählte Held bekommt die Belohnung einmal.` })] })
        : jsx(`div`, {
            class: `small muted`,
            children: [
              `An: `,
              t.map((e) => l[e]?.held ?? e).join(`, `) || `niemand ausgewählt`,
              ` – jeder bekommt die Belohnung einmal.`,
            ],
          }),
      jsx(`label`, {
        class: `fl`,
        children: `Anlass (optional)`,
      }),
      jsx(`input`, {
        class: `f`,
        placeholder: `z. B. Abenteuer „Die Verschwörung von Gareth“`,
        value: r.text,
        onInput: (e) =>
          u((t) => {
            t.text = e.target.value;
          }),
      }),
      jsx(`label`, {
        class: `fl`,
        children: selbst ? `Abenteuerpunkte` : `Abenteuerpunkte je Held`,
      }),
      jsx(`div`, {
        class: `row`,
        children: [
          jsx(Zaehler, {
            value: r.ap,
            min: -9999,
            max: 9999,
            onChange: (e) =>
              u((t) => {
                t.ap = e;
              }),
          }),
          jsx(`div`, {
            class: `chips grow`,
            style: `justify-content:flex-end`,
            children: [50, 100, 200, 300].map((e) =>
              jsx(
                `button`,
                {
                  class: `chip`,
                  onClick: () =>
                    u((t) => {
                      t.ap += e;
                    }),
                  children: [`+`, e],
                },
                e,
              ),
            ),
          }),
        ],
      }),
      jsx(`label`, {
        class: `fl`,
        children: selbst ? `Geld` : `Geld je Held`,
      }),
      jsx(`div`, {
        class: `row`,
        style: `gap:6px`,
        children: [`D`, `S`, `H`, `K`].map((e) =>
          jsx(
            `div`,
            {
              class: `grow`,
              children: [
                jsx(ZahlFeld, { label: { D: `Dukaten`, S: `Silber`, H: `Heller`, K: `Kreuzer` }[e], platz: e, wert: r.geld[e], ganz: !0, onChange: (n) => u((t) => { t.geld[e] = n; }) }),
                jsx(`div`, {
                  class: `small muted`,
                  style: `text-align:center`,
                  children:
                    e === `D`
                      ? `Dukaten`
                      : e === `S`
                        ? `Silber`
                        : e === `H`
                          ? `Heller`
                          : `Kreuzer`,
                }),
              ],
            },
            e,
          ),
        ),
      }),
      jsx(`label`, {
        class: `fl`,
        children: `Gegenstände`,
      }),
      r.items.map((e, t) =>
        jsx(
          `div`,
          {
            class: `row`,
            style: `gap:6px;margin-bottom:6px`,
            children: [
              jsx(`input`, {
                class: `f`,
                style: `flex:3`,
                placeholder: `Name`,
                value: e.name,
                onInput: (e) =>
                  u((n) => {
                    n.items[t].name = e.target.value;
                  }),
              }),
              jsx(`input`, {
                class: `f`,
                style: `flex:1`,
                inputMode: `numeric`,
                placeholder: `Anz.`,
                value: e.anzahl,
                onInput: (e) => {
                  let n = parseInt(e.target.value, 10);
                  u((e) => {
                    e.items[t].anzahl = Number.isFinite(n) && n > 0 ? n : 1;
                  });
                },
              }),
              jsx(ZahlFeld, { label: `Gewicht in Unzen`, platz: `Unzen`, stil: `flex:1`, wert: e.gewicht, onChange: (n) => u((e) => { e.items[t].gewicht = Math.max(0, n); }) }),
              jsx(`button`, {
                class: `btn txt`,
                "aria-label": `entfernen`,
                onClick: () =>
                  u((e) => {
                    e.items.splice(t, 1);
                  }),
                children: mz(`✕`),
              }),
            ],
          },
          t,
        ),
      ),
      jsx(KatalogWahl, {
        titel: `Gegenstand aus dem Regelwerk hinzufügen`,
        onWahl: (k) =>
          u((e) => {
            let alt = e.items.find((x) => x.name === k.name);
            alt ? (alt.anzahl = (alt.anzahl || 1) + 1) : e.items.push({ name: k.name, anzahl: 1, gewicht: k.gewicht, wert: k.wert });
          }),
      }),
      jsx(`button`, {
        class: `btn ton`,
        style: `margin-top:8px`,
        onClick: () =>
          u((e) => {
            e.items.push({
              name: ``,
              anzahl: 1,
              gewicht: 0,
              wert: 0,
            });
          }),
        children: `+ Eigener Gegenstand`,
      }),
      jsx(`label`, {
        class: `fl`,
        children: selbst ? `Spezielle Erfahrungen` : `Spezielle Erfahrungen (je Held)`,
      }),
      r.se.map((e, t) =>
        jsx(
          `div`,
          {
            class: `card`,
            style: `margin:6px 0;padding:10px`,
            children: [
              jsx(`div`, {
                class: `row`,
                children: [
                  jsx(`select`, {
                    class: `f grow`,
                    value: e.art,
                    onChange: (e) =>
                      u((n) => {
                        n.se[t] = {
                          art: e.target.value,
                          name:
                            e.target.value === `Liturgiekenntnis`
                              ? `Liturgiekenntnis`
                              : ``,
                        };
                      }),
                    children: Ff.map((e) =>
                      jsx(
                        `option`,
                        {
                          value: e,
                          children: e,
                        },
                        e,
                      ),
                    ),
                  }),
                  jsx(`button`, {
                    class: `btn txt`,
                    "aria-label": `entfernen`,
                    onClick: () =>
                      u((e) => {
                        e.se.splice(t, 1);
                      }),
                    children: mz(`✕`),
                  }),
                ],
              }),
              e.art !== `Liturgiekenntnis` &&
                jsx(Lr, {
                  label: e.art,
                  value: e.name,
                  optionen: selbst ? seEigene(aktHeld.value, e.art) : [{ name: SE_WAHL }, ...If(e.art)],
                  onChange: (e) =>
                    u((n) => {
                      n.se[t].name = e;
                    }),
                  leerText: `– wählen –`,
                }),
            ],
          },
          t,
        ),
      ),
      jsx(`button`, {
        class: `btn ton`,
        onClick: () =>
          u((e) => {
            e.se.push({
              art: `Talent`,
              name: ``,
            });
          }),
        children: `+ Spezielle Erfahrung`,
      }),
      jsx(`div`, {
        class: `hinweis`,
        style: `margin-top:14px`,
        children: [`Vorschau: `, ed(r)],
      }),
      a &&
        jsx(`div`, {
          class: `hinweis`,
          children: a,
        }),
      jsx(`button`, {
        class: `btn block sheet-fuss`,
        disabled: s || (!selbst && t.length === 0) || $u(r),
        onClick: async () => {
          if (selbst) {
            let hin = [];
            heldAendern((x) => { hin = nd(x, r).hinweise; }, { art: `AP`, text: `Selbst eingetragen${r.text ? ` (${r.text})` : ``}: ${ed(r)}` });
            (i(neu()), zeigeMeldung(hin.length ? `Eingetragen, außer: ${hin.join(`; `)}` : `Eingetragen: ${ed(r)}`, !hin.length), sheetSchliessen());
            return;
          }
          (o(``), c(!0));
          try {
            (await belohnungSenden(t, r), i(neu()), zeigeMeldung(t.length === 1 ? `Belohnung gesendet` : `Belohnung an ${t.length} Helden gesendet`, !1, `ok`), sheetSchliessen());
          } catch (e) {
            o(fehlerText(e));
          } finally {
            c(!1);
          }
        },
        children: [
          // 1.84.2: „An einen Helden senden“ statt „An 1 Held senden“
          selbst ? `Eintragen` : t.length === 1 ? `An einen Helden senden` : `An ${t.length} Helden senden`,
        ],
      }),
    ],
  });
}

function Rf({ onOeffnen: e }) {
  let t = hf.value.length;
  return t
    ? jsx(`button`, {
        class: `hinweis`,
        style: `display:block;width:100%;text-align:left;border:0;margin:0 0 10px`,
        onClick: e,
        children: [
          mz(`🎁 `),
          t === 1 ? `Eine Belohnung` : `${t} Belohnungen`,
          ` vom Meister – ansehen`,
        ],
      })
    : null;
}

/** Was der Held für eine spezielle Erfahrung überhaupt kann */
function seEigene(h, art) {
  let l = { Talent: h?.talente, Kampftalent: h?.kampf?.talente, Zauber: h?.zauber }[art];
  return l ? Object.keys(l).filter((k) => l[k]).sort((a, b) => a.localeCompare(b, `de`)).map((name) => ({ name })) : If(art);
}
function zf() {
  let [wahl, setWahl] = useState({}),
    held = alleHelden.value.find((x) => x.id === partySitzung.value?.heldId) ?? aktHeld.value,
    [e, t] = useState([]),
    [n, r] = useState(``),
    i = hf.value;
  return !i.length && !e.length && !n
    ? null
    : jsx(`div`, {
        class: `card`,
        style: `outline:2px solid var(--warn)`,
        children: [
          jsx(`h2`, {
            children: `Belohnungen vom Meister`,
          }),
          i.map((e) =>
            jsx(
              `div`,
              {
                style: `margin-bottom:12px`,
                children: [
                  jsx(`b`, {
                    children: ed(e),
                  }),
                  jsx(`div`, {
                    class: `small muted`,
                    children: [
                      e.von,
                      e.text ? ` · ${e.text}` : ``,
                      ` · `,
                      zeitKurz(e.t),
                    ],
                  }),
                  // 1.167: „Spieler wählt selbst“ – erst zuordnen, dann annehmen
                  (e.se ?? []).map((x, nr) => x.name === SE_WAHL && jsx(Lr, { label: `Spezielle Erfahrung: ${x.art} wählen`, value: wahl[`${e.id}:${nr}`] ?? ``, optionen: seEigene(held, x.art), leerText: `– wählen –`, onChange: (v) => setWahl({ ...wahl, [`${e.id}:${nr}`]: v }) }, nr)),
                  jsx(`div`, {
                    class: `row`,
                    style: `margin-top:8px`,
                    children: [
                      jsx(`button`, {
                        class: `btn ton grow`,
                        onClick: () => {
                          confirm(
                            `Belohnung ablehnen? Der Meister sieht das im Verlauf.`,
                          ) && _f(e).catch((e) => r(fehlerText(e)));
                        },
                        children: `Ablehnen`,
                      }),
                      jsx(`button`, {
                        class: `btn grow`,
                        disabled: (e.se ?? []).some((x, nr) => x.name === SE_WAHL && !wahl[`${e.id}:${nr}`]),
                        onClick: () => {
                          (r(``),
                            gf({ ...e, se: (e.se ?? []).map((x, nr) => (x.name === SE_WAHL ? { ...x, name: wahl[`${e.id}:${nr}`] } : x)) })
                              .then(t)
                              .catch((e) => r(fehlerText(e))));
                        },
                        children: `Annehmen`,
                      }),
                    ],
                  }),
                ],
              },
              e.id,
            ),
          ),
          e.length > 0 &&
            jsx(`div`, {
              class: `hinweis`,
              children: [`Nicht übernommen: `, e.join(`; `)],
            }),
          n &&
            jsx(`div`, {
              class: `hinweis`,
              children: n,
            }),
        ],
      });
}

function bildVerkleinern(datei) {
  return new Promise((ok, fehler) => {
    let r = new FileReader();
    r.onerror = () => fehler(Error(`Bild konnte nicht gelesen werden.`));
    r.onload = () => {
      let img = new Image();
      img.onerror = () => fehler(Error(`Kein gültiges Bild.`));
      img.onload = () => {
        let f = Math.min(1, BILD_MAX / Math.max(img.width, img.height)),
          c = document.createElement(`canvas`);
        ((c.width = Math.round(img.width * f)), (c.height = Math.round(img.height * f)));
        c.getContext(`2d`).drawImage(img, 0, 0, c.width, c.height);
        let q = 0.8,
          d = c.toDataURL(`image/jpeg`, q);
        for (; d.length > 450000 && q > 0.35; ) ((q -= 0.1), (d = c.toDataURL(`image/jpeg`, q)));
        ok(d);
      };
      img.src = r.result;
    };
    r.readAsDataURL(datei);
  });
}

async function bildTeilen(daten, titel, an) {
  let e = partySitzung.value;
  if (!e || e.rolle !== `meister`) throw Error(`Nur der Meister kann Bilder teilen.`);
  if (!daten) throw Error(`Bitte zuerst ein Bild wählen.`);
  let id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  try {
    await partyServer.value.setzen(e.code, `bilder/${id}`, {
      t: Date.now(),
      titel: (titel || ``).trim(),
      an: an && an.length ? an : null,
      daten,
    });
  } catch (t) {
    if (/401|Berechtigung/.test(String(t?.message)))
      throw Error(
        `Der Server erlaubt das Teilen von Bildern noch nicht. Bitte die Firebase-Regeln erneuern: Konto → Server (Firebase) → „Server-Regeln kopieren“ und in Firebase unter Realtime Database → Regeln einfügen und veröffentlichen (neu seit 1.37: Bereich „bilder“).`,
      );
    throw t;
  }
  return id;
}

async function bildBeenden(id) {
  let e = partySitzung.value;
  e && (await partyServer.value.setzen(e.code, `bilder/${id}`, null), await partyServer.value.setzen(e.code, `bildmarken/${id}`, null).catch(() => {}));
}

function sichtbareBilder(d, s) {
  if (!d || !s) return [];
  return Object.entries(d.bilder ?? {})
    .filter(([, b]) => b && b.daten && (s.rolle === `meister` || !b.an || b.an.includes(s.heldId)))
    .sort((a, b) => b[1].t - a[1].t);
}

// 1.85: kompakt = im Einrichtungs-Assistenten ohne den doppelten Erklärtext
function StartAnmeldung({ kompakt = !1 } = {}) {
  let [konto, setKonto] = useState(!1),
    [laeuft, setLaeuft] = useState(!1),
    a = anmeldung.value,
    google = async () => {
      if (!firebaseKonfig.value) return setKonto(!0);
      setLaeuft(!0);
      try {
        (await Ld(), zeigeMeldung(`Angemeldet – deine Helden werden geladen`, !1));
      } catch (t) {
        zeigeMeldung(t?.message || String(t), !1);
      }
      setLaeuft(!1);
    };
  return jsx(`div`, {
    class: `start-anmeldung`,
    children: [
      a && !a.anonym
        ? jsx(`div`, { class: `small`, children: [`Angemeldet als `, jsx(`b`, { children: a.name || a.email }), ` – deine Helden werden mit dem Konto abgeglichen. Partys öffnest du auf anderen Geräten mit dem Code. `, jsx(`button`, { class: `btn txt`, onClick: () => Vd(), children: `Abmelden` })] })
        : jsx(Fragment, {
            children: [
              !kompakt && jsx(`div`, { class: `start-trenner`, children: jsx(`span`, { children: `Anmelden (freiwillig)` }) }),
              !kompakt && jsx(`div`, { class: `small muted`, style: `margin:-2px 0 4px`, children: `Eine Anmeldung ist nicht nötig – alles wird auf diesem Gerät gespeichert. Mit Konto werden deine Helden zusätzlich online gesichert und lassen sich auf ein anderes Gerät übertragen.` }),

              jsx(`button`, { class: `btn ton block start-login`, onClick: () => setKonto(!0), children: [jsx(`span`, { "aria-hidden": `true`, style: `font-size:var(--fs-titel)`, children: mz(`✉`) }), `Mit E-Mail anmelden`] }),
              !firebaseKonfig.value &&
                jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: `Für die Anmeldung braucht die App einen Online-Speicher (Firebase). Den richtet einmal jemand aus der Runde ein – am einfachsten den QR-Code des Meisters scannen.` }),
            ],
          }),
      jsx(Sheet, {
        open: konto,
        onClose: () => setKonto(!1),
        children:
          konto &&
          jsx(`div`, {
            style: `text-align:left`,
            children: [jsx(`h3`, { children: `Anmelden` }), jsx(KontoSeite, { ohneServer: !0 })],
          }),
      }),
    ],
  });
}

/** 1.169: Zahl mit Komma oder Minus tippen; der Text bleibt stehen, bis er eine andere Zahl meint */
function ZahlFeld({ label, platz, wert, onChange, stil, ganz = !1 }) {
  let zahl = (x) => { let n = Number(String(x).replace(/[−–]/g, `-`).replace(`,`, `.`)); return Number.isFinite(n) ? (ganz ? Math.trunc(n) : n) : 0; },
    [text, setText] = useState(wert ? String(wert).replace(`.`, `,`) : ``),
    zeige = zahl(text) === (Number(wert) || 0) ? text : wert ? String(wert).replace(`.`, `,`) : ``;
  return jsx(`input`, { class: `f`, style: stil, inputMode: ganz ? `text` : `decimal`, "aria-label": label, placeholder: platz, value: zeige, onInput: (e) => (setText(e.target.value), onChange(zahl(e.target.value))) });
}
function StartSeite() {
  return jsx(`div`, {
    class: `startseite`,
    children: [
      jsx(`img`, { src: `icon.svg`, alt: ``, width: `76`, height: `76`, class: `start-logo` }),
      jsx(`h1`, { class: `start-titel`, children: `Herdfeuer` }),
      jsx(`p`, { class: `start-sub`, children: `Heldenbogen und Spieltisch für Das Schwarze Auge 4.1` }),
      (Df || einladungGemerkt()) &&
        jsx(`div`, { class: `start-einladung`, children: [`Du wurdest zur Party `, jsx(`b`, { children: Df || einladungGemerkt() }), ` eingeladen. Lege deinen Helden an – danach trittst du der Party bei.`] }),
      jsx(`div`, { class: `start-frage`, children: `Wie spielst du heute?` }),
      jsx(`button`, {
        class: `start-wahl`,
        onClick: () => (modusSetzen(`spieler`), heldStarten()),
        children: [
          jsx(`span`, { class: `start-ico`, children: Icon.held }),
          jsx(`span`, {
            class: `grow`,
            children: [
              jsx(`b`, { children: `Als Spieler` }),
              jsx(`span`, { children: `Helden erschaffen oder einlesen, würfeln mit Rechenweg, Kampf, Magie – und einer Party beitreten.` }),
            ],
          }),
          jsx(`span`, { class: `start-pfeil`, children: mz(`›`) }),
        ],
      }),
      jsx(`button`, {
        class: `start-wahl`,
        onClick: () => modusSetzen(`meister`),
        children: [
          jsx(`span`, { class: `start-ico start-ico-bild`, children: jsx(`img`, { src: MEISTER_PORTRAIT, alt: ``, width: 48, height: 48 }) }),
          jsx(`span`, {
            class: `grow`,
            children: [
              jsx(`b`, { children: `Als Meister` }),
              jsx(`span`, { children: `Party gründen, Kampf leiten, Karten und Bilder teilen, NSC würfeln – ohne eigenen Helden.` }),
            ],
          }),
          jsx(`span`, { class: `start-pfeil`, children: mz(`›`) }),
        ],
      }),
      jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: `Du kannst später jederzeit im Menü „Mehr“ umschalten.` }),
      jsx(StartAnmeldung, {}),
      jsx(Fussnote, {}),
      jsx(`div`, { class: `start-ki small muted`, children: `Diese App – Programmcode, Texte und Bilder – wurde mit KI (künstlicher Intelligenz) erstellt.` }),
      jsx(StartWahl, {}),
    ],
  });
}

function MeisterNotizSheet() {
  return jsx(MeisterNotizSheetInnen, {});
}

function MeisterNotizSheetInnen() {
  return jsx(Sheet, {
    open: notizOffen.value,
    onClose: () => (notizOffen.value = !1),
    voll: !0,
    children: notizOffen.value && jsx(`div`, { class: `sheet-scroll`, children: jsx(NotizMitSeiten, { h: { id: `meister`, __meister: !0, ...meisterNotiz.value } }, `meister`) }),
  });
}

function MeisterHelden() {
  let s = partySitzung.value,
    d = partyDaten.value,
    m = d?.mitglieder ?? {},
    ids = Object.keys(m).sort((a, b) => (m[a].held || ``).localeCompare(m[b].held || ``));
  if (!s) return jsx(MeisterOhneParty, {});
  return jsx(Fragment, {
    children: [
      jsx(`div`, {
        class: `row`,
        style: `margin:4px 0 8px`,
        children: [
          jsx(`h2`, { class: `grow seiten-titel`, children: `Helden der Party` }),
          jsx(`span`, { class: `small muted`, children: [ids.length, ` `, ids.length === 1 ? `Held` : `Helden`] }),
        ],
      }),
      ids.length
        ? jsx(Fragment, { children: [jsx(TischHud, { mitglieder: m, eigeneId: null }), ...ids.map((k) => jsx(SpielKarte, { m: m[k], eigen: !1, platz: 0 }, k))] })
        : jsx(`div`, {
            class: `card leer`,
            children: [
              `Noch keine Helden in der Party. Lade deine Spieler über Code oder QR-Code ein.`,
              jsx(`div`, { children: jsx(`button`, { class: `btn`, style: `margin-top:12px`, onClick: () => (meisterSicht.value = `party`), children: `Spieler einladen` }) }),
            ],
          }),
    ],
  });
}

function MeisterOhneParty() {
  return jsx(`div`, {
    class: `card leer`,
    style: `padding:28px 16px`,
    children: [
      jsx(`div`, { style: `font-size:var(--fs-text);color:var(--text);margin-bottom:6px;font-weight:700`, children: `Noch keine Party` }),
      `Gründe eine Party für deine Runde. Die Spieler treten mit Code oder QR-Code bei – dann siehst du hier ihre Helden.`,
      jsx(`div`, { children: jsx(`button`, { class: `btn`, style: `margin-top:14px`, onClick: () => (meisterSicht.value = `setup`), children: `Einrichtung starten` }) }),
      jsx(`div`, { children: jsx(`button`, { class: `btn txt`, style: `margin-top:4px`, onClick: () => (meisterSicht.value = `party`), children: `Ich habe schon eine Party (Code eingeben)` }) }),
    ],
  });
}

// --- 1.45: Einrichtungs-Assistent (Server → Anmeldung → Party → Einladen → Regeln) ---
function BelohnungVerlauf({ zu = !0 }) {
  let h = Object.entries(partyDaten.value?.verlauf ?? {})
    .sort((a, b) => (b[1]?.t || 0) - (a[1]?.t || 0))
    .slice(0, 30);
  if (!h.length) return null;
  return jsx(Klappkarte, {
    id: `tisch.verlauf`,
    titel: `Verlauf der Belohnungen`,
    start: !zu,
    info: `${h.length} Einträge`,
    children: jsx(`div`, {
      class: `list`,
      children: h.map(([k, t]) =>
        jsx(`div`, {
          class: `item`,
          children: jsx(`div`, {
            class: `grow`,
            children: [
              jsx(`div`, { class: `t`, children: [t.anName, `: `, t.text] }),
              jsx(`div`, { class: `s`, children: [zeitKurz(t.t), ` · `, t.angenommen === void 0 ? `offen` : t.angenommen > 0 ? `angenommen` : `abgelehnt`] }),
            ],
          }),
        }, k),
      ),
    }),
  });
}

function EinrichtungsAssistent({ onFertig }) {
  let s = partySitzung.value,
    d = partyDaten.value,
    a = anmeldung.value,
    k = firebaseKonfig.value,
    start = !k ? 0 : !a || a.anonym ? 1 : !s ? 2 : 3,
    [nr, setNr] = useState(start),
    [server, setServer] = useState(!1),
    [name, setName] = useState(``),
    [mname, setMname] = useState(a?.name || ``),
    [laeuft, setLaeuft] = useState(!1),
    [fehler, setFehler] = useState(``),
    [kopiert, setKopiert] = useState(!1),
    weiter = () => (setFehler(``), setNr(Math.min(EINRICHT_SCHRITTE.length - 1, nr + 1))),
    erledigt = [!!k, !!a && !a.anonym, !!s, !!s && Object.keys(d?.mitglieder ?? {}).length > 0, !1],
    link = s ? Af(s.code) : ``,
    schritt = (inhalt, knoepfe) =>
      jsx(`div`, { class: `card einricht-karte`, children: [...inhalt, jsx(`div`, { class: `row`, style: `gap:8px;margin-top:16px`, children: knoepfe })] });
  return jsx(Fragment, {
    children: [
      jsx(`h2`, { class: `seiten-titel`, children: [`In fünf Schritten zur Party`, jsx(InfoI, { text: `Überspringen ist jederzeit möglich – was noch fehlt, zeigt dir danach die Party-Seite.` })] }),
      jsx(`ol`, {
        class: `einricht-schritte`,
        children: EINRICHT_SCHRITTE.map((t, i) =>
          jsx(`li`, { children: jsx(`button`, { class: (i === nr ? `an` : ``) + (erledigt[i] ? ` ok` : ``), onClick: () => setNr(i), "aria-current": i === nr ? `step` : void 0, children: [jsx(`span`, { children: erledigt[i] ? mz(`✓`) : i + 1 }), t] }) }, t),
        ),
      }),
      nr === 0 &&
        schritt(
          [
            jsx(`b`, { children: `1. Online-Speicher einrichten` }),
            jsx(`p`, { class: `small`, children: `Damit deine Spieler mit ihren eigenen Handys mitspielen, braucht die Runde einen kostenlosen Online-Speicher (Google Firebase). Das machst du einmalig, ca. 10 Minuten – der Assistent erklärt jeden Klick.` }),
            k
              ? jsx(`div`, { class: `einricht-ok`, children: [mz(`✓ Eingerichtet: Projekt `), jsx(`b`, { children: k.projectId })] })
              : jsx(`div`, { class: `hinweis`, children: `Noch kein Online-Speicher eingetragen. Ohne ihn funktioniert die Party nur auf diesem Gerät (zum Ausprobieren reicht das).` }),
            jsx($d, { open: server, onClose: () => setServer(!1), onFertig: () => (setServer(!1), weiter()) }),
          ],
          [
            jsx(`button`, { class: `btn ton grow`, onClick: weiter, children: k ? `Weiter` : `Erst mal ohne` }),
            jsx(`button`, { class: `btn grow`, onClick: () => setServer(!0), children: k ? `Prüfen / ändern` : `Einrichten starten` }),
          ],
        ),
      nr === 1 &&
        schritt(
          [
            jsx(`b`, { children: `2. Anmelden (empfohlen)` }),
            jsx(`p`, { class: `small`, children: `Mit Anmeldung öffnest du deine Party auch auf einem anderen Gerät wieder und deine Daten sind gesichert. Ohne Anmeldung funktioniert die Party trotzdem – dann nur von diesem Gerät aus.` }),
            !k
              ? jsx(`div`, { class: `hinweis`, children: `Anmelden geht erst mit eingerichtetem Online-Speicher (Schritt 1).` })
              : a && !a.anonym
                ? jsx(`div`, { class: `einricht-ok`, children: [mz(`✓ Angemeldet als `), jsx(`b`, { children: a.name || a.email })] })
                : jsx(StartAnmeldung, { kompakt: !0 }),
          ],
          [jsx(`button`, { class: `btn ton grow`, onClick: () => setNr(0), children: `Zurück` }), jsx(`button`, { class: `btn grow`, onClick: weiter, children: a && !a.anonym ? `Weiter` : `Überspringen` })],
        ),
      nr === 2 &&
        schritt(
          s
            ? [
                jsx(`b`, { children: `3. Party gründen` }),
                jsx(`div`, { class: `einricht-ok`, children: [mz(`✓ Party „`), d?.info?.name || s.code, `“ ist geöffnet – Code `, jsx(`b`, { style: `letter-spacing:.12em`, children: s.code })] }),
                jsx(`p`, { class: `small muted`, children: `Für eine weitere Party öffne im Menü „Mehr“ die Party-Seite.` }),
              ]
            : [
                jsx(`b`, { children: `3. Party gründen` }),
                jsx(`p`, { class: `small`, children: `Gib deiner Runde einen Namen. Die Spieler sehen ihn beim Beitreten.` }),
                jsx(`label`, { class: `fl`, children: `Name der Gruppe` }),
                jsx(`input`, { class: `f`, value: name, placeholder: `z. B. Die Borbarad-Runde`, onInput: (e) => setName(e.target.value) }),
                jsx(`label`, { class: `fl`, children: `Dein Name als Meister` }),
                jsx(`input`, { class: `f`, value: mname, placeholder: `Meister`, onInput: (e) => setMname(e.target.value) }),
                !k && jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: `Ohne Online-Speicher wird die Party nur auf diesem Gerät angelegt.` }),
                fehler && jsx(`div`, { class: `warn`, style: `margin-top:8px`, children: fehler }),
              ],
          [
            jsx(`button`, { class: `btn ton grow`, onClick: () => setNr(1), children: `Zurück` }),
            s
              ? jsx(`button`, { class: `btn grow`, onClick: weiter, children: `Weiter` })
              : jsx(`button`, {
                  class: `btn grow`,
                  disabled: laeuft,
                  onClick: async () => {
                    (setLaeuft(!0), setFehler(``));
                    try {
                      (await partyGruenden(name, mname), weiter());
                    } catch (t) {
                      setFehler(fehlerText(t));
                    }
                    setLaeuft(!1);
                  },
                  children: laeuft ? `Wird gegründet …` : `Party gründen`,
                }),
          ],
        ),
      nr === 3 &&
        schritt(
          s
            ? [
                jsx(`b`, { children: `4. Spieler einladen` }),
                jsx(`p`, { class: `small`, children: `Die Spieler scannen den QR-Code mit der Handykamera oder in der App unter Party → „QR scannen“. Server und Code werden automatisch übernommen. Alternativ den Link verschicken oder den Code nennen.` }),
                jsx(Cd, { text: link }),
                jsx(`div`, { class: `einricht-code`, children: s.code }),
                jsx(`button`, {
                  class: `btn ton block`,
                  onClick: async () => {
                    try {
                      navigator.share ? await navigator.share({ title: `DSA-Party`, text: `Tritt unserer Party bei: Code ${s.code}`, url: link }) : (await kopieren(link), setKopiert(!0), setTimeout(() => setKopiert(!1), 2e3));
                    } catch (x) {
                      x?.name !== `AbortError` && zeigeMeldung(`Teilen hat nicht geklappt. Nenne deinen Spielern den Code ${s.code}.`, !1);
                    }
                  },
                  children: kopiert ? `Link kopiert` : `Einladungslink teilen`,
                }),
                jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: `In der Party: ${Object.keys(d?.mitglieder ?? {}).length} Helden` }),
              ]
            : [jsx(`b`, { children: `4. Spieler einladen` }), jsx(`div`, { class: `hinweis`, children: `Gründe zuerst eine Party (Schritt 3).` })],
          [jsx(`button`, { class: `btn ton grow`, onClick: () => setNr(2), children: `Zurück` }), jsx(`button`, { class: `btn grow`, onClick: weiter, children: `Weiter` })],
        ),
      nr === 4 &&
        schritt(
          [
            jsx(`b`, { children: `5. Fertig – los geht's` }),
            jsx(`p`, { class: `small`, children: `Sobald die Spieler beigetreten sind, siehst du ihre Helden am Spieltisch unter „Gruppe“. Am Spieltisch leitest du den Kampf, teilst Bilder und Karten, verteilst Belohnungen und schlägst im Meisterschirm nach.` }),
            jsx(`p`, { class: `small`, children: `Tipp: Unter Party → „Regeln festlegen“ gibst du vor, mit welchen Optionalregeln eure Runde spielt. Neue Helden bekommen sie dann automatisch angeboten.` }),
          ],
          [
            jsx(`button`, { class: `btn ton grow`, onClick: () => onFertig(`party`), children: `Regeln festlegen` }),
            jsx(`button`, { class: `btn grow`, onClick: () => onFertig(`tisch`), children: `Zum Spieltisch` }),
          ],
        ),
    ],
  });
}

// 1.58: Anmeldestatus oben rechts – sofort sichtbar, ob man angemeldet ist
function KontoKopfKnopf({ onOeffnen }) {
  if (!firebaseKonfig.value) return null;
  let a = anmeldung.value,
    bereit = Dd.value,
    an = !!a && !a.anonym,
    voll = an ? a.name || a.email || `Konto` : ``,
    kurz = an ? (a.name ? a.name.split(` `)[0] : (a.email || `Konto`).split(`@`)[0]) : ``;
  return jsx(`button`, {
    class: `icon-btn kopf-konto` + (an ? ` kopf-konto-ok` : ``),
    "aria-label": an ? `Angemeldet als ${voll} – Konto öffnen` : bereit ? `Nicht angemeldet – jetzt anmelden` : `Anmeldung wird geprüft`,
    title: an ? `angemeldet als ${voll}` : `nicht angemeldet`,
    onClick: onOeffnen,
    children: [
      jsx(`span`, {
        class: `konto-ic`,
        children: [
          jsx(`svg`, { class: `i`, viewBox: `0 0 24 24`, children: [jsx(`circle`, { cx: `12`, cy: `8`, r: `4` }), jsx(`path`, { d: `M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7` })] }),
          bereit && jsx(`span`, { class: `konto-punkt` }),
        ],
      }),
      jsx(`span`, { class: `kopf-lbl`, children: an ? kurz : bereit ? `Anmelden` : `…` }),
    ],
  });
}

// 1.76: Anmeldung sitzt im Profilmenü (Tipp auf Portrait/Name) statt als eigener Knopf oben rechts
function KontoZeile({ onOeffnen }) {
  if (!firebaseKonfig.value) return null;
  let a = anmeldung.value,
    bereit = Dd.value,
    an = !!a && !a.anonym,
    voll = an ? a.name || a.email || `Konto` : ``;
  return jsx(`button`, {
    class: `item konto-zeile` + (an ? ` an` : ``),
    onClick: onOeffnen,
    children: [
      jsx(`span`, {
        class: `konto-ic`,
        children: [jsx(`svg`, { class: `i`, viewBox: `0 0 24 24`, children: [jsx(`circle`, { cx: `12`, cy: `8`, r: `4` }), jsx(`path`, { d: `M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7` })] }), bereit && jsx(`span`, { class: `konto-punkt` })],
      }),
      jsx(`div`, {
        class: `grow`,
        children: [
          jsx(`div`, { class: `t`, children: an ? `Angemeldet als ${voll}` : bereit ? `Anmelden` : `Anmeldung wird geprüft …` }),
          jsx(`div`, { class: `s`, children: an ? `Konto, Online-Speicher und Sicherungen` : `Nicht angemeldet – nur auf diesem Gerät` }),
        ],
      }),
      jsx(`span`, { class: `muted`, children: mz(`›`) }),
    ],
  });
}

export {
  ZahlFeld,
  StartWahl,
  TischHud,
  Lf,
  Rf,
  zf,
  bildVerkleinern,
  bildTeilen,
  bildBeenden,
  sichtbareBilder,
  StartAnmeldung,
  StartSeite,
  MeisterNotizSheet,
  MeisterNotizSheetInnen,
  MeisterHelden,
  MeisterOhneParty,
  BelohnungVerlauf,
  EinrichtungsAssistent,
  KontoKopfKnopf,
  KontoZeile,
};
