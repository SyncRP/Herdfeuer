import { AbleitenTeil } from './ableiten.js';
import { weltsicht } from '../kern/werte.js';
import { ZeichenSeite, kannZeichen } from './zauberzeichen.js';
// Herdfeuer – Oberfläche: talente (seit 1.93.4 aus app.js ausgelagert)
import { MetaFenster, metaOffen } from './metatalente.js';
import { mz } from '../zeichen.js';
import { fallenOffen } from '../app.js';
import {
  Al,
  Ao,
  Fragment,
  Icon,
  Il,
  Ll,
  Ol,
  SPEZ_VORSCHLAEGE,
  Ve,
  aktHeld,
  bearbeitenModus,
  heldAendern,
  heldWerte,
  ho,
  jsx,
  kl,
  mc,
  probeOeffnen,
  sheetSchliessen,
  useEffect,
  useState,
  wl,
  zeigeMeldung,
} from '../app.js';
import {
  SPEZ_WDS,
} from '../daten/talente.js';
import {
  Bi,
  Yi,
  ea,
  ia,
  qi,
} from '../kern/liturgie.js';
import {
  Sa,
  xa,
} from '../kern/proben.js';
import {
  Js,
  TALENTE,
  Xt,
  Zt,
  effektiveBE,
  liturgieDaten,
  on,
  regelAn,
  rn,
  talentDaten,
  zauberDaten,
} from '../kern/werte.js';
import {
  G,
  Lr,
  SchalterFeld,
  Sheet,
  Suchfeld,
  Zaehler,
  WikiLink,
  InfoI,
} from './bausteine.js';
import {
  BearbeitenKnopf,
} from './einstellungen.js';
import {
  Fo,
  Lo,
  No,
  Po,
} from './held.js';
import {
  _l,
  ausgeblendeteBereiche,
  bl,
  paketMin,
  schnellSchritt,
} from './status.js';

function SchnellSteiger({ art: e, name: t, onMeldung: n }) {
  let r = aktHeld.value,
    i = heldWerte.value,
    a = Po(r, i, e, t),
    o = Fo(r, i, a, { stufen: 1, verschiebung: a.vorschlag, seEinsatz: 0, lern: 0, lehren: 10 }),
    s = paketMin(r, e, t),
    c = a.wert !== null && (s === null || a.wert > s),
    l = a.wert === null ? null : Lo(r, a),
    u = (e) => (r) => {
      r.stopPropagation();
      let i = e();
      i && (n ? n(i) : zeigeMeldung(i, !1));
    };
  return jsx(`div`, {
    class: `schnell`,
    children: [
      jsx(`button`, {
        class: `schnell-btn`,
        disabled: !c,
        "aria-label": `${t} senken`,
        title: l && !l.fehler ? `Senken: +${l.kosten} AP zurück` : ``,
        onClick: u(() => schnellSchritt(e, t, !1)),
        children: `−`,
      }),
      jsx(`span`, { class: `schnell-wert`, children: a.wert ?? `–` }),
      jsx(`button`, {
        class: `schnell-btn plus`,
        disabled: !!o.fehler,
        "aria-label": `${t} steigern, ${o.kosten} AP`,
        onClick: u(() => schnellSchritt(e, t, !0)),
        children: [`+`, jsx(`small`, { children: o.fehler ? `` : o.kosten })],
      }),
    ],
  });
}

function spezListe(e) {
  return e?.spezL ?? (e?.spez ? e.spez.split(/\s*,\s*/).filter(Boolean).map((e) => ({ n: e, ap: 0 })) : []);
}

function spezKosten(e, t) {
  let n = Ao(e);
  return n < 0 ? 0 : (rn.aktivierung[n] / 5) * 20 * (t + 1);
}

