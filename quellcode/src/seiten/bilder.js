// Herdfeuer – Oberfläche: bilder (seit 1.93.4 aus app.js ausgelagert)
import {
  FARB_NAMEN,
  Fragment,
  MARK_FARBEN,
  bildGesehen,
  bildZu,
  jsx,
  markStift,
  markStiftSetzen,
  partyDaten,
  partyServer,
  partySitzung,
  useRef,
  useState,
  zeigeMeldung,
} from '../app.js';
import {
  Sheet,
} from './bausteine.js';
import {
  bildBeenden,
  bildTeilen,
  bildVerkleinern,
  sichtbareBilder,
} from './start.js';

function BilderMeister({ ids, wahl, mitglieder, offen, setOffen, ohneKnopf = !1, empf: _empf }) {
  let [daten, setDaten] = useState(``),
    [titel, setTitel] = useState(``),
    [fehler, setFehler] = useState(``),
    [laeuft, setLaeuft] = useState(!1),
    [ansehen, setAnsehen] = useState(null),
    aktiv = sichtbareBilder(partyDaten.value, partySitzung.value),
    alle = wahl.length === ids.length,
    namen = (an) => (an ? an.map((e) => mitglieder[e]?.held || `?`).join(`, `) : `alle Spieler`);
  return jsx(Fragment, {
    children: [
      ansehen && jsx(BildMeisterAnsicht, { id: ansehen, onClose: () => setAnsehen(null) }),
      !ohneKnopf && jsx(`button`, {
        class: `btn ton block`,
        style: `margin-top:6px`,
        onClick: () => (setFehler(``), setOffen(!0)),
        children: alle || !ids.length ? `Bild teilen (alle)` : `Bild teilen (${wahl.length} ausgewählt)`,
      }),
      aktiv.length > 0 &&
        jsx(Fragment, {
          children: [
            jsx(`h2`, { class: `sec`, style: `margin:18px 4px 6px`, children: `Geteilte Bilder (${aktiv.length})` }),
            jsx(`div`, {
              class: `list`,
              children: aktiv.map(([id, b]) =>
                jsx(
                  `div`,
                  {
                    class: `item bild-item`,
                    children: [
                      jsx(`img`, { src: b.daten, alt: b.titel || `Bild`, class: `bild-mini` }),
                      jsx(`div`, {
                        class: `grow`,
                        style: `min-width:0`,
                        children: [
                          jsx(`div`, { children: b.titel || `Bild` }),
                          jsx(`div`, { class: `small muted`, children: `sichtbar für ${namen(b.an)}` }),
                        ],
                      }),
                      jsx(`button`, {
                        class: `btn ton`,
                        onClick: () => setAnsehen(id),
                        children: Object.keys(markenVon(partyDaten.value, id)).length ? `Ansehen ✏️` : `Ansehen`,
                      }),
                      jsx(`button`, {
                        class: `btn ton`,
                        onClick: () => bildBeenden(id).catch((e) => zeigeMeldung(e.message, !1)),
                        children: `Beenden`,
                      }),
                    ],
                  },
                  id,
                ),
              ),
            }),
          ],
        }),
      jsx(Sheet, {
        open: offen,
        onClose: () => setOffen(!1),
        children:
          offen &&
          jsx(Fragment, {
            children: [
              jsx(`h3`, { children: `Bild teilen` }),
              jsx(`div`, {
                class: `small muted`,
                children: `Das Bild erscheint bei den Spielern als Bubble und bleibt sichtbar, bis du das Teilen beendest. Empfänger: ${alle || !ids.length ? `alle Spieler (auch später beitretende)` : namen(wahl)} `,
              }),
              _empf,
              jsx(`label`, {
                class: `btn ton block`,
                style: `margin-top:12px;text-align:center;display:block;position:relative`,
                children: [
                  daten ? `Anderes Bild wählen` : `Bild wählen …`,
                  jsx(`input`, {
                    type: `file`,
                    accept: `image/*`,
                    style: `display:none`,
                    onChange: async (e) => {
                      let f = e.target.files?.[0];
                      if (!f) return;
                      setFehler(``);
                      try {
                        setDaten(await bildVerkleinern(f));
                      } catch (e) {
                        setFehler(e.message);
                      }
                    },
                  }),
                ],
              }),
              daten && jsx(`img`, { src: daten, alt: ``, class: `bild-vorschau` }),
              jsx(`label`, { class: `fl`, children: `Titel (optional)` }),
              jsx(`input`, { class: `f`, value: titel, placeholder: `z. B. Karte der Gruft`, onInput: (e) => setTitel(e.target.value) }),
              fehler && jsx(`div`, { class: `warn`, style: `margin-top:8px`, children: fehler }),
              jsx(`button`, {
                class: `btn block`,
                style: `margin-top:14px`,
                disabled: !daten || laeuft || (ids.length > 0 && !wahl.length),
                onClick: async () => {
                  setLaeuft(!0);
                  try {
                    (await bildTeilen(daten, titel, alle ? null : wahl),
                      setDaten(``),
                      setTitel(``),
                      setOffen(!1),
                      zeigeMeldung(`Bild geteilt`, !1));
                  } catch (e) {
                    setFehler(e.message);
                  }
                  setLaeuft(!1);
                },
                children: laeuft ? `Wird gesendet …` : `Teilen`,
              }),
            ],
          }),
      }),
    ],
  });
}

