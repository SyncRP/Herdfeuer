import { Lf } from './start.js';
import { anz } from '../kern/text.js';
import { kulturName, professionName } from '../kern/werte.js';
// Herdfeuer – Oberfläche: status (seit 1.93.4 aus app.js ausgelagert)
import { Q } from './held.js';
import { ritualLernAP } from '../kern/werte.js';
import { zahlKurz, zeigeMeldung } from '../app.js';
import { effektGrund, effektRahmen, zustandGrund, zustandRahmen } from '../kern/zustand.js';
import { ZielSenden } from './zielsenden.js';
import { mz } from '../zeichen.js';
import { EFFEKT_KATALOG } from '../daten/effektkatalog.js';
import { ZAUBER_DATEN } from '../daten/zauber.js';
import { RITUALE, ritualVon, ritualKosten, ritualWerte, ritualKenntnis } from '../daten/rituale.js';
import { ODUN, blutSF } from '../daten/odun.js';
import { blutAufschlag, blutVorrat, blutZahlen } from '../kern/blutmagie.js';
import { UNTOTE, istSkelettarius } from '../kern/beschwoerung.js';
import { AnrufungKosten, BindungsKarte, DienstKosten, OttaBlatt, RacheKnopf } from './zauberhilfe.js';
import { Blutgeist, BlutmagieBlatt, GrosseMeditation, MagieAnalyse, istBesessener } from './magiewerk.js';
import { STABZAUBER, stabzauberVon, komplexitaetZuschlag } from '../daten/stabzauber.js';
import { _i } from '../kern/kampf.js';
import { Fn, basiswertPosten } from '../kern/werte.js';
import {
  Dd,
  EIG_FARBEN,
  Fragment,
  Gc,
  Icon,
  NUTZ_KEY,
  Nc,
  Rc,
  TRANK_ICON,
  aktHeld,
  anmeldung,
  figurBild,
  firebaseKonfig,
  heldAendern,
  heldLoeschenId,
  heldWerte,
  jsx,
  letzterWurf,
  mc,
  nutzSig,
  ol,
  probeOeffnen,
  rl,
  sheetSchliessen,
  spielerGebunden,
  ul,
  useEffect,
  useRef,
  useState,
  zc,
  zonenPunkt,
  offeneSicht,
  aktiverReiter,
} from '../app.js';
import {
  J,
} from '../kern/kampf.js';
import {
  $a,
  Ba,
  Ga,
  Ha,
  Ia,
  Ka,
  La,
  Pa,
  Qa,
  Ua,
  Va,
  Wa,
  Xa,
  Ya,
  Za,
  eo,
  qa,
  za,
  effektFormel,
  effektText,
} from '../kern/magie.js';
import {
  Sa,
  eigeneReps,
  leitEig,
  mitVorzeichen,
  xa,
} from '../kern/proben.js';
import {
  EIGENSCHAFTEN,
  EIG_NAMEN,
  Js,
  P,
  Rn,
  ZONEN,
  ZONEN_INFO,
  en,
  liturgieDaten,
  nn,
  regelAn,
  rn,
  ruestungWerte,
  talentDaten,
  tn,
  zauberDaten,
  effektListe,
  _n,
} from '../kern/werte.js';
import {
  Fa,
  SEFFER_WAHL,
  G,
  Ja,
  Klappkarte,
  Lr,
  ModWahl,
  Ra,
  SchalterFeld,
  Sheet,
  SpaetKnopf,
  Suchfeld,
  WurfErgebnis,
  Zaehler,
  fernkampfWerte,
  initiativeWurf,
  kampftalentWerte,
  kulturFarbe,
  nahkampfWerte,
  to,
  va,
  effektKurz,
  InfoI,
  KatalogWirkung,
  FreieWirkung,
} from './bausteine.js';
import {
  ImportOffenKarte,
  ImportAbgleichKarte,
} from './einlesen.js';
import {
  Prof2Wahl,
} from './erschaffung.js';
import {
  ErholungSheet,
  Fo,
  Io,
  Lo,
  Po,
  Ro,
  figurSchluessel,
  gc,
  heldPortrait,
} from './held.js';
import {
  KampfProbe,
  gefuehrteWaffe,
  iniGesperrt,
} from './kampf.js';
import {
  Hp,
  Vp,
} from './konto.js';

function EigenschaftsTasten() {
  let e = heldWerte.value;
  return jsx(`div`, {
    class: `eig-grid`,
    children: EIGENSCHAFTEN.map((t) =>
      jsx(
        `button`,
        {
          class: `eig`,
          style: {
            "--c": EIG_FARBEN[t],
          },
          onClick: () => probeOeffnen(`eig`, t),
          "aria-label": `${t}-Probe`,
          children: [
            jsx(`span`, {
              class: `k`,
              children: t,
            }),
            jsx(`span`, {
              class: `v` + (e.probe[t] < e.eig[t] ? ` red` : ``),
              children: e.probe[t],
            }),
          ],
        },
        t,
      ),
    ),
  });
}

function EnergieKarte({ trank: _trank } = {}) {
  let e = heldWerte.value,
    [t, n] = useState(null),
    [r, i] = useState(1),
    a = Nc.filter((t) =>
      t.k === `asp` ? e.aspMax > 0 : t.k !== `kap` || e.kapMax > 0,
    ),
    o = (t) =>
      t === `lep`
        ? e.lepMax
        : t === `aup`
          ? e.aupMax
          : t === `asp`
            ? e.aspMax
            : e.kapMax,
    s = (t) => e[t],
    c = (e, t) =>
      heldAendern(
        (n) => {
          // 1.156: nie über das Maximum, Verluste wirken wie im Kampf
          t < 0 ? J(n, e, Math.max(t, e === `lep` ? t : -s(e)), !0) : (n.energie[e] = Math.max(s(e), Math.min(o(e), s(e) + t)));
        },
        {
          art: e
            .toUpperCase()
            .replace(`LEP`, `LeP`)
            .replace(`AUP`, `AuP`)
            .replace(`ASP`, `AsP`)
            .replace(`KAP`, `KaP`),
          text: `${t > 0 ? `+` : ``}${t}`,
        },
      ),
    l = Nc.find((e) => e.k === t);
  return jsx(Fragment, {
    children: [
      jsx(`div`, {
        class: `energie`,
        children: a.map((e) =>
          jsx(
            `div`,
            {
              class: `en-feld`,
              children: [
          jsx(
            `button`,
            {
              class: `en`,
              style: {
                "--c": e.c,
              },
              onClick: () => {
                (i(1), n(e.k));
              },
              children: [
                jsx(`div`, {
                  class: `k`,
                  children: e.n,
                }),
                jsx(`div`, {
                  class: `v`,
                  children: [
                    s(e.k),
                    jsx(`small`, {
                      children: [` / `, o(e.k)],
                    }),
                  ],
                }),
                jsx(`div`, {
                  class: `bar`,
                  children: jsx(`i`, {
                    style: {
                      width: `${Math.max(0, Math.min(100, (s(e.k) / Math.max(1, o(e.k))) * 100))}%`,
                    },
                  }),
                }),
              ],
            },
          ),
          _trank &&
            e.k === `lep` &&
            jsx(`button`, {
              class: `trank trank-` + e.k,
              "aria-label": `Heilung und Erholung (Tränke, Rast, Regeneration)`,
              title: `Heilung & Erholung`,
              onClick: () => _trank(e.k),
              children: TRANK_ICON,
            }),
              ],
            },
            e.k,
          ),
        ),
      }),
      jsx(Sheet, {
        open: !!t,
        onClose: () => n(null),
        children:
          l &&
          t &&
          jsx(Fragment, {
            children: [
              jsx(`h3`, {
                children: l.n,
              }),
              jsx(`div`, {
                class: `muted`,
                children: [`Aktuell `, s(t), ` von `, o(t)],
              }),
              jsx(`label`, {
                class: `fl`,
                children: `Punkte`,
              }),
              jsx(`div`, {
                class: `row`,
                children: [
                  jsx(Zaehler, {
                    value: r,
                    onChange: i,
                    min: 0,
                  }),
                  jsx(`div`, {
                    class: `chips grow`,
                    style: `justify-content:flex-end`,
                    children: [1, 3, 5, 10].map((e) =>
                      jsx(
                        `button`,
                        {
                          class: `chip` + (r === e ? ` on` : ``),
                          onClick: () => i(e),
                          children: e,
                        },
                        e,
                      ),
                    ),
                  }),
                ],
              }),
              jsx(`div`, {
                class: `row`,
                style: `margin-top:16px`,
                children: [
                  jsx(`button`, {
                    class: `btn ton grow`,
                    onClick: () => {
                      (c(t, -r), sheetSchliessen());
                    },
                    children: [`− `, r, ` abziehen`],
                  }),
                  jsx(`button`, {
                    class: `btn grow`,
                    onClick: () => {
                      (c(t, r), sheetSchliessen());
                    },
                    children: [`+ `, r, ` dazu`],
                  }),
                ],
              }),
              jsx(`button`, {
                class: `btn txt`,
                style: `margin-top:8px`,
                onClick: () => {
                  (heldAendern(
                    (e) => {
                      e.energie[t] = null;
                    },
                    {
                      art: `Energie`,
                      text: `${l.n} auf Maximum`,
                    },
                  ),
                    sheetSchliessen());
                },
                children: `Auf Maximum setzen`,
              }),
            ],
          }),
      }),
    ],
  });
}

function WundenKarte() {
  let e = aktHeld.value,
    t = heldWerte.value,
    [n, r] = useState(null),
    i = !regelAn(e, `Wunden`),
    a = regelAn(e, `Zonen`),
    o = figurSchluessel(e, t),
    s = (e) =>
      e === 0
        ? `var(--surface2)`
        : e === 1
          ? `#e6b428`
          : e === 2
            ? `#e66e1e`
            : `#c81e28`,
    c = (e) => (e === 0 ? `var(--muted)` : e < 3 ? `#1b1d23` : `#fff`),
    l = (e, t) =>
      aktHeld.value.wunden[e] + t < 0 || (e < 7 && aktHeld.value.wunden[e] + t > 3) ? zeigeMeldung(t < 0 ? `Dort ist keine Wunde.` : `Höchstens drei Wunden je Zone (WdS S. 108).`, !1) :
      heldAendern(
        (n) => {
          n.wunden[e] = Math.max(0, n.wunden[e] + t);
        },
        {
          art: `Wunden`,
          text: `${ZONEN[e]} ${t > 0 ? `+` : ``}${t}`,
        },
      );
  return jsx(Klappkarte, {
    id: `tisch.wunden`,
    titel: `Wunden`,
    start: !1,
    info: i
      ? `aus`
      : t.wunden > 0
        ? jsx(`b`, {
            style: `color:var(--bad)`,
            children: [t.wunden, ` `, t.wunden === 1 ? `Wunde` : `Wunden`],
          })
        : `keine`,
    children: [
      i
        ? jsx(`div`, {
            class: `muted small`,
            children: `Optionalregel „Wunden“ ist ausgeschaltet.`,
          })
        : jsx(`div`, {
            class: `koerper`,
            children: [
              jsx(`div`, {
                class: `figur`,
                role: `group`,
                "aria-label": `Trefferzonen (${o.split(`_`)[0]})`,
                children: [
                  jsx(`img`, {
                    src: figurBild(o),
                    alt: ``,
                    width: `336`,
                    height: `528`,
                  }),
                  a &&
                    ZONEN.map((t, n) => {
                      let [i, a] = zonenPunkt(o, n);
                      return jsx(
                        `button`,
                        {
                          class: `zone-pkt` + (n === 7 ? ` zone-allg` : n === 0 ? ` zone-kopf` : ``),
                          style: {
                            left: n === 7 ? `` : `${i * 100}%`,
                            top: n === 7 ? `` : `${a * 100}%`,
                            background: s(e.wunden[n]),
                            color: c(e.wunden[n]),
                          },
                          onClick: () => r(n),
                          "aria-label": `${t}: ${anz(e.wunden[n], `Wunde`, `Wunden`)}`,
                          children: n === 7 ? [jsx(`span`, { children: `Ohne Trefferzone` }), e.wunden[n] > 0 && jsx(`b`, { children: e.wunden[n] })] : e.wunden[n] || ``,
                        },
                        n,
                      );
                    }),
                  a && jsx(AlleWundenWeg, { held: e }),
                ],
              }),
              jsx(`div`, {
                class: `grow`,
                children: [
                  a
                    ? jsx(`div`, {
                        class: `list`,
                        style: `box-shadow:none;background:var(--surface2)`,
                        children: ZONEN.map(
                          (t, n) =>
                            (e.wunden[n] > 0 || n === 7) &&
                            jsx(
                              `button`,
                              {
                                class: `item`,
                                onClick: () => r(n),
                                children: [
                                  jsx(`span`, {
                                    class: `grow`,
                                    children: t,
                                  }),
                                  jsx(`span`, {
                                    class: `wert`,
                                    children: e.wunden[n],
                                  }),
                                ],
                              },
                              n,
                            ),
                        ),
                      })
                    : jsx(`button`, {
                        class: `item`,
                        onClick: () => r(7),
                        children: [
                          jsx(`span`, {
                            class: `grow`,
                            children: `Wunden (ohne Zonen)`,
                          }),
                          jsx(`span`, {
                            class: `wert`,
                            children: e.wunden[7],
                          }),
                        ],
                      }),
                  jsx(`div`, {
                    class: `small muted`,
                    style: `margin-top:8px`,
                    children: `Zone antippen, um Wunden einzutragen oder zu heilen.`,
                  }),
                ],
              }),
            ],
          }),
      jsx(Sheet, {
        open: n !== null,
        onClose: () => r(null),
        children:
          n !== null &&
          jsx(Fragment, {
            children: [
              jsx(`h3`, {
                children: ZONEN[n],
              }),
              jsx(`div`, {
                class: `muted small`,
                children: ZONEN_INFO[n],
              }),
              jsx(`div`, {
                class: `row`,
                style: `margin-top:16px;justify-content:center`,
                children: jsx(Zaehler, {
                  value: e.wunden[n],
                  onChange: (t) => l(n, t - e.wunden[n]),
                  min: 0,
                  max: 9,
                  eingabe: !1,
                }),
              }),
              jsx(`button`, {
                class: `btn block`,
                style: `margin-top:16px`,
                onClick: sheetSchliessen,
                children: `Fertig`,
              }),
            ],
          }),
      }),
    ],
  });
}

function ProbenListe() {
  let e = aktHeld.value,
    [t, n] = useState(``),
    [r, i] = useState(!1),
    a = t.trim().toLowerCase(),
    o = Object.entries(e.talente)
      .filter(([e]) => !a || e.toLowerCase().includes(a))
      .sort(
        (e, t) =>
          (a ? 0 : (t[1].taw ?? 0) - (e[1].taw ?? 0)) ||
          e[0].localeCompare(t[0], `de`),
      ),
    s = a || r ? o : o.slice(0, 12),
    c = Object.entries(e.zauber)
      .filter(([e]) => !a || e.toLowerCase().includes(a))
      .sort((e, t) => e[0].localeCompare(t[0], `de`)),
    l = Object.keys(e.liturgien)
      .filter((e) => !a || e.toLowerCase().includes(a))
      .sort((e, t) => e.localeCompare(t, `de`));
  return jsx(Klappkarte, { hilfe: `Antippen zum Würfeln. Ohne Suche stehen deine besten Talente oben.`,
    id: `tisch.proben`,
    titel: `Proben`,
    info: `${o.length} Talente${c.length ? ` · ${c.length} Zauber` : ``}${l.length ? ` · ${l.length} Liturgien` : ``}`,
    children: [
      jsx(Suchfeld, {
        value: t,
        onInput: n,
        placeholder: `Talent, Zauber oder Liturgie suchen …`,
      }),
      jsx(`div`, {
        class: `list`,
        children: [
          s.slice(0, a ? 60 : 400).map(([e, t]) =>
            jsx(
              `button`,
              {
                class: `item`,
                onClick: () => probeOeffnen(`tal`, e),
                children: [
                  jsx(`div`, {
                    class: `grow`,
                    children: [
                      jsx(`div`, {
                        class: `t`,
                        children: e,
                      }),
                      jsx(`div`, {
                        class: `s`,
                        children: talentDaten.get(e)?.probe.join(` / `),
                      }),
                    ],
                  }),
                  jsx(`span`, {
                    class: `wert`,
                    children: t.taw,
                  }),
                ],
              },
              `t` + e,
            ),
          ),
          !a &&
            !r &&
            o.length > 12 &&
            jsx(`button`, {
              class: `item`,
              onClick: () => i(!0),
              children: jsx(`span`, {
                class: `grow`,
                style: `color:var(--text);font-weight:600`,
                children: [`Alle `, o.length, ` Talente zeigen`],
              }),
            }),
          c.length > 0 &&
            jsx(`div`, {
              class: `grp`,
              children: `Zauber`,
            }),
          c.map(([e, t]) =>
            jsx(
              `button`,
              {
                class: `item`,
                onClick: () => probeOeffnen(`zau`, e),
                children: [
                  jsx(`div`, {
                    class: `grow`,
                    children: [
                      jsx(`div`, {
                        class: `t`,
                        children: e,
                      }),
                      jsx(`div`, {
                        class: `s`,
                        children: [
                          zauberDaten.get(e)?.probe.join(` / `),
                          ` · `,
                          zauberDaten.get(e)?.kosten,
                          ` AsP`,
                        ],
                      }),
                    ],
                  }),
                  jsx(`span`, {
                    class: `wert`,
                    children: t.zfw,
                  }),
                ],
              },
              `z` + e,
            ),
          ),
          (l.length > 0 || e.liturgiekenntnis.taw !== null) &&
            jsx(`div`, {
              class: `grp`,
              children: `Liturgien`,
            }),
          e.liturgiekenntnis.taw !== null &&
            !a &&
            jsx(`button`, {
              class: `item`,
              onClick: () => probeOeffnen(`lit`, null),
              children: [
                jsx(`div`, {
                  class: `grow`,
                  children: [
                    jsx(`div`, {
                      class: `t`,
                      children: `Liturgiekenntnis`,
                    }),
                    jsx(`div`, {
                      class: `s`,
                      children: e.liturgiekenntnis.gottheit,
                    }),
                  ],
                }),
                jsx(`span`, {
                  class: `wert`,
                  children: e.liturgiekenntnis.taw,
                }),
              ],
            }),
          l.map((e) =>
            jsx(
              `button`,
              {
                class: `item`,
                onClick: () => probeOeffnen(`lit`, e),
                children: jsx(`div`, {
                  class: `grow`,
                  children: jsx(`div`, {
                    class: `t`,
                    children: e,
                  }),
                }),
              },
              `l` + e,
            ),
          ),
        ],
      }),
    ],
  });
}

function Bc(e) {
  try {
    Rc.forEach((t) => localStorage.setItem(`dsa41.klapp.` + t, e ? `1` : `0`));
  } catch {}
  zc.value++;
}

function nutzLesen(e) {
  try {
    return JSON.parse(localStorage.getItem(NUTZ_KEY(e)) || `{}`);
  } catch {
    return {};
  }
}

function nutzZaehlen(e, t) {
  let n = aktHeld.peek();
  if (!n || !t || ![`tal`, `zau`, `lit`].includes(e)) return;
  let r = nutzLesen(n.id),
    i = e + `:` + t;
  r[i] = (r[i] ?? 0) + 1;
  try {
    localStorage.setItem(NUTZ_KEY(n.id), JSON.stringify(r));
  } catch {}
  nutzSig.value++;
}

function favIst(e, t, n) {
  return (e.favoriten ?? []).includes(t + `:` + n);
}

function favUmschalten(e, t) {
  let n = e + `:` + t;
  heldAendern((e) => {
    let t = e.favoriten ?? [];
    e.favoriten = t.includes(n) ? t.filter((e) => e !== n) : [...t, n];
  });
}

function probeEintrag(e, t, n) {
  return t === `tal`
    ? e.talente[n] && {
        art: t,
        name: n,
        wert: e.talente[n].taw,
        s: talentDaten.get(n)?.probe.join(`/`),
      }
    : t === `zau`
      ? e.zauber[n] && {
          art: t,
          name: n,
          wert: e.zauber[n].zfw,
          s: zauberDaten.get(n)?.probe.join(`/`),
        }
      : t === `lit`
        ? n in e.liturgien && {
            art: t,
            name: n,
            wert: e.liturgiekenntnis.taw ?? ``,
            s:
              liturgieDaten.get(n)?.grad !== void 0
                ? `Grad ${liturgieDaten.get(n).grad}`
                : ``,
          }
        : null;
}

// 1.58: alle Wundenzähler (und ignorierte Wunden) auf 0
function AlleWundenWeg({ held: e }) {
  let n = e.wunden.reduce((s, x) => s + x, 0);
  return jsx(`button`, {
    class: `zone-alle-weg`,
    disabled: n === 0,
    onClick: () =>
      heldAendern(
        (h) => {
          ((h.wunden = [0, 0, 0, 0, 0, 0, 0, 0]),
            h.kampf && (h.kampf.wundIgn = [0, 0, 0, 0, 0, 0, 0, 0]));
        },
        { art: `Wunden`, text: `Alle Wunden gelöscht (${n})` },
      ),
    children: `Alle Wunden löschen`,
  });
}

function IcFigur() {
  let e = aktHeld.value,
    t = heldWerte.value,
    [n, r] = useState(null);
  if (!regelAn(e, `Wunden`)) return null;
  let i = regelAn(e, `Zonen`),
    a = figurSchluessel(e, t),
    o = (e) =>
      e === 0
        ? `var(--surface2)`
        : e === 1
          ? `#e6b428`
          : e === 2
            ? `#e66e1e`
            : `#c81e28`,
    s = (e) => (e === 0 ? `var(--muted)` : e < 3 ? `#1b1d23` : `#fff`),
    c = (t, n) =>
      heldAendern(
        (e) => {
          e.wunden[t] = Math.max(0, e.wunden[t] + n);
        },
        {
          art: `Wunden`,
          text: `${ZONEN[t]} ${n > 0 ? `+` : ``}${n}`,
        },
      );
  return jsx(Fragment, {
    children: [
      jsx(`div`, {
        class: `figur hud-figur`,
        role: `group`,
        "aria-label": `Trefferzonen`,
        children: [
          jsx(`img`, {
            src: figurBild(a),
            alt: ``,
            width: `336`,
            height: `528`,
          }),
          i
            ? ZONEN.map((t, n) => {
                let [i, a] = zonenPunkt(figurSchluessel(e, heldWerte.value), n);
                return jsx(
                  `button`,
                  {
                    class: `zone-pkt` + (n === 7 ? ` zone-allg` : n === 0 ? ` zone-kopf` : ``),
                    style: {
                      left: n === 7 ? `` : `${i * 100}%`,
                      top: n === 7 ? `` : `${a * 100}%`,
                      background: o(e.wunden[n]),
                      color: s(e.wunden[n]),
                    },
                    onClick: () => r(n),
                    "aria-label": `${t}: ${anz(e.wunden[n], `Wunde`, `Wunden`)}`,
                    children: n === 7 ? [jsx(`span`, { children: `Ohne Trefferzone` }), e.wunden[n] > 0 && jsx(`b`, { children: e.wunden[n] })] : e.wunden[n] || ``,
                  },
                  n,
                );
              })
            : jsx(`button`, {
                class: `zone-pkt zone-allg`,
                style: {
                  background: o(e.wunden[7]),
                  color: s(e.wunden[7]),
                },
                onClick: () => r(7),
                "aria-label": `Wunden: ${e.wunden[7]}`,
                children: [jsx(`span`, { children: `Wunden` }), e.wunden[7] > 0 && jsx(`b`, { children: e.wunden[7] })],
              }),
          jsx(AlleWundenWeg, { held: e }),
        ],
      }),
      jsx(Sheet, {
        open: n !== null,
        onClose: () => r(null),
        children:
          n !== null &&
          jsx(Fragment, {
            children: [
              jsx(`h3`, {
                children: i ? ZONEN[n] : `Wunden`,
              }),
              jsx(`div`, {
                class: `muted small`,
                children: ZONEN_INFO[n],
              }),
              jsx(`div`, {
                class: `row`,
                style: `margin-top:16px;justify-content:center`,
                children: jsx(Zaehler, {
                  value: e.wunden[n],
                  onChange: (t) => c(n, t - e.wunden[n]),
                  min: 0,
                  max: 9,
                  eingabe: !1,
                }),
              }),
              jsx(`button`, {
                class: `btn block`,
                style: `margin-top:16px`,
                onClick: sheetSchliessen,
                children: `Fertig`,
              }),
            ],
          }),
      }),
    ],
  });
}

