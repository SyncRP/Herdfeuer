// Herdfeuer – Oberfläche: kampf (seit 1.93.4 aus app.js ausgelagert)
import { weltsicht } from '../kern/werte.js';
import { reitet } from '../kern/reiter.js';
import { spezKosten } from './talente.js';
import { RossManoever } from './rossmanoever.js';
import { zielSchritt } from './kartenwerk.js';
import { sicherSenden } from './einmal.js';
import { berechneWerte } from '../kern/werte.js';
import { eisBF, nebenBF, waffenLaenge } from '../kern/manoever.js';
import { AM_BODEN, orientieren, patzerAnwenden, waffenlosFolge } from '../kern/kampf.js';
import { entfernungKarte, entfernungVonHand } from './kartenwerk.js';
import { Zeichen, kachel, mz } from '../zeichen.js';
import { istMetall } from '../kern/repraesentation.js';
import { BegleiterAktionen, beglKampfId, begleiterIniSetzen, kampfBegleiter } from './begleiterkampf.js';
import { AngriffStand, ZielWahl, zielFrisch, fensterAngriff, kampfZiel, zielOffen, angriffLoeschen, angriffMelden, angriffStand, kampfGegner, meldeDaten, schadenMelden, weitereZiele, zielGegner, zielLage } from './heldangriff.js';
import {
  meldungAktuell,
  $l,
  El,
  Fragment,
  Icon,
  Tm,
  aktHeld,
  eu,
  heldAendern,
  heldWerte,
  jsx,
  letzterWurf,
  mc,
  offeneSicht,
  partyDaten,
  partySitzung,
  probeOeffnen,
  sheetSchliessen,
  tu,
  useEffect,
  useState,
  zeigeMeldung,
} from '../app.js';
import {
  Ai,
  Ci,
  Di,
  Fi,
  Gr,
  Ii,
  J,
  Jr,
  Mi,
  Pi,
  Ri,
  atemHolen,
  bruchTest,
  di,
  ei,
  nebenMods,
  fi,
  ii,
  mi,
  neueKampfrunde,
  lageLoesen,
  lageUebernehmen,
  rundeFolgen,
  pi,
  q,
  qr,
  si,
  ti,
  WM_PUNKTE,
  wmManText,
  wmManoeverListe,
  wmPunkte,
  wmVoraussetzungen,
  fkReichweiten,
  geschossRegel,
  koecherText,
  GESCHOSS_STANDARD,
  fkEntfIndex,
  fkSchritt,
  fkAktuelleWaffe,
  fkLadezeit,
} from '../kern/kampf.js';
import { zielenBuchen, aktionUmschalten, aktionenStand, KNOPF_SCHRITT, aktionNehmen, bewegenBuchen, bewegenZurueck, imKampf, langAbbrechen, langBeginnen, nAktionen } from '../kern/aktionen.js';
import {
  RechenSchritte,
  Y,
  fa,
  mitVorzeichen,
  eigenschaftsProbe,
} from '../kern/proben.js';
import { zauberDaten,
  An,
  Fn,
  Mn,
  Nn,
  P,
  Pn,
  RUESTUNG_ZONEN,
  Sn,
  Yt,
  ZONEN,
  _n,
  jn,
  kn,
  qs,
  regelAn,
  ruestungWerte,
  wzAktiv,
} from '../kern/werte.js';
import {
  Ei,
  G,
  Lr,
  ModWahl,
  Ni,
  SchalterFeld,
  Sheet,
  Ti,
  WurfErgebnis,
  Zaehler,
  fernkampfWerte,
  gi,
  initiativeWurf,
  kampftalentWerte,
  nahkampfWerte,
  talentProbe,
  vi,
  yi,
  zi,
  InfoI,
  gespannWaffe,
  reitenInKampf,
} from './bausteine.js';
import {
  Gs,
  Qs,
} from './held.js';
import {
  LaufendeEffekte,
  BegleiterSeite,
} from './meister.js';
import {
  Fl,
  Ml,
  Nl,
  Pl,
  Rl,
  SchnellSteiger,
  Tl,
  jl,
} from './talente.js';

function gefuehrteWaffe(e) {
  // 1.170: ein Held ohne geführte Waffe (waffe = null) darf hier nicht abstürzen
  let t = String(e.kampf.waffe ?? ``);
  if (e.kampf.nk.some((e) => e.id === t))
    return {
      typ: `nk`,
      id: t,
    };
  if (e.kampf.fk.some((e) => e.id === t))
    return {
      typ: `fk`,
      id: t,
    };
  if (t.startsWith(`kt:`) && e.kampf.talente[t.slice(3)])
    return {
      typ: `kt`,
      id: t,
    };
  if (e.kampf.nk[0])
    return {
      typ: `nk`,
      id: e.kampf.nk[0].id,
    };
  if (e.kampf.fk[0])
    return {
      typ: `fk`,
      id: e.kampf.fk[0].id,
    };
  let n = Object.keys(e.kampf.talente).find((e) => _n.get(e)?.art === `NK`);
  return n
    ? {
        typ: `kt`,
        id: `kt:` + n,
      }
    : null;
}

/** Zauber bzw. Liturgien für den Kampf: Favoriten, dann Schaden und Wirkungen auf Gegner, dann der Rest */
function kampfMagie(h, art) {
  let fav = new Set((h.verw.magieFav ?? []).filter((f) => !!f.lit === (art === `lit`)).map((f) => f.n)),
    rang = (n) => {
      let z = art === `zau` ? zauberDaten.get(n) : null;
      return fav.has(n) ? 0 : /Schaden/.test(z?.merkmale ?? ``) ? 1 : /Opfer|Gegner/.test(z?.wirkung ?? ``) ? 2 : 3;
    };
  return Object.keys((art === `zau` ? h.zauber : h.liturgien) ?? {})
    .sort((a, b) => rang(a) - rang(b) || a.localeCompare(b, `de`))
    .map((n) => [n, art === `zau` ? h.zauber[n].zfw : null]);
}
function KampfAktion({ onAktion: e }) {
  let t = aktHeld.value,
    n = heldWerte.value,
    r = kampftalentWerte(t, n),
    i = nahkampfWerte(t, n, r),
    a = fernkampfWerte(t, n, r),
    o = gefuehrteWaffe(t),
    s = (e) =>
      heldAendern((t) => {
        t.kampf.waffe = e;
      }),
    c = [...r.values()],
    l = null,
    u = null,
    d = null;
  if (o?.typ === `nk`) {
    let e = i.find((e) => e.w.id === o.id);
    ((l = e.at), (u = e.pa));
  } else if (o?.typ === `fk`) d = a.find((e) => e.w.id === o.id).fk;
  else if (o?.typ === `kt`) {
    let e = r.get(o.id.slice(3));
    e?.art === `FK` ? (d = e.at) : e && ((l = e.at), (u = e.pa));
  }
  let f =
      o?.typ === `nk` ||
      (o?.typ === `kt` && _n.get(o.id.slice(3))?.art === `NK`),
    // 1.94: Fernkampf nur, wenn wirklich eine Fernkampfwaffe bzw. ein Fernkampftalent gewählt ist
    istFK = o?.typ === `fk` || (o?.typ === `kt` && _n.get(o.id.slice(3))?.art === `FK`),
    p =
      t.kampf.neben === `Schild`
        ? ei(t, n, i.find((e) => e.w.id === o?.id)?.w.talent ?? (o?.typ === `kt` ? o.id.slice(3) : void 0))
        : t.kampf.neben === `Parierwaffe` && u !== null
          ? ti(t, u)
          : null,
    m = !t.kampf.nk.length && !t.kampf.fk.length && !c.length,
    // 1.143: Zauber und Liturgien stehen neben den Waffen
    [mag, setMag] = useState(``),
    [alleM, setAlleM] = useState(!1),
    mArten = [n.aspMax > 0 && Object.keys(t.zauber ?? {}).length > 0 && [`zau`, `Zauber`], n.kapMax > 0 && Object.keys(t.liturgien ?? {}).length > 0 && [`lit`, `Liturgien`]].filter(Boolean),
    mListe = mag ? kampfMagie(t, mag) : [],
    // 1.144: Held oder Begleiter handelt; wer am Zug ist, ist vorgewählt
    begl = kampfBegleiter(t),
    dran = meisterKampf(t)?.dran,
    [wer, setWer] = useState(``),
    bAkt = begl.find((x) => x.id === wer);
  useEffect(() => {
    let b = begl.find((x) => beglKampfId(t.id, x.id) === dran);
    b ? setWer(b.id) : dran === t.id && setWer(``);
  }, [dran]);
  return jsx(`div`, {
    class: `card`,
    children: [
      jsx(`h2`, {
        children: `Aktion`,
      }),
      begl.length > 0 && jsx(`div`, { class: `chips`, style: `margin-bottom:4px`, children: [[``, t.name || `Held`], ...begl.map((x) => [x.id, x.name])].map(([id, n]) => jsx(`button`, { type: `button`, class: `chip` + ((bAkt?.id ?? ``) === id ? ` on` : ``), "aria-pressed": (bAkt?.id ?? ``) === id, onClick: () => setWer(id), children: n }, id)) }),
      jsx(ZielWahl, { held: t }),
      bAkt && jsx(BegleiterAktionen, { b: bAkt }),
      !bAkt && mArten.length > 0 && jsx(`div`, { class: `aktion-art`, children: jsx(G, { value: mag, options: [[``, `Waffen`], ...mArten], onChange: (v) => (setMag(v), setAlleM(!1)) }) }),
      bAkt ? null : mag
        ? jsx(Fragment, { children: [
            jsx(`div`, { class: `aktionen zauber`, children: (alleM ? mListe : mListe.slice(0, 8)).map(([x, w]) => jsx(`button`, { class: `akt`, onClick: () => probeOeffnen(mag, x), children: [jsx(`span`, { children: x }), w != null && jsx(`b`, { children: w })] }, x)) }),
            mListe.length > 8 && jsx(`button`, { class: `btn txt block mit-pfeil`, "aria-expanded": alleM, onClick: () => setAlleM(!alleM), children: [alleM ? `Weniger zeigen` : `Alle ${mListe.length} zeigen`, jsx(`span`, { class: `pf` + (alleM ? ` auf` : ``), "aria-hidden": `true`, children: Icon.pfeil })] }),
          ] })
        : m
        ? jsx(`div`, {
            class: `muted small`,
            children: `Trage unten zuerst Kampftalente und Waffen ein.`,
          })
        : jsx(Fragment, {
            children: [
              !i.length && !a.length &&
                jsx(`div`, { class: `small muted`, style: `margin-bottom:6px`, children: `Keine Waffe eingetragen – waffenlos kämpfen:` }),
              jsx(`div`, {
                class: `chips`,
                style: `margin-bottom:12px`,
                children: [
                  i.map((e) =>
                    jsx(
                      `button`,
                      {
                        class: `chip` + (o?.id === e.w.id ? ` on` : ``),
                        onClick: () => s(e.w.id),
                        children: e.w.name || `Waffe`,
                      },
                      e.w.id,
                    ),
                  ),
                  a.map((e) =>
                    jsx(
                      `button`,
                      {
                        class: `chip` + (o?.id === e.w.id ? ` on` : ``),
                        onClick: () => s(e.w.id),
                        children: e.w.name || `Fernkampf`,
                      },
                      e.w.id,
                    ),
                  ),
                  jsx(iu, {
                    alsChip: !0,
                    an: o?.id === `kt:Raufen` || o?.id === `kt:Ringen`,
                    onWahl: () => o?.id === `kt:Raufen` || o?.id === `kt:Ringen` || s(t.kampf.talente.Raufen ? `kt:Raufen` : `kt:Ringen`),
                  }),
                  c
                    .filter(
                      (e) =>
                        e.name !== `Raufen` && e.name !== `Ringen` &&
                        !t.kampf.nk.some((t) => t.talent === e.name) &&
                        !t.kampf.fk.some((t) => t.talent === e.name),
                    )
                    .map((e) =>
                      jsx(
                        `button`,
                        {
                          class:
                            `chip` + (o?.id === `kt:` + e.name ? ` on` : ``),
                          onClick: () => s(`kt:` + e.name),
                          children: e.name,
                        },
                        e.name,
                      ),
                    ),
                ],
              }),
              f &&
                jsx(`div`, {
                  style: `margin-bottom:12px`,
                  children: [
                    jsx(G, {
                      value: t.kampf.neben,
                      options: [
                        [`keine`, `Nur Waffe`],
                        [`Schild`, `Schild`],
                        [`Parierwaffe`, `Parierwaffe`],
                      ].filter(([k]) => k === t.kampf.neben || k === `keine` || !(t.vn?.Einarmig || (t.vn?.Einhändig && k === `Parierwaffe`))),
                      onChange: (e) =>
                        heldAendern((t) => {
                          t.kampf.neben = e;
                        }),
                    }),
                    t.kampf.neben !== `keine` &&
                      (() => {
                        let e =
                            t.kampf.neben === `Schild`
                              ? [`S`, `SP`]
                              : [`P`, `SP`],
                          n = El.schilde.find(
                            (e) => e.name === t.kampf.nebenName,
                          );
                        return jsx(Fragment, {
                          children: [
                            jsx(Lr, {
                              label:
                                t.kampf.neben === `Schild`
                                  ? `Schild aus dem Arsenal`
                                  : `Parierwaffe aus dem Arsenal`,
                              value: t.kampf.nebenName ?? ``,
                              leerText: `eigener Wert`,
                              optionen: El.schilde
                                .filter((t) => e.includes(t.typ))
                                .map((e) => ({
                                  name: e.name,
                                  info: `WM ${e.wm}${regelAn(t, `WM`) ? ` · INI ${e.ini >= 0 ? `+` : ``}${e.ini}` : ``}${regelAn(t, `BF`) ? ` · BF ${e.bf}` : ``} · ${e.quelle}`,
                                })),
                              onChange: (e) =>
                                heldAendern(
                                  (t) => {
                                    t.kampf.nebenName = e || void 0;
                                    delete t.kampf.nebenBf;
                                    let n = El.schilde.find(
                                      (t) => t.name === e,
                                    );
                                    n ? ((t.kampf.nebenWM = n.wmPa), (t.kampf.nebenAT = n.wmAt), (t.kampf.nebenINI = n.ini)) : ((t.kampf.nebenAT = 0), (t.kampf.nebenINI = 0));
                                  },
                                  {
                                    art: `Kampf`,
                                    text: e ? `${e} gewählt` : `eigener Wert`,
                                  },
                                ),
                            }),
                            n &&
                              jsx(`div`, {
                                class: `small muted`,
                                style: `margin-top:4px`,
                                children: [
                                  [regelAn(t, `BF`) && `BF ${nebenBF(t)}.`, regelAn(t, `WM`) && (t.kampf.neben === `Schild` ? `AT- und INI-Modifikator sind bei der Hauptwaffe eingerechnet.` : `Der INI-Modifikator ist eingerechnet, die AT der Hauptwaffe bleibt gleich.`)].filter(Boolean).join(` `),
                                ],
                              }),
                          ],
                        });
                      })(),
                    t.kampf.neben !== `keine` &&
                      jsx(`div`, {
                        class: `row`,
                        style: `margin-top:8px`,
                        children: [
                          jsx(`span`, {
                            class: `grow small muted`,
                            children: [
                              `PA-WM `,
                              t.kampf.neben === `Schild`
                                ? `des Schildes`
                                : `der Parierwaffe`,
                            ],
                          }),
                          jsx(Zaehler, {
                            value: t.kampf.nebenWM,
                            onChange: (e) =>
                              heldAendern((t) => {
                                t.kampf.nebenWM = e;
                              }),
                            min: -9,
                            max: 9,
                          }),
                        ],
                      }),
                    t.kampf.neben !== `keine` && regelAn(t, `WM`) &&
                      [[`nebenAT`, `eigenAT`, t.kampf.neben === `Schild` ? `AT-WM (gilt für die Hauptwaffe)` : `AT-WM (nur Tod von Links)`], [`nebenINI`, `ini`, `INI-Modifikator`]].map(([k, m, l]) =>
                        jsx(`div`, {
                          class: `row`,
                          style: `margin-top:8px`,
                          children: [
                            jsx(`span`, { class: `grow small muted`, children: l }),
                            jsx(Zaehler, { value: nebenMods(t)[m], onChange: (e) => heldAendern((t) => { t.kampf[k] = e; }), min: -9, max: 9 }),
                          ],
                        }, k),
                      ),
                    t.kampf.neben === `Parierwaffe` &&
                      !P(t, `Linkhand`) &&
                      jsx(`div`, {
                        class: `small`,
                        style: `color:var(--bad);margin-top:6px`,
                        children: `Parierwaffe braucht die SF Linkhand.`,
                      }),
                  ],
                }),
              jsx(`div`, {
                class: `aktionen`,
                children: [
                  f &&
                    jsx(`button`, {
                      class: `akt`,
                      onClick: () =>
                        e({
                          art: `AT`,
                          wahl: o,
                        }),
                      children: [
                        jsx(`span`, {
                          children: `Attacke`,
                        }),
                        jsx(`b`, {
                          children: l ?? `–`,
                        }),
                      ],
                    }),
                  f &&
                    jsx(`button`, {
                      class: `akt`,
                      onClick: () =>
                        e({
                          art: `PA`,
                          wahl: o,
                        }),
                      children: [
                        jsx(`span`, {
                          children: [
                            `Parade`,
                            t.kampf.neben === `keine`
                              ? ``
                              : ` (${t.kampf.neben})`,
                          ],
                        }),
                        jsx(`b`, {
                          children: p ?? u ?? `–`,
                        }),
                      ],
                    }),
                  istFK &&
                    jsx(`button`, {
                      class: `akt`,
                      onClick: () =>
                        e({
                          art: `FK`,
                          wahl: o,
                        }),
                      children: [
                        jsx(`span`, {
                          children: `Fernkampf`,
                        }),
                        jsx(`b`, {
                          children: d ?? `–`,
                        }),
                      ],
                    }),
                  !f &&
                    t.kampf.neben === `Schild` &&
                    jsx(`button`, {
                      class: `akt`,
                      onClick: () =>
                        e({
                          art: `PA`,
                          wahl: o,
                        }),
                      children: [
                        jsx(`span`, {
                          children: `Schild-Parade`,
                        }),
                        jsx(`b`, {
                          children: ei(t, n),
                        }),
                      ],
                    }),
                  jsx(`button`, {
                    class: `akt`,
                    onClick: () =>
                      e({
                        art: `AW`,
                        wahl: o,
                      }),
                    children: [
                      jsx(`span`, {
                        children: `Ausweichen`,
                      }),
                      jsx(`b`, {
                        children: n.ausweichen,
                      }),
                    ],
                  }),
                ],
              }),
              u !== null &&
                f &&
                o?.typ === `nk` &&
                l === null &&
                jsx(`div`, {
                  class: `small`,
                  style: `color:var(--bad);margin-top:6px`,
                  children: `Kampftalent der Waffe ist nicht eingetragen.`,
                }),
            ],
          }),
    ],
  });
}

// 1.141: nur beherrschte Manöver zeigen; was mit dieser Waffe gerade nicht geht, steht als Text darunter
function Vl({ art: e, wert: t, onChange: n, waffe, talent }) {
  let r = aktHeld.value,
    alle = (e === `AT` ? di : e === `PA` ? fi : pi)
      .filter((i) => !i.sf || P(r, i.sf))
      .map((i) => [i, mi(r, e, i, waffe, talent, heldWerte.value.beEff)])
      .filter(([, a]) => !/fehlt$|^Optionalregel aus$/.test(a)),
    nicht = alle.filter(([i, a]) => a && i.id !== t);
  return jsx(Fragment, {
    children: [
      jsx(`div`, {
        class: `chips`,
        children: alle
          .filter(([i, a]) => !a || i.id === t)
          .map(([i, a]) =>
            jsx(`button`, { class: `chip` + (t === i.id ? ` on` : ``), title: a, onClick: () => n(i.id), children: i.id === 0 ? `kein Manöver` : i.name }, i.id),
          ),
      }),
      nicht.length > 0 && jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: `Gerade nicht möglich: ${nicht.map(([i, a]) => `${i.name} (${a})`).join(`, `)}` }),
    ],
  });
}

function Hl({ def: e, p: t, setP: n }) {
  return jsx(Fragment, {
    children: [
      e.hinweis &&
        jsx(`div`, {
          class: `small muted`,
          style: `margin-top:8px`,
          children: e.hinweis,
        }),
      e.params.map((e) =>
        jsx(
          `div`,
          {
            children: [
              jsx(`label`, {
                class: `fl`,
                children: e.l,
              }),
              e.opts
                ? jsx(`div`, {
                    class: `chips`,
                    children: e.opts.map(([r, i]) =>
                      jsx(
                        `button`,
                        {
                          class:
                            `chip` + ((t[e.k] ?? e.def) === r ? ` on` : ``),
                          onClick: () =>
                            n({
                              ...t,
                              [e.k]: r,
                            }),
                          children: i,
                        },
                        r,
                      ),
                    ),
                  })
                : jsx(Zaehler, {
                    value: t[e.k] ?? e.def,
                    onChange: (r) =>
                      n({
                        ...t,
                        [e.k]: r,
                      }),
                    min: 0,
                  }),
            ],
          },
          e.k,
        ),
      ),
    ],
  });
}

