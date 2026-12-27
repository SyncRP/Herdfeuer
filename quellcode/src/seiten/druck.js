import { kulturName, professionName } from '../kern/werte.js';
// Herdfeuer – Oberfläche: druck (seit 1.93.4 aus app.js ausgelagert)
import {
  DRUCK_KEY,
  Fragment,
  PDF_DB,
  __APP_VERSION__,
  aktHeld,
  fehlerText,
  heldWerte,
  jsx,
  pdfNorm,
  useEffect,
  useRef,
  useState,
} from '../app.js';
import {
  Pa,
} from '../kern/magie.js';
import {
  mitVorzeichen,
} from '../kern/proben.js';
import {
  EIGENSCHAFTEN,
  EIG_NAMEN,
  RUESTUNG_ZONEN,
  TALENTE,
  ZONEN,
  effektiveBE,
  liturgieDaten,
  professionMitZweiter,
  regelAn,
  ruestungWerte,
  sfDaten,
  vnDaten,
  zauberDaten,
} from '../kern/werte.js';
import {
  fernkampfWerte,
  kampftalentWerte,
  nahkampfWerte,
  InfoI,
} from './bausteine.js';
import {
  heldPortrait,
} from './held.js';

function DruckKompakt() {
  let e = aktHeld.value,
    t = heldWerte.value,
    n = kampftalentWerte(e, t),
    r = nahkampfWerte(e, t, n),
    i = fernkampfWerte(e, t, n),
    a = ruestungWerte(e.kampf, regelAn(e, `Zonen`)),
    o = TALENTE.filter((t) => t.name in e.talente),
    s = [...new Set(o.map((e) => e.gruppe))],
    c = Object.entries(e.zauber).sort((e, t) => e[0].localeCompare(t[0], `de`)),
    l = e.verw.geld,
    u = (e, t) =>
      t === `` || t == null
        ? null
        : jsx(`div`, {
            children: [
              jsx(`span`, {
                children: e,
              }),
              ` `,
              String(t),
            ],
          });
  return jsx(`div`, {
    class: `druckbogen`,
    children: [
      jsx(`div`, {
        class: `db-kopf`,
        children: [
          e.bild &&
            jsx(`img`, {
              src: e.bild,
              alt: ``,
              width: 84,
              height: 84,
              style: `width:84px;height:84px;border-radius:8px;object-fit:cover;flex:none`,
            }),
          jsx(`div`, {
            style: `flex:1`,
            children: [
              jsx(`h1`, {
                children: e.name || `Unbenannt`,
              }),
              jsx(`div`, {
                children: [e.rasse, kulturName(e), professionName(e)]
                  .filter(Boolean)
                  .join(` · `),
              }),
            ],
          }),
          jsx(`div`, {
            class: `db-meta`,
            children: [
              u(`Spieler:`, e.spieler),
              u(`Geschlecht:`, e.geschlecht),
              u(`Alter:`, e.alter),
              u(`Größe:`, e.groesse),
              u(`Gewicht:`, e.gewicht),
              u(`Haar:`, e.haar),
              u(`Augen:`, e.augen),
              u(`Stand:`, e.stand),
              u(`Titel:`, e.titel),
              u(`SO:`, e.so),
            ],
          }),
        ],
      }),
      jsx(`div`, {
        class: `db-raster`,
        children: [
          jsx(`section`, {
            children: [
              jsx(`h2`, {
                children: `Eigenschaften`,
              }),
              jsx(`table`, {
                children: jsx(`tbody`, {
                  children: EIGENSCHAFTEN.map((e) =>
                    jsx(
                      `tr`,
                      {
                        children: [
                          jsx(`td`, {
                            children: [EIG_NAMEN[e], ` (`, e, `)`],
                          }),
                          jsx(`td`, {
                            class: `n`,
                            children: t.eig[e],
                          }),
                          jsx(`td`, {
                            class: `f`,
                            children: [`max `, t.max[e]],
                          }),
                        ],
                      },
                      e,
                    ),
                  ),
                }),
              }),
            ],
          }),
          jsx(`section`, {
            children: [
              jsx(`h2`, {
                children: `Basiswerte`,
              }),
              jsx(`table`, {
                children: jsx(`tbody`, {
                  children: [
                    [`Lebensenergie`, `${t.lep} / ${t.lepMax}`],
                    [`Ausdauer`, `${t.aup} / ${t.aupMax}`],
                    ...(t.aspMax
                      ? [[`Astralenergie`, `${t.asp} / ${t.aspMax}`]]
                      : []),
                    ...(t.kapMax
                      ? [[`Karmaenergie`, `${t.kap} / ${t.kapMax}`]]
                      : []),
                    [`Magieresistenz`, t.mr],
                    [`INI-Basis`, `${t.iniBasis} (eff. ${t.iniEff})`],
                    [
                      `AT / PA / FK-Basis`,
                      `${t.atBasis} / ${t.paBasis} / ${t.fkBasis}`,
                    ],
                    [`Ausweichen`, t.ausweichen],
                    [`Wundschwelle`, String(t.ws).replace(`.`, `,`)],
                    [`Geschwindigkeit`, t.gs],
                    [`BE effektiv`, t.beEff],
                  ].map(([e, t]) =>
                    jsx(
                      `tr`,
                      {
                        children: [
                          jsx(`td`, {
                            children: e,
                          }),
                          jsx(`td`, {
                            class: `n`,
                            children: String(t),
                          }),
                        ],
                      },
                      e,
                    ),
                  ),
                }),
              }),
              jsx(`div`, {
                class: `f`,
                children: [
                  `AP gesamt `,
                  e.ap.gesamt,
                  `, ausgegeben `,
                  e.ap.ausgegeben,
                  `, frei `,
                  t.apFrei,
                ],
              }),
            ],
          }),
        ],
      }),
      Object.keys(e.vn).length > 0 &&
        jsx(`section`, {
          children: [
            jsx(`h2`, {
              children: `Vor- und Nachteile`,
            }),
            jsx(`p`, {
              children: Object.entries(e.vn)
                .map(
                  ([e, t]) =>
                    `${e}${vnDaten.get(e)?.stufig || vnDaten.get(e)?.typ === `S` ? ` ` + t.stufe : ``}${t.ziel ? ` (${t.ziel})` : ``}`,
                )
                .join(` · `),
            }),
          ],
        }),
      Object.keys(e.sf).length > 0 &&
        jsx(`section`, {
          children: [
            jsx(`h2`, {
              children: `Sonderfertigkeiten`,
            }),
            jsx(`p`, {
              children: sfDruck(e).join(` · `),
            }),
          ],
        }),
      jsx(`section`, {
        children: [
          jsx(`h2`, {
            children: `Talente`,
          }),
          jsx(`div`, {
            class: `db-spalten`,
            children: s.map((t) =>
              jsx(
                `div`,
                {
                  class: `db-block`,
                  children: [
                    jsx(`h3`, {
                      children: t,
                    }),
                    jsx(`table`, {
                      children: jsx(`tbody`, {
                        children: o
                          .filter((e) => e.gruppe === t)
                          .map((t) =>
                            jsx(
                              `tr`,
                              {
                                children: [
                                  jsx(`td`, {
                                    children: [
                                      t.name,
                                      e.talente[t.name].spez
                                        ? ` (${e.talente[t.name].spez})`
                                        : ``,
                                    ],
                                  }),
                                  jsx(`td`, {
                                    class: `f`,
                                    children: t.probe.join(`/`),
                                  }),
                                  jsx(`td`, {
                                    class: `n`,
                                    children: e.talente[t.name].taw,
                                  }),
                                ],
                              },
                              t.name,
                            ),
                          ),
                      }),
                    }),
                  ],
                },
                t,
              ),
            ),
          }),
        ],
      }),
      (n.size > 0 || r.length > 0 || i.length > 0) &&
        jsx(`section`, {
          children: [
            jsx(`h2`, {
              children: `Kampf`,
            }),
            n.size > 0 &&
              jsx(`table`, {
                children: [
                  jsx(`thead`, {
                    children: jsx(`tr`, {
                      children: [
                        jsx(`th`, {
                          children: `Kampftalent`,
                        }),
                        jsx(`th`, {
                          children: `TaW`,
                        }),
                        jsx(`th`, {
                          children: `AT`,
                        }),
                        jsx(`th`, {
                          children: `PA`,
                        }),
                      ],
                    }),
                  }),
                  jsx(`tbody`, {
                    children: [...n.values()].map((e) =>
                      jsx(
                        `tr`,
                        {
                          children: [
                            jsx(`td`, {
                              children: e.name,
                            }),
                            jsx(`td`, {
                              class: `n`,
                              children: e.taw,
                            }),
                            jsx(`td`, {
                              class: `n`,
                              children: e.at,
                            }),
                            jsx(`td`, {
                              class: `n`,
                              children: e.pa ?? `–`,
                            }),
                          ],
                        },
                        e.name,
                      ),
                    ),
                  }),
                ],
              }),
            r.length > 0 &&
              jsx(`table`, {
                children: [
                  jsx(`thead`, {
                    children: jsx(`tr`, {
                      children: [
                        jsx(`th`, {
                          children: `Nahkampfwaffe`,
                        }),
                        jsx(`th`, {
                          children: `TP`,
                        }),
                        jsx(`th`, {
                          children: `TP/KK`,
                        }),
                        jsx(`th`, {
                          children: `INI`,
                        }),
                        jsx(`th`, {
                          children: `AT`,
                        }),
                        jsx(`th`, {
                          children: `PA`,
                        }),
                        jsx(`th`, {
                          children: `DK`,
                        }),
                        jsx(`th`, {
                          children: `BF`,
                        }),
                      ],
                    }),
                  }),
                  jsx(`tbody`, {
                    children: r.map((e) =>
                      jsx(
                        `tr`,
                        {
                          children: [
                            jsx(`td`, {
                              children: e.w.name,
                            }),
                            jsx(`td`, {
                              children: e.w.tp,
                            }),
                            jsx(`td`, {
                              children: e.w.tpkk,
                            }),
                            jsx(`td`, {
                              class: `n`,
                              children: e.ini,
                            }),
                            jsx(`td`, {
                              class: `n`,
                              children: e.at ?? `–`,
                            }),
                            jsx(`td`, {
                              class: `n`,
                              children: e.pa ?? `–`,
                            }),
                            jsx(`td`, {
                              children: e.w.dk,
                            }),
                            jsx(`td`, {
                              class: `n`,
                              children: e.w.bf ?? ``,
                            }),
                          ],
                        },
                        e.w.id,
                      ),
                    ),
                  }),
                ],
              }),
            i.length > 0 &&
              jsx(`table`, {
                children: [
                  jsx(`thead`, {
                    children: jsx(`tr`, {
                      children: [
                        jsx(`th`, {
                          children: `Fernkampfwaffe`,
                        }),
                        jsx(`th`, {
                          children: `TP`,
                        }),
                        jsx(`th`, {
                          children: `Reichweiten`,
                        }),
                        jsx(`th`, {
                          children: `FK`,
                        }),
                        jsx(`th`, {
                          children: `Munition`,
                        }),
                      ],
                    }),
                  }),
                  jsx(`tbody`, {
                    children: i.map((e) =>
                      jsx(
                        `tr`,
                        {
                          children: [
                            jsx(`td`, {
                              children: e.w.name,
                            }),
                            jsx(`td`, {
                              children: e.w.tp,
                            }),
                            jsx(`td`, {
                              children: e.w.reichweiten,
                            }),
                            jsx(`td`, {
                              class: `n`,
                              children: e.fk ?? `–`,
                            }),
                            jsx(`td`, {
                              class: `n`,
                              children: e.w.munition ?? ``,
                            }),
                          ],
                        },
                        e.w.id,
                      ),
                    ),
                  }),
                ],
              }),
            e.kampf.ruestung.length > 0 &&
              jsx(`p`, {
                children: [
                  `Rüstung: `,
                  e.kampf.ruestung
                    .filter((e) => e.an)
                    .map((e) => e.name)
                    .join(`, `) || `–`,
                  ` · gRS `,
                  a.grs,
                  ` · BE `,
                  a.be,
                  ` · `,
                  RUESTUNG_ZONEN.map((e, t) => `${e} ${a.rs[t]}`).join(`, `),
                ],
              }),
          ],
        }),
      c.length > 0 &&
        jsx(`section`, {
          children: [
            jsx(`h2`, {
              children: `Zauber`,
            }),
            jsx(`table`, {
              children: [
                jsx(`thead`, {
                  children: jsx(`tr`, {
                    children: [
                      jsx(`th`, {
                        children: `Zauber`,
                      }),
                      jsx(`th`, {
                        children: `Probe`,
                      }),
                      jsx(`th`, {
                        children: `ZfW`,
                      }),
                      jsx(`th`, {
                        children: `Kosten`,
                      }),
                      jsx(`th`, {
                        children: `ZD`,
                      }),
                      jsx(`th`, {
                        children: `RW`,
                      }),
                      jsx(`th`, {
                        children: `WD`,
                      }),
                    ],
                  }),
                }),
                jsx(`tbody`, {
                  children: c.map(([e, t]) => {
                    let n = zauberDaten.get(e);
                    return jsx(
                      `tr`,
                      {
                        children: [
                          jsx(`td`, {
                            children: [e, t.rep ? ` (${t.rep})` : ``],
                          }),
                          jsx(`td`, {
                            children: n?.probe.join(`/`),
                          }),
                          jsx(`td`, {
                            class: `n`,
                            children: t.zfw,
                          }),
                          jsx(`td`, {
                            children: n?.kosten,
                          }),
                          jsx(`td`, {
                            children: n?.zd,
                          }),
                          jsx(`td`, {
                            children: n?.rw,
                          }),
                          jsx(`td`, {
                            children: n?.wd,
                          }),
                        ],
                      },
                      e,
                    );
                  }),
                }),
              ],
            }),
          ],
        }),
      (e.magie.rituale.length > 0 || e.magie.artefakte.length > 0) &&
        jsx(`section`, {
          children: [
            jsx(`h2`, {
              children: `Rituale und Artefakte`,
            }),
            e.magie.rituale.map((t) =>
              jsx(
                `div`,
                {
                  children: [
                    t.name,
                    ` (`,
                    [t.probe.join(`/`), [Pa(e, t)?.name, Pa(e, t)?.rkw].filter((x) => x != null && x !== ``).join(` `)].filter(Boolean).join(`, `),
                    `)`,
                    t.kosten ? ` · ${kostenDruck(t.kosten)}` : ``,
                  ],
                },
                t.id,
              ),
            ),
            e.magie.artefakte.map((e) =>
              jsx(
                `div`,
                {
                  children: [
                    e.name,
                    `: `,
                    e.art,
                    e.max ? ` · Ladungen ${e.akt}/${e.max}` : ``,
                  ],
                },
                e.id,
              ),
            ),
          ],
        }),
      (e.liturgiekenntnis.taw !== null ||
        Object.keys(e.liturgien).length > 0) &&
        jsx(`section`, {
          children: [
            jsx(`h2`, {
              children: `Liturgien`,
            }),
            e.liturgiekenntnis.taw !== null &&
              jsx(`p`, {
                children: [
                  `Liturgiekenntnis`,
                  e.liturgiekenntnis.gottheit
                    ? ` (${e.liturgiekenntnis.gottheit})`
                    : ``,
                  `: `,
                  e.liturgiekenntnis.taw,
                  ` (`,
                  e.liturgiekenntnis.probe.join(`/`),
                  `)`,
                ],
              }),
            jsx(`p`, {
              children: Object.keys(e.liturgien)
                .map((e) => {
                  let t = liturgieDaten.get(e);
                  return `${e}${t?.grad !== `` && t ? ` (Grad ${t.grad}${t.mod === `` ? `` : `, ${mitVorzeichen(Number(t.mod))}`})` : ``}`;
                })
                .join(` · `),
            }),
          ],
        }),
      jsx(`section`, {
        children: [
          jsx(`h2`, {
            children: `Ausrüstung und Geld`,
          }),
          jsx(`p`, {
            children:
              e.verw.inventar
                .map((e) => `${e.anzahl > 1 ? e.anzahl + `× ` : ``}${e.name}`)
                .join(` · `) || `–`,
          }),
          jsx(`p`, {
            children: [
              `Geld: `,
              l.D,
              ` D, `,
              l.S,
              ` S, `,
              l.H,
              ` H, `,
              l.K,
              ` K`,
              regelAn(e, `Last`) &&
                ` · Last ${String(t.last).replace(`.`, `,`)} Stein (Tragkraft ${t.tragkraft})`,
            ],
          }),
        ],
      }),
      (e.notizen || (e.notizbuch ?? []).length > 0) &&
        jsx(`section`, {
          children: [
            jsx(`h2`, {
              children: `Notizen`,
            }),
            e.notizen &&
              jsx(`p`, {
                style: `white-space:pre-wrap`,
                children: e.notizen,
              }),
            [...(e.notizbuch ?? [])]
              .sort((e, t) => e.datum.localeCompare(t.datum))
              .map((e) =>
                jsx(
                  `div`,
                  {
                    class: `db-block`,
                    style: `margin:4px 0`,
                    children: [
                      jsx(`b`, {
                        children: [
                          e.datum.split(`-`).reverse().join(`.`),
                          e.kat ? ` · ${e.kat}` : ``,
                          e.titel ? ` · ${e.titel}` : ``,
                        ],
                      }),
                      jsx(`p`, {
                        style: `white-space:pre-wrap;margin:1px 0 0`,
                        children: e.text,
                      }),
                    ],
                  },
                  e.id,
                ),
              ),
          ],
        }),
      jsx(`div`, {
        class: `f`,
        style: `margin-top:8px`,
        children: [
          `Herdfeuer · Heldenbogen DSA 4.1 · App-Version `,
          __APP_VERSION__,
          ` · gedruckt am `,
          new Date().toLocaleDateString(`de-DE`),
        ],
      }),
    ],
  });
}