// 1.58: Auswirkungen der aktuellen Wunden (Werte wie in berechneWerte)
function WundEffekte({ held: h, werte: w }) {
  let c = w.wundenAktiv ?? [0, 0, 0, 0, 0, 0, 0, 0],
    m = w.wundMali ?? {},
    n = w.wunden,
    ign = h.wunden.reduce((s, x) => s + x, 0) - n,
    zonen = regelAn(h, `Zonen`),
    zeilen = [
      [`AT / PA (Nahkampf)`, -m.atpa],
      m.schild !== m.atpa && [`PA mit Schild / Parierwaffe`, -m.schild],
      [`Fernkampf (FK)`, -m.fk],
      [`INI-Basis`, -m.ini],
      [`MU, KL, IN`, -m.geist],
      [`GE`, -m.ge],
      [`KO, KK`, -m.kokk],
      [`GS`, -m.gs],
      w.magiebegabt && n > 0 && [`Zauberproben (je Wunde +2)`, `+${2 * n}`],
      n > 0 && [`Reiten-Proben (je Wunde +3)`, `+${3 * n}`],
    ].filter((z) => z && z[1] !== 0 && z[1] !== -0 && z[1] !== void 0 && !Number.isNaN(z[1])),
    drei = c.map((x, i) => [i, x]).filter(([i, x]) => x >= 3 && i < 7);
  return jsx(Fragment, {
    children: [
      jsx(`h3`, { children: [n, n === 1 ? ` Wunde` : ` Wunden`, ` – Auswirkungen`] }),
      n === 0
        ? jsx(`div`, { class: `muted small`, children: `Keine wirksamen Wunden.` })
        : jsx(Fragment, {
            children: [
              jsx(`table`, {
                class: `schirm-tab wund-effekte`,
                children: jsx(`tbody`, {
                  children: zeilen.map(([l, v]) =>
                    jsx(`tr`, { children: [jsx(`td`, { children: l }), jsx(`td`, { children: typeof v == `number` ? mitVorzeichen(v) : v })] }, l),
                  ),
                }),
              }),
              drei.length > 0 &&
                jsx(`div`, {
                  class: `hinweis`,
                  style: `margin-top:10px`,
                  children: drei.map(([i]) =>
                    jsx(`div`, { children: [jsx(`b`, { children: `3. Wunde ${ZONEN[i]}: ` }), ZONEN_INFO[i].split(`| 3.:`)[1]?.trim() ?? ``] }, i),
                  ),
                }),
              jsx(`div`, { class: `fl`, style: `margin-top:12px`, children: zonen ? `Nach Trefferzone` : `Regel` }),
              jsx(`div`, {
                class: `small`,
                children: c
                  .map((x, i) => [i, x])
                  .filter(([, x]) => x > 0)
                  .map(([i, x]) =>
                    jsx(`div`, { style: `margin-bottom:6px`, children: [jsx(`b`, { children: [ZONEN[i], ` ×`, x, `: `] }), jsx(`span`, { class: `muted`, children: ZONEN_INFO[i] })] }, i),
                  ),
              }),
            ],
          }),
      ign > 0 &&
        jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: `${ign === 1 ? `1 Wunde` : `${ign} Wunden`} per Selbstbeherrschung ignoriert – ohne Auswirkung.` }),
      jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: `Wunden bleiben, bis sie geheilt sind (Nachtruhe, Heilkunde Wunden, Heilzauber oder Heiltrank). Quelle: WdS S. 57 und 107 ff. Die Abzüge sind in allen Werten und Proben der App schon eingerechnet.` }),
      jsx(`button`, { class: `btn block`, style: `margin-top:16px`, onClick: sheetSchliessen, children: `Fertig` }),
    ],
  });
}

function HudZustand({ kopf: e = !0, onErholung: _erhOeffnen }) {
  let [wundSheet, setWundSheet] = useState(!1);
  let t = aktHeld.value,
    n = heldWerte.value,
    r = n.zustand.split(` · `),
    i = r[0],
    a = r.slice(1),
    o = regelAn(t, `Wunden`),
    // 1.168: Antippen nennt Auslöser und Ende
    grund = (text) => zeigeMeldung(text, !1, `info lang`);
  return jsx(`div`, {
    class: `card hud`,
    children: [
      jsx(`div`, {
        class: `hud-mitte` + (o ? `` : ` ohne-figur`),
        children: [
          o &&
            jsx(`div`, {
              class: `hud-links`,
              children: jsx(IcFigur, {}),
            }),
          jsx(`div`, {
            class: `hud-rechts`,
            children: [
              jsx(EnergieKarte, { trank: (k) => _erhOeffnen?.(k === `kap` ? `kap` : `trank-` + k) }),
              jsx(Sheet, { open: wundSheet, onClose: () => setWundSheet(!1), children: wundSheet && jsx(WundEffekte, { held: t, werte: n }) }),
              e && jsx(`div`, { class: `hud-zustand-box`, children: [jsx(`div`, { class: `hud-unter`, children: `Zustand` }), jsx(`div`, {
                  class: `chips hud-zustand`,
                  children: [
                    !(i.startsWith(`in Ordnung`) && (a.length || effektListe(t).length)) &&
                      (i.startsWith(`in Ordnung`)
                        ? jsx(`span`, { class: `chip gut`, children: i })
                        : jsx(`button`, { type: `button`, class: `chip chip-knopf` + zustandRahmen(i), onClick: () => grund(zustandGrund(t, n, i)), children: i })),
                    effektListe(t).map((x) =>
                      jsx(`button`, {
                        type: `button`,
                        class: `chip eff-chip chip-knopf` + effektRahmen(x),
                        onClick: () => grund(effektGrund(x)),
                        title: [x.quelle, effektKurz(x)].filter(Boolean).join(` · `),
                        children: [x.name, x.rest > 0 && x.einheit && x.einheit !== `Tage` ? jsx(`small`, { children: [` · ${x.rest} ${x.einheit}`] }) : null, effektKurz(x) ? jsx(`small`, { children: [` (${effektKurz(x)})`] }) : null],
                      }, `eff-` + x.name),
                    ),
                    a.map((e) =>
                      /^\d+ Wunden?$/.test(e)
                        ? jsx(
                            `button`,
                            {
                              class: `chip chip-knopf rahmen-schlecht`,
                              "aria-label": `${e} – Auswirkungen anzeigen`,
                              onClick: () => setWundSheet(!0),
                              children: [e, mz(` ›`)],
                            },
                            e,
                          )
                        : jsx(
                            `button`,
                            {
                              type: `button`,
                              class: `chip chip-knopf` + zustandRahmen(e),
                              onClick: () => grund(zustandGrund(t, n, e)),
                              children: e,
                            },
                            e,
                          ),
                    ),
                  ],
                })] }),
            ],
          }),
        ],
      }),
    ],
  });
}

function HudWerte() {
  let e = aktHeld.value,
    t = heldWerte.value,
    n = kampftalentWerte(e, t),
    r = nahkampfWerte(e, t, n),
    i = fernkampfWerte(e, t, n),
    a = r.find((t) => t.w.id === e.kampf.waffe) ?? r[0],
    o = i.find((t) => t.w.id === e.kampf.waffe) ?? i[0],
    s = e.kampf.kr,
    [c, l] = useState(null),
    [u, d] = useState(null),
    f = gefuehrteWaffe(e),
    // 1.94: nur die Würfe der geführten Waffe (Nahkampf: AT/PA, Fernkampf: FK)
    istFK = f?.typ === `fk` || (f?.typ === `kt` && _n.get(f.id.slice(3))?.art === `FK`),
    p = [
      [
        `AT`,
        a?.at ?? t.atBasis,
        () =>
          l({
            art: `AT`,
            wahl: f,
          }),
      ],
      [
        `PA`,
        a?.pa ?? t.paBasis,
        () =>
          l({
            art: `PA`,
            wahl: f,
          }),
      ],
      [
        `AW`,
        t.ausweichen,
        () =>
          l({
            art: `AW`,
            wahl: f,
          }),
      ],
      ...(i.length || istFK
        ? [
            [
              `FK`,
              // ohne eingetragene Waffe zählt das gewählte Kampftalent, nicht nur der Grundwert
              (f?.typ === `kt` ? n.get(f.id.slice(3))?.at : null) ?? o?.fk ?? t.fkBasis,
              () =>
                l({
                  art: `FK`,
                  wahl: istFK ? f : o
                    ? {
                        typ: `fk`,
                        id: o.w.id,
                      }
                    : f,
                }),
            ],
          ]
        : []),
      [
        `INI`,
        typeof s.ini == `number` ? s.ini : a ? a.ini : t.iniEff,
        () => {
          if (iniGesperrt(e)) return;
          let t = initiativeWurf(e, f?.typ === `nk` ? f.id : null);
          (heldAendern(t.aenderung, {
            art: `Initiative`,
            text: t.text,
          }),
            d(t),
            (letzterWurf.value = t));
        },
      ],
    ],
    pw = p.filter(([k]) => (istFK ? k !== `AT` && k !== `PA` : k !== `FK`)),
    m = [
      [`RS`, ruestungWerte(e.kampf, regelAn(e, `Zonen`)).grs],
      ...(regelAn(e, `Wunden`) ? [[`WS`, String(t.ws).replace(`.`, `,`)]] : []),
      [`MR`, t.mr],
      [`GS`, t.gs],
      [`BE`, t.beEff],
    ];
  return jsx(`div`, {
    class: `card hud-block`,
    children: [
      jsx(`div`, {
        class: `hud-titel`,
        children: [
          `Kampf`,
          (istFK ? o : a) &&
            jsx(`span`, {
              class: `small muted`,
              children: [` · `, (istFK ? o : a).w.name],
            }),
        ],
      }),
      jsx(`div`, {
        class: `hud-tasten`,
        children: pw.map(([e, t, n]) =>
          jsx(
            `button`,
            {
              class: `hud-taste`,
              onClick: n,
              children: [
                jsx(`span`, {
                  class: `k`,
                  children: e,
                }),
                jsx(`b`, {
                  children: t ?? `–`,
                }),
              ],
            },
            e,
          ),
        ),
      }),
      jsx(`div`, {
        class: `hud-mini`,
        children: m.map(([e, t]) =>
          jsx(
            `span`,
            {
              children: [
                e,
                ` `,
                jsx(`b`, {
                  children: t,
                }),
              ],
            },
            e,
          ),
        ),
      }),
      u &&
        jsx(WurfErgebnis, {
          e: u,
        }),
      jsx(KampfProbe, {
        anf: c,
        onClose: () => l(null),
      }),
    ],
  });
}

function HudProben() {
  let e = aktHeld.value,
    t = heldWerte.value;
  nutzSig.value;
  let [n, r] = useState(``),
    [i, a] = useState(!1),
    o = nutzLesen(e.id),
    s = (e.favoriten ?? [])
      .map((t) => probeEintrag(e, ...t.split(/:(.*)/s)))
      .filter(Boolean),
    c = (t) =>
      Object.entries(o)
        .filter(([e]) => e.startsWith(t + `:`))
        .sort((e, t) => t[1] - e[1])
        .map(([t]) => probeEintrag(e, ...t.split(/:(.*)/s)))
        .filter((e) => e && !favIst(aktHeld.value, e.art, e.name)),
    l = c(`tal`),
    u =
      l.length < 6
        ? Object.entries(e.talente)
            .sort((e, t) => (t[1].taw ?? 0) - (e[1].taw ?? 0))
            .map(([t]) => probeEintrag(e, `tal`, t))
            .filter(
              (e) =>
                !l.some((t) => t.name === e.name) &&
                !favIst(aktHeld.value, `tal`, e.name),
            )
        : [],
    d = [...l, ...u].slice(0, 6),
    f = t.magiebegabt && Object.keys(e.zauber).length > 0,
    p =
      t.geweiht &&
      (Object.keys(e.liturgien).length > 0 || e.liturgiekenntnis.taw !== null),
    m = f
      ? [
          ...c(`zau`),
          ...Object.entries(e.zauber)
            .sort((e, t) => (t[1].zfw ?? 0) - (e[1].zfw ?? 0))
            .map(([t]) => probeEintrag(e, `zau`, t)),
        ]
          .filter(
            (e, t, n) =>
              n.findIndex((t) => t.name === e.name) === t &&
              !favIst(aktHeld.value, `zau`, e.name),
          )
          .slice(0, 4)
      : [],
    h = p
      ? [
          ...c(`lit`),
          ...Object.keys(e.liturgien).map((t) => probeEintrag(e, `lit`, t)),
        ]
          .filter(
            (e, t, n) =>
              n.findIndex((t) => t.name === e.name) === t &&
              !favIst(aktHeld.value, `lit`, e.name),
          )
          .slice(0, 4)
      : [],
    g = n.trim().toLowerCase(),
    _ = g
      ? [
          ...Object.keys(e.talente)
            .filter((e) => e.toLowerCase().includes(g))
            .map((t) => probeEintrag(e, `tal`, t)),
          ...Object.keys(e.zauber)
            .filter((e) => e.toLowerCase().includes(g))
            .map((t) => probeEintrag(e, `zau`, t)),
          ...Object.keys(e.liturgien)
            .filter((e) => e.toLowerCase().includes(g))
            .map((t) => probeEintrag(e, `lit`, t)),
        ].slice(0, 24)
      : [],
    v = (e) =>
      jsx(
        `button`,
        {
          class:
            `hud-chip` +
            (e.art === `zau` ? ` zau` : e.art === `lit` ? ` lit` : ``),
          onClick: () => probeOeffnen(e.art, e.name),
          children: [
            jsx(`span`, {
              class: `t`,
              children: e.name,
            }),
            e.wert !== `` &&
              jsx(`b`, {
                children: e.wert,
              }),
          ],
        },
        e.art + e.name,
      ),
    y = (e, t) =>
      t.length > 0 &&
      jsx(Fragment, {
        children: [
          jsx(`div`, {
            class: `hud-unter`,
            children: e,
          }),
          jsx(`div`, {
            class: `hud-chips`,
            children: t.map(v),
          }),
        ],
      });
  return jsx(`div`, {
    class: `card hud-block`,
    children: [
      jsx(`div`, {
        class: `hud-titel row`,
        children: [
          jsx(`span`, {
            class: `grow`,
            children: `Proben`,
          }),
          jsx(`button`, {
            class: `icon-btn`,
            "aria-label": `Probe suchen`,
            onClick: () => a(!i),
            children: jsx(`svg`, {
              class: `i`,
              viewBox: `0 0 24 24`,
              children: [
                jsx(`circle`, {
                  cx: `11`,
                  cy: `11`,
                  r: `6`,
                }),
                jsx(`path`, {
                  d: `M20 20l-4.5-4.5`,
                }),
              ],
            }),
          }),
        ],
      }),
      i &&
        jsx(Suchfeld, {
          value: n,
          onInput: r,
          placeholder: `Talent, Zauber oder Liturgie …`,
        }),
      g
        ? jsx(`div`, {
            class: `hud-chips`,
            style: `margin-top:8px`,
            children: _.length
              ? _.map(v)
              : jsx(`span`, {
                  class: `small muted`,
                  children: `Nichts gefunden.`,
                }),
          })
        : null,
      jsx(`div`, {
        class: `hud-unter`,
        children: `Eigenschaften`,
      }),
      jsx(EigenschaftsTasten, {}),
      y(mz(`★ Favoriten`), s),
      s.length === 0 &&
        jsx(`div`, {
          class: `small muted`,
          style: `margin-top:6px`,
          children: mz(`Tipp: In jeder Probe mit ☆ als Favorit anheften.`),
        }),
      y(`Häufig`, d),
      y(`Zauber`, m),
      y(`Liturgien`, h),
    ],
  });
}

// 1.100: Begleiter kompakt auf der Statusseite (LeP/AsP mit schnellem −/+)
function BegleiterKompakt() {
  let h = aktHeld.value,
    liste = h?.begleiter ?? [];
  if (!liste.length) return null;
  let aendern = (i, k, d) =>
      heldAendern((x) => {
        let b = x.begleiter?.[i];
        b && (b[k] = Math.max(0, Math.min(b[k + `Max`] ?? 999, (b[k] ?? 0) + d)));
      }, { art: `Begleiter`, text: `${liste[i].name}: ${d > 0 ? `+` : ``}${d} ${k === `lep` ? `LeP` : `AsP`}` }),
    oeffnen = () => {
      try { sessionStorage.setItem(`dsa41.kampfReiter`, `begl`); } catch {}
      (offeneSicht.value = null), (aktiverReiter.value = `kampf`), window.scrollTo(0, 0);
    },
    zeile = (b, i, k, max) => {
      let w = b[k] ?? 0, pz = Math.max(0, Math.min(100, (w / Math.max(1, max)) * 100));
      return jsx(`div`, { class: `begl-kmp-wert`, children: [
        jsx(`span`, { class: `begl-kmp-k`, children: k === `lep` ? `LeP` : `AsP` }),
        jsx(`button`, { class: `begl-kmp-pm`, "aria-label": `${b.name}: 1 ${k === `lep` ? `LeP` : `AsP`} weniger`, onClick: () => aendern(i, k, -1), children: `−` }),
        jsx(`div`, { class: `begl-bar` + (k === `asp` ? ` asp` : ``), children: jsx(`i`, { class: k === `lep` && w <= max / 4 ? `kritisch` : ``, style: { width: `${pz}%` } }) }),
        jsx(`button`, { class: `begl-kmp-pm`, "aria-label": `${b.name}: 1 ${k === `lep` ? `LeP` : `AsP`} mehr`, onClick: () => aendern(i, k, 1), children: `+` }),
        jsx(`b`, { class: `begl-kmp-zahl`, children: [w, jsx(`small`, { children: ` / ${max}` })] }),
      ] });
    };
  return jsx(`section`, { class: `card begl-kompakt`, children: [
    jsx(`div`, { class: `row`, style: `align-items:center`, children: [jsx(`h2`, { class: `grow`, style: `margin:0`, children: `Begleiter` }), jsx(`button`, { class: `btn txt`, onClick: oeffnen, children: `Alle Werte` })] }),
    liste.map((b, i) => jsx(`div`, { class: `begl-kmp`, children: [
      jsx(`button`, { class: `begl-kmp-name`, onClick: oeffnen, children: [jsx(`b`, { children: b.name }), b.lep <= 5 && b.lepMax > 5 ? jsx(`span`, { class: `begl-kmp-warn`, children: ` kampfunfähig` }) : null] }),
      zeile(b, i, `lep`, b.lepMax ?? 0),
      b.aspMax > 0 && zeile(b, i, `asp`, b.aspMax),
    ] }, b.id ?? i)),
  ] });
}

function StatusSeite() {
  let [e, t] = useState(!1),
    n = aktHeld.value,
    r = heldWerte.value;
  return jsx(`div`, {
    class: `hud-seite`,
    children: [
      jsx(ImportOffenKarte, {}),
      jsx(ImportAbgleichKarte, {}),
      jsx(HudZustand, { onErholung: (k) => t(k || `nacht`) }),
      jsx(BegleiterKompakt, {}),
      jsx(HudWerte, {}),
      jsx(HudProben, {}),
      jsx(ErholungSheet, {
        open: !!e,
        start: e || void 0,
        onClose: () => t(!1),
      }),
    ],
  });
}

function KampfwerteKarte() {
  let e = aktHeld.value,
    t = heldWerte.value,
    n = kampftalentWerte(e, t),
    r = nahkampfWerte(e, t, n),
    i = fernkampfWerte(e, t, n),
    a = r.find((t) => t.w.id === e.kampf.waffe) ?? r[0],
    o = i.find((t) => t.w.id === e.kampf.waffe) ?? i[0],
    s = [
      [`INI`, a ? a.ini : t.iniEff],
      [`AT`, a?.at ?? t.atBasis],
      [`PA`, a?.pa ?? t.paBasis],
      [`FK`, o?.fk ?? t.fkBasis],
      [`Ausw.`, t.ausweichen],
      [`RS`, ruestungWerte(e.kampf, regelAn(e, `Zonen`)).grs],
      ...(regelAn(e, `Wunden`) ? [[`WS`, String(t.ws).replace(`.`, `,`)]] : []),
      [`MR`, t.mr],
    ];
  let [_ir, _sir] = useState(null),
    _kr = e.kampf.kr,
    _iniW = () => {
      if (iniGesperrt(e)) return;
      let t = gefuehrteWaffe(e),
        n = initiativeWurf(e, t?.typ === `nk` ? t.id : null);
      (heldAendern(n.aenderung, {
        art: `Initiative`,
        text: n.text,
      }),
        _sir(n),
        (letzterWurf.value = n));
    };
  return jsx(Klappkarte, {
    id: `tisch.kampf`,
    titel: `Kampfwerte`,
    info: `${a ? a.w.name + ` · ` : ``}AT ${a?.at ?? t.atBasis} · PA ${a?.pa ?? t.paBasis} · INI ${a ? a.ini : t.iniEff}`,
    children: [
      a &&
        jsx(`div`, {
          class: `small muted`,
          style: `margin:-4px 0 8px`,
          children: [`mit `, a.w.name],
        }),
      jsx(`div`, {
        class: `row`,
        style: `justify-content:space-between;text-align:center`,
        children: s.map(([e, t]) =>
          jsx(
            `div`,
            {
              children: [
                jsx(`div`, {
                  class: `small muted`,
                  children: e,
                }),
                jsx(`div`, {
                  class: `wert`,
                  style: `text-align:center;font-size:var(--fs-titel)`,
                  children: t,
                }),
              ],
            },
            e,
          ),
        ),
      }),
      !a &&
        jsx(`div`, {
          class: `small muted`,
          style: `margin-top:6px`,
          children: `Basiswerte – Waffen und Kampftalente trägst du auf der Seite „Kampf“ ein.`,
        }),
      jsx(`div`, {
        class: `row`,
        style: `margin-top:12px;align-items:center`,
        children: [
          jsx(`div`, {
            class: `grow`,
            children: [
              jsx(`div`, {
                class: `small muted`,
                children: `Initiative im Kampf`,
              }),
              jsx(`div`, {
                style: `font-size:var(--fs-titel);font-weight:700`,
                children:
                  _kr.ini !== null && _kr.ini !== void 0 ? _kr.ini : `–`,
              }),
            ],
          }),
          jsx(`button`, {
            class: `btn`,
            onClick: _iniW,
            children: `INI würfeln (Kampfbeginn)`,
          }),
        ],
      }),
      _ir &&
        jsx(WurfErgebnis, {
          e: _ir,
        }),
    ],
  });
}

function Uc(e, t, n, r, i) {
  let a = Math.min(e, t) / Math.min(4, Math.max(1, n || 1)),
    o = (e - a) / 2,
    s = (t - a) / 2,
    c = (e) => Math.min(1, Math.max(-1, e || 0));
  return {
    sx: o + c(r) * o,
    sy: s + c(i) * s,
    s: a,
  };
}

function Wc(e) {
  let t = (e || ``)
    .replace(/\(.*?\)/g, ``)
    .trim()
    .split(/\s+/)
    .filter((e) => /\p{L}/u.test(e));
  return t.length
    ? ((t[0][0] ?? ``) + (t.length > 1 ? t[t.length - 1][0] : ``)).toUpperCase()
    : `?`;
}

// 1.78: Anmeldestatus als farbiger Punkt am Profilbild oben links
function kontoStatus() {
  if (!firebaseKonfig.value) return [`lokal`, `Nur auf diesem Gerät gespeichert`];
  let a = anmeldung.value;
  if (!Dd.value) return [`pruef`, `Anmeldung wird geprüft`];
  return a && !a.anonym ? [`an`, `Angemeldet als ${a.name || a.email || `Konto`}`] : [`gast`, `Nicht angemeldet`];
}

function AvatarMitStatus(p) {
  let [st, txt] = kontoStatus();
  return jsx(`span`, { class: `avatar-status`, title: txt, children: [jsx(Avatar, { ...p, label: `${p.label} – ${txt}` }), jsx(`i`, { class: `status-punkt ` + st, "aria-hidden": `true` })] });
}

function Avatar({ bild: e, name: t, groesse: n = 40, onClick: r, label: i }) {
  let a = {
      width: `${n}px`,
      height: `${n}px`,
      borderRadius: `50%`,
      flex: `none`,
      overflow: `hidden`,
      display: `grid`,
      placeItems: `center`,
      background: `var(--accent-soft)`,
      color: `var(--text)`,
      fontWeight: 600,
      fontSize: `${Math.round(n * 0.38)}px`,
      border: 0,
      padding: 0,
    },
    o = e
      ? jsx(`img`, {
          src: e,
          alt: ``,
          width: n,
          height: n,
          style: `width:100%;height:100%;object-fit:cover;display:block`,
        })
      : jsx(`span`, {
          "aria-hidden": `true`,
          children: Wc(t),
        });
  return r
    ? jsx(`button`, {
        type: `button`,
        style: a,
        onClick: r,
        "aria-label":
          i ??
          (e ? `Profilbild von ${t || `Held`} ändern` : `Profilbild festlegen`),
        children: o,
      })
    : jsx(`span`, {
        style: a,
        role: `img`,
        "aria-label": `Profilbild von ${t || `Held`}`,
        children: o,
      });
}

