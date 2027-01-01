import { importAbgleichAuf } from '../app.js';
import { SeitenKopf } from './bausteine.js';
import { SICHT_WAS } from '../app.js';
// Herdfeuer – Oberfläche: einstellungen (seit 1.93.4 aus app.js ausgelagert)
import { ap, Gf } from '../app.js';
import { FokusFalle } from './bausteine.js';
import { einladungGemerkt } from '../app.js';
import { mz } from '../zeichen.js';
import {
  DarstellungKarte,
  Er,
  FEHLER_KEY,
  Fragment,
  Icon,
  LEISTE_ALLE,
  LEISTE_KEY,
  LEISTE_NAME,
  LEISTE_STANDARD,
  MenueEinstellungen,
  MenueFuss,
  REGEL_GRUPPEN,
  SICHERUNG_MAX,
  SICHT_ICONS,
  SICHT_NAMEN,
  Sr,
  __APP_VERSION__,
  aktHeld,
  al,
  alleHelden,
  bearbeitenModus,
  farbModus,
  fehlerText,
  heldAendern,
  heldWerte,
  heldenSpeichern,
  hf,
  hr,
  jsx,
  leiste,
  meisterNotiz,
  modusSetzen,
  notizOffen,
  offeneSicht,
  ol,
  partyDaten,
  partySitzung,
  pr,
  regelStandard,
  sheetSchliessen,
  sheetZurueck,
  sicherungAnlegen,
  sicherungStand,
  sicherungWiederherstellen,
  sicherungenListe,
  spielerGebunden,
  useEffect,
  useState,
  wr,
  zeigeMeldung,
} from '../app.js';
import {
  OPT_REGELN,
} from '../kern/werte.js';
import {
  Dr,
  G,
  Or,
  SchalterFeld,
  ScrollSperre,
  Sheet,
  kr,
  InfoI,
} from './bausteine.js';
import {
  DruckSeite,
} from './druck.js';
import {
  heldStarten,
} from './einlesen.js';
import {
  ErschaffungSeite,
  erschaffungsStand,
} from './erschaffung.js';
import {
  Oc,
  _c,
  heldPortrait,
} from './held.js';
import {
  AusruestungSeite,
} from './kampf.js';
import {
  nHelden,
} from './karte.js';
import {
  Cp,
  HilfeSeite,
  Hp,
  KontoSeite,
  Vp,
  bearbeitenUmschalten,
  leisteSetzen,
} from './konto.js';
import {
  BegleiterSeite,
  HeldUebergabe,
} from './meister.js';
import {
  NotizMitSeiten,
} from './notizen.js';
import {
  Hf,
  PartySeite,
  regelnDerParty,
} from './party.js';
import {
  Avatar,
  ausgeblendeteBereiche,
} from './status.js';

function RegelAuswahl() {
  let e = aktHeld.value,
    gesp = spielerGebunden(e),
    pr = gesp ? regelnDerParty() : null,
    [t, n] = useState(null),
    r = OPT_REGELN.filter(
      (t) => (e.opt[t.key] !== !1) !== regelStandard(t),
    ).length,
    i = REGEL_GRUPPEN.map(([e, t]) => [
      e,
      OPT_REGELN.filter((e) => t.includes(e.key)),
    ]),
    a = OPT_REGELN.filter(
      (e) => !REGEL_GRUPPEN.some(([, t]) => t.includes(e.key)),
    );
  return (
    a.length && i.push([`Weitere`, a]),
    jsx(Fragment, {
      children: [
        jsx(`div`, {
          class: `card`,
          children: [
            jsx(`div`, {
              class: `row`,
              children: jsx(`div`, {
                class: `grow`,
                children: [
                  jsx(`b`, {
                    children: [r
                      ? `${r} Regel${r === 1 ? `` : `n`} weicht vom Standard ab`
                      : `Standard-Einstellung`, jsx(InfoI, { text: `Meist legt der Meister fest, welche Regeln eure Runde nutzt. Im Zweifel den Standard lassen. Eingeschaltete Regeln rechnet die App bei Proben automatisch ein.` })],
                  }),
                ],
              }),
            }),
            gesp &&
              jsx(`div`, {
                class: `hinweis`,
                style: `margin-top:10px`,
                children: pr
                  ? mz(`🔒 Dein Held spielt in der Party „${partyDaten.value?.info?.name ?? partySitzung.value.code}“. Die Regeln legt der Meister fest – sie werden automatisch übernommen.`)
                  : mz(`🔒 Dein Held spielt in der Party „${partyDaten.value?.info?.name ?? partySitzung.value.code}“. Die Regeln legt der Meister fest; er hat noch keine veröffentlicht.`),
              }),
            !gesp &&
            r > 0 &&
              jsx(`button`, {
                class: `btn ton block`,
                style: `margin-top:10px`,
                onClick: () =>
                  heldAendern(
                    (e) => {
                      for (let t of OPT_REGELN) e.opt[t.key] = regelStandard(t);
                    },
                    {
                      art: `Regeln`,
                      text: `Optionale Regeln auf Standard gesetzt`,
                    },
                  ),
                children: `Standard wiederherstellen`,
              }),
          ],
        }),
        i.map(([r, i]) => {
          let a = i.filter((t) => e.opt[t.key] !== !1).length,
            o = t === r;
          return jsx(
            `div`,
            {
              class: `list`,
              style: `margin-bottom:10px`,
              children: [
                jsx(`button`, {
                  class: `item`,
                  onClick: () => n(o ? null : r),
                  "aria-expanded": o,
                  children: [
                    jsx(`div`, {
                      class: `grow`,
                      children: [
                        jsx(`div`, {
                          class: `t`,
                          children: r,
                        }),
                        jsx(`div`, {
                          class: `s`,
                          children: [a, ` von `, i.length, ` eingeschaltet`],
                        }),
                      ],
                    }),
                    jsx(`span`, {
                      class: `muted`,
                      children: jsx(`span`, { class: `pf` + (o ? ` auf` : ``), "aria-hidden": `true`, children: Icon.pfeil }),
                    }),
                  ],
                }),
                o &&
                  i.map((t) =>
                    jsx(
                      `div`,
                      {
                        class: `item`,
                        style: `align-items:flex-start`,
                        children: [
                          jsx(`div`, {
                            class: `grow`,
                            children: [
                              jsx(`div`, {
                                class: `t`,
                                children: [
                                  t.name,
                                  (e.opt[t.key] !== !1) !== regelStandard(t) &&
                                    jsx(`span`, {
                                      class: `small`,
                                      style: `color:var(--warn)`,
                                      children: ` · geändert`,
                                    }),
                                ],
                              }),
                              jsx(`div`, {
                                class: `small muted`,
                                children: t.text,
                              }),
                              jsx(`div`, {
                                class: `small muted`,
                                children: t.quelle,
                              }),
                            ],
                          }),
                          jsx(SchalterFeld, {
                            checked: e.opt[t.key] !== !1,
                            disabled: gesp,
                            onChange: (e) =>
                              gesp ||
                              heldAendern((n) => {
                                n.opt[t.key] = e;
                              }),
                            label: t.name,
                          }),
                        ],
                      },
                      t.key,
                    ),
                  ),
              ],
            },
            r,
          );
        }),
      ],
    })
  );
}