function BilderSpieltisch() {
  let [o, setO] = useState(!1),
    m = partyDaten.value?.mitglieder ?? {},
    ids = Object.keys(m);
  return jsx(`div`, {
    class: `card`,
    children: [
      jsx(`b`, { children: `Bilder für die Spieler` }),
      jsx(`div`, { class: `small muted`, children: `Teilt ein Bild mit allen. Nur ausgewählte Spieler: unter Party die Häkchen setzen und dort teilen.` }),
      jsx(BilderMeister, { ids, wahl: ids, mitglieder: m, offen: o, setOffen: setO }),
    ],
  });
}

function markenVon(d, id) {
  return d?.bildmarken?.[id] ?? {};
}

async function markeSpeichern(bildId, strich) {
  let s = partySitzung.value;
  if (!s?.heldId) return;
  let sid = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  try {
    await partyServer.value.setzen(s.code, `bildmarken/${bildId}/${s.heldId}/${sid}`, strich);
  } catch (t) {
    zeigeMeldung(
      /401|Berechtigung/.test(String(t?.message))
        ? `Markieren ist auf dem Server noch nicht erlaubt. Der Meister muss die Firebase-Regeln erneuern (neu seit 1.41: „bildmarken“).`
        : t.message,
      !1,
    );
  }
}

function markenPunkte(p, h) {
  return (p || ``)
    .split(` `)
    .filter(Boolean)
    .map((xy) => {
      let [x, y] = xy.split(`,`).map(Number);
      return `${(x * 1000).toFixed(1)},${(y * h).toFixed(1)}`;
    })
    .join(` `);
}