function qc(e) {
  return new Promise((t, n) => {
    let r = URL.createObjectURL(e),
      i = new Image();
    ((i.onload = () => t(i)),
      (i.onerror = () => {
        (URL.revokeObjectURL(r),
          n(
            Error(
              `Das Bild konnte nicht gelesen werden (Format nicht unterstützt?).`,
            ),
          ));
      }),
      (i.src = r));
  });
}

function Jc(e, t, n, r, i, a) {
  let o = document.createElement(`canvas`);
  ((o.width = i), (o.height = i));
  let s = o.getContext(`2d`);
  s.imageSmoothingQuality = `high`;
  let c = Uc(e.naturalWidth, e.naturalHeight, t, n, r);
  return (
    (s.fillStyle = `#ffffff`),
    s.fillRect(0, 0, i, i),
    s.drawImage(e, c.sx, c.sy, c.s, c.s, 0, 0, i, i),
    o.toDataURL(`image/jpeg`, a)
  );
}

function Yc({ open: e, onClose: t }) {
  let [n, r] = useState(null),
    [i, a] = useState(1),
    [o, s] = useState({
      x: 0,
      y: 0,
    }),
    [c, l] = useState(``),
    u = useRef(null),
    d = useRef(null),
    f = useRef(null);
  return (
    useEffect(() => {
      let e = f.current;
      if (!e || !n) return;
      let t = e.getContext(`2d`),
        r = Uc(n.naturalWidth, n.naturalHeight, i, o.x, o.y);
      (t.clearRect(0, 0, 480, 480),
        t.drawImage(n, r.sx, r.sy, r.s, r.s, 0, 0, 480, 480));
    }, [n, i, o]),
    useEffect(() => {
      e ||
        (r(null),
        a(1),
        s({
          x: 0,
          y: 0,
        }),
        l(``));
    }, [e]),
    jsx(Sheet, {
      open: e,
      onClose: t,
      children: [
        jsx(`h3`, {
          children: `Profilbild`,
        }),
        jsx(`input`, {
          ref: u,
          type: `file`,
          accept: `image/*`,
          style: `display:none`,
          onChange: async (e) => {
            let t = e.target.files?.[0];
            if (((e.target.value = ``), t)) {
              l(``);
              try {
                let e = await qc(t);
                (r(e),
                  a(1),
                  s({
                    x: 0,
                    y: 0,
                  }));
              } catch (e) {
                l(e.message);
              }
            }
          },
        }),
        !n &&
          jsx(Fragment, {
            children: [
              jsx(`p`, {
                class: `small muted`,
                children: `Ein Foto, eine Zeichnung oder ein Bild aus der Galerie. Es wird quadratisch zugeschnitten und nur klein gespeichert (mit Konto auch online).`,
              }),
              jsx(`button`, {
                class: `btn block`,
                onClick: () => u.current?.click(),
                children: `Foto aufnehmen oder Bild wählen`,
              }),
              jsx(Xc, {}),
            ],
          }),
        n &&
          jsx(Fragment, {
            children: [
              jsx(`p`, {
                class: `small muted`,
                style: `text-align:center`,
                children: `Mit dem Finger verschieben, mit dem Regler vergrößern.`,
              }),
              jsx(`div`, {
                style: `width:240px;height:240px;margin:8px auto;border-radius:50%;overflow:hidden;touch-action:none;cursor:grab;box-shadow:0 0 0 3px var(--accent)`,
                onPointerDown: (e) => {
                  (e.currentTarget.setPointerCapture(e.pointerId),
                    (d.current = {
                      x: e.clientX,
                      y: e.clientY,
                      dx: o.x,
                      dy: o.y,
                    }));
                },
                onPointerMove: (e) => {
                  let t = d.current;
                  if (!t || !n) return;
                  let r = Uc(n.naturalWidth, n.naturalHeight, i, 0, 0),
                    a = (n.naturalWidth - r.s) / 2,
                    o = (n.naturalHeight - r.s) / 2,
                    c = r.s / 240;
                  s({
                    x: a ? t.dx - ((e.clientX - t.x) * c) / a : 0,
                    y: o ? t.dy - ((e.clientY - t.y) * c) / o : 0,
                  });
                },
                onPointerUp: () => {
                  d.current = null;
                },
                onPointerCancel: () => {
                  d.current = null;
                },
                children: jsx(`canvas`, {
                  ref: f,
                  width: 480,
                  height: 480,
                  style: `width:240px;height:240px;display:block`,
                  "aria-label": `Vorschau des Zuschnitts`,
                }),
              }),
              jsx(`label`, {
                class: `fl`,
                for: `bild-zoom`,
                children: `Vergrößern`,
              }),
              jsx(`input`, {
                id: `bild-zoom`,
                type: `range`,
                min: `1`,
                max: `4`,
                step: `0.05`,
                value: i,
                onInput: (e) => a(Number(e.target.value)),
                style: `width:100%`,
              }),
              jsx(`div`, {
                class: `row`,
                style: `margin-top:12px`,
                children: [
                  jsx(`button`, {
                    class: `btn ton grow`,
                    onClick: () => u.current?.click(),
                    children: `Anderes Bild`,
                  }),
                  jsx(`button`, {
                    class: `btn grow`,
                    onClick: () => {
                      if (!n) return;
                      let e = 0.85,
                        t = Jc(n, i, o.x, o.y, 320, e);
                      for (; Gc(t) > 6e4 && e > 0.4;)
                        ((e -= 0.15), (t = Jc(n, i, o.x, o.y, 320, e)));
                      let r = Jc(n, i, o.x, o.y, 64, 0.7);
                      (heldAendern(
                        (e) => {
                          ((e.bild = t), (e.bildMini = r));
                        },
                        {
                          art: `Held`,
                          text: `Profilbild festgelegt`,
                        },
                      ),
                        sheetSchliessen());
                    },
                    children: `Übernehmen`,
                  }),
                ],
              }),
            ],
          }),
        c &&
          jsx(`div`, {
            class: `hinweis`,
            children: c,
          }),
      ],
    })
  );
}

function Xc() {
  return aktHeld.value?.bild
    ? jsx(`button`, {
        class: `btn txt block gefahr`,
        style: `margin-top:8px`,
        onClick: () => {
          (heldAendern(
            (e) => {
              (delete e.bild, delete e.bildMini);
            },
            {
              art: `Held`,
              text: `Profilbild entfernt`,
            },
          ),
            sheetSchliessen());
        },
        children: `Bild entfernen`,
      })
    : null;
}

function Zc({ label: e, k: t }) {
  let n = aktHeld.value;
  return jsx(Fragment, {
    children: [
      jsx(`label`, {
        class: `fl`,
        children: e,
      }),
      jsx(`input`, {
        class: `f`,
        type: `text`,
        value: String(n[t] ?? ``),
        onChange: (e) =>
          heldAendern((n) => {
            n[t] = e.target.value;
          }),
      }),
    ],
  });
}

function Qc({ label: e, wert: t, set: n, min: r = -99, max: mx = 999, hinweis: i }) {
  return jsx(`div`, {
    class: `row`,
    style: `margin-top:10px`,
    children: [
      jsx(`div`, {
        class: `grow`,
        children: [
          jsx(`div`, {
            children: e,
          }),
          i &&
            jsx(`div`, {
              class: `small muted`,
              children: i,
            }),
        ],
      }),
      jsx(Zaehler, {
        value: t,
        onChange: n,
        min: r,
        max: mx,
      }),
    ],
  });
}

function $c() {
  let e = aktHeld.value,
    t = heldWerte.value,
    [n, r] = useState(null);
  return jsx(Klappkarte, { hilfe: `Eigenschaft antippen, um Startwert, Steigerung oder Modifikator zu ändern.`,
    id: `held.eig`,
    titel: `Eigenschaften`,
    info: EIGENSCHAFTEN.map((e) => `${e} ${t.eig[e]}`).join(` · `),
    children: [
      jsx(`div`, {
        class: `list`,
        style: `box-shadow:none`,
        children: EIGENSCHAFTEN.map((n) =>
          jsx(
            `button`,
            {
              class: `item`,
              onClick: () => r(n),
              children: [
                jsx(`span`, {
                  style: {
                    width: `6px`,
                    height: `28px`,
                    borderRadius: `3px`,
                    background: EIG_FARBEN[n],
                  },
                }),
                jsx(`div`, {
                  class: `grow`,
                  children: [
                    jsx(`div`, {
                      class: `t`,
                      children: [EIG_NAMEN[n], ` (`, n, `)`],
                    }),
                    jsx(`div`, {
                      class: `s`,
                      children: [
                        `Start `,
                        t.startwert[n],
                        e.eig[n].gest
                          ? ` · gesteigert ${e.eig[n].gest > 0 ? `+` : ``}${e.eig[n].gest}`
                          : ``,
                        e.eig[n].temp
                          ? ` · temp. ${e.eig[n].temp > 0 ? `+` : ``}${e.eig[n].temp}`
                          : ``,
                        ` · max `,
                        t.max[n],
                      ],
                    }),
                  ],
                }),
                jsx(`span`, {
                  class: `wert`,
                  style: `font-size:var(--fs-titel)`,
                  children: t.eig[n],
                }),
              ],
            },
            n,
          ),
        ),
      }),
      jsx(Sheet, {
        open: !!n,
        onClose: () => r(null),
        children:
          n &&
          jsx(Fragment, {
            children: [
              jsx(`h3`, {
                children: [EIG_NAMEN[n], ` (`, n, `)`],
              }),
              jsx(`div`, {
                class: `muted small`,
                children: [
                  `Aktuell `,
                  t.eig[n],
                  ` · Maximum `,
                  t.max[n],
                  ` (Startwert × 1,5)`,
                ],
              }),
              jsx(Qc, {
                label: `Startwert (Eingabe)`,
                hinweis: `zzgl. Rasse/Kultur = ${t.startwert[n]}`,
                wert: e.eig[n].start,
                set: (e) =>
                  heldAendern((t) => {
                    t.eig[n].start = e;
                  }),
                min: 1,
              }),
              jsx(Qc, {
                label: `Gesteigert`,
                wert: e.eig[n].gest,
                set: (e) =>
                  heldAendern((t) => {
                    t.eig[n].gest = e;
                  }),
              }),
              jsx(Qc, {
                label: `Temporärer Modifikator`,
                wert: e.eig[n].temp,
                set: (e) =>
                  heldAendern((t) => {
                    t.eig[n].temp = e;
                  }),
              }),
              jsx(`button`, {
                class: `btn block`,
                style: `margin-top:16px`,
                onClick: sheetSchliessen,
                children: `Fertig`,
              }),
            ],
          }),
      }),
    ],
  });
}

function el() {
  let bp = basiswertPosten(aktHeld.value, heldWerte.value),
    // Grundformel und jeder Bonus oder Malus mit Namen
    weg = (k, formel) => `${formel} = ${String(bp[k].rest).replace(`.`, `,`)}${bp[k].posten.map(([n, w]) => ` ${w > 0 ? `+` : `−`} ${Math.abs(w)} (${n})`).join(``)}`;
  let e = aktHeld.value,
    t = heldWerte.value,
    [n, r] = useState(!1),
    [_fo, _setFo] = useState(null),
    i = [
      [`Lebensenergie`, t.lepMax, weg(`lep`, `(KO+KO+KK)/2`)],
      [`Ausdauer`, t.aupMax, weg(`aup`, e.vn?.Fettleibig ? `(MU+KO+GE)/2, durch Fettleibig halbiert,` : `(MU+KO+GE)/2`)],
      [`Astralenergie`, t.aspMax, t.magiebegabt ? weg(`asp`, e.sf?.[`Gefäß der Sterne`] ? `(MU+IN+CH+CH)/2` : `(MU+IN+CH)/2`) : `nicht magiebegabt`],
      [`Karmaenergie`, t.kapMax, t.geweiht ? weg(`kap`, `Startwert der Weihe`) : `nicht geweiht`],
      [`Magieresistenz`, t.mr, weg(`mr`, `(MU+KL+KO)/5`)],
      [`INI-Basis`, t.iniBasis, weg(`ini`, `(MU+MU+IN+GE)/5`)],
      [`AT-Basis`, t.atBasis, weg(`at`, `(MU+GE+KK)/5`)],
      [`PA-Basis`, t.paBasis, weg(`pa`, `(IN+GE+KK)/5`)],
      [`FK-Basis`, t.fkBasis, weg(`fk`, `(IN+FF+KK)/5`)],
      [`Wundschwelle`, String(t.ws).replace(`.`, `,`), weg(`ws`, `KO/2`)],
      [`Geschwindigkeit`, t.gs, weg(`gs`, `nach GE, abzüglich Behinderung und Wunden,`)],
    ],
    a = (t) => ({
      wert: e.mods[t],
      set: (e) =>
        heldAendern((n) => {
          n.mods[t] = e;
        }),
    }),
    o = (t) => ({
      wert: e.zukauf[t],
      set: (e) =>
        heldAendern((n) => {
          n.zukauf[t] = e;
        }),
    });
  return jsx(Klappkarte, {
    id: `held.basis`,
    titel: `Basiswerte`,
    info: `LeP ${t.lepMax} · AuP ${t.aupMax} · MR ${t.mr} · INI ${t.iniBasis}`,
    aktion: jsx(rl, {
      onClick: () => r(!0),
      label: `Anpassen`,
    }),
    children: [
      jsx(`table`, {
        class: `werte`,
        children: jsx(`tbody`, {
          children: i.map(([e, t, n]) =>
            jsx(
              `tr`,
              {
                onClick: () => _setFo((t) => (t === e ? null : e)),
                style: `cursor:pointer`,
                title: `Antippen für die Formel`,
                children: [
                  jsx(`td`, {
                    children: [
                      e,
                      _fo === e &&
                        jsx(`div`, {
                          class: `f`,
                          children: n,
                        }),
                    ],
                  }),
                  jsx(`td`, {
                    class: `n`,
                    children: t,
                  }),
                ],
              },
              e,
            ),
          ),
        }),
      }),
      jsx(`div`, {
        class: `small muted`,
        style: `margin-top:8px`,
        children: `Rasse, Kultur, Profession und Vor-/Nachteile werden automatisch eingerechnet. Wert antippen zeigt die Formel.`,
      }),
      jsx(Sheet, {
        open: n,
        onClose: () => r(!1),
        children: [
          jsx(`h3`, {
            children: [`Basiswerte anpassen`, jsx(InfoI, { text: `Zugekaufte Punkte und sonstige Modifikatoren` })],
          }),
          jsx(`h2`, {
            class: `sec`,
            children: `Zugekauft`,
          }),
          jsx(Qc, {
            label: `LeP`,
            ...o(`lep`),
            min: 0,
          }),
          jsx(Qc, {
            label: `AuP`,
            ...o(`aup`),
            min: 0,
          }),
          jsx(Qc, {
            label: `AsP`,
            ...o(`asp`),
            min: 0,
          }),
          jsx(Qc, {
            label: `KaP`,
            ...o(`kap`),
            min: 0,
          }),
          jsx(Qc, {
            label: `MR`,
            ...o(`mr`),
            min: 0,
          }),
          jsx(`h2`, {
            class: `sec`,
            children: `Sonstige Modifikatoren`,
          }),
          jsx(Qc, {
            label: `LeP`,
            ...a(`lep`),
          }),
          jsx(Qc, {
            label: `AuP`,
            ...a(`aup`),
          }),
          jsx(Qc, {
            label: `AsP`,
            ...a(`asp`),
          }),
          jsx(Qc, {
            label: `KaP`,
            hinweis: `z. B. Startwert der Weihe`,
            ...a(`kap`),
          }),
          jsx(Qc, {
            label: `MR`,
            ...a(`mr`),
          }),
          jsx(Qc, {
            label: `INI-Basis`,
            ...a(`ini`),
          }),
          jsx(Qc, {
            label: `AT-Basis`,
            ...a(`at`),
          }),
          jsx(Qc, {
            label: `PA-Basis`,
            ...a(`pa`),
          }),
          jsx(Qc, {
            label: `FK-Basis`,
            ...a(`fk`),
          }),
          jsx(Qc, {
            label: `Wundschwelle`,
            ...a(`ws`),
          }),
          jsx(Qc, {
            label: `Geschwindigkeit`,
            ...a(`gs`),
          }),
          jsx(`button`, {
            class: `btn block`,
            style: `margin-top:16px`,
            onClick: sheetSchliessen,
            children: `Fertig`,
          }),
        ],
      }),
    ],
  });
}

function tl() {
  let e = aktHeld.value,
    [t, n] = useState(!1);
  return jsx(`div`, {
    class: `card`,
    style: `display:flex;align-items:center;gap:14px`,
    children: [
      jsx(Avatar, {
        bild: e.bild || heldPortrait(e, heldWerte.value),
        name: e.name,
        groesse: 72,
        onClick: () => n(!0),
        label: e.bild ? void 0 : `Eigenes Profilbild festlegen`,
      }),
      jsx(`div`, {
        class: `grow`,
        children: [
          jsx(`div`, {
            style: `font-size:var(--fs-titel);font-weight:600`,
            children: e.name || `Unbenannt`,
          }),
          jsx(`div`, {
            class: `small muted`,
            children:
              [e.rasse, kulturName(e), professionName(e)].filter(Boolean).join(` · `) ||
              `Herkunft noch offen`,
          }),
          jsx(`button`, {
            class: `btn txt`,
            style: `padding:6px 0`,
            onClick: () => n(!0),
            children: e.bild ? `Bild ändern` : `Profilbild festlegen`,
          }),
        ],
      }),
      jsx(Yc, {
        open: t,
        onClose: () => n(!1),
      }),
    ],
  });
}

function nl({ k: e, v: t }) {
  let n = t == null || t === ``;
  return jsx(`div`, {
    class: `angabe`,
    children: [
      jsx(`span`, {
        class: `small muted`,
        children: e,
      }),
      jsx(`span`, {
        class: n ? `muted` : ``,
        children: n ? `–` : t,
      }),
    ],
  });
}