// --- 1.18: Druck – Heldenbogen im klassischen DSA-4.1-Stil (Standard) ---
/** 1.160: Sonderfertigkeiten mit „Gilt für“ */
function sfDruck(e) {
  return Object.keys(e.sf).filter((n) => sfDaten.has(n)).map((n) => (String(e.sf[n]?.ziel ?? ``).trim() ? `${n} (${e.sf[n].ziel})` : n));
}
/** „AsP“ nur an Zahlen und Würfel hängen */
const kostenDruck = (k) => (!k ? `` : /^[\d\sW+*/×–-]+$/.test(k) ? `${k} AsP` : k);
function bgBox(e, t, n = ``) {
  return jsx(`section`, {
    class: `bg-box ` + n,
    children: [
      jsx(`h3`, {
        children: e,
      }),
      t,
    ],
  });
}

function bgFeld(e, t, n = ``) {
  return jsx(`div`, {
    class: `bg-feld ` + n,
    children: [
      jsx(`span`, {
        class: `bg-wert`,
        children: t === `` || t == null ? ` ` : String(t),
      }),
      jsx(`label`, {
        children: e,
      }),
    ],
  });
}

function bgKaestchen(e, t, n) {
  let r = Math.max(0, Math.min(200, e || 0));
  return jsx(`div`, {
    class: `bg-leiste`,
    children: [
      jsx(`b`, {
        children: n,
      }),
      jsx(`div`, {
        class: `bg-kasten`,
        children: Array.from(
          {
            length: r,
          },
          (e, n) =>
            jsx(
              `i`,
              {
                class: n >= t ? `weg` : ``,
              },
              n,
            ),
        ),
      }),
      jsx(`span`, {
        children: [t, ` / `, e],
      }),
    ],
  });
}