function ProtokollSeite() {
  let e = aktHeld.value;
  return e.protokoll.length
    ? jsx(`div`, {
        class: `list`,
        children: e.protokoll.slice(0, 200).map((e, t) =>
          jsx(
            `div`,
            {
              class: `item`,
              style: `align-items:flex-start`,
              children: jsx(`div`, {
                class: `grow`,
                children: [
                  jsx(`div`, {
                    class: `small muted`,
                    children: [
                      new Date(e.t).toLocaleString(`de-DE`, {
                        dateStyle: `short`,
                        timeStyle: `short`,
                      }),
                      ` · `,
                      e.art,
                    ],
                  }),
                  jsx(`div`, {
                    children: e.text,
                  }),
                ],
              }),
            },
            t,
          ),
        ),
      })
    : jsx(`div`, {
        class: `leer`,
        children: `Noch keine Einträge.`,
      });
}

function AutoSicherungen() {
  let [e, t] = useState(null),
    [n, r] = useState(null),
    [i, a] = useState(!1),
    o = () =>
      sicherungenListe()
        .then(t)
        .catch(() => t([]));
  useEffect(() => {
    o();
  }, [sicherungStand.value]);
  return jsx(`div`, {
    children: [
      jsx(`div`, {
        class: `row`,
        children: [
          jsx(`b`, { class: `grow`, children: `Automatisch auf diesem Gerät` }),
          jsx(`span`, {
            class: `small`,
            style: `color:var(--ok)`,
            children: sicherungStand.value
              ? mz(`✓ ${new Date(sicherungStand.value).toLocaleString(`de-DE`, { day: `2-digit`, month: `2-digit`, hour: `2-digit`, minute: `2-digit` })}`)
              : `–`,
          }),
        ],
      }),
      jsx(`div`, {
        class: `small muted`,
        style: `margin:4px 0 10px`,
        children: `Gespeichert wird bei jeder Änderung. Dazu kommen Sicherungspunkte alle 30 Minuten und beim Verlassen der App; die letzten 30 bleiben erhalten.`,
      }),
      jsx(`div`, {
        class: `row`,
        style: `gap:8px`,
        children: [
          jsx(`button`, {
            class: `btn ton grow`,
            onClick: async () => (
              await sicherungAnlegen(`von Hand`),
              zeigeMeldung(`Gesichert`, !1),
              o()
            ),
            children: `Jetzt sichern`,
          }),
          jsx(`button`, {
            class: `btn ton grow`,
            onClick: () => a(!i),
            children: i
              ? `Liste ausblenden`
              : `Sicherungen (${e?.length ?? 0})`,
          }),
        ],
      }),
      i &&
        jsx(`div`, {
          class: `list`,
          style: `margin-top:10px`,
          children: (e ?? []).map((e) =>
            jsx(
              `div`,
              {
                class: `item`,
                children: [
                  jsx(`div`, {
                    class: `grow`,
                    children: [
                      jsx(`div`, {
                        children: new Date(e.t).toLocaleString(`de-DE`, {
                          weekday: `short`,
                          day: `2-digit`,
                          month: `2-digit`,
                          hour: `2-digit`,
                          minute: `2-digit`,
                        }),
                      }),
                      jsx(`div`, {
                        class: `small muted`,
                        children: [e.art, ` · `, e.namen.join(`, `)],
                      }),
                    ],
                  }),
                  n === e.t
                    ? jsx(`button`, {
                        class: `btn`,
                        onClick: async () => {
                          try {
                            (await sicherungWiederherstellen(e.t),
                              zeigeMeldung(
                                `Stand vom ${new Date(e.t).toLocaleString(`de-DE`)} wiederhergestellt`,
                                !1,
                              ),
                              r(null),
                              o());
                          } catch (e) {
                            zeigeMeldung(fehlerText(e), !1);
                          }
                        },
                        children: `Sicher?`,
                      })
                    : jsx(`button`, {
                        class: `btn ton`,
                        onClick: () => r(e.t),
                        children: `Zurückholen`,
                      }),
                ],
              },
              e.t,
            ),
          ),
        }),
    ],
  });
}