function BildMitMarken({ id, b, zoom, malen }) {
  let s = partySitzung.value,
    d = partyDaten.value,
    marken = markenVon(d, id),
    [h, setH] = useState(750),
    [live, setLive] = useState(null),
    akt = useRef(null),
    st = markStift.value,
    pos = (ev) => {
      let r = ev.currentTarget.getBoundingClientRect();
      return [Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height))];
    },
    linie = (k, strich, plain) =>
      jsx(`polyline`, {
        points: plain ? strich.p : markenPunkte(strich.p, h),
        fill: `none`,
        stroke: strich.f,
        "stroke-opacity": strich.a,
        "stroke-width": strich.d * 2,
        "stroke-linecap": `round`,
        "stroke-linejoin": `round`,
      }, k);
  return jsx(`div`, {
    class: `bild-mal`,
    style: zoom > 1 ? `width:${zoom * 100}%` : `width:min(100%, ${(56000 / h).toFixed(1)}vh);display:block;margin:0 auto`,
    children: [
      jsx(`img`, {
        src: b.daten,
        alt: b.titel || `Bild vom Meister`,
        class: `bild-gross`,
        onLoad: (e) => e.target.naturalWidth && setH(Math.round((1000 * e.target.naturalHeight) / e.target.naturalWidth)),
      }),
      jsx(`svg`, {
        class: `bild-marken` + (malen ? ` malen` : ``),
        viewBox: `0 0 1000 ${h}`,
        preserveAspectRatio: `none`,
        onPointerDown: (ev) => {
          if (!malen) return;
          (ev.preventDefault(), ev.currentTarget.setPointerCapture?.(ev.pointerId));
          let [x, y] = pos(ev);
          ((akt.current = [[x, y]]), setLive([[x, y]]));
        },
        onPointerMove: (ev) => {
          if (!malen || !akt.current) return;
          let [x, y] = pos(ev),
            l = akt.current[akt.current.length - 1];
          Math.hypot(x - l[0], y - l[1]) > 0.003 && (akt.current.push([x, y]), setLive([...akt.current]));
        },
        onPointerUp: () => {
          let pk = akt.current;
          if (((akt.current = null), setLive(null), !pk)) return;
          pk.length === 1 && pk.push([pk[0][0] + 0.001, pk[0][1]]);
          markeSpeichern(id, {
            f: st.f,
            d: st.d,
            a: st.a,
            t: Date.now(),
            p: pk.slice(0, 600).map(([x, y]) => `${x.toFixed(4)},${y.toFixed(4)}`).join(` `),
          });
        },
        children: [
          ...Object.entries(marken).flatMap(([wer, striche]) =>
            Object.entries(striche ?? {}).map(([k, strich]) => strich?.p && linie(wer + k, strich)),
          ),
          live && linie(`live`, { ...st, p: live.map(([x, y]) => `${x * 1000},${y * h}`).join(` `) }, !0),
        ],
      }),
    ],
  });
}