function bgTabelle(e, t, n = ``) {
  return jsx(`table`, {
    class: `bg-tab ` + n,
    children: [
      jsx(`thead`, {
        children: jsx(`tr`, {
          children: e.map((e) =>
            jsx(
              `th`,
              {
                children: e,
              },
              e,
            ),
          ),
        }),
      }),
      jsx(`tbody`, {
        children: t.length
          ? t.map((e, t) =>
              jsx(
                `tr`,
                {
                  children: e.map((e, t) =>
                    jsx(
                      `td`,
                      {
                        class: t ? `z` : ``,
                        children: e ?? ``,
                      },
                      t,
                    ),
                  ),
                },
                t,
              ),
            )
          : jsx(`tr`, {
              children: jsx(`td`, {
                colSpan: e.length,
                class: `leer`,
                children: `–`,
              }),
            }),
      }),
    ],
  });
}

function Bogen41() {
  let e = aktHeld.value,
    t = heldWerte.value,
    n = kampftalentWerte(e, t),
    r = nahkampfWerte(e, t, n),
    i = fernkampfWerte(e, t, n),
    a = ruestungWerte(e.kampf, regelAn(e, `Zonen`)),
    o = TALENTE.filter((t) => t.name in e.talente),
    s = [...new Set(o.map((e) => e.gruppe))],
    c = Object.entries(e.zauber).sort((e, t) => e[0].localeCompare(t[0], `de`)),
    l = e.verw.geld,
    u = Object.entries(e.vn).filter(([e]) => vnDaten.get(e)?.typ === `V`),
    d = Object.entries(e.vn).filter(([e]) => vnDaten.get(e)?.typ !== `V`),
    f = ([e, t]) =>
      `${e}${vnDaten.get(e)?.stufig || vnDaten.get(e)?.typ === `S` ? ` ` + t.stufe : ``}${t.ziel ? ` (${t.ziel})` : ``}`,
    p = e.bild || heldPortrait(e, t),
    m =
      c.length > 0 ||
      e.magie.rituale.length > 0 ||
      e.liturgiekenntnis.taw !== null ||
      Object.keys(e.liturgien).length > 0,
    h = (t) =>
      jsx(`div`, {
        class: `bg-fuss`,
        children: [
          `Herdfeuer · Heldenbogen DSA 4.1 · `,
          e.name || `Unbenannt`,
          ` · Bogen `,
          t,
        ],
      }),
    g = 1;
  return jsx(`div`, {
    class: `druckbogen bogen41`,
    children: [
      jsx(`div`, {
        class: `bg-seite`,
        children: [
          jsx(`div`, {
            class: `bg-titel`,
            children: [
              jsx(`div`, {
                children: `Heldenbogen`,
              }),
              jsx(`small`, {
                children: `Das Schwarze Auge · Regeledition 4.1`,
              }),
            ],
          }),
          jsx(`div`, {
            class: `bg-zeile`,
            children: [
              bgBox(
                `Persönliche Daten`,
                jsx(`div`, {
                  class: `bg-raster bg-r3`,
                  children: [
                    bgFeld(`Name`, e.name, `breit`),
                    bgFeld(`Spieler`, e.spieler),
                    bgFeld(`Rasse`, e.rasse),
                    bgFeld(`Kultur`, kulturName(e)),
                    bgFeld(`Profession`, professionMitZweiter(e)),
                    bgFeld(`Geschlecht`, e.geschlecht),
                    bgFeld(`Alter`, e.alter),
                    bgFeld(`Größe`, e.groesse),
                    bgFeld(`Gewicht`, e.gewicht),
                    bgFeld(`Haarfarbe`, e.haar),
                    bgFeld(`Augenfarbe`, e.augen),
                    bgFeld(`Stand`, e.stand),
                    bgFeld(`Titel`, e.titel),
                    bgFeld(`Sozialstatus`, e.so),
                  ],
                }),
                `grow`,
              ),
              jsx(`div`, {
                class: `bg-bild`,
                children: p
                  ? jsx(`img`, {
                      src: p,
                      alt: ``,
                    })
                  : jsx(`span`, {
                      children: `Bild`,
                    }),
              }),
            ],
          }),
          jsx(`div`, {
            class: `bg-zeile`,
            children: [
              bgBox(
                `Eigenschaften`,
                bgTabelle(
                  [`Eigenschaft`, `Start`, `Akt.`, `Max.`],
                  EIGENSCHAFTEN.map((e) => [
                    `${EIG_NAMEN[e]} (${e})`,
                    t.startwert?.[e] ?? ``,
                    t.eig[e],
                    t.max[e],
                  ]),
                ),
                `grow`,
              ),
              bgBox(
                `Basiswerte`,
                bgTabelle(
                  [`Wert`, ``],
                  [
                    [`Lebensenergie (LeP)`, t.lepMax],
                    [`Ausdauer (AuP)`, t.aupMax],
                    ...(t.aspMax ? [[`Astralenergie (AsP)`, t.aspMax]] : []),
                    ...(t.kapMax ? [[`Karmaenergie (KaP)`, t.kapMax]] : []),
                    [`Magieresistenz`, t.mr],
                    [`INI-Basiswert`, t.iniBasis],
                    [`AT-Basiswert`, t.atBasis],
                    [`PA-Basiswert`, t.paBasis],
                    [`FK-Basiswert`, t.fkBasis],
                    [`Ausweichen`, t.ausweichen],
                    [`Wundschwelle`, String(t.ws).replace(`.`, `,`)],
                    [`Geschwindigkeit`, t.gs],
                  ],
                ),
                `grow`,
              ),
            ],
          }),
          jsx(`div`, {
            class: `bg-zeile`,
            children: [
              bgBox(
                `Vorteile`,
                jsx(`p`, {
                  children: u.map(f).join(` · `) || `–`,
                }),
                `grow`,
              ),
              bgBox(
                `Nachteile`,
                jsx(`p`, {
                  children: d.map(f).join(` · `) || `–`,
                }),
                `grow`,
              ),
            ],
          }),
          bgBox(
            `Sonderfertigkeiten`,
            jsx(`p`, {
              children:
                sfDruck(e).join(` · `) || `–`,
            }),
          ),
          bgBox(
            `Abenteuerpunkte`,
            jsx(`div`, {
              class: `bg-raster bg-r3`,
              children: [
                bgFeld(`gesamt`, e.ap.gesamt),
                bgFeld(`ausgegeben`, e.ap.ausgegeben),
                bgFeld(`frei`, t.apFrei),
              ],
            }),
          ),
          h(g++),
        ],
      }),
      jsx(`div`, {
        class: `bg-seite`,
        children: [
          jsx(`div`, {
            class: `bg-titel klein`,
            children: jsx(`div`, {
              children: `Talente`,
            }),
          }),
          jsx(`div`, {
            class: `bg-spalten`,
            children: s.map((n) =>
              bgBox(
                n,
                bgTabelle(
                  [`Talent`, `Probe`, `eBE`, `TaW`],
                  o
                    .filter((e) => e.gruppe === n)
                    .map((n) => [
                      n.name +
                        (e.talente[n.name].spez
                          ? ` (${e.talente[n.name].spez})`
                          : ``),
                      n.probe.join(`/`),
                      n.be && n.be !== `-`
                        ? mitVorzeichen(effektiveBE(n.be, t.beEff))
                        : `–`,
                      jsx(`b`, {
                        children: e.talente[n.name].taw,
                      }),
                    ]),
                ),
                `keinbruch`,
              ),
            ),
          }),
          h(g++),
        ],
      }),
      jsx(`div`, {
        class: `bg-seite`,
        children: [
          jsx(`div`, {
            class: `bg-titel klein`,
            children: jsx(`div`, {
              children: `Kampfbogen`,
            }),
          }),
          bgBox(
            `Energie`,
            jsx(Fragment, {
              children: [
                bgKaestchen(t.lepMax, t.lep, `LeP`),
                bgKaestchen(t.aupMax, t.aup, `AuP`),
                t.aspMax > 0 && bgKaestchen(t.aspMax, t.asp, `AsP`),
                t.kapMax > 0 && bgKaestchen(t.kapMax, t.kap, `KaP`),
                jsx(`div`, {
                  class: `bg-raster bg-r4`,
                  style: `margin-top:4px`,
                  children: [
                    bgFeld(`INI-Basis`, t.iniBasis),
                    bgFeld(`Ausweichen`, t.ausweichen),
                    bgFeld(`Wundschwelle`, String(t.ws).replace(`.`, `,`)),
                    bgFeld(`eBE / BE Rüstung`, `${t.beEff} / ${t.beRuest}`),
                  ],
                }),
              ],
            }),
          ),
          bgBox(
            `Kampftalente`,
            bgTabelle(
              [`Kampftalent`, `TaW`, `AT`, `PA`],
              [...n.values()].map((e) => [
                e.name,
                e.taw,
                jsx(`b`, {
                  children: e.at,
                }),
                jsx(`b`, {
                  children: e.pa ?? `–`,
                }),
              ]),
            ),
          ),
          bgBox(
            `Nahkampfwaffen`,
            bgTabelle(
              [`Waffe`, `TP`, `TP/KK`, `INI`, `AT`, `PA`, `DK`, `BF`],
              r.map((e) => [
                e.w.name,
                e.w.tp,
                e.w.tpkk,
                e.ini,
                jsx(`b`, {
                  children: e.at ?? `–`,
                }),
                jsx(`b`, {
                  children: e.pa ?? `–`,
                }),
                e.w.dk,
                e.w.bf ?? ``,
              ]),
            ),
          ),
          bgBox(
            `Fernkampfwaffen`,
            bgTabelle(
              [`Waffe`, `TP`, `Reichweiten`, `FK`, `Munition`],
              i.map((e) => [
                e.w.name,
                e.w.tp,
                e.w.reichweiten,
                jsx(`b`, {
                  children: e.fk ?? `–`,
                }),
                e.w.munition ?? ``,
              ]),
            ),
          ),
          jsx(`div`, {
            class: `bg-zeile`,
            children: [
              bgBox(
                `Rüstung`,
                jsx(Fragment, {
                  children: [
                    jsx(`p`, {
                      children:
                        e.kampf.ruestung
                          .filter((e) => e.an)
                          .map((e) => e.name)
                          .join(`, `) || `–`,
                    }),
                    jsx(`div`, {
                      class: `bg-raster bg-r4`,
                      children: [
                        bgFeld(`gRS`, a.grs),
                        bgFeld(`BE`, a.be),
                        ...RUESTUNG_ZONEN.map((e, t) => bgFeld(e, a.rs[t])),
                      ],
                    }),
                  ],
                }),
                `grow`,
              ),
              regelAn(e, `Wunden`) &&
                bgBox(
                  `Wunden`,
                  jsx(`div`, {
                    class: `bg-wunden`,
                    children: (regelAn(e, `Zonen`) ? ZONEN : [`Wunden`]).map(
                      (t, n) =>
                        jsx(
                          `div`,
                          {
                            children: [
                              jsx(`span`, {
                                children: t,
                              }),
                              jsx(`span`, {
                                class: `bg-kreise`,
                                children: [0, 1, 2].map((t) =>
                                  jsx(
                                    `i`,
                                    {
                                      class:
                                        t <
                                        (regelAn(e, `Zonen`)
                                          ? e.wunden[n]
                                          : e.wunden.reduce((e, t) => e + t, 0))
                                          ? `voll`
                                          : ``,
                                    },
                                    t,
                                  ),
                                ),
                              }),
                            ],
                          },
                          t,
                        ),
                    ),
                  }),
                ),
            ],
          }),
          h(g++),
        ],
      }),
      m &&
        jsx(`div`, {
          class: `bg-seite`,
          children: [
            jsx(`div`, {
              class: `bg-titel klein`,
              children: jsx(`div`, {
                children: c.length ? `Zauberbogen` : `Liturgiebogen`,
              }),
            }),
            c.length > 0 &&
              bgBox(
                `Zauber`,
                bgTabelle(
                  [`Zauber`, `Probe`, `ZfW`, `Kosten`, `ZD`, `RW`, `WD`],
                  c.map(([e, t]) => {
                    let n = zauberDaten.get(e);
                    return [
                      e + (t.rep ? ` (${t.rep})` : ``),
                      n?.probe.join(`/`),
                      jsx(`b`, {
                        children: t.zfw,
                      }),
                      n?.kosten,
                      n?.zd,
                      n?.rw,
                      n?.wd,
                    ];
                  }),
                ),
              ),
            e.magie.rituale.length > 0 &&
              bgBox(
                `Rituale`,
                bgTabelle(
                  [`Ritual`, `Probe`, `Kosten`],
                  e.magie.rituale.map((e) => [
                    e.name,
                    e.probe.join(`/`),
                    kostenDruck(e.kosten),
                  ]),
                ),
              ),
            e.magie.artefakte.length > 0 &&
              bgBox(
                `Artefakte`,
                bgTabelle(
                  [`Artefakt`, `Art`, `Ladungen`],
                  e.magie.artefakte.map((e) => [
                    e.name,
                    e.art,
                    e.max ? `${e.akt}/${e.max}` : ``,
                  ]),
                ),
              ),
            (e.liturgiekenntnis.taw !== null ||
              Object.keys(e.liturgien).length > 0) &&
              bgBox(
                `Liturgien`,
                jsx(Fragment, {
                  children: [
                    e.liturgiekenntnis.taw !== null &&
                      jsx(`p`, {
                        children: [
                          `Liturgiekenntnis`,
                          e.liturgiekenntnis.gottheit
                            ? ` (${e.liturgiekenntnis.gottheit})`
                            : ``,
                          `: `,
                          jsx(`b`, {
                            children: e.liturgiekenntnis.taw,
                          }),
                          ` (`,
                          e.liturgiekenntnis.probe.join(`/`),
                          `)`,
                        ],
                      }),
                    bgTabelle(
                      [`Liturgie`, `Grad`, `Mod.`],
                      Object.keys(e.liturgien).map((e) => {
                        let t = liturgieDaten.get(e);
                        return [
                          e,
                          t?.grad ?? ``,
                          t && t.mod !== `` ? mitVorzeichen(Number(t.mod)) : ``,
                        ];
                      }),
                    ),
                  ],
                }),
              ),
            h(g++),
          ],
        }),
      jsx(`div`, {
        class: `bg-seite`,
        children: [
          jsx(`div`, {
            class: `bg-titel klein`,
            children: jsx(`div`, {
              children: `Ausrüstung`,
            }),
          }),
          bgBox(
            `Gegenstände`,
            ((l, m) =>
              jsx(`div`, { class: `bg-zwei`, children: [l.slice(0, m), l.slice(m)].filter((x, i) => !i || x.length).map((x) => bgTabelle([`Gegenstand`, `Anzahl`], x)) }))(
              e.verw.inventar.map((e) => [e.name, e.anzahl ?? 1]),
              Math.ceil(e.verw.inventar.length / 2),
            ),
          ),
          bgBox(
            `Geld`,
            jsx(`div`, {
              class: `bg-raster bg-r4`,
              children: [
                bgFeld(`Dukaten`, l.D),
                bgFeld(`Silbertaler`, l.S),
                bgFeld(`Heller`, l.H),
                bgFeld(`Kreuzer`, l.K),
              ],
            }),
          ),
          regelAn(e, `Last`) &&
            bgBox(
              `Last`,
              jsx(`div`, {
                class: `bg-raster bg-r3`,
                children: [
                  bgFeld(`Last (Stein)`, String(t.last).replace(`.`, `,`)),
                  bgFeld(`Tragkraft`, t.tragkraft),
                  bgFeld(`BE durch Last`, t.beLast),
                ],
              }),
            ),
          e.notizen &&
            bgBox(
              `Notizen`,
              jsx(`p`, {
                style: `white-space:pre-wrap`,
                children: e.notizen,
              }),
            ),
          h(g++),
        ],
      }),
    ],
  });
}

