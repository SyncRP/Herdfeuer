import { kopieren } from './einmal.js';
// Herdfeuer – Oberfläche: konto (seit 1.93.4 aus app.js ausgelagert)
import { leitSF, sfErsPreis } from '../kern/werte.js';
import { mz } from '../zeichen.js';
import { RITUALE } from '../daten/rituale.js';
import {
  Dd,
  Dp,
  Ep,
  FIREBASE_REGELN,
  Fragment,
  Gd,
  Gf,
  LEISTE_ALLE,
  LEISTE_KEY,
  LEISTE_STANDARD,
  Lp,
  Mp,
  Nd,
  Od,
  Tp,
  Ve,
  ZUSATZ_SICHTEN,
  aktHeld,
  alleHelden,
  anmeldung,
  ap,
  appModus,
  bearbeitenModus,
  dp,
  effektAusfuehren,
  farbModus,
  firebaseKonfig,
  fp,
  heldAendern,
  heldWerte,
  istDunkel,
  jsx,
  kp,
  leiste,
  pp,
  qf,
  sheetSchliessen,
  useEffect,
  useState,
  vp,
  wdhFarbenHolen,
  wp,
  zeigeMeldung,
  zusatzSichten,
} from '../app.js';
import {
  $t,
  Qt,
  or,
  sfAP,
  sfVerbilligt,
} from '../kern/werte.js';
import {
  FarbLegende,
  G,
  Klappkarte,
  Or,
  SchalterFeld,
  Sheet,
  Suchfeld,
  Zaehler,
  sfFarbe,
  sfPruefen,
  vnFarbe,
  WikiLink,
  InfoI,
} from './bausteine.js';
import {
  Ls,
  sfZielSetzen,
} from './held.js';
import {
  mitHelden,
  nHelden,
} from './karte.js';
import {
  $d,
  Bd,
  Hd,
  Rd,
  Vd,
  Zd,
  ld,
  od,
  zd,
} from './party.js';

function Kf(e) {
  ((Gf.value = e), localStorage.setItem(`dsa41.cloud.auto`, e ? `1` : `0`));
}

function op() {
  if (!ap()) throw Error(`Bitte zuerst mit E-Mail anmelden.`);
  return new Gd(firebaseKonfig.value.databaseURL, () => Hd(!1));
}

async function mp(anlass, datenJson) {
  // 1.90: anlass/datenJson für den Sicherungspunkt „vor Update“
  let e = op(),
    t = anmeldung.value.uid,
    n = Date.now(),
    liste = datenJson ? JSON.parse(datenJson) : alleHelden.value,
    r = {
      t: n,
      anzahl: liste.length,
      namen: liste
        .map((e) => e.name)
        .join(`, `)
        .slice(0, 200),
      geraet: pp(),
      ...(anlass ? { anlass } : {}),
    };
  (await e.setzen(`users/${t}/sicherungen/${n}`, {
    daten: datenJson ?? JSON.stringify(alleHelden.value),
  }),
    await e.setzen(`users/${t}/sicherungsliste/${n}`, r));
  let i = await hp();
  for (let n of i.slice(fp))
    (await e.setzen(`users/${t}/sicherungen/${n.t}`, null),
      await e.setzen(`users/${t}/sicherungsliste/${n.t}`, null));
  return r;
}

async function hp() {
  let e = op(),
    t = anmeldung.value.uid,
    n = (await e.lesen(`users/${t}/sicherungsliste`)) ?? {};
  return Object.values(n).sort((e, t) => t.t - e.t);
}

async function gp(e) {
  let t = op(),
    n = anmeldung.value.uid,
    r = await t.lesen(`users/${n}/sicherungen/${e}`);
  if (!r?.daten) throw Error(`Sicherung nicht gefunden.`);
  let i = JSON.parse(r.daten).map(or),
    a = Date.now();
  return (
    i.forEach((e, t) => {
      e.geaendert = a + t;
    }),
    Or(i, `ersetzen`),
    i.length
  );
}

async function _p(e) {
  let t = op(),
    n = anmeldung.value.uid;
  (await t.setzen(`users/${n}/sicherungen/${e}`, null),
    await t.setzen(`users/${n}/sicherungsliste/${e}`, null));
}