function MarkenLeiste({ id, malen, setMalen, meister }) {
  let s = partySitzung.value,
    d = partyDaten.value,
    marken = markenVon(d, id),
    meine = s?.heldId ? marken[s.heldId] ?? {} : {},
    st = markStift.value,
    wer = Object.entries(marken).filter(([, v]) => v && Object.keys(v).length),
    name = (k) => d?.mitglieder?.[k]?.held || `?`,
    letzte = (v) => Object.values(v).sort((a, b) => (b.t || 0) - (a.t || 0))[0]?.f,
    weg = (pfad) => partyServer.value.setzen(s.code, pfad, null).catch((e) => zeigeMeldung(e.message, !1));
  return jsx(`div`, {
    class: `marken-leiste`,
    children: [
      wer.length > 0 &&
        jsx(`div`, {
          class: `marken-wer small`,
          children: wer.map(([k, v]) => jsx(`span`, { class: `marken-name`, children: [jsx(`i`, { style: { background: letzte(v) } }), name(k), ` (${Object.keys(v).length})`] }, k)),
        }),
      !meister &&
        jsx(`div`, {
          class: `row`,
          style: `gap:6px;flex-wrap:wrap;align-items:center`,
          children: [
            jsx(`button`, {
              class: `btn ton` + (malen ? ` marken-an` : ``),
              onClick: () => setMalen(!malen),
              children: malen ? `✏️ Markieren: an` : `✏️ Markieren`,
            }),
            Object.keys(meine).length > 0 &&
              jsx(`button`, {
                class: `btn ton`,
                title: `Letzte eigene Markierung entfernen`,
                onClick: () => {
                  let k = Object.entries(meine).sort((a, b) => (b[1].t || 0) - (a[1].t || 0))[0]?.[0];
                  k && weg(`bildmarken/${id}/${s.heldId}/${k}`);
                },
                children: `↶ Zurück`,
              }),
            Object.keys(meine).length > 0 &&
              jsx(`button`, { class: `btn ton`, onClick: () => weg(`bildmarken/${id}/${s.heldId}`), children: `Meine löschen` }),
          ],
        }),
      !meister &&
        malen &&
        jsx(`div`, {
          class: `marken-stift`,
          children: [
            jsx(`div`, {
              class: `row`,
              style: `gap:6px;flex-wrap:wrap`,
              children: MARK_FARBEN.map((f) =>
                jsx(`button`, {
                  class: `marken-farbe` + (st.f === f ? ` an` : ``),
                  style: { background: f },
                  "aria-label": FARB_NAMEN[f] ?? `Farbe`,
                  onClick: () => markStiftSetzen({ f }),
                }, f),
              ),
            }),
            jsx(`label`, {
              class: `marken-regler`,
              children: [
                jsx(`span`, { children: `Dicke` }),
                jsx(`input`, { type: `range`, min: 1, max: 20, value: st.d, "aria-label": `Dicke`, onInput: (e) => markStiftSetzen({ d: +e.target.value }) }),
                jsx(`b`, { children: st.d }),
              ],
            }),
            jsx(`label`, {
              class: `marken-regler`,
              children: [
                jsx(`span`, { children: `Deckkraft` }),
                jsx(`input`, { type: `range`, min: 10, max: 100, step: 5, value: Math.round(st.a * 100), "aria-label": `Deckkraft`, onInput: (e) => markStiftSetzen({ a: +e.target.value / 100 }) }),
                jsx(`b`, { children: `${Math.round(st.a * 100)} %` }),
              ],
            }),
            jsx(`svg`, {
              class: `marken-probe`,
              viewBox: `0 0 120 24`,
              children: jsx(`line`, { x1: 10, y1: 12, x2: 110, y2: 12, stroke: st.f, "stroke-opacity": st.a, "stroke-width": Math.max(1, st.d * 0.8), "stroke-linecap": `round` }),
            }),
          ],
        }),
      meister &&
        wer.length > 0 &&
        jsx(`button`, { class: `btn ton`, style: `margin-top:6px`, onClick: () => weg(`bildmarken/${id}`), children: `Alle Markierungen löschen` }),
    ],
  });
}

function BildMeisterAnsicht({ id, onClose }) {
  let liste = sichtbareBilder(partyDaten.value, partySitzung.value),
    eintrag = liste.find(([k]) => k === id),
    [zoom, setZoom] = useState(1);
  if (!eintrag) return null;
  let b = eintrag[1];
  return jsx(`div`, {
    class: `bild-ansicht`,
    role: `dialog`,
    "aria-label": `Geteiltes Bild`,
    onClick: (e) => e.target === e.currentTarget && onClose(),
    children: jsx(`div`, {
      class: `bild-rahmen`,
      children: [
        jsx(`div`, {
          class: `row`,
          style: `align-items:center;gap:8px`,
          children: [
            jsx(`b`, { class: `grow`, children: b.titel || `Bild` }),
            jsx(`button`, { class: `btn ton zoom-knopf`, "aria-label": `verkleinern`, onClick: () => setZoom(Math.max(1, zoom / 1.5)), children: `−` }),
            jsx(`button`, { class: `btn ton zoom-knopf`, "aria-label": `vergrößern`, onClick: () => setZoom(Math.min(5, zoom * 1.5)), children: `+` }),
            jsx(`button`, { class: `btn ton zoom-knopf`, "aria-label": `Bild schließen`, onClick: onClose, children: `✕` }),
          ],
        }),
        jsx(`div`, { class: `bild-zoom`, onDblClick: () => setZoom(zoom > 1 ? 1 : 2.5), children: jsx(BildMitMarken, { id, b, zoom, malen: !1 }) }),
        jsx(MarkenLeiste, { id, meister: !0 }),
      ],
    }),
  });
}