function pdfDb() {
  return new Promise((e, t) => {
    let n = indexedDB.open(PDF_DB, 1);
    ((n.onupgradeneeded = () => n.result.createObjectStore(`dateien`)),
      (n.onsuccess = () => e(n.result)),
      (n.onerror = () => t(n.error)));
  });
}

async function pdfLesen() {
  let e = await pdfDb();
  return new Promise((t) => {
    let n = e.transaction(`dateien`).objectStore(`dateien`).get(`bogen`);
    ((n.onsuccess = () => t(n.result ?? null)), (n.onerror = () => t(null)));
  });
}

async function pdfSchreiben(e) {
  let t = await pdfDb();
  return new Promise((n, r) => {
    let i = t.transaction(`dateien`, `readwrite`);
    (e
      ? i.objectStore(`dateien`).put(e, `bogen`)
      : i.objectStore(`dateien`).delete(`bogen`),
      (i.oncomplete = () => n()),
      (i.onerror = () => r(i.error)));
  });
}

function pdfWerte(e, t) {
  let n = {},
    r = (e, t) => {
      t === `` ||
        t == null ||
        (Array.isArray(e) ? e : [e]).forEach(
          (e) => (n[pdfNorm(e)] = String(t)),
        );
    };
  (r([`Name`, `Heldenname`, `Name des Helden`, `Charaktername`], e.name),
    r([`Spieler`, `Spielername`], e.spieler),
    r(`Rasse`, e.rasse),
    r(`Kultur`, kulturName(e)),
    r(`Profession`, professionMitZweiter(e)),
    r(`Geschlecht`, e.geschlecht),
    r(`Alter`, e.alter),
    r(`Größe`, e.groesse),
    r(`Gewicht`, e.gewicht),
    r([`Haarfarbe`, `Haare`, `Haar`], e.haar),
    r([`Augenfarbe`, `Augen`], e.augen),
    r(`Stand`, e.stand),
    r(`Titel`, e.titel),
    r([`Sozialstatus`, `SO`], e.so));
  for (let n of EIGENSCHAFTEN)
    (r([n, EIG_NAMEN[n], n + `akt`, n + `aktuell`, n + `wert`], t.eig[n]),
      r([n + `start`, n + `startwert`], t.startwert?.[n]),
      r([n + `max`], t.max[n]));
  (r([`LE`, `LeP`, `Lebensenergie`, `LEmax`, `LePmax`], t.lepMax),
    r([`AU`, `AuP`, `Ausdauer`, `AUmax`, `AuPmax`], t.aupMax),
    t.aspMax && r([`AE`, `AsP`, `Astralenergie`, `AEmax`, `AsPmax`], t.aspMax),
    t.kapMax && r([`KE`, `KaP`, `Karmaenergie`, `KEmax`, `KaPmax`], t.kapMax),
    r([`MR`, `Magieresistenz`], t.mr),
    r([`INI`, `INIBasis`, `INIBasiswert`, `Initiative`], t.iniBasis),
    r([`AT`, `ATBasis`, `ATBasiswert`, `AttackeBasiswert`], t.atBasis),
    r([`PA`, `PABasis`, `PABasiswert`, `ParadeBasiswert`], t.paBasis),
    r([`FK`, `FKBasis`, `FKBasiswert`, `FernkampfBasiswert`], t.fkBasis),
    r(`Ausweichen`, t.ausweichen),
    r([`WS`, `Wundschwelle`], String(t.ws).replace(`.`, `,`)),
    r([`GS`, `Geschwindigkeit`], t.gs),
    r([`BE`, `eBE`], t.beEff),
    r([`AP`, `APgesamt`, `Abenteuerpunkte`], e.ap.gesamt),
    r([`APausgegeben`, `ausgegeben`], e.ap.ausgegeben),
    r([`APfrei`, `APuebrig`, `frei`], t.apFrei),
    r(
      [`Vorteile`],
      Object.entries(e.vn)
        .filter(([e]) => vnDaten.get(e)?.typ === `V`)
        .map(([e]) => e)
        .join(`, `),
    ),
    r(
      [`Nachteile`],
      Object.entries(e.vn)
        .filter(([e]) => vnDaten.get(e)?.typ !== `V`)
        .map(([e]) => e)
        .join(`, `),
    ),
    r([`Sonderfertigkeiten`, `SF`], Object.keys(e.sf).join(`, `)),
    r([`Dukaten`], e.verw.geld.D),
    r([`Silbertaler`], e.verw.geld.S),
    r([`Heller`], e.verw.geld.H),
    r([`Kreuzer`], e.verw.geld.K));
  for (let [t, n] of Object.entries(e.talente)) r([t, t + `TaW`], n.taw);
  for (let [t, n] of Object.entries(e.zauber)) r([t, t + `ZfW`], n.zfw);
  for (let e of kampftalentWerte(aktHeld.value, t).values())
    (r([e.name + `AT`], e.at),
      r([e.name + `PA`], e.pa),
      r([e.name + `TaW`], e.taw));
  return n;
}