function yp({ eingebettet = !1 } = {}) {
  let [e, t] = useState(``),
    [n, r] = useState(!1),
    [i, a] = useState(!1),
    o = firebaseKonfig.value,
    s = od(e);
  return jsx(`div`, {
    class: eingebettet ? `` : `card`,
    children: [
      jsx(`div`, {
        class: `row`,
        children: [
          jsx(`div`, {
            class: `grow`,
            children: [
              !eingebettet && jsx(`b`, {
                children: `Server`,
              }),
              jsx(`div`, {
                class: `small muted`,
                children: o
                  ? `Firebase-Projekt „${o.projectId}“`
                  : `Noch kein Server – Helden liegen nur auf diesem Gerät.`,
              }),
            ],
          }),
          o &&
            jsx(`button`, {
              class: `btn ton`,
              onClick: () => r(!n),
              children: n ? `Schließen` : `Ändern`,
            }),
        ],
      }),
      !o &&
        jsx(`p`, {
          class: `small muted`,
          children: [
            `Spieler: einfach den QR-Code des Meisters unter Mehr → Party scannen, dann ist alles eingetragen.`,
            jsx(`br`, {}),
            `Meister: Server mit dem Assistenten einrichten.`,
          ],
        }),
      jsx(`div`, {
        class: `server-knoepfe`,
        children: [
          jsx(`button`, {
            class: `btn ton`,
            onClick: () => a(!0),
            children: o
              ? `Assistent / Verbindungstest`
              : `Server einrichten (Assistent für den Meister)`,
          }),
          appModus.value === `meister` && jsx(Zd, { text: FIREBASE_REGELN, label: `Server-Regeln kopieren` }),
        ],
      }),
      appModus.value === `meister` &&
        jsx(`div`, {
          class: `small muted`,
          style: `margin-top:6px`,
          children: `Regeln einfügen: Firebase-Konsole → Realtime Database → Regeln → alles ersetzen → Veröffentlichen. Zuletzt geändert in Version 1.158 (Heilung für Mitspieler, verdeckte Proben).`,
        }),
      jsx($d, {
        open: i,
        onClose: () => a(!1),
      }),
      n &&
        jsx(Fragment, {
          children: [
            jsx(`details`, {
              style: `margin-top:10px`,
              children: [
                jsx(`summary`, {
                  class: `small`,
                  children: [
                    jsx(`b`, {
                      children: `So richtest du den Server einmalig ein`,
                    }),
                    ` (Meister, ca. 10 Minuten)`,
                  ],
                }),
                jsx(`ol`, {
                  class: `small`,
                  style: `padding-left:18px;margin:6px 0`,
                  children: [
                    jsx(`li`, {
                      children: [
                        `console.firebase.google.com → „Projekt erstellen“, z. B. `,
                        jsx(`b`, {
                          children: `Herdfeuer`,
                        }),
                        ` (Google Analytics nicht nötig)`,
                      ],
                    }),
                    jsx(`li`, {
                      children: [
                        jsx(`b`, {
                          children: `Datenbanken und Speicher → Realtime Database`,
                        }),
                        ` → Datenbank erstellen → Standort `,
                        jsx(`b`, {
                          children: `Belgien (europe-west1)`,
                        }),
                        ` → „Im gesperrten Modus starten“`,
                      ],
                    }),
                    jsx(`li`, {
                      children: [
                        `Realtime Database → Reiter `,
                        jsx(`b`, {
                          children: `Regeln`,
                        }),
                        ` → den Text unten einfügen → Veröffentlichen`,
                      ],
                    }),
                    jsx(`li`, {
                      children: [
                        jsx(`b`, {
                          children: `Sicherheit → Authentication`,
                        }),
                        ` → Jetzt starten → Reiter Anmeldemethode: `,
                        jsx(`b`, {
                          children: `Anonym`,
                        }),
                        ` und `,
                        jsx(`b`, {
                          children: `E-Mail/Passwort`,
                        }),
                        ` aktivieren`,
                      ],
                    }),
                    jsx(`li`, {
                      children: [
                        `Authentication → Reiter Einstellungen → `,
                        jsx(`b`, {
                          children: `Autorisierte Domains`,
                        }),
                        ` → die Adresse der App ergänzen (z. B. `,
                        jsx(`b`, {
                          children: location.hostname,
                        }),
                        `)`,
                      ],
                    }),
                    jsx(`li`, {
                      children: [
                        jsx(`b`, {
                          children: `Einstellungen → Allgemein`,
                        }),
                        ` → ganz unten „Meine Apps“ → Web-Symbol (</>) → App registrieren (ohne Hosting) → den Block `,
                        jsx(`code`, {
                          children: [`const firebaseConfig = `, `{…}`],
                        }),
                        ` kopieren und hier einfügen`,
                      ],
                    }),
                  ],
                }),
                jsx(`label`, {
                  class: `fl`,
                  children: `Regeln für die Datenbank`,
                }),
                jsx(`textarea`, {
                  class: `f`,
                  readOnly: !0,
                  rows: 7,
                  style: `font-family:monospace;font-size:var(--fs-mini)`,
                  value: FIREBASE_REGELN,
                  onFocus: (e) => e.target.select(),
                }),
                jsx(`button`, {
                  class: `btn ton`,
                  style: `margin-top:6px`,
                  onClick: () =>
                    kopieren(FIREBASE_REGELN),
                  children: `Regeln kopieren`,
                }),
              ],
            }),
            jsx(`label`, {
              class: `fl`,
              children: `Firebase-Konfiguration (aus der Konsole einfügen)`,
            }),
            jsx(`textarea`, {
              class: `f`,
              rows: 6,
              placeholder: `const firebaseConfig = {
  apiKey: "AIza…",
  authDomain: "…",
  databaseURL: "https://…",
  projectId: "…",
  …
};`,
              value: e,
              onInput: (e) => t(e.target.value),
              style: `font-family:monospace;font-size:var(--fs-hinweis)`,
            }),
            e &&
              !s &&
              jsx(`div`, {
                class: `hinweis`,
                children: `Darin fehlen apiKey oder databaseURL. Ist die Realtime Database schon angelegt? Dann steht databaseURL im Block.`,
              }),
            s &&
              jsx(`div`, {
                class: `small muted`,
                style: `margin-top:6px`,
                children: [
                  `Erkannt: Projekt `,
                  s.projectId,
                  ` · `,
                  s.databaseURL.replace(`https://`, ``),
                ],
              }),
            jsx(`div`, {
              class: `row`,
              style: `margin-top:10px`,
              children: [
                o &&
                  jsx(`button`, {
                    class: `btn ton grow gefahr`,
                    onClick: () => {
                      confirm(
                        `Server entfernen? Die Helden auf diesem Gerät bleiben erhalten.`,
                      ) && (ld(null), r(!0));
                    },
                    children: `Server entfernen`,
                  }),
                jsx(`button`, {
                  class: `btn grow`,
                  disabled: !s,
                  onClick: () => {
                    (ld(s), t(``), r(!1));
                  },
                  children: `Übernehmen`,
                }),
              ],
            }),
            jsx(`p`, {
              class: `small muted`,
              children: `Diese Werte sind nicht geheim – geschützt wird über die Anmeldung und die Regeln. Alle Mitspieler tragen denselben Block ein (z. B. per Messenger schicken).`,
            }),
          ],
        }),
    ],
  });
}