function il() {
  let [_rt, _setRtS] = useState(
      () => localStorage.getItem(`dsa41.heldreiter`) || `ueb`,
    ),
    _setRt = (e) => {
      (_setRtS(e),
        localStorage.setItem(`dsa41.heldreiter`, e),
        window.scrollTo(0, 0),
        // am PC rollt die Spalte, nicht das Fenster
        kopfRef.current?.closest(`.m-spalte`)?.scrollTo(0, 0));
    },
    kopfRef = useRef(null),
    e = aktHeld.value,
    t = heldWerte.value,
    [n, r] = useState(``),
    i = () => r(``);
  // der gewählte Reiter bleibt in der wischbaren Leiste sichtbar
  useEffect(() => {
    let l = kopfRef.current?.querySelector(`.char-reiter`), b = l?.querySelector(`button.on`);
    b && (l.scrollLeft = b.offsetLeft - l.offsetLeft - 24);
  }, [_rt]);
  // 1.154: von Hand geänderte AP stehen einmal im Protokoll und lassen sich zurücknehmen
  useEffect(() => {
    if (n !== `ap` || !aktHeld.value) return;
    let id = aktHeld.value.id,
      alt = { ...aktHeld.value.ap };
    return () => {
      let neu = aktHeld.value?.id === id ? { ...aktHeld.value.ap } : null;
      if (!neu || (neu.gesamt === alt.gesamt && neu.ausgegeben === alt.ausgegeben)) return;
      heldAendern((h) => { h.ap = { ...alt }; });
      heldAendern((h) => { h.ap = neu; }, { art: `AP`, text: [neu.gesamt !== alt.gesamt && `AP gesamt ${alt.gesamt} → ${neu.gesamt}`, neu.ausgegeben !== alt.ausgegeben && `AP ausgegeben ${alt.ausgegeben} → ${neu.ausgegeben}`].filter(Boolean).join(`, `) });
    };
  }, [n]);
  return jsx(Fragment, {
    children: [
      jsx(`div`, { ref: kopfRef, class: `char-kopf`, children: [
        // 1.169: freie und gesamte AP stehen nur hier und bleiben beim Scrollen sichtbar
        jsx(`button`, { type: `button`, class: `char-ap`, "aria-label": `${t.apFrei} Abenteuerpunkte frei von ${e.ap.gesamt}`, onClick: () => _setRt(`ap`), children: [jsx(`b`, { children: zahlKurz(t.apFrei) }), jsx(`span`, { children: [`von `, zahlKurz(e.ap.gesamt), ` AP`] })] }),
        jsx(`div`, {
        class: `char-reiter`,
        children: jsx(G, {
          value: _rt,
          options: [
            [`ueb`, `Übersicht`],
            [`eig`, `Werte`],
            [`vn`, `Vor- & Nachteile`],
            [`sf`, `Sonderfertigkeiten`],
            [`ap`, `Abenteuerpunkte`],
          ],
          onChange: _setRt,
        }),
      })] }),
      _rt === `ueb` &&
        jsx(Fragment, {
          children: [
            jsx(tl, {}),
            jsx(Klappkarte, {
              id: `held.pers`,
              titel: `Persönliches`,
              start: !e.ers.fertig,
              info:
                [e.geschlecht, e.alter && `${e.alter} J.`, e.titel]
                  .filter(Boolean)
                  .join(` · `) || `Name, Aussehen, Stand`,
              aktion: jsx(rl, {
                onClick: () => r(`pers`),
              }),
              children: jsx(`div`, {
                class: `angaben`,
                children: [
                  jsx(nl, {
                    k: `Name`,
                    v: e.name,
                  }),
                  jsx(nl, {
                    k: `Spieler`,
                    v: e.spieler,
                  }),
                  jsx(nl, {
                    k: `Geschlecht`,
                    v: e.geschlecht,
                  }),
                  jsx(nl, {
                    k: `Alter`,
                    v: e.alter && `${e.alter} Jahre`,
                  }),
                  jsx(nl, {
                    k: `Größe`,
                    v: e.groesse && `${e.groesse} Schritt`,
                  }),
                  jsx(nl, {
                    k: `Gewicht`,
                    v: e.gewicht && `${e.gewicht} Stein`,
                  }),
                  jsx(nl, {
                    k: `Haarfarbe`,
                    v: e.haar,
                  }),
                  jsx(nl, {
                    k: `Augenfarbe`,
                    v: e.augen,
                  }),
                  jsx(nl, {
                    k: `Stand`,
                    v: e.stand,
                  }),
                  jsx(nl, {
                    k: `Titel`,
                    v: e.titel,
                  }),
                ],
              }),
            }),
            jsx(Klappkarte, {
              id: `held.herkunft`,
              titel: `Herkunft`,
              start: !e.ers.fertig,
              info:
                [e.rasse, kulturName(e), professionName(e)].filter(Boolean).join(` · `) ||
                `offen`,
              aktion: jsx(rl, {
                onClick: () => r(`herk`),
              }),
              children: jsx(`div`, {
                class: `angaben`,
                children: [
                  jsx(nl, {
                    k: `Rasse`,
                    v: e.rasse,
                  }),
                  jsx(nl, {
                    k: `Kultur`,
                    v: e.kultur,
                  }),
                  jsx(nl, {
                    k: `Profession`,
                    v: e.profession,
                  }),
                  jsx(nl, {
                    k: `Magiebegabt`,
                    v: t.magiebegabt ? `ja` : `nein`,
                  }),
                  jsx(nl, {
                    k: `Geweiht`,
                    v: t.geweiht ? `ja` : `nein`,
                  }),
                ],
              }),
            }),
            jsx(SpaetKnopf, {}),
            jsx(`button`, { class: `btn ton gefahr held-loeschen-knopf`, onClick: () => (heldLoeschenId.value = aktHeld.value?.id), children: `Diesen Helden löschen` }),
          ],
        }),
      _rt === `eig` && jsx(Fragment, { children: [jsx($c, {}), jsx(el, {})] }),
      _rt === `vn` && jsx(Vp, {}),
      _rt === `sf` && jsx(Hp, {}),
      _rt === `ap` &&
        jsx(Fragment, {
          children: [
            jsx(gc, {}),
            jsx(Klappkarte, {
              id: `held.ap`,
              titel: `Abenteuerpunkte`,
              info: `${zahlKurz(t.apFrei)} frei von ${zahlKurz(e.ap.gesamt)}`,
              aktion: jsx(rl, {
                onClick: () => r(`ap`),
              }),
              children: jsx(Fragment, { children: [jsx(`div`, {
                class: `angaben`,
                children: [
                  jsx(nl, {
                    k: `AP gesamt`,
                    v: zahlKurz(e.ap.gesamt),
                  }),
                  jsx(nl, {
                    k: `ausgegeben`,
                    v: zahlKurz(e.ap.ausgegeben),
                  }),
                  jsx(nl, {
                    k: `frei`,
                    v: zahlKurz(t.apFrei),
                  }),
                ],
              }),
              jsx(`button`, { class: `btn`, style: `margin-top:12px`, onClick: () => r(`bel`), children: `AP und Erfahrungen eintragen` }),
              ] }),
            }),
            jsx(Klappkarte, {
              id: `held.zustand`,
              titel: `Belastung`,
              start: !1,
              info: `BE ${t.beEff}${regelAn(e, `Erschoepfung`) ? ` · Erschöpfung ${e.erschoepfung}` : ``}${e.aufrecht ? ` · ${e.aufrecht} Zauber aufrecht` : ``}`,
              aktion: jsx(rl, {
                onClick: () => r(`last`),
              }),
              children: jsx(`div`, {
                class: `angaben`,
                children: [
                  jsx(nl, {
                    k: `BE effektiv`,
                    v: t.beEff,
                  }),
                  jsx(nl, {
                    k: `davon Rüstung`,
                    v: t.beRuest,
                  }),
                  jsx(nl, {
                    k: `Zusätzliche BE`,
                    v: e.be,
                  }),
                  regelAn(e, `Erschoepfung`) &&
                    jsx(nl, {
                      k: `Erschöpfung`,
                      v: e.erschoepfung,
                    }),
                  regelAn(e, `Erschoepfung`) &&
                    jsx(nl, {
                      k: `Überanstrengung`,
                      v: t.ueberanstrengung || 0,
                    }),
                  jsx(nl, {
                    k: `Zauber aufrecht`,
                    v: e.aufrecht,
                  }),
                ],
              }),
            }),
          ],
        }),
      jsx(Sheet, {
        open: n === `pers`,
        onClose: i,
        children: [
          jsx(`h3`, {
            children: `Persönliches bearbeiten`,
          }),
          jsx(Zc, {
            label: `Name`,
            k: `name`,
          }),
          jsx(Zc, {
            label: `Spieler`,
            k: `spieler`,
          }),
          jsx(`label`, {
            class: `fl`,
            children: `Geschlecht`,
          }),
          jsx(G, {
            value: e.geschlecht || ``,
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
          jsx(`div`, {
            class: `row`,
            children: [
              jsx(`div`, {
                class: `grow`,
                children: jsx(Zc, {
                  label: `Alter (Jahre)`,
                  k: `alter`,
                }),
              }),
              jsx(`div`, {
                class: `grow`,
                children: jsx(Zc, {
                  label: `Größe (Schritt)`,
                  k: `groesse`,
                }),
              }),
              jsx(`div`, {
                class: `grow`,
                children: jsx(Zc, {
                  label: `Gewicht (Stein)`,
                  k: `gewicht`,
                }),
              }),
            ],
          }),
          jsx(`div`, {
            class: `row`,
            children: [
              jsx(`div`, {
                class: `grow`,
                children: jsx(Zc, {
                  label: `Haarfarbe`,
                  k: `haar`,
                }),
              }),
              jsx(`div`, {
                class: `grow`,
                children: jsx(Zc, {
                  label: `Augenfarbe`,
                  k: `augen`,
                }),
              }),
            ],
          }),
          jsx(`div`, {
            class: `row`,
            children: [
              jsx(`div`, {
                class: `grow`,
                children: jsx(Zc, {
                  label: `Stand`,
                  k: `stand`,
                }),
              }),
              jsx(`div`, {
                class: `grow`,
                children: jsx(Zc, {
                  label: `Titel`,
                  k: `titel`,
                }),
              }),
            ],
          }),
          jsx(`button`, {
            class: `btn block`,
            style: `margin-top:16px`,
            onClick: sheetSchliessen,
            children: `Fertig`,
          }),
        ],
      }),
      jsx(Sheet, {
        open: n === `herk`,
        onClose: i,
        children: [
          jsx(`h3`, {
            children: `Herkunft bearbeiten`,
          }),
          !e.ers.fertig &&
            jsx(`div`, {
              class: `small muted`,
              children: `Tipp: Während der Erschaffung führt dich der Assistent durch Rasse, Kultur und Profession.`,
            }),
          jsx(Lr, {
            label: `Rasse`,
            value: e.rasse,
            optionen: en.map((e) => ({
              name: e.name,
              info: `${e.gp} GP`,
            })),
            onChange: (e) =>
              heldAendern((t) => {
                t.rasse = e;
              }),
          }),
          jsx(Lr, {
            label: `Kultur`,
            value: e.kultur,
            farbInfo: e.rasse ? `Grün: übliche Kultur für ${e.rasse}, ohne Farbe: möglich, rot: nicht vorgesehen (Wege der Helden S. 25–38).` : ``,
            optionen: ((r) => tn.map((e) => ({
              name: e.name,
              info: `${e.gp} GP`,
              farbe: kulturFarbe(r, e.name),
            })))(e.rasse),
            onChange: (e) =>
              heldAendern((t) => {
                t.kultur = e;
              }),
          }),
          jsx(Lr, {
            label: `Profession`,
            value: e.profession,
            optionen: nn.map((e) => ({
              gruppe: e.gruppe,
              name: e.name,
              info: [`${e.gp} GP`, e.typ, e.voraussetzung]
                .filter(Boolean)
                .join(` · `),
            })),
            onChange: (e) =>
              heldAendern((t) => {
                t.profession = e;
              }),
          }),
          e.profession && jsx(Prof2Wahl, {}),
          jsx(`div`, {
            class: `row`,
            style: `margin-top:14px`,
            children: [
              jsx(`div`, {
                class: `grow`,
                children: [
                  `Magiebegabt`,
                  t.magiebegabt && !e.magiebegabt
                    ? jsx(`div`, {
                        class: `small muted`,
                        children: `aus Profession bzw. Vorteil`,
                      })
                    : null,
                ],
              }),
              jsx(SchalterFeld, {
                checked: t.magiebegabt,
                onChange: (e) =>
                  heldAendern((t) => {
                    t.magiebegabt = e;
                  }),
              }),
            ],
          }),
          jsx(`div`, {
            class: `row`,
            style: `margin-top:10px`,
            children: [
              jsx(`div`, {
                class: `grow`,
                children: [
                  `Geweiht`,
                  t.geweiht && !e.geweiht
                    ? jsx(`div`, {
                        class: `small muted`,
                        children: `aus Profession bzw. Vorteil`,
                      })
                    : null,
                ],
              }),
              jsx(SchalterFeld, {
                checked: t.geweiht,
                onChange: (e) =>
                  heldAendern((t) => {
                    t.geweiht = e;
                  }),
              }),
            ],
          }),
          jsx(`button`, {
            class: `btn block`,
            style: `margin-top:16px`,
            onClick: sheetSchliessen,
            children: `Fertig`,
          }),
        ],
      }),
      jsx(Lf, { selbst: !0, open: n === `bel`, onClose: i }),
      jsx(Sheet, {
        open: n === `ap`,
        onClose: i,
        children: [
          jsx(`h3`, {
            children: `Abenteuerpunkte`,
          }),
          jsx(Qc, {
                label: `AP gesamt`,
                wert: e.ap.gesamt,
                set: (e) =>
                  heldAendern((t) => {
                    t.ap.gesamt = e;
                  }),
                min: 0,
                max: 9999999,
              }),
          jsx(Qc, {
            label: `AP ausgegeben`,
            wert: e.ap.ausgegeben,
            set: (e) =>
              heldAendern((t) => {
                t.ap.ausgegeben = e;
              }),
            min: 0,
            max: 9999999,
          }),
          jsx(`div`, {
            class: `row`,
            style: `margin-top:10px`,
            children: [
              jsx(`span`, {
                class: `grow`,
                children: `AP frei`,
              }),
              jsx(`span`, {
                class: `wert`,
                style: {
                  color: t.apFrei < 0 ? `var(--bad)` : void 0,
                },
                children: t.apFrei,
              }),
            ],
          }),
          jsx(`button`, {
            class: `btn block`,
            style: `margin-top:16px`,
            onClick: sheetSchliessen,
            children: `Fertig`,
          }),
        ],
      }),
      jsx(Sheet, {
        open: n === `last`,
        onClose: i,
        children: [
          jsx(`h3`, {
            children: `Belastung`,
          }),
          jsx(Qc, {
            label: `Zusätzliche BE (Last u. a.)`,
            hinweis: `Rüstung ${t.beRuest} (Seite Kampf) · effektiv ${t.beEff}`,
            wert: e.be,
            set: (e) =>
              heldAendern((t) => {
                t.be = e;
              }),
            min: 0,
          }),
          regelAn(e, `Erschoepfung`) &&
            jsx(Qc, {
              label: `Erschöpfung`,
              hinweis: t.ueberanstrengung
                ? `Überanstrengung ${t.ueberanstrengung}`
                : `bis zur Höhe der KO folgenlos`,
              wert: e.erschoepfung,
              set: (e) =>
                heldAendern((t) => {
                  t.erschoepfung = e;
                }),
              min: 0,
            }),
          jsx(Qc, {
            label: `Aufrechterhaltene Zauber`,
            wert: e.aufrecht,
            set: (e) =>
              heldAendern((t) => {
                t.aufrecht = e;
              }),
            min: 0,
          }),
          jsx(`button`, {
            class: `btn block`,
            style: `margin-top:16px`,
            onClick: sheetSchliessen,
            children: `Fertig`,
          }),
        ],
      }),
    ],
  });
}

function ausgeblendeteBereiche(e, t) {
  if (!ol(e) || !e.ers?.fertig) return [];
  let n = [`ers`, `prot`],
    r = t.aspMax <= 0 && Object.keys(e.zauber).length === 0,
    i = t.kapMax <= 0 && Object.keys(e.liturgien).length === 0;
  return (
    r && n.push(`zauber`),
    i && n.push(`liturgien`),
    r && i && n.push(`magie`),
    n
  );
}

function cl({ t: e, s: t, children: n }) {
  return jsx(`div`, {
    class: `row`,
    style: `margin-top:12px`,
    children: [
      jsx(`div`, {
        class: `grow`,
        children: [
          jsx(`div`, {
            children: e,
          }),
          t &&
            jsx(`div`, {
              class: `small muted`,
              children: t,
            }),
        ],
      }),
      n,
    ],
  });
}

function $({ l: e, v: t, set: n, min: r = -99, max: i = 999 }) {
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
        max: i,
      }),
    ],
  });
}

function ll({ l: e, v: t, set: n, list }) {
  return jsx(Fragment, {
    children: [
      jsx(`label`, {
        class: `fl`,
        children: e,
      }),
      jsx(`input`, {
        class: `f`,
        value: t,
        list,
        onInput: (e) => n(e.target.value),
      }),
    ],
  });
}

function dl() {
  let e = aktHeld.value.magie.ort;
  return jsx(`div`, {
    class: `card`,
    children: [
      jsx(`h2`, {
        children: `Ort der Zauberei`,
      }),
      jsx(G, {
        value: e.typ,
        options: [
          [`normal`, `normal`],
          [`auf einer Kraftlinie`, `Kraftlinie`],
          [`in einem Nodix`, `Nodix`],
        ],
        onChange: (e) =>
          heldAendern((t) => {
            t.magie.ort.typ = e;
          }),
      }),
      e.typ !== `normal` &&
        jsx(Fragment, {
          children: [
            jsx($, {
              l:
                e.typ === `in einem Nodix`
                  ? `Knotenstärke (KS)`
                  : `Linienstärke (LS)`,
              v: e.staerke,
              set: (e) =>
                heldAendern((t) => {
                  t.magie.ort.staerke = e;
                }),
              min: 0,
              max: 30,
            }),
            jsx(`div`, {
              class: `small muted`,
              style: `margin-top:8px`,
              children: `Beim Abziehen der AsP rechnet die App Kraftlinienmagie und Nodix-Würfel ein und würfelt die Kritische Essenz aus (WdZ S. 367f.).`,
            }),
          ],
        }),
    ],
  });
}

// 1.112: Stabzauber aktivieren (WdZ S. 108–111): Kosten, Aktivierungsprobe, Waffe, Hammer, Schuppenhaut, Zauberspeicher
function stabWaffe(h, art, rkp = 0, tpPaare = 0) {
  let stab = (h.kampf?.nk ?? []).find((w) => /magierstab|zauberstab/i.test(w.name ?? ``) && !w.stab),
    basis = { name: `Magierstab`, talent: `Stäbe`, tp: `1W6+1`, tpkk: `11/5`, ini: 0, wmAt: -1, wmPa: -1, dk: `NS` },
    b = stab ? { ...basis, ...stab } : basis,
    w = { id: Fn(), spez: !1, fuehrung: `normal`, pers: { at: !1, pa: !1, ini: !1 }, talent2: ``, bf: null, gewicht: 0 };
  if (art === `flamme`)
    return { ...w, name: `${b.name} (Ewige Flamme)`, talent: `Zweihand-Hiebwaffen`, tp: b.tp, tpkk: b.tpkk, ini: b.ini, wmAt: b.wmAt, wmPa: b.wmPa - 2, dk: b.dk, tpExtra: `1W3`, tpExtraName: `Ewige Flamme (Feuer)`, notiz: `Nur als Zweihand-Hiebwaffe, WM 0/−2 zusätzlich; +1W3 TP separat (WdZ S. 109)`, stab: `Ewige Flamme` };
  if (art === `halb`)
    return { ...w, name: `Magierstab (Halbes Maß)`, talent: `Hiebwaffen`, tp: `1W6`, tpkk: `11/4`, ini: 0, wmAt: -1, wmPa: -1, dk: `N`, notiz: `Kampfwerte wie kurzer Stab (WdZ S. 109)`, stab: `Halbes Maß` };
  let paare = Math.floor(rkp / 2), tp = Math.min(paare, tpPaare), pa = Math.min(5, paare - tp);
  return { ...w, name: `Flammenschwert${tp ? ` TP +${tp}` : ``}${pa ? `, Gegner-PA −${pa}` : ``}`, talent: `Schwerter`, tp: `1W6+${4 + tp}`, tpkk: ``, ini: 0, wmAt: 0, wmPa: 0, dk: `N`,
    notiz: `Elementarer Feuerschaden; Parade des Gegners −${pa}. +1 AsP je Attacke. Patzer: zurück zum Stab (WdZ S. 109f.)`, stab: `Flammenschwert` };
}
function StabzauberKarte({ r: rit, mod = 0 }) {
  let h = aktHeld.value,
    w = heldWerte.value,
    sz = stabzauberVon(rit.name),
    [erg, setErg] = useState(null),
    [msg, setMsg] = useState(``),
    [tpPaare, setTpPaare] = useState(0),
    [hammer, setHammer] = useState(null),
    [form, setForm] = useState(`Speikobra`),
    [neu, setNeu] = useState({ zauber: ``, zfp: 0 }),
    [ausl, setAusl] = useState(null);
  if (!sz) return null;
  let akt = sz.akt,
    aktiveWaffe = (h.kampf?.nk ?? []).find((x) => x.stab),
    kosten = (n, text) => n > 0 && heldAendern((t) => J(t, `asp`, -n, !0), { art: `AsP`, text: `${text}: −${n} AsP` }),
    proben = (zus = 0) => Fa(h, w, { ...rit, name: `${sz.name} (Aktivierung)`, probe: akt.probe }, mod + zus),
    waffeSetzen = (wf) => heldAendern((t) => { t.kampf.nk = t.kampf.nk.filter((x) => !x.stab); wf && (t.kampf.nk.push(wf), (t.kampf.waffe = wf.id)); }, { art: `Kampf`, text: wf ? `${wf.name} als Waffe eingetragen` : `Stabzauber-Waffe entfernt` }),
    speicher = rit.speicher ?? [],
    speicherSetzen = (l) => heldAendern((t) => { let r = t.magie.rituale.find((x) => x.id === rit.id); r && (r.speicher = l); }),
    rkp = erg?.ok ? Math.max(0, erg.punkte ?? 0) : 0,
    zeile = (t) => jsx(`div`, { class: `small`, style: `margin-top:4px`, children: t });
  let aktivieren = () => {
    setMsg(``); setHammer(null);
    if (!akt.probe) { kosten(akt.asp, sz.name); setErg({ ok: !0, punkte: 0, ohne: !0 }); return; }
    try {
      let t = proben();
      setErg(t); ul(t, `Ritual`);
      kosten(t.ok ? akt.asp : Math.ceil(akt.asp / 2), sz.name);
    } catch (x) { setMsg(x.message); }
  };
  let ausloesen = (i) => {
    setMsg(``);
    let sp = speicher[i], zd = ZAUBER_DATEN.find((z) => z.name === sp.zauber), k = komplexitaetZuschlag(zd?.spalte), weitere = speicher.length - 1;
    try {
      let t = proben(k + weitere);
      t.schritte = [...t.schritte, { text: `Komplexität ${zd?.spalte ?? `?`} des gespeicherten Zaubers`, wert: mitVorzeichen(k) }, ...(weitere ? [{ text: `weitere gespeicherte Zauber`, wert: mitVorzeichen(weitere) }] : [])];
      ul(t, `Ritual`);
      setAusl({ t, sp });
      speicherSetzen(speicher.filter((_, j) => j !== i));
    } catch (x) { setMsg(x.message); }
  };
  return jsx(`div`, { class: `card`, style: `background:var(--surface2);box-shadow:none;margin-top:12px`, children: [
    jsx(`div`, { class: `t`, children: [`Stabzauber ${sz.name}`, jsx(`span`, { class: `small muted`, children: ` · WdZ S. ${sz.seite}` })] }),
    zeile(sz.kurz),
    akt && zeile(jsx(`span`, { class: `muted`, children: [`Aktivierung: `, akt.probe ? `${akt.probe.join(`/`)}` : `ohne Probe`, akt.asp ? ` · ${akt.asp} AsP` : ``, akt.extra ? ` ${akt.extra}` : ``, akt.dauer ? ` · ${akt.dauer}` : ``, ` · Wirkung ${akt.wd}`] })),
    !akt && zeile(jsx(`span`, { class: `muted`, children: `Wirkt dauerhaft, keine Aktivierung nötig.` })),
    msg && jsx(`div`, { class: `hinweis`, children: msg }),
    akt && sz.wirkung !== `speicher` && jsx(`button`, { class: `btn`, style: `margin-top:8px`, onClick: aktivieren, children: akt.probe ? `Aktivieren (würfeln)` : `Aktivieren (−${akt.asp} AsP)` }),
    erg && !erg.ohne && jsx(WurfErgebnis, { e: erg, kompakt: !0 }),
    erg && !erg.ohne && !erg.ok && zeile(`Misslungen – halbe Aktivierungskosten abgezogen.`),
    erg?.ohne && zeile(`Aktiviert, ${akt.asp} AsP abgezogen.`),
    // Waffenformen: Ewige Flamme, Halbes Maß, Flammenschwert
    erg?.ok && sz.waffe === `schwert` && jsx(Fragment, { children: [
      zeile(`${rkp} RkP*: ${Math.floor(rkp / 2) === 1 ? `1 Paar` : `${Math.floor(rkp / 2)} Paare`} verteilen – TP +1 je Paar, sonst Gegner-PA −1 je Paar (max. 5).`),
      jsx(`div`, { class: `row`, style: `margin-top:6px;align-items:center`, children: [jsx(`span`, { class: `small grow`, children: `Paare für TP` }), jsx(Zaehler, { value: Math.min(tpPaare, Math.floor(rkp / 2)), onChange: setTpPaare, min: 0, max: Math.floor(rkp / 2) })] }),
    ] }),
    erg?.ok && sz.waffe && jsx(`button`, { class: `btn ton`, style: `margin-top:8px`, onClick: () => waffeSetzen(stabWaffe(h, sz.waffe, rkp, tpPaare)), children: `Als Waffe eintragen` }),
    aktiveWaffe && sz.waffe && jsx(`button`, { class: `btn ton`, style: `margin:8px 0 0 6px`, onClick: () => waffeSetzen(null), children: `${aktiveWaffe.name} wieder zum Stab` }),
    // Hammer des Magus
    erg?.ok && sz.wirkung === `hammer` && jsx(Fragment, { children: [
      jsx(`button`, { class: `btn ton`, style: `margin-top:8px`, onClick: () => { let x = _i(`3W6`); setHammer({ w: x.txt, sp: x.summe + rkp }); }, children: `Strukturschaden würfeln (3W6 + ${rkp})` }),
      hammer && zeile(jsx(`b`, { children: `${hammer.sp} Strukturpunkte (Würfel ${hammer.w} + ${rkp} RkP*), Härte zählt nicht.` })),
      zeile(jsx(`span`, { class: `muted`, children: `Kleidung oder Rüstung einer Person getroffen: KK-Probe +${rkp}, misslingt sie, fliegt sie ${Math.floor(rkp / 4)} Schritt weit und erleidet ${rkp} SP.` })),
    ] }),
    // Schuppenhaut
    erg?.ok && sz.wirkung === `schuppen` && jsx(Fragment, { children: [
      jsx(`div`, { class: `chips`, style: `margin-top:8px`, children: [`Speikobra`, `Chamäleon`].map((f) => jsx(`button`, { class: `chip` + (form === f ? ` on` : ``), onClick: () => setForm(f), children: f }, f)) }),
      jsx(KatalogWirkung, { wk: { name: `Schuppenhaut (${form})`, p: rkp }, zfw: 0 }, form),
    ] }),
    // Zauberspeicher
    sz.wirkung === `speicher` && jsx(Fragment, { children: [
      zeile(speicher.length ? `Gespeichert:` : `Kein Zauber gespeichert.`),
      speicher.map((sp, i) => jsx(`div`, { class: `row`, style: `margin-top:6px;align-items:center`, children: [
        jsx(`span`, { class: `grow small`, children: `${sp.zauber} (ZfP* ${sp.zfp})` }),
        jsx(`button`, { class: `btn ton`, onClick: () => ausloesen(i), children: `Auslösen` }),
        jsx(`button`, { class: `btn ton`, 'aria-label': `Aus dem Speicher nehmen`, onClick: () => speicherSetzen(speicher.filter((_, j) => j !== i)), children: `×` }),
      ] }, i)),
      ausl && jsx(Fragment, { children: [
        jsx(WurfErgebnis, { e: ausl.t, kompakt: !0 }),
        ausl.t.ok ? zeile(`${ausl.sp.zauber} wirkt ohne weitere Kosten (ZfP* ${ausl.sp.zfp}).`) : zeile(ausl.t.zwanziger >= 2 ? `Patzer: der Zauber verpufft, weitere gespeicherte Zauber können mit ausgelöst werden.` : `Misslungen: der gespeicherte Zauber verpufft wirkungslos.`),
        ausl.t.ok && jsx(KatalogWirkung, { wk: { name: ausl.sp.zauber, p: ausl.sp.zfp }, zfw: h.zauber?.[ausl.sp.zauber]?.zfw ?? 0 }),
      ] }),
      jsx(`label`, { class: `fl`, children: `Zauber einlegen (Probe auf den Zauber +2, Kosten wie gewohnt)` }),
      jsx(`input`, { class: `f`, list: `artefakt-sprueche`, placeholder: `Zaubername`, value: neu.zauber, onInput: (x) => setNeu({ ...neu, zauber: x.target.value }) }),
      jsx(`datalist`, { id: `artefakt-sprueche`, children: ZAUBER_DATEN.map((z) => jsx(`option`, { value: z.name }, z.name)) }),
      jsx(`div`, { class: `row`, style: `margin-top:6px;align-items:center`, children: [jsx(`span`, { class: `small grow`, children: `ZfP* beim Einlegen` }), jsx(Zaehler, { value: neu.zfp, onChange: (v) => setNeu({ ...neu, zfp: v }), min: 0 })] }),
      jsx(`button`, { class: `btn ton`, style: `margin-top:6px`, disabled: !ZAUBER_DATEN.some((z) => z.name === neu.zauber), onClick: () => { speicherSetzen([...speicher, { zauber: neu.zauber, zfp: neu.zfp }]); setNeu({ zauber: ``, zfp: 0 }); }, children: `Im Stab speichern` }),
    ] }),
  ] });
}