/** 1.156: Zwergenwuchs – Menschenwaffen −1/−1/−1, ab 1,30 Schritt −3/−3/−2 (WdH S. 274); lässt sich unter „Führung“ ändern */
function zwergFuehrung(h, w) {
  if (!h.vn?.Zwergenwuchs || [`Dolche`, `Speere`].includes(w.talent) || /zwerg|felsspalter|lindwurm|drachentöter|schlägel/i.test(w.name)) return;
  w.fuehrung = waffenLaenge(w) > 130 ? `Zwerg: Menschenwaffe ab 130 cm` : `Zwerg: Menschenwaffe`;
}
/** Waffenspezialisierung: 20 × Aktivierungsfaktor AP des Kampftalents (WdS S. 76) */
function spezBuchen(h, w, an, liste = `nk`) {
  let setzen = (x) => { let y = x.kampf[liste].find((q) => q.id === w.id); y && (y.spez = an); },
    // 1.160: Elfen zahlen 150 % (WdH S. 76); erstattet wird, was gebucht wurde
    ap = an ? Math.ceil(spezKosten(_n.get(w.talent)?.spalte, 0) * (weltsicht(h) ? 1.5 : 1)) : (w.spezAp ?? spezKosten(_n.get(w.talent)?.spalte, 0));
  if (!h.ers.fertig || !(ap > 0)) return heldAendern(setzen);
  let frei = h.ap.gesamt - h.ap.ausgegeben;
  if (!confirm(an ? `Waffenspezialisierung für ${w.name}: ${ap} AP ausgeben (frei: ${frei})?\n\nAbbrechen: ohne AP eintragen.` : `Waffenspezialisierung entfernt. ${ap} AP erstatten?`)) return heldAendern((x) => { setzen(x); let y = x.kampf[liste].find((q) => q.id === w.id); y && (an ? (y.spezAp = 0) : delete y.spezAp); });
  // Häkchen und AP in einem Schritt, damit „Rückgängig“ beides zurücknimmt
  heldAendern((x) => { setzen(x); let y = x.kampf[liste].find((q) => q.id === w.id); y && (an ? (y.spezAp = ap) : delete y.spezAp); x.ap.ausgegeben += an ? ap : -ap; }, { art: `Sonderfertigkeit`, text: `Waffenspezialisierung ${w.name}: ${an ? `−` : `+`}${ap} AP` });
}
/** Warnung, wenn der Held laut Regel nicht mehr handeln kann (WdS S. 56) */
function kampfUnfaehig(h) {
  let w = berechneWerte(h);
  if (/^(bewusstlos|kampfunfähig|tot)/.test(w.zustand)) return `Zustand: ${w.zustand.split(` · `)[0]}.`;
  return w.lep <= 0 ? `Lebensenergie ${w.lep}: Du bist bewusstlos.` : w.aup <= 0 && w.aupMax > 0 && regelAn(h, `NiedrigAU`) ? `Ausdauer 0: Du bist kampfunfähig.` : ``;
}
function KampfProbe({ anf: e, onClose: t }) {
  let e0 = e;
  let n = aktHeld.value;
  heldWerte.value;
  // 1.142: „angriff“ = Abwehr gegen den Angriff eines Gegners (Finte, halber Wert, Fernkampf)
  // 1.151: „wieder“ = ein Angriff, dessen Fenster geschlossen wurde, bevor der Schaden gewürfelt war
  let ag = e?.angriff,
    wieder = e?.wieder,
    schild = aktHeld.value?.kampf?.neben === `Schild`,
    // 1.155: gegen Geschosse ist nur die Schildparade möglich, ihre Erschwernis ist vorbelegt (WdS S. 98)
    vorSchild = e?.art === `PA` && !!ag?.fern && schild,
    [r, i] = useState(ag?.mod ?? 0),
    [a, o] = useState(vorSchild ? 9 : 0),
    [s, c] = useState(vorSchild ? { art: ag.wurfwaffe ? 1 : 2, nah: 0 } : {}),
    [l, u] = useState({}),
    [d, f] = useState(ag?.fern ? `3` : `1`),
    [p, m] = useState(ag?.wurfwaffe ? `1` : `2`),
    [h, g] = useState(!1),
    [_, v] = useState(!1),
    [y, b] = useState(wieder?.erg ?? null),
    [x, S] = useState(``),
    [C, ee] = useState(wieder?.erg?.schaden?.tp ?? ``),
    [te, w] = useState(wieder?.erg?.schaden?.tpFaktor === 3),
    [ueberr, setUeberr] = useState(!1),
    [folgeWeg, setFolgeWeg] = useState(!1),
    [mehrHid, setMehrHid] = useState([]),
    [halbiert, setHalbiert] = useState(!!wieder?.halbiert),
    [gespann, setGespann] = useState(0),
    [T, ne] = useState(!1),
    [re, D] = useState(null),
    // 1.143: gemeldeter Angriff auf einen Gegner des Meisters
    [hid, setHid] = useState(wieder?.id ?? null),
    [hName, setHName] = useState(wieder?.name ?? ``),
    [gesendet, setGesendet] = useState(!1),
    [ohneWarten, setOhneWarten] = useState(!!wieder),
    [ie, ae] = useState(``),
    // 1.99: Reiter „Wurf“ / „Fernkampf-Mods“ bzw. „Nahkampf-Mods“
    [reiter, setReiter] = useState(`wurf`),
    oe = (neu) => {
      (i(0),
        o(0),
        c({}),
        u({}),
        b(null),
        S(``),
        D(null),
        neu === !0 && [hid, ...mehrHid].forEach((x) => x && !angriffStand(x)?.schaden && angriffLoeschen(x)),
        setMehrHid([]),
        setFolgeWeg(!1),
        setUeberr(!1),
        setHalbiert(!1),
        setHid(null),
        setOhneWarten(!1),
        ae(``),
        w(!1),
        ne(!1),
        setReiter(`wurf`),
        f(`1`));
    };
  useEffect(() => {
    if (!hid) return;
    fensterAngriff.value = hid;
    return () => (fensterAngriff.value = ``);
  }, [hid]);
  if (!e) return null;
  let se = e.wahl,
    ce = se?.typ === `nk` ? n.kampf.nk.find((e) => e.id === se.id) : void 0,
    le = se?.typ === `fk` ? n.kampf.fk.find((e) => e.id === se.id) : void 0,
    ue = ce?.talent ?? le?.talent ?? (se?.typ === `kt` ? se.id.slice(3) : ``),
    O = e.art,
    de = ce?.name ?? le?.name ?? ue,
    fe =
      {
        AT: `Attacke`,
        PA: `Parade`,
        AW: `Ausweichen`,
        FK: `Fernkampf`,
      }[O] + (O !== `AW` && de ? ` – ${de}` : ``),
    pe = O === `FK` ? `FK` : O === `PA` ? `PA` : `AT`,
    me = (O === `AT` ? di : O === `PA` ? fi : pi).find((e) => e.id === a),
    he =
      O === `AT` || O === `PA`
        ? fa(n, O, ue).filter((e) => e.abfrage === `fragen`)
        : [],
    ge = ii(n),
    // alle gemeldeten Ziele: erst wenn jede Abwehr da ist, wird der Schaden gewürfelt
    staende = [hid, ...mehrHid].filter(Boolean).map((x) => angriffStand(x)),
    wartet = staende.some((q) => q && !q.abwehr && !q.ohneAbwehr),
    offenTreffer = staende.some((q) => q && (q.ohneAbwehr || q.abwehr?.ok === !1));
  return jsx(Sheet, {
    open: !0,
    onClose: () => {
      (oe(), t());
    },
    children: [
      jsx(`h3`, {
        children: fe,
      }),
      ag && jsx(`div`, { class: `small muted`, children: [`Gegen ${ag.von}`, ag.halb && `glückliche Attacke: halber Abwehrwert`, ag.mod > 0 && `Finte +${ag.mod} eingetragen`].filter(Boolean).join(` · `) }),
      !y && jsx(`div`, { class: `seiten-reiter`, children: jsx(G, { value: reiter, options: [[`wurf`, `Wurf`], [`mods`, O === `FK` ? `Fernkampf-Mods` : `Nahkampf-Mods`]], onChange: setReiter }) }),
      reiter === `mods` && !y
        ? jsx(O === `FK` ? Yl : Jl, { blatt: !0, zurFinte: O === `AT` && de && ce ? () => { o(1); c({ x: 2 }); setReiter(`wurf`); } : null })
        : jsx(Fragment, { children: [
      ge.at || ge.pa
        ? jsx(`div`, {
            class: `small muted`,
            children: [
              `Kampfsituation wird eingerechnet (AT `,
              mitVorzeichen(-ge.at),
              `, PA `,
              mitVorzeichen(-ge.pa),
              `)`,
            ],
          })
        : null,
      !y &&
        jsx(Fragment, {
          children: [
            (O === `AT` || O === `FK`) && jsx(ZielWahl, { held: n, anzahl: O === `AT` && a === 16 ? Math.round(s.g ?? 1) : O === `FK` && P(n, `Eisenhagel`) ? Math.max(1, n.kampf.fkm.hagelZiele || 1) : 1 }),
            O === `AT` && zielSchritt(n, kampfZiel.value) > 4 && jsx(`div`, { class: `small warn-text`, role: `status`, children: `Laut Karte ist das Ziel ${zielSchritt(n, kampfZiel.value)} Schritt entfernt. Hinlaufen kostet eine Aktion.` }),
            ce?.kaputt && jsx(`div`, { class: `hinweis`, role: `alert`, children: `${ce.name} ist zerbrochen. Repariert? Dann beim Bearbeiten der Waffe zurücksetzen.` }),
            kampfUnfaehig(n) && jsx(`div`, { class: `hinweis`, role: `alert`, children: `${kampfUnfaehig(n)} Handeln darfst du nur, wenn der Meister es erlaubt.` }),
            O !== `AW` &&
              jsx(Fragment, {
                children: [
                  jsx(`label`, {
                    class: `fl`,
                    children: `Manöver`,
                  }),
                  jsx(Vl, {
                    waffe: ce,
                    talent: ue,
                    art: pe,
                    wert: a,
                    onChange: (e) => {
                      o(e);
                      let t = (O === `AT` ? di : O === `PA` ? fi : pi).find(
                        (t) => t.id === e,
                      );
                      c(
                        Object.fromEntries(
                          (t?.params ?? []).map((e) => [e.k, e.def]),
                        ),
                      );
                    },
                  }),
                  me &&
                    jsx(Hl, {
                      def: me,
                      p: s,
                      setP: c,
                    }),
                ],
              }),
            O === `AW` &&
              jsx(Fragment, {
                children: [
                  jsx(`label`, {
                    class: `fl`,
                    children: `Art`,
                  }),
                  jsx(G, {
                    value: d,
                    options: [
                      [`1`, `Normal`],
                      [`2`, `Gezielt`],
                      [`3`, `Vor Fernkampf`],
                    ],
                    onChange: f,
                  }),
                  d === `2` &&
                    jsx(`div`, {
                      class: `small muted`,
                      style: `margin-top:6px`,
                      children: `Gezieltes Ausweichen (SF Ausweichen I): verbraucht eine Abwehraktion, DK-Zuschläge doppelt.`,
                    }),
                  d === `2` &&
                    jsx(Wl, {
                      t: `Ansage`,
                      s: `gelingt es, ist die nächste Aktion um so viel leichter`,
                      children: jsx(Zaehler, { value: s.x ?? 0, onChange: (e) => c({ ...s, x: e }), min: 0 }),
                    }),
                  d === `3` &&
                    jsx(Fragment, {
                      children: [
                        jsx(`div`, {
                          style: `margin-top:8px`,
                          children: jsx(G, {
                            value: p,
                            options: [
                              [`1`, `Wurfwaffe (+4)`],
                              [`2`, `Geschoss (+8)`],
                            ],
                            onChange: m,
                          }),
                        }),
                        jsx(Wl, {
                          t: `Schütze sehr nah (+2)`,
                          children: jsx(SchalterFeld, {
                            checked: h,
                            onChange: g,
                          }),
                        }),
                      ],
                    }),
                ],
              }),
            (O === `PA` || O === `AW`) &&
              regelAn(n, `Ueberr`) &&
              n.kampf.kr.ueberrPA > 0 &&
              jsx(Wl, {
                t: `Hinterhalt: Angriff ist Fernkampf (IN-Probe +3)`,
                children: jsx(SchalterFeld, {
                  checked: _,
                  onChange: v,
                }),
              }),
            he.map((e) =>
              jsx(
                Wl,
                {
                  t: `SF ${e.name}`,
                  s: e.text,
                  children:
                    String(e.wert).trim() === `?`
                      ? jsx(Zaehler, {
                          value: Number(l[e.name]) || 0,
                          onChange: (t) =>
                            u({
                              ...l,
                              [e.name]: t,
                            }),
                          min: 0,
                        })
                      : jsx(SchalterFeld, {
                          checked: !!l[e.name],
                          onChange: (t) =>
                            u({
                              ...l,
                              [e.name]: t,
                            }),
                        }),
                },
                e.name,
              ),
            ),
            n.kampf.ansageMalus > 0 &&
              jsx(`div`, {
                class: `row`,
                style: `margin-top:8px`,
                children: [
                  jsx(`span`, { class: `grow small`, style: `color:var(--bad)`, children: `Misslungene Ansage: diese Aktion +${n.kampf.ansageMalus} erschwert` }),
                  jsx(`button`, { class: `btn klein`, onClick: () => heldAendern((e) => { e.kampf.ansageMalus = 0; aktionNehmen(e, `x`); }, { art: `Kampf`, text: `Orientieren: Erschwernis aus misslungener Ansage aufgehoben` }), children: `Orientieren (1 Aktion)` }),
                ],
              }),
            (O === `AT` || (O !== `FK` && !n.kampf.mpNurAT)) &&
              n.kampf.mpBonus > 0 &&
              jsx(`div`, {
                class: `small`,
                style: `margin-top:8px;color:var(--ok)`,
                children: [
                  n.kampf.mpNurAT ? `Bonus aus dem Binden: AT um ` : `Meisterparade-Bonus: um `,
                  n.kampf.mpBonus,
                  ` erleichtert`,
                ],
              }),
            O === `FK` &&
              jsx(`div`, {
                class: `small muted`,
                style: `margin-top:8px`,
                children: [
                  `Fernkampf-Mods eingerechnet: `,
                  mitVorzeichen(si(n)),
                  ` – einstellen im Reiter „Fernkampf-Mods“`,
                ],
              }),
            O === `FK` && n.kampf.kr.ini !== null && fkAktuelleWaffe(n)?.leer && jsx(`div`, { class: `small warn-text`, role: `status`, style: `margin-top:6px`, children: `${fkAktuelleWaffe(n).name} ist nach dem letzten Schuss noch nicht geladen.` }),
            O === `AT` && jsx(Wl, { t: `Gegner ist überrumpelt`, s: `nur dieser Angriff: AT um 5 erleichtert, keine Parade (WdS S. 58)`, children: jsx(SchalterFeld, { checked: ueberr, onChange: setUeberr, label: `Gegner überrumpelt` }) }),
            jsx(ModWahl, { value: r, onChange: i }),
            x &&
              jsx(`div`, {
                class: `hinweis`,
                style: `margin-top:12px`,
                children: x,
              }),
            jsx(`button`, {
              class: `btn block`,
              style: `margin-top:18px`,
              disabled: (O === `AT` || O === `FK`) && zielOffen(n),
              onClick: () => {
                S(``);
                let e = {
                  art: O,
                  waffeId: ce?.id ?? le?.id,
                  talent: ue,
                  mod: r,
                  man: O === `AW` ? 0 : a,
                  p: s,
                  sf: l,
                  aw: {
                    art: Number(d),
                    fk: Number(p),
                    nah: h,
                    x: s.x ?? 0,
                  },
                  hinterhaltFK: _,
                  halb: !!ag?.halb,
                  ueberr,
                  lage: [...(e0.lage ?? []), ...(ueberr ? [[`Gegner überrumpelt (WdS S. 58)`, 5]] : []), ...(O === `AT` ? zielLage(n, `AT`) : O === `PA` && ag?.gid ? zielLage(n, `PA`, ag.gid) : [])],
                };
                try {
                  let t = gi(n, e);
                  // Gegenhalten und Windmühle treffen den Angreifer (WdS S. 68f.)
                  let gegen = O === `PA` && t.ok && ag?.gid && (t.meld?.gegenhalten || t.meld?.windmuehle) ? ag.gid : ``,
                    besser = t.meld?.gegenhalten && t.ok ? t.meld.rest + Math.max(0, (n.kampf.kr.ini ?? 0) - (ag?.ini ?? 0)) >= (ag?.rest ?? 0) + Math.max(0, (ag?.ini ?? 0) - (n.kampf.kr.ini ?? 0)) : !0,
                    zg = gegen ? zielGegner(n, gegen) : (O === `AT` || O === `FK`) && t.ok ? zielGegner(n) : null;
                  // berittener Sturmangriff: zusätzliche TP (WdS S. 103)
                  e0.tpPlus && t.schaden && (t.schaden = { ...t.schaden, wuchtTP: (t.schaden.wuchtTP || 0) + e0.tpPlus });
                  setHalbiert(!besser);
                  ag?.fertig?.(t, O, t.meld?.gegenhalten && t.ok ? (besser ? `held` : `gegner`) : ``);
                  w(t.schaden?.tpFaktor === 3);
                  zg &&
                    (setHName(zg.name),
                    ((ids) => (setHid(ids[0]), setMehrHid(ids.slice(1))))([gegen || kampfZiel.value, ...(gegen ? [] : weitereZiele.value.slice(0, (O === `FK` && P(n, `Eisenhagel`) ? n.kampf.fkm.hagelZiele || 1 : t.meld?.ziele ?? 1) - 1))].map((zid) => angriffMelden(n, {
                      n: O === `AT` && a === 21 ? n.kampf.nebenName || `Parierwaffe` : O === `AT` && a === 24 ? `Schild` : de || fe,
                      fern: O === `FK`,
                      ...((w) => (w?.art ? { waffe: w.art } : {}))(O === `FK` ? n.kampf.fk.find((x) => x.id === n.kampf.waffe) : O === `AT` && ![21, 24].includes(a) ? n.kampf.nk.find((x) => x.id === n.kampf.waffe) : null),
                      ...(O === `AT` && regelAn(n, `DK`) && /^[HNSP]/.test(n.kampf.ks.dk) ? { dk: n.kampf.ks.dk[0] } : {}),
                      krit: !!t.kritisch,
                      halb: /KRITISCHER TREFFER|Glückliche Attacke/.test(t.text),
                      ...meldeDaten(t),
                      ...(t.meld?.gegenhalten ? { ohneAbwehr: !0 } : t.meld?.windmuehle ? { finte: (ag?.mod || 0) + (ag?.plus || 0) } : {}),
                      text: (t.text.split(` – `).slice(1).join(` – `) || ``).slice(0, 220),
                      // damit sich der Schaden auch nach dem Schließen oder Neuladen würfeln lässt
                      wurf: JSON.parse(JSON.stringify({ art: O, wahl: e0.wahl, halbiert: !besser, erg: { titel: t.titel, ok: !0, treffer: !0, text: t.text, wuerfel: t.wuerfel, schaden: t.schaden } })),
                    }, zid))));
                  (zielFrisch(),
                    b(t),
                    (letzterWurf.value = t),
                    ee(t.schaden?.tp ?? ``),
                    heldAendern(t.aenderung, {
                      art: `Kampf`,
                      text: t.text,
                    }));
                } catch (e) {
                  if (e instanceof q) S(e.message);
                  else throw e;
                }
              },
              children: (O === `AT` || O === `FK`) && zielOffen(n) ? `Zuerst das Ziel wählen` : `Würfeln`,
            }),
          ],
        }),
      y &&
        jsx(Fragment, {
          children: [
            jsx(WurfErgebnis, {
              e: y,
            }),
            hid && jsx(AngriffStand, { id: hid, name: hName }),
            mehrHid.map((x) => jsx(AngriffStand, { id: x, name: angriffStand(x)?.zielName ?? `Gegner` }, x)),
            hid && y.schaden && wartet && !ohneWarten && !re && jsx(`button`, { class: `btn txt`, onClick: () => setOhneWarten(!0), children: `Nicht warten, Schaden würfeln` }),
            y.schaden &&
              !re &&
              (!hid || ohneWarten || (!wartet && offenTreffer)) &&
              jsx(`div`, {
                class: `card`,
                style: `background:var(--surface2);box-shadow:none`,
                children: [
                  jsx(`div`, {
                    class: `small muted`,
                    children: y.schaden.nurProbe ? `Getroffen. Kein Schaden: Die Trefferpunkte erschweren die GE-Probe des Gegners.` : halbiert ? `Die Attacke des Gegners war besser: halber Schaden, ohne TP/KK.` : `Treffer! Trefferpunkte (Ausdruck der Waffe, änderbar)`,
                  }),
                  jsx(`input`, {
                    class: `f`,
                    style: `margin-top:6px`,
                    value: C,
                    onInput: (e) => ee(e.target.value),
                  }),
                  y.schaden.tpFaktor === 3 &&
                    jsx(Wl, {
                      t: `Hammerschlag nicht pariert (TP ×3)`,
                      children: jsx(SchalterFeld, {
                        checked: te,
                        onChange: w,
                      }),
                    }),
                  P(n, `Spießgespann`) && gespannWaffe(n.kampf.nk.find((w) => w.id === y.schaden.waffeId)) &&
                    jsx(Fragment, { children: [
                      jsx(Wl, { t: `Spießgespann`, s: `beide Attacken gelungen: doppelte TP, KK zählt zusammen (WdS S. 76)`, children: jsx(SchalterFeld, { checked: gespann > 0, onChange: (v) => setGespann(v ? 12 : 0), label: `Spießgespann` }) }),
                      gespann > 0 && jsx(Wl, { t: `KK des Partners`, children: jsx(Zaehler, { value: gespann, onChange: setGespann, min: 1, max: 30 }) }),
                    ] }),
                  n.kampf.ks.wasser === `unter Wasser` &&
                    jsx(Wl, {
                      t: `Unter Wasser: halbe TP`,
                      children: jsx(SchalterFeld, {
                        checked: T,
                        onChange: ne,
                      }),
                    }),
                  jsx(`button`, {
                    class: `btn block`,
                    style: `margin-top:10px`,
                    onClick: () => {
                      if (!y?.schaden) return;
                      let e;
                      try {
                      e = vi(n, y.schaden, {
                        halbiert,
                        ausdruck: C,
                        hammerVerfehlt: te,
                        gespann,
                        unterWasserHalb: T,
                      });
                      } catch (f) {
                        if (f instanceof q) return zeigeMeldung(f.message, !1);
                        throw f;
                      }
                      // Eisenhagel: jedes weitere Geschoss je Ziel macht eigenen Schaden (WdH S. 279)
                      let je = O === `FK` && P(n, `Eisenhagel`) ? Math.floor((n.kampf.fkm.hagel || 1) / Math.max(1, n.kampf.fkm.hagelZiele || 1)) : 1;
                      if (je > 1) {
                        e.weitere = Array.from({ length: je - 1 }, (_, i) => ({ tp: vi(n, y.schaden, { ausdruck: C }).punkte, n: `Geschoss ${i + 2}`, wie: !0 }));
                        e.text += ` · weitere Geschosse: ${e.weitere.map((q) => q.tp).join(`, `)} TP`;
                      }
                      (D(e),
                        setGesendet([hid, ...mehrHid].filter((x) => x && !(angriffStand(x)?.abwehr?.ok)).map((x) => schadenMelden(x, y.schaden.nurProbe ? { tp: 0, probe: e.punkte, t: Date.now() } : { tp: e.punkte, tpA: !!e.tpA, ...(e.extraTP || e.weitere ? { extra: [...(e.extraTP ? [{ tp: e.extraTP, n: e.extraName }] : []), ...(e.weitere ?? [])] } : {}), t: Date.now() })).some(Boolean)),
                        (letzterWurf.value = e),
                        heldAendern(() => {}, {
                          art: `Schaden`,
                          text: e.text,
                        }));
                    },
                    children: `Schaden auswürfeln`,
                  }),
                ],
              }),
            re &&
              jsx(`div`, {
                class: `card`,
                style: `background:var(--surface2);box-shadow:none`,
                children: [
                  jsx(WurfErgebnis, {
                    e: re,
                    kompakt: !0,
                  }),
                  hid && jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: gesendet ? `An den Meister geschickt – er trägt den Schaden bei ${hName} ein.` : `Der Meister hat diesen Angriff schon abgeschlossen. Sag ihm den Schaden, falls er noch zählt.` }),
                ],
              }),
            y.folge && jsx(`button`, { class: `btn ton block`, style: `margin-top:10px`, disabled: !!folgeWeg, onClick: () => (heldAendern((h) => patzerAnwenden(h, y.folge), { art: `Kampf`, text: `Patzer: INI −${y.folge.ini}${y.folge.boden ? `, am Boden` : ``}${y.folge.aktionen ? `, Aktionen der Runde verloren` : ``}` }), setFolgeWeg(!0)), children: folgeWeg ? `Folge eingetragen` : `Folge eintragen: INI −${y.folge.ini}${y.folge.boden ? `, am Boden` : ``}${y.folge.aktionen ? `, Aktionen verloren` : ``}` }),
            y.bruchtest &&
              jsx(`div`, {
                class: `card`,
                style: `background:var(--surface2);box-shadow:none`,
                children: ie
                  ? jsx(`div`, {
                      children: ie,
                    })
                  : jsx(`button`, {
                      class: `btn block`,
                      onClick: () => {
                        if (!y?.bruchtest) return;
                        let e = n.kampf.nk.find(
                            (e) => e.id === y.bruchtest.waffeId,
                          ),
                          eis = eisBF(n, e ?? null),
                          t = bruchTest((e ? e.bf ?? 0 : nebenBF(n)) + eis, y.bruchtest.titel);
                        // der Zuschlag durch Eis ist nur vorübergehend
                        eis && t.ok && ((t.neuBF -= eis), (t.text += ` (darin +${eis} durch Vereisung)`));
                        (ae(`2W6: ${t.wu.join(` + `)} – ${t.text}`),
                          heldAendern(
                            (n) => {
                              let r = n.kampf.nk.find((t) => t.id === e?.id);
                              e ? r && (t.ok ? (r.bf = t.neuBF) : (r.kaputt = !0)) : t.ok ? (n.kampf.nebenBf = t.neuBF) : ((n.kampf.neben = `keine`), delete n.kampf.nebenName, delete n.kampf.nebenBf);
                            },
                            {
                              art: `Bruchtest`,
                              text: t.text,
                            },
                          ));
                      },
                      children: [`Bruchtest `, y.bruchtest.titel],
                    }),
              }),
            jsx(`div`, {
              class: `row`,
              style: `margin-top:14px`,
              children: [
                // 1.155: eine Abwehr zählt, wie sie fällt; Doppelangriff und Klingensturm haben eine weitere Attacke
                !(wieder && re) && !ag && jsx(`button`, {
                  class: `btn ton grow`,
                  onClick: () => (wieder ? sheetSchliessen() : y.meld?.teile > 1 && O === `AT` ? (b(null), D(null), setHid(null), setMehrHid([]), setOhneWarten(!1), S(``)) : oe(!0)),
                  children: wieder ? `Später` : y.meld?.teile > 1 && O === `AT` ? `Nächste Attacke` : `Nochmal`,
                }),
                jsx(`button`, {
                  class: `btn grow`,
                  onClick: sheetSchliessen,
                  children: `Fertig`,
                }),
              ],
            }),
          ],
        })
        ] }),
    ],
  });
}