function bp() {
  let [e, t] = useState(`login`),
    [n, r] = useState(``),
    [i, a] = useState(``),
    [o, s] = useState(``),
    [c, l] = useState(``),
    [u, d] = useState(``),
    [f, p] = useState(!1),
    m = async (e, t = ``) => {
      (l(``), d(``), p(!0));
      try {
        (await e(), t && d(t));
      } catch (e) {
        l(Nd(e));
      } finally {
        p(!1);
      }
    };
  return jsx(`div`, {
    class: `card`,
    children: [
      jsx(`h2`, {
        children: [`Anmelden`, jsx(InfoI, { text: `Mit einem Konto werden deine Helden online gespeichert. Auf einem neuen Handy meldest du dich einfach an – die Helden sind wieder da.` })],
      }),

      jsx(G, {
        value: e,
        options: [
          [`login`, `Anmelden`],
          [`neu`, `Neues Konto`],
        ],
        onChange: t,
      }),
      e === `neu` &&
        jsx(Fragment, {
          children: [
            jsx(`label`, {
              class: `fl`,
              children: `Anzeigename`,
            }),
            jsx(`div`, { class: `small muted`, style: `margin:-2px 0 6px`, children: `Dein Spitzname – so sehen dich die anderen in der Party (z. B. „Spieler: Tom“). Nicht der Name deines Helden.` }),
            jsx(`input`, {
              class: `f`,
              autoComplete: `nickname`,
              placeholder: `z. B. Tom`,
              value: o,
              onInput: (e) => s(e.target.value),
            }),
          ],
        }),
      jsx(`label`, {
        class: `fl`,
        children: `E-Mail`,
      }),
      jsx(`input`, {
        class: `f`,
        type: `email`,
        autoComplete: `email`,
        value: n,
        onInput: (e) => r(e.target.value),
      }),
      jsx(`label`, {
        class: `fl`,
        children: [`Passwort`, e === `neu` ? ` (mind. 6 Zeichen)` : ``],
      }),
      jsx(`input`, {
        class: `f`,
        type: `password`,
        autoComplete: e === `neu` ? `new-password` : `current-password`,
        value: i,
        onInput: (e) => a(e.target.value),
      }),
      jsx(`button`, {
        class: `btn block`,
        style: `margin-top:12px`,
        disabled: f || !n || !i,
        onClick: () => m(() => (e === `neu` ? zd(n, i, o) : Rd(n, i))),
        children: e === `neu` ? `Konto anlegen` : `Anmelden`,
      }),
      e === `login` &&
        jsx(`button`, {
          class: `btn txt block`,
          disabled: f,
          onClick: () =>
            n
              ? m(
                  () => Bd(n),
                  `Wir haben dir eine E-Mail zum Zurücksetzen geschickt.`,
                )
              : l(`Bitte zuerst die E-Mail-Adresse eintragen.`),
          children: `Passwort vergessen?`,
        }),
      (c || Od.value) &&
        jsx(`div`, {
          class: `hinweis`,
          children: c || Od.value,
        }),
      u &&
        jsx(`div`, {
          class: `hinweis`,
          children: u,
        }),
    ],
  });
}