// 1.120: Werte eines Rituals aus dem Katalog (Wege der Zauberei) übernehmen
function RitualUebernehmen({ r }) {
  let k = ritualVon(r.name);
  if (!k) return null;
  return jsx(`button`, {
    class: `btn ton`,
    style: `margin-top:8px`,
    onClick: () =>
      heldAendern((h) => {
        let t = h.magie.rituale.find((x) => x.id === r.id), rk = ritualKenntnis(h.magie.rk, k);
        if (!t) return;
        Object.assign(t, ritualWerte(k));
        rk && (t.rk = rk);
      }, { art: `Ritual`, text: `${k.n}: Werte aus WdZ S. ${k.s}` }),
    children: `Werte aus dem Buch: ${k.p.join(`/`)}${k.m ? ` (${mitVorzeichen(k.m)})` : ``}, ${k.k} · WdZ S. ${k.s}`,
  });
}
/** 1.160: AP für das Erlernen buchen; erstattet wird, was gebucht wurde */
function RitualLernen({ r }) {
  let h = aktHeld.value,
    l = ritualLernAP(h, r.name),
    [wert, setWert] = useState(null),
    [druide, setDruide] = useState(!1);
  useEffect(() => { setWert(null); setDruide(!1); }, [r.name]);
  if (r.rkp || !r.name) return null;
  let ap = wert ?? (l?.ap ?? 0) * (l?.druide && druide ? 2 : 1),
    frei = Js(h, heldWerte.value),
    buche = (n) => heldAendern((x) => { let y = x.magie.rituale.find((q) => q.id === r.id); y && ((x.ap.ausgegeben += n), n > 0 ? ((y.gez = n), (y.gezFuer = r.name)) : (delete y.gez, delete y.gezFuer)); }, { art: `Ritual`, text: n > 0 ? `${r.name} erlernt: ${n} AP` : `${r.name}: ${-n} AP erstattet` });
  if (r.gez) return jsx(`div`, { class: `row`, style: `margin-top:10px;gap:8px;align-items:center`, children: [
    jsx(`span`, { class: `grow small`, children: r.gezFuer && r.gezFuer !== r.name ? `${r.gez} AP sind für „${r.gezFuer}“ gebucht. Erstatte sie und erlerne das neue Ritual.` : `Erlernt für ${r.gez} AP` }),
    jsx(`button`, { class: `btn txt`, onClick: () => buche(-r.gez), children: `AP erstatten` }),
  ] });
  return jsx(Fragment, { children: [
    l?.druide && jsx(`div`, { class: `row`, style: `margin-top:10px;gap:8px;align-items:center`, children: [jsx(`span`, { class: `grow small`, children: `Lehrer ist ein Druide (doppelte Kosten, WdZ S. 165)` }), jsx(SchalterFeld, { checked: druide, onChange: (v) => { setDruide(!!v); setWert(null); } })] }),
    jsx(Q, { l: `Lernkosten in AP`, v: ap, set: setWert, min: 0, max: 999 }),
    jsx(`div`, { class: `small muted`, children: l ? [...l.weg, l.druide && druide && `Lehrer Druide: doppelte Kosten`].filter(Boolean).join(` · `) : `Das Buch nennt für dieses Ritual keine Lernkosten. Trage sie nach Absprache selbst ein.` }),
    ap > 0 && jsx(`button`, { class: `btn ton`, style: `margin-top:8px`, onClick: () => (ap <= frei || confirm(`${r.name} kostet ${ap} AP, frei sind ${frei}. Trotzdem erlernen?`)) && buche(ap), children: `Für ${ap} AP erlernen` }),
  ] });
}
// 1.121: Wirkung eines gelungenen Rituals – Effekte auf Werte und Heilung
function RitualWirkung({ k, p = 0, w = 0 }) {
  let h = aktHeld.value,
    start = k.lep ? Math.max(0, effektFormel(k.lep, { p, w })) : 0,
    [lep, setLep] = useState(start),
    [fertig, setFertig] = useState([]),
    effekte = (k.eff ?? [k.n]).filter((n) => EFFEKT_KATALOG[n]);
  // 1.155: Rituale gegen Gegner (z. B. Hexenschuss) gehen mit Ziel an den Meister
  let ziel = [`Hexenfluch`, `Schamanenritual`].includes(k.t) || /\b(TP|SP)\b/.test(k.w ?? ``) ? jsx(ZielSenden, { name: k.n, wirkung: k.w ?? ``, p, w, k: `RkP*` }) : null;
  if (!k.lep && !effekte.length) {
    let frei = !k.passiv && !/\b(TP|SP)\b/.test(k.w ?? ``) && k.wd ? jsx(FreieWirkung, { wk: { name: k.n, p, k: `RkP*`, wd: k.wd }, text: k.w ?? `` }) : null;
    return frei ? jsx(`div`, { class: `wirkung-block`, style: `margin-top:10px`, children: [ziel, frei] }) : ziel;
  }
  let heilen = (id, name, fn) => jsx(`button`, { class: `btn ton`, style: `margin:6px 6px 0 0`, disabled: fertig.includes(id) || lep <= 0, onClick: () => { heldAendern(fn, { art: `LeP`, text: `${k.n}: ${name} +${lep} LeP` }); setFertig([...fertig, id]); }, children: fertig.includes(id) ? mz(`${name} ✓`) : `${name} +${lep} LeP` }, id);
  return jsx(`div`, { class: `wirkung-block`, style: `margin-top:10px`, children: [
    ziel,
    ...effekte.map((n) => jsx(KatalogWirkung, { wk: { name: n, p, k: `RkP*` }, zfw: w }, n)),
    k.lep && jsx(`div`, { children: [
      jsx(`div`, { class: `row`, style: `align-items:center;margin-top:6px`, children: [jsx(`span`, { class: `small grow`, children: k.lep === `0` ? `Zu heilende LeP (vorher angesagt)` : `Heilung in LeP` }), jsx(Zaehler, { value: lep, onChange: setLep, min: 0, max: 99 })] }),
      heilen(`ich`, h.name || `Held`, (t) => J(t, `lep`, lep, !0)),
      (h.begleiter ?? []).map((b) => heilen(b.id, b.name, (t) => { let z = (t.begleiter ?? []).find((x) => x.id === b.id); z && (z.lep = Math.min(z.lepMax ?? 999, (z.lep ?? 0) + lep)); })),
    ] }),
  ] });
}
// 1.122: Haut und Blut des Odûn je Tier (WdZ S. 170f.)
// die Tierkrieger-Varianten heißen in der App wie ihr Tier, z. B. Profession „Bär“
const odunTier = (h) => h.magie?.odun || (ODUN[h.profession] ? h.profession : ``);
function odunEffekt(h, k, teile, p) {
  let o = ODUN[odunTier(h)];
  if (!o) return null;
  let blut = k.n === `Blut des Odûn`,
    mods = {}, sf = [], waffen = [], texte = [],
    dazu = (m) => { for (let [n, f] of Object.entries(m ?? {})) { let v = effektFormel(f, { p, w: 0 }); v && (mods[n] = (mods[n] ?? 0) + v); } };
  if (blut) {
    let x = blutSF(o.blut, (n) => !!h.sf?.[n] && !h.sf[n].ausEffekt);
    sf = x.sf; dazu(o.blut.mods); x.voll && dazu(o.blut.voll); o.blut.text && texte.push(o.blut.text);
  } else
    for (let t of o.haut.filter((x) => teile.includes(x.n))) {
      dazu(t.mods); t.waffe && waffen.push(t.waffe); t.text && texte.push(`${t.n}: ${t.text}`);
      sf.push(...(t.sf ?? []).filter((n) => !h.sf?.[n]));
      if (t.tatze) { let m = Math.min(p, Math.max(0, (heldWerte.value?.eig?.FF ?? 0) - 2)); m && (mods.FF = -m); }
    }
  return { name: `${k.n} (${odunTier(h)})`, mods, sf, waffen, hinweis: texte.join(` `), flags: [], rest: Math.max(1, blut ? p * 5 : p), einheit: blut ? `KR` : `SR` };
}
function OdunWirkung({ k, p, teile }) {
  let h = aktHeld.value,
    [fertig, setFertig] = useState(!1),
    [x] = useState(() => odunEffekt(h, k, teile, p));
  if (!x) return jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: `Wähle dein Odûn-Tier, dann startet die Wirkung als Effekt.` });
  let text = [effektText({ mods: x.mods, sf: x.sf }), ...x.waffen.map(([n, tp]) => `${n} ${tp} TP`)].filter(Boolean).join(`, `);
  return jsx(`div`, { class: `wirkung-block`, style: `margin-top:10px`, children: jsx(`div`, { class: `katalog-wirkung`, children: [
    jsx(`div`, { class: `small`, children: [jsx(`b`, { children: `Auf Werte: ` }), text || `keine festen Werte`, ` · ${x.rest} ${x.einheit}`] }),
    x.hinweis && jsx(`div`, { class: `small muted`, style: `margin-top:4px`, children: x.hinweis }),
    jsx(`button`, { class: `btn ton`, style: `margin-top:6px`, disabled: fertig, onClick: () => { heldAendern((t) => { t.kampf.effekte = [...(t.kampf.effekte ?? []), { id: Rn(), ...x }]; }, { art: `Effekt`, text: `${x.name}: ${text}` }); setFertig(!0); }, children: fertig ? mz(`Effekt läuft ✓`) : `Effekt starten` }),
  ] }) });
}
function OdunWahl({ k, wahl, setWahl }) {
  let h = aktHeld.value, tier = odunTier(h), o = ODUN[tier], teile = wahl.teile ?? [];
  return jsx(`div`, { style: `margin-top:8px`, children: [
    jsx(`label`, { class: `fl`, children: `Odûn-Tier` }),
    jsx(`select`, { class: `f`, value: tier, 'aria-label': `Odûn-Tier`, onChange: (ev) => { let v = ev.target.value; heldAendern((t) => { t.magie.odun = v; }, { art: `Magie`, text: `Odûn: ${v || `keiner`}` }); setWahl({ ...wahl, teile: [] }); }, children: [jsx(`option`, { value: ``, children: `– wählen –` }), ...Object.keys(ODUN).map((n) => jsx(`option`, { value: n, children: n }, n))] }),
    o && k.n === `Hauch des Odûn` && jsx(`div`, { class: `small`, style: `margin-top:6px`, children: [`Meisterhandwerk: `, o.hauch, ` · je 2 AsP 1 Punkt Bonus, Raufen/Ringen für einen Kampf je 3 AsP`] }),
    o && k.n === `Hauch des Odûn` && h.vn?.Meisterhandwerk?.ziel !== o.hauch && jsx(`button`, { class: `btn ton`, style: `margin-top:6px`, onClick: () => heldAendern((t) => { t.vn.Meisterhandwerk = { ...(t.vn.Meisterhandwerk ?? { stufe: 0 }), ziel: o.hauch, ausRKP: !0 }; }, { art: `Vorteil`, text: `Meisterhandwerk: ${o.hauch}` }), children: `Als Vorteil Meisterhandwerk eintragen` }),
    o && k.n === `Haut des Odûn` && jsx(`div`, { class: `chips`, style: `margin-top:8px`, children: o.haut.map((x) => jsx(`button`, { class: `chip` + (teile.includes(x.n) ? ` on` : ``), 'aria-pressed': teile.includes(x.n), onClick: () => setWahl({ ...wahl, teile: teile.includes(x.n) ? teile.filter((n) => n !== x.n) : [...teile, x.n] }), children: x.n }, x.n)) }),
    o && k.n === `Haut des Odûn` && jsx(`div`, { class: `small muted`, style: `margin-top:4px`, children: `Körperteile vor dem Wurf wählen, je Verwandlung 4 AsP.` }),
  ] });
}
const FLUCH_ART = [[1, `Kalte Wut (vom Vertrauten überbracht)`], [2, `Lodernder Zorn: doppelte Kosten`], [3, `permanent oder auf einen Gegenstand: dreifache Kosten`], [6, `permanent im Zorn: sechsfache Kosten`]];
export { odunEffekt };
function RitualKarte({ r, mod, wahl, setWahl }) {
  let h = aktHeld.value,
    w = heldWerte.value,
    k = ritualVon(r.name),
    [erg, setErg] = useState(null),
    [kosten, setKosten] = useState(0),
    [ab, setAb] = useState(!1),
    [msg, setMsg] = useState(``),
    zeile = (t) => jsx(`div`, { class: `small`, style: `margin-top:4px`, children: t });
  if (!k) return null;
  let aktivieren = () => {
    setMsg(``);
    try {
      let t = Fa(h, w, { ...r, name: `${k.n} (Aktivierung)`, probe: k.akt.p, katalog: !1 }, mod), a = ritualKosten(k.akt.k).asp;
      setErg(t); ul(t, `Ritual`); setAb(!1);
      // Kugelzauber kosten auch bei Misslingen voll (WdZ S. 112)
      setKosten(t.ok || k.t === `Kugelzauber` ? a : Math.ceil(a / 2));
    } catch (x) { setMsg(x.message); }
  };
  return jsx(`div`, { class: `card`, style: `background:var(--surface2);box-shadow:none;margin-top:12px`, children: [
    jsx(`div`, { class: `t`, children: [k.n, jsx(`span`, { class: `small muted`, children: ` · ${k.t}${k.g ? ` Grad ${k.g}` : ``} · WdZ S. ${k.s}` })] }),
    zeile(k.w),
    k.m !== 0 && zeile(`Grunderschwernis ${mitVorzeichen(k.m)} wird ${k.akt ? `bei der Erschaffung ` : ``}eingerechnet.`),
    k.mt && zeile(jsx(`span`, { class: `muted`, children: `Zuschläge oben eintragen: ${k.mt}` })),
    k.g && k.g < 6 && jsx(`div`, { class: `row`, style: `margin-top:8px;align-items:center`, children: [
      jsx(`span`, { class: `small grow`, children: `Grad erhöhen (je +2 und +1W6 AsP)` }),
      jsx(Zaehler, { value: Math.min(wahl.grad ?? 0, 6 - k.g), onChange: (n) => setWahl({ ...wahl, grad: n }), min: 0, max: 6 - k.g }),
    ] }),
    k.t === `Odûn-Gabe` && jsx(OdunWahl, { k, wahl, setWahl }),
    k.t === `Hexenfluch` && jsx(`select`, { class: `f`, style: `margin-top:8px`, value: String(wahl.fluch ?? 1), onChange: (ev) => setWahl({ ...wahl, fluch: Number(ev.target.value) }), children: FLUCH_ART.map(([n, t]) => jsx(`option`, { value: String(n), children: t }, n)) }),
    (k.t === `Zaubertanz` || k.mus) && jsx(`div`, { class: `row`, style: `margin-top:8px;align-items:center`, children: [
      jsx(`span`, { class: `small grow`, children: `Vorprobe ${k.mus ? `Musizieren ${mitVorzeichen(k.mus)}` : `Tanzen`} wird mitgewürfelt, TaP* zählen dazu. Zuschlag:` }),
      jsx(Zaehler, { value: wahl.vorMod ?? 0, onChange: (n) => setWahl({ ...wahl, vorMod: n }), min: -20, max: 30 }),
    ] }),
    k.tal && !k.beide && jsx(`div`, { class: `chips`, style: `margin-top:8px`, children: [`Musizieren`, `Singen`].map((x) => jsx(`button`, { class: `chip` + (wahl.lied === x ? ` on` : ``), disabled: (h.talente?.[x]?.taw ?? null) === null, onClick: () => setWahl({ ...wahl, lied: x }), children: `${x} ${h.talente?.[x]?.taw ?? `–`}` }, x)) }),
    k.tal && k.beide && zeile(`Probe auf Musizieren und auf Singen, beide müssen gelingen.`),
    k.t === `Vertrautenzauber` && zeile(jsx(`span`, { class: `muted`, children: `Eigenschaften der Hexe, Ritualkenntnis und AsP des Vertrauten. Zaubert er allein: seine Eigenschaften, Probe −15 (WdZ S. 125).` })),
    k.akt && zeile(jsx(`span`, { class: `muted`, children: `Aktivierung: ${k.akt.p.join(`/`)} · ${k.akt.k}${k.akt.d ? ` · ${k.akt.d}` : ``}` })),
    k.akt && jsx(`button`, { class: `btn`, style: `margin-top:8px`, onClick: aktivieren, children: `Aktivieren (würfeln)` }),
    msg && jsx(`div`, { class: `hinweis`, children: msg }),
    erg && jsx(WurfErgebnis, { e: erg, kompakt: !0 }),
    erg && /AsP/.test(k.akt.k) && jsx(`div`, { class: `row`, style: `margin-top:8px;align-items:center`, children: [
      jsx(Zaehler, { value: kosten, onChange: setKosten, min: 0, max: 99 }),
      jsx(`button`, { class: `btn ton grow`, disabled: ab || kosten <= 0, onClick: () => { heldAendern((t) => J(t, `asp`, -kosten, !0), { art: `AsP`, text: `${k.n}: −${kosten} AsP` }); setAb(!0); }, children: ab ? `Abgezogen` : `${kosten} AsP abziehen` }),
    ] }),
    erg?.ok && jsx(RitualWirkung, { k, p: Math.max(0, erg.punkte ?? 0), w: Pa(h, r)?.rkw ?? 0 }, String(erg.text)),
  ] });
}
// 1.127: Bindungsrituale (Erstverzauberung des Traditionsgegenstands)
const bindungsritual = (n) => /^(Bindung de|Weihe de|Kristallbindung)/i.test(String(n ?? ``).trim());
function fl({ r: e, onClose: t }) {
  let [vnWahl, setVnWahl] = useState({});
  let n = aktHeld.value,
    r = heldWerte.value,
    [i, a] = useState(0),
    [o, s] = useState(null),
    [c, l] = useState(``),
    [u, d] = useState(0),
    [f, p] = useState(!1),
    [m, h] = useState(!1);
  // 1.154: ein neuer Eintrag bleibt offen, bis das Fenster geschlossen wird
  useEffect(() => {
    e && !e.name && h(!0);
  }, [e?.id]);
  if (!e) return null;
  let g = Pa(n, e),
    _ = (t) =>
      heldAendern((n) => t(n.magie.rituale.find((t) => t.id === e.id)));
  return jsx(Sheet, {
    open: !0,
    onClose: () => {
      (a(0), s(null), l(``), p(!1), h(!1));
      // ein abgebrochener neuer Eintrag bleibt nicht leer stehen
      let leer = aktHeld.value.magie.rituale.find((x) => x.id === e.id && !x.name?.trim());
      leer && heldAendern((n) => { n.ap.ausgegeben -= leer.gez ?? 0; n.magie.rituale = n.magie.rituale.filter((x) => x.id !== e.id); });
      t();
    },
    children: [
      jsx(`h3`, {
        children: e.name || `Neues Ritual`,
      }),
      jsx(`div`, {
        class: `muted small`,
        children: [
          e.probe.join(` / `),
          ` · `,
          e.katalog && ritualVon(e.name)?.tal ? `Talentprobe Musizieren oder Singen` : g ? `${g.name} ${g.rkw ?? `–`}` : `Ritualkenntnis fehlt`,
        ],
      }),
      jsx(`div`, {
        class: `muted small`,
        children: [
          e.kosten && `Kosten ${e.kosten}`,
          e.dauer && `Dauer ${e.dauer}`,
          e.rw && `RW ${e.rw}`,
          e.wd && `WD ${e.wd}`,
          e.notiz,
        ]
          .filter(Boolean)
          .join(` · `),
      }),
      m || !e.name
        ? jsx(Fragment, {
            children: [
              jsx(ll, {
                l: `Name`,
                list: `stabzauber-namen`,
                v: e.name,
                set: (e) =>
                  _((t) => {
                    t.name = e;
                  }),
              }),
              jsx(`datalist`, { id: `stabzauber-namen`, children: [...new Set([...Object.keys(STABZAUBER), ...RITUALE.flatMap((x) => [x.n, ...(x.a ?? [])])])].sort((a, b) => a.localeCompare(b, `de`)).map((k) => jsx(`option`, { value: k }, k)) }),
              ritualVon(e.name) && jsx(RitualUebernehmen, { r: e }),
              jsx(RitualLernen, { r: e }, e.id),
              stabzauberVon(e.name) && (() => {
                let sz = stabzauberVon(e.name);
                return jsx(`button`, {
                  class: `btn ton`, style: `margin-top:6px`,
                  onClick: () => _((t) => { t.probe = [...sz.erschaffung.probe]; t.kosten = sz.erschaffung.kosten; t.notiz = t.notiz || `Stabzauber, Erschaffung +${sz.erschaffung.mod}, Volumen ${sz.volumen} (WdZ S. ${sz.seite})`; }),
                  children: `Erschaffung nach WdZ S. ${sz.seite}: ${sz.erschaffung.probe.join(`/`)} (+${sz.erschaffung.mod}), ${sz.erschaffung.kosten}`,
                });
              })(),
              jsx(`label`, {
                class: `fl`,
                children: `Ritualkenntnis`,
              }),
              jsx(`div`, {
                class: `chips`,
                children: n.magie.rk.map((t) =>
                  jsx(
                    `button`,
                    {
                      class: `chip` + (e.rk === t.id ? ` on` : ``),
                      onClick: () =>
                        _((e) => {
                          e.rk = t.id;
                        }),
                      children: t.name.replace(/^Ritualkenntnis /, ``),
                    },
                    t.id,
                  ),
                ),
              }),
              jsx(`label`, {
                class: `fl`,
                children: `Probe`,
              }),
              jsx(`div`, {
                class: `row`,
                children: [0, 1, 2].map((t) =>
                  jsx(
                    `select`,
                    {
                      class: `f`,
                      value: e.probe[t],
                      onChange: (e) =>
                        _((n) => {
                          n.probe[t] = e.target.value;
                        }),
                      children: EIGENSCHAFTEN.map((e) =>
                        jsx(
                          `option`,
                          {
                            children: e,
                          },
                          e,
                        ),
                      ),
                    },
                    t,
                  ),
                ),
              }),
              jsx(`div`, {
                class: `row`,
                children: [
                  jsx(`div`, {
                    class: `grow`,
                    children: jsx(ll, {
                      l: `Kosten (AsP)`,
                      v: e.kosten,
                      set: (e) =>
                        _((t) => {
                          t.kosten = e;
                        }),
                    }),
                  }),
                  jsx(`div`, {
                    class: `grow`,
                    children: jsx(ll, {
                      l: `Dauer`,
                      v: e.dauer,
                      set: (e) =>
                        _((t) => {
                          t.dauer = e;
                        }),
                    }),
                  }),
                ],
              }),
              jsx(`div`, {
                class: `row`,
                children: [
                  jsx(`div`, {
                    class: `grow`,
                    children: jsx(ll, {
                      l: `Reichweite`,
                      v: e.rw,
                      set: (e) =>
                        _((t) => {
                          t.rw = e;
                        }),
                    }),
                  }),
                  jsx(`div`, {
                    class: `grow`,
                    children: jsx(ll, {
                      l: `Wirkungsdauer`,
                      v: e.wd,
                      set: (e) =>
                        _((t) => {
                          t.wd = e;
                        }),
                    }),
                  }),
                ],
              }),
              jsx(ll, {
                l: `Notiz`,
                v: e.notiz,
                set: (e) =>
                  _((t) => {
                    t.notiz = e;
                  }),
              }),
              jsx(`div`, {
                class: `row`,
                style: `margin-top:16px`,
                children: [
                  jsx(`button`, {
                    class: `btn ton grow gefahr`,
                    onClick: () => {
                      (heldAendern((t) => {
                        t.ap.ausgegeben -= t.magie.rituale.find((t) => t.id === e.id)?.gez ?? 0;
                        t.magie.rituale = t.magie.rituale.filter(
                          (t) => t.id !== e.id,
                        );
                      }, e.gez ? { art: `Ritual`, text: `${e.name} entfernt: ${e.gez} AP erstattet` } : void 0),
                        sheetSchliessen());
                    },
                    children: `Löschen`,
                  }),
                  jsx(`button`, {
                    class: `btn grow`,
                    disabled: !e.name?.trim(),
                    onClick: () => h(!1),
                    children: `Übernehmen`,
                  }),
                ],
              }),
            ],
          })
        : o
          ? jsx(Fragment, {
              children: [
                jsx(WurfErgebnis, {
                  e: o,
                  symbole: u > 0 ? [{ art: `asp`, wert: u, lbl: `AsP` }] : void 0,
                }),
                o.einsen === 3 &&
                  jsx(`div`, {
                    class: `hinweis`,
                    children: `Dreifach-1: Ritualkenntnis wurde um 1 gesteigert.`,
                  }),
                jsx(`div`, {
                  class: `card`,
                  style: `background:var(--surface2);box-shadow:none`,
                  children: [
                    jsx(`div`, {
                      class: `small muted`,
                      children: [
                        o.ok
                          ? `Gelungen`
                          : e.katalog && [`Ringritual`, `Zaubertanz`, `Trommelzauber`].includes(ritualVon(e.name)?.t) ? `Misslungen` : `Misslungen (Vorgabe: halbe Kosten, bitte nach Regelwerk prüfen)`,
                        ` – AsP`,
                      ],
                    }),
                    jsx(`div`, {
                      class: `row`,
                      style: `margin-top:8px`,
                      children: [
                        jsx(Zaehler, {
                          value: u,
                          onChange: d,
                          min: 0,
                        }),
                      ],
                    }),
                    e.katalog && ritualVon(e.name)?.t === `Vertrautenzauber` && jsx(`div`, { children: [
                      jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: `Die AsP zahlt der Vertraute:` }),
                      ...(n.begleiter ?? []).filter((b) => b.aspMax > 0).map((b) => jsx(`button`, { class: `btn ton`, style: `margin:6px 6px 0 0`, disabled: f || u <= 0, onClick: () => { heldAendern((h) => { let z = (h.begleiter ?? []).find((x) => x.id === b.id); z && (z.asp = Math.max(0, (z.asp ?? 0) - u)); }, { art: `AsP`, text: `${b.name}: −${u} AsP` }); p(!0); }, children: `${b.name}: −${u} AsP` }, b.id)),
                    ] }),
                  ],
                }),
                o.ok && e.katalog && [`Haut des Odûn`, `Blut des Odûn`].includes(ritualVon(e.name)?.n) && jsx(OdunWirkung, { k: ritualVon(e.name), p: Math.max(0, o.punkte ?? 0), teile: vnWahl.teile ?? [] }),
                !o.ok && e.katalog && ritualVon(e.name)?.n === `Melodie der Kunstfertigkeit` && jsx(KatalogWirkung, { wk: { name: `Melodie der Kunstfertigkeit (misslungen)`, p: 0, k: `TaP*` }, zfw: 0 }),
                o.ok && /^Druidenrache/i.test(e.name) && jsx(RacheKnopf, {}),
                o.ok && e.katalog && ritualVon(e.name) && !ritualVon(e.name).akt && jsx(RitualWirkung, { k: ritualVon(e.name), p: Math.max(0, o.punkte ?? 0), w: g?.rkw ?? 0 }),
                jsx(`div`, {
                  class: `row`,
                  style: `margin-top:14px`,
                  children: [
                    jsx(`button`, {
                      class: `btn ton grow`,
                      onClick: () => (s(null), p(!1)),
                      children: !f && u > 0 ? `Neu, ohne Abzug` : `Nochmal`,
                    }),
                    jsx(`button`, {
                      class: `btn grow`,
                      onClick: () => {
                        !f && u > 0 && heldAendern((e) => {
                          let rest = vnWahl.blut ? blutZahlen(e, u) : u;
                          rest > 0 && J(e, `asp`, -rest, !0);
                        }, { art: `AsP`, text: `${e.name}: −${u} AsP` });
                        sheetSchliessen();
                      },
                      children: !f && u > 0 ? `Fertig (−${u} AsP)` : `Fertig`,
                    }),
                  ],
                }),
              ],
            })
          : jsx(Fragment, {
              children: [
                jsx(ModWahl, { value: i, onChange: a }),
                stabzauberVon(e.name) && jsx(StabzauberKarte, { r: e, mod: i }),
                !stabzauberVon(e.name) && ritualVon(e.name) && !e.katalog && jsx(RitualUebernehmen, { r: e }),
                !stabzauberVon(e.name) && ritualVon(e.name) && e.katalog && jsx(RitualKarte, { r: e, mod: i, wahl: vnWahl, setWahl: setVnWahl }),
                blutVorrat(n) > 0 &&
                  jsx(`label`, {
                    class: `row`,
                    style: `margin-top:12px`,
                    children: [
                      jsx(`input`, { type: `checkbox`, checked: !!vnWahl.blut, onChange: (ev) => setVnWahl({ ...vnWahl, blut: ev.target.checked }) }),
                      jsx(`span`, { class: `grow`, children: n.magie.otta > 0 ? `Mit Ottagaldr bezahlen (${blutVorrat(n)} AsP der Mannschaft): +2, 1W6 AsP mehr, 2 Erschöpfung` : `Mit Blutmagie bezahlen (${blutVorrat(n)} AsP vorhanden): +2, Kosten +5 %` }),
                    ],
                  }),
                bindungsritual(e.name) &&
                  jsx(`label`, {
                    class: `row`,
                    style: `margin-top:12px`,
                    children: [
                      jsx(`input`, { type: `checkbox`, checked: !!vnWahl.kuslik, onChange: (ev) => setVnWahl({ ...vnWahl, kuslik: ev.target.checked }) }),
                      jsx(`span`, { class: `grow`, children: `In der Halle der Metamorphosen zu Kuslik: −3` }),
                    ],
                  }),
                n.vn?.[`Madas Fluch`] &&
                  jsx(`label`, {
                    class: `row`,
                    style: `margin-top:12px`,
                    children: [
                      jsx(`input`, { type: `checkbox`, checked: !!vnWahl.vollmond, onChange: (ev) => setVnWahl({ ...vnWahl, vollmond: ev.target.checked }) }),
                      jsx(`span`, { class: `grow`, children: `Vollmond ±3 Tage (Madas Fluch): +${Math.max(1, n.vn[`Madas Fluch`].stufe || 1)}` }),
                    ],
                  }),
                n.vn?.[`Seffer Manich`] &&
                  jsx(Fragment, {
                    children: [
                      jsx(`label`, { class: `fl`, children: `Seffer Manich und Neroth (WdH S. 269)` }),
                      jsx(`select`, {
                        class: `f`,
                        value: vnWahl.seffer ?? `voll`,
                        onChange: (ev) => setVnWahl({ ...vnWahl, seffer: ev.target.value }),
                        children: SEFFER_WAHL.map(([k, t, w]) => jsx(`option`, { value: k, children: w ? `${t} (+${w})` : t }, k)),
                      }),
                    ],
                  }),
                c &&
                  jsx(`div`, {
                    class: `hinweis`,
                    children: c,
                  }),
                jsx(`div`, {
                  class: `row`,
                  style: `margin-top:18px`,
                  children: [
                    jsx(`button`, {
                      class: `btn ton`,
                      onClick: () => h(!0),
                      children: Icon.stift,
                    }),
                    jsx(`button`, {
                      class: `btn grow`,
                      onClick: () => {
                        l(``);
                        try {
                          let t = Fa(n, r, e, i, void 0, vnWahl);
                          (s(t), ul(t, `Ritual`), p(!1));
                          let kat = e.katalog ? ritualVon(e.name) : null,
                            kw = ritualKosten(e.kosten, kat?.g ? (vnWahl.grad ?? 0) : 0),
                            keule = kat?.g ? Math.min(3, (n.magie.rituale ?? []).filter((x) => /^Zauber der Keule/i.test(x.name ?? ``)).length) : 0,
                            o = keule && kw.asp > 0 ? Math.max(1, kw.asp - keule) : kw.asp * (kat?.t === `Hexenfluch` ? (vnWahl.fluch ?? 1) : kat?.n === `Haut des Odûn` ? Math.max(1, vnWahl.teile?.length ?? 0) : 1);
                          if (vnWahl.blut && blutAufschlag(o, n) > 0) (t.schritte = [...t.schritte, { text: `Blutmagie: Mehrkosten (WdZ S. 34)`, wert: `+${blutAufschlag(o, n)} AsP` }]), (o += blutAufschlag(o, n));
                          keule && (t.schritte = [...t.schritte, { text: `Zauber der Keule (WdZ S. 168)`, wert: `−${keule} AsP` }]);
                          // volle Kosten auch bei Misslingen: Ringrituale (WdZ S. 128), Tänze (S. 142), Trommelzauber (S. 173); misslungene Tanzen-Probe kostet nichts
                          kw.text && (t.schritte = [...t.schritte, { text: `Kosten ${kw.text}`, wert: `${o} AsP` }]);
                          (d(t.vorprobe && kat?.t === `Zaubertanz` ? 0 : t.ok || [`Ringritual`, `Zaubertanz`, `Trommelzauber`].includes(kat?.t) ? o : Math.ceil(o / 2)),
                            t.einsen === 3 &&
                              g &&
                              heldAendern(
                                (e) => {
                                  let t = e.magie.rk.find((e) => e.id === g.id);
                                  t && t.rkw !== null && t.rkw++;
                                },
                                {
                                  art: `Steigerung`,
                                  text: `${g.name} +1 (Dreifach-1)`,
                                },
                              ));
                        } catch (e) {
                          l(e.message);
                        }
                      },
                      children: stabzauberVon(e.name) || (e.katalog && ritualVon(e.name)?.akt) ? `Erschaffung würfeln` : `Würfeln`,
                    }),
                  ],
                }),
              ],
            }),
    ],
  });
}