async function pdfAusfuellen(e, t, n) {
  let r = await import(`./pdf-lib.esm.min.js`),
    i = await r.PDFDocument.load(e, {
      ignoreEncryption: !0,
    }),
    a = i.getForm(),
    o = a.getFields(),
    s = pdfWerte(t, n),
    c = Object.keys(s).sort((e, t) => t.length - e.length),
    l = 0,
    u = [];
  for (let e of o) {
    let t = e.getName(),
      n = pdfNorm(t.split(`.`).pop()),
      i =
        s[n] ??
        (n.length > 3
          ? s[
              c.find(
                (e) =>
                  e.length > 3 &&
                  n.startsWith(e) &&
                  /^\d*$/.test(n.slice(e.length)),
              )
            ]
          : void 0);
    if (i === void 0 || !(e instanceof r.PDFTextField)) {
      e instanceof r.PDFTextField && u.push(t);
      continue;
    }
    try {
      (e.setText(i), l++);
    } catch {
      u.push(t);
    }
  }
  try {
    a.updateFieldAppearances();
  } catch {}
  return {
    bytes: await i.save(),
    gefuellt: l,
    felder: o.length,
    offen: u,
  };
}

function DruckPdf() {
  let [e, t] = useState(null),
    [n, r] = useState(``),
    [i, a] = useState(null),
    o = useRef(null);
  useEffect(() => {
    pdfLesen()
      .then((e) => t(e || !1))
      .catch(() => t(!1));
  }, []);
  let s = async (e) => {
      let n = e.target.files?.[0];
      if (!n) return;
      let i = await n.arrayBuffer();
      (await pdfSchreiben({
        name: n.name,
        daten: i,
        t: Date.now(),
      }),
        t({
          name: n.name,
          daten: i,
          t: Date.now(),
        }),
        a(null),
        r(``));
    },
    c = async () => {
      (r(`Fülle den Bogen aus …`), a(null));
      try {
        let t = await pdfAusfuellen(e.daten, aktHeld.value, heldWerte.value);
        if (!t.felder) {
          r(
            `Diese PDF hat keine ausfüllbaren Formularfelder. Wähle die ausfüllbare Version des Heldenbogens oder nutze den Standard-Bogen.`,
          );
          return;
        }
        let n = new Blob([t.bytes], {
            type: `application/pdf`,
          }),
          i = `Heldenbogen ${aktHeld.value.name || `Held`}.pdf`;
        (a({
          ...t,
          url: URL.createObjectURL(n),
          datei: new File([n], i, {
            type: `application/pdf`,
          }),
          name: i,
        }),
          r(``));
      } catch (e) {
        r(`Die PDF konnte nicht gelesen werden: ` + fehlerText(e));
      }
    };
  return jsx(`div`, {
    class: `card`,
    children: [
      jsx(`b`, {
        children: [`Eigener offizieller Bogen`, jsx(InfoI, { text: `Wähle einmal die ausfüllbare PDF des offiziellen DSA-4.1-Heldenbogens von deinem Handy. Sie wird nur auf diesem Gerät gespeichert – nie hochgeladen. Die App trägt die Werte deines Helden in die Formularfelder ein.` })],
      }),
      e === null &&
        jsx(`div`, {
          class: `small muted`,
          children: `Lade …`,
        }),
      e === !1 &&
        jsx(`button`, {
          class: `btn block`,
          onClick: () => o.current?.click(),
          children: `PDF auswählen …`,
        }),
      e &&
        jsx(Fragment, {
          children: [
            jsx(`div`, {
              class: `small`,
              children: [
                `Gespeichert: `,
                jsx(`b`, {
                  children: e.name,
                }),
              ],
            }),
            jsx(`div`, {
              class: `row`,
              style: `margin-top:10px;gap:8px`,
              children: [
                jsx(`button`, {
                  class: `btn grow`,
                  onClick: c,
                  children: `Bogen ausfüllen`,
                }),
                jsx(`button`, {
                  class: `btn ton`,
                  onClick: () => o.current?.click(),
                  children: `Andere PDF`,
                }),
              ],
            }),
            jsx(`button`, {
              class: `btn txt gefahr`,
              style: `padding-left:0;margin-top:4px`,
              onClick: async () => (await pdfSchreiben(null), t(!1), a(null)),
              children: `PDF vom Gerät entfernen`,
            }),
          ],
        }),
      jsx(`input`, {
        ref: o,
        type: `file`,
        accept: `application/pdf,.pdf`,
        style: `display:none`,
        onChange: s,
      }),
      n &&
        jsx(`div`, {
          class: `small`,
          style: `margin-top:10px`,
          children: n,
        }),
      i &&
        jsx(`div`, {
          style: `margin-top:12px`,
          children: [
            jsx(`div`, {
              class: `small`,
              children: [`${i.gefuellt} von ${i.felder} Feldern ausgefüllt.`],
            }),
            jsx(`div`, {
              class: `row`,
              style: `margin-top:8px;gap:8px`,
              children: [
                jsx(`a`, {
                  class: `btn grow`,
                  href: i.url,
                  target: `_blank`,
                  rel: `noopener`,
                  children: `Öffnen / drucken`,
                }),
                jsx(`a`, {
                  class: `btn ton`,
                  href: i.url,
                  download: i.name,
                  children: `Speichern`,
                }),
                navigator.canShare?.({
                  files: [i.datei],
                }) &&
                  jsx(`button`, {
                    class: `btn ton`,
                    onClick: () =>
                      navigator
                        .share({
                          files: [i.datei],
                          title: i.name,
                        })
                        .catch(() => {}),
                    children: `Teilen`,
                  }),
              ],
            }),
            i.offen.length > 0 &&
              jsx(`details`, {
                style: `margin-top:10px`,
                children: [
                  jsx(`summary`, {
                    class: `small`,
                    children: `${i.offen.length} Felder ohne Zuordnung anzeigen`,
                  }),
                  jsx(`div`, {
                    class: `small muted`,
                    style: `margin-top:6px;word-break:break-word`,
                    children: [
                      `Diese Felder kennt Herdfeuer nicht, trage sie bitte in der PDF von Hand ein: `,
                      i.offen.join(`, `),
                    ],
                  }),
                ],
              }),
          ],
        }),
    ],
  });
}