function xp() {
  let e = anmeldung.value,
    t = qf.value,
    [n, r] = useState(null),
    [i, a] = useState(``),
    [o, s] = useState(``),
    [c, l] = useState(!1),
    u = () =>
      hp()
        .then(r)
        .catch((e) => a(Nd(e)));
  useEffect(() => {
    u();
  }, [e.uid]);
  let d = async (e) => {
      (a(``), s(``), l(!0));
      try {
        let t = await e();
        t && s(t);
      } catch (e) {
        a(Nd(e));
      } finally {
        l(!1);
      }
    },
    f =
      t.s === `ok`
        ? `abgeglichen ${t.zuletzt ? vp(t.zuletzt) : ``}`
        : t.s === `verbinde`
          ? `verbinde …${t.text ? ` (${t.text})` : ``}`
          : t.s === `fehler`
            ? `Fehler: ${t.text ?? ``}`
            : `aus`;
  return jsx(Fragment, {
    children: [
      jsx(`div`, {
        class: `card`,
        children: jsx(`div`, {
          class: `row`,
          children: [
            jsx(`div`, {
              class: `grow`,
              children: [
                jsx(`b`, {
                  children: e.name || e.email,
                }),
                jsx(`div`, {
                  class: `small muted`,
                  children: [
                    e.email,
                    e.anbieter === `google.com` ? ` · Google` : ` · E-Mail`,
                  ],
                }),
              ],
            }),
            jsx(`button`, {
              class: `btn ton`,
              onClick: () => {
                confirm(
                  `Abmelden? Die Helden bleiben auf diesem Gerät gespeichert.`,
                ) && Vd();
              },
              children: `Abmelden`,
            }),
          ],
        }),
      }),
      jsx(`div`, {
        class: `card`,
        children: [
          jsx(`div`, {
            class: `row`,
            children: [
              jsx(`div`, {
                class: `grow`,
                children: [
                  jsx(`b`, {
                    children: [`Automatisch online speichern`, jsx(InfoI, { text: `Jede Änderung geht in den Online-Speicher; andere angemeldete Geräte bekommen sie sofort. Bei gleichzeitigen Änderungen gewinnt die neuere.` })],
                  }),
                ],
              }),
              jsx(SchalterFeld, {
                checked: Gf.value,
                onChange: Kf,
                label: `Automatisch online speichern`,
              }),
            ],
          }),
          jsx(`div`, {
            class: `small`,
            style: `margin-top:8px`,
            children: [
              jsx(`span`, {
                style: {
                  display: `inline-block`,
                  width: `9px`,
                  height: `9px`,
                  borderRadius: `50%`,
                  marginRight: `6px`,
                  background:
                    t.s === `ok`
                      ? `var(--ok)`
                      : t.s === `fehler`
                        ? `var(--bad)`
                        : `var(--warn)`,
                },
              }),
              f,
            ],
          }),
          jsx(`button`, {
            class: `btn ton block`,
            style: `margin-top:10px`,
            disabled: c,
            onClick: () =>
              d(
                async () => (
                  await dp(),
                  `${nHelden(alleHelden.value.length)} abgeglichen.`
                ),
              ),
            children: `Jetzt abgleichen`,
          }),
        ],
      }),
      jsx(`div`, {
        class: `card`,
        children: [
          jsx(`h2`, {
            children: [`Sicherungspunkte`, jsx(InfoI, { text: `Ein Sicherungspunkt hält den Stand aller Helden fest (die letzten 20 bleiben). Wiederherstellen ersetzt die Helden aus der Sicherung durch deren damaligen Stand; das wird danach auf alle Geräte übernommen.` })],
          }),
          jsx(`button`, {
            class: `btn block`,
            disabled: c,
            onClick: () =>
              d(async () => {
                let e = await mp();
                return (
                  await u(),
                  `Sicherung ${mitHelden(e.anzahl)} erstellt.`
                );
              }),
            children: `Sicherungspunkt erstellen`,
          }),
          n &&
            n.length === 0 &&
            jsx(`div`, {
              class: `leer`,
              children: `Noch keine Sicherungspunkte.`,
            }),
          n &&
            n.length > 0 &&
            jsx(`div`, {
              class: `list`,
              style: `margin-top:10px`,
              children: n.map((e) =>
                jsx(
                  `div`,
                  {
                    class: `item`,
                    children: [
                      jsx(`div`, {
                        class: `grow`,
                        children: [
                          jsx(`div`, {
                            class: `t`,
                            children: [vp(e.t), ` · `, nHelden(e.anzahl), e.anlass ? ` · ${e.anlass}` : ``],
                          }),
                          jsx(`div`, {
                            class: `s`,
                            children: [e.namen, ` · `, e.geraet],
                          }),
                        ],
                      }),
                      jsx(`button`, {
                        class: `btn ton`,
                        disabled: c,
                        onClick: () => {
                          confirm(
                            `Stand vom ${vp(e.t)} wiederherstellen? Helden aus der Sicherung ersetzen die aktuellen Fassungen.`,
                          ) &&
                            d(
                              async () =>
                                `${nHelden(await gp(e.t))} wiederhergestellt.`,
                            );
                        },
                        children: `Laden`,
                      }),
                      jsx(`button`, {
                        class: `btn txt`,
                        "aria-label": `Sicherung löschen`,
                        disabled: c,
                        onClick: () => {
                          confirm(`Sicherung löschen?`) &&
                            d(async () => {
                              (await _p(e.t), await u());
                            });
                        },
                        children: mz(`✕`),
                      }),
                    ],
                  },
                  e.t,
                ),
              ),
            }),
        ],
      }),
      i &&
        jsx(`div`, {
          class: `hinweis`,
          children: i,
        }),
      o &&
        jsx(`div`, {
          class: `hinweis`,
          children: o,
        }),
    ],
  });
}

// 1.85: Konto und Abgleich zuerst, der Server (einmalige Einrichtung) eingeklappt darunter.
// ohneServer: im Anmeldefenster nur anmelden, sofern schon ein Server eingetragen ist.
function KontoSeite({ ohneServer = !1 } = {}) {
  let e = firebaseKonfig.value,
    t = anmeldung.value;
  return jsx(Fragment, {
    children: [
      e &&
        !Dd.value &&
        jsx(`div`, {
          class: `leer`,
          children: `Verbinde mit dem Server …`,
        }),
      e && Dd.value && (t && !t.anonym ? jsx(xp, {}) : jsx(bp, {})),
      !e &&
        jsx(`div`, {
          class: `card`,
          children: [
            jsx(`b`, {
              children: [`Ohne Server`, jsx(InfoI, { text: `Deine Helden sind nur in diesem Browser gespeichert. Für einen Handywechsel: Mehr → Einstellungen → Helden → Alle Helden sichern, Datei aufs neue Handy kopieren und dort einlesen.` })],
            }),
          ],
        }),
      !(ohneServer && e) &&
        jsx(Klappkarte, {
          id: `konto.server`,
          titel: `Server (Firebase)`,
          info: e ? `„${e.projectId}“` : `noch nicht eingerichtet`,
          start: !e,
          children: jsx(yp, { eingebettet: !0 }),
        }),
    ],
  });
}