function HeldenVerwalten() {
  let [e, t] = useState(null),
    [n, r] = useState(``),
    [i, a] = useState(null),
    [o, s] = useState(null);
  useEffect(() => {
    kr().then(s);
  }, []);
  let c = i ? i.filter((e) => alleHelden.value.some((t) => t.id === e.id)) : [];
  return jsx(Fragment, {
    children: [
      n &&
        jsx(`div`, {
          class: `hinweis`,
          children: n,
        }),
      jsx(`h2`, {
        class: `sec`,
        children: `Helden`,
      }),
      jsx(`div`, {
        class: `list`,
        children: alleHelden.value.map((e) =>
          jsx(
            `div`,
            {
              class: `item`,
              children: [
                jsx(`button`, {
                  class: `grow`,
                  style: `background:none;border:0;text-align:left;padding:0`,
                  onClick: () => pr(e.id),
                  children: [
                    jsx(`div`, {
                      class: `t`,
                      children: [
                        e.name || `Unbenannt`,
                        ` `,
                        aktHeld.value?.id === e.id &&
                          jsx(`span`, {
                            class: `muted small`,
                            children: `· aktiv`,
                          }),
                      ],
                    }),
                    jsx(`div`, {
                      class: `s`,
                      children: [
                        [e.rasse, e.profession].filter(Boolean).join(` · `) ||
                          `noch ohne Herkunft`,
                        e.ers && !e.ers.fertig ? ` · in Erschaffung` : ``,
                      ],
                    }),
                  ],
                }),
                jsx(`button`, {
                  class: `btn txt`,
                  onClick: () => Sr(e),
                  children: `Sichern`,
                }),
                jsx(`button`, {
                  class: `btn txt gefahr`,
                  onClick: () => t(e.id),
                  children: `Löschen`,
                }),
              ],
            },
            e.id,
          ),
        ),
      }),
      jsx(`button`, {
        class: `btn block`,
        style: `margin-top:12px`,
        onClick: () => {
          heldStarten();
        },
        children: `Neuer Held`,
      }),
      aktHeld.value?.ers?.imp?.schau && jsx(Fragment, { children: [
        jsx(`button`, { class: `btn ton`, style: `margin-top:10px`, onClick: () => (importAbgleichAuf.value = !0), children: `${aktHeld.value.name}: Abgleich mit dem Bogen` }),
      ] }),
      jsx(`h2`, { class: `sec`, children: `Sicherung` }),
      jsx(`div`, {
        class: `card`,
        children: [
          jsx(AutoSicherungen, {}),
          jsx(`div`, { class: `sicher-trenner` }),
          jsx(`b`, { children: `Als Datei zum Aufheben` }),
          jsx(`div`, {
            class: `small`,
            children: wr.value
              ? `Zuletzt gesichert am ${new Date(wr.value).toLocaleString(`de-DE`)}.`
              : `Noch nie als Datei gesichert.`,
          }),
          alleHelden.value.some((e) => e.geaendert > wr.value) &&
            jsx(`div`, {
              class: `small`,
              style: `color:var(--warn);margin-top:4px`,
              children: `Seit der letzten Datei wurden Helden geändert.`,
            }),
          jsx(`div`, {
            class: `row`,
            style: `margin-top:10px`,
            children: [
              jsx(`button`, {
                class: `btn grow`,
                onClick: Er,
                children: `Alle Helden sichern`,
              }),
              jsx(`label`, {
                class: `btn ton grow`,
                style: `text-align:center`,
                children: [
                  `Sicherung laden`,
                  jsx(`input`, {
                    type: `file`,
                    accept: `.json,application/json`,
                    style: `display:none`,
                    onChange: async (e) => {
                      let t = e.target,
                        n = t.files?.[0];
                      if (((t.value = ``), n))
                        try {
                          (a(await Dr(n)), r(``));
                        } catch (e) {
                          (r(e.message), zeigeMeldung(e.message, !1));
                        }
                    },
                  }),
                ],
              }),
            ],
          }),
          jsx(`div`, {
            class: `small muted`,
            style: `margin-top:8px`,
            children: `Eine Datei mit allen Helden, z. B. für Google Drive. Damit stellst du sie auf einem anderen Gerät oder nach dem Löschen der App wieder her. „Sichern“ bei einem Helden legt eine Datei nur für ihn an.`,
          }),
          o &&
            jsx(`div`, {
              class: `small muted`,
              style: `margin-top:6px`,
              children: [
                `Speicher: `,
                ((e) =>
                  `${(e / 1024).toLocaleString(`de-DE`, {
                    maximumFractionDigits: 0,
                  })} KB`)(o.bytes),
                ` Heldendaten · `,
                o.persist
                  ? `dauerhaft gespeichert (Android löscht die Daten nicht automatisch)`
                  : `nicht als dauerhaft markiert – regelmäßig sichern`,
              ],
            }),
        ],
      }),
      jsx(`h2`, { class: `sec`, children: `Anderes Gerät` }),
      jsx(HeldUebergabe, {}),
      jsx(Sheet, {
        open: !!i,
        onClose: () => a(null),
        children:
          i &&
          jsx(Fragment, {
            children: [
              jsx(`h3`, {
                children: `Sicherung laden`,
              }),
              jsx(`div`, {
                children: [
                  nHelden(i.length),
                  `: `,
                  i.map((e) => e.name || `Unbenannt`).join(`, `),
                ],
              }),
              c.length > 0
                ? jsx(Fragment, {
                    children: [
                      jsx(`div`, {
                        class: `hinweis`,
                        children: [
                          c.length,
                          ` davon gibt es schon auf diesem Gerät (`,
                          c.map((e) => e.name).join(`, `),
                          `). Ersetzen überschreibt den Stand auf dem Gerät.`,
                        ],
                      }),
                      jsx(`div`, {
                        class: `row`,
                        style: `margin-top:12px`,
                        children: [
                          jsx(`button`, {
                            class: `btn ton grow`,
                            onClick: () => {
                              (Or(i, `kopie`), sheetSchliessen());
                            },
                            children: `Als Kopie`,
                          }),
                          jsx(`button`, {
                            class: `btn grow`,
                            onClick: () => {
                              (Or(i, `ersetzen`), sheetSchliessen());
                            },
                            children: `Ersetzen`,
                          }),
                        ],
                      }),
                    ],
                  })
                : jsx(`button`, {
                    class: `btn block`,
                    style: `margin-top:12px`,
                    onClick: () => {
                      (Or(i, `kopie`), sheetSchliessen());
                    },
                    children: `Laden`,
                  }),
            ],
          }),
      }),
      jsx(Sheet, {
        open: !!e,
        onClose: () => t(null),
        children: [
          jsx(`h3`, {
            children: `Held löschen?`,
          }),
          jsx(`p`, {
            children: [
              `„`,
              alleHelden.value.find((t) => t.id === e)?.name,
              `“ wird ${ap() && Gf.value ? `auf allen Geräten deines Kontos` : `von diesem Gerät`} gelöscht. Das lässt sich nicht rückgängig machen – vorher sichern, wenn du ihn behalten willst.`,
            ],
          }),
          jsx(`div`, {
            class: `row`,
            children: [
              jsx(`button`, {
                class: `btn ton grow`,
                onClick: sheetSchliessen,
                children: `Abbrechen`,
              }),
              jsx(`button`, {
                class: `btn grow`,
                style: `background:var(--bad);color:var(--bad-c)`,
                onClick: () => {
                  (hr(e), sheetSchliessen());
                },
                children: `Löschen`,
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

function ZusatzSicht() {
  let e = offeneSicht.value;
  return e
    ? jsx(Fragment, {
        children: [
          e === `ers`
            ? jsx(`button`, {
                class: `btn txt`,
                style: `padding-left:0`,
                onClick: () => {
                  ((offeneSicht.value = null), window.scrollTo(0, 0));
                },
                children: mz(`✕ Später weitermachen`),
              })
            : jsx(SeitenKopf, { titel: SICHT_NAMEN[e], zurueck: () => ((offeneSicht.value = null), window.scrollTo(0, 0)) }),
          // 1.88: zusammengelegte Seiten mit Reitern
          [[`vn`, `sf`, `Vor- und Nachteile`, `Sonderfertigkeiten`], [`ausr`, `inv`, `Ausrüstung`, `Inventar & Geld`]].map(
            ([k1, k2, t1, t2]) =>
              (e === k1 || e === k2) &&
              jsx(`div`, { class: `seiten-reiter`, children: jsx(G, { value: e, options: [[k1, t1], [k2, t2]], onChange: (v) => ((offeneSicht.value = v), window.scrollTo(0, 0)) }) }, k1),
          ),
          e === `ers` &&
            jsx(ErschaffungSeite, {
              fertig: () => {
                // 1.157.1: mit offener Einladung geht es direkt zum Beitritt
                ((offeneSicht.value = einladungGemerkt() && !partySitzung.value ? `party` : null), window.scrollTo(0, 0));
              },
            }),
          e === `inv` && jsx(_c, {}),
          e === `begl` && jsx(BegleiterSeite, {}),
          e === `ausr` && jsx(AusruestungSeite, {}),
          e === `druck` && jsx(DruckSeite, {}),
          e === `zus` && jsx(Oc, {}),
          e === `vn` && jsx(Vp, {}),
          e === `sf` && jsx(Hp, {}),
          e === `opt` && jsx(RegelAuswahl, {}),
          e === `prot` && jsx(ProtokollSeite, {}),
          e === `helden` && jsx(HeldenVerwalten, {}),
          e === `party` && jsx(PartySeite, {}),
          e === `konto` && jsx(KontoSeite, {}),
          e === `hilfe` && jsx(HilfeSeite, {}),
          e === `fehler` && jsx(FehlerSeite, {}),
          e === `ansicht` && jsx(AnsichtSeite, {}),
        ],
      })
    : null;
}

function menueGruppen() {
  let e = aktHeld.value,
    t = e.verw.geld,
    n = ausgeblendeteBereiche(e, heldWerte.value),
    r = erschaffungsStand(e, heldWerte.value),
    i = OPT_REGELN.filter((t) => e.opt[t.key] !== !1).length;
  return [
    [
      `Dein Held`,
      [
        // 1.88: je zwei Seiten mit Reitern zusammengelegt
        [
          `ausr`,
          `Ausrüstung & Inventar`,
          `${e.kampf.nk.length + e.kampf.fk.length} Waffen · ${e.kampf.ruestung.length} Rüstungsteile · ${e.verw.inventar.length} Gegenstände · ${t.D} D`,
        ],
        // 1.164: Vor-/Nachteile und SF stehen nur noch unter „Charakter“ (vorher doppelt)
        // 1.104.2: Begleiter stehen auf der Kampf-Seite (Reiter „Begleiter“) und kompakt auf Status
        [
          `zus`,
          `Zustände & Reise`,
          `Erholung, Versorgung, Wetter, Gefahren · ${e.verw.zustaende.filter((e) => e.aktiv).length} aktiv`,
        ],
      ],
    ],
    [
      `Helden & Party`,
      [
        [`party`, `Party`, Hf()],
        [
          `helden`,
          `Helden`,
          `${nHelden(alleHelden.value.length)} · ${wr.value ? `zuletzt gesichert ${new Date(wr.value).toLocaleDateString(`de-DE`)}` : `Neuer Held, Sicherung, Import, Löschen`}`,
        ],
        [
          `ers`,
          `Erschaffung`,
          e.ers.fertig
            ? `abgeschlossen – bei Bedarf wieder öffnen`
            : `Schritt ${r.nr} von ${r.von}: ${r.titel}`,
        ],
      ],
    ],
    [
      `Druck & Protokoll`,
      [
        [`druck`, `Druck`, `drucken oder als PDF speichern`],
        [`prot`, `Protokoll`, `${e.protokoll.length} Einträge`],
      ],
    ],
    [
      `Regeln`,
      [
        [
          `opt`,
          `Optionale Regeln`,
          `${i} von ${OPT_REGELN.length} eingeschaltet`,
        ],
      ],
    ],
    [
      `App`,
      [
        [
          `ansicht`,
          `Ansicht & Farbschema`,
          `${farbModus.value === `dunkel` ? `Dunkel` : farbModus.value === `hell` ? `Hell` : `wie System`} · ` +
            (n.length
              ? `${n.filter((e) => e !== `magie`).length} Bereiche ausgeblendet – hier einblenden`
              : ol(e)
                ? `vereinfacht nach der Erschaffung`
                : `alle Bereiche sichtbar`),
        ],
        [`konto`, `Konto`, Cp()],
      ],
    ],
    [
      `Hilfe`,
      [
        [
          `hilfe`,
          `Hilfe & Begriffe`,
          `So funktioniert die App, Abkürzungen erklärt`,
        ],
        [
          `fehler`,
          `Fehlerprotokoll`,
          (() => {
            try {
              let e = JSON.parse(
                localStorage.getItem(FEHLER_KEY) || `[]`,
              ).length;
              return e
                ? `${e} Fehler aufgezeichnet – melden`
                : `keine Fehler aufgezeichnet`;
            } catch {
              return ``;
            }
          })(),
        ],
      ],
    ],
  ]
    .map(([e, t]) => [e, t.filter(([e]) => !n.includes(e))])
    .filter(([, e]) => e.length > 0);
}

function BearbeitenKnopf() {
  return jsx(`button`, {
    class: `btn bearbeiten-knopf` + (bearbeitenModus.value ? `` : ` ton`),
    "aria-pressed": bearbeitenModus.value,
    onClick: bearbeitenUmschalten,
    children: bearbeitenModus.value ? `Fertig` : `Bearbeiten`,
  });
}

function NotizKnopf() {
  let e = aktHeld.value;
  return e
    ? jsx(Fragment, {
        children: [
          jsx(Sheet, {
            open: notizOffen.value,
            onClose: () => (notizOffen.value = !1),
            voll: !0,
            children: notizOffen.value && jsx(`div`, { class: `sheet-scroll`, children: jsx(NotizSeite, {}) }),
          }),
        ],
      })
    : null;
}

function FehlerSeite() {
  let [e, t] = useState(() => {
      try {
        return JSON.parse(localStorage.getItem(FEHLER_KEY) || `[]`);
      } catch {
        return [];
      }
    }),
    n = () =>
      [
        `Herdfeuer ${__APP_VERSION__} · ${navigator.userAgent}`,
        ``,
        ...e.map(
          (e) =>
            `${new Date(e.t).toLocaleString(`de-DE`)} · v${e.v} · ${e.seite}\n${e.text}\n${e.stelle}`,
        ),
      ].join(`\n`),
    r = async () => {
      let e = n();
      try {
        navigator.share
          ? await navigator.share({
              title: `Herdfeuer – Fehlerbericht`,
              text: e,
            })
          : (await navigator.clipboard.writeText(e),
            zeigeMeldung(`Fehlerbericht kopiert – füge ihn im Chat ein.`, !1));
      } catch {
        try {
          (await navigator.clipboard.writeText(e),
            zeigeMeldung(`Fehlerbericht kopiert`, !1));
        } catch {}
      }
    };
  return jsx(`div`, {
    class: `card`,
    children: [
      jsx(`div`, {
        class: `small muted`,
        style: `margin-bottom:10px`,
        children: `Stürzt etwas ab, notiert die App den Fehler hier – nur auf diesem Gerät. Mit „Fehler melden“ teilst oder kopierst du den Bericht, z. B. in den Chat mit Claude.`,
      }),
      e.length === 0
        ? jsx(`div`, {
            class: `leer`,
            children: `Keine Fehler aufgezeichnet.`,
          })
        : jsx(Fragment, {
            children: [
              jsx(`div`, {
                class: `row`,
                style: `gap:8px;margin-bottom:10px`,
                children: [
                  jsx(`button`, {
                    class: `btn grow`,
                    onClick: r,
                    children: `Fehler melden`,
                  }),
                  jsx(`button`, {
                    class: `btn ton`,
                    onClick: () => (localStorage.removeItem(FEHLER_KEY), t([])),
                    children: `Leeren`,
                  }),
                ],
              }),
              jsx(`div`, {
                class: `list`,
                children: e.map((e, t) =>
                  jsx(
                    `div`,
                    {
                      class: `item`,
                      style: `display:block`,
                      children: [
                        jsx(`div`, {
                          class: `small muted`,
                          children: [
                            new Date(e.t).toLocaleString(`de-DE`),
                            ` · Version `,
                            e.v,
                          ],
                        }),
                        jsx(`div`, {
                          style: `word-break:break-word`,
                          children: e.text,
                        }),
                      ],
                    },
                    t,
                  ),
                ),
              }),
            ],
          }),
    ],
  });
}

function Einstellungen() {
  // 1.42: eine Ebene; Party und Helden stehen im Menü „Mehr“
  let alle = Object.fromEntries(menueGruppen().filter(([e]) => e !== `Dein Held`).flatMap(([, r]) => r).map((x) => [x[0], x])),
    e = [
      [`Held`, [`helden`, `ers`, `druck`, `prot`]],
      [`Regeln & Ansicht`, [`opt`, `ansicht`]],
      [`Konto & Hilfe`, [`konto`, `hilfe`, `fehler`]],
    ]
      .map(([g, ks]) => [g, ks.map((k) => alle[k]).filter(Boolean)])
      .filter(([, r]) => r.length),
    t = hf.value.length,
    n = aktHeld.value;
  return jsx(Fragment, {
    children: [
      e.map(([e, r]) =>
        jsx(
          `section`,
          {
            class: `einst-gruppe`,
            children: [jsx(`h3`, { class: `einst-titel`, children: e }), jsx(`div`, {
              class: `list`,
              children: r.map(([e, r, i]) =>
                jsx(
                  `button`,
                  {
                    class: `item einst-item`,
                    onClick: () => {
                      ((offeneSicht.value = e), window.scrollTo(0, 0));
                    },
                    children: [
                      jsx(`span`, {
                        class: `einst-ico`,
                        children: SICHT_ICONS[e] ?? Icon.pfeil,
                      }),
                      jsx(`div`, {
                        class: `grow`,
                        children: [
                          jsx(`div`, {
                            children: r,
                          }),
                          i &&
                            jsx(`div`, {
                              class: `small muted`,
                              children: i,
                            }),
                        ],
                      }),
                      e === `party` &&
                        t > 0 &&
                        jsx(`span`, {
                          class: `sb-badge`,
                          children: t,
                        }),
                      e === `ers` &&
                        !n.ers.fertig &&
                        jsx(`span`, {
                          class: `sb-badge`,
                          children: `!`,
                        }),
                      jsx(`span`, {
                        class: `muted`,
                        children: mz(`›`),
                      }),
                    ],
                  },
                  e,
                ),
              ),
            })],
          },
          e,
        ),
      ),
    ],
  });
}

function LeisteEinstellen() {
  let e = leiste.value,
    t = e.filter((e) => e.an).length,
    n = (t, n) => {
      let r = [...e],
        i = t + n;
      i < 0 ||
        i >= r.length ||
        (([r[t], r[i]] = [r[i], r[t]]), leisteSetzen(r));
    },
    r = (n) => {
      if (e[n].an && t <= 1) return;
      leisteSetzen(
        e.map((e, t) =>
          t === n
            ? {
                ...e,
                an: !e.an,
              }
            : e,
        ),
      );
    };
  return jsx(`div`, {
    class: `card`,
    children: [
      jsx(`b`, {
        children: [`Reiter in der unteren Leiste`, jsx(InfoI, { text: `Schalter: Reiter ein- oder ausblenden. Pfeile: Reihenfolge ändern. Ausgeblendete Reiter erreichst du weiter über „Mehr“. Passen nicht alle aufs Handy, lässt sich die Leiste seitlich wischen.` })],
      }),
      jsx(`div`, {
        class: `list leiste-liste`,
        children: e.map((i, a) =>
          jsx(
            `div`,
            {
              class: `item` + (i.an ? `` : ` aus`),
              children: [
                jsx(SchalterFeld, {
                  checked: i.an,
                  onChange: () => r(a),
                  label: `${LEISTE_NAME[i.k]} anzeigen`,
                }),
                jsx(`span`, {
                  class: `grow`,
                  style: `margin-left:10px`,
                  children: LEISTE_NAME[i.k],
                }),
                jsx(`button`, {
                  class: `icon-btn`,
                  disabled: a === 0,
                  "aria-label": `${LEISTE_NAME[i.k]} nach vorne`,
                  onClick: () => n(a, -1),
                  children: mz(`▲`),
                }),
                jsx(`button`, {
                  class: `icon-btn`,
                  disabled: a === e.length - 1,
                  "aria-label": `${LEISTE_NAME[i.k]} nach hinten`,
                  onClick: () => n(a, 1),
                  children: mz(`▼`),
                }),
              ],
            },
            i.k,
          ),
        ),
      }),
      jsx(`button`, {
        class: `btn txt`,
        style: `margin-top:6px;padding-left:0`,
        onClick: () => (
          localStorage.removeItem(LEISTE_KEY),
          leisteSetzen(
            LEISTE_ALLE.map((e) => ({
              k: e,
              an: LEISTE_STANDARD.includes(e),
            })),
          )
        ),
        children: `Standard wiederherstellen`,
      }),
    ],
  });
}

function AnsichtSeite() {
  let e = aktHeld.value,
    t = ausgeblendeteBereiche(e, heldWerte.value);
  return jsx(Fragment, {
    children: [
      jsx(DarstellungKarte, {}),
      jsx(LeisteEinstellen, {}),
      jsx(`div`, {
        class: `card`,
        children: jsx(`div`, {
          class: `row`,
          children: [
            jsx(`div`, {
              class: `grow`,
              children: [
                jsx(`b`, {
                  children: [`Vereinfachte Ansicht`, jsx(InfoI, { text: `Nach abgeschlossener Erschaffung werden selten gebrauchte Bereiche ausgeblendet: Erschaffung, Protokoll; Zauber nur ohne AsP, Liturgien nur ohne KaP.` })],
                }),
              ],
            }),
            jsx(SchalterFeld, {
              checked: ol(e),
              onChange: (e) =>
                heldAendern((t) => {
                  t.ansicht = {
                    kompakt: e,
                  };
                }),
              label: `Vereinfachte Ansicht`,
            }),
          ],
        }),
      }),
      !e.ers.fertig &&
        ol(e) &&
        jsx(`div`, {
          class: `hinweis`,
          children: `Die Erschaffung läuft noch – bis zum Abschluss bleibt alles sichtbar.`,
        }),
      t.length > 0 &&
        jsx(Fragment, {
          children: [
            jsx(`h2`, {
              class: `sec`,
              style: `margin:14px 4px 6px`,
              children: `Zurzeit ausgeblendet`,
            }),
            jsx(`div`, {
              class: `list`,
              children: t.map((e) =>
                jsx(
                  `div`,
                  {
                    class: `item`,
                    children: jsx(`span`, {
                      class: `grow`,
                      children: al[e],
                    }),
                  },
                  e,
                ),
              ),
            }),
            jsx(`button`, {
              class: `btn block`,
              style: `margin-top:12px`,
              onClick: () =>
                heldAendern((e) => {
                  e.ansicht = {
                    kompakt: !1,
                  };
                }),
              children: `Alle Bereiche einblenden`,
            }),
          ],
        }),
    ],
  });
}

/** 1.169: Fußnote unter jeder Seite (Spieler und Meister) und auf dem Startbildschirm */
function nm() {
  return jsx(`footer`, { class: `fussnote small muted`, children: [
    jsx(`div`, { children: [`Herdfeuer · App-Version `, __APP_VERSION__] }),
    jsx(`div`, { children: `Reines Fanprojekt zu Das Schwarze Auge, ohne kommerziellen Zweck. Kein offizielles Produkt.` }),
  ] });
}

/** 1.164: Menüpunkt mit einer Zeile, die sagt, was darin steckt */
function MenueText(t, was) {
  return jsx(`span`, { class: `grow`, children: was ? [t, jsx(`span`, { class: `small muted sb-was`, children: was })] : t });
}
function Schublade({
  open: e,
  onClose: t,
  tabs: n,
  aktTab: r,
  aktSicht: i,
  zuTab: a,
  zuSicht: o,
  belohnungen: _bel = 0,
}) {
  if ((sheetZurueck(e, t), !e)) return null;
  let s = aktHeld.value,
    c = menueGruppen(),
    l = hf.value.length,
    u = (e) => {
      (history.back(), setTimeout(e, 30));
    };
  return jsx(Fragment, {
    children: [
      jsx(ScrollSperre, {}),
      jsx(`div`, {
        class: `scrim`,
        onClick: () => history.back(),
      }),
      jsx(FokusFalle, {}),
      jsx(`nav`, {
        class: `schublade`,
        tabIndex: -1,
        "aria-label": `Hauptmenü`,
        children: [
          jsx(`div`, {
            class: `sb-kopf`,
            children: [
              jsx(`img`, {
                src: `icon.svg`,
                alt: ``,
                width: `40`,
                height: `40`,
              }),
              jsx(`div`, {
                class: `grow`,
                children: [
                  jsx(`div`, {
                    class: `sb-app`,
                    children: `Herdfeuer`,
                  }),
                  jsx(`div`, {
                    class: `small muted`,
                    children: `Heldenbogen für DSA 4.1`,
                  }),
                ],
              }),
              jsx(`button`, {
                class: `icon-btn`,
                "aria-label": `Menü schließen`,
                onClick: () => history.back(),
                children: Icon.schliessen,
              }),
            ],
          }),
          // 1.88: Profilkarte = Held wechseln (Charakter steht unter „Held“)
          jsx(`button`, {
            class: `sb-held`,
            onClick: () => u(() => o(`helden`)),
            "aria-label": `Held wechseln oder neu anlegen`,
            children: [
              jsx(Avatar, {
                bild: s.bild || heldPortrait(s, heldWerte.value),
                name: s.name,
                groesse: 44,
              }),
              jsx(`div`, {
                class: `grow`,
                children: [
                  jsx(`div`, { class: `t`, children: s.name || `Unbenannt` }),
                  jsx(`div`, { class: `small muted`, children: `Held wechseln` }),
                ],
              }),
              jsx(`span`, { class: `sb-wechsel`, "aria-hidden": `true`, children: mz(`⇄`) }),
            ],
          }),
          (!s.ers.fertig || _bel > 0) &&
            jsx(`div`, {
              class: `sb-hinweise`,
              children: [
                !s.ers.fertig &&
                  jsx(`button`, {
                    class: `sb-hinweis`,
                    onClick: () => u(() => o(`ers`)),
                    children: [jsx(`b`, { children: `!` }), jsx(`span`, { class: `grow`, children: [jsx(`strong`, { children: `Erschaffung nicht abgeschlossen` }), jsx(`span`, { class: `small`, children: `Weiter im Assistenten` })] })],
                  }),
                _bel > 0 &&
                  jsx(`button`, {
                    class: `sb-hinweis`,
                    onClick: () => u(() => o(`party`)),
                    children: [jsx(`b`, { children: _bel }), jsx(`span`, { class: `grow`, children: [jsx(`strong`, { children: _bel === 1 ? `Belohnung vom Meister` : `Belohnungen vom Meister` }), jsx(`span`, { class: `small`, children: `ansehen und annehmen` })] })],
                  }),
              ],
            }),
          jsx(`div`, { class: `sb-gruppe`, children: `Held` }),
          // Reiter, die nicht in der unteren Leiste stehen (außer Einstellungen), dann die Heldenseiten
          n
            .filter(([e]) => e !== `einst`)
            .map(([e, t, n]) =>
              jsx(`button`, { class: `sb-item` + (r === e && !i ? ` on` : ``), onClick: () => u(() => a(e)), children: [n, MenueText(t, SICHT_WAS[e])] }, e),
            ),
          (c.find(([e]) => e === `Dein Held`)?.[1] ?? []).map(([e, t]) =>
            jsx(`button`, {
              class: `sb-item` + (i === e || (e === `vn` && i === `sf`) || (e === `ausr` && i === `inv`) ? ` on` : ``),
              onClick: () => u(() => o(e)),
              children: [SICHT_ICONS[e] ?? Icon.pfeil, MenueText(t, SICHT_WAS[e])],
            }, e),
          ),
          jsx(`div`, { class: `sb-gruppe`, children: `Runde` }),
          jsx(`button`, {
            class: `sb-item` + (i === `party` ? ` on` : ``),
            onClick: () => u(() => o(`party`)),
            children: [SICHT_ICONS.party, MenueText(partySitzung.value ? `Party: ${partyDaten.value?.info?.name || partySitzung.value.code}` : `Party beitreten oder gründen`, partySitzung.value ? `Mitglieder, Einladen, Regeln` : `Gemeinsam mit deiner Runde spielen`), (_bel > 0 || l > 0) && jsx(`span`, { class: `sb-badge`, children: _bel || l })],
          }),
          jsx(`div`, { class: `sb-trenner` }),
          jsx(MenueEinstellungen, { an: r === `einst` && !i, onClick: () => u(() => a(`einst`)) }),
          jsx(MenueFuss, { modus: `Als Meister leiten`, onModus: () => u(() => modusSetzen(`meister`)), zu: u }),
          jsx(`div`, { style: `height:calc(20px + env(safe-area-inset-bottom))` }),
        ],
      }),
    ],
  });
}

function notizKopf(e) {
  let t = new Date(e + `T12:00:00`);
  return t.toLocaleDateString(`de-DE`, { weekday: `long`, day: `numeric`, month: `long`, year: `numeric` });
}

function notizMigrieren(e) {
  if (!e.notizbuch?.length || e.notizbuchUebernommen) return;
  let t = [...e.notizbuch]
    .sort((e, t) => e.datum.localeCompare(t.datum) || e.t - t.t)
    .map(
      (e) =>
        notizKopf(e.datum) +
        `\n` +
        [[e.kat, e.titel].filter(Boolean).join(`: `), e.text]
          .filter(Boolean)
          .join(`\n`),
    );
  ((e.notizen = [(e.notizen || ``).trim(), ...t].filter(Boolean).join(`\n\n`)),
    (e.notizbuchUebernommen = !0),
    (e.notizDatum = e.notizbuch
      .map((e) => e.datum)
      .sort()
      .pop()));
}

function NotizSeite() {
  let e = aktHeld.value;
  return e
    ? jsx(
        NotizMitSeiten,
        {
          h: e,
        },
        e.id,
      )
    : null;
}

// 1.78: weitere, benennbare Notizseiten (Held: h.notizSeiten, Meister: meisterNotiz.seiten); Seite 1 bleibt in den bisherigen Feldern
function notizSeitenAendern(meister, heldId, fn) {
  if (meister) {
    let v = structuredClone(meisterNotiz.value ?? {});
    (fn(v), (v.t = Date.now()), (meisterNotiz.value = v));
    try {
      localStorage.setItem(`dsa41.meisternotizen`, JSON.stringify(v));
    } catch {}
    return;
  }
  let t = alleHelden.value.find((x) => x.id === heldId);
  if (!t) return;
  let n = structuredClone(t);
  (fn(n), (n.geaendert = Math.max(Date.now(), t.geaendert + 1)), (alleHelden.value = alleHelden.value.map((x) => (x.id === n.id ? n : x))), heldenSpeichern());
}

export {
  RegelAuswahl,
  ProtokollSeite,
  AutoSicherungen,
  HeldenVerwalten,
  ZusatzSicht,
  MenueText,
  menueGruppen,
  BearbeitenKnopf,
  NotizKnopf,
  FehlerSeite,
  Einstellungen,
  LeisteEinstellen,
  AnsichtSeite,
  nm,
  Schublade,
  notizKopf,
  notizMigrieren,
  NotizSeite,
  notizSeitenAendern,
};