function SpezBereich({ art: e, name: t }) {
  let n = aktHeld.value,
    r = heldWerte.value,
    i = e === `tal` ? n.talente[t] : n.zauber[t],
    a = (e === `tal` ? talentDaten : zauberDaten).get(t),
    o = spezListe(i),
    // 1.160: Spezialisierungen sind keine Leit-Sonderfertigkeiten (WdH S. 76)
    s = Math.ceil(spezKosten(a.spalte, o.length) * (weltsicht(n) ? 1.5 : 1)),
    c = Js(n, r),
    [l, u] = useState(``),
    d = (SPEZ_VORSCHLAEGE[t] ?? []).filter((e) => !o.some((t) => t.n === e)),
    f = (r) =>
      heldAendern(
        (n) => {
          let i = e === `tal` ? n.talente[t] : n.zauber[t];
          ((i.spezL = r), (i.spez = r.map((e) => e.n).join(`, `) || void 0));
        },
      ),
    p = (r) => {
      let i = r.trim();
      if (!i) return;
      if (o.some((e) => e.n.toLowerCase() === i.toLowerCase())) return zeigeMeldung(`${i} ist schon aktiv.`, !1);
      if (s > c) return zeigeMeldung(`Nicht genug ${n.ers.fertig ? `AP` : `Talent-AP`} (${c}).`, !1);
      let _min = 7 * (o.length + 1), _w = (e === `tal` ? n.talente[t]?.taw : n.zauber[t]?.zfw) ?? 0;
      if (_w < _min) return zeigeMeldung(`Für die ${o.length + 1}. Spezialisierung braucht ${t} einen ${e === `tal` ? `TaW` : `ZfW`} von mindestens ${_min} (aktuell ${_w}).`, !1);
      heldAendern(
        (n) => {
          let r = e === `tal` ? n.talente[t] : n.zauber[t],
            a = [...spezListe(r), { n: i, ap: s }];
          ((r.spezL = a), (r.spez = a.map((e) => e.n).join(`, `)), (n.ap.ausgegeben += s));
        },
        { art: `Spezialisierung`, text: `${t}: ${i} (−${s} AP)` },
      );
      u(``);
    };
  return jsx(Fragment, {
    children: [
      jsx(`label`, { class: `fl`, children: `Spezialisierungen (+2 bei passender Probe)` }),
      o.length > 0 &&
        jsx(`div`, {
          class: `chips`,
          children: o.map((r, i) =>
            jsx(
              `button`,
              {
                class: `chip on`,
                title: `Entfernen${r.ap ? `, ${r.ap} AP zurück` : ``}`,
                onClick: () =>
                  heldAendern(
                    (n) => {
                      let a = e === `tal` ? n.talente[t] : n.zauber[t],
                        o = spezListe(a).filter((e, t) => t !== i);
                      ((a.spezL = o), (a.spez = o.map((e) => e.n).join(`, `) || void 0), (n.ap.ausgegeben -= r.ap || 0));
                    },
                    { art: `Spezialisierung`, text: `${t}: ${r.n} entfernt${r.ap ? ` (+${r.ap} AP)` : ``}` },
                  ),
                children: [r.n, r.ap ? ` · ${r.ap} AP` : ``, ` ×`],
              },
              r.n,
            ),
          ),
        }),
      d.length > 0 &&
        jsx(`div`, {
          class: `chips`,
          style: `margin-top:6px`,
          children: d.map((e) =>
            jsx(`button`, { class: `chip`, onClick: () => p(e), children: [`+ `, e] }, e),
          ),
        }),
      jsx(`div`, {
        class: `row`,
        style: `margin-top:6px;gap:8px`,
        children: [
          jsx(`input`, {
            class: `f grow`,
            value: l,
            placeholder: `Spezialisierung eintragen`,
            onInput: (e) => u(e.currentTarget.value),
          }),
          jsx(`button`, { class: `btn ton`, disabled: !l.trim(), onClick: () => p(l), children: [`Aktivieren · `, s, ` AP`] }),
        ],
      }),
      jsx(`div`, {
        class: `small muted`,
        style: `margin-top:4px`,
        children: [
          `Kosten: 20 AP × Aktivierungsfaktor (Spalte `, a.spalte, `) × `, o.length + 1, weltsicht(n) ? ` × 1,5 (Elfische Weltsicht)` : ``, ` für die `, o.length + 1,
          `. Spezialisierung; Voraussetzung `, e === `tal` ? `TaW` : `ZfW`, ` `, 7 * (o.length + 1), ` (`, e === `tal` ? `WdS S. 43` : `WdZ S. 17`, `).`,
          SPEZ_WDS[t]?.h ? jsx(`div`, { children: [`Laut WdS: `, SPEZ_WDS[t].h, `.`] }) : ``,
        ],
      }),
    ],
  });
}