function Cp() {
  let e = firebaseKonfig.value,
    t = anmeldung.value;
  if (!e) return `kein Server – Helden nur auf diesem Gerät`;
  if (!t || t.anonym) return `nicht angemeldet – Helden nur auf diesem Gerät`;
  let n = qf.value;
  return `${t.name || t.email} · ${n.s === `ok` ? `online gesichert` : n.s === `fehler` ? `Fehler beim Speichern` : Gf.value ? `verbinde …` : `automatisch aus`}`;
}

function HilfeSeite() {
  let [e, t] = useState(``),
    n = e.trim().toLowerCase(),
    r = (e, t) =>
      !n || e.toLowerCase().includes(n) || t.toLowerCase().includes(n),
    i = ({ titel: e, liste: t, offen: i }) => {
      let a = t.filter(([e, t]) => r(e, t));
      return a.length
        ? jsx(`details`, {
            class: `card`,
            open: i || !!n,
            children: [
              jsx(`summary`, {
                style: `cursor:pointer`,
                children: jsx(`b`, {
                  children: e,
                }),
              }),
              jsx(`div`, {
                class: `list`,
                style: `margin-top:8px`,
                children: a.map(([e, t]) =>
                  jsx(
                    `div`,
                    {
                      class: `item`,
                      style: `align-items:flex-start`,
                      children: jsx(`div`, {
                        class: `grow`,
                        children: [
                          jsx(`div`, {
                            class: `t`,
                            children: e,
                          }),
                          jsx(`div`, {
                            class: `small muted`,
                            style: `white-space:normal`,
                            children: t,
                          }),
                        ],
                      }),
                    },
                    e,
                  ),
                ),
              }),
            ],
          })
        : null;
    };
  return jsx(Fragment, {
    children: [
      jsx(Suchfeld, {
        value: e,
        onInput: t,
      }),
      jsx(`div`, {
        style: `height:8px`,
      }),
      jsx(i, {
        titel: `So ist die App aufgebaut`,
        liste: wp,
        offen: !0,
      }),
      jsx(i, {
        titel: `Erste Schritte`,
        liste: Tp,
      }),
      jsx(i, {
        titel: `Begriffe und Abkürzungen`,
        liste: Ep,
      }),
      jsx(i, {
        titel: `Quellenangaben (S. = Seite)`,
        liste: Dp,
      }),
      jsx(`p`, {
        class: `small muted`,
        style: `margin:10px 4px`,
        children: `Tipp: Jedes Würfelergebnis zeigt die Rechnung mit allen Zuschlägen, und „Rückgängig“ nimmt die letzte Aktion zurück.`,
      }),
    ],
  });
}

function farbschemaSetzen(e) {
  farbModus.value = e;
  try {
    localStorage.setItem(kp, e);
  } catch {}
}

function Pp() {
  let e = () => {
    let e = farbModus.value,
      t = document.documentElement;
    e === `system`
      ? delete t.dataset.theme
      : (t.dataset.theme = e === `dunkel` ? `dark` : `light`);
    let n = e === `dunkel` || (e === `system` && !!Mp?.matches);
    ((istDunkel.value = n),
      document
        .querySelectorAll(`meta[name="theme-color"]`)
        .forEach((e) => e.remove()));
    let r = document.createElement(`meta`);
    ((r.name = `theme-color`),
      (r.content = n ? `#121316` : `#f7f5f0`),
      document.head.appendChild(r));
  };
  (effektAusfuehren(e), Mp?.addEventListener?.(`change`, e));
}

function zusatzSichtenLaden() {
  try {
    let e = JSON.parse(localStorage.getItem(Lp) || `null`);
    if (Array.isArray(e))
      return e.filter((e) => ZUSATZ_SICHTEN.some(([t]) => t === e));
  } catch {}
  return ZUSATZ_SICHTEN.map(([e]) => e);
}

function leisteLaden() {
  try {
    let e = JSON.parse(localStorage.getItem(LEISTE_KEY) || `null`);
    if (Array.isArray(e)) {
      let t = e
        .filter((e) => e && LEISTE_ALLE.includes(e.k))
        .map((e) => ({
          k: e.k,
          an: e.an !== !1,
        }));
      for (let e of LEISTE_ALLE)
        t.some((t) => t.k === e) ||
          t.push({
            k: e,
            an: LEISTE_STANDARD.includes(e),
          });
      return t;
    }
  } catch {}
  return LEISTE_ALLE.map((e) => ({ k: e, an: LEISTE_STANDARD.includes(e) }));
}

function bearbeitenUmschalten() {
  bearbeitenModus.value = !bearbeitenModus.value;
  try {
    localStorage.setItem(`dsa41.bearbeiten`, bearbeitenModus.value ? `1` : `0`);
  } catch {}
  zeigeMeldung(
    bearbeitenModus.value
      ? `Stift neben jedem Eintrag: Werte ändern und steigern. Antippen würfelt weiterhin.`
      : `Fertig – antippen würfelt`,
    !1,
  );
}