function DruckSeite() {
  let [e, t] = useState(() => localStorage.getItem(DRUCK_KEY) || `bogen`),
    n = (e) => {
      (t(e), localStorage.setItem(DRUCK_KEY, e));
    };
  return jsx(Fragment, {
    children: [
      jsx(`div`, {
        class: `chips`,
        style: `margin:0 0 10px`,
        children: [
          [`bogen`, `Heldenbogen (Standard)`],
          [`kompakt`, `Kompakt`],
          [`pdf`, `Offizieller Bogen (eigene PDF)`],
        ].map(([t, r]) =>
          jsx(
            `button`,
            {
              class: `chip` + (e === t ? ` on` : ``),
              onClick: () => n(t),
              children: r,
            },
            t,
          ),
        ),
      }),
      e === `pdf`
        ? jsx(DruckPdf, {})
        : jsx(Fragment, {
            children: [
              jsx(`div`, {
                class: `small muted`,
                style: `margin:0 4px 10px`,
                children: `Gedruckt wird über den Druckdialog des Browsers. Dort kannst du auch „Als PDF speichern“ wählen.`,
              }),
              jsx(`button`, {
                class: `btn block`,
                onClick: () => window.print(),
                children: `Drucken / als PDF speichern`,
              }),
              jsx(`div`, {
                class: `druck-vorschau`,
                children: jsx(e === `kompakt` ? DruckKompakt : Bogen41, {}),
              }),
            ],
          }),
    ],
  });
}

export {
  DruckKompakt,
  bgBox,
  bgFeld,
  bgKaestchen,
  bgTabelle,
  Bogen41,
  pdfDb,
  pdfLesen,
  pdfSchreiben,
  pdfWerte,
  pdfAusfuellen,
  DruckPdf,
  DruckSeite,
};