function xl({ art: e, name: t, onClose: n }) {
  let r = aktHeld.value;
  if (!t)
    return jsx(Sheet, {
      open: !1,
      onClose: n,
      children: null,
    });
  let i = e === `tal` ? t in r.talente : t in r.zauber,
    a = e === `tal` ? r.talente[t] : r.zauber[t],
    o = e === `tal` ? `taw` : `zfw`,
    s = e === `tal` ? talentDaten.get(t) : zauberDaten.get(t);
  return jsx(Sheet, {
    open: !0,
    onClose: n,
    children: [
      jsx(`h3`, {
        children: t,
      }),
      jsx(`div`, {
        class: `muted small`,
        children: [
          s.probe.join(` / `),
          ` · Spalte `,
          s.spalte,
          e === `tal`
            ? ` · ${s.gruppe} · BE ${s.be || `–`}`
            : ` · ${s.merkmale}`,
        ],
      }),
      e === `zau` &&
        s.wirkung &&
        jsx(`div`, {
          class: `small`,
          style: `margin-top:6px`,
          children: [s.wirkung, s.quelle ? ` (${s.quelle})` : ``],
        }),
      e === `zau` &&
        jsx(`div`, {
          class: `small muted`,
          style: `margin-top:6px`,
          children: [
            `Kosten ${s.kosten}`,
            `ZD ${s.zd}`,
            `RW ${s.rw}`,
            `WD ${s.wd}`,
            s.notiz,
          ]
            .filter(Boolean)
            .join(` · `),
        }),
      jsx(`div`, {
        class: `row`,
        style: `margin-top:16px`,
        children: [
          jsx(`span`, {
            class: `grow`,
            children: `Gelernt`,
          }),
          jsx(SchalterFeld, {
            checked: i,
            onChange: (n) =>
              !r.ers.fertig && (e === `tal` || e === `zau`)
                ? ((x) => x && zeigeMeldung(x, !1))(
                    n
                      ? schnellSchritt(e, t, !0)
                      : a && a[o] > 0
                        ? `Erst mit − auf 0 senken, dann deaktivieren.`
                        : schnellSchritt(e, t, !1),
                  )
                : heldAendern(
                (r) => {
                  let i = e === `tal` ? r.talente : r.zauber;
                  n
                    ? (i[t] = {
                        [o]: 0,
                      })
                    : delete i[t];
                },
                {
                  art: e === `tal` ? `Talent` : `Zauber`,
                  text: `${t} ${n ? `aktiviert` : `entfernt`}`,
                },
              ),
          }),
        ],
      }),
      e === `tal` && !i && r.ers.fertig && ![`Gabe`, `Sprachen`, `Schriften`].includes(s.gruppe) && jsx(AbleitenTeil, { name: t }),
      i &&
        jsx(Fragment, {
          children: [
            jsx(`div`, {
              class: `row`,
              style: `margin-top:12px`,
              children: [
                jsx(`span`, {
                  class: `grow`,
                  children: [
                    e === `tal` ? `Talentwert (TaW)` : `Zauberfertigkeit (ZfW)`,
                    jsx(`div`, { class: `small muted`, children: r.ers.fertig ? `Korrektur ohne AP – Steigern bucht AP` : `+ / − bucht die Talent-AP` }),
                  ],
                }),
                !r.ers.fertig
                  ? jsx(SchnellSteiger, { art: e, name: t })
                  : jsx(Zaehler, {
                  value: a[o],
                  min: -20,
                  max: 40,
                  onChange: (n) =>
                    heldAendern((r) => {
                      (e === `tal` ? r.talente[t] : r.zauber[t])[o] = n;
                    }),
                }),
              ],
            }),
            jsx(SpezBereich, { art: e, name: t }),
            e === `zau` &&
              jsx(Fragment, {
                children: [
                  jsx(`label`, {
                    class: `fl`,
                    children: `Repräsentation (für spontane Modifikationen)`,
                  }),
                  jsx(`div`, {
                    class: `chips`,
                    children: xa.map((e) =>
                      jsx(
                        `button`,
                        {
                          class: `chip` + (a.rep === e ? ` on` : ``),
                          title: Sa[e],
                          onClick: () =>
                            heldAendern((n) => {
                              n.zauber[t].rep =
                                n.zauber[t].rep === e ? void 0 : e;
                            }),
                          children: e,
                        },
                        e,
                      ),
                    ),
                  }),
                  jsx(`div`, {
                    class: `small muted`,
                    style: `margin-top:4px`,
                    children: [`Verbreitung: `, s.verbreitung || `–`],
                  }),
                  // 1.102: Hauszauber eine Spalte billiger steigern, −2 auf Modifikationen in der Zauberwerkstatt
                  jsx(`label`, {
                    class: `row`,
                    style: `margin-top:10px;gap:10px;align-items:center;cursor:pointer`,
                    children: [
                      jsx(`input`, {
                        type: `checkbox`,
                        checked: !!(a.hauszauber || r.magie?.hauszauber?.includes(t)),
                        onChange: (ev) =>
                          heldAendern((n) => {
                            let on = ev.currentTarget.checked;
                            n.zauber[t].hauszauber = on;
                            on || (n.magie.hauszauber = (n.magie.hauszauber ?? []).filter((x) => x !== t));
                          }),
                      }),
                      jsx(`span`, { class: `grow`, children: [`Hauszauber`, r.magie?.hauszauber?.includes(t) ? ` (aus der Profession)` : ``] }),
                      jsx(InfoI, { text: `Hauszauber der Akademie oder Lehrmeisterin: eine Spalte billiger steigern; Modifikationen in der Zauberwerkstatt −2 (WdZ).` }),
                    ],
                  }),
                ],
              }),
          ],
        }),
      jsx(`div`, {
        class: `row`,
        style: `margin-top:16px`,
        children: [
          i && r.ers.fertig &&
            jsx(`button`, {
              class: `btn ton grow`,
              onClick: () => {
                (sheetSchliessen(), setTimeout(() => probeOeffnen(e, t), 50));
              },
              children: `Probe`,
            }),
          jsx(`button`, {
            class: `btn ton grow`,
            onClick: () => {
              (sheetSchliessen(), setTimeout(() => mc(e, t), 50));
            },
            children: i ? `Steigern` : `Aktivieren (AP)`,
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

function Sl() {
  let e = aktHeld.value,
    t = heldWerte.value,
    [zu, setZu] = useState(() => {
      try {
        return JSON.parse(localStorage.getItem(`dsa41.talzu`) || `{}`);
      } catch {
        return {};
      }
    }),
    [n, r] = useState(`gel`),
    [i, a] = useState(``),
    [o, s] = useState(null),
    c = Ve(() => {
      let t = i.trim().toLowerCase(),
        r = new Map();
      for (let i of TALENTE) {
        if (
          (n === `gel` && (!(i.name in e.talente) || (e.ers.fertig && !(e.talente[i.name].taw > 0) && !e.talente[i.name].spez))) ||
          (t && !i.name.toLowerCase().includes(t))
        )
          continue;
        let a = i.gruppe || `Sonstige`;
        (r.has(a) || r.set(a, []), r.get(a).push(i));
      }
      return [...r.entries()];
    }, [e.talente, n, i]);
  useEffect(() => {
    try {
      localStorage.setItem(`dsa41.talzu`, JSON.stringify(zu));
    } catch {}
  }, [zu]);
  return jsx(Fragment, {
    children: [
      jsx(`div`, {
        class: `row seg-zeile`,
        children: [
          jsx(`div`, {
            class: `grow`,
            children: jsx(G, {
              value: n,
              options: [
                [`gel`, `Gelernt`],
                [`alle`, `Alle`],
              ],
              onChange: r,
            }),
          }),
          jsx(BearbeitenKnopf, {}),
        ],
      }),
      bearbeitenModus.value && jsx(`div`, { class: `small muted`, role: `status`, style: `margin:8px 4px 0`, children: `Der Stift ändert und steigert Werte. Antippen würfelt weiterhin.` }),
      jsx(Suchfeld, {
        value: i,
        onInput: a,
        placeholder: `Talent suchen …`,
      }),
      e.ers.fertig && (!i.trim() || /fall/i.test(i)) && jsx(`button`, { class: `btn ton`, style: `margin:0 8px 8px 0`, onClick: () => (fallenOffen.value = `such`), children: `Fallen suchen` }),
      e.ers.fertig && (!i.trim() || /jag|samm|wach|kräut/i.test(i)) && jsx(`button`, { class: `btn ton`, style: `margin:0 8px 8px 0`, onClick: () => (metaOffen.value = !0), children: `Jagen, Sammeln, Wache` }),
      jsx(MetaFenster, {}),
      c.length === 0 &&
        jsx(`div`, {
          class: `leer`,
          children: [
            // 1.81: leerer Zustand mit nächster Aktion statt doppeltem Hinweis
            i.trim() ? `Kein Talent passt zu „${i.trim()}“.` : n === `gel` ? `Noch keine gesteigerten Talente.` : `Keine Talente gefunden.`,
            n === `gel` &&
              jsx(`div`, {
                children: jsx(`button`, {
                  class: `btn txt`,
                  onClick: () => r(`alle`),
                  children: `Alle Talente anzeigen`,
                }),
              }),
          ],
        }),
      n === `gel` && c.length > 0 && e.ers.fertig && !i.trim() && (() => {
        let z = TALENTE.filter((t) => t.name in e.talente && !(e.talente[t.name].taw > 0) && !e.talente[t.name].spez).length;
        return z > 0 && jsx(`button`, { class: `tal-null-hinweis`, onClick: () => r(`alle`), children: `${z} Talente mit Wert 0 (z. B. Basistalente) stehen unter „Alle“` });
      })(),
      c.map(([n, r]) =>
        jsx(
          `section`,
          {
            class: `tal-gruppe`,
            children: [
              jsx(`button`, {
                class: `tal-kopf`,
                "aria-expanded": !zu[n],
                onClick: () => setZu((e) => ({ ...e, [n]: !e[n] })),
                children: [
                  jsx(`span`, { class: `grow`, children: n }),
                  jsx(`span`, { class: `small muted`, children: r.length }),
                  jsx(`span`, {
                    class: `tal-pfeil`,
                    children: mz(zu[n] ? `›` : `⌄`),
                  }),
                ],
              }),
              (!zu[n] || i.trim()) &&
                jsx(`div`, {
                  class: `tal-liste`,
                  children: r.map((n) => {
                    let r = e.talente[n.name],
                      i = effektiveBE(n.be, t.beEff),
                      _f = No(e, `tal`, n.name);
                    return jsx(
                      `div`,
                      {
                        class: `tal-zeile` + (r ? `` : ` off`) + (r && !(r.taw > 0) ? ` tal-null` : ``) + (_f.unf ? ` farbe-schlecht` : _f.beg || r?.pk > 0 ? ` farbe-gut` : ``),
                        title: _f.unf ? `Unfähigkeit` : _f.beg ? `Begabung` : r?.pk > 0 ? `aus Rasse, Kultur oder Profession` : void 0,
                        children: [
                          jsx(`button`, {
                            class: `tal-wurf`,
                            onClick: () =>
                              r && e.ers.fertig ? probeOeffnen(`tal`, n.name) : s(n.name),
                            "aria-label": r
                              ? `${n.name} würfeln`
                              : e.ers.fertig ? `${n.name}: ableiten oder lernen` : `${n.name} lernen`,
                            children: [
                              jsx(`span`, {
                                class: `tal-name`,
                                children: [
                                  n.name,
                                  r?.spez &&
                                    jsx(`small`, { children: [` · `, r.spez] }),
                                ],
                              }),
                              jsx(`span`, {
                                class: `tal-probe`,
                                children: [
                                  n.probe.join(`/`),
                                  i ? ` · eBE ${i}` : ``,
                                ],
                              }),
                              e.ers.fertig &&
                                jsx(`span`, {
                                  class: `tal-wert`,
                                  children: r ? r.taw : `–`,
                                }),
                            ],
                          }),
                          !e.ers.fertig && jsx(SchnellSteiger, { art: `tal`, name: n.name }),
                          bearbeitenModus.value &&
                            jsx(`button`, {
                              class: `icon-btn tal-stift`,
                              "aria-label": `${n.name} bearbeiten`,
                              onClick: () => s(n.name),
                              children: Icon.stift,
                            }),
                        ],
                      },
                      n.name,
                    );
                  }),
                }),
            ],
          },
          n,
        ),
      ),
      o &&
        jsx(xl, {
          art: `tal`,
          name: o,
          onClose: () => s(null),
        }),
    ],
  });
}

function Cl() {
  let e = aktHeld.value,
    t = heldWerte.value,
    n = ausgeblendeteBereiche(e, t),
    [r, i] = useState(t.magiebegabt || !t.geweiht ? `zau` : `lit`),
    a = [
      [`zau`, `Zauber`],
      [`rit`, `Rituale`],
      [`art`, `Artefakte`],
      ...(kannZeichen(e) ? [[`zei`, `Zeichen`]] : []),
      [`lit`, `Liturgien`],
    ].filter(([e]) =>
      e === `lit` ? !n.includes(`liturgien`) : !n.includes(`zauber`),
    ),
    o = a.some(([e]) => e === r) ? r : a[0][0],
    [s, c] = useState(`gel`),
    [l, u] = useState(``),
    [d, f] = useState(null),
    [p, m] = useState(!1),
    h = l.trim().toLowerCase(),
    g = Xt.filter(
      (t) =>
        (s === `alle` || t.name in e.zauber) &&
        (!h ||
          t.name.toLowerCase().includes(h) ||
          t.merkmale.toLowerCase().includes(h)),
    ),
    [_, v] = useState(!0),
    y = qi(e),
    b = Zt.filter(
      (t) =>
        (s === `alle`
          ? !_ || !y || t.name in e.liturgien || ia(e, t.name)
          : t.name in e.liturgien) &&
        (!h ||
          t.name.toLowerCase().includes(h) ||
          (t.wirkung ?? ``).toLowerCase().includes(h)),
    ),
    x = Object.keys(e.liturgien).filter(
      (e) => !liturgieDaten.has(e) && (!h || e.toLowerCase().includes(h)),
    ),
    S = e.liturgiekenntnis;
  return jsx(Fragment, {
    children: [
      a.length > 1 &&
        jsx(`div`, { class: `seg-rollen`, children: jsx(G, {
          value: o,
          options: a,
          onChange: i,
        }) }),
      !e.ers.fertig && jsx(`div`, {
        class: `small muted`,
        style: `margin:6px 4px 0`,
        children: [
          t.aspMax ? `AsP ${t.asp} / ${t.aspMax}` : ``,
          t.kapMax ? `KaP ${t.kap} / ${t.kapMax}` : ``,
        ]
          .filter(Boolean)
          .join(` · `),
      }),
      (o === `zau` || o === `lit`) &&
        jsx(Fragment, {
          children: [
            jsx(`div`, {
              style: `height:8px`,
            }),
            jsx(`div`, {
              class: `row seg-zeile`,
              children: [
                jsx(`div`, {
                  class: `grow`,
                  children: jsx(G, {
                    value: s,
                    options: [
                      [`gel`, `Gelernt`],
                      [`alle`, `Alle`],
                    ],
                    onChange: c,
                  }),
                }),
                jsx(BearbeitenKnopf, {}),
              ],
            }),
            bearbeitenModus.value && jsx(`div`, { class: `small muted`, role: `status`, style: `margin:8px 4px 0`, children: `Der Stift ändert und steigert Werte. Antippen würfelt weiterhin.` }),
            jsx(Suchfeld, {
              value: l,
              onInput: u,
              placeholder:
                o === `zau`
                  ? `Zauber oder Merkmal suchen …`
                  : `Liturgie suchen …`,
            }),
          ],
        }),
      o === `zei`
        ? jsx(ZeichenSeite, {})
        : o === `rit`
        ? jsx(_l, {})
        : o === `art`
          ? jsx(bl, {})
          : o === `zau`
            ? jsx(Fragment, {
                children: [
                  !t.magiebegabt &&
                    jsx(`div`, {
                      class: `hinweis`,
                      children: `Der Held ist nicht magiebegabt (Profession, Vorteil oder Schalter auf der Seite „Held“).`,
                    }),
                  g.length === 0 &&
                    jsx(`div`, {
                      class: `leer`,
                      children: [
                        `Keine Zauber.`,
                        s === `gel` &&
                          jsx(`div`, {
                            children: jsx(`button`, {
                              class: `btn txt`,
                              onClick: () => c(`alle`),
                              children: `Alle anzeigen`,
                            }),
                          }),
                      ],
                    }),
                  jsx(`div`, {
                    class: `list`,
                    children: g.slice(0, 400).map((t) => {
                      let n = e.zauber[t.name];
                      return jsx(
                        `div`,
                        {
                          class: `item` + (n ? `` : ` off`),
                          style: `padding:0`,
                          children: [
                            jsx(`button`, {
                              class: `item grow`,
                              style: `border:0`,
                              onClick: () =>
                                n && e.ers.fertig ? probeOeffnen(`zau`, t.name) : f(t.name),
                              children: [
                                jsx(`div`, {
                                  class: `grow`,
                                  children: [
                                    jsx(`div`, {
                                      class: `t`,
                                      children: t.name,
                                    }),
                                    jsx(`div`, {
                                      class: `s`,
                                      children: [
                                        t.probe.join(`/`),
                                        ` · `,
                                        t.kosten,
                                        ` AsP · `,
                                        t.merkmale,
                                      ],
                                    }),
                                    t.wirkung &&
                                      jsx(`div`, {
                                        class: `s`,
                                        children: t.wirkung,
                                      }),
                                  ],
                                }),
                                jsx(`span`, {
                                  class: `wert`,
                                  children: n ? n.zfw : `–`,
                                }),
                              ],
                            }),
                            jsx(WikiLink, { name: t.name }),
                            bearbeitenModus.value &&
                              jsx(`button`, {
                                class: `icon-btn`,
                                style: `background:none;margin-right:6px`,
                                "aria-label": `bearbeiten`,
                                onClick: () => f(t.name),
                                children: Icon.stift,
                              }),
                          ],
                        },
                        t.name,
                      );
                    }),
                  }),
                ],
              })
            : jsx(Fragment, {
                children: [
                  jsx(`div`, {
                    class: `list`,
                    style: `margin-bottom:12px`,
                    children: jsx(`div`, {
                      class: `item`,
                      style: `padding:0`,
                      children: [
                        jsx(`button`, {
                          class: `item grow`,
                          style: `border:0`,
                          onClick: () =>
                            S.taw === null || !e.ers.fertig ? m(!0) : probeOeffnen(`lit`, null),
                          children: [
                            jsx(`div`, {
                              class: `grow`,
                              children: [
                                jsx(`div`, {
                                  class: `t`,
                                  children: [
                                    `Liturgiekenntnis`,
                                    S.gottheit ? ` (${S.gottheit})` : ``,
                                  ],
                                }),
                                jsx(`div`, {
                                  class: `s`,
                                  children: S.probe.join(` / `),
                                }),
                              ],
                            }),
                            jsx(`span`, {
                              class: `wert`,
                              children: S.taw ?? `–`,
                            }),
                          ],
                        }),
                        bearbeitenModus.value &&
                          jsx(`button`, {
                            class: `icon-btn`,
                            style: `background:none;margin-right:6px`,
                            "aria-label": `bearbeiten`,
                            onClick: () => m(!0),
                            children: Icon.stift,
                          }),
                      ],
                    }),
                  }),
                  t.geweiht &&
                    jsx(`div`, {
                      class: `card`,
                      style: `margin-bottom:12px`,
                      children: [
                        y
                          ? jsx(Fragment, {
                              children: [
                                jsx(`div`, {
                                  style: `font-weight:600`,
                                  children: [
                                    y.name,
                                    ` · `,
                                    y.alveranisch ? `alveranisch` : `Halbgott`,
                                    ` · Weihe `,
                                    y.kap,
                                    ` KaP`,
                                  ],
                                }),
                                jsx(`div`, {
                                  class: `small`,
                                  style: `margin-top:4px`,
                                  children: [
                                    jsx(`b`, {
                                      children: `Mirakel+:`,
                                    }),
                                    ` `,
                                    y.mirakel_plus,
                                  ],
                                }),
                                jsx(`div`, {
                                  class: `small`,
                                  children: [
                                    jsx(`b`, {
                                      children: `Mirakel−:`,
                                    }),
                                    ` `,
                                    y.mirakel_minus,
                                  ],
                                }),
                                regelAn(e, `PrimSeg`) &&
                                  jsx(`div`, {
                                    class: `small muted`,
                                    children: [
                                      `Primäre Segnung: `,
                                      y.primaer,
                                      ` · WdG S. `,
                                      y.seite_mirakel,
                                    ],
                                  }),
                              ],
                            })
                          : jsx(`div`, {
                              class: `small muted`,
                              children: mz(`Gottheit über ✎ bei der Liturgiekenntnis wählen: zeigt Mirakel+/−${regelAn(e, `PrimSeg`) ? `, primäre Segnung` : ``} und filtert die Liturgien der Kirche.`),
                            }),
                        regelAn(e, `Entrueck`) &&
                          jsx(`div`, {
                            class: `small muted`,
                            style: `margin-top:6px`,
                            children: [
                              `Entrückung `,
                              e.karma.entrueckung,
                              Yi(e) ? ` (±${Yi(e)})` : ``,
                              ` · KaP aus Questen `,
                              e.karma.queste,
                              ` · permanent eingesetzt `,
                              e.karma.permVerl,
                            ],
                          }),
                        jsx(`div`, {
                          class: `chips`,
                          style: `margin-top:8px`,
                          children: [
                            jsx(`button`, {
                              class: `chip`,
                              onClick: () => ho(`mirakel`), disabled: !e.ers.fertig, title: e.ers.fertig ? void 0 : `Erst nach der Erschaffung`,
                              children: `Mirakel erbitten`,
                            }),
                            jsx(`button`, {
                              class: `chip`,
                              onClick: () => ho(`queste`),
                              children: `Karmalqueste`,
                            }),
                            regelAn(e, `Entrueck`) && jsx(`button`, {
                              class: `chip`,
                              onClick: () => ho(`entr`),
                              children: `Entrückung`,
                            }),
                          ],
                        }),
                      ],
                    }),
                  s === `alle` &&
                    y &&
                    jsx(`div`, {
                      class: `row small`,
                      style: `margin:0 4px 8px`,
                      children: [
                        jsx(`span`, {
                          class: `grow muted`,
                          children: [`Nur Liturgien der Kirche `, y.name],
                        }),
                        jsx(SchalterFeld, {
                          checked: _,
                          onChange: v,
                        }),
                      ],
                    }),
                  b.length === 0 &&
                    x.length === 0 &&
                    jsx(`div`, {
                      class: `leer`,
                      children: [
                        `Keine Liturgien.`,
                        s === `gel` &&
                          jsx(`div`, {
                            children: jsx(`button`, {
                              class: `btn txt`,
                              onClick: () => c(`alle`),
                              children: `Alle anzeigen`,
                            }),
                          }),
                      ],
                    }),
                  jsx(`div`, {
                    class: `list`,
                    children: [
                      b.map((n) => {
                        let r = n.name in e.liturgien;
                        return jsx(
                          `div`,
                          {
                            class: `item` + (r ? `` : ` off`),
                            children: [
                              jsx(`button`, {
                                class: `grow`,
                                style: `background:none;border:0;text-align:left;padding:0`,
                                onClick: () =>
                                  r
                                    ? e.ers.fertig && probeOeffnen(`lit`, n.name)
                                    : t.geweiht
                                      ? ho(`lernen`, n.name)
                                      : null,
                                children: [
                                  jsx(`div`, {
                                    class: `t`,
                                    children: [
                                      n.name,
                                      ea(e, n.name) ? mz(` ★`) : ``,
                                    ],
                                  }),
                                  jsx(`div`, {
                                    class: `s`,
                                    children: [
                                      n.grad !== `` &&
                                        `Grad ${Bi[Number(n.grad)]}`,
                                      n.kap !== `` && `${n.kap} KaP`,
                                      n.ziel,
                                      n.rw,
                                      n.dauer,
                                      n.wd,
                                      n.seite && `S. ${n.seite}`,
                                    ]
                                      .filter(Boolean)
                                      .join(` · `),
                                  }),
                                  jsx(`div`, {
                                    class: `s`,
                                    children: n.wirkung,
                                  }),
                                  s === `alle` &&
                                    jsx(`div`, {
                                      class: `s muted`,
                                      children: [
                                        n.bekannt,
                                        y && !ia(e, n.name)
                                          ? ` – fremde Kirche (Erlernen: Grad +1)`
                                          : ``,
                                      ],
                                    }),
                                ],
                              }),
                              jsx(WikiLink, { name: n.name }),
                              jsx(SchalterFeld, {
                                checked: r,
                                onChange: (e) =>
                                  heldAendern(
                                    (t) => {
                                      e
                                        ? (t.liturgien[n.name] = !0)
                                        : delete t.liturgien[n.name];
                                    },
                                    {
                                      art: `Liturgie`,
                                      text: `${n.name} ${e ? `gelernt` : `entfernt`}`,
                                    },
                                  ),
                              }),
                            ],
                          },
                          n.name,
                        );
                      }),
                      x.map((e) =>
                        jsx(
                          `div`,
                          {
                            class: `item`,
                            children: [
                              jsx(`button`, {
                                class: `grow`,
                                style: `background:none;border:0;text-align:left;padding:0`,
                                onClick: () => aktHeld.value.ers.fertig && probeOeffnen(`lit`, null),
                                children: [
                                  jsx(`div`, {
                                    class: `t`,
                                    children: e,
                                  }),
                                  jsx(`div`, {
                                    class: `s`,
                                    children: `nicht in Wege der Götter gefunden (alter Name) – Probe über die Liturgiekenntnis`,
                                  }),
                                ],
                              }),
                              jsx(SchalterFeld, {
                                checked: !0,
                                onChange: () =>
                                  heldAendern(
                                    (t) => {
                                      delete t.liturgien[e];
                                    },
                                    {
                                      art: `Liturgie`,
                                      text: `${e} entfernt`,
                                    },
                                  ),
                              }),
                            ],
                          },
                          e,
                        ),
                      ),
                    ],
                  }),
                  t.geweiht &&
                    jsx(`div`, {
                      class: `small muted`,
                      style: `margin:8px 4px`,
                      children: mz(`Nicht gelernte Liturgie antippen = erlernen (Mirakelprobe, AP). Der Schalter hakt ohne Probe an.${regelAn(t, `PrimSeg`) ? ` ★ = primäre Segnung.` : ``}`),
                    }),
                ],
              }),
      d &&
        jsx(xl, {
          art: `zau`,
          name: d,
          onClose: () => f(null),
        }),
      jsx(Sheet, {
        open: p,
        onClose: () => m(!1),
        children: [
          jsx(`h3`, {
            children: `Liturgiekenntnis`,
          }),
          jsx(`div`, {
            class: `row`,
            style: `margin-top:12px`,
            children: [
              jsx(`span`, {
                class: `grow`,
                children: `Aktiviert`,
              }),
              jsx(SchalterFeld, {
                checked: S.taw !== null,
                onChange: (e) =>
                  heldAendern((t) => {
                    t.liturgiekenntnis.taw = e ? 0 : null;
                  }),
              }),
            ],
          }),
          S.taw !== null &&
            jsx(Fragment, {
              children: [
                jsx(Lr, {
                  label: `Gottheit / Kirche`,
                  value: S.gottheit,
                  leerText: `– keine –`,
                  optionen: on.map((e) => ({
                    name: e.name,
                    info: `${e.alveranisch ? `alveranisch` : `Halbgott`}, Weihe ${e.kap} KaP${regelAn(aktHeld.value, `PrimSeg`) ? `, primäre Segnung ${e.primaer}` : ``}`,
                  })),
                  onChange: (e) =>
                    heldAendern((t) => {
                      t.liturgiekenntnis.gottheit = e;
                    }),
                }),
                S.gottheit &&
                  !on.some((e) => e.name === S.gottheit) &&
                  jsx(`div`, {
                    class: `small muted`,
                    children: [
                      `„`,
                      S.gottheit,
                      `“ steht nicht in der Kirchenliste (Zwölfgötter und Halbgötter).`,
                    ],
                  }),
                jsx(`div`, {
                  class: `row`,
                  style: `margin-top:12px`,
                  children: [
                    jsx(`span`, {
                      class: `grow`,
                      children: `Liturgiekenntnis (TaW)`,
                    }),
                    jsx(Zaehler, {
                      value: S.taw,
                      min: 0,
                      max: 30,
                      onChange: (e) =>
                        heldAendern((t) => {
                          t.liturgiekenntnis.taw = e;
                        }),
                    }),
                  ],
                }),
              ],
            }),
          jsx(`div`, {
            class: `row`,
            style: `margin-top:16px`,
            children: [
              S.taw !== null &&
                jsx(`button`, {
                  class: `btn ton grow`,
                  onClick: () => {
                    (sheetSchliessen(), setTimeout(() => mc(`lk`, `lk`), 50));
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
    ],
  });
}

function Tl({
  open: e,
  onClose: t,
  titel: n,
  eintraege: r,
  onWahl: i,
  ohneVorlage: a,
  gelernt: o = [],
}) {
  let [s, c] = useState(``),
    [l, u] = useState(``),
    d = Ve(
      () =>
        [...new Set(r.flatMap((e) => e.gruppen))].sort((e, t) => {
          let n = o.includes(e);
          return n === o.includes(t) ? e.localeCompare(t, `de`) : n ? -1 : 1;
        }),
      [r, o.join(`|`)],
    ),
    f = wl(s),
    p = r.filter(
      (e) =>
        (!l || e.gruppen.includes(l)) &&
        (!f ||
          wl(e.name).includes(f) ||
          e.gruppen.some((e) => wl(e).includes(f))),
    ),
    m = (e) => {
      (i(e), sheetSchliessen());
    };
  return jsx(Sheet, {
    open: e,
    onClose: () => {
      (c(``), u(``), t());
    },
    voll: !0,
    children: [
      jsx(`h3`, {
        children: [n, jsx(InfoI, { text: `Werte aus dem Aventurischen Arsenal – nach dem Übernehmen kannst du alles anpassen.` })],
      }),
      jsx(Suchfeld, {
        value: s,
        onInput: c,
        placeholder: `Name oder Talent suchen …`,
      }),
      d.length > 1 &&
        jsx(`div`, {
          class: `tabs-mini ars-filter`,
          children: [
            jsx(`button`, {
              class: `chip` + (l ? `` : ` on`),
              onClick: () => u(``),
              children: `Alle`,
            }),
            d.map((e) =>
              jsx(
                `button`,
                {
                  class: `chip` + (l === e ? ` on` : ``),
                  onClick: () => u(e === l ? `` : e),
                  children: [e, o.includes(e) ? mz(` ✓`) : ``],
                },
                e,
              ),
            ),
          ],
        }),
      jsx(`div`, {
        class: `list sheet-liste`,
        children: [
          a &&
            jsx(`button`, {
              class: `item`,
              onClick: () => m(null),
              children: jsx(`div`, {
                class: `grow`,
                children: [
                  jsx(`div`, {
                    class: `t`,
                    style: `color:var(--text);font-weight:600`,
                    children: a,
                  }),
                  jsx(`div`, {
                    class: `s`,
                    children: `alle Werte selbst eintragen`,
                  }),
                ],
              }),
            }),
          p.map((e) =>
            jsx(
              `button`,
              {
                class: `item`,
                onClick: () => m(e.name),
                children: jsx(`div`, {
                  class: `grow`,
                  children: [
                    jsx(`div`, {
                      class: `t`,
                      children: e.name,
                    }),
                    jsx(`div`, {
                      class: `s ars-info`,
                      children: e.info,
                    }),
                    jsx(`div`, {
                      class: `s`,
                      children: [
                        e.gruppen.join(`, `),
                        e.gruppen.length ? ` · ` : ``,
                        e.quelle,
                      ],
                    }),
                  ],
                }),
              },
              e.name,
            ),
          ),
          !p.length &&
            jsx(`div`, {
              class: `item muted`,
              children: [`Nichts gefunden`, s ? ` für „${s}“` : ``],
            }),
        ],
      }),
    ],
  });
}

function jl(e) {
  return [
    `${e.tp} TP`,
    e.tpkk && e.tpkk !== `–` ? `TP/KK ${e.tpkk}` : ``,
    `INI ${e.ini >= 0 ? `+` : ``}${e.ini}`,
    `WM ${e.wm}`,
    e.bf !== null && e.bf !== `` ? `BF ${e.bf}` : ``,
    `DK ${e.dk || `–`}`,
  ]
    .filter(Boolean)
    .join(` · `);
}

function Ml(e) {
  return [
    `${e.tp} TP`,
    `RW ${e.reichweiten}`,
    e.laden && e.laden !== `–` ? `Laden ${e.laden}` : ``,
  ]
    .filter(Boolean)
    .join(` · `);
}

function Nl(e) {
  return `RS ${e.rs.join(`/`)} · gRS ${e.grs} · gBE ${e.gbe} · ${e.gewicht} Stein`;
}

function Pl(e, t, n) {
  ((e.name = t.name),
    (e.talent = t.talente.find(n) ?? t.talente[0] ?? e.talent),
    (e.tp = Al(t.tp)),
    (e.tpkk =
      t.tpkk && /\d+\/\d+/.test(t.tpkk) ? t.tpkk.match(/\d+\/\d+/)[0] : ``),
    (e.ini = t.ini),
    (e.wmAt = t.wmAt),
    (e.wmPa = t.wmPa),
    (e.bf = typeof t.bf == `number` ? t.bf : null),
    (e.dk = t.dk),
    (e.gewicht = kl(t.gewicht)),
    (e.notiz = [
      t.quelleText ?? `Arsenal S. ${t.seite}`,
      t.talente.length > 1 ? `Talente: ${t.talente.join(` oder `)}` : ``,
      t.bem ? Ol(t.bem) : ``,
      t.hinweis ?? ``,
      t.preis && t.preis !== `–` ? `Preis ${t.preis} S` : ``,
      `Länge ${t.laenge ?? `–`} Fingerbreit`,
    ]
      .filter(Boolean)
      .join(` · `)));
}

function Fl(e, t, n) {
  ((e.name = t.name),
    (e.talent = t.talente.find(n) ?? t.talente[0] ?? e.talent),
    (e.tp = Al(t.tp)),
    (e.reichweiten = `${t.reichweiten} (TP ${t.tpPlus})`),
    (e.ladezeit = t.laden === `–` ? `` : t.laden),
    (e.gewicht = kl(String(t.gewicht).split(`+`)[0])));
  let r = /\*/.test(t.tp) ? `TP* = Geschoss senkt die Wundschwelle` : ``;
  e.notiz = [
    t.quelleText ?? `Arsenal S. ${t.seite}`,
    t.talente.length > 1 ? `Talente: ${t.talente.join(` oder `)}` : ``,
    `Gewicht ${t.gewicht || `–`}`,
    t.preis && t.preis !== `–` ? `Preis ${t.preis}` : ``,
    r,
  ]
    .filter(Boolean)
    .join(` · `);
}

function Rl(e, t) {
  ((e.name = t.name),
    (e.rs = t.rs.map(Ll)),
    (e.be = Il(t.gbe)),
    (e.gewicht = kl(t.gewicht) * 40),
    (e.notiz = [
      t.quelleText ?? `Arsenal S. ${t.seite}`,
      `Grundsystem gRS ${t.grs} / gBE ${t.gbe}`,
      t.sterne === 1
        ? `* BE bereits um 1 gesenkt`
        : t.sterne === 2
          ? `** Komplettrüstung`
          : ``,
      t.gbe === `s.u.` ? `zählt nur in Kombination (siehe Arsenal)` : ``,
      t.preis === `var.` ? `` : `Preis ${t.preis} S`,
    ]
      .filter(Boolean)
      .join(` · `)));
}

export {
  SchnellSteiger,
  spezListe,
  spezKosten,
  SpezBereich,
  xl,
  Sl,
  Cl,
  Tl,
  jl,
  Ml,
  Nl,
  Pl,
  Fl,
  Rl,
};