function Wl({ t: e, s: t, children: n }) {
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

// 1.141: In einer Party zählt der Meister die Kampfrunden; der Held folgt automatisch
function meisterKampf(h) {
  let s = partySitzung.value;
  return s && s.rolle !== `meister` && s.heldId === h?.id ? (partyDaten.value?.kampf ?? {}) : null;
}
const LAGE_TEXT = { Überraschung: `Du bist überrascht.`, Hinterhalt: `Ihr geratet in einen Hinterhalt.` };
/** 1.142: Initiative nur, wenn der Meister den Kampf gestartet hat (ohne Party immer). */
function iniGesperrt(h) {
  let k = meisterKampf(h);
  if (!k || k.aktiv) return !1;
  return (zeigeMeldung(`Den Kampf startet der Meister am Spieltisch.`, !1), !0);
}
function iniWuerfeln(h) {
  if (iniGesperrt(h)) return null;
  let w = gefuehrteWaffe(h),
    t = initiativeWurf(h, w?.typ === `nk` ? w.id : null);
  // 1.144: Begleiter würfeln gleich mit, damit die Zugfolge vollständig ist
  (heldAendern((x) => (t.aenderung(x), begleiterIniSetzen(x)), { art: `Initiative`, text: t.text }), (letzterWurf.value = t));
  return t;
}
function KampfrundenAbgleich() {
  let h = aktHeld.value,
    k = h && meisterKampf(h),
    geladen = !!partyDaten.value?.info,
    lage = k?.aktiv ? k.lage : null,
    soll = k?.aktiv && k.dran !== `ini` ? k.kr || 1 : 0,
    laeuft = h && (h.kampf?.kr?.ini != null || h.kampf?.kr?.nr > 0 || !!h.kampf?.lage);
  // Bedingungen des Meisters übernehmen; ein neuer Kampf beginnt mit leerer Initiative
  useEffect(() => {
    if (!h || !lage || (h.kampf.lage?.t === lage.t && h.kampf.lage?.v === lage.v)) return;
    let neu = h.kampf.lage?.t !== lage.t;
    neu && (kampfZiel.value = ``);
    heldAendern(lageUebernehmen(h, { ...lage, code: partySitzung.value?.code }, neu).aenderung, { art: `Kampf`, text: neu ? `Der Meister beginnt den Kampf` : `Der Meister ändert die Bedingungen` });
    // den Beginn zeigt schon die Abfrage der Initiative
    neu ? (meldungAktuell.value = null) : zeigeMeldung(`Der Meister hat die Kampfbedingungen geändert.`, !1);
  }, [lage?.t, lage?.v, h?.id]);
  useEffect(() => {
    let r = soll && h ? rundeFolgen(h, soll) : null;
    if (!r) return;
    heldAendern(r.aenderung, { art: `Kampfrunde`, text: r.text });
    // ohne „Rückgängig“: die Runde gibt der Meister vor; die bloße Zahl steht schon im Banner
    /^Kampfrunde \d+$/.test(r.text) ? (meldungAktuell.value = null) : zeigeMeldung(r.text, !1);
  }, [soll, h?.id, h?.kampf?.kr?.nr, h?.kampf?.kr?.ini === null]);
  // Der Meister beendet den Kampf für alle
  useEffect(() => {
    if (!k || !geladen || k.aktiv || !laeuft) return;
    // der Kampf einer anderen Party geht weiter
    if (h.kampf.lage?.code && h.kampf.lage.code !== partySitzung.value?.code) return;
    let e = Ci(h);
    heldAendern((x) => (e.aenderung(x), lageLoesen(x)), { art: `Kampf`, text: e.text });
    zeigeMeldung(e.text, !1);
  }, [!!k, geladen, k?.aktiv, laeuft, h?.id]);
  return null;
}
/** Ruft auf jeder Seite zur Initiative, sobald der Meister den Kampf startet. */
function KampfRuf() {
  let h = aktHeld.value,
    k = h && meisterKampf(h);
  if (!k?.aktiv || !k.lage || h.kampf.kr.ini !== null || k.lage.helden?.[h.id] === `nicht`) return null;
  return jsx(`div`, { class: `zug-banner`, role: `status`, children: [
    jsx(`div`, { class: `grow`, children: [jsx(`b`, { children: `Der Kampf beginnt` }), jsx(`div`, { class: `small`, children: LAGE_TEXT[k.lage.helden?.[h.id]] ?? `Würfle deine Initiative.` })] }),
    jsx(`button`, { class: `btn`, onClick: () => iniWuerfeln(h), children: `Initiative` }),
  ] });
}

/** Ausweichen zu Pferd: übliche Reiten-Zuschläge, dazu ungekürzt +4 bzw. +8 (WdS S. 101, 103) */
function reitAusweichen(h, w, plus) {
  let a = new RechenSchritte(),
    m = Ii(h, 0, a);
  a.z(plus > 4 ? `Ausweichen vor Stangenwaffe` : `Ausweichen vor Nahkampfwaffe`, `+${plus}`);
  let x = talentProbe(h, w, `Reiten`, { ohneBE: !0, mod: m + plus });
  return { ...x, schritte: [...a.schritte, ...x.schritte] };
}
/** Kampfrausch willentlich mit Selbstbeherrschung +10, Blutrausch ohne Probe */
function rauschUmschalten(h) {
  let an = h.kampf.kr.rausch;
  if (an) return { titel: an, ok: !0, text: `${an} beendet: Abzüge durch Wunden und niedrige LeP gelten wieder`, aenderung: (x) => { delete x.kampf.kr.rausch; } };
  if (!h.vn?.Kampfrausch) return { titel: `Blutrausch`, ok: !0, text: `Blutrausch: AT und TP +5, keine Abwehr, keine Manöver, Talente und Zauber +7; MU +5, je Attacke −2 AuP, ohne Ausdauer endet er`, aenderung: (x) => { x.kampf.kr.rausch = `Blutrausch`; } };
  if (!h.talente?.Selbstbeherrschung) throw new q(`Talent Selbstbeherrschung ist nicht aktiviert.`);
  let lp = Y(3), r = talentProbe(h, berechneWerte(h), `Selbstbeherrschung`, { mod: 10 });
  return { ...r, titel: `Kampfrausch`, text: `Kampfrausch (Selbstbeherrschung +10): ${r.ok ? `gelungen: AT und TP +1, PA und FK −1, nur Wuchtschlag und darauf aufbauende Manöver (+2), keine Abzüge durch Wunden, niedrige LeP und AuP` : `misslungen`}. LeP −${lp}, Erschöpfung +1. ${r.text}`, aenderung: (x) => { (J(x, `lep`, -lp), x.erschoepfung++, r.ok && (x.kampf.kr.rausch = `Kampfrausch`)); } };
}
/** Zustehende und verbrauchte Aktionen dieser Kampfrunde */
function heldAktionen(h) {
  return aktionenStand(h, nkTalent(h));
}
function nkTalent(h) {
  let w = gefuehrteWaffe(h);
  return w?.typ === `nk` ? (h.kampf.nk.find((x) => x.id === w.id)?.talent ?? ``) : ``;
}
function AktionsPlaetze({ h, stand }) {
  return jsx(`div`, { style: `margin-top:12px`, children: [
    jsx(`div`, { class: `akt-plaetze`, role: `group`, "aria-label": `Aktionen dieser Kampfrunde`, children: stand.plaetze.map((p) =>
      jsx(`button`, { type: `button`, class: `akt-platz` + (p.weg ? ` weg` : ``), "aria-pressed": p.weg, onClick: () => heldAendern((x) => aktionUmschalten(x, p, nkTalent(x)), { art: `Kampf`, text: `Aktion ${p.n} ${p.weg ? `wieder frei` : `verbraucht`}` }), children: [jsx(`b`, { children: p.n }), jsx(`span`, { children: p.weg ? `verbraucht` : `offen` })] }, p.k)) }),
    stand.zuviel > 0 && jsx(`div`, { class: `small warn-text`, style: `margin-top:6px`, children: `${stand.zuviel === 1 ? `Eine Aktion` : `${stand.zuviel} Aktionen`} mehr, als dir in dieser Kampfrunde zustehen.` }),
    stand.grund && jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: stand.grund }),
  ] });
}
/** 1.159: fertig gesprochene lange Zauber – steht bei den Abfragen auf jeder Seite, bis die Wirkung beim Meister ist */
function ZauberFertig({ h }) {
  let fertig = h?.kampf?.kr?.wirkt ?? [],
    [neu, setNeu] = useState({}),
    gegner = kampfGegner(h);
  if (!fertig.length) return null;
  let wirken = (x, ziele) => {
    ziele?.forEach((q) => angriffMelden(h, q.daten, q.id));
    let text = ziele ? `${x.name} wirkt auf ${ziele.map((q) => q.zn).join(`, `)}` : `${x.name}: Wirkung verworfen`;
    // ohne „Rückgängig“: Die Wirkung liegt schon beim Meister und käme sonst doppelt an
    heldAendern((t) => { t.kampf.kr.wirkt = (t.kampf.kr.wirkt ?? []).filter((_, i) => i !== fertig.indexOf(x)); t.protokoll.unshift({ t: Date.now(), art: `Zauber`, text }); });
    setNeu({});
    zeigeMeldung(text, !1);
  };
  return fertig.map((x, i) => {
    let ziele = x.ziele.map((q, n) => { let id = neu[`${i}.${n}`] ?? q.id, g = zielGegner(h, id); return { ...q, id, zn: g?.name ?? q.zn, da: !!g }; }),
      da = ziele.filter((q) => q.da),
      weg = ziele.map((q, n) => [q, n]).filter(([q]) => !q.da);
    return jsx(`div`, { class: `angriff-post treffer`, role: `alert`, children: [
      jsx(`b`, { children: `${x.name} ist fertig gesprochen` }),
      ...weg.map(([q, n]) => jsx(`div`, { children: [
        jsx(`div`, { class: `small`, children: `${q.zn} ist nicht mehr im Kampf.${gegner.length ? ` Mit Erlaubnis des Meisters ein anderes Ziel:` : ``}` }),
        jsx(`div`, { class: `chips`, style: `margin-top:6px`, children: gegner.filter(([id]) => !ziele.some((y) => y.id === id)).map(([id, g]) => jsx(`button`, { type: `button`, class: `chip`, onClick: () => setNeu({ ...neu, [`${i}.${n}`]: id }), children: g.name }, id)) }),
      ] }, n)),
      jsx(`div`, { class: `row angriff-knoepfe`, children: [
        da.length > 0 && jsx(`button`, { type: `button`, class: `btn`, onClick: () => wirken(x, da), children: `Auf ${da.map((q) => q.zn).join(`, `)} wirken` }),
        jsx(`button`, { type: `button`, class: `btn ton`, onClick: () => wirken(x, null), children: `Verwerfen` }),
      ] }),
    ] }, i);
  });
}
/** 1.158: Laden, Zielen und lange Zauber: was über Kampfrunden hinweg läuft */
function LangeHandlung({ h, waffe }) {
  let l = h.kampf.kr.lang,
    w = waffe?.typ === `fk` ? h.kampf.fk.find((x) => x.id === waffe.id) : null,
    n = w ? (w.teil ?? fkLadezeit(h, w).n) : 0,
    z = h.kampf.fkm.zielen || 0;
  if (!l && !w) return null;
  return jsx(Fragment, { children: [
    l?.art === `zauber` && l.wirk && jsx(`div`, { class: `small muted`, style: `margin-top:12px`, children: `Wirst du beim Zaubern getroffen: Selbstbeherrschung, sonst scheitert der Zauber (WdZ S. 14).` }),
    l && jsx(`div`, { class: `row`, style: `margin-top:12px;align-items:center;gap:10px`, children: [
      jsx(`div`, { class: `grow small`, role: `status`, children: [jsx(`b`, { children: l.name }), l.rest > 0 ? `: noch ${nAktionen(l.rest)} ab der nächsten Kampfrunde` : `: am Ende dieser Kampfrunde fertig, wenn dich nichts unterbricht`] }),
      jsx(`button`, { class: `btn txt`, onClick: () => heldAendern(langAbbrechen, { art: `Kampf`, text: `${l.name} abgebrochen` }), children: `Abbrechen` }),
    ] }),
    w && jsx(`div`, { class: `aktionen`, style: `margin-top:12px`, children: [
      n > 0 && jsx(`button`, { class: `btn ton kachel`, disabled: l?.art === `laden` && l.w === w.id, onClick: () => heldAendern((x) => langBeginnen(x, { art: `laden`, name: `${w.name} laden`, w: w.id }, n), { art: `Kampf`, text: `${w.name} laden (${nAktionen(n)})` }), children: kachel(`↻`, `Laden (${n})`) }),
      jsx(`button`, { class: `btn ton kachel`, disabled: z >= 8, onClick: () => heldAendern((x) => { zielenBuchen(x); }, { art: `Kampf`, text: `Zielen: ${nAktionen(z + 1)}` }), children: kachel(`◎`, z ? `Zielen (${z})` : `Zielen`) }),
    ] }),
    w?.leer && !(l?.art === `laden` && l.w === w.id) && jsx(`div`, { class: `small warn-text`, style: `margin-top:6px`, children: `${w.name} ist nicht geladen.` }),
  ] });
}