function RepWahl() {
  let e = aktHeld.value;
  return jsx(Fragment, {
    children: [
      jsx(`h2`, { class: `sec`, children: `Eigene Repräsentation` }),
      jsx(`div`, {
        class: `card`,
        children: [
          jsx(`div`, {
            class: `chips`,
            children: xa.map((n) =>
              jsx(
                `button`,
                {
                  class: `chip` + (eigeneReps(e).includes(n) ? ` on` : ``),
                  title: Sa[n],
                  onClick: () =>
                    heldAendern((e) => {
                      let t = eigeneReps(e).slice(),
                        r = t.indexOf(n);
                      (r >= 0 ? t.splice(r, 1) : t.push(n), (e.magie.reps = t));
                    }),
                  children: n,
                },
                n,
              ),
            ),
          }),
          jsx(`div`, {
            class: `small muted`,
            style: `margin-top:6px`,
            children: eigeneReps(e).length
              ? `Leiteigenschaft ${leitEig(e)}. Zauber anderer Repräsentation: +2 Spalten (Mag↔Srl/Bor +1, Schelme +3), Maximum = niedrigste Probe-Eigenschaft, spontane Modifikationen nur mit Matrixverständnis (WdZ S. 18, 73).`
              : `Repräsentationen wählen, die der Held beherrscht – dann rechnet die App Fremdzauber, Leiteigenschaft und Ritualkenntnis-Maximum nach WdZ.`,
          }),
        ],
      }),
    ],
  });
}