function leisteSetzen(e) {
  leiste.value = e;
  try {
    localStorage.setItem(LEISTE_KEY, JSON.stringify(e));
  } catch {}
}

function zusatzSichtenSetzen(e) {
  let t = zusatzSichten.value.includes(e)
    ? zusatzSichten.value.filter((t) => t !== e)
    : ZUSATZ_SICHTEN.map(([e]) => e).filter(
        (t) => t === e || zusatzSichten.value.includes(t),
      );
  zusatzSichten.value = t;
  try {
    localStorage.setItem(Lp, JSON.stringify(t));
  } catch {}
}

function Vp() {
  let e = aktHeld.value,
    [t, n] = useState(`gew`),
    [r, i] = useState(``),
    [a, o] = useState(null),
    s = r.trim().toLowerCase(),
    c = Qt.filter(
      (n) =>
        (t === `gew`
          ? n.name in e.vn
          : n.typ === t || (t === `N` && n.typ === `S`)) &&
        (!s || n.name.toLowerCase().includes(s)),
    ),
    l = Object.entries(e.vn).reduce((e, [t, n]) => {
      let r = Qt.find((e) => e.name === t);
      return (
        e +
        (r && !n.ausRKP
          ? r.stufig || r.typ === `S`
            ? r.gp * (n.stufe || 0)
            : r.gp
          : 0)
      );
    }, 0);
  return jsx(Fragment, {
    children: [
      jsx(G, {
        value: t,
        options: [
          [`gew`, `Gewählt`],
          [`V`, `Vorteile`],
          [`N`, `Nachteile`],
        ],
        onChange: n,
      }),
      jsx(Suchfeld, {
        value: r,
        onInput: i,
      }),
      t === `gew` &&
        jsx(`div`, {
          class: `small muted`,
          style: `margin:0 4px 10px`,
          children: [
            `GP-Saldo der gewählten Vor- und Nachteile: `,
            l > 0 ? `+` : ``,
            l,
            ` (Vorteile kosten, Nachteile bringen GP)`,
          ],
        }),
      c.length === 0 &&
        jsx(`div`, {
          class: `leer`,
          children: `Nichts gewählt.`,
        }),
      (wdhFarbenHolen(), jsx(FarbLegende, { text: `Grün: laut Wege der Helden für ${[e.rasse, e.kultur, e.profession].filter(Boolean).join(` / `) || `deine Herkunft`} empfohlen, rot: ungeeignet.` })),
      jsx(`div`, {
        class: `list`,
        children: c.map((t) => {
          let n = e.vn[t.name],
            _f = vnFarbe(e, t.name);
          return jsx(
            `div`,
            {
              class: `item` + (_f ? ` farbe-` + _f : ``),
              children: [
                jsx(`span`, {
                  class: `chip`,
                  style: {
                    padding: `2px 8px`,
                    fontSize: `12px`,
                    fontWeight: 700,
                    color: t.typ === `V` ? `var(--ok)` : `var(--bad)`,
                  },
                  children: t.typ === `S` ? `S` : t.typ,
                }),
                jsx(`button`, {
                  class: `grow`,
                  style: `background:none;border:0;text-align:left;padding:0`,
                  onClick: () => o(t),
                  children: [
                    jsx(`div`, {
                      class: `t`,
                      children: [t.name, n && t.stufig ? ` ${n.stufe}` : ``, n?.ziel ? jsx(`small`, { class: `muted`, children: [` (`, n.ziel, `)`] }) : null, n?.rkp ? jsx(`span`, { class: `rkp-marke`, title: `Vorgabe von ${n.rkp} (WdH) – fest, kostet keine GP`, children: n.rkp }) : null],
                    }),
                    jsx(`div`, {
                      class: `s`,
                      children: [
                        t.gp
                          ? `${t.gp} GP${t.stufig ? ` je Stufe` : ``} · `
                          : ``,
                        t.text,
                      ],
                    }),
                  ],
                }),
                jsx(WikiLink, { name: t.name }),
                jsx(SchalterFeld, {
                  checked: !!n,
                  label: t.name,
                  disabled: !!n?.rkp,
                  onChange: (e) => {
                    (heldAendern(
                      (n) => {
                        e
                          ? (n.vn[t.name] = {
                              stufe: t.typ === `S` ? 5 : t.stufig ? 1 : 0, // WdH S. 268: Schlechte Eigenschaften ab 5
                            })
                          : delete n.vn[t.name];
                      },
                      {
                        art: `Vor-/Nachteil`,
                        text: `${t.name} ${e ? `gewählt` : `entfernt`}`,
                      },
                    ),
                      e &&
                        (t.stufig || t.typ === `S` || t.name.includes(`[`)) &&
                        o(t));
                  },
                }),
              ],
            },
            t.name,
          );
        }),
      }),
      jsx(Sheet, {
        open: !!a,
        onClose: () => o(null),
        children:
          a &&
          jsx(Fragment, {
            children: [
              jsx(`h3`, {
                children: a.name,
              }),
              jsx(`div`, {
                class: `small muted`,
                children: [
                  a.typ === `V`
                    ? `Vorteil`
                    : a.typ === `S`
                      ? `Schlechte Eigenschaft`
                      : `Nachteil`,
                  a.gp ? ` · ${a.gp} GP${a.stufig ? ` je Stufe` : ``}` : ``,
                ],
              }),
              jsx(`p`, {
                children: a.text,
              }),
              e.vn[a.name] &&
                (a.stufig || a.typ === `S`) &&
                jsx(`div`, {
                  class: `row`,
                  children: [
                    jsx(`span`, {
                      class: `grow`,
                      children: `Stufe / Wert`,
                    }),
                    jsx(Zaehler, {
                      value: e.vn[a.name].stufe,
                      min: e.vn[a.name].rkp ? (e.vn[a.name].rkpStufe ?? 0) : a.typ === `S` && !e.ers.fertig ? 5 : a.stufig ? 1 : 0,
                      max: a.typ === `S` && !e.ers.fertig ? 12 : 20,
                      onChange: (e) =>
                        heldAendern((t) => {
                          t.vn[a.name].stufe = e;
                        }),
                    }),
                  ],
                }),
              e.vn[a.name] &&
                (a.wirkung === `BEGABUNG` ||
                  a.wirkung === `UNFAEHIG` ||
                  /^(Miserable|Herausragende) Eigenschaft|^Feste Gewohnheit/.test(a.name) ||
                  a.name.includes(`[`)) &&
                jsx(Fragment, {
                  children: [
                    jsx(`label`, {
                      class: `fl`,
                      children: a.name.includes(`[Ritual]`) ? `Gilt für das Ritual` : `Gilt für (Talent, Gruppe, Zauber oder Merkmal)`,
                    }),
                    jsx(`input`, {
                      class: `f`,
                      value: e.vn[a.name].ziel ?? ``,
                      list: a.name.includes(`[Ritual]`) ? `ritual-namen` : void 0,
                      'aria-label': `Gilt für`,
                      onChange: (e) =>
                        heldAendern((t) => {
                          t.vn[a.name].ziel = e.target.value;
                        }),
                    }),
                    a.name.includes(`[Ritual]`) && jsx(`datalist`, { id: `ritual-namen`, children: [...new Set([...(e.magie.rituale ?? []).map((r) => r.name), ...RITUALE.map((r) => r.n)].filter(Boolean))].map((n) => jsx(`option`, { value: n }, n)) }),
                  ],
                }),
              e.vn[a.name] &&
                jsx(`div`, {
                  class: `row`,
                  style: `margin-top:12px`,
                  children: [
                    jsx(`div`, {
                      class: `grow`,
                      children: [
                        `Aus Rasse/Kultur/Profession`,
                        jsx(`div`, {
                          class: `small muted`,
                          children: `kostet keine GP; LeP/AuP/AsP/MR sind dort schon enthalten`,
                        }),
                      ],
                    }),
                    jsx(SchalterFeld, {
                      checked: !!e.vn[a.name].ausRKP,
                      onChange: (e) =>
                        heldAendern((t) => {
                          t.vn[a.name].ausRKP = e;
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
      }),
    ],
  });
}

function Hp() {
  let e = aktHeld.value,
    [t, n] = useState(`gew`),
    [r, i] = useState(``),
    a = r.trim().toLowerCase(),
    o = Ve(() => {
      let n = new Map();
      for (let r of $t) {
        if (
          (t === `gew` ? !(r.name in e.sf) : r.bereich !== t) ||
          (a &&
            !r.name.toLowerCase().includes(a) &&
            !r.text.toLowerCase().includes(a))
        )
          continue;
        let i = t === `gew` ? r.bereich : r.gruppe;
        (n.has(i) || n.set(i, []), n.get(i).push(r));
      }
      return [...n.entries()];
    }, [e.sf, t, a]),
    s = Object.entries(e.sf).reduce(
      (e, [t, n]) =>
        e + (n.bez === `AP` ? sfErsPreis(aktHeld.value, t) : 0),
      0,
    );
  return jsx(Fragment, {
    children: [
      jsx(`div`, {
        class: `tabs-mini`,
        children: [
          [`gew`, `Gewählt`],
          [`Allgemein`, `Allgemein`],
          [`Kampf`, `Kampf`],
          [`Magie`, `Magie`],
          [`Liturgie`, `Liturgie`],
        ].map(([e, r]) =>
          jsx(
            `button`,
            {
              class: `chip` + (t === e ? ` on` : ``),
              onClick: () => n(e),
              children: r,
            },
            e,
          ),
        ),
      }),
      jsx(Suchfeld, {
        value: r,
        onInput: i,
      }),
      t === `Kampf` && jsx(FarbLegende, { text: `Grün: alle Voraussetzungen laut Wege des Schwerts erfüllt, rot: mindestens eine fehlt (Haken und Kreuze zeigen welche). Ohne Farbe: keine prüfbaren Voraussetzungen hinterlegt.` }),
      t === `gew` &&
        jsx(`div`, {
          class: `small muted`,
          style: `margin:0 4px 10px`,
          children: [
            `Mit AP bezahlt: `,
            s,
            ` AP`,
            e.ers.fertig ? ` · frei: ${e.ap.gesamt - e.ap.ausgegeben} AP` : ``,
          ],
        }),
      e.ers.fertig &&
        jsx(`div`, {
          class: `small muted`,
          style: `margin:0 4px 10px`,
          children: `Nach der Erschaffung werden die AP beim Ankreuzen (Bezahlart AP) abgebucht und beim Entfernen erstattet.`,
        }),
      o.length === 0 &&
        jsx(`div`, {
          class: `leer`,
          children: `Keine Sonderfertigkeiten.`,
        }),
      o.map(([t, n]) =>
        jsx(
          `div`,
          {
            style: `margin-bottom:12px`,
            children: [
              jsx(`h2`, {
                class: `sec`,
                children: t,
              }),
              jsx(`div`, {
                class: `list`,
                children: n.map((t) => {
                  let n = e.sf[t.name],
                    _w = heldWerte.value,
                    _f = sfFarbe(e, _w, t.name),
                    _p = n ? null : sfPruefen(e, _w, t.name);
                  return jsx(
                    `div`,
                    {
                      class: `item` + (_f ? ` farbe-` + _f : ``),
                      style: `align-items:flex-start`,
                      children: [
                        jsx(`div`, {
                          class: `grow`,
                          children: [
                            jsx(`div`, {
                              class: `t sf-kopf`,
                              children: [
                                jsx(`span`, { class: `grow`, children: t.name }),
                                jsx(`span`, { class: `sf-kosten` + (sfVerbilligt(e, t.name) ? ` verb` : ``), title: sfVerbilligt(e, t.name) ? `Verbilligt durch ${sfVerbilligt(e, t.name).quelle} (halbe Kosten, WdH): ${sfAP(e, t.name)} statt ${sfAP(e, t.name) * 2} AP` : /^Merkmalskenntnis/.test(t.name) && !sfAP(e, t.name) ? `je nach Merkmal 100, 200 oder 300 AP (WdZ S. 26)` : `${leitSF(e, t.name) ? `` : `Elfische Weltsicht: 150 %, weil keine Leit-Sonderfertigkeit (WdH S. 76). `}Kosten: ${sfAP(e, t.name)} AP, bei Bezahlung mit GP ${Math.ceil(sfAP(e, t.name) / 50)} GP`, children: n?.rkp ? `aus ${n.rkp}` : /^Merkmalskenntnis/.test(t.name) && !sfAP(e, t.name) ? `100–300 AP` : t.ap || /^Merkmalskenntnis/.test(t.name) ? `${sfAP(e, t.name)} AP · ${Math.ceil(sfAP(e, t.name) / 50)} GP${sfVerbilligt(e, t.name) ? ` · ½` : ``}` : `frei` }),
                                jsx(WikiLink, { name: t.name }),
                              ],
                            }),
                            _p &&
                              jsx(`div`, {
                                class: `small`,
                                style: `margin:2px 0`,
                                children: [`Voraussetzungen (WdS): `, _p.map(([e, t], n) => jsx(`span`, { style: `color:${t ? `var(--ok)` : `var(--bad)`}`, children: [n ? `, ` : ``, t ? mz(`✓ `) : mz(`✗ `), e] }, n))],
                              }),
                            jsx(`div`, {
                              class: `small muted`,
                              children: t.text,
                            }),
                            n &&
                              // 1.156: Ziel, z. B. Merkmal, Gelände oder Waffe
                              /\bZiel\b|nach Wahl|Merkmal|Gelände|Akklimat|Waffenmeister|Waffenspez|Talentspez/.test(`${t.name} ${t.text}`) && jsx(`input`, { class: `f`, style: `margin-top:8px`, value: n.ziel ?? ``, placeholder: `Gilt für …`, "aria-label": `Ziel von ${t.name}`, onChange: (ev) => sfZielSetzen(t.name, ev.target.value.trim()) === !1 && (ev.target.value = n.ziel ?? ``) }),
                              n &&
                              jsx(`div`, {
                                class: `seg`,
                                style: `margin-top:8px;max-width:260px`,
                                children: [`AP`, `GP`, `frei`].map((r) =>
                                  jsx(
                                    `button`,
                                    {
                                      class: n.bez === r ? `on` : ``,
                                      onClick: () => {
                                        if (n.bez === r) return;
                                        let i = Ls(e, t.name, r);
                                        heldAendern(i.aenderung, {
                                          art: `Sonderfertigkeit`,
                                          text: i.text,
                                        });
                                      },
                                      disabled: !!n.rkp,
                                      children: r === `AP` ? `${sfAP(e, t.name)} AP` : r,
                                    },
                                    r,
                                  ),
                                ),
                              }),
                          ],
                        }),
                        jsx(SchalterFeld, {
                          checked: !!n,
                          label: t.name,
                          disabled: !!n?.rkp,
                          onChange: (n) => {
                            let r = Ls(e, t.name, n ? `AP` : null);
                            if (n && e.ers.fertig && e.ap.gesamt - e.ap.ausgegeben < sfAP(e, t.name) && !confirm(`${t.name} kostet ${sfAP(e, t.name)} AP, frei sind ${e.ap.gesamt - e.ap.ausgegeben}. Trotzdem erwerben?`)) return;
                            heldAendern(r.aenderung, {
                              art: `Sonderfertigkeit`,
                              text: r.text,
                            });
                          },
                        }),
                      ],
                    },
                    t.name,
                  );
                }),
              }),
            ],
          },
          t,
        ),
      ),
    ],
  });
}

export {
  Kf,
  op,
  mp,
  hp,
  gp,
  _p,
  yp,
  bp,
  xp,
  KontoSeite,
  Cp,
  HilfeSeite,
  farbschemaSetzen,
  Pp,
  zusatzSichtenLaden,
  leisteLaden,
  bearbeitenUmschalten,
  leisteSetzen,
  zusatzSichtenSetzen,
  Vp,
  Hp,
};