function Gl() {
  let e = aktHeld.value,
    t = e.kampf.kr,
    [n, r] = useState(null),
    i = gefuehrteWaffe(e),
    mk = meisterKampf(e),
    stand = heldAktionen(e),
    laeuft = t.ini !== null || (t.nr || 0) > 0,
    [mehrAuf, setMehrAuf] = useState(!1),
    mehr = laeuft && (mehrAuf || t.abwarten || (!mk && !!t.ueberr)),
    a = () => {
      let t = iniWuerfeln(e);
      t && r(t);
    },
    o = () => {
      let t = neueKampfrunde(e);
      (heldAendern(t.aenderung, {
        art: `Kampfrunde`,
        text: t.text,
      }),
        r({
          titel: `Kampfrunde`,
          ok: !0,
          text: t.text,
          wuerfel: [],
          schritte: [],
        }));
    },
    s = () => {
      let t = atemHolen(e);
      (heldAendern(t.aenderung, {
        art: `Kampf`,
        text: t.text,
      }),
        r({
          titel: `Atem holen`,
          ok: !0,
          text: t.text,
          wuerfel: [],
          schritte: [],
        }));
    },
    c = () => {
      let t = Ci(e);
      (heldAendern(t.aenderung, {
        art: `Kampf`,
        text: t.text,
      }),
        r({
          titel: `Kampf`,
          ok: !0,
          text: t.text,
          wuerfel: [],
          schritte: [],
        }));
    },
    [l, u] = useState(!1),
    [d, f] = useState(!1),
    [p, m] = useState(Math.max(0, -e.kampf.ks.ueberzahl)),
    h = (e) => {
      try {
        let t = e();
        heldAendern(t.aenderung, {
          art: `Kampf`,
          text: t.text,
        });
        let n = {
          titel: t.titel ?? `Kampf`,
          ok: t.ok ?? !0,
          text: t.text,
          wuerfel: t.wuerfel ?? [],
          schritte: t.schritte ?? [],
        };
        (r(n), (letzterWurf.value = n));
      } catch (e) {
        if (e instanceof q)
          r({
            titel: `Kampf`,
            ok: !1,
            text: e.message,
            wuerfel: [],
            schritte: [],
          });
        else throw e;
      }
    },
    g = regelAn(e, `HoheINI`) ? Jr(t.ini) : 0,
    _ = i?.typ === `nk` ? e.kampf.nk.find((e) => e.id === i.id) : void 0;
  return jsx(`div`, {
    class: `card`,
    children: [
      jsx(`h2`, {
        children: `Kampfrunde`,
      }),
      !(t.ini !== null || (t.nr || 0) > 0) &&
        (mk && !mk.aktiv
          ? jsx(`div`, { class: `small muted`, children: `Den Kampf startet der Meister am Spieltisch. Dann würfelst du hier deine Initiative.` })
          : jsx(Fragment, { children: [
              mk && LAGE_TEXT[mk.lage?.helden?.[e.id]] && jsx(`div`, { class: `hinweis`, style: `margin:0 0 10px`, children: LAGE_TEXT[mk.lage.helden[e.id]] }),
              jsx(`button`, { class: `btn block`, onClick: a, children: mk ? `Initiative würfeln` : `Kampf beginnen – Initiative würfeln` }),
            ] })),
      (t.ini !== null || (t.nr || 0) > 0) &&
      jsx(`div`, {
        class: `row`,
        style: `justify-content:space-between;text-align:center`,
        children: [
          [`KR`, t.nr || `–`],
          [`INI`, t.ini ?? `–`],
          [`Offene Aktionen`, `${stand.offen} von ${stand.soll}`],
          [`AuP verbraucht`, t.aup],
        ].map(([e, t]) =>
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
      laeuft && jsx(AktionsPlaetze, { h: e, stand }),
      laeuft && t.schritt > 0 && jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: t.sprint ? `Gesprintet (−2 AuP): in dieser Kampfrunde weder Angriff noch Abwehr.${t.schritt > 3 * heldWerte.value.gs ? ` Weiter als die dreifache GS (${3 * heldWerte.value.gs} Schritt).` : ``}` : `Bewegt: Angriff, Schuss und Abwehr in dieser Kampfrunde um 4 erschwert.` }),
      laeuft && jsx(LangeHandlung, { h: e, waffe: i }),
      laeuft &&
        mk &&
        jsx(`div`, {
          class: `small muted`,
          style: `margin-top:10px`,
          children: mk.dran === `ini` ? `Warte, bis alle ihre Initiative gewürfelt haben.` : `Runden und Kampfende gibt der Meister vor.`,
        }),
      laeuft && !mk && jsx(`div`, { class: `runden-knoepfe`, children: [
        jsx(`button`, { class: `btn ton`, onClick: c, children: `Kampf beenden` }),
        jsx(`button`, { class: `btn mit-weiter`, onClick: o, children: [t.nr ? `Nächste Kampfrunde` : `Kampfrunde 1 beginnen`, jsx(Zeichen, { z: `weiter` })] }),
      ] }),
      laeuft &&
        jsx(`button`, {
          class: `btn txt block mit-pfeil`,
          style: `margin-top:4px`,
          "aria-expanded": mehr,
          onClick: () => setMehrAuf(!mehrAuf),
          children: [mehr ? `Weniger` : `Initiative, Atem holen und mehr`, jsx(`span`, { class: `pf` + (mehr ? ` auf` : ``), "aria-hidden": `true`, children: Icon.pfeil })],
        }),
      mehr &&
      jsx(`div`, {
        class: `aktionen`,
        style: `margin-top:4px`,
        children: [
          jsx(`button`, {
            class: `btn ton kachel`,
            onClick: a,
            children: kachel(`🎲`, `INI neu würfeln`),
          }),
          // 1.148.3: selten gebraucht, deshalb nicht mehr oben auf der Karte
          laeuft && jsx(`button`, { class: `btn ton kachel`, onClick: s, children: kachel(`wind`, `Atem holen`) }),
          laeuft && !reitet(e) && jsx(`button`, { class: `btn ton kachel`, "aria-pressed": t.schritt > 0, onClick: () => heldAendern((x) => (x.kampf.kr.schritt > 0 ? bewegenZurueck(x) : bewegenBuchen(x, KNOPF_SCHRITT, 0)), { art: `Kampf`, text: t.schritt > 0 ? `Bewegen zurückgenommen` : `Bewegen (eine Aktion)` }), children: kachel(`📍`, t.schritt > 0 ? `Bewegen ✓` : `Bewegen`) }),
          laeuft && t.ini !== null && jsx(`button`, { class: `btn ton kachel`, onClick: () => h(() => orientieren(e, Math.random, nahkampfWerte(e, heldWerte.value).find((x) => x.w.id === e.kampf.waffe)?.ini ?? null, e.kampf.reitet && e.talente.Reiten ? reitenInKampf(e, heldWerte.value) : null)), children: kachel(`auge`, `Orientieren`) }),
          // 1.156: Kampfrausch und Blutrausch heben Abzüge durch Wunden und niedrige LeP auf (WdH S. 254, 261)
          laeuft && (e.vn?.Kampfrausch || e.vn?.Blutrausch || t.rausch) && jsx(`button`, { class: `btn ton kachel`, onClick: () => h(() => rauschUmschalten(e)), children: kachel(`flamme`, t.rausch ? `${t.rausch} beenden` : e.vn?.Kampfrausch ? `Kampfrausch` : `Blutrausch`) }),
          regelAn(e, `Taktik`) &&
            e.talente.Kriegskunst &&
            jsx(`button`, {
              class: `btn ton kachel`,
              onClick: () => u(!0),
              children: kachel(`♟`, `Taktik …`),
            }),
          regelAn(e, `Selbstbeh`) &&
            regelAn(e, `Wunden`) &&
            e.wunden.some((e) => e > 0) &&
            jsx(`button`, {
              class: `btn ton kachel`,
              onClick: () => h(() => Ti(e)),
              children: kachel(`pflaster`, `Wunden ignorieren`),
            }),
          regelAn(e, `Stilwechsel`) &&
            _?.talent2 &&
            jsx(`button`, {
              class: `btn ton kachel`,
              onClick: () => h(() => Di(e, _.id)),
              children: kachel(`⇄`, `Kampfstil wechseln`),
            }),
        ],
      }),
      mehr && t.ini !== null &&
        jsx(`div`, {
          class: `row`,
          style: `margin-top:10px`,
          children: [
            jsx(`div`, {
              class: `grow small muted`,
              children: `INI anpassen (z. B. Taktik-Bonus, Abzüge)`,
            }),
            jsx(`div`, {
              class: `chips`,
              children: [-1, 1].map((e) =>
                jsx(
                  `button`,
                  {
                    class: `chip`,
                    onClick: () =>
                      heldAendern(
                        (t) => {
                          t.kampf.kr.ini = (t.kampf.kr.ini ?? 0) + e;
                        },
                        {
                          art: `Initiative`,
                          text: `INI ${mitVorzeichen(e)} = ${(t.ini ?? 0) + e}`,
                        },
                      ),
                    children: mitVorzeichen(e),
                  },
                  e,
                ),
              ),
            }),
          ],
        }),
      g > 0 &&
        jsx(`div`, {
          class: `small`,
          style: `margin-top:8px;color:var(--ok)`,
          children: [
            `Hohe Initiative: `,
            g,
            ` zusätzliche Freie Aktion`,
            g > 1 ? `en` : ``,
            `, Abwehr um `,
            g,
            ` erleichtert (WdS S. 78)`,
          ],
        }),
      regelAn(e, `Schmerz`) &&
        t.amBoden > 0 &&
        jsx(`div`, {
          class: `hinweis`,
          style: `margin-top:8px`,
          children: [
            `Schmerz: noch `,
            t.amBoden,
            ` KR am Boden – keine Aktion möglich`,
          ],
        }),
      regelAn(e, `Selbstbeh`) &&
        e.kampf.wundIgn.some((e) => e > 0) &&
        jsx(`div`, {
          class: `small muted`,
          style: `margin-top:8px`,
          children: [
            `Ignorierte Wunden: `,
            e.kampf.wundIgn.reduce((e, t) => e + t, 0),
            ` – wirken nach „Kampf beenden“ wieder (dann 1W6 Erschöpfung)`,
          ],
        }),
      mehr && regelAn(e, `Abwarten`) &&
        jsx(Wl, {
          t: `Abwarten (Aktion verzögern)`,
          s: `keine anderen Aktionen, höchstens halbe GS; Abwehr oder Schaden lassen sie ggf. verfallen (WdS S. 81)`,
          children: jsx(SchalterFeld, {
            checked: t.abwarten,
            onChange: (e) =>
              heldAendern(
                (t) => {
                  t.kampf.kr.abwarten = e;
                },
                {
                  art: `Kampf`,
                  text: e
                    ? `Abwarten: Aktion wird verzögert`
                    : `Abwarten beendet`,
                },
              ),
          }),
        }),
      jsx(Sheet, {
        open: l,
        onClose: () => u(!1),
        children: [
          jsx(`h3`, {
            children: [`Aktion Taktik`, jsx(InfoI, { text: `Einmal pro Kampf, Kriegskunst-Probe des Anführers (Spezialisierung Taktik zählt). WdS S. 80.` })],
          }),
          jsx(Wl, {
            t: `Überzahl der Gegner aufheben`,
            s: `Probe um die doppelte Überzahl erschwert`,
            children: jsx(SchalterFeld, {
              checked: d,
              onChange: f,
            }),
          }),
          d &&
            jsx(Fragment, {
              children: [
                jsx(`label`, {
                  class: `fl`,
                  children: `Überzahl der Gegner (Köpfe)`,
                }),
                jsx(Zaehler, {
                  value: p,
                  onChange: m,
                  min: 0,
                }),
              ],
            }),
          jsx(`button`, {
            class: `btn block`,
            style: `margin-top:18px`,
            onClick: () => {
              (h(() =>
                Ei(e, {
                  aufheben: d,
                  ueberzahl: p,
                }),
              ),
                sheetSchliessen());
            },
            children: `Würfeln`,
          }),
        ],
      }),
      !mk && (mehr || !laeuft) && regelAn(e, `Ueberr`) &&
        jsx(`div`, {
          style: `margin-top:12px`,
          children: jsx(G, {
            value: t.ueberr,
            options: [
              [``, `Normal`],
              [`Überraschung`, `Überrascht`],
              [`Hinterhalt`, `Hinterhalt`],
            ],
            onChange: (e) =>
              heldAendern(
                (t) => {
                  ((t.kampf.kr.ueberr = e),
                    (t.kampf.kr.ueberrN = 0),
                    (t.kampf.kr.ueberrPA = +(e === `Hinterhalt`)));
                },
                {
                  art: `Kampf`,
                  text: e ? `${e}!` : `keine Überraschung`,
                },
              ),
          }),
        }),
      n &&
        jsx(`div`, {
          class: `small`,
          style: `margin-top:10px`,
          children: n.text,
        }),
    ],
  });
}

function Kl() {
  let e = aktHeld.value,
    [t, n] = useState(!1),
    [r, i] = useState(5),
    [a, o] = useState(!1),
    [s, c] = useState(null),
    [l, u] = useState(!0),
    [d, f] = useState(null),
    [p, m] = useState([]),
    [h, g] = useState(!1),
    // 1.134: besondere Treffer verursachen zusätzliche Wunden
    [trArt, setTrArt] = useState(``),
    _ = regelAn(e, `Zonen`);
  return jsx(Fragment, {
    children: [
      jsx(`button`, {
        class: `btn ton kachel`,
        onClick: () => {
          (f(null), n(!0));
        },
        children: kachel(`herzbruch`, `Treffer erhalten`),
      }),
      jsx(Sheet, {
        open: t,
        onClose: () => n(!1),
        children: [
          jsx(`h3`, {
            children: `Treffer erhalten`,
          }),
          d
            ? jsx(Fragment, {
                children: [
                  jsx(WurfErgebnis, {
                    e: d,
                  }),
                  p.map((e, t) =>
                    jsx(
                      `div`,
                      {
                        class: `hinweis`,
                        children: e,
                      },
                      t,
                    ),
                  ),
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
                  jsx(`label`, {
                    class: `fl`,
                    children: `Trefferpunkte`,
                  }),
                  jsx(`div`, {
                    class: `row`,
                    children: jsx(Zaehler, {
                      value: r,
                      onChange: i,
                      min: 0,
                    }),
                  }),
                  jsx(Wl, {
                    t: `Ausdauerschaden TP(A)`,
                    s: `geht gegen die AuP`,
                    children: jsx(SchalterFeld, {
                      checked: a,
                      onChange: o,
                    }),
                  }),
                  jsx(Wl, {
                    t: `Rüstungsschutz abziehen`,
                    s: a || !regelAn(e, `Zonen`)
                      ? `gRS ${ruestungWerte(e.kampf, regelAn(e, `Zonen`)).grs}`
                      : `RS der Trefferzone`,
                    children: jsx(SchalterFeld, {
                      checked: l,
                      onChange: u,
                    }),
                  }),
                  _ &&
                    !a &&
                    jsx(Fragment, {
                      children: [
                        jsx(`label`, {
                          class: `fl`,
                          children: `Trefferzone`,
                        }),
                        jsx(`div`, {
                          class: `chips`,
                          children: [
                            jsx(`button`, {
                              class: `chip` + (s === null ? ` on` : ``),
                              onClick: () => c(null),
                              children: mz(`🎲 W20`),
                            }),
                            ZONEN.map((e, t) =>
                              jsx(
                                `button`,
                                {
                                  class: `chip` + (s === t ? ` on` : ``),
                                  onClick: () => c(t),
                                  children: e,
                                },
                                t,
                              ),
                            ),
                          ],
                        }),
                      ],
                    }),
                  !a &&
                    regelAn(e, `Wunden`) &&
                    jsx(Fragment, {
                      children: [
                        jsx(`label`, { class: `fl`, children: `Art des Treffers` }),
                        jsx(`div`, {
                          class: `chips`,
                          children: [[``, `normal`], [`krit`, `Kritisch (+1 Wunde)`], [`stich`, `Gezielter Stich (WS −2, +1)`], [`todes`, `Todesstoß (WS −2, +2)`]].map(([k, l]) =>
                            jsx(`button`, { class: `chip` + (trArt === k ? ` on` : ``), onClick: () => { setTrArt(k); u(k !== `stich` && k !== `todes`); }, children: l }, k),
                          ),
                        }),
                      ],
                    }),
                  !a &&
                    regelAn(e, `Selbstbeh`) &&
                    regelAn(e, `Wunden`) &&
                    jsx(Wl, {
                      t: `Entstehende Wunden ignorieren`,
                      s: `Selbstbeherrschung +4 je Wunde insgesamt (WdS S. 82)`,
                      children: jsx(SchalterFeld, {
                        checked: h,
                        onChange: g,
                      }),
                    }),
                  jsx(`button`, {
                    class: `btn block`,
                    style: `margin-top:18px`,
                    onClick: () => {
                      let t = yi(e, {
                          tp: r,
                          tpA: a,
                          zone: _ ? s : 7,
                          rsAbziehen: l,
                          art: trArt,
                          ignorieren: h,
                        }),
                        n = [];
                      (heldAendern(
                        (e) => {
                          n = t.aenderung(e);
                        },
                        {
                          art: `Schaden`,
                          text: t.text,
                        },
                      ),
                        m(n),
                        f(t),
                        (letzterWurf.value = t));
                    },
                    children: `Schaden eintragen`,
                  }),
                ],
              }),
        ],
      }),
    ],
  });
}

function ql({ titel: e, info: t, children: n, start: r = !1, blatt }) {
  let [i, a] = useState(r);
  // 1.99: im Wurf-Menü ohne Karte und ohne Aufklappen
  if (blatt) return jsx(`div`, { class: `mods-blatt`, children: [jsx(`div`, { class: `row`, style: `margin-bottom:10px`, children: [jsx(`b`, { class: `grow`, children: e }), jsx(`span`, { class: `small muted`, children: t })] }), n] });
  return jsx(`div`, {
    class: `card`,
    children: [
      jsx(`button`, {
        class: `klapp`,
        onClick: () => a(!i),
        children: [
          jsx(`h2`, {
            style: `margin:0`,
            children: e,
          }),
          jsx(`span`, {
            class: `grow small muted`,
            style: `text-align:right`,
            children: t,
          }),
          jsx(`span`, {
            class: `pf` + (i ? ` auf` : ``),
            children: Icon.pfeil,
          }),
        ],
      }),
      i &&
        jsx(`div`, {
          style: `margin-top:10px`,
          children: n,
        }),
    ],
  });
}

// 1.125: Mantel im Kampf (Klingentänzer S. 141): Ausweichen +2, Klinge greifen, Finte, Schmutzige Tricks
function MantelBereich({ zurFinte }) {
  let e = aktHeld.value,
    t = e.kampf.ks,
    [erg, setErg] = useState(null),
    [ansage, setAnsage] = useState(0),
    [bew, setBew] = useState(!0),
    [msg, setMsg] = useState(``);
  return jsx(Fragment, {
    children: [
      jsx(Wl, {
        t: [`Mantel um Schulter und Arm`, jsx(InfoI, { text: `Klingentänzer S. 141: Ausweichen +2. Den Mantel vorschnellen lassen wirkt wie eine Finte, ihn zu werfen wie „Schmutzige Tricks“ (Raufen-AT).` })],
        s: `Ausweichen +2`,
        children: jsx(SchalterFeld, {
          checked: !!t.mantel,
          label: `Mantel um Schulter und Arm`,
          onChange: (v) => (setErg(null), heldAendern((h) => { h.kampf.ks.mantel = v; v || ((h.kampf.ks.mantelGriff = !1), (h.kampf.ks.mantelFinte = !1)); })),
        }),
      }),
      t.mantel &&
        jsx(`button`, {
          class: `btn ton block`,
          style: `margin-top:8px`,
          disabled: !!t.mantelGriff,
          onClick: () => {
            let r = eigenschaftsProbe(e, heldWerte.value, `FF`, { mod: 0, sf: {} });
            r.titel = `Klinge mit dem Mantel greifen (FF)`;
            if (r.ok) {
              r.text += ` – das nächste Entwaffnen ist um 2 erleichtert`;
              heldAendern((h) => { h.kampf.ks.mantelGriff = !0; }, { art: `Kampf`, text: r.text });
            } else {
              let tp = Y(6),
                s = yi(e, { tp, tpA: !1, zone: regelAn(e, `Zonen`) ? 4 : 7, rsAbziehen: !0, ignorieren: !1 });
              r.wuerfel = [...r.wuerfel, { w: tp, s: 6, lbl: `Schaden` }];
              r.text += ` – 1W6 = ${tp} TP: ${s.text}`;
              r.schritte = [...r.schritte, ...s.schritte];
              heldAendern((h) => { s.aenderung(h); }, { art: `Schaden`, text: r.text });
            }
            (setErg(r), (letzterWurf.value = r));
          },
          children: t.mantelGriff ? `Klinge gegriffen: Entwaffnen +2` : `Gegnerische Klinge greifen (FF-Probe)`,
        }),
      t.mantel &&
        zurFinte &&
        jsx(`button`, {
          class: `btn ton block`,
          style: `margin-top:8px`,
          onClick: () => (heldAendern((h) => { h.kampf.ks.mantelFinte = !0; }), zurFinte()),
          children: [jsx(Zeichen, { z: `umhang` }), `Mantel vorschnellen lassen (Finte)`],
        }),
      t.mantel &&
        jsx(Fragment, {
          children: [
            jsx(`div`, { class: `row`, style: `margin-top:12px;align-items:center`, children: [jsx(`span`, { class: `grow`, children: `Mantel werfen: Ansage` }), jsx(Zaehler, { value: ansage, onChange: setAnsage, min: 0, max: 20 })] }),
            jsx(Wl, { t: `Gegner ist bewaffnet`, s: `Raufen-AT +1`, children: jsx(SchalterFeld, { checked: bew, label: `Gegner ist bewaffnet`, onChange: setBew }) }),
            msg && jsx(`div`, { class: `hinweis`, children: msg }),
            jsx(`button`, {
              class: `btn ton block`,
              style: `margin-top:8px`,
              onClick: () => {
                setMsg(``);
                try {
                  let r = mantelWerfen(e, { ansage, bewaffnet: bew });
                  heldAendern((h) => { (r.aenderung(h), Object.assign(h.kampf.ks, { mantel: !1, mantelGriff: !1, mantelFinte: !1 })); }, { art: `Kampf`, text: r.text });
                  (setErg(r), (letzterWurf.value = r));
                } catch (x) { setMsg(x.message); }
              },
              children: [jsx(Zeichen, { z: `umhang` }), `Mantel werfen (Raufen-AT)`],
            }),
          ],
        }),
      erg && jsx(`div`, { class: `small`, style: `margin-top:8px`, children: erg.text }),
    ],
  });
}
/** Mantel werfen: waffenloses Manöver Schmutzige Tricks, bei Erfolg 1W6 AuP- oder INI-Verlust. */
function mantelWerfen(e, w, n = Math.random) {
  let r = Ni(e, { tal: `Raufen`, art: `AT`, man: `Schmutzige Tricks`, ansage: w.ansage, bewaffnet: w.bewaffnet, mod: 0 }, n);
  r.titel = `Mantel werfen (Schmutzige Tricks)`;
  if (r.ok) {
    let v = Y(6, n);
    r.wuerfel = [...r.wuerfel, { w: v, s: 6, lbl: `Verlust` }];
    r.schritte = [...r.schritte, { text: `Verlust 1W6`, wert: String(v) }];
    r.text += ` – der Gegner verliert ${v} AuP oder ${v} INI (deine Wahl)`;
  }
  r.text += `. Der Mantel ist geworfen.`;
  return r;
}

function Jl({ blatt, zurFinte } = {}) {
  let e = aktHeld.value,
    t = e.kampf.ks,
    n = ii(e),
    r = Object.keys(kn).filter((t) => t !== `dk` || regelAn(e, `DK`));
  return jsx(ql, {
    blatt,
    titel: `Kampfsituation`,
    info:
      n.at || n.pa
        ? `AT ${mitVorzeichen(-n.at)} · PA ${mitVorzeichen(-n.pa)}`
        : `normal`,
    children: [
      r.map((e) =>
        jsx(
          `div`,
          {
            children: [
              jsx(`label`, {
                class: `fl`,
                children: An[e],
              }),
              jsx(`select`, {
                class: `f`,
                value: t[e],
                onChange: (t) =>
                  heldAendern((n) => {
                    n.kampf.ks[e] = t.target.value;
                  }),
                children: kn[e].map((e) =>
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
            ],
          },
          e,
        ),
      ),
      jsx(`label`, {
        class: `fl`,
        children: `Überzahl (+ wir sind mehr, − Gegner sind mehr)`,
      }),
      jsx(Zaehler, {
        value: t.ueberzahl,
        onChange: (e) =>
          heldAendern((t) => {
            t.kampf.ks.ueberzahl = e;
          }),
        min: -6,
        max: 6,
      }),
      jsx(MantelBereich, { zurFinte }),
      jsx(`button`, {
        class: `btn txt`,
        style: `margin-top:8px;padding-left:0`,
        onClick: () =>
          heldAendern((e) => {
            e.kampf.ks = Pn().ks;
          }),
        children: `Zurücksetzen`,
      }),
    ],
  });
}

function Yl({ blatt } = {}) {
  let e = aktHeld.value,
    t = e.kampf.fkm;
  return jsx(ql, {
    blatt,
    titel: `Fernkampf-Modifikatoren`,
    info: `Summe ${mitVorzeichen(si(e))}`,
    children: [
      // 1.94: Hausregel – Entfernung immer auf die günstigste Stufe (Erschwernis und Trefferpunkte)
      jsx(`label`, {
        class: `row schalter-zeile`,
        style: `gap:10px;align-items:center;margin:4px 0 8px`,
        children: [
          jsx(`input`, { type: `checkbox`, checked: !!t.maxEntf, onChange: (x) => heldAendern((n) => { n.kampf.fkm.maxEntf = x.target.checked; }) }),
          jsx(`span`, { class: `grow`, children: [jsx(`b`, { children: [`Immer günstigste Entfernung`, jsx(InfoI, { text: `Erschwernis wie „sehr nah“ und der höchste TP-Bonus der Waffe – unabhängig von der gewählten Entfernung.` })] })] }),
        ],
      }),
      // 1.105.1: Pfeil- bzw. Bolzentyp beim Schuss wählen (Arsenal S. 46–48)
      (() => {
        let w = fkAktuelleWaffe(e);
        if (!w || ![`Bogen`, `Armbrust`].includes(w.talent)) return null;
        let g = geschossRegel(w);
        return jsx(`div`, { style: `margin:0 0 8px`, children: [
          jsx(`label`, { class: `fl`, children: [w.talent === `Armbrust` ? `Bolzen` : `Pfeil`, ` für ${w.name}`, jsx(InfoI, { text: `Typ des Geschosses (Arsenal S. 46–48). Reichweite, Erschwernis und Schaden werden angepasst; Regeln, die den Gegner betreffen, stehen im Schadenswurf.` })] }),
          jsx(`select`, { class: `f`, value: w.geschoss && !/^Jagd/.test(w.geschoss) ? w.geschoss : ``, onChange: (x) => heldAendern((n) => { let v = n.kampf.fk.find((y) => y.id === w.id); v && (v.geschoss = x.target.value || void 0); }),
            children: [jsx(`option`, { value: ``, children: `Jagdpfeil / -bolzen (Standard)${w.koecher?.[GESCHOSS_STANDARD] != null ? ` – ${w.koecher[GESCHOSS_STANDARD]} im Köcher` : ``}` }), El.munition.filter((m) => !/^Jagd/.test(m.name)).map((m) => jsx(`option`, { value: m.name, disabled: w.koecher?.[m.name] === 0, children: `${m.name}${w.koecher?.[m.name] != null ? ` – ${w.koecher[m.name]} im Köcher` : ``}` }, m.name))] }),
          g && jsx(`div`, { class: `small muted`, style: `margin-top:4px`, children: g.text }),
        ] });
      })(),
      // 1.98.1: Entfernung in Schritt – die Stufe ergibt sich aus den Reichweiten der Waffe (mit Waffenmeister-Bonus)
      !t.maxEntf && jsx(`div`, { class: `row`, style: `gap:8px;align-items:center;margin:0 0 6px`, children: [
        jsx(`span`, { class: `grow`, children: [jsx(`b`, { children: `Entfernung in Schritt` }), jsx(`span`, { class: `small muted`, style: `display:block`, children: fkReichweiten(e) ? `${fkAktuelleWaffe(e)?.name}: ${fkReichweiten(e).join(` / `)} Schritt${fkSchritt(e) > 0 ? ` → ${jn.entf[fkEntfIndex(e)]}` : ` · 0 = Stufe von Hand wählen`}${entfernungKarte(e) ? ` (laut Karte)` : ``}` : `Für die gewählte Fernwaffe sind keine Reichweiten eingetragen.` })] }),
        jsx(Zaehler, { value: fkSchritt(e), min: 0, max: 999, onChange: (v) => (entfernungVonHand(), heldAendern((n) => { n.kampf.fkm.schritt = v; })) }),
      ] }),
      // 1.136: Eisenhagel – mehrere Wurfgeschosse zugleich
      P(e, `Eisenhagel`) && jsx(`div`, { class: `row`, style: `gap:8px;align-items:center;margin:0 0 6px`, children: [
        jsx(`span`, { class: `grow`, children: [jsx(`b`, { children: `Eisenhagel: Geschosse` }), jsx(`span`, { class: `small muted`, style: `display:block`, children: `nur Wurfwaffen, FK um die doppelte Zahl erschwert` })] }),
        jsx(Zaehler, { value: Number(t.hagel) || 1, min: 1, max: 5, onChange: (v) => heldAendern((n) => { n.kampf.fkm.hagel = v; }) }),
      ] }),
      P(e, `Eisenhagel`) && t.hagel > 1 && jsx(`div`, { class: `row`, style: `gap:8px;align-items:center;margin:0 0 6px`, children: [
        jsx(`span`, { class: `grow`, children: jsx(`b`, { children: `Eisenhagel: Ziele` }) }),
        jsx(Zaehler, { value: Number(t.hagelZiele) || 1, min: 1, max: 5, onChange: (v) => heldAendern((n) => { n.kampf.fkm.hagelZiele = v; }) }),
      ] }),
      Object.keys(jn).map((e) =>
        jsx(
          `div`,
          {
            children: [
              jsx(`label`, {
                class: `fl`,
                children: Nn[e],
              }),
              jsx(`select`, {
                class: `f`,
                value: t[e],
                disabled: e === `entf` && (t.maxEntf || (Number(t.schritt) > 0 && !!fkReichweiten(aktHeld.value))),
                title: e === `entf` && (t.maxEntf || Number(t.schritt) > 0) ? `Wird aus dem Schalter bzw. der Schritt-Angabe bestimmt` : void 0,
                onChange: (t) =>
                  heldAendern((n) => {
                    n.kampf.fkm[e] = t.target.value;
                  }),
                children: jn[e].map((e) =>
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
            ],
          },
          e,
        ),
      ),
      (t.getuemmel ?? `kein Getümmel`) !== `kein Getümmel` &&
        jsx(Fragment, {
          children: [
            jsx(`label`, { class: `fl`, children: `Kämpfer im Getümmel` }),
            jsx(Zaehler, {
              value: t.kaempfer ?? 1,
              onChange: (e) =>
                heldAendern((t) => {
                  t.kampf.fkm.kaempfer = e;
                }),
              min: 1,
              max: 12,
            }),
          ],
        }),
      regelAn(e, `FKPferd`) &&
        jsx(Fragment, {
          children: [
            jsx(`label`, {
              class: `fl`,
              children: `Vom Pferderücken (WdS S. 98)`,
            }),
            jsx(`select`, {
              class: `f`,
              value: t.pferd,
              onChange: (e) =>
                heldAendern((t) => {
                  t.kampf.fkm.pferd = e.target.value;
                }),
              children: Mn.map(([e, t]) =>
                jsx(
                  `option`,
                  {
                    value: e,
                    children: [
                      e,
                      t === 99 ? ` (kein Schuss)` : t ? ` (+${t})` : ``,
                    ],
                  },
                  e,
                ),
              ),
            }),
            t.pferd !== `zu Fuß` &&
              jsx(`div`, {
                class: `small muted`,
                style: `margin-top:4px`,
                children: [
                  `Sattel laut Reiterkampf: `,
                  e.kampf.reittier.sattel ? `ja` : `nein (+4)`,
                  ` · vor dem Schuss Reiten-Probe +6 (Wurfwaffe +0)`,
                  P(e, `Berittener Schütze`)
                    ? ` – entfällt mit Berittener Schütze`
                    : ``,
                ],
              }),
          ],
        }),
      jsx(`div`, {
        class: `row`,
        children: [
          jsx(`div`, {
            class: `grow`,
            children: [
              jsx(`label`, {
                class: `fl`,
                children: `Zielen (Aktionen)`,
              }),
              jsx(Zaehler, {
                value: t.zielen,
                onChange: (e) =>
                  heldAendern((t) => {
                    t.kampf.fkm.zielen = e;
                  }),
                min: 0,
                max: 8,
              }),
            ],
          }),
          jsx(`div`, {
            class: `grow`,
            children: [
              jsx(`label`, {
                class: `fl`,
                children: `Sonstiges`,
              }),
              jsx(Zaehler, {
                value: t.sonst,
                onChange: (e) =>
                  heldAendern((t) => {
                    t.kampf.fkm.sonst = e;
                  }),
              }),
            ],
          }),
        ],
      }),
      jsx(`button`, {
        class: `btn txt`,
        style: `margin-top:8px;padding-left:0`,
        onClick: () =>
          heldAendern((e) => {
            e.kampf.fkm = Pn().fkm;
          }),
        children: `Zurücksetzen`,
      }),
    ],
  });
}

/** 1.164: zählt gegen Wesen mit Immunität oder Resistenz (Bestiarium) */
function waffenArtWahl(wert, set) {
  return jsx(Fragment, { children: [
    jsx(`label`, { class: `fl`, children: `Art der Waffe` }),
    jsx(G, { value: wert || ``, options: [[``, `gewöhnlich`], [`magisch`, `magisch`], [`geweiht`, `geweiht`], [`silber`, `Silber`]], onChange: set }),
  ] });
}
function Xl({ l: e, v: t, set: n, breit: r = !1 }) {
  return jsx(`div`, {
    class: r ? `` : `grow`,
    children: [
      jsx(`label`, {
        class: `fl`,
        children: e,
      }),
      jsx(`input`, {
        class: `f`,
        value: t,
        onInput: (e) => n(e.target.value),
      }),
    ],
  });
}

function Zl({ l: e, v: t, set: n, min: r = -99 }) {
  return jsx(`div`, {
    children: [
      jsx(`label`, {
        class: `fl`,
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

function Ql() {
  let e = aktHeld.value,
    t = kampftalentWerte(e, heldWerte.value),
    [n, r] = useState(null),
    i = n ? e.kampf.talente[n] : null,
    a = (e) => heldAendern((t) => e(t.kampf.talente[n])),
    o = n ? _n.get(n)?.art : void 0;
  return jsx(Fragment, {
    children: [
      jsx(`h2`, {
        class: `sec`,
        children: `Kampftalente`,
      }),
      jsx(`div`, {
        class: `list`,
        children: [
          [...t.values()]
            .sort((e, t) => e.name.localeCompare(t.name, `de`))
            .map((e) =>
              jsx(
                `div`,
                { class: `kt-zeile`, children: [ jsx(`button`,
                {
                  class: `item grow`,
                  onClick: () => r(e.name),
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
                          children: [
                            `TaW `,
                            e.taw,
                            e.art === `NK`
                              ? ` · AT ${e.atA} / PA ${e.paA}`
                              : ``,
                            e.ebe ? ` · eBE ${e.ebe}` : ``,
                            e.hinweis ? mz(` · ⚠ ${e.hinweis}`) : ``,
                          ],
                        }),
                      ],
                    }),
                    jsx(`span`, {
                      class: `wert`,
                      children: e.art === `NK` ? `${e.at} / ${e.pa}` : e.at,
                    }),
                  ],
                }),
                !aktHeld.value.ers.fertig && jsx(SchnellSteiger, { art: `kt`, name: e.name }),
                ] },
                e.name,
              ),
            ),
          jsx(`div`, {
            class: `item`,
            children: jsx(`div`, {
              class: `grow`,
              children: jsx(Lr, {
                label: `Kampftalent hinzufügen`,
                value: ``,
                leerText: `Talent wählen …`,
                optionen: Yt.filter((t) => !e.kampf.talente[t.name]).map(
                  (e) => ({
                    name: e.name,
                    info: `${e.art} · Spalte ${e.spalte} · BE ${e.be}`,
                  }),
                ),
                onChange: (e) =>
                  e &&
                  heldAendern(
                    (t) => {
                      t.kampf.talente[e] = {
                        taw: 0,
                        at: 0,
                      };
                    },
                    {
                      art: `Kampftalent`,
                      text: `${e} hinzugefügt`,
                    },
                  ),
              }),
            }),
          }),
        ],
      }),
      jsx(Sheet, {
        open: !!i,
        onClose: () => r(null),
        children:
          i &&
          n &&
          jsx(Fragment, {
            children: [
              jsx(`h3`, {
                children: n,
              }),
              jsx(`div`, {
                class: `muted small`,
                children: [
                  o,
                  ` · Steigerungsspalte `,
                  _n.get(n)?.spalte,
                  ` · BE-Regel `,
                  _n.get(n)?.be,
                ],
              }),
              jsx(Zl, {
                l: `Talentwert (TaW)`,
                v: i.taw,
                set: (e) =>
                  a((t) => {
                    t.taw = e;
                  }),
                min: 0,
              }),
              o === `NK` &&
                jsx(Zl, {
                  l: `davon auf AT (PA bekommt ${i.taw - i.at})`,
                  v: i.at,
                  set: (e) =>
                    a((t) => {
                      t.at = e;
                    }),
                }),
              o === `NK` &&
                Math.abs(i.at - (i.taw - i.at)) > 5 &&
                jsx(`div`, {
                  class: `hinweis`,
                  children: `AT- und PA-Anteil dürfen höchstens 5 auseinanderliegen.`,
                }),
              jsx(`div`, {
                class: `row`,
                style: `margin-top:18px`,
                children: [
                  jsx(`button`, {
                    class: `btn ton grow gefahr`,
                    onClick: () => {
                      (heldAendern(
                        (e) => {
                          delete e.kampf.talente[n];
                        },
                        {
                          art: `Kampftalent`,
                          text: `${n} entfernt`,
                        },
                      ),
                        sheetSchliessen());
                    },
                    children: `Entfernen`,
                  }),
                  jsx(`button`, {
                    class: `btn ton grow`,
                    onClick: () => {
                      let e = n;
                      (sheetSchliessen(), setTimeout(() => mc(`kt`, e), 50));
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

function nu() {
  let e = aktHeld.value,
    t = heldWerte.value,
    n = nahkampfWerte(e, t),
    r = fernkampfWerte(e, t),
    [i, a] = useState(null),
    o = Yt.filter((e) => e.art === `NK`).map((t) => ({
      name: t.name,
      info: e.kampf.talente[t.name] ? `eingetragen` : `noch nicht eingetragen`,
    })),
    s = Yt.filter((e) => e.art === `FK`).map((t) => ({
      name: t.name,
      info: e.kampf.talente[t.name] ? `eingetragen` : `noch nicht eingetragen`,
    })),
    c = i?.t === `nk` ? e.kampf.nk.find((e) => e.id === i.id) : void 0,
    l = i?.t === `fk` ? e.kampf.fk.find((e) => e.id === i.id) : void 0,
    u = (e) => heldAendern((t) => e(t.kampf.nk.find((e) => e.id === i.id))),
    d = (e) => heldAendern((t) => e(t.kampf.fk.find((e) => e.id === i.id))),
    f = (e) => {
      let t = e === `nk` ? $l() : eu();
      (heldAendern((n) => {
        (e === `nk` ? n.kampf.nk.push(t) : n.kampf.fk.push(t),
          e === `nk` && !n.kampf.nk.some((x) => x.id === n.kampf.waffe && x.id !== t.id) && (n.kampf.waffe = t.id));
      }),
        a({
          t: e,
          id: t.id,
        }));
    },
    p = () => {
      (heldAendern((e) => {
        ((e.kampf.nk = e.kampf.nk.filter((e) => e.id !== i.id)),
          (e.kampf.kr.lang?.w === i.id && langAbbrechen(e), (e.kampf.fk = e.kampf.fk.filter((e) => e.id !== i.id))));
      }, { art: `Waffe`, text: `Waffe gelöscht: ${[...e.kampf.nk, ...e.kampf.fk].find((x) => x.id === i.id)?.name || `ohne Namen`}` }),
        sheetSchliessen());
    },
    [m, h] = useState(null),
    g = Object.keys(e.kampf.talente),
    _ = (t) => !!e.kampf.talente[t],
    v = El.nk.map((e) => ({
      name: e.name,
      info: jl(e),
      gruppen: e.talente,
      quelle: e.quelleText ?? `Arsenal S. ${e.seite}`,
    })),
    y = El.fk.map((e) => ({
      name: e.name,
      info: Ml(e),
      gruppen: e.talente,
      quelle: e.quelleText ?? `Arsenal S. ${e.seite}`,
    }));
  return jsx(Fragment, {
    children: [
      jsx(`h2`, {
        class: `sec`,
        children: `Nahkampfwaffen`,
      }),
      jsx(`div`, {
        class: `list`,
        children: [
          n.map((e) =>
            jsx(
              `button`,
              {
                class: `item`,
                onClick: () =>
                  a({
                    t: `nk`,
                    id: e.w.id,
                  }),
                children: [
                  jsx(`div`, {
                    class: `grow`,
                    children: [
                      jsx(`div`, {
                        class: `t`,
                        children: e.w.name || `Unbenannt`,
                      }),
                      jsx(`div`, {
                        class: `s`,
                        children: [
                          e.w.talent || `Talent fehlt`,
                          ` · `,
                          e.w.tp,
                          e.tpkk ? ` ${mitVorzeichen(e.tpkk)}` : ``,
                          ` TP · INI `,
                          e.ini,
                          ` · DK `,
                          e.w.dk || `–`,
                          e.w.bf === null || !regelAn(aktHeld.value, `BF`) ? `` : ` · BF ${e.w.bf}`,
                        ],
                      }),
                    ],
                  }),
                  jsx(`span`, {
                    class: `wert`,
                    children: [e.at ?? `–`, ` / `, e.pa ?? `–`],
                  }),
                ],
              },
              e.w.id,
            ),
          ),
          jsx(`button`, {
            class: `item`,
            onClick: () =>
              h({
                t: `nk`,
                ziel: null,
              }),
            children: jsx(`span`, {
              class: `grow t`,
              style: `color:var(--text);font-weight:600`,
              children: `+ Nahkampfwaffe aus dem Arsenal`,
            }),
          }),
        ],
      }),
      jsx(`h2`, {
        class: `sec`,
        children: `Fernkampfwaffen`,
      }),
      jsx(`div`, {
        class: `list`,
        children: [
          r.map((e) =>
            jsx(
              `button`,
              {
                class: `item`,
                onClick: () =>
                  a({
                    t: `fk`,
                    id: e.w.id,
                  }),
                children: [
                  jsx(`div`, {
                    class: `grow`,
                    children: [
                      jsx(`div`, {
                        class: `t`,
                        children: e.w.name || `Unbenannt`,
                      }),
                      jsx(`div`, {
                        class: `s`,
                        children: [
                          e.w.talent || `Talent fehlt`,
                          ` · `,
                          e.w.tp,
                          ` TP`,
                          koecherText(e.w) ? ` · ${e.w.koecher ? `Köcher: ` : ``}${koecherText(e.w)}` : ``,
                          e.w.geschoss ? ` · ${e.w.geschoss}` : ``,
                        ],
                      }),
                    ],
                  }),
                  jsx(`span`, {
                    class: `wert`,
                    children: e.fk ?? `–`,
                  }),
                ],
              },
              e.w.id,
            ),
          ),
          jsx(`button`, {
            class: `item`,
            onClick: () =>
              h({
                t: `fk`,
                ziel: null,
              }),
            children: jsx(`span`, {
              class: `grow t`,
              style: `color:var(--text);font-weight:600`,
              children: `+ Fernkampfwaffe aus dem Arsenal`,
            }),
          }),
        ],
      }),
      jsx(Tl, {
        open: !!m,
        onClose: () => h(null),
        titel: m?.t === `fk` ? `Fernkampfwaffe wählen` : `Nahkampfwaffe wählen`,
        eintraege: m?.t === `fk` ? y : v,
        gelernt: g,
        onWahl: (e) => {
          if (!m) return;
          let { t, ziel: n } = m;
          if (e === null) n || setTimeout(() => f(t), 60);
          else if (t === `nk`) {
            let t = El.nk.find((t) => t.name === e),
              r = n ?? Fn();
            (heldAendern(
              (e) => {
                let n = e.kampf.nk.find((e) => e.id === r);
                (n ||
                  ((n = {
                    ...$l(),
                    id: r,
                  }),
                  e.kampf.nk.push(n),
                  (e.kampf.waffe = r)),
                  (Pl(n, t, _), zwergFuehrung(e, n)));
              },
              {
                art: `Waffe`,
                text: `${e} aus dem Arsenal${n ? ` übernommen` : ` hinzugefügt`}`,
              },
            ),
              n ||
                setTimeout(
                  () =>
                    a({
                      t: `nk`,
                      id: r,
                    }),
                  80,
                ));
          } else {
            let t = El.fk.find((t) => t.name === e),
              r = n ?? Fn();
            (heldAendern(
              (e) => {
                let n = e.kampf.fk.find((e) => e.id === r);
                (n ||
                  ((n = {
                    ...eu(),
                    id: r,
                  }),
                  e.kampf.fk.push(n)),
                  Fl(n, t, _));
              },
              {
                art: `Waffe`,
                text: `${e} aus dem Arsenal${n ? ` übernommen` : ` hinzugefügt`}`,
              },
            ),
              n ||
                setTimeout(
                  () =>
                    a({
                      t: `fk`,
                      id: r,
                    }),
                  80,
                ));
          }
        },
        ohneVorlage: m?.ziel ? void 0 : `Eigene Waffe ohne Vorlage`,
      }),
      jsx(Sheet, {
        open: !!(c || l),
        onClose: () => {
          // 1.156: eine Waffe ohne Namen und Talent bleibt nicht liegen
          let w = aktHeld.value.kampf[i?.t]?.find((x) => x.id === i.id);
          w && !w.name?.trim() && heldAendern((h) => {
            h.kampf[i.t] = h.kampf[i.t].filter((x) => x.id !== w.id);
            h.kampf.waffe === w.id && (h.kampf.waffe = h.kampf.nk[0]?.id ?? null);
          });
          a(null);
        },
        children: [
          c &&
            jsx(Fragment, {
              children: [
                jsx(`h3`, {
                  children: `Nahkampfwaffe`,
                }),
                jsx(`button`, {
                  class: `btn ton block`,
                  style: `margin:8px 0 4px`,
                  onClick: () =>
                    h({
                      t: `nk`,
                      ziel: c.id,
                    }),
                  children: `Werte aus dem Arsenal übernehmen …`,
                }),
                jsx(Xl, {
                  l: `Name`,
                  v: c.name,
                  set: (e) =>
                    u((t) => {
                      t.name = e;
                    }),
                  breit: !0,
                }),
                jsx(Lr, {
                  label: `Kampftalent`,
                  value: c.talent,
                  optionen: o,
                  onChange: (e) =>
                    u((t) => {
                      t.talent = e;
                    }),
                }),
                c.talent &&
                  !e.kampf.talente[c.talent] &&
                  jsx(`button`, {
                    class: `btn txt`,
                    style: `padding-left:0`,
                    onClick: () =>
                      heldAendern((e) => {
                        e.kampf.talente[c.talent] = {
                          taw: 0,
                          at: 0,
                        };
                      }),
                    children: [c.talent, ` als Kampftalent eintragen`],
                  }),
                jsx(`div`, {
                  class: `row`,
                  children: [
                    jsx(Xl, {
                      l: `TP (z. B. 1W6+4)`,
                      v: c.tp,
                      set: (e) =>
                        u((t) => {
                          t.tp = e;
                        }),
                    }),
                    regelAn(aktHeld.value, `TPKK`) &&
                      jsx(Xl, {
                        l: `TP/KK (z. B. 11/4)`,
                        v: c.tpkk,
                        set: (e) =>
                          u((t) => {
                            t.tpkk = e;
                          }),
                      }),
                  ],
                }),
                jsx(`div`, {
                  class: `row`,
                  children: [
                    jsx(Xl, {
                      l: `DK (H, N, S, P)`,
                      v: c.dk,
                      set: (e) =>
                        u((t) => {
                          t.dk = e.toUpperCase();
                        }),
                    }),
                    regelAn(aktHeld.value, `BF`) &&
                      jsx(Xl, {
                        l: `Bruchfaktor`,
                        v: c.bf === null ? `` : String(c.bf),
                        set: (e) =>
                          u((t) => {
                            t.bf =
                              e.trim() === `` || !Number.isFinite(Number(e))
                                ? null
                                : Number(e);
                          }),
                      }),
                  ],
                }),
                jsx(`div`, {
                  class: `row`,
                  style: `flex-wrap:wrap`,
                  children: [
                    regelAn(aktHeld.value, `WM`) &&
                      jsx(Zl, {
                        l: `INI-Mod.`,
                        v: c.ini,
                        set: (e) =>
                          u((t) => {
                            t.ini = e;
                          }),
                      }),
                    regelAn(aktHeld.value, `WM`) &&
                      jsx(Zl, {
                        l: `WM AT`,
                        v: c.wmAt,
                        set: (e) =>
                          u((t) => {
                            t.wmAt = e;
                          }),
                      }),
                    regelAn(aktHeld.value, `WM`) &&
                      jsx(Zl, {
                        l: `WM PA`,
                        v: c.wmPa,
                        set: (e) =>
                          u((t) => {
                            t.wmPa = e;
                          }),
                      }),
                  ],
                }),
                jsx(Zl, {
                  l: `Gewicht (Unzen)`,
                  v: c.gewicht,
                  set: (e) =>
                    u((t) => {
                      t.gewicht = e;
                    }),
                  min: 0,
                }),
                regelAn(e, `Waffen`) &&
                  jsx(Fragment, {
                    children: [
                      jsx(`label`, {
                        class: `fl`,
                        children: `Führung`,
                      }),
                      jsx(`select`, {
                        class: `f`,
                        value: c.fuehrung,
                        onChange: (e) =>
                          u((t) => {
                            t.fuehrung = e.target.value;
                          }),
                        children: Sn.map((e) =>
                          jsx(
                            `option`,
                            {
                              children: e,
                            },
                            e,
                          ),
                        ),
                      }),
                    ],
                  }),
                waffenArtWahl(c.art, (v) => u((t) => { t.art = v; })),
                jsx(Wl, {
                  t: `Waffenspezialisierung`,
                  s: `AT und PA +1`,
                  children: jsx(SchalterFeld, {
                    checked: c.spez,
                    onChange: (an) => spezBuchen(e, c, an),
                  }),
                }),
                c.kaputt && jsx(`button`, { class: `btn ton`, style: `margin-top:8px`, onClick: () => u((t) => { delete t.kaputt; }), children: `Zerbrochen – als repariert markieren` }),
                regelAn(e, `PersWaffe`) &&
                  (Gr.includes(c.talent)
                    ? jsx(`div`, {
                        class: `small muted`,
                        style: `margin-top:10px`,
                        children: [
                          `Persönliche Waffe: nicht möglich für `,
                          c.talent,
                          ` (WdS S. 86)`,
                        ],
                      })
                    : jsx(Fragment, {
                        children: [
                          jsx(`label`, {
                            class: `fl`,
                            children: [
                              `Persönliche Waffe (je +1, WdS S. 86)`,
                              qr(c) ? ` · Preis ×${qr(c)}` : ``,
                            ],
                          }),
                          jsx(`div`, {
                            class: `chips`,
                            children: [`at`, `pa`, `ini`].map((e) =>
                              jsx(
                                `button`,
                                {
                                  class: `chip` + (c.pers[e] ? ` on` : ``),
                                  onClick: () =>
                                    u((t) => {
                                      t.pers = {
                                        ...t.pers,
                                        [e]: !t.pers[e],
                                      };
                                    }),
                                  children: [
                                    e === `ini`
                                      ? `INI`
                                      : e.toUpperCase() + `-WM`,
                                    ` +1`,
                                  ],
                                },
                                e,
                              ),
                            ),
                          }),
                        ],
                      })),
                regelAn(e, `Stilwechsel`) &&
                  jsx(Lr, {
                    label: `Zweites Kampftalent (Wechsel des Kampfstils)`,
                    value: c.talent2,
                    optionen: [
                      {
                        name: ``,
                        info: `keins`,
                      },
                      ...o.filter(
                        (e) =>
                          e.name !== c.talent &&
                          e.name !== `Raufen` &&
                          e.name !== `Ringen`,
                      ),
                    ],
                    onChange: (e) =>
                      u((t) => {
                        t.talent2 = e;
                      }),
                  }),
                jsx(Xl, {
                  l: `Notiz`,
                  v: c.notiz,
                  set: (e) =>
                    u((t) => {
                      t.notiz = e;
                    }),
                  breit: !0,
                }),
                jsx(`div`, {
                  class: `row`,
                  style: `margin-top:18px`,
                  children: [
                    jsx(`button`, {
                      class: `btn ton grow gefahr`,
                      onClick: p,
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
          l &&
            jsx(Fragment, {
              children: [
                jsx(`h3`, {
                  children: `Fernkampfwaffe`,
                }),
                jsx(`button`, {
                  class: `btn ton block`,
                  style: `margin:8px 0 4px`,
                  onClick: () =>
                    h({
                      t: `fk`,
                      ziel: l.id,
                    }),
                  children: `Werte aus dem Arsenal übernehmen …`,
                }),
                jsx(Xl, {
                  l: `Name`,
                  v: l.name,
                  set: (e) =>
                    d((t) => {
                      t.name = e;
                    }),
                  breit: !0,
                }),
                jsx(Lr, {
                  label: `Kampftalent`,
                  value: l.talent,
                  optionen: s,
                  onChange: (e) =>
                    d((t) => {
                      t.talent = e;
                    }),
                }),
                l.talent &&
                  !e.kampf.talente[l.talent] &&
                  jsx(`button`, {
                    class: `btn txt`,
                    style: `padding-left:0`,
                    onClick: () =>
                      heldAendern((e) => {
                        e.kampf.talente[l.talent] = {
                          taw: 0,
                          at: 0,
                        };
                      }),
                    children: [l.talent, ` als Kampftalent eintragen`],
                  }),
                jsx(Xl, {
                  l: `TP`,
                  v: l.tp,
                  set: (e) =>
                    d((t) => {
                      t.tp = e;
                    }),
                  breit: !0,
                }),
                jsx(Xl, {
                  l: `Reichweiten (z. B. 10/25/50/100/200 (TP +3/+2/+1/0/−1))`,
                  v: l.reichweiten,
                  set: (e) =>
                    d((t) => {
                      t.reichweiten = e;
                    }),
                  breit: !0,
                }),
                jsx(`div`, {
                  class: `row`,
                  children: [
                    jsx(Xl, {
                      l: fkLadezeit(aktHeld.value, l).posten.length ? `Ladezeit (wirksam ${fkLadezeit(aktHeld.value, l).n}: ${fkLadezeit(aktHeld.value, l).posten.map(([t]) => t.split(`:`)[0]).join(`, `)})` : `Ladezeit`,
                      v: l.ladezeit,
                      set: (e) =>
                        d((t) => {
                          t.ladezeit = e;
                        }),
                    }),
                    ![`Bogen`, `Armbrust`].includes(l.talent) && jsx(Xl, {
                      l: `Munition (leer = unbegrenzt)`,
                      v: l.munition === null ? `` : String(l.munition),
                      set: (e) =>
                        d((t) => {
                          t.munition =
                            e.trim() === `` || !Number.isFinite(Number(e))
                              ? null
                              : Number(e);
                        }),
                    }),
                  ],
                }),
                jsx(Zl, {
                  l: `Gewicht (Unzen)`,
                  v: l.gewicht,
                  set: (e) =>
                    d((t) => {
                      t.gewicht = e;
                    }),
                  min: 0,
                }),
                // 1.108: Köcher – Anzahl je Pfeil- bzw. Bolzentyp
                [`Bogen`, `Armbrust`].includes(l.talent) &&
                  jsx(`div`, {
                    style: `margin-top:10px`,
                    children: [
                      jsx(`label`, { class: `fl`, children: [`Köcher (leer = unbegrenzt)`, jsx(InfoI, { text: `Anzahl je ${l.talent === `Armbrust` ? `Bolzen` : `Pfeil`}typ. Beim Schuss zählt der Typ herunter, der in den Fernkampf-Mods gewählt ist.` })] }),
                      El.munition.map((m) =>
                        jsx(Xl, {
                          l: m.name,
                          v: (l.koecher ? l.koecher[m.name] : m.name === GESCHOSS_STANDARD ? l.munition : null) == null ? `` : String(l.koecher ? l.koecher[m.name] : l.munition),
                          set: (v) =>
                            d((t) => {
                              t.koecher ??= t.munition != null ? { [GESCHOSS_STANDARD]: t.munition } : {};
                              t.koecher[m.name] = v.trim() === `` || !Number.isFinite(Number(v)) ? null : Math.max(0, Number(v));
                              t.munition = t.koecher[GESCHOSS_STANDARD] ?? null;
                            }),
                        }, m.name),
                      ),
                    ],
                  }),
                [`Bogen`, `Armbrust`].includes(l.talent) &&
                  (() => {
                    let e = El.munition.find((e) => e.name === l.geschoss);
                    return jsx(Fragment, {
                      children: [
                        jsx(`label`, {
                          class: `fl`,
                          children: `Pfeil- bzw. Bolzentyp (Arsenal S. 46–48)`,
                        }),
                        jsx(`select`, {
                          class: `f`,
                          value: l.geschoss ?? ``,
                          onChange: (e) =>
                            d((t) => {
                              t.geschoss = e.target.value || void 0;
                            }),
                          children: [
                            jsx(`option`, {
                              value: ``,
                              children: `nicht angegeben`,
                            }),
                            El.munition.map((e) =>
                              jsx(
                                `option`,
                                {
                                  value: e.name,
                                  children: [
                                    e.name,
                                    ` (Preis `,
                                    e.preisfaktor,
                                    `)`,
                                  ],
                                },
                                e.name,
                              ),
                            ),
                          ],
                        }),
                        e &&
                          jsx(`div`, {
                            class: `hinweis`,
                            children: [
                              e.regel,
                              ` `,
                              jsx(`span`, {
                                class: `muted`,
                                children: [`(`, e.quelleText ?? `Arsenal S. ${e.seite}`, `)`],
                              }),
                            ],
                          }),
                      ],
                    });
                  })(),
                waffenArtWahl(l.art, (v) => d((t) => { t.art = v; })),
                jsx(Wl, {
                  t: `Waffenspezialisierung`,
                  s: `FK +2`,
                  children: jsx(SchalterFeld, {
                    checked: l.spez,
                    onChange: (an) => spezBuchen(aktHeld.value, l, an, `fk`),
                  }),
                }),
                jsx(Xl, {
                  l: `Notiz`,
                  v: l.notiz,
                  set: (e) =>
                    d((t) => {
                      t.notiz = e;
                    }),
                  breit: !0,
                }),
                jsx(`div`, {
                  class: `row`,
                  style: `margin-top:18px`,
                  children: [
                    jsx(`button`, {
                      class: `btn ton grow gefahr`,
                      onClick: p,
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
        ],
      }),
    ],
  });
}

function ru() {
  let e = aktHeld.value,
    t = heldWerte.value,
    n = ruestungWerte(e.kampf, regelAn(e, `Zonen`)),
    [r, i] = useState(null),
    a = e.kampf.ruestung.find((e) => e.id === r),
    o = (e) => heldAendern((t) => e(t.kampf.ruestung.find((e) => e.id === r))),
    [s, c] = useState(null),
    l = El.ruestungen.map((e) => ({
      name: e.name,
      info: Nl(e),
      gruppen: [
        e.rs[0] !== `0` && e.rs.slice(1).every((e) => e === `0`)
          ? `Helme`
          : e.gbe.startsWith(`+`) || e.gbe === `s.u.`
            ? `Rüstungsteile`
            : `Rüstungen`,
      ],
      quelle: e.quelleText ?? `Arsenal S. ${e.seite}`,
    }));
  return jsx(Fragment, {
    children: [
      jsx(`h2`, {
        class: `sec`,
        children: `Rüstung`,
      }),
      jsx(`div`, {
        class: `card`,
        style: `margin-top:0`,
        children: [
          jsx(`div`, {
            class: `row`,
            style: `justify-content:space-between;text-align:center`,
            children: [
              [`gRS`, n.grs],
              [`BE Rüstung`, n.be],
              [`BE effektiv`, t.beEff],
              [`Gewicht`, n.gewicht],
            ].map(([e, t]) =>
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
          jsx(`div`, {
            class: `rs-zonen`,
            children: RUESTUNG_ZONEN.map((e, t) =>
              jsx(
                `div`,
                {
                  children: [
                    jsx(`span`, {
                      children: e,
                    }),
                    jsx(`b`, {
                      children: n.rs[t],
                    }),
                  ],
                },
                e,
              ),
            ),
          }),
        ],
      }),
      jsx(`div`, {
        class: `list`,
        children: [
          e.kampf.ruestung.map((e) =>
            jsx(
              `div`,
              {
                class: `item`,
                children: [
                  jsx(`button`, {
                    class: `grow`,
                    style: `background:none;border:0;text-align:left;padding:0`,
                    onClick: () => i(e.id),
                    children: [
                      jsx(`div`, {
                        class: `t`,
                        children: e.name || `Unbenannt`,
                      }),
                      jsx(`div`, {
                        class: `s`,
                        children: [
                          `RS `,
                          e.rs.join(`/`),
                          ` · BE `,
                          String(e.be).replace(`.`, `,`),
                          e.notiz ? ` · ${e.notiz.split(` · `)[0]}` : ``,
                        ],
                      }),
                    ],
                  }),
                  jsx(SchalterFeld, {
                    checked: e.an,
                    onChange: (t) =>
                      heldAendern((n) => {
                        n.kampf.ruestung.find((t) => t.id === e.id).an = t;
                      }),
                    label: `angelegt`,
                  }),
                ],
              },
              e.id,
            ),
          ),
          jsx(`button`, {
            class: `item`,
            onClick: () =>
              c({
                ziel: null,
              }),
            children: jsx(`span`, {
              class: `grow t`,
              style: `color:var(--text);font-weight:600`,
              children: `+ Rüstungsteil aus dem Arsenal`,
            }),
          }),
        ],
      }),
      El.hinweise.map((e) =>
        jsx(
          `div`,
          {
            class: `small muted`,
            style: `margin:6px 4px`,
            children: e,
          },
          e,
        ),
      ),
      jsx(Tl, {
        open: !!s,
        onClose: () => c(null),
        titel: `Rüstungsteil wählen`,
        eintraege: l,
        onWahl: (e) => {
          let t = s?.ziel ?? null;
          if (e === null) {
            let e = tu();
            (heldAendern((t) => {
              t.kampf.ruestung.push(e);
            }),
              setTimeout(() => i(e.id), 80));
            return;
          }
          let n = El.ruestungen.find((t) => t.name === e),
            r = t ?? Fn();
          heldAendern(
            (e) => {
              let t = e.kampf.ruestung.find((e) => e.id === r);
              (t ||
                ((t = {
                  ...tu(),
                  id: r,
                }),
                e.kampf.ruestung.push(t)),
                Rl(t, n));
            },
            {
              art: `Rüstung`,
              text: `${e} aus dem Arsenal${t ? ` übernommen` : ` hinzugefügt`}`,
            },
          );
        },
        ohneVorlage: s?.ziel ? void 0 : `Eigenes Rüstungsteil ohne Vorlage`,
      }),
      jsx(Sheet, {
        open: !!a,
        onClose: () => {
          let z = aktHeld.value.kampf.ruestung.find((x) => x.id === a?.id);
          z && !z.name?.trim() && heldAendern((h) => (h.kampf.ruestung = h.kampf.ruestung.filter((x) => x.id !== z.id)));
          i(null);
        },
        children:
          a &&
          jsx(Fragment, {
            children: [
              jsx(`h3`, {
                children: `Rüstungsteil`,
              }),
              // 1.82: Rüstungsgewöhnung I gilt nur für die hier eingetragene Rüstung (Hausentscheid)
              P(e, `Rüstungsgewöhnung I`) &&
                jsx(`label`, {
                  class: `row`,
                  style: `gap:8px;align-items:center;margin:6px 0`,
                  children: [
                    jsx(`span`, { class: `grow small`, children: `Rüstungsgewöhnung I gilt für diese Rüstung` }),
                    jsx(SchalterFeld, { checked: e.kampf.rg1Id === a.id, onChange: (v) => heldAendern((t) => (t.kampf.rg1Id = v ? a.id : null)), label: `Rüstungsgewöhnung I für diese Rüstung` }),
                  ],
                }),
              jsx(`button`, {
                class: `btn ton block`,
                style: `margin:8px 0 4px`,
                onClick: () =>
                  c({
                    ziel: a.id,
                  }),
                children: `Werte aus dem Arsenal übernehmen …`,
              }),
              jsx(Xl, {
                l: `Name`,
                v: a.name,
                set: (e) =>
                  o((t) => {
                    t.name = e;
                  }),
                breit: !0,
              }),
              jsx(`label`, {
                class: `fl`,
                children: `Rüstungsschutz je Zone`,
              }),
              jsx(`div`, {
                class: `rs-edit`,
                children: RUESTUNG_ZONEN.map((e, t) =>
                  jsx(
                    `div`,
                    {
                      children: [
                        jsx(`span`, {
                          class: `small muted`,
                          children: e,
                        }),
                        jsx(Zaehler, {
                          value: a.rs[t],
                          onChange: (e) =>
                            o((n) => {
                              n.rs[t] = e;
                            }),
                          min: 0,
                          max: 20,
                          eingabe: !1,
                        }),
                      ],
                    },
                    e,
                  ),
                ),
              }),
              jsx(`div`, {
                class: `row`,
                children: [
                  jsx(`div`, {
                    class: `grow`,
                    children: [
                      jsx(`label`, {
                        class: `fl`,
                        children: `BE (auch Dezimal, z. B. 0,5)`,
                      }),
                      jsx(`input`, {
                        class: `f`,
                        inputMode: `decimal`,
                        value: String(a.be).replace(`.`, `,`),
                        onInput: (e) => {
                          let t = Number(e.target.value.replace(`,`, `.`));
                          Number.isFinite(t) &&
                            o((e) => {
                              e.be = t;
                            });
                        },
                      }),
                    ],
                  }),
                  jsx(Zl, {
                    l: `Gewicht (Unzen)`,
                    v: a.gewicht,
                    set: (e) =>
                      o((t) => {
                        t.gewicht = e;
                      }),
                    min: 0,
                  }),
                ],
              }),
              jsx(Wl, {
                t: `Angelegt`,
                children: jsx(SchalterFeld, {
                  checked: a.an,
                  onChange: (e) =>
                    o((t) => {
                      t.an = e;
                    }),
                }),
              }),
              jsx(Wl, {
                t: `Aus Metall`,
                s: `erschwert Zauber und verhindert AsP-Regeneration (WdZ S. 31)`,
                children: jsx(SchalterFeld, {
                  checked: istMetall(a),
                  onChange: (e) =>
                    o((t) => {
                      t.metall = e;
                    }),
                }),
              }),
              jsx(Xl, {
                l: `Notiz`,
                v: a.notiz,
                set: (e) =>
                  o((t) => {
                    t.notiz = e;
                  }),
                breit: !0,
              }),
              jsx(`div`, {
                class: `row`,
                style: `margin-top:18px`,
                children: [
                  jsx(`button`, {
                    class: `btn ton grow gefahr`,
                    onClick: () => {
                      (heldAendern((e) => {
                        e.kampf.ruestung = e.kampf.ruestung.filter(
                          (e) => e.id !== a.id,
                        );
                      }, { art: `Rüstung`, text: `Rüstung gelöscht: ${a.name || `ohne Namen`}` }),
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

function iu({ alsChip, an, onWahl } = {}) {
  let e = aktHeld.value,
    [t, n] = useState(!1),
    [r, i] = useState(`Raufen`),
    [a, o] = useState(`AT`),
    [s, c] = useState(``),
    [l, u] = useState(0),
    [d, f] = useState(!1),
    [p, m] = useState(0),
    [h, g] = useState(null),
    [_, v] = useState(null),
    [y, b] = useState(``),
    [hid, setHid] = useState(null),
    [hName, setHName] = useState(``),
    [ohne, setOhne] = useState(!1),
    [klinge, setKlinge] = useState(`1W6+1`),
    [antwortAuf, setAntwortAuf] = useState(``);
  useEffect(() => {
    if (!hid) return;
    fensterAngriff.value = hid;
    return () => (fensterAngriff.value = ``);
  }, [hid]);
  let stand = angriffStand(hid),
    // Angriffe der Gegner, auf die eine waffenlose Parade antworten kann
    angr = a === `PA` ? Object.entries((meisterKampf(e)?.aktiv && partyDaten.value?.aktionen?.[e.id]) || {}).filter(([, q]) => q?.art === `angriff` && !q.abwehr && !q.begl && !q.ohneAbwehr) : [];
  if (!e.kampf.talente.Raufen && !e.kampf.talente.Ringen) return null;
  let x = Ai.filter((e) => e.tal === r && e.art === a),
    S = Ai.find((e) => e.name === s && e.tal === r && e.art === a);
  return jsx(Fragment, {
    children: [
      // 1.104.2: als Chip unter „Aktion“ (ersetzt Raufen/Ringen dort)
      jsx(`button`, {
        class: alsChip ? `chip` + (an ? ` on` : ``) : `btn block ton`,
        style: alsChip ? `` : `margin:12px 0 0`,
        onClick: () => {
          (onWahl?.(), g(null), v(null), setHid(null), setOhne(!1), n(!0));
        },
        children: alsChip ? `Waffenloser Kampf` : `Waffenloser Kampf …`,
      }),
      jsx(Sheet, {
        open: t,
        onClose: () => n(!1),
        children: [
          jsx(`h3`, {
            children: `Waffenloser Kampf`,
          }),
          h
            ? jsx(Fragment, {
                children: [
                  jsx(WurfErgebnis, {
                    e: h,
                  }),
                  hid && jsx(AngriffStand, { id: hid, name: hName }),
                  hid && h.treffer && stand && !stand.abwehr && !ohne && !_ && jsx(`button`, { class: `btn txt`, onClick: () => setOhne(!0), children: `Nicht warten, Schaden würfeln` }),
                  h.treffer &&
                    !_ &&
                    (!hid || ohne || stand?.abwehr?.ok === !1) &&
                    jsx(`button`, {
                      class: `btn block`,
                      onClick: () => {
                        let t = Pi(e, S?.tp ?? `1W6`, s, l, Math.random, { krit: h.kritisch, klinge });
                        (v(t),
                          hid && schadenMelden(hid, { tp: t.punkte, tpA: t.tpA, t: Date.now() }),
                          (letzterWurf.value = t),
                          heldAendern(() => {}, {
                            art: `Schaden`,
                            text: t.text,
                          }));
                      },
                      children: [
                        `Schaden auswürfeln (`,
                        S?.name === `Versteckte Klinge` ? klinge : S ? S.tp : `1W6`,
                        S?.name === `Versteckte Klinge` ? ` TP)` : ` TP(A))`,
                      ],
                    }),
                  _ &&
                    jsx(`div`, {
                      class: `card`,
                      style: `background:var(--surface2);box-shadow:none`,
                      children: jsx(WurfErgebnis, {
                        e: _,
                        kompakt: !0,
                      }),
                    }),
                  jsx(`div`, {
                    class: `row`,
                    style: `margin-top:14px`,
                    children: [
                      jsx(`button`, {
                        class: `btn ton grow`,
                        onClick: () => {
                          (hid && !stand?.schaden && angriffLoeschen(hid), setHid(null), setOhne(!1), g(null), v(null));
                        },
                        children: `Nochmal`,
                      }),
                      jsx(`button`, {
                        class: `btn grow`,
                        onClick: sheetSchliessen,
                        children: `Fertig`,
                      }),
                    ],
                  }),
                ],
              })
            : jsx(Fragment, {
                children: [
                  jsx(`div`, {
                    class: `row`,
                    style: `margin-top:8px`,
                    children: [
                      jsx(`div`, {
                        class: `grow`,
                        children: jsx(G, {
                          value: r,
                          options: [
                            [`Raufen`, `Raufen`],
                            [`Ringen`, `Ringen`],
                          ],
                          onChange: (e) => {
                            (i(e), c(``));
                          },
                        }),
                      }),
                      jsx(`div`, {
                        class: `grow`,
                        children: jsx(G, {
                          value: a,
                          options: [
                            [`AT`, `Attacke`],
                            [`PA`, `Parade`],
                          ],
                          onChange: (e) => {
                            (o(e), c(``));
                          },
                        }),
                      }),
                    ],
                  }),
                  a === `AT` && jsx(ZielWahl, { held: e }),
                  angr.length > 0 && jsx(Fragment, { children: [
                    jsx(`label`, { class: `fl`, children: `Welchen Angriff wehrst du ab?` }),
                    jsx(`div`, { class: `chips`, children: angr.map(([id, q]) => jsx(`button`, { type: `button`, class: `chip` + ((antwortAuf || angr[0][0]) === id ? ` on` : ``), onClick: () => setAntwortAuf(id), children: `${q.von}: ${q.n}` }, id)) }),
                  ] }),
                  jsx(`label`, {
                    class: `fl`,
                    children: `Manöver`,
                  }),
                  jsx(`div`, {
                    class: `chips`,
                    children: [
                      jsx(`button`, {
                        class: `chip` + (s === `` ? ` on` : ``),
                        onClick: () => c(``),
                        children: `keins`,
                      }),
                      x.map((t) => {
                        let n = Mi(e, t.name);
                        return jsx(
                          `button`,
                          {
                            class: `chip` + (s === t.name ? ` on` : ``) + (n ? `` : ` unpassend`),
                            onClick: () => c(t.name),
                            children: t.name,
                          },
                          t.name,
                        );
                      }),
                    ],
                  }),
                  S &&
                    jsx(`div`, {
                      class: `small muted`,
                      style: `margin-top:8px`,
                      children: [
                        S.text,
                        S.erschw ? ` · Erschwernis +${S.erschw}` : ``,
                        Mi(e, S.name)
                          ? ` · über ${Mi(e, S.name)}`
                          : ` · nicht verfügbar`,
                      ],
                    }),
                  S &&
                    (S.ansage !== `-` || S.name === `Klammer`) &&
                    jsx(Zl, {
                      l: `Ansage`,
                      v: l,
                      set: u,
                      min: 0,
                    }),
                  s === `Versteckte Klinge` && jsx(Wl, { t: `TP der Klinge`, children: jsx(`input`, { class: `f`, style: `width:110px`, value: klinge, "aria-label": `TP der Klinge`, onInput: (e) => setKlinge(e.target.value) }) }),
                  jsx(Wl, {
                    t: `Gegner ist bewaffnet`,
                    s: a === `AT` ? `AT +1` : `PA +2`,
                    children: jsx(SchalterFeld, {
                      checked: d,
                      onChange: f,
                    }),
                  }),
                  jsx(ModWahl, { value: p, onChange: m }),
                  y &&
                    jsx(`div`, {
                      class: `hinweis`,
                      style: `margin-top:12px`,
                      children: y,
                    }),
                  jsx(`button`, {
                    class: `btn block`,
                    style: `margin-top:18px`,
                    disabled: a === `AT` && zielOffen(e),
                    onClick: () => {
                      b(``);
                      try {
                        let t = Ni(e, {
                          tal: r,
                          art: a,
                          man: s,
                          ansage: l,
                          bewaffnet: d,
                          mod: p + (angr.length ? angr.find(([id]) => id === (antwortAuf || angr[0][0]))?.[1].finte || 0 : 0),
                        });
                        let zg = a === `AT` && t.ok ? zielGegner(e) : null;
                        zg && (setHName(zg.name), setHid(angriffMelden(e, { n: s || r, krit: !!t.kritisch, halb: !!t.halb, ohneSchaden: !t.treffer, ...waffenlosFolge(s, S && S.ansage !== `-` ? l : 0), hinweis: S?.text ?? ``, text: s ? `Waffenlos: ${s}` : `Waffenlos` })));
                        if (angr.length) {
                          let id = antwortAuf || angr[0][0];
                          sicherSenden(`aktionen/${e.id}/${id}/abwehr`, { art: `PA`, ok: !!t.ok, text: t.text.slice(0, 160), t: Date.now() });
                        }
                        zielFrisch();
                        (g(t),
                          (letzterWurf.value = t),
                          heldAendern(t.aenderung, {
                            art: `Kampf`,
                            text: t.text,
                          }));
                      } catch (e) {
                        if (e instanceof q) b(e.message);
                        else throw e;
                      }
                    },
                    children: a === `AT` && zielOffen(e) ? `Zuerst das Ziel wählen` : `Würfeln`,
                  }),
                ],
              }),
        ],
      }),
    ],
  });
}

function au() {
  let e = aktHeld.value,
    t = heldWerte.value,
    n = e.kampf.reittier,
    [r, i] = useState(null),
    [sturm, setSturm] = useState(!1),
    [a, o] = useState(!1),
    [s, c] = useState(`2`),
    [l, u] = useState(0),
    [d, f] = useState(0),
    [p, m] = useState(10),
    [h, g] = useState(0),
    [_, v] = useState(``);
  if (!regelAn(e, `Pferd`)) return null;
  let y = (e) => heldAendern((t) => e(t.kampf.reittier)),
    b = (n, r) => {
      if (!e.talente.Reiten) {
        i({
          titel: `Reiten`,
          ok: !1,
          text: `Talent Reiten ist nicht eingetragen.`,
          wuerfel: [],
          schritte: [],
        });
        return;
      }
      let a = new RechenSchritte(),
        o = Ii(e, n, a),
        s = talentProbe(e, t, `Reiten`, {
          ohneBE: !0,
          mod: o,
        });
      ((s.schritte = [...a.schritte, ...s.schritte]),
        (s.text = `${r}: ${s.text}`),
        i({ ...s, sturm: n === 6 && s.ok && P(e, `Reiterkampf`) }),
        (letzterWurf.value = s),
        heldAendern(() => {}, {
          art: `Reiten`,
          text: s.text,
        }));
    };
  return jsx(ql, {
    titel: `Reiterkampf`,
    info: `Reiten-Zuschlag ${mitVorzeichen(Fi(e) - (e.kampf.reittier.ausb === `geschult` ? 3 : 0))}`,
    children: [
      jsx(G, { value: reitet(e), options: [[``, `zu Fuß`], [`fuss`, `Pferd gegen Fuß`], [`reiter`, `Pferd gegen Reiter`]], onChange: (x) => heldAendern((t) => { t.kampf.reitet = x; }, { art: `Reiten`, text: x ? `Kampf zu Pferd (gegen ${x === `fuss` ? `Fußkämpfer` : `Reiter`})` : `Kampf zu Fuß` }) }),
      reitet(e) && jsx(`div`, { class: `small muted`, style: `margin:6px 0`, children: reitet(e) === `fuss` ? `Eingerechnet: halbe eBE, Boni aus Reiterkampf, Zweihandwaffe und Schild, gesperrte Manöver. Fußkämpfer greifen dich mit −3 an, außer mit Stangenwaffen oder Piken.` : `Eingerechnet: halbe eBE, Zweihandwaffe und Schild, gesperrte Manöver.` }),
      jsx(Xl, {
        l: `Reittier`,
        v: n.name,
        set: (e) =>
          y((t) => {
            t.name = e;
          }),
        breit: !0,
      }),
      jsx(`label`, {
        class: `fl`,
        children: `Ausbildung`,
      }),
      jsx(G, {
        value: n.ausb,
        options: [
          [`ungearbeitet`, `ungearb.`],
          [`unerfahren`, `unerfahr.`],
          [`erprobt`, `erprobt`],
          [`geschult`, `geschult`],
        ],
        onChange: (e) =>
          y((t) => {
            t.ausb = e;
          }),
      }),
      jsx(Wl, {
        t: `Mit Sattel`,
        s: `ohne: +6`,
        children: jsx(SchalterFeld, {
          checked: n.sattel,
          onChange: (e) =>
            y((t) => {
              t.sattel = e;
            }),
        }),
      }),
      jsx(`div`, {
        class: `row`,
        style: `flex-wrap:wrap`,
        children: [
          jsx(Zl, {
            l: `GS`,
            v: n.gs,
            set: (e) =>
              y((t) => {
                t.gs = e;
              }),
            min: 0,
          }),
          jsx(Zl, {
            l: `Gegner`,
            v: n.gegner,
            set: (e) =>
              y((t) => {
                t.gegner = e;
              }),
            min: 0,
          }),
          jsx(Zl, {
            l: `Wunden Reittier`,
            v: n.wunden,
            set: (e) =>
              y((t) => {
                t.wunden = e;
              }),
            min: 0,
          }),
          jsx(Zl, {
            l: `Gelände`,
            v: n.gelaende,
            set: (e) =>
              y((t) => {
                t.gelaende = e;
              }),
          }),
          jsx(Zl, { l: `AT des Tiers`, v: n.at ?? 11, set: (e) => y((t) => { t.at = e; }), min: 0 }),
          jsx(Xl, { l: `TP (Hufe)`, v: n.tp ?? `1W6+2`, set: (e) => y((t) => { t.tp = e; }) }),
        ],
      }),
      jsx(`div`, {
        class: `aktionen`,
        style: `margin-top:14px`,
        children: [
          jsx(`button`, {
            class: `btn kachel`,
            onClick: () => b(0, `Reiten-Probe`),
            children: kachel(`🎲`, `Reiten-Probe`),
          }),
          jsx(`button`, {
            class: `btn ton kachel`,
            onClick: () => b(6, `Berittener Sturmangriff`),
            children: kachel(`sturm`, `Sturmangriff`),
          }),
          e.kampf.talente.Lanzenreiten &&
            jsx(`button`, {
              class: `btn ton kachel`,
              onClick: () => o(!0),
              children: kachel(`lanze`, `Lanzengang …`),
            }),
          reitet(e) === `fuss` && jsx(RossManoever, {}),
          reitet(e) && jsx(`button`, {
            class: `btn ton kachel`,
            // Ausweichen des Pferdes: +4, diese Erschwernis halbiert Reiterkampf nicht (WdS S. 103)
            onClick: () => {
              if (!e.talente.Reiten) return b(0, `Ausweichen`);
              let x = reitAusweichen(e, t, 4);
              (i({ ...x, text: `Ausweichen zu Pferd (+4): ${x.text}` }), (letzterWurf.value = x), heldAendern((x) => imKampf(x) && aktionNehmen(x, `pa`), { art: `Reiten`, text: `Ausweichen zu Pferd: ${x.text}` }));
            },
            children: kachel(`weiter`, `Ausweichen`),
          }),
          reitet(e) && jsx(`button`, {
            class: `btn ton kachel`,
            onClick: () => {
              if (!e.talente.Reiten) return b(0, `Ausweichen`);
              let x = reitAusweichen(e, t, 8);
              (i({ ...x, text: `Ausweichen zu Pferd gegen Stangenwaffe (+8): ${x.text}` }), (letzterWurf.value = x), heldAendern((x) => imKampf(x) && aktionNehmen(x, `pa`), { art: `Reiten`, text: `Ausweichen zu Pferd: ${x.text}` }));
            },
            children: kachel(`weiter`, `… vor Stange`),
          }),
          jsx(`button`, {
            class: `btn ton kachel`,
            onClick: () => {
              // 1.156: die Körperbeherrschungsprobe würfelt die App mit
              let kb = e.talente.Körperbeherrschung ? talentProbe(e, heldWerte.value, `Körperbeherrschung`, { mod: Number(n.gs) || 0 }) : null,
                wu = kb?.ok ? [Y(6)] : [Y(6), Y(6)], sp = wu.reduce((a, b) => a + b, 0) + 4,
                t = `Sturz vom Pferd: ${sp} SP(A) (${kb?.ok ? `1W6+4, Körperbeherrschung gelungen` : `2W6+4${kb ? `, Körperbeherrschung misslungen` : ``}`}). Du liegst am Boden, neue INI mit −5.`;
              (i({
                titel: `Sturz`,
                ok: !1,
                text: t,
                wuerfel: wu.map((w) => ({ w, s: 6 })),
                schritte: [],
              }),
                heldAendern(
                  (t) => {
                    J(t, `aup`, -sp, !0);
                    t.kampf.reitet = ``;
                    // neue INI als Fußkämpfer mit −5 (WdS S. 101)
                    t.kampf.kr.ini !== null && (t.kampf.kr.ini = berechneWerte(t).iniEff + Y(6) - 5);
                    t.kampf.kr.ini !== null && (t.kampf.effekte = [...(t.kampf.effekte ?? []).filter((x) => x.name !== AM_BODEN.name), { id: Fn(), einheit: `KR`, mods: { at: AM_BODEN.at, pa: AM_BODEN.pa }, name: AM_BODEN.name, rest: AM_BODEN.rest }]);
                  },
                  {
                    art: `Reiten`,
                    text: t,
                  },
                ));
            },
            children: kachel(`sturz`, `Sturz`),
          }),
        ],
      }),
      r &&
        jsx(`div`, {
          style: `margin-top:10px`,
          children: jsx(WurfErgebnis, {
            e: r,
            kompakt: !0,
          }),
        }),
      jsx(`div`, {
        class: `small muted`,
        style: `margin-top:8px`,
        children: `Berittener Sturmangriff (nur mit Reiterkampf): Gelingt die Reiten-Probe +6, ist die AT um 4 erschwert, dazu TP um die halbe GS des Reittiers höher (WdS S. 104).`,
      }),
      r?.sturm && jsx(`button`, { class: `btn block`, style: `margin-top:10px`, onClick: () => setSturm(!0), children: `Attacke des Sturmangriffs` }),
      sturm && jsx(KampfProbe, { anf: { art: `AT`, wahl: gefuehrteWaffe(e), lage: [[`Berittener Sturmangriff (WdS S. 104)`, -4 - (reitet(e) === `fuss` && P(e, `Reiterkampf`) ? 3 : 0)]], tpPlus: Math.round((n.gs || 0) / 2) }, onClose: () => (setSturm(!1), i(null)) }),
      jsx(Sheet, {
        open: a,
        onClose: () => o(!1),
        children: [
          jsx(`h3`, {
            children: `Lanzengang`,
          }),
          jsx(ZielWahl, { held: e }),
          jsx(`label`, {
            class: `fl`,
            children: `Waffe`,
          }),
          jsx(G, {
            value: s,
            options: [
              [`1`, `Turnierlanze`],
              [`2`, `Kriegslanze`],
              [`3`, `Speer`],
            ],
            onChange: c,
          }),
          jsx(`label`, {
            class: `fl`,
            children: `Ziel`,
          }),
          jsx(`select`, {
            class: `f`,
            value: l,
            onChange: (e) => u(Number(e.target.value)),
            children: Ri.map(([e, t], n) =>
              jsx(
                `option`,
                {
                  value: n,
                  children: [e, ` (+`, t, `)`],
                },
                n,
              ),
            ),
          }),
          jsx(`div`, {
            class: `row`,
            style: `flex-wrap:wrap`,
            children: [
              jsx(Zl, {
                l: `Bewegung Ziel (+)`,
                v: d,
                set: f,
              }),
              jsx(Zl, {
                l: `Anlauf (Schritt)`,
                v: p,
                set: m,
                min: 0,
              }),
              jsx(Zl, {
                l: `Ansage`,
                v: h,
                set: g,
                min: 0,
              }),
            ],
          }),
          _ &&
            jsx(`div`, {
              class: `hinweis`,
              children: _,
            }),
          jsx(`button`, {
            class: `btn block`,
            style: `margin-top:18px`,
            onClick: () => {
              v(``);
              try {
                let t = zi(e, {
                  typ: Number(s),
                  ziel: l,
                  bewegung: d,
                  anlauf: p,
                  ansage: h,
                });
                (i(t),
                  (letzterWurf.value = t),
                  heldAendern((x) => aktionNehmen(x, `at`), {
                    art: `Kampf`,
                    text: t.text,
                  }),
                  t.ok && zielGegner(e) && angriffMelden(e, { n: [`Turnierlanze`, `Kriegslanze`, `Speer`][Number(s) - 1], krit: !!t.kritisch, halb: !!t.halb, ohneAbwehr: !1, schaden: { tp: t.punkte, tpA: !!t.tpA, t: Date.now() }, hinweis: `Lanzengang: Der Getroffene legt eine Reiten-Probe um die TP ab oder wird niedergeworfen.`, folgen: [{ eig: `KK`, mod: 0, folge: AM_BODEN }], text: `` }),
                  zielFrisch(),
                  sheetSchliessen());
              } catch (e) {
                if (e instanceof q) v(e.message);
                else throw e;
              }
            },
            children: `Würfeln`,
          }),
        ],
      }),
    ],
  });
}

function ou() {
  // 1.98: Waffenmeister nach WdS S. 190f. – Baukasten mit 15 Punkten
  let e = aktHeld.value;
  if (!P(e, `Waffenmeister`)) return null;
  let t = e.kampf.wms,
    n = (fn) => heldAendern((h) => { fn(h.kampf.wms); h.kampf.wms.man = wmManText(h.kampf.wms); }),
    pk = wmPunkte(e),
    vs = wmVoraussetzungen(e, heldWerte.value),
    namen = [...e.kampf.nk, ...e.kampf.fk].map((w) => w.name).filter(Boolean),
    manAlle = wmManoeverListe(),
    manL = t.manL ?? Object.fromEntries((t.man ?? ``).replace(/,/g, `;`).split(`;`).map((x) => x.split(`:`)).filter(([m, v]) => m?.trim() && v !== void 0).map(([m, v]) => [m.trim(), Number(v) || 0])),
    zeile = (l, info, wert, set, max) => jsx(`div`, { class: `row wm-zeile`, children: [jsx(`div`, { class: `grow`, children: [jsx(`div`, { children: l }), jsx(`div`, { class: `small muted`, children: info })] }), jsx(Zaehler, { value: wert || 0, min: 0, max, onChange: set })] });
  return jsx(ql, {
    titel: `Waffenmeister`,
    info: t.waffe ? `${t.waffe} · ${pk.summe}/${WM_PUNKTE} Punkte` : `Waffe festlegen`,
    children: [
      jsx(`div`, { class: `small muted`, style: `margin-bottom:8px`, children: `Nach Wege des Schwerts S. 190f.: 15 Punkte Boni nach festem Schlüssel; die Boni gelten automatisch beim Kampf mit dieser Waffe.` }),
      jsx(Lr, { label: `Waffe`, value: t.waffe ?? ``, leerText: `– Waffe wählen –`, optionen: namen.map((x) => ({ name: x })), onChange: (v) => n((w) => { w.waffe = v; }) }),
      pk.info.talent && jsx(`div`, { class: `small muted`, style: `margin-top:4px`, children: `Talent ${pk.info.talent} (Spalte ${pk.info.spalte || `?`})${pk.info.fern ? ` · Fernwaffe` : ``}` }),
      namen.length > 1 && jsx(`div`, { style: `margin-top:8px`, children: [jsx(`label`, { class: `fl`, children: `Ähnliche Waffen (bis zu zwei weitere, kostet 2 Punkte)` }), jsx(`div`, { class: `chips`, children: namen.filter((x) => x !== t.waffe).map((x) => jsx(`button`, { class: `chip` + ((t.waffen ?? []).includes(x) ? ` on` : ``), onClick: () => n((w) => { let l = w.waffen ?? []; w.waffen = l.includes(x) ? l.filter((y) => y !== x) : [...l, x].slice(0, 2); }), children: x }, x)) })] }),
      jsx(`div`, { class: `wm-summe` + (pk.summe > WM_PUNKTE ? ` zuviel` : pk.summe === WM_PUNKTE ? ` voll` : ``), children: [jsx(`b`, { children: [pk.summe, ` / `, WM_PUNKTE] }), ` Punkte verteilt`, pk.frei > 0 ? ` · ${pk.frei} frei` : ``] }),
      jsx(`h4`, { class: `wm-h`, children: `Boni` }),
      zeile(`INI-Bonus`, `je Punkt 3 · höchstens 2`, t.ini, (v) => n((w) => { w.ini = v; }), 2),
      zeile(pk.info.fern ? `FK-Bonus` : `AT-Bonus`, `je Punkt 5 · höchstens 2`, t.at, (v) => n((w) => { w.at = v; }), 2),
      !pk.info.fern && zeile(`PA-Bonus`, `je Punkt 5 · höchstens 2`, t.pa, (v) => n((w) => { w.pa = v; }), 2),
      [`Dolche`, `Fechtwaffen`].includes(pk.info.talent) && zeile(`TP/KK −1/−1`, `je Stufe 2 · höchstens 2 · nur Dolche und Fechtwaffen`, t.tpkk, (v) => n((w) => { w.tpkk = v; }), 2),
      pk.info.fern && zeile(`Reichweite +10 %`, `je Stufe 1 · höchstens +20 %`, t.reich, (v) => n((w) => { w.reich = v; }), 2),
      pk.info.fern && jsx(`label`, { class: `row wm-zeile`, children: [jsx(`input`, { type: `checkbox`, checked: !!t.gezielt, onChange: (x) => n((w) => { w.gezielt = x.target.checked; }) }), jsx(`span`, { class: `grow`, children: `Zuschlag bei Gezielten Schüssen −1 (2 Punkte)` })] }),
      /Armbrust/.test(pk.info.talent) && jsx(`label`, { class: `row wm-zeile`, children: [jsx(`input`, { type: `checkbox`, checked: !!t.ladezeit, onChange: (x) => n((w) => { w.ladezeit = x.target.checked; }) }), jsx(`span`, { class: `grow`, children: `Ladezeit halbiert (5 Punkte)` })] }),
      jsx(`h4`, { class: `wm-h`, children: [`Manöver-Erleichterungen`, jsx(InfoI, { text: `Je Punkt Erleichterung 1 Punkt; höchstens 2 je Manöver, ein einziges Manöver bis 4. Nur Manöver mit festem Zuschlag (z. B. kein Wuchtschlag).` })] }),
      Object.entries(manL).map(([m, v]) => jsx(`div`, { class: `row wm-zeile`, children: [jsx(`span`, { class: `grow`, children: m }), jsx(Zaehler, { value: v, min: 0, max: 4, onChange: (x) => n((w) => { w.manL = { ...manL, [m]: x }; x || delete w.manL[m]; }) })] }, m)),
      jsx(`select`, { class: `f`, value: ``, "aria-label": `Manöver hinzufügen`, onChange: (x) => x.target.value && n((w) => { w.manL = { ...manL, [x.target.value]: 1 }; }), children: [jsx(`option`, { value: ``, children: `Manöver hinzufügen …` }), ...manAlle.filter((m) => !(m in manL)).map((m) => jsx(`option`, { value: m, children: m }, m))] }),
      jsx(Xl, { l: `Zusätzlich erlaubtes Manöver (5 Punkte, nur eines)`, v: t.zusatz ?? ``, set: (v) => n((w) => { w.zusatz = v; }), breit: !0 }),
      jsx(`h4`, { class: `wm-h`, children: `Besondere Vorteile (2–5 Punkte, mit dem Meister festlegen)` }),
      (t.sonder ?? []).map((x, i) => jsx(`div`, { class: `row wm-zeile`, children: [
        jsx(`input`, { class: `f grow`, value: x.t, placeholder: `z. B. verringerte Patzerchance`, onInput: (ev) => n((w) => { w.sonder[i] = { ...w.sonder[i], t: ev.target.value }; }) }),
        jsx(Zaehler, { value: x.p || 2, min: 2, max: 5, onChange: (v) => n((w) => { w.sonder[i] = { ...w.sonder[i], p: v }; }) }),
        jsx(`button`, { class: `btn txt`, "aria-label": `entfernen`, onClick: () => n((w) => { w.sonder.splice(i, 1); }), children: mz(`✕`) }),
      ] }, i)),
      jsx(`button`, { class: `btn txt`, onClick: () => n((w) => { w.sonder = [...(w.sonder ?? []), { t: ``, p: 2 }]; }), children: `+ Besonderer Vorteil` }),
      pk.grenze.length > 0 && jsx(`ul`, { class: `ers-problemliste`, children: pk.grenze.map((g) => jsx(`li`, { class: `fehler`, children: g }, g)) }),
      jsx(`details`, { class: `ers-hilfe`, children: [jsx(`summary`, { children: `Punkte im Einzelnen` }), jsx(`div`, { children: pk.zeilen.length ? pk.zeilen.map(([l, p]) => jsx(`div`, { class: `row`, children: [jsx(`span`, { class: `grow`, children: l }), jsx(`b`, { children: p })] }, l)) : `Noch nichts verteilt.` })] }),
      jsx(`h4`, { class: `wm-h`, children: `Voraussetzungen` }),
      jsx(`div`, { class: `row`, style: `gap:6px;flex-wrap:wrap;align-items:center`, children: [0, 1].map((k) => { let [ei, wv] = (t.eig ?? [])[k] ?? [``, 0]; return jsx(`div`, { class: `row`, style: `gap:4px;align-items:center`, children: [
        jsx(`select`, { class: `f`, style: `width:auto`, value: ei, "aria-label": `Eigenschaft ${k + 1}`, onChange: (x) => n((w) => { let l = [...(w.eig ?? [[``, 0], [``, 0]])]; l[k] = [x.target.value, l[k]?.[1] || 16]; w.eig = l; }), children: [jsx(`option`, { value: ``, children: `Eigenschaft` }), ...[`MU`, `IN`, `FF`, `GE`, `KK`].map((x) => jsx(`option`, { value: x, children: x }, x))] }),
        jsx(Zaehler, { value: wv || 0, min: 0, max: 21, onChange: (v) => n((w) => { let l = [...(w.eig ?? [[``, 0], [``, 0]])]; l[k] = [l[k]?.[0] ?? ``, v]; w.eig = l; }) }),
      ] }, k); }) }),
      jsx(`div`, { class: `wm-vs`, children: vs.map(([l, ok]) => jsx(`div`, { style: `color:${ok ? `var(--ok)` : `var(--bad)`}`, children: [ok ? mz(`✓ `) : mz(`✗ `), l] }, l)) }),
    ],
  });
}

// 1.98.1: Waffenmeister (Schild) nach WdS S. 191 – feste Vorteile und Voraussetzungen
function WmSchildKarte() {
  let e = aktHeld.value, w = heldWerte.value;
  if (!P(e, `Waffenmeister (Schild)`)) return null;
  let vs = [
    [`KK 16 (hat ${w.eig.KK})`, w.eig.KK >= 16],
    [`GE 15 (hat ${w.eig.GE})`, w.eig.GE >= 15],
    [`SF Schildkampf II`, P(e, `Schildkampf II`)],
    [`SF Beidhändiger Kampf I`, P(e, `Beidhändiger Kampf I`)],
    [`SF Parierwaffen I oder Binden`, P(e, `Parierwaffen I`) || P(e, `Binden`)],
  ];
  return jsx(ql, {
    titel: `Waffenmeister (Schild)`,
    info: `WdS S. 191`,
    children: [
      jsx(`ul`, { class: `small`, style: `margin:4px 0 8px;padding-left:18px;line-height:1.6`, children: [
        jsx(`li`, { children: `Schild-Parade +2 (PA-Basis + 7 + PA-WM des Schilds) – wird automatisch eingerechnet.` }),
        jsx(`li`, { children: `Fernkampfangriffe mit dem Schild abwehren: um 2 erleichtert – wird automatisch eingerechnet.` }),
        jsx(`li`, { children: `Ausfall und Finte mit großen (nicht sehr großen) Schilden ohne Aufschlag von +2.` }),
        jsx(`li`, { children: `Ansagen (Meisterparade) auf Schildparaden, auch bei zwei Schildparaden in einer KR.` }),
        jsx(`li`, { children: `Gilt für alle Schilde (auch Schild-Parierwaffen); kein TaW 18 nötig.` }),
      ] }),
      jsx(`div`, { class: `wm-vs`, children: vs.map(([l, ok]) => jsx(`div`, { style: `color:${ok ? `var(--ok)` : `var(--bad)`}`, children: [ok ? mz(`✓ `) : mz(`✗ `), l] }, l)) }),
    ],
  });
}

function AusruestungSeite() {
  return jsx(Fragment, {
    children: [jsx(nu, {}), jsx(ru, {}), jsx(Ql, {}), jsx(ou, {}), jsx(WmSchildKarte, {})],
  });
}

function KampfLeiste() {
  let e = aktHeld.value,
    t = heldWerte.value,
    n = [
      [`LeP`, t.lep, t.lepMax, `var(--lep)`],
      [`AuP`, t.aup, t.aupMax, `var(--aup)`],
      ...(t.aspMax > 0 ? [[`AsP`, t.asp, t.aspMax, `var(--asp)`]] : []),
      ...(t.kapMax > 0 ? [[`KaP`, t.kap, t.kapMax, `var(--kap)`]] : []),
    ],
    r = regelAn(e, `Wunden`) ? wzAktiv(e) : [],
    i = r.map((e, t) => [t, e]).filter(([, e]) => e > 0);
  return jsx(`button`, {
    class: `kampf-leiste`,
    "aria-label": `Energie und Wunden – im Status ändern`,
    onClick: () => Tm?.(`tisch`),
    children: [
      jsx(`div`, {
        class: `kl-balken`,
        children: n.map(([e, t, n, r]) =>
          jsx(
            `div`,
            {
              class: `kl-b`,
              children: [
                jsx(`span`, { children: [e, ` `, jsx(`b`, { children: t })] }),
                jsx(`i`, {
                  children: jsx(`i`, {
                    style: {
                      width: `${Math.max(0, Math.min(100, (t / (n || 1)) * 100))}%`,
                      background: r,
                    },
                  }),
                }),
              ],
            },
            e,
          ),
        ),
      }),
      i.length > 0 &&
        jsx(`div`, {
          class: `kl-wunden`,
          children: i.map(([e, t]) =>
            jsx(`span`, { children: [ZONEN[e], ` `, t] }, e),
          ),
        }),
    ],
  });
}

function KampfSeite() {
  let e = aktHeld.value,
    [t, n] = useState(null),
    // 1.100: Reiter Held / Begleiter
    [kreiter, setKreiter] = useState(() => { try { return sessionStorage.getItem(`dsa41.kampfReiter`) || `held`; } catch { return `held`; } }),
    anzB = (e.begleiter ?? []).length,
    reiterWahl = (v) => { setKreiter(v); try { sessionStorage.setItem(`dsa41.kampfReiter`, v); } catch {} };
  if (kreiter === `begl`)
    return jsx(Fragment, { children: [
      jsx(`div`, { class: `seiten-reiter`, children: jsx(G, { value: `begl`, options: [[`held`, `Held`], [`begl`, anzB ? `Begleiter (${anzB})` : `Begleiter`]], onChange: reiterWahl }) }),
      jsx(BegleiterSeite, {}),
    ] });
  return jsx(Fragment, {
    children: [
      jsx(`div`, { class: `seiten-reiter`, children: jsx(G, { value: `held`, options: [[`held`, `Held`], [`begl`, anzB ? `Begleiter (${anzB})` : `Begleiter`]], onChange: reiterWahl }) }),
      jsx(KampfLeiste, {}),
      // 1.141: Reihenfolge wie im Spiel – Runde, Aktion, Treffer, Effekte
      jsx(Gl, {}),
      jsx(KampfAktion, {
        onAktion: n,
      }),
      // 1.150.1: Kacheln lösen etwas aus, Zeilen mit Pfeil klappen auf
      jsx(`div`, { class: `aktionen`, style: `margin:10px 0`, children: [
        jsx(Kl, {}),
        jsx(`button`, { class: `btn ton kachel`, onClick: () => ((offeneSicht.value = `ausr`), window.scrollTo(0, 0)), children: kachel(`ruestung`, `Waffen und Rüstung bearbeiten`) }),
      ] }),
      jsx(LaufendeEffekte, {}),
      jsx(au, {}),
      jsx(KampfProbe, {
        anf: t,
        onClose: () => n(null),
      }),
    ],
  });
}

function uu({ l: e, k: t, ph: n }) {
  let r = aktHeld.value;
  return jsx(Fragment, {
    children: [
      jsx(`label`, {
        class: `fl`,
        children: e,
      }),
      jsx(`input`, {
        class: `f`,
        placeholder: n,
        value: String(r[t] ?? ``),
        onInput: (e) =>
          heldAendern((n) => {
            n[t] = e.target.value;
          }),
      }),
    ],
  });
}

function du({ l: e, v: t, set: n, min: r = -99, max: i = 999, s: a }) {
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
          a &&
            jsx(`div`, {
              class: `small muted`,
              children: a,
            }),
        ],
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

function fu({ children: e }) {
  return jsx(`div`, {
    class: `small muted`,
    style: `margin:8px 2px`,
    children: e,
  });
}

function pu() {
  // 1.94: kompakte Bilanz; „Probleme“ klappt die konkreten Fehler und offenen Punkte auf
  let e = aktHeld.value,
    t = heldWerte.value,
    n = Gs(e),
    r = qs(e, t),
    pr = Qs(e, t).filter((e) => e.s === `fehler` || e.s === `offen`),
    i = pr.filter((e) => e.s === `fehler`).length,
    [auf, setAuf] = useState(!1),
    farbe = (v) => (v < 0 ? `var(--bad)` : v > 0 ? `var(--warn)` : `var(--ok)`);
  return jsx(Fragment, { children: [
    jsx(`div`, {
      class: `ers-bilanz`,
      children: [
        jsx(`div`, { title: `Generierungspunkte: am Ende sollte 0 übrig sein`, children: [jsx(`span`, { children: `GP übrig` }), jsx(`b`, { style: { color: farbe(n.rest) }, children: n.rest })] }),
        jsx(`div`, { title: `Talent-AP: für Talente und Sonderfertigkeiten in der Erschaffung`, children: [jsx(`span`, { children: `Talent-AP` }), jsx(`b`, { style: { color: r < 0 ? `var(--bad)` : void 0 }, children: r })] }),
        jsx(`button`, {
          class: `ers-probleme` + (auf ? ` auf` : ``),
          "aria-expanded": auf,
          disabled: !pr.length,
          onClick: () => setAuf(!auf),
          children: [
            jsx(`span`, { children: i ? `Fehler` : `Offen` }),
            jsx(`b`, { style: { color: i ? `var(--bad)` : pr.length ? `var(--warn)` : `var(--ok)` }, children: pr.length ? [pr.length, jsx(`span`, { class: `pf` + (auf ? ` auf` : ``), "aria-hidden": `true`, children: Icon.pfeil })] : mz(`keine ✓`) }),
          ],
        }),
      ],
    }),
    auf && pr.length > 0 &&
      jsx(`ul`, {
        class: `ers-problemliste`,
        children: pr.map((p) => jsx(`li`, { class: p.s, children: p.t }, p.t)),
      }),
  ] });
}

export { ZauberFertig, kampfUnfaehig };
export {
  reitAusweichen,
  KampfRuf,
  heldAktionen,
  KampfrundenAbgleich,
  iniGesperrt,
  meisterKampf,
  mantelWerfen,
  gefuehrteWaffe,
  KampfAktion,
  Vl,
  Hl,
  KampfProbe,
  Wl,
  Gl,
  Kl,
  ql,
  Jl,
  Yl,
  Xl,
  Zl,
  Ql,
  nu,
  ru,
  iu,
  au,
  ou,
  AusruestungSeite,
  KampfLeiste,
  KampfSeite,
  uu,
  du,
  fu,
  pu,
};