function pl() {
  let e = aktHeld.value,
    [t, n] = useState(null),
    r = e.magie.rk.find((e) => e.id === t),
    i = (e) => heldAendern((n) => e(n.magie.rk.find((e) => e.id === t)));
  return jsx(Fragment, {
    children: [
      jsx(`h2`, {
        class: `sec`,
        children: `Ritualkenntnisse`,
      }),
      jsx(`div`, {
        class: `list`,
        children: [
          e.magie.rk.map((e) =>
            jsx(
              `button`,
              {
                class: `item`,
                onClick: () => n(e.id),
                children: [
                  jsx(`div`, {
                    class: `grow`,
                    children: [
                      jsx(`div`, {
                        class: `t`,
                        children: e.name,
                      }),
                      jsx(`div`, {
                        class: `s`,
                        children: [`Spalte `, e.spalte],
                      }),
                    ],
                  }),
                  jsx(`span`, {
                    class: `wert`,
                    children: e.rkw ?? `–`,
                  }),
                ],
              },
              e.id,
            ),
          ),
          jsx(`button`, {
            class: `item`,
            onClick: () => {
              let e = Rn();
              (heldAendern((t) => {
                t.magie.rk.push({
                  id: e,
                  name: `Ritualkenntnis ()`,
                  spalte: `E`,
                  rkw: 0,
                });
              }),
                n(e));
            },
            children: jsx(`span`, {
              class: `grow t`,
              style: `color:var(--text);font-weight:600`,
              children: `+ Ritualkenntnis`,
            }),
          }),
        ],
      }),
      jsx(Sheet, {
        open: !!r,
        onClose: () => {
          let z = aktHeld.value.magie.rk.find((x) => x.id === t);
          z?.name === `Ritualkenntnis ()` && !z.rkw && heldAendern((h) => (h.magie.rk = h.magie.rk.filter((x) => x.id !== t)));
          n(null);
        },
        children:
          r &&
          jsx(Fragment, {
            children: [
              jsx(`h3`, {
                children: `Ritualkenntnis`,
              }),
              jsx(ll, {
                l: `Tradition (z. B. Gildenmagie)`,
                // nur die Tradition eintippen, „Ritualkenntnis (…)“ ergänzt die App
                v: r.name.match(/^Ritualkenntnis \((.*)\)$/)?.[1] ?? r.name,
                set: (e) =>
                  i((t) => {
                    t.name = /^Ritualkenntnis \(.*\)$/.test(t.name) ? `Ritualkenntnis (${e})` : e;
                  }),
              }),
              jsx(`label`, {
                class: `fl`,
                children: `Steigerungsspalte`,
              }),
              jsx(`div`, {
                class: `chips`,
                children: rn.spalten.map((e) =>
                  jsx(
                    `button`,
                    {
                      class: `chip` + (r.spalte === e ? ` on` : ``),
                      onClick: () =>
                        i((t) => {
                          t.spalte = e;
                        }),
                      children: e,
                    },
                    e,
                  ),
                ),
              }),
              jsx(cl, {
                t: `Aktiviert`,
                children: jsx(SchalterFeld, {
                  checked: r.rkw !== null,
                  onChange: (e) =>
                    i((t) => {
                      t.rkw = e ? 0 : null;
                    }),
                }),
              }),
              r.rkw !== null &&
                jsx($, {
                  l: `Ritualkenntniswert (RkW)`,
                  v: r.rkw,
                  set: (e) =>
                    i((t) => {
                      t.rkw = e;
                    }),
                  min: 0,
                  max: 30,
                }),
              jsx(`div`, {
                class: `row`,
                style: `margin-top:16px`,
                children: [
                  jsx(`button`, {
                    class: `btn ton grow gefahr`,
                    onClick: () => {
                      (heldAendern((e) => {
                        e.magie.rk = e.magie.rk.filter((e) => e.id !== r.id);
                      }),
                        sheetSchliessen());
                    },
                    children: `Löschen`,
                  }),
                  r.rkw !== null &&
                    jsx(`button`, {
                      class: `btn ton grow`,
                      // erst mit Tradition, sonst verschwindet der leere Eintrag beim Schließen
                      disabled: r.name === `Ritualkenntnis ()`,
                      onClick: () => {
                        let e = r.id;
                        (sheetSchliessen(), setTimeout(() => mc(`rk`, e), 50));
                      },
                      children: `Steigern`,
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

function ml({ open: e, onClose: t }) {
  let n = aktHeld.value,
    r = heldWerte.value,
    [i, a] = useState(Math.floor(Ia(n) / 2)),
    [o, s] = useState(!1),
    [ort, setOrt] = useState(``),
    [c, l] = useState(null),
    [u, d] = useState(null),
    [f, p] = useState(``);
  if (!e) return null;
  let m = La(n, r, o),
    h = c ?? m;
  return jsx(Sheet, {
    open: !0,
    onClose: () => {
      (d(null), l(null), t());
    },
    children: [
      jsx(`h3`, {
        children: [`Astrale Meditation`, jsx(InfoI, { text: `Probe IN/CH/KO; danach je Spielrunde 1 LeP → 1 AsP (WdZ S. 10)` })],
      }),
      u
        ? jsx(Fragment, {
            children: [
              jsx(WurfErgebnis, {
                e: u,
              }),
              jsx(`button`, {
                class: `btn block`,
                style: `margin-top:14px`,
                onClick: sheetSchliessen,
                children: `Fertig`,
              }),
            ],
          })
        : jsx(Fragment, {
            children: [
              jsx($, {
                l: `Erleichterung (halber RkW; Elfen: halber TaW Musizieren)`,
                v: i,
                set: a,
                min: 0,
              }),
              jsx(cl, {
                t: `Thonnys`,
                s: `Probe −3, kein AsP-Einsatz, kein LeP-Verlust danach`,
                children: jsx(SchalterFeld, {
                  checked: o,
                  onChange: s,
                }),
              }),
              jsx(`label`, { class: `fl`, children: `Besonderer Ort` }),
              jsx(G, { value: ort, options: [[``, `keiner`], [`donnerbach`, `Donnerbach −2`], [`kuslik`, `Kuslik −3, +1 AsP`]], onChange: setOrt }),
              jsx($, {
                l: `LeP umwandeln (sinnvoll höchstens ${m})`,
                v: h,
                set: l,
                min: 0,
                max: Math.max(0, heldWerte.value.lep - 1),
              }),
              !P(n, `Astrale Meditation`) &&
                jsx(`div`, {
                  class: `hinweis`,
                  children: `Die Sonderfertigkeit Astrale Meditation ist nicht eingetragen.`,
                }),
              f &&
                jsx(`div`, {
                  class: `hinweis`,
                  children: f,
                }),
              jsx(`button`, {
                class: `btn block`,
                style: `margin-top:18px`,
                onClick: () => {
                  p(``);
                  try {
                    let e = Ra(n, r, {
                      erl: i,
                      thonnys: o,
                      ort,
                      n: h,
                    });
                    (d(e.erg),
                      heldAendern(e.aenderung, {
                        art: `Magie`,
                        text: e.erg.text,
                      }),
                      (letzterWurf.value = e.erg));
                  } catch (e) {
                    p(e.message);
                  }
                },
                children: `Würfeln`,
              }),
            ],
          }),
    ],
  });
}

function hl({ open: e, onClose: t }) {
  let n = aktHeld.value,
    r = heldWerte.value,
    i = Object.keys(n.zauber).sort((e, t) => e.localeCompare(t, `de`)),
    [a, o] = useState(``),
    [s, c] = useState(qa()),
    [l, u] = useState(null),
    [d, f] = useState({
      gefolgschaft: !1,
      lo: 10,
      schwierigkeit: 4,
      gesin: 0,
      dauer: 0,
      verst: 0,
      bez: 0,
      gk: 0,
      blut: 0,
      zfpEinsatz: 0,
    }),
    [p, m] = useState(null),
    // 1.137: Zahlung im Fenster
    [blut, setBlut] = useState(!1),
    // 1.141: erst das Wesen, dann die Umstände; Seltenes zugeklappt
    [stufe, setStufe] = useState(1),
    [selten, setSelten] = useState(!1),
    [seltenK, setSeltenK] = useState(!1),
    [untote, setUntote] = useState({ art: `skelett`, n: 1 });
  if (!e) return null;
  let h = (e) => (t) =>
      c({
        ...s,
        [e]: t,
      }),
    g = (e) => (t) =>
      f({
        ...d,
        [e]: t,
      });
  return jsx(Sheet, {
    open: !0,
    onClose: () => {
      (u(null), m(null), setStufe(1), t());
    },
    children: [
      jsx(`h3`, {
        children: [`Beschwörung`, jsx(InfoI, { text: `Anrufung und Kontrollprobe (WdZ S. 176ff.)` })],
      }),
      jsx(`ol`, {
        class: `schrittfolge`,
        "aria-label": `Schritte`,
        children: [`Wesen`, `Umstände`, `Anrufung`, `Kontrolle`].map((n, x) => {
          let jetzt = p ? 4 : l ? (l.ok ? 4 : 3) : stufe;
          return jsx(`li`, { class: x + 1 === jetzt ? `an` : x + 1 < jetzt ? `fertig` : ``, "aria-current": x + 1 === jetzt ? `step` : void 0, children: n }, n);
        }),
      }),
      !l && stufe === 1 &&
        jsx(Fragment, {
          children: [
            jsx(Lr, {
              label: `Beschwörungszauber`,
              value: a,
              optionen: i.map((e) => ({
                name: e,
                info: zauberDaten.get(e)?.merkmale,
              })),
              onChange: (n) => {
                // 1.141: passendes Wesen gleich vorwählen (bleibt änderbar)
                let typ = [[/^Invocatio/i, 1], [/^(Elementarer Diener|Dschinnenruf|Meister der Elemente)/i, 2], [/^(Geister|Nekropathia)/i, 3], [/^(Stein wandle|Staub wandle|Totes handle|Skelettarius|Chimaeroform)/i, 4]].find(([r]) => r.test(n))?.[1];
                (o(n), typ && c({ ...s, typ }));
              },
              leerText: `Zauber wählen …`,
            }),
            jsx(`label`, {
              class: `fl`,
              children: `Wesen`,
            }),
            jsx(`div`, {
              class: `chips`,
              children: Ka.map((e, t) =>
                jsx(
                  `button`,
                  {
                    class: `chip` + (s.typ === t + 1 ? ` on` : ``),
                    onClick: () =>
                      c({
                        ...s,
                        typ: t + 1,
                      }),
                    children: e,
                  },
                  e,
                ),
              ),
            }),
            s.typ === 4 && /^(Skelettarius|Totes handle)/i.test(a) &&
              jsx(Fragment, { children: [
                jsx(`label`, { class: `fl`, children: `Art der Untoten` }),
                jsx(`select`, { class: `f`, 'aria-label': `Art der Untoten`, value: untote.art, onChange: (x) => (setUntote({ ...untote, art: x.target.value }), f({ ...d, lo: UNTOTE[x.target.value].lo })), children: Object.entries(UNTOTE).map(([k, v]) => jsx(`option`, { value: k, children: `${v.name} (LO ${v.lo})` }, k)) }),
                istSkelettarius(a) && jsx($, { l: `Anzahl der Untoten`, v: untote.n, set: (v) => setUntote({ ...untote, n: v }), min: 1, max: Math.max(1, n.zauber[a]?.zfw ?? 1) }),
              ] }),
            jsx($, {
              l: `Beschwörungsschwierigkeit`,
              v: s.bs,
              set: h(`bs`),
            }),
            jsx($, {
              l: `Besondere Eigenschaften (Punkte)`,
              v: s.eig,
              set: h(`eig`),
            }),
            jsx(`button`, { class: `btn block`, style: `margin-top:18px`, disabled: !a, onClick: () => setStufe(2), children: a ? `Weiter zu den Umständen` : `Zuerst den Zauber wählen` }),
          ],
        }),
      !l && stufe === 2 &&
        jsx(Fragment, {
          children: [
            jsx(`div`, { class: `small muted`, children: `${a} · ${Ka[s.typ - 1]}` }),
            jsx($, {
              l: `Wahrer Name: Qualität (0 = keiner)`,
              v: s.wn,
              set: h(`wn`),
              min: 0,
              max: 7,
            }),
            jsx($, {
              l: `Ort (−7 bis +7)`,
              v: s.ort,
              set: (v) => c({ ...s, ort: v, raum: `` }),
              min: -7,
              max: 7,
            }),
            jsx(`div`, {
              class: `chips`,
              style: `margin-top:6px`,
              children: [[`Angepasster Beschwörungsraum`, -4], [`Eigene Kammer für Element oder Domäne`, -7]].map(([k, v]) =>
                jsx(`button`, { class: `chip` + (s.raum === k ? ` on` : ``), onClick: () => c({ ...s, raum: s.raum === k ? `` : k, ort: s.raum === k ? 0 : v }), children: `${k} (bis −${-v})` }, k),
              ),
            }),
            jsx($, {
              l: `Zeit / Sternkonstellation (−3 bis +7)`,
              v: s.zeit,
              set: h(`zeit`),
              min: -3,
              max: 7,
            }),
            jsx($, {
              l: `Ausrüstung (− = Erleichterung)`,
              v: s.ausr,
              set: h(`ausr`),
            }),
            jsx(`button`, { class: `btn txt block`, style: `margin-top:8px`, "aria-expanded": selten, onClick: () => setSelten(!selten), children: selten ? `Weitere Umstände ausblenden` : `Weitere Umstände${[s.gesch, s.mat, s.faeh, s.sonst].some(Boolean) ? ` (${mitVorzeichen(s.gesch + s.mat + s.faeh + s.sonst)})` : ``}` }),
            selten && jsx(Fragment, { children: [
            jsx($, {
              l: `Geschenke / Donarien`,
              v: s.gesch,
              set: h(`gesch`),
              min: -7,
              max: 7,
            }),
            jsx($, {
              l: `Qualität der Materialien`,
              v: s.mat,
              set: h(`mat`),
              min: -7,
              max: 7,
            }),
            jsx($, {
              l: `Fähigkeiten des Beschwörers`,
              v: s.faeh,
              set: h(`faeh`),
            }),
            jsx($, {
              l: `Sonstiges`,
              v: s.sonst,
              set: h(`sonst`),
            }),
            ] }),
            jsx(`div`, { class: `row besch-summe`, children: [jsx(`span`, { class: `grow`, children: `Zuschlag gesamt (ohne SF)` }), jsx(`b`, { children: mitVorzeichen(s.bs - s.wn + s.ausr + s.faeh + s.zeit + s.ort + s.gesch + s.mat + s.eig + s.sonst) })] }),
            jsx(`div`, { class: `row`, style: `margin-top:14px;gap:8px`, children: [
            jsx(`button`, { class: `btn ton`, onClick: () => setStufe(1), children: `Zurück` }),
            jsx(`button`, {
              class: `btn grow`,
              disabled: !a,
              onClick: () => {
                let e = Ja(n, r, a, s);
                (u(e), ul(e, `Beschwörung`));
                let t = e.punkte ?? 0;
                f({
                  ...d,
                  schwierigkeit: s.bs,
                  zfpEinsatz: t - (t % 3),
                });
              },
              children: `Anrufung würfeln`,
            }),
            ] }),
          ],
        }),
      l &&
        jsx(WurfErgebnis, {
          e: l,
          kompakt: !0,
        }),
      l &&
        !l.ok &&
        jsx(Fragment, {
          children: [
            jsx(`div`, {
              class: `hinweis`,
              children: `Die Anrufung ist misslungen. Folgen je nach Zauber (WdZ S. 178ff.).`,
            }),
            jsx(AnrufungKosten, { zauber: a, ok: !1, blut, setBlut, untote }),
            jsx(`button`, {
              class: `btn block`,
              onClick: sheetSchliessen,
              children: `Fertig`,
            }),
          ],
        }),
      l &&
        l.ok &&
        !p &&
        jsx(Fragment, {
          children: [
            jsx(AnrufungKosten, { zauber: a, ok: !0, blut, setBlut: (v) => (setBlut(v), f({ ...d, blut: v ? (s.typ === 2 ? 12 : 2) : 0 })), untote }),
            jsx(`h3`, {
              style: `margin-top:16px`,
              children: `Kontrollprobe`,
            }),
            jsx(`div`, {
              class: `small muted`,
              children: [
                `Kontrollwert `,
                Ya(r, s.typ, n.zauber[a]?.zfw ?? 0, d),
              ],
            }),
            s.typ === 4 &&
              jsx(cl, {
                t: `Dienst „Gefolgschaft“`,
                children: jsx(SchalterFeld, {
                  checked: d.gefolgschaft,
                  onChange: (e) =>
                    f({
                      ...d,
                      gefolgschaft: e,
                    }),
                }),
              }),
            s.typ === 4 &&
              !d.gefolgschaft &&
              jsx($, {
                l: `Loyalität (LO) der Kreatur`,
                v: d.lo,
                set: g(`lo`),
                min: 0,
              }),
            jsx($, {
              l: `ZfP* für die Kontrolle (je 3 = 1 Punkt, max. 7; erzielt ${l.punkte ?? 0})`,
              v: d.zfpEinsatz,
              set: g(`zfpEinsatz`),
              min: 0,
            }),
            jsx($, {
              l: `Kontrollschwierigkeit`,
              v: d.schwierigkeit,
              set: g(`schwierigkeit`),
            }),
            jsx($, {
              l: `Gesinnung des Befehls (−3 bis +7)`,
              v: d.gesin,
              set: g(`gesin`),
              min: -3,
              max: 7,
            }),
            jsx(`label`, {
              class: `fl`,
              children: `Dauer der Ausführung`,
            }),
            jsx(`select`, {
              class: `f`,
              value: d.dauer,
              onChange: (e) =>
                f({
                  ...d,
                  dauer: Number(e.target.value),
                }),
              children: [
                `ein Kampf`,
                `bis 1 SR`,
                `bis 1 Std.`,
                `bis 8 Std.`,
                `bis Sonnenauf-/untergang`,
              ].map((e, t) =>
                jsx(
                  `option`,
                  {
                    value: t,
                    children: [e, ` (+`, t, `)`],
                  },
                  t,
                ),
              ),
            }),
            s.typ === 4 &&
              jsx($, {
                l: `Verständnis des Befehls (0 bis +10)`,
                v: d.verst,
                set: g(`verst`),
                min: 0,
                max: 10,
              }),
            jsx(`button`, { class: `btn txt block`, style: `margin-top:8px`, "aria-expanded": seltenK, onClick: () => setSeltenK(!seltenK), children: seltenK ? `Bezahlung und Geschenke ausblenden` : `Bezahlung, Geschenke, Blutmagie${d.bez || d.gk || d.blut ? ` (eingestellt)` : ``}` }),
            seltenK && jsx(Fragment, { children: [
            jsx($, {
              l: `AsP-Bezahlung (je 20 % über Normalkosten 1, max. 3)`,
              v: d.bez,
              set: g(`bez`),
              min: 0,
              max: 3,
            }),
            jsx($, {
              l: `Geschenke (0 bis −2)`,
              v: d.gk,
              set: g(`gk`),
              min: -2,
              max: 0,
            }),
            jsx(`label`, {
              class: `fl`,
              children: `Blutmagie`,
            }),
            jsx(G, {
              value: String(d.blut),
              options: [
                [`0`, `nein`],
                [`2`, `ja`],
                [`12`, `ja (Elementar)`],
              ],
              onChange: (e) =>
                f({
                  ...d,
                  blut: Number(e),
                }),
            }),
            ] }),
            jsx(`button`, {
              class: `btn block`,
              style: `margin-top:18px`,
              onClick: () => {
                let e = Xa(n, r, a, s, d);
                (m(e), ul(e, `Beschwörung`));
              },
              children: `Kontrollprobe würfeln`,
            }),
          ],
        }),
      p &&
        jsx(Fragment, {
          children: [
            jsx(WurfErgebnis, {
              e: p,
            }),
            p.ok && jsx(DienstKosten, { zauber: a, typ: s.typ, bez: d.bez, zfp: Math.max(0, (l?.punkte ?? 0) - d.zfpEinsatz), blut, setBlut, untote }),
            jsx(`button`, {
              class: `btn block`,
              style: `margin-top:14px`,
              onClick: sheetSchliessen,
              children: `Fertig`,
            }),
          ],
        }),
    ],
  });
}

function gl({ open: e, onClose: t }) {
  let n = aktHeld.value,
    r = heldWerte.value,
    i = n.magie.werkstatt,
    [a, o] = useState($a()),
    [s, c] = useState(null),
    [l, u] = useState(``);
  if (!e) return null;
  let d = a.zauber ? eo(n, a) : null;
  return jsx(Sheet, {
    open: !0,
    onClose: () => {
      (c(null), t());
    },
    children: [
      jsx(`h3`, {
        children: `Zauberwerkstatt`,
      }),
      jsx(`div`, {
        class: `small muted`,
        children: `WdZ S. 38–43`,
      }),
      i
        ? jsx(Fragment, {
            children: [
              jsx(`div`, {
                class: `card`,
                style: `background:var(--surface2);box-shadow:none`,
                children: [
                  jsx(`div`, {
                    class: `t`,
                    style: `font-weight:600`,
                    children: [i.zauber, ` (`, i.art, `e Modifikation)`],
                  }),
                  jsx(`div`, {
                    class: `small`,
                    children: [
                      `Zuschlag `,
                      i.zuschlag,
                      ` · Schritt `,
                      Math.min(i.schritt + 1, i.schritte),
                      ` von `,
                      i.schritte,
                      ` · Monat `,
                      i.monate,
                    ],
                  }),
                  jsx(`div`, {
                    class: `small`,
                    children: [
                      `TaP* `,
                      i.tap,
                      ` / `,
                      i.zuschlag,
                      ` · ZfP* `,
                      i.zfp,
                      ` / `,
                      i.zuschlag,
                      ` · Kosten `,
                      mitVorzeichen(i.kosten),
                      ` AsP · `,
                      i.ap,
                      ` AP`,
                    ],
                  }),
                ],
              }),
              s &&
                jsx(WurfErgebnis, {
                  e: s,
                  kompakt: !0,
                }),
              l &&
                jsx(`div`, {
                  class: `hinweis`,
                  children: l,
                }),
              i.schritt < i.schritte &&
                P(n, `Kraftlinienmagie I`) &&
                jsx(cl, {
                  t: `In der Halle der Metamorphosen zu Kuslik`,
                  s: `alle Proben −3 dank Kraftlinienmagie I`,
                  children: jsx(SchalterFeld, { checked: !!i.kuslik, onChange: (v) => heldAendern((h) => { h.magie.werkstatt.kuslik = v; }) }),
                }),
              i.schritt < i.schritte &&
                jsx(`button`, {
                  class: `btn block`,
                  style: `margin-top:12px`,
                  onClick: () => {
                    u(``);
                    try {
                      let e = to(n, r);
                      (c(e.erg),
                        heldAendern(
                          (t) => {
                            t.magie.werkstatt = e.neu;
                          },
                          {
                            art: `Zauberwerkstatt`,
                            text: e.erg.text,
                          },
                        ),
                        (letzterWurf.value = e.erg));
                    } catch (e) {
                      u(e.message);
                    }
                  },
                  children: `Forschungsmonat würfeln`,
                }),
              jsx(`button`, {
                class: `btn txt`,
                style: `margin-top:8px`,
                onClick: () =>
                  heldAendern(
                    (e) => {
                      e.magie.werkstatt = null;
                    },
                    {
                      art: `Zauberwerkstatt`,
                      text: `Forschung an ${i.zauber} beendet`,
                    },
                  ),
                children:
                  i.schritt >= i.schritte
                    ? `Abschließen`
                    : `Forschung verwerfen`,
              }),
            ],
          })
        : jsx(Fragment, {
            children: [
              jsx(Lr, {
                label: `Zauber`,
                value: a.zauber,
                optionen: Object.keys(n.zauber)
                  .sort((e, t) => e.localeCompare(t, `de`))
                  .map((e) => ({
                    name: e,
                    info: `Spalte ${zauberDaten.get(e)?.spalte} · AF ${Qa(zauberDaten.get(e)?.spalte ?? ``)}`,
                  })),
                onChange: (e) =>
                  o({
                    ...a,
                    zauber: e,
                    // 1.102: Hauszauber des Helden vorbelegen
                    hauszauber: !!(n.zauber[e]?.hauszauber || n.magie?.hauszauber?.includes(e)),
                  }),
                leerText: `Zauber wählen …`,
              }),
              jsx(`label`, {
                class: `fl`,
                children: `Art`,
              }),
              jsx(G, {
                value: a.gross ? `g` : `k`,
                options: [
                  [`k`, `Kleine Modifikation`],
                  [`g`, `Große Modifikation`],
                ],
                onChange: (e) =>
                  o({
                    ...a,
                    gross: e === `g`,
                  }),
              }),
              a.gross
                ? jsx($, {
                    l: `Zuschlag der großen Modifikation (WdZ S. 41ff.)`,
                    v: a.grossZuschlag,
                    set: (e) =>
                      o({
                        ...a,
                        grossZuschlag: e,
                      }),
                    min: 0,
                  })
                : jsx(Fragment, {
                    children: [
                      jsx(`label`, {
                        class: `fl`,
                        children: `Kleine Modifikation (WdZ S. 40)`,
                      }),
                      jsx(`select`, {
                        class: `f`,
                        value: a.klein,
                        onChange: (e) =>
                          o({
                            ...a,
                            klein: Number(e.target.value),
                          }),
                        children: Za.map((e) =>
                          jsx(
                            `option`,
                            {
                              value: e.id,
                              children: e.name,
                            },
                            e.id,
                          ),
                        ),
                      }),
                      !Za.find((e) => e.id === a.klein)?.fix &&
                        jsx($, {
                          l: `Wie oft (Stufen, Komponenten, Bonuspunkte)`,
                          v: a.anzahl,
                          set: (e) =>
                            o({
                              ...a,
                              anzahl: e,
                            }),
                          min: 1,
                        }),
                      a.klein === 1 &&
                        jsx(cl, {
                          t: `Komponente weglassen statt verändern`,
                          children: jsx(SchalterFeld, {
                            checked: a.weglassen,
                            onChange: (e) =>
                              o({
                                ...a,
                                weglassen: e,
                              }),
                          }),
                        }),
                      jsx(cl, {
                        t: `Auch spontan durchführbar`,
                        s: `sonst +8`,
                        children: jsx(SchalterFeld, {
                          checked: a.spontan,
                          onChange: (e) =>
                            o({
                              ...a,
                              spontan: e,
                            }),
                        }),
                      }),
                    ],
                  }),
              jsx(cl, {
                t: `Merkmalskenntnis Metamagie (−1)`,
                children: jsx(SchalterFeld, {
                  checked: a.metamagie,
                  onChange: (e) =>
                    o({
                      ...a,
                      metamagie: e,
                    }),
                }),
              }),
              jsx(cl, {
                t: `Spezialisierung Magiekunde: Zauberwerkstatt (−2)`,
                children: jsx(SchalterFeld, {
                  checked: a.spezZW,
                  onChange: (e) =>
                    o({
                      ...a,
                      spezZW: e,
                    }),
                }),
              }),
              jsx($, {
                l: `Passende Merkmalskenntnisse (ab der zweiten je −2)`,
                v: a.merkmale,
                set: (e) =>
                  o({
                    ...a,
                    merkmale: e,
                  }),
                min: 0,
              }),
              jsx(cl, {
                t: `Hauszauber (−2)`,
                children: jsx(SchalterFeld, {
                  checked: a.hauszauber,
                  onChange: (e) =>
                    o({
                      ...a,
                      hauszauber: e,
                    }),
                }),
              }),
              jsx(cl, {
                t: `Begabung für ein passendes Merkmal (−2)`,
                children: jsx(SchalterFeld, {
                  checked: a.begabung,
                  onChange: (e) =>
                    o({
                      ...a,
                      begabung: e,
                    }),
                }),
              }),
              jsx($, {
                l: `Arbeitsbedingungen (−2 optimal bis +10 reisend)`,
                v: a.bedingungen,
                set: (e) =>
                  o({
                    ...a,
                    bedingungen: e,
                  }),
                min: -2,
                max: 10,
              }),
              d &&
                jsx(`div`, {
                  class: `schritte`,
                  style: `margin-top:12px`,
                  children: d.schritte.map(([e, t], n) =>
                    jsx(
                      `div`,
                      {
                        children: [
                          jsx(`span`, {
                            children: e,
                          }),
                          jsx(`span`, {
                            children: t,
                          }),
                        ],
                      },
                      n,
                    ),
                  ),
                }),
              d?.fehler &&
                jsx(`div`, {
                  class: `hinweis`,
                  children: d.fehler,
                }),
              jsx(`button`, {
                class: `btn block`,
                style: `margin-top:16px`,
                disabled: !d || !!d.fehler,
                onClick: () =>
                  heldAendern(
                    (e) => {
                      e.magie.werkstatt = d.w;
                    },
                    {
                      art: `Zauberwerkstatt`,
                      text: `Forschung angelegt: ${a.zauber}, Zuschlag ${d.w.zuschlag}, ${d.w.schritte} Schritte`,
                    },
                  ),
                children: `Forschung anlegen`,
              }),
            ],
          }),
    ],
  });
}

function _l() {
  let e = aktHeld.value,
    t = heldWerte.value,
    [n, r] = useState(null),
    [i, a] = useState(``),
    o = e.magie.rituale.find((e) => e.id === n) ?? null;
  return jsx(Fragment, {
    children: [
      // 1.141: Einstellungen, die man selten braucht, in einem eigenen Fenster
      jsx(`div`, {
        class: `list`,
        style: `margin-top:10px`,
        children: jsx(`button`, {
          class: `item`,
          onClick: () => a(`einst`),
          children: [
            jsx(`div`, {
              class: `grow`,
              children: [
                jsx(`div`, { class: `t`, children: `Ort, Repräsentation, gebundene AsP` }),
                jsx(`div`, {
                  class: `s`,
                  children: [
                    e.magie.ort.typ === `normal` ? `normaler Ort` : `${e.magie.ort.typ} (Stärke ${e.magie.ort.staerke || 0})`,
                    eigeneReps(e).join(`, `) || `Repräsentation fehlt`,
                    e.magie.aspPerm > 0 && `${e.magie.aspPerm} AsP gebunden`,
                  ].filter(Boolean).join(` · `),
                }),
              ],
            }),
            Icon.pfeil,
          ],
        }),
      }),
      jsx(Sheet, {
        open: i === `einst`,
        onClose: () => a(``),
        children: i === `einst` && jsx(Fragment, { children: [
          jsx(`h3`, { children: `Einstellungen zur Magie` }),
          jsx(dl, {}),
          jsx(RepWahl, {}),
      jsx(`div`, {
        class: `card`,
        children: [
          (e.vn?.Zauberhaar || e.vn?.[`Körpergebundene Kraft`]) &&
            jsx(`label`, {
              class: `row`,
              style: `margin-bottom:12px`,
              children: [
                jsx(`input`, { type: `checkbox`, checked: !!e.magie.haarKurz, onChange: (ev) => heldAendern((h) => { h.magie.haarKurz = ev.target.checked; }) }),
                jsx(`span`, { class: `grow`, children: [`Haar kürzer als 50 cm`, jsx(`span`, { class: `small muted`, style: `display:block`, children: e.vn?.Zauberhaar ? `Zauberhaar: sonst +7 AsP (WdH S. 259)` : `Körpergebundene Kraft: nur vier Fünftel der AsP (WdH S. 265)` })] }),
              ],
            }),
          jsx(`h2`, {
            children: `Permanente AsP`,
          }),
          jsx($, {
            l: `Durch Artefakte u. a. dauerhaft gebunden`,
            v: e.magie.aspPerm,
            set: (e) =>
              heldAendern((t) => {
                t.magie.aspPerm = e;
              }),
            min: 0,
          }),
          jsx(`div`, {
            class: `small muted`,
            style: `margin-top:6px`,
            children: [
              `Senkt die maximale Astralenergie (jetzt `,
              t.aspMax,
              `).`,
            ],
          }),
        ],
      }),
          jsx(`button`, { class: `btn block`, style: `margin-top:14px`, onClick: sheetSchliessen, children: `Fertig` }),
        ] }),
      }),
      jsx(pl, {}),
      jsx(`h2`, {
        class: `sec`,
        children: `Rituale`,
      }),
      jsx(`div`, {
        class: `list`,
        children: [
          e.magie.rituale.map((t) => {
            let n = Pa(e, t);
            return jsx(
              `button`,
              {
                class: `item`,
                onClick: () => r(t.id),
                children: [
                  jsx(`div`, {
                    class: `grow`,
                    children: [
                      jsx(`div`, {
                        class: `t`,
                        children: t.name || `Unbenannt`,
                      }),
                      jsx(`div`, {
                        class: `s`,
                        children: [
                          t.probe.join(`/`),
                          t.kosten ? ` · ${/AsP|LeP/.test(t.kosten) ? t.kosten : `${t.kosten} AsP`}` : ``,
                          n
                            ? ` · ${n.name.replace(/^Ritualkenntnis /, ``)}`
                            : ``,
                        ],
                      }),
                    ],
                  }),
                  jsx(`span`, {
                    class: `wert`,
                    children: n?.rkw ?? `–`,
                  }),
                ],
              },
              t.id,
            );
          }),
          jsx(`button`, {
            class: `item`,
            onClick: () => {
              let e = Rn();
              (heldAendern((t) => {
                t.magie.rituale.push({
                  id: e,
                  name: ``,
                  rk: t.magie.rk[0]?.id ?? ``,
                  probe: [`KL`, `IN`, `CH`],
                  kosten: ``,
                  dauer: ``,
                  rw: ``,
                  wd: ``,
                  notiz: ``,
                });
              }),
                r(e));
            },
            children: jsx(`span`, {
              class: `grow t`,
              style: `color:var(--text);font-weight:600`,
              children: `+ Ritual`,
            }),
          }),
        ],
      }),
      jsx(`h2`, {
        class: `sec`,
        children: `Werkzeuge`,
      }),
      jsx(`div`, {
        class: `list`,
        children: [
          jsx(`button`, {
            class: `item`,
            onClick: () => a(`med`),
            children: [
              jsx(`div`, {
                class: `grow`,
                children: [
                  jsx(`div`, {
                    class: `t`,
                    children: `Astrale Meditation`,
                  }),
                  jsx(`div`, {
                    class: `s`,
                    children: `LeP in AsP umwandeln`,
                  }),
                ],
              }),
              Icon.pfeil,
            ],
          }),
          ...[
            P(e, `Große Meditation`) && [`gmed`, `Große Meditation`, `AsP dauerhaft erhöhen${e.magie.grosseMed ? ` · bisher +${e.magie.grosseMed}` : ``}`],
            (e.zauber[`Analys Arcanstruktur`] || e.zauber[`Oculus Astralis`]) && [`ana`, `Magieanalyse`, e.magie.analyse && !e.magie.analyse.ende ? `läuft: ${e.magie.analyse.zfp} Punkte` : `Artefakt, Zauber oder Elixier untersuchen`],
            P(e, `Blutmagie`) && [`blutm`, `Blutmagie`, blutVorrat(e) ? `${blutVorrat(e)} AsP aus Blut vorhanden` : `Lebensenergie in AsP umwandeln`],
            P(e, `Ottagaldr`) && [`otta`, `Ottagaldr`, e.magie.otta > 0 ? `noch ${e.magie.otta} Zauber, ${blutVorrat(e)} AsP der Mannschaft` : `Lebenskraft der Schiffsbesatzung nutzen`],
            istBesessener(e) && [`blutg`, `Blutgeist`, e.magie.blutgeist ? e.magie.blutgeist.tier : `Tiergeist aufnehmen und beherrschen`],
          ].filter(Boolean).map(([k, n, s]) =>
            jsx(`button`, {
              class: `item`,
              onClick: () => a(k),
              children: [jsx(`div`, { class: `grow`, children: [jsx(`div`, { class: `t`, children: n }), jsx(`div`, { class: `s`, children: s })] }), Icon.pfeil],
            }, k)),
          jsx(`button`, {
            class: `item`,
            onClick: () => a(`besch`),
            children: [
              jsx(`div`, {
                class: `grow`,
                children: [
                  jsx(`div`, {
                    class: `t`,
                    children: `Beschwörung`,
                  }),
                  jsx(`div`, {
                    class: `s`,
                    children: `Anrufung und Kontrollprobe`,
                  }),
                ],
              }),
              Icon.pfeil,
            ],
          }),
          jsx(`button`, {
            class: `item`,
            onClick: () => a(`werk`),
            children: [
              jsx(`div`, {
                class: `grow`,
                children: [
                  jsx(`div`, {
                    class: `t`,
                    children: `Zauberwerkstatt`,
                  }),
                  jsx(`div`, {
                    class: `s`,
                    children: e.magie.werkstatt
                      ? `Forschung: ${e.magie.werkstatt.zauber}`
                      : `Zauber verändern`,
                  }),
                ],
              }),
              Icon.pfeil,
            ],
          }),
        ],
      }),
      jsx(BindungsKarte, {}),
      jsx(fl, {
        r: o,
        onClose: () => r(null),
      }),
      jsx(ml, {
        open: i === `med`,
        onClose: () => a(``),
      }),
      i === `gmed` && jsx(GrosseMeditation, { open: !0, onClose: () => a(``) }),
      i === `ana` && jsx(MagieAnalyse, { open: !0, onClose: () => a(``) }),
      i === `otta` && jsx(OttaBlatt, { onClose: () => a(``) }),
      i === `blutm` && jsx(BlutmagieBlatt, { open: !0, onClose: () => a(``) }),
      i === `blutg` && jsx(Blutgeist, { open: !0, onClose: () => a(``) }),
      jsx(hl, {
        open: i === `besch`,
        onClose: () => a(``),
      }),
      jsx(gl, {
        open: i === `werk`,
        onClose: () => a(``),
      }),
    ],
  });
}

function vl({ af: e, onClose: t }) {
  aktHeld.value;
  let n = heldWerte.value,
    [r, i] = useState(1),
    [a, o] = useState(null),
    [s, c] = useState(``),
    [l, u] = useState(!1),
    [ausgeloest, setAusgeloest] = useState(!1);
  useEffect(() => {
    e && !e.name && u(!0);
  }, [e?.id]);
  if (!e) return null;
  let d = (t) =>
      heldAendern((n) => t(n.magie.artefakte.find((t) => t.id === e.id))),
    f = a ?? r * e.aspJe;
  return jsx(Sheet, {
    open: !0,
    onClose: () => {
      (c(``), u(!1), o(null));
      let leer = aktHeld.value.magie.artefakte.find((x) => x.id === e.id && !x.name?.trim());
      leer && heldAendern((n) => (n.magie.artefakte = n.magie.artefakte.filter((x) => x.id !== e.id)));
      t();
    },
    children: [
      jsx(`h3`, {
        children: e.name || `Neues Artefakt`,
      }),
      jsx(`div`, {
        class: `small muted`,
        children: [e.art, e.wd && `WD ${e.wd}`, e.notiz]
          .filter(Boolean)
          .join(` · `),
      }),
      l || !e.name
        ? jsx(Fragment, {
            children: [
              jsx(ll, {
                l: `Name`,
                v: e.name,
                set: (e) =>
                  d((t) => {
                    t.name = e;
                  }),
              }),
              jsx(ll, {
                l: `Art / Wirkung`,
                v: e.art,
                set: (e) =>
                  d((t) => {
                    t.art = e;
                  }),
              }),
              // 1.109: wirkender Spruch und seine ZfP* – beim Auslösen wird die Wirkung wie nach einer gelungenen Probe angeboten
              jsx(`div`, { style: `margin-top:10px`, children: [
                jsx(`label`, { class: `fl`, children: [`Wirkender Spruch`, jsx(InfoI, { text: `Zauber, der beim Auslösen wirkt. Hat er eine Wirkung auf Werte, bietet die App sie nach dem Auslösen an – mit den beim Erschaffen erzielten ZfP*.` })] }),
                jsx(`input`, { class: `f`, list: `artefakt-sprueche`, value: e.spruch ?? ``, onInput: (x) => d((t) => { t.spruch = x.target.value; }) }),
                jsx(`datalist`, { id: `artefakt-sprueche`, children: ZAUBER_DATEN.map((z) => jsx(`option`, { value: z.name }, z.name)) }),
              ] }),
              e.spruch && jsx($, { l: `ZfP* des wirkenden Spruchs`, v: e.zfp ?? 0, set: (v) => d((t) => { t.zfp = v; }), min: 0 }),
              jsx($, {
                l: `Ladungen max. (0 = keine Ladungen)`,
                v: e.max,
                set: (e) =>
                  d((t) => {
                    t.max = e;
                  }),
                min: 0,
              }),
              jsx($, {
                l: `Ladungen aktuell`,
                v: e.akt,
                set: (e) =>
                  d((t) => {
                    t.akt = e;
                  }),
                min: 0,
              }),
              jsx($, {
                l: `AsP je Ladung`,
                v: e.aspJe,
                set: (e) =>
                  d((t) => {
                    t.aspJe = e;
                  }),
                min: 0,
              }),
              jsx(ll, {
                l: `Auslösung`,
                v: e.ausl,
                set: (e) =>
                  d((t) => {
                    t.ausl = e;
                  }),
              }),
              jsx(ll, {
                l: `Wirkungsdauer`,
                v: e.wd,
                set: (e) =>
                  d((t) => {
                    t.wd = e;
                  }),
              }),
              jsx(ll, {
                l: `Notiz`,
                v: e.notiz,
                set: (e) =>
                  d((t) => {
                    t.notiz = e;
                  }),
              }),
              jsx(`div`, {
                class: `row`,
                style: `margin-top:16px`,
                children: [
                  jsx(`button`, {
                    class: `btn ton grow gefahr`,
                    onClick: () => {
                      (heldAendern((t) => {
                        t.magie.artefakte = t.magie.artefakte.filter(
                          (t) => t.id !== e.id,
                        );
                      }),
                        sheetSchliessen());
                    },
                    children: `Löschen`,
                  }),
                  jsx(`button`, {
                    class: `btn grow`,
                    disabled: !e.name?.trim(),
                    onClick: () => u(!1),
                    children: `Übernehmen`,
                  }),
                ],
              }),
            ],
          })
        : jsx(Fragment, {
            children: [
              jsx(`div`, {
                style: `font-size:var(--fs-gross);font-weight:600;margin:10px 0`,
                children: [
                  e.akt,
                  jsx(`span`, {
                    class: `muted`,
                    style: `font-size:var(--fs-text);font-weight:400`,
                    children: [e.max > 0 ? ` / ${e.max}` : ``, ` Ladungen`],
                  }),
                ],
              }),
              jsx(`button`, {
                class: `btn block`,
                onClick: () => {
                  if (e.akt <= 0) {
                    c(`${e.name} hat keine Ladung mehr.`);
                    return;
                  }
                  d((e) => {
                    e.akt--;
                  });
                  let t = `${e.name} ausgelöst${e.ausl ? ` (${e.ausl})` : ``}${e.spruch ? `: ${e.spruch}` : ``} – noch ${e.akt === 2 ? `1 Ladung` : `${e.akt - 1} Ladungen`}`;
                  (setAusgeloest(!0), c(t),
                    heldAendern(() => {}, {
                      art: `Artefakt`,
                      text: t,
                    }));
                },
                children: `Ladung auslösen`,
              }),
              ausgeloest && e.spruch && jsx(ZielSenden, { name: e.spruch, wirkung: zauberDaten.get(e.spruch)?.wirkung ?? ``, wd: zauberDaten.get(e.spruch)?.wd ?? ``, p: e.zfp ?? 0, w: e.zfp ?? 0 }),
              ausgeloest && e.spruch && EFFEKT_KATALOG[e.spruch] && jsx(`div`, { class: `wirkung-block`, style: `margin-top:10px`, children: jsx(KatalogWirkung, { wk: { name: e.spruch, p: e.zfp ?? 0, k: `ZfP*` }, zfw: e.zfp ?? 0, bezahlt: !0 }) }),
              ausgeloest && e.spruch && !EFFEKT_KATALOG[e.spruch] && jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: `${e.spruch}: ${zauberDaten.get(e.spruch)?.wirkung ?? `Wirkung laut Buch`} (ZfP* ${e.zfp ?? 0})` }),
              /einmalig/i.test(`${e.art} ${e.notiz}`) ? jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: `Einmaliger Spruchspeicher: lässt sich nicht wieder aufladen (WdA).` }) :
              jsx(`div`, {
                class: `card`,
                style: `background:var(--surface2);box-shadow:none`,
                children: [
                  jsx(`div`, {
                    class: `small muted`,
                    children: `Aufladen (AsP werden abgezogen)`,
                  }),
                  jsx($, {
                    l: `Ladungen`,
                    v: r,
                    set: (e) => {
                      (i(e), o(null));
                    },
                    min: 1,
                  }),
                  jsx($, {
                    l: `AsP-Kosten`,
                    v: f,
                    set: o,
                    min: 0,
                  }),
                  jsx(`button`, {
                    class: `btn block ton`,
                    style: `margin-top:10px`,
                    onClick: () => {
                      let t = r;
                      if (
                        (e.max > 0 && e.akt + t > e.max && (t = e.max - e.akt),
                        t <= 0)
                      )
                        return;
                      if (f > n.asp) {
                        c(`Nicht genug AsP (${n.asp}).`);
                        return;
                      }
                      let i = za(e.akt, e.max);
                      i.ok
                        ? (heldAendern(
                            (n) => {
                              (f > 0 && J(n, `asp`, -f, !0),
                                (n.magie.artefakte.find(
                                  (t) => t.id === e.id,
                                ).akt += t));
                            },
                            {
                              art: `Artefakt`,
                              text: `${e.name}: +${t === 1 ? `1 Ladung` : `${t} Ladungen`}, −${f} AsP`,
                            },
                          ),
                          c(
                            `${i.text ? i.text + ` ` : ``}+${t === 1 ? `1 Ladung` : `${t} Ladungen`}, −${f} AsP`,
                          ))
                        : (c(i.text),
                          heldAendern(() => {}, {
                            art: `Artefakt`,
                            text: `${e.name}: ${i.text}`,
                          }));
                    },
                    children: `Aufladen`,
                  }),
                ],
              }),
              e.max > 0 &&
                jsx(`button`, {
                  class: `btn txt`,
                  onClick: () =>
                    d((e) => {
                      e.akt = e.max;
                    }),
                  children: `Ladungen auf Maximum setzen (ohne AsP)`,
                }),
              s &&
                jsx(`div`, {
                  class: `hinweis`,
                  children: s,
                }),
              jsx(`div`, {
                class: `row`,
                style: `margin-top:10px`,
                children: [
                  jsx(`button`, {
                    class: `btn ton`,
                    "aria-label": `Bearbeiten`,
                    onClick: () => u(!0),
                    children: Icon.stift,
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
    ],
  });
}

function yl({ open: e, onClose: t }) {
  let n = aktHeld.value,
    r = heldWerte.value,
    [i, a] = useState(``),
    [o, s] = useState(Ha()),
    [c, l] = useState(null),
    [u, d] = useState(null),
    [f, p] = useState(0),
    [m, h] = useState(``);
  if (!e) return null;
  let g = Ua(n),
    _ = g ? n.zauber[g.name] : void 0,
    v = _?.zfw ?? 0,
    y = Wa(n, v, o),
    b = (e) => (t) =>
      s({
        ...o,
        [e]: t,
      }),
    x = () => {
      (l(null), d(null), h(``), t());
    },
    S = () => {
      if (!g || !_) return;
      if (r.asp < 10) {
        d({
          titel: `ARCANOVI`,
          ok: !1,
          text: `Nicht genug AsP für eine ARCANOVI-Probe (10).`,
          wuerfel: [],
          schritte: [],
        });
        return;
      }
      let e = c ?? {
          proben: 0,
          summe: 0,
          fehl: 0,
          aspA: 0,
          ende: ``,
        },
        t = va(n, r, g.name, {
          mod: y.m,
        }),
        i = Math.min(t.punkte ?? 0, 2 * v),
        a = {
          proben: e.proben + 1,
          summe: e.summe + (t.ok ? i : 0),
          fehl: t.ok ? 0 : e.fehl + 1,
          aspA: e.aspA + 10,
          ende: ``,
        };
      (a.fehl >= 3
        ? (a.ende = `verdorben`)
        : a.summe >= y.noetig && (a.ende = `fertig`),
        (t.text = `ARCANOVI Probe ${a.proben}: ${t.text} – ${a.summe} / ${y.noetig} ZfP*${a.fehl ? ` (${anz(a.fehl, `Fehlschlag`, `Fehlschläge`)} in Folge)` : ``}${a.ende === `verdorben` ? ` – drei misslungene Proben hintereinander: das Artefakt ist verdorben (WdA S. 80).` : ``}`),
        heldAendern(
          (e) => {
            J(e, `asp`, -10, !0);
          },
          {
            art: `Artefakt`,
            text: t.text,
          },
        ),
        l(a),
        d(t),
        (letzterWurf.value = t));
    };
  return jsx(Sheet, {
    open: !0,
    onClose: x,
    children: [
      jsx(`h3`, {
        children: `Artefakt erschaffen`,
      }),
      jsx(`div`, {
        class: `small muted`,
        children: [
          `ARCANOVI nach Wege der Alchimie S. 77–86`,
          g ? ` · ZfW ${_ ? v : `nicht gelernt`}` : ``,
        ],
      }),
      _
        ? m
          ? jsx(Fragment, {
              children: [
                jsx(`div`, {
                  class: `hinweis`,
                  children: m,
                }),
                jsx(`button`, {
                  class: `btn block`,
                  onClick: sheetSchliessen,
                  children: `Fertig`,
                }),
              ],
            })
          : c
            ? jsx(Fragment, {
                children: [
                  jsx(`div`, {
                    class: `card`,
                    style: `background:var(--surface2);box-shadow:none`,
                    children: [
                      jsx(`b`, {
                        children: i,
                      }),
                      ` · `,
                      c.summe,
                      ` / `,
                      y.noetig,
                      ` ZfP* nach `,
                      anz(c.proben, `Probe`, `Proben`),
                      ` · `,
                      c.aspA,
                      ` AsP`,
                    ],
                  }),
                  u &&
                    jsx(WurfErgebnis, {
                      e: u,
                      kompakt: !0,
                    }),
                  c.ende === `` &&
                    jsx(`button`, {
                      class: `btn block`,
                      style: `margin-top:10px`,
                      onClick: S,
                      children: `Weitere Probe (10 AsP)`,
                    }),
                  c.ende === `verdorben` &&
                    jsx(`button`, {
                      class: `btn block`,
                      style: `margin-top:10px`,
                      onClick: sheetSchliessen,
                      children: `Schließen`,
                    }),
                  c.ende === `fertig` &&
                    jsx(Fragment, {
                      children: [
                        jsx(`div`, {
                          class: `hinweis`,
                          children: [
                            `Matrix fertig; überzählige ZfP*: `,
                            c.summe - y.noetig,
                            v >= 12
                              ? ` (ab ZfW 12: je 1 ZfP* = 1 Punkt Erleichterung für Wirkende Sprüche)`
                              : ``,
                            `. Jetzt bis zum nächsten Sonnenaufgang die Wirkenden Sprüche sprechen (je Probe +2).`,
                          ],
                        }),
                        jsx($, {
                          l: `AsP-Kosten aller gelungenen Wirkenden Sprüche`,
                          v: f,
                          set: p,
                          min: 0,
                        }),
                        jsx(`button`, {
                          class: `btn block`,
                          style: `margin-top:12px`,
                          onClick: () => {
                            let e = Ba.find((e) => e.k === o.kat),
                              t = c.aspA + f,
                              { pasp: n, zusatz: r } = Ga(o.kat, y.teiler, t),
                              a = `Artefakt ${i} (${y.katTxt}) erschaffen: Gesamtkosten ${t} AsP → ${n} permanente AsP (1/${y.teiler}${r ? `, +1W3 = ${r}` : ``})`;
                            (heldAendern(
                              (t) => {
                                ((t.magie.aspPerm += n),
                                  t.magie.artefakte.push({
                                    id: Rn(),
                                    name: i,
                                    art:
                                      y.katTxt +
                                      (o.kat === 6
                                        ? ``
                                        : `, ${anz(o.n, `wirkender Spruch`, `wirkende Sprüche`)}`),
                                    max: o.kat <= 2 ? o.ladungen : 0,
                                    akt: o.kat <= 2 ? o.ladungen : 0,
                                    aspJe: 0,
                                    ausl:
                                      Va.find(([e]) => e === o.ausl)?.[1] ?? ``,
                                    wd: ``,
                                    notiz: e.name,
                                  }));
                              },
                              {
                                art: `Artefakt`,
                                text: a,
                              },
                            ),
                              h(a));
                          },
                          children: `Permanente AsP buchen und Artefakt eintragen`,
                        }),
                      ],
                    }),
                ],
              })
            : jsx(Fragment, {
                children: [
                  jsx(ll, {
                    l: `Name des Artefakts`,
                    v: i,
                    set: a,
                  }),
                  jsx(`label`, {
                    class: `fl`,
                    children: `Kategorie`,
                  }),
                  jsx(`select`, {
                    class: `f`,
                    value: o.kat,
                    onChange: (e) => b(`kat`)(Number(e.target.value)),
                    children: Ba.map((e) =>
                      jsx(
                        `option`,
                        {
                          value: e.k,
                          children: [e.name, ` (`, e.info, `)`],
                        },
                        e.k,
                      ),
                    ),
                  }),
                  o.kat === 3 &&
                    jsx(Fragment, {
                      children: [
                        jsx(`label`, {
                          class: `fl`,
                          children: `Anwendungsintervall`,
                        }),
                        jsx(G, {
                          value: String(o.intervall),
                          options: [
                            [`1`, `Jahr`],
                            [`2`, `Monat`],
                            [`3`, `Woche`],
                            [`4`, `Tag`],
                          ],
                          onChange: (e) => b(`intervall`)(Number(e)),
                        }),
                        jsx($, {
                          l: `Anwendungen je Intervall (jede weitere +1)`,
                          v: o.proIntervall,
                          set: b(`proIntervall`),
                          min: 1,
                        }),
                      ],
                    }),
                  (o.kat === 4 || o.kat === 5) &&
                    jsx(Fragment, {
                      children: [
                        jsx(`label`, {
                          class: `fl`,
                          children: `Stabilität der Schablone`,
                        }),
                        jsx(G, {
                          value: String(o.stabil),
                          options: [
                            [`1`, `labil`],
                            [`2`, `stabil`],
                            [`3`, `sehr st.`],
                            [`4`, `unempf.`],
                          ],
                          onChange: (e) => b(`stabil`)(Number(e)),
                        }),
                      ],
                    }),
                  o.kat === 5 &&
                    jsx(cl, {
                      t: `Merkmalstalisman`,
                      s: `+2, pAsP 1/15`,
                      children: jsx(SchalterFeld, {
                        checked: o.merkmal,
                        onChange: (e) =>
                          s({
                            ...o,
                            merkmal: e,
                          }),
                      }),
                    }),
                  o.kat === 6
                    ? jsx($, {
                        l: `Benötigte ZfP* für den Kraftspeicher (WdA S. 89f.)`,
                        v: o.kraftZfP,
                        set: b(`kraftZfP`),
                        min: 1,
                      })
                    : jsx(Fragment, {
                        children: [
                          jsx($, {
                            l: `Wirkende Sprüche (höchstens ${Math.floor(v / 2)})`,
                            v: o.n,
                            set: b(`n`),
                            min: 1,
                          }),
                          jsx($, {
                            l: `davon Komplexität B oder C`,
                            v: o.b,
                            set: b(`b`),
                            min: 0,
                          }),
                          jsx($, {
                            l: `davon Komplexität D oder E`,
                            v: o.de,
                            set: b(`de`),
                            min: 0,
                          }),
                          jsx($, {
                            l: `davon Komplexität F oder höher`,
                            v: o.f,
                            set: b(`f`),
                            min: 0,
                          }),
                          o.kat <= 2 &&
                            jsx($, {
                              l: `Anzahl der Ladungen`,
                              v: o.ladungen,
                              set: b(`ladungen`),
                              min: 1,
                            }),
                          jsx($, {
                            l: `Stapeleffekt: gestapelte Zauber (0, 2, 3 …)`,
                            v: o.stapel,
                            set: b(`stapel`),
                            min: 0,
                          }),
                        ],
                      }),
                  jsx(`label`, {
                    class: `fl`,
                    children: `Auslöser (WdA S. 82)`,
                  }),
                  jsx(`select`, {
                    class: `f`,
                    value: o.ausl,
                    onChange: (e) => b(`ausl`)(Number(e.target.value)),
                    children: Va.map(([e, t]) =>
                      jsx(
                        `option`,
                        {
                          value: e,
                          children: [`+`, e, `: `, t],
                        },
                        e,
                      ),
                    ),
                  }),
                  jsx($, {
                    l: `Variationen des Auslösers`,
                    v: o.variation,
                    set: b(`variation`),
                    min: 0,
                  }),
                  jsx($, {
                    l: `Material und Form (− = Erleichterung)`,
                    v: o.material,
                    set: b(`material`),
                  }),
                  jsx(`div`, {
                    class: `card`,
                    style: `background:var(--surface2);box-shadow:none`,
                    children: [
                      jsx(`div`, {
                        children: [
                          `Benötigte ZfP*: `,
                          jsx(`b`, {
                            children: y.noetig,
                          }),
                          ` · ARCANOVI-Probe `,
                          jsx(`b`, {
                            children: mitVorzeichen(y.m),
                          }),
                        ],
                      }),
                      jsx(`div`, {
                        class: `small muted`,
                        children: [
                          `Je Probe 10 AsP und höchstens `,
                          2 * v,
                          ` ZfP*; drei misslungene Proben hintereinander verderben das Artefakt. Zeitbedarf mindestens `,
                          Math.floor((y.noetig + 1) / 2),
                          ` Zeiteinheiten.`,
                        ],
                      }),
                    ],
                  }),
                  y.fehler &&
                    jsx(`div`, {
                      class: `hinweis`,
                      children: y.fehler,
                    }),
                  jsx(`button`, {
                    class: `btn block`,
                    style: `margin-top:12px`,
                    disabled: !i || !!y.fehler,
                    onClick: S,
                    children: `Erste ARCANOVI-Probe (10 AsP)`,
                  }),
                ],
              })
        : jsx(`div`, {
            class: `hinweis`,
            children: `ARCANOVI ist nicht gelernt.`,
          }),
    ],
  });
}

function bl() {
  let e = aktHeld.value,
    [t, n] = useState(null),
    [r, i] = useState(!1),
    a = e.magie.artefakte.find((e) => e.id === t) ?? null;
  return jsx(Fragment, {
    children: [
      jsx(`div`, {
        style: `height:10px`,
      }),
      e.magie.artefakte.length === 0 &&
        jsx(`div`, {
          class: `leer`,
          children: `Noch keine Artefakte.`,
        }),
      jsx(`div`, {
        class: `list`,
        children: [
          e.magie.artefakte.map((e) =>
            jsx(
              `button`,
              {
                class: `item`,
                onClick: () => n(e.id),
                children: [
                  jsx(`div`, {
                    class: `grow`,
                    children: [
                      jsx(`div`, {
                        class: `t`,
                        children: e.name || `Unbenannt`,
                      }),
                      jsx(`div`, {
                        class: `s`,
                        children: [e.art, e.ausl].filter(Boolean).join(` · `),
                      }),
                    ],
                  }),
                  jsx(`span`, {
                    class: `wert`,
                    children:
                      e.max > 0 || e.akt > 0
                        ? `${e.akt}${e.max > 0 ? `/` + e.max : ``}`
                        : ``,
                  }),
                ],
              },
              e.id,
            ),
          ),
          jsx(`button`, {
            class: `item`,
            onClick: () => {
              let e = Rn();
              (heldAendern((t) => {
                t.magie.artefakte.push({
                  id: e,
                  name: ``,
                  art: ``,
                  max: 0,
                  akt: 0,
                  aspJe: 0,
                  ausl: ``,
                  wd: ``,
                  notiz: ``,
                });
              }),
                n(e));
            },
            children: jsx(`span`, {
              class: `grow t`,
              style: `color:var(--text);font-weight:600`,
              children: `+ Artefakt eintragen`,
            }),
          }),
        ],
      }),
      jsx(`button`, {
        class: `btn block ton`,
        style: `margin-top:14px`,
        onClick: () => i(!0),
        children: `Artefakt erschaffen (ARCANOVI) …`,
      }),
      jsx(vl, {
        af: a,
        onClose: () => n(null),
      }),
      jsx(yl, {
        open: r,
        onClose: () => i(!1),
      }),
    ],
  });
}

// Schnelles Steigern/Senken um eine Stufe mit AP-Buchung (v. a. in der Erschaffung)
function paketMin(e, t, n) {
  let r = t === `tal` ? e.talente[n] : t === `kt` ? e.kampf.talente[n] : t === `zau` ? e.zauber[n] : null;
  return r?.pk ?? (t === `tal` && talentDaten.get(n)?.basis ? 0 : null);
}

function schnellSchritt(e, t, n) {
  let r = aktHeld.value,
    i = heldWerte.value,
    a = Po(r, i, e, t);
  if (n) {
    let n = { stufen: 1, verschiebung: a.vorschlag, seEinsatz: 0, lern: 0, lehren: 10 },
      o = Fo(r, i, a, n);
    if (o.fehler) return o.fehler;
    if (a.unfaehig && !r.ers.fertig) return `Unfähigkeit: bei der Erschaffung nicht steigerbar (WdH).`;
    let s = Js(r, i);
    if (o.kosten > s) return `Nicht genug ${r.ers.fertig ? `AP` : `Talent-AP`} (${s}).`;
    heldAendern((e) => Io(e, a, o, n, Math.floor((o.neu - (a.wert ?? 0) + 1) / 2)), {
      art: `Steigerung`,
      text: `${o.text}; −${o.kosten} AP`,
    });
    return ``;
  }
  let o = paketMin(r, e, t);
  if (a.wert === null || (o !== null && a.wert <= o))
    return o !== null && a.wert !== null ? `Unter ${o} geht nicht – so viel bringen Rasse, Kultur oder Profession mit.` : `Nicht aktiviert.`;
  let s = Lo(r, a);
  if (s.fehler) return s.fehler;
  heldAendern((e) => Ro(e, a, s, !1), { art: `Senkung`, text: `${s.text}` });
  return ``;
}

export {
  EigenschaftsTasten,
  EnergieKarte,
  WundenKarte,
  ProbenListe,
  Bc,
  nutzLesen,
  nutzZaehlen,
  favIst,
  favUmschalten,
  probeEintrag,
  AlleWundenWeg,
  IcFigur,
  WundEffekte,
  HudZustand,
  HudWerte,
  HudProben,
  StatusSeite,
  KampfwerteKarte,
  Uc,
  Wc,
  kontoStatus,
  AvatarMitStatus,
  Avatar,
  qc,
  Jc,
  Yc,
  Xc,
  Zc,
  Qc,
  $c,
  el,
  tl,
  nl,
  il,
  ausgeblendeteBereiche,
  cl,
  $,
  ll,
  dl,
  fl,
  pl,
  ml,
  hl,
  gl,
  _l,
  vl,
  yl,
  bl,
  paketMin,
  schnellSchritt,
};