function BildBubble() {
  let s = partySitzung.value,
    liste = s && s.rolle !== `meister` ? sichtbareBilder(partyDaten.value, s) : [],
    [nr, setNr] = useState(0),
    [zoom, setZoom] = useState(1),
    [malen, setMalen] = useState(!1),
    pinch = useRef(null);
  if (!liste.length) return null;
  let i = Math.min(nr, liste.length - 1),
    [id, b] = liste[i],
    neu = liste[0][0] !== bildGesehen.value;
  if (bildZu.value)
    return jsx(`button`, {
      class: `bild-bubble` + (neu ? ` neu` : ``),
      "aria-label": `Geteiltes Bild vom Meister öffnen`,
      onClick: () => ((bildZu.value = !1), setNr(0)),
      children: [
        jsx(`img`, { src: liste[0][1].daten, alt: `` }),
        liste.length > 1 && jsx(`span`, { class: `bild-zahl`, children: liste.length }),
      ],
    });
  return jsx(`div`, {
    class: `bild-ansicht`,
    role: `dialog`,
    "aria-label": `Geteiltes Bild`,
    onClick: (e) => e.target === e.currentTarget && ((bildGesehen.value = liste[0][0]), (bildZu.value = !0)),
    children: jsx(`div`, {
      class: `bild-rahmen`,
      children: [
        jsx(`div`, {
          class: `row`,
          style: `align-items:center;gap:8px`,
          children: [
            jsx(`div`, {
              class: `grow`,
              children: [
                jsx(`b`, { children: b.titel || `Bild vom Meister` }),
                liste.length > 1 && jsx(`div`, { class: `small muted`, children: `${i + 1} von ${liste.length}` }),
              ],
            }),
            jsx(`button`, { class: `btn ton zoom-knopf`, "aria-label": `verkleinern`, onClick: () => setZoom(Math.max(1, zoom / 1.5)), children: `−` }),
            jsx(`button`, { class: `btn ton zoom-knopf`, "aria-label": `vergrößern`, onClick: () => setZoom(Math.min(5, zoom * 1.5)), children: `+` }),
            jsx(`button`, {
              class: `btn ton zoom-knopf`,
              "aria-label": `Bild schließen`,
              onClick: () => ((bildGesehen.value = liste[0][0]), (bildZu.value = !0), setZoom(1)),
              children: `✕`,
            }),
          ],
        }),
        jsx(`div`, {
          class: `bild-zoom`,
          onWheel: (e) => (e.preventDefault(), setZoom(Math.min(5, Math.max(1, zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15))))),
          onDblClick: () => !malen && setZoom(zoom > 1 ? 1 : 2.5),
          onTouchStart: (e) => {
            e.touches.length === 2 && (pinch.current = { d: Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY), z: zoom });
          },
          onTouchMove: (e) => {
            if (e.touches.length === 2 && pinch.current) {
              e.preventDefault();
              let d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
              setZoom(Math.min(5, Math.max(1, (pinch.current.z * d) / pinch.current.d)));
            }
          },
          onTouchEnd: () => (pinch.current = null),
          children: jsx(BildMitMarken, { id, b, zoom, malen }),
        }),
        jsx(MarkenLeiste, { id, malen, setMalen }),
        liste.length > 1 &&
          jsx(`div`, {
            class: `row`,
            style: `gap:8px;margin-top:8px`,
            children: [
              jsx(`button`, { class: `btn ton grow`, disabled: i === 0, onClick: () => setNr(i - 1), children: `‹ Neuer` }),
              jsx(`button`, { class: `btn ton grow`, disabled: i >= liste.length - 1, onClick: () => setNr(i + 1), children: `Älter ›` }),
            ],
          }),
        jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: `Zoomen: + / −, Doppeltippen oder mit zwei Fingern. Mit „Markieren“ zeichnest du auf dem Bild – alle in der Gruppe und der Meister sehen es. Bleibt verfügbar, bis der Meister das Teilen beendet.` }),
      ],
    }),
  });
}

export {
  BilderMeister,
  BilderSpieltisch,
  markenVon,
  markeSpeichern,
  markenPunkte,
  BildMitMarken,
  MarkenLeiste,
  BildMeisterAnsicht,
  BildBubble,
};
