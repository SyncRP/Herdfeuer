// Herdfeuer – Oberfläche: karte (seit 1.93.4 aus app.js ausgelagert)
import { mz } from '../zeichen.js';
import {
  FARB_NAMEN,
  Fragment,
  HEX_FARBE,
  HEX_GELAENDE,
  HEX_IN_MAUER,
  HEX_NUR_ALT,
  HEX_OBJEKTE,
  HEX_S3,
  HEX_SPIELER,
  HEX_STIFT,
  HEX_TEXTUR,
  HEX_TEX_G,
  HEX_TEX_GROESSE,
  HEX_UEBERSICHT,
  HEX_ZUEGE,
  hexPunkte,
  hexRaster,
  istMeister,
  jsx,
  karteModus,
  partyDaten,
  partyServer,
  partySitzung,
  useEffect,
  useRef,
  useState,
  zeigeMeldung,
} from '../app.js';
import {
  G,
  Zaehler,
  InfoI,
} from './bausteine.js';
import {
  portraitPfad,
} from './held.js';
import {
  bildVerkleinern,
} from './start.js';

function HexGelaende({ felder, welt, bild, weich }) {
  let gruppen = {};
  for (let [key, g] of Object.entries(felder)) HEX_FARBE[g] && (gruppen[g] ??= []).push(key);
  // Reihenfolge: Wasser/Lava zuerst, festes Gelände darüber (Ufer liegen über dem Wasser)
  let rang = (g) => ([`wasser`, `lava`, `bach`, `sumpf`].includes(g) ? 0 : [`wand`, `mauer`].includes(g) ? 2 : 1),
    arten = Object.keys(gruppen).sort((a, b) => rang(a) - rang(b) || HEX_GELAENDE.findIndex((x) => x[0] === a) - HEX_GELAENDE.findIndex((x) => x[0] === b)),
    box = { x: welt.x - 2, y: welt.y - 2, width: welt.b + 4, height: welt.h + 4 },
    poly = (key, kk) => {
      let [c, r] = key.split(`,`).map(Number);
      return hexEcken(c, r, kk).map((p) => p.map((v) => v.toFixed(3)).join(`,`)).join(` `);
    };
  if (!weich)
    return jsx(`g`, {
      children: Object.entries(felder).map(([key, g]) => (HEX_FARBE[g] ? jsx(`polygon`, { points: poly(key, 1.01), fill: HEX_TEXTUR[g] ? `url(#hxt-${g})` : HEX_FARBE[g], opacity: bild ? 0.6 : HEX_TEXTUR[g] ? 1 : 0.92 }, key) : null)),
    });
  return jsx(`g`, {
    children: [
      jsx(`defs`, {
        children: [
          jsx(`filter`, {
            id: `hex-rand`,
            filterUnits: `userSpaceOnUse`,
            primitiveUnits: `userSpaceOnUse`,
            ...box,
            children: [
              jsx(`feTurbulence`, { type: `fractalNoise`, baseFrequency: 0.55, numOctaves: 3, seed: 7, result: `n` }),
              jsx(`feDisplacementMap`, { in: `SourceGraphic`, in2: `n`, scale: 1.3, xChannelSelector: `R`, yChannelSelector: `G`, result: `d` }),
              jsx(`feGaussianBlur`, { in: `d`, stdDeviation: 0.22 }),
            ],
          }),
          // 1.75.1: Mauerwerk hat gerade Fugen – breiterer, weicherer Auslauf, damit kein Hexverlauf sichtbar bleibt
          jsx(`filter`, {
            id: `hex-rand-weich`,
            filterUnits: `userSpaceOnUse`,
            primitiveUnits: `userSpaceOnUse`,
            ...box,
            children: [
              jsx(`feTurbulence`, { type: `fractalNoise`, baseFrequency: 0.45, numOctaves: 3, seed: 11, result: `n` }),
              jsx(`feDisplacementMap`, { in: `SourceGraphic`, in2: `n`, scale: 1.6, xChannelSelector: `R`, yChannelSelector: `G`, result: `d` }),
              jsx(`feGaussianBlur`, { in: `d`, stdDeviation: 0.5 }),
            ],
          }),
          ...arten.map((g) =>
            jsx(`mask`, {
              id: `hxm-${g}`,
              maskUnits: `userSpaceOnUse`,
              ...box,
              // Wasser bekommt keinen Rand nach außen (wird überlagert), alles andere läuft um ein Stück über die Feldgrenze
              children: jsx(`g`, { filter: rang(g) === 2 ? `url(#hex-rand-weich)` : `url(#hex-rand)`, fill: `#fff`, children: gruppen[g].map((key) => jsx(`polygon`, { points: poly(key, rang(g) === 0 ? 1.05 : rang(g) === 2 ? 1.12 : 1.22) }, key)) }),
            }, g),
          ),
        ],
      }),
      ...arten.map((g) => jsx(`rect`, { ...box, fill: HEX_TEXTUR[g] ? `url(#hxt-${g})` : HEX_FARBE[g], mask: `url(#hxm-${g})`, opacity: bild ? 0.6 : HEX_TEXTUR[g] ? 1 : 0.92 }, g)),
    ],
  });
}

function hexMitte(c, r) {
  return [HEX_S3 * (c + 0.5 * (r & 1)), 1.5 * r];
}

function hexEcken(c, r, k = 1) {
  let [x, y] = hexMitte(c, r);
  return [0, 1, 2, 3, 4, 5].map((i) => {
    let a = (Math.PI / 180) * (60 * i - 30);
    return [x + k * Math.cos(a), y + k * Math.sin(a)];
  });
}

function hexAusPunkt(x, y) {
  let q = (HEX_S3 / 3) * x - y / 3,
    z = (2 / 3) * y,
    yy = -q - z,
    rx = Math.round(q),
    ry = Math.round(yy),
    rz = Math.round(z),
    dx = Math.abs(rx - q),
    dy = Math.abs(ry - yy),
    dz = Math.abs(rz - z);
  dx > dy && dx > dz ? (rx = -ry - rz) : dy > dz ? (ry = -rx - rz) : (rz = -rx - ry);
  return [rx + (rz - (rz & 1)) / 2, rz];
}

function hexAbstand(a, b) {
  let w = ([c, r]) => {
      let x = c - (r - (r & 1)) / 2;
      return [x, -x - r, r];
    },
    p = w(a),
    q = w(b);
  return Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]));
}

function zugSegmente(z) {
  let p = (Array.isArray(z?.p) ? z.p : Object.values(z?.p ?? {})).filter(Boolean).map(([c, r]) => hexMitte(c, r));
  return p;
}

function zugGehrung(p, h, e) {
  // je Punkt: Versatz senkrecht zur Linie (Gehrung an Knicken), Enden um e verlängert
  let n = p.length,
    r = [];
  for (let i = 0; i < n; i++) {
    let d1 = i > 0 ? [p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]] : null,
      d2 = i < n - 1 ? [p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]] : null,
      no = (d) => {
        let l = Math.hypot(d[0], d[1]) || 1;
        return [-d[1] / l, d[0] / l];
      },
      pt = p[i];
    if (d1 && d2) {
      let a = no(d1),
        b = no(d2),
        m = [a[0] + b[0], a[1] + b[1]],
        ml = Math.hypot(m[0], m[1]);
      if (ml < 0.2) m = a;
      else {
        m = [m[0] / ml, m[1] / ml];
        let k = Math.min(3, 1 / Math.max(0.33, m[0] * a[0] + m[1] * a[1]));
        m = [m[0] * k, m[1] * k];
      }
      r.push({ pt, o: [(m[0] * h) / 2, (m[1] * h) / 2] });
    } else {
      let d = d2 ?? d1,
        a = no(d),
        l = Math.hypot(d[0], d[1]) || 1,
        s = d2 ? -e : e;
      r.push({ pt: [pt[0] + (d[0] / l) * s, pt[1] + (d[1] / l) * s], o: [(a[0] * h) / 2, (a[1] * h) / 2] });
    }
  }
  return r;
}

function zugEcke(t, p, i) {
  // Eckstück an Knickpunkt i: 90°-Bild so scheren, dass seine Arme auf die beiden Linien zeigen
  let e = t.ecke;
  if (!e || i < 1 || i >= p.length - 1) return null;
  let P = p[i],
    v = (q) => {
      let dx = q[0] - P[0],
        dy = q[1] - P[1],
        l = Math.hypot(dx, dy) || 1;
      return [dx / l, dy / l];
    },
    a1 = v(p[i - 1]),
    a2 = v(p[i + 1]),
    cw = a1[0] * a2[0] + a1[1] * a2[1];
  if (cw < -0.8 || cw > 0.6) return null;
  // Scherung macht die Arme um sin(Winkel) schmaler – ausgleichen, damit die Breite zur geraden Bahn passt
  let sn = Math.sqrt(1 - cw * cw),
    s = t.b / (e.w * sn),
    kurz = s * (e.a - e.fade),
    l1 = Math.hypot(p[i - 1][0] - P[0], p[i - 1][1] - P[1]),
    l2 = Math.hypot(p[i + 1][0] - P[0], p[i + 1][1] - P[1]);
  // zu nah am nächsten Knick: Gehrung statt Eckstück
  if (kurz > 0.6 * Math.min(l1, l2) && !(i === 1 && kurz <= l1 - 0.3) && !(i === p.length - 2 && kurz <= l2 - 0.3)) return null;
  let
    [u1, u2] = [e.u1, e.u2],
    det = u1[0] * u2[1] - u2[0] * u1[1],
    // Inverse von U = [u1 u2]
    i11 = u2[1] / det,
    i12 = -u2[0] / det,
    i21 = -u1[1] / det,
    i22 = u1[0] / det,
    k11 = s * (a1[0] * i11 + a2[0] * i21),
    k12 = s * (a1[0] * i12 + a2[0] * i22),
    k21 = s * (a1[1] * i11 + a2[1] * i21),
    k22 = s * (a1[1] * i12 + a2[1] * i22),
    ex = P[0] - (k11 * e.C[0] + k12 * e.C[1]),
    ey = P[1] - (k21 * e.C[0] + k22 * e.C[1]);
  return { m: `matrix(${[k11, k21, k12, k22, ex, ey].map((x) => x.toFixed(4)).join(` `)})`, kurz, a1, a2 };
}

function ZugZeichnung({ z, entwurf, gewaehlt }) {
  let t = HEX_ZUEGE[z.typ];
  if (!t) return null;
  let p = zugSegmente(z),
    kinder = [];
  if (p.length === 1) p = [p[0], [p[0][0] + 0.001, p[0][1]]];
  let g = zugGehrung(p, t.h, t.e ?? 0),
    lauf = 0,
    ecken = p.map((P, i) => zugEcke(t, p, i));
  for (let i = 0; i < p.length - 1; i++) {
    let A = g[i],
      B = g[i + 1],
      dl = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) || 1,
      ux = (p[i + 1][0] - p[i][0]) / dl,
      uy = (p[i + 1][1] - p[i][1]) / dl,
      nx = (-uy * t.h) / 2,
      ny = (ux * t.h) / 2,
      von = ecken[i] ? ecken[i].kurz : null,
      bis = ecken[i + 1] ? dl - ecken[i + 1].kurz : null;
    // Schnittkante parallel zum anderen Arm des Eckstücks (so liegt sie genau auf dessen Armende)
    let schraeg = (r) => {
      let pr = (r[0] * nx + r[1] * ny) / ((t.h / 2) * (t.h / 2)) || 1;
      return [r[0] / pr, r[1] / pr];
    };
    if (von !== null) A = { pt: [p[i][0] + ux * von, p[i][1] + uy * von], o: schraeg(ecken[i].a1[0] * nx + ecken[i].a1[1] * ny >= 0 ? ecken[i].a1 : [-ecken[i].a1[0], -ecken[i].a1[1]]) };
    if (bis !== null) B = { pt: [p[i][0] + ux * bis, p[i][1] + uy * bis], o: schraeg(ecken[i + 1].a2[0] * nx + ecken[i + 1].a2[1] * ny >= 0 ? ecken[i + 1].a2 : [-ecken[i + 1].a2[0], -ecken[i + 1].a2[1]]) };
    if ((von ?? -1) >= (bis ?? dl + 1)) {
      lauf += dl;
      continue;
    }
    let [ax, ay] = p[i],
      [bx, by] = p[i + 1],
      L = Math.hypot(bx - ax, by - ay),
      w = Math.atan2(by - ay, bx - ax),
      cs = Math.cos(-w),
      sn = Math.sin(-w),
      lok = ([x, y]) => {
        let dx = x - ax,
          dy = y - ay;
        return [dx * cs - dy * sn + lauf, dx * sn + dy * cs];
      },
      pts = [
        [A.pt[0] + A.o[0], A.pt[1] + A.o[1]],
        [B.pt[0] + B.o[0], B.pt[1] + B.o[1]],
        [B.pt[0] - B.o[0], B.pt[1] - B.o[1]],
        [A.pt[0] - A.o[0], A.pt[1] - A.o[1]],
      ]
        .map(lok)
        .map((q) => q.map((v) => v.toFixed(3)).join(`,`))
        .join(` `);
    kinder.push(
      jsx(`g`, {
        transform: `translate(${ax} ${ay}) rotate(${(w * 180) / Math.PI}) translate(${-lauf} 0)`,
        children: [
          jsx(`polygon`, { points: pts, fill: `url(#zg-${z.typ})`, stroke: `url(#zg-${z.typ})`, "stroke-width": 0.03 }),
          (entwurf || gewaehlt) && jsx(`polygon`, { points: pts, fill: `none`, stroke: `#ffd54a`, "stroke-width": 0.07, "stroke-dasharray": `0.2 0.12` }),
        ],
      }, `s` + i),
    );
    lauf += L;
  }
  ecken.forEach((e, i) => e && kinder.push(jsx(`image`, { href: t.ecke.bild, x: t.ecke.x, y: t.ecke.y, width: t.ecke.b, height: t.ecke.h, preserveAspectRatio: `none`, transform: e.m }, `e` + i)));
  t.knoten &&
    p.forEach(([x, y], i) => {
      let v = p[i > 0 ? i - 1 : i + 1] ?? [x + 1, y],
        w = (Math.atan2(y - v[1], x - v[0]) * 180) / Math.PI;
      kinder.push(jsx(`image`, { href: t.knoten, x: x - t.k / 2, y: y - t.k / 2, width: t.k, height: t.k, preserveAspectRatio: `xMidYMid slice`, transform: `rotate(${w} ${x} ${y})` }, `k` + i));
    });
  entwurf && p.forEach(([x, y], i) => kinder.push(jsx(`circle`, { cx: x, cy: y, r: 0.22, fill: `#ffd54a`, stroke: `#000`, "stroke-width": 0.05 }, `p` + i)));
  return jsx(`g`, { class: `hex-zug-obj`, children: kinder });
}

function zugAufMauer(zuege, x, y) {
  // nächster Mauerpunkt (Projektion) mit Winkel, wenn der Tipp auf einer Mauer liegt
  let best = null;
  for (let [id, z] of Object.entries(zuege ?? {})) {
    if (!z || z.typ !== `mauer`) continue;
    let p = zugSegmente(z);
    for (let i = 0; i < p.length - 1; i++) {
      let [ax, ay] = p[i],
        [bx, by] = p[i + 1],
        dx = bx - ax,
        dy = by - ay,
        t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))),
        px = ax + t * dx,
        py = ay + t * dy,
        d = Math.hypot(px - x, py - y);
      d < HEX_ZUEGE.mauer.h * 0.75 && (!best || d < best.d) && (best = { id, d, x: px, y: py, dreh: Math.round((Math.atan2(dy, dx) * 180) / Math.PI) });
    }
  }
  return best;
}

function zugAbstand(z, x, y) {
  let p = zugSegmente(z),
    best = 1 / 0;
  for (let i = 0; i < p.length - 1; i++) {
    let [ax, ay] = p[i],
      [bx, by] = p[i + 1],
      dx = bx - ax,
      dy = by - ay,
      t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(ax + t * dx - x, ay + t * dy - y));
  }
  return best;
}

function hexStartAnsicht(welt, m) {
  let b = Math.min(welt.b + 1, 13 * HEX_S3),
    h = b * 1.25,
    [cx, cy] = m ? hexMitte(m.c, m.r) : [welt.x + welt.b / 2, welt.y + welt.h / 2],
    lim = (v, a, l, L) => (L <= l ? a + (L - l) / 2 : Math.min(Math.max(v, a), a + L - l)),
    x = lim(cx - b / 2, welt.x - 0.5, b, welt.b + 1),
    y = lim(cy - h / 2, welt.y - 0.5, h, welt.h + 1);
  return { x, y, b, h };
}

function hexWelt(k) {
  let sp = k?.spalten || 20,
    ze = k?.zeilen || 15;
  return { x: -HEX_S3 / 2, y: -1, b: HEX_S3 * (sp + 0.5), h: 1.5 * (ze - 1) + 2 };
}

function hexFarbeFuer(id, ids) {
  let i = ids.indexOf(id);
  return HEX_SPIELER[(i < 0 ? 0 : i) % HEX_SPIELER.length];
}

// 1.84.2: Zahl + Held richtig gebeugt („1 Held“, „3 Helden“, „an einen Helden“, „mit einem Helden“)
function nHelden(n) {
  return n === 1 ? `1 Held` : `${n} Helden`;
}

function anHelden(n) {
  return n === 1 ? `an einen Helden` : `an ${n} Helden`;
}

function mitHelden(n) {
  return n === 1 ? `mit einem Helden` : `mit ${n} Helden`;
}

function hexKuerzel(n) {
  return (
    (n || `?`)
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join(``)
      .toUpperCase() || `?`
  );
}

async function karteSchreiben(pfad, wert) {
  let s = partySitzung.value;
  if (!s) return;
  try {
    await partyServer.value.setzen(s.code, pfad, wert);
  } catch (t) {
    zeigeMeldung(
      /401|Berechtigung/.test(String(t?.message))
        ? `Die Karte ist auf dem Server noch nicht erlaubt. Der Meister muss die Firebase-Regeln erneuern (neu seit 1.41: „karte“, „kartemarker“, „kartepings“).`
        : t.message,
      !1,
    );
  }
}

function karteBeenden() {
  return Promise.all([karteSchreiben(`karte`, null), karteKinderLoeschen(`kartemarker`), karteKinderLoeschen(`kartepings`)]);
}

// 1.41.1: Die Regeln erlauben nur Schreiben je Eintrag – deshalb einzeln löschen
function karteKinderLoeschen(pfad) {
  let d = partyDaten.value?.[pfad] ?? {};
  if (pfad === `kartemarker`) {
    let b = partyDaten.value?.begleitermarker ?? {};
    for (let [h, l] of Object.entries(b)) for (let id of Object.keys(l ?? {})) karteSchreiben(`begleitermarker/${h}/${id}`, null);
  }
  return Promise.all(Object.keys(d).map((id) => karteSchreiben(`${pfad}/${id}`, null)));
}

function KarteNeu() {
  let [titel, setTitel] = useState(``),
    [sp, setSp] = useState(24),
    [ze, setZe] = useState(18),
    [bild, setBild] = useState(``),
    [fehler, setFehler] = useState(``),
    anlegen = async () => {
      let k = { aktiv: !0, t: Date.now(), titel: titel.trim(), spalten: sp, zeilen: ze };
      if (bild) {
        let ratio = await new Promise((ok) => {
          let i = new Image();
          ((i.onload = () => ok(i.naturalHeight / i.naturalWidth || 0.75)), (i.onerror = () => ok(0.75)), (i.src = bild));
        });
        let w = hexWelt(k);
        ((k.bild = { daten: bild, x: w.x, y: w.y, b: w.b, o: 1 }),
          (k.zeilen = Math.max(4, Math.ceil((w.b * ratio - 0.5) / 1.5) + 1)));
      }
      (await karteSchreiben(`karte`, k), (karteModus.value = bild ? `bewegen` : `felder`));
    };
  return jsx(`div`, {
    class: `card`,
    children: [
      jsx(`b`, { children: [`Hexkarte erstellen`, jsx(InfoI, { text: `Ein Feld entspricht 1 Schritt. Zeichne die Karte selbst (Gelände je Feld und freihand) oder lade eine fertige Karte hoch – das Raster liegt darüber. Alle in der Party sehen die Karte und setzen ihre Marker selbst.` })] }),
      jsx(`label`, { class: `fl`, children: `Name (optional)` }),
      jsx(`input`, { class: `f`, value: titel, placeholder: `z. B. Lichtung am Bach`, onInput: (e) => setTitel(e.target.value) }),
      jsx(`div`, {
        class: `row`,
        style: `gap:10px`,
        children: [
          jsx(`div`, { class: `grow`, children: [jsx(`label`, { class: `fl`, children: `Breite (Felder)` }), jsx(Zaehler, { value: sp, onChange: setSp, min: 6, max: 60 })] }),
          jsx(`div`, { class: `grow`, children: [jsx(`label`, { class: `fl`, children: bild ? `Höhe: passt sich an` : `Höhe (Felder)` }), !bild && jsx(Zaehler, { value: ze, onChange: setZe, min: 4, max: 60 })] }),
        ],
      }),
      jsx(`label`, {
        class: `btn ton block`,
        style: `margin-top:12px;text-align:center;display:block`,
        children: [
          bild ? `Anderes Kartenbild wählen` : `Bestehende Karte hochladen (optional)`,
          jsx(`input`, {
            type: `file`,
            accept: `image/*`,
            style: `display:none`,
            onChange: async (e) => {
              let f = e.target.files?.[0];
              if (!f) return;
              setFehler(``);
              try {
                setBild(await bildVerkleinern(f));
              } catch (t) {
                setFehler(t.message);
              }
            },
          }),
        ],
      }),
      bild && jsx(`img`, { src: bild, alt: ``, class: `bild-vorschau` }),
      bild && jsx(`button`, { class: `btn ton block`, style: `margin-top:6px`, onClick: () => setBild(``), children: `Ohne Bild` }),
      fehler && jsx(`div`, { class: `warn`, style: `margin-top:8px`, children: fehler }),
      jsx(`button`, { class: `btn block`, style: `margin-top:14px`, onClick: anlegen, children: `Karte erstellen und teilen` }),
    ],
  });
}

function Hexkarte({ mitglieder }) {
  let s = partySitzung.value,
    d = partyDaten.value,
    k = d?.karte,
    meister = istMeister.value;
  if (!k?.aktiv) return meister ? jsx(KarteNeu, {}) : jsx(`div`, { class: `card leer`, children: `Der Meister hat noch keine Karte geteilt.` });
  return jsx(HexkarteAnsicht, { k, d, s, meister, mitglieder });
}

function HexkarteAnsicht({ k, d, s, meister, mitglieder }) {
  let welt = hexWelt(k),
    svg = useRef(null),
    [view, setView] = useState(null),
    [voll, setVoll] = useState(!1),
    [gel, setGel] = useState(`wald`),
    [objTyp, setObjTyp] = useState(null),
    [ziehObj, setZiehObj] = useState(null),
    [objWahl, setObjWahl] = useState(null),
    [zugTyp, setZugTyp] = useState(null),
    [zugPunkte, setZugPunkte] = useState([]),
    [zugWahl, setZugWahl] = useState(null),
    [stift, setStift] = useState({ f: `#ffffff`, d: 0.15 }),
    [wahl, setWahl] = useState(null),
    [mass, setMass] = useState(null),
    [hinweis, setHinweis] = useState(null),
    [live, setLive] = useState(null),
    [einst, setEinst] = useState(!1),
    [, tick] = useState(0),
    zeiger = useRef(new Map()),
    geste = useRef(null),
    modus = karteModus.value || (meister ? `bewegen` : `marker`),
    ids = Object.keys(mitglieder ?? {}).sort(),
    marker = d?.kartemarker ?? {},
    bmarker = d?.begleitermarker ?? {},
    meineBegl = s.heldId ? (mitglieder?.[s.heldId]?.begleiter ?? []) : [],
    [setzeWen, setSetzeWen] = useState(null),
    beglName = (h, b) => (mitglieder?.[h]?.begleiter ?? []).find((x) => x.id === b)?.n ?? `Begleiter`,
    kampfK = d?.kampf,
    dranArt = kampfK?.aktiv && kampfK.dran ? (mitglieder?.[kampfK.dran] ? `held` : kampfK.gegner?.[kampfK.dran] ? `gegner` : null) : null,
    dranName = dranArt === `held` ? mitglieder[kampfK.dran]?.held : dranArt === `gegner` ? kampfK.gegner[kampfK.dran]?.name : kampfK?.aktiv && /~/.test(kampfK.dran ?? ``) ? beglName(...kampfK.dran.split(`~`)) : null,
    gegner = k.gegner ?? {},
    pings = d?.kartepings ?? {},
    felder = k.felder ?? {},
    objekte = k.objekte ?? {},
    zuege = k.zuege ?? {},
    zugFertig = () => {
      zugPunkte.length >= 2 && karteSchreiben(`karte/zuege/z${Date.now().toString(36)}`, { typ: zugTyp, p: zugPunkte });
      (setZugPunkte([]), setZugTyp(null));
    },
    ganz = { x: welt.x - 0.5, y: welt.y - 0.5, b: welt.b + 1, h: welt.h + 1 },
    v = view ?? hexStartAnsicht(welt, s.heldId ? (d?.kartemarker ?? {})[s.heldId] : null),
    jetzt = Date.now(),
    aktivePings = Object.entries(pings).filter(([, p]) => p && jetzt - p.t < 6000),
    raster = hexRaster(k.spalten || 20, k.zeilen || 15),
    imRaster = ([c, r]) => c >= 0 && r >= 0 && c < (k.spalten || 20) && r < (k.zeilen || 15),
    welt2 = (ev) => {
      let el = svg.current,
        m = el.getScreenCTM();
      if (!m) return [0, 0];
      let p = el.createSVGPoint();
      ((p.x = ev.clientX), (p.y = ev.clientY));
      let q = p.matrixTransform(m.inverse());
      return [q.x, q.y];
    },
    zoomen = (f, um) => {
      let c = um ?? [v.x + v.b / 2, v.y + v.h / 2],
        nb = Math.min(welt.b * 3, Math.max(4, v.b / f)),
        g = nb / v.b;
      setView({ x: c[0] - (c[0] - v.x) * g, y: c[1] - (c[1] - v.y) * g, b: nb, h: v.h * g });
    },
    tokenBei = (cr) => {
      for (let [id, m] of Object.entries(marker)) if (m && m.c === cr[0] && m.r === cr[1]) return { art: `spieler`, id };
      for (let [h, bl] of Object.entries(bmarker)) for (let [b, m] of Object.entries(bl ?? {})) if (m && m.c === cr[0] && m.r === cr[1]) return { art: `begleiter`, id: `${h}/${b}` };
      for (let [id, g] of Object.entries(gegner)) if (g && g.c === cr[0] && g.r === cr[1]) return { art: `gegner`, id };
      return null;
    },
    zeigen = (txt) => (setHinweis({ txt, t: Date.now() }), setTimeout(() => setHinweis((h) => (h && Date.now() - h.t >= 2900 ? null : h)), 3000)),
    bewegeBegleiter = (hb, cr) => {
      let [h, b] = hb.split(`/`),
        alt = bmarker[h]?.[b],
        dist = alt ? hexAbstand([alt.c, alt.r], cr) : null;
      (karteSchreiben(`begleitermarker/${h}/${b}`, { c: cr[0], r: cr[1], t: Date.now() }), dist !== null && zeigen(`${beglName(h, b)}: ${dist} Schritt`));
    },
    bewegeSpieler = (id, cr) => {
      let alt = marker[id],
        dist = alt ? hexAbstand([alt.c, alt.r], cr) : null;
      (karteSchreiben(`kartemarker/${id}`, { c: cr[0], r: cr[1], t: Date.now() }),
        dist !== null && zeigen(`${mitglieder?.[id]?.held || `Marker`}: ${dist} Schritt`));
    },
    // 1.69.1: Treffer über die echte (gedrehte) Objektfläche, kleinstes Objekt zuerst
    objektBei = (pt) =>
      Object.entries(objekte)
        .map(([id, o]) => {
          let t = o && HEX_OBJEKTE.find((x) => x[0] === o.typ);
          if (!t) return null;
          let [mx, my] = o.x != null ? [o.x, o.y] : hexMitte(o.c, o.r),
            w = (-(o.dreh || 0) * Math.PI) / 180,
            dx = pt[0] - mx,
            dy = pt[1] - my,
            lx = dx * Math.cos(w) - dy * Math.sin(w),
            ly = dx * Math.sin(w) + dy * Math.cos(w),
            bw = Math.max(t[2], 1.2) / 2,
            bh = Math.max(t[3], 1.2) / 2;
          return Math.abs(lx) <= bw && Math.abs(ly) <= bh ? [id, o, t[2] * t[3], mx, my] : null;
        })
        .filter(Boolean)
        .sort((a, b) => a[2] - b[2])[0],
    // Tor/Tür rastet in eine Mauer ein (Position auf der Mauerlinie, Winkel der Mauer), sonst Feldmitte
    platzBei = (typ, alt, pt) => {
      let m = HEX_IN_MAUER.includes(typ) ? zugAufMauer(zuege, pt[0], pt[1]) : null;
      if (m) {
        let q = hexAusPunkt(m.x, m.y);
        return { typ, c: q[0], r: q[1], x: +m.x.toFixed(3), y: +m.y.toFixed(3), dreh: m.dreh };
      }
      let cr = hexAusPunkt(pt[0], pt[1]),
        { x, y, ...rest } = alt ?? {};
      return { dreh: 0, ...rest, typ, c: cr[0], r: cr[1] };
    },
    tippen = (pt) => {
      let cr = hexAusPunkt(pt[0], pt[1]);
      if (modus === `ping`) return imRaster(cr) && karteSchreiben(`kartepings/${meister ? `meister` : s.heldId}`, { c: cr[0], r: cr[1], t: Date.now() });
      if (modus === `messen`) {
        if (!mass || mass.b) return setMass({ a: cr });
        return (setMass({ ...mass, b: cr }), zeigen(`Abstand: ${hexAbstand(mass.a, cr)} Schritt`));
      }
      if (!imRaster(cr)) return;
      if (modus === `objekte` && meister && zugTyp) {
        let l = zugPunkte[zugPunkte.length - 1];
        if (l && l[0] === cr[0] && l[1] === cr[1]) return zugFertig();
        return setZugPunkte([...zugPunkte, cr]);
      }
      if (modus === `objekte` && meister) {
        let da = objektBei(pt),
          platz = (typ, alt) => platzBei(typ, alt, pt);
        if (objWahl && objekte[objWahl] && !(da && da[0] === objWahl)) return (karteSchreiben(`karte/objekte/${objWahl}`, platzBei(objekte[objWahl].typ, objekte[objWahl], pt)), setObjWahl(null));
        // 1.76: Ist oben ein Objekt gewählt, setzt ein Tipp immer ein neues – auch neben/auf ein vorhandenes (Verschieben per Ziehen)
        if (da && !objTyp) return (setZugWahl(null), setObjWahl(objWahl === da[0] ? null : da[0]));
        if (objTyp && HEX_IN_MAUER.includes(objTyp) && zugAufMauer(zuege, pt[0], pt[1])) return (setZugWahl(null), karteSchreiben(`karte/objekte/o${Date.now().toString(36)}`, platz(objTyp)));
        let zt = Object.entries(zuege).find(([, z]) => z && zugAbstand(z, pt[0], pt[1]) < HEX_ZUEGE[z.typ]?.h / 2);
        if (zt && (!objTyp || zugWahl)) return (setObjWahl(null), setZugWahl(zugWahl === zt[0] ? null : zt[0]));
        setZugWahl(null);
        if (!objTyp) return zt && setZugWahl(zt[0]);
        return karteSchreiben(`karte/objekte/o${Date.now().toString(36)}`, platz(objTyp));
      }
      if (modus === `marker` && !meister && s.heldId) return setzeWen ? bewegeBegleiter(`${s.heldId}/${setzeWen}`, cr) : bewegeSpieler(s.heldId, cr);
      if (modus === `figuren` && meister) {
        let t = tokenBei(cr);
        if (wahl && !(t && t.id === wahl.id)) {
          if (wahl.art === `spieler`) bewegeSpieler(wahl.id, cr);
          else if (wahl.art === `begleiter`) bewegeBegleiter(wahl.id, cr);
          else {
            let g = gegner[wahl.id];
            (karteSchreiben(`karte/gegner/${wahl.id}`, { ...g, c: cr[0], r: cr[1] }), g && zeigen(`${g.name}: ${hexAbstand([g.c, g.r], cr)} Schritt`));
          }
          return setWahl(null);
        }
        if (t) return setWahl(wahl && wahl.id === t.id ? null : t);
        let n = Object.keys(gegner).length + 1,
          id = `g` + Date.now().toString(36);
        karteSchreiben(`karte/gegner/${id}`, { name: `Gegner ${n}`, c: cr[0], r: cr[1] });
      }
    },
    malen = (pt, start) => {
      if (modus === `felder`) {
        let cr = hexAusPunkt(pt[0], pt[1]);
        if (!imRaster(cr)) return;
        let key = `${cr[0]},${cr[1]}`;
        if (geste.current?.letztes === key) return;
        geste.current && (geste.current.letztes = key);
        let neu = gel === `leer` ? null : gel;
        (felder[key] ?? null) !== neu && karteSchreiben(`karte/felder/${key}`, neu);
      } else if (modus === `freihand`) {
        let g = geste.current;
        if (!g) return;
        start ? (g.punkte = [pt]) : Math.hypot(pt[0] - g.punkte[g.punkte.length - 1][0], pt[1] - g.punkte[g.punkte.length - 1][1]) > 0.08 && g.punkte.push(pt);
        setLive([...g.punkte]);
      }
    },
    malModus = meister && (modus === `felder` || modus === `freihand`);
  useEffect(() => {
    if (!aktivePings.length) return;
    let t = setInterval(() => tick((n) => n + 1), 500);
    return () => clearInterval(t);
  }, [aktivePings.length, aktivePings.map(([, p]) => p.t).join()]);
  let runter = (ev) => {
      (ev.currentTarget.setPointerCapture?.(ev.pointerId), zeiger.current.set(ev.pointerId, [ev.clientX, ev.clientY]));
      if (zeiger.current.size === 2) {
        let [a, b] = [...zeiger.current.values()];
        geste.current = { art: `pinch`, d: Math.hypot(a[0] - b[0], a[1] - b[1]), v: { ...v }, mitte: welt2({ clientX: (a[0] + b[0]) / 2, clientY: (a[1] + b[1]) / 2 }) };
        return setLive(null);
      }
      let pt = welt2(ev),
        // 1.72: Objekte per Drag & Drop verschieben (Meister, Objekte-Modus, kein Linienzug aktiv)
        oz = modus === `objekte` && meister && !zugTyp ? objektBei(pt) : null;
      if (oz) return (geste.current = { art: `objekt`, id: oz[0], sx: ev.clientX, sy: ev.clientY, pt, dx: oz[3] - pt[0], dy: oz[4] - pt[1], bewegt: !1 });
      geste.current = { art: malModus ? `malen` : `zug`, sx: ev.clientX, sy: ev.clientY, v: { ...v }, pt, bewegt: !1 };
      malModus && malen(pt, !0);
    },
    zug = (ev) => {
      if (!zeiger.current.has(ev.pointerId)) return;
      zeiger.current.set(ev.pointerId, [ev.clientX, ev.clientY]);
      let g = geste.current;
      if (!g) return;
      if (g.art === `pinch` && zeiger.current.size === 2) {
        let [a, b] = [...zeiger.current.values()],
          dd = Math.hypot(a[0] - b[0], a[1] - b[1]),
          f = dd / g.d,
          nb = Math.min(welt.b * 3, Math.max(4, g.v.b / f)),
          q = nb / g.v.b;
        return setView({ x: g.mitte[0] - (g.mitte[0] - g.v.x) * q, y: g.mitte[1] - (g.mitte[1] - g.v.y) * q, b: nb, h: g.v.h * q });
      }
      if (g.art === `malen`) return malen(welt2(ev));
      if (g.art === `objekt`) {
        if (!g.bewegt && Math.hypot(ev.clientX - g.sx, ev.clientY - g.sy) < 8) return;
        g.bewegt = !0;
        let q = welt2(ev);
        return setZiehObj({ id: g.id, x: q[0] + g.dx, y: q[1] + g.dy });
      }
      if (g.art === `zug`) {
        let dx = ev.clientX - g.sx,
          dy = ev.clientY - g.sy;
        if (!g.bewegt && Math.hypot(dx, dy) < 8) return;
        g.bewegt = !0;
        let el = svg.current.getBoundingClientRect(),
          sk = Math.max(g.v.b / el.width, g.v.h / el.height);
        setView({ ...g.v, x: g.v.x - dx * sk, y: g.v.y - dy * sk });
      }
    },
    hoch = (ev) => {
      zeiger.current.delete(ev.pointerId);
      let g = geste.current;
      if (zeiger.current.size > 0) return;
      geste.current = null;
      if (!g) return;
      if (g.art === `zug` && !g.bewegt && modus !== `bewegen`) tippen(g.pt);
      if (g.art === `objekt`) {
        if (!g.bewegt) return tippen(g.pt);
        let q = welt2(ev),
          ziel = [q[0] + g.dx, q[1] + g.dy],
          o = objekte[g.id];
        setZiehObj(null);
        if (!o || !imRaster(hexAusPunkt(ziel[0], ziel[1]))) return;
        return (karteSchreiben(`karte/objekte/${g.id}`, platzBei(o.typ, o, ziel)), setZugWahl(null), setObjWahl(g.id));
      }
      if (g.art === `malen` && modus === `freihand` && g.punkte?.length) {
        let p = g.punkte.length === 1 ? [g.punkte[0], [g.punkte[0][0] + 0.02, g.punkte[0][1]]] : g.punkte;
        (karteSchreiben(`karte/striche/s${Date.now().toString(36)}`, { f: stift.f, d: stift.d, t: Date.now(), p: p.slice(0, 800).map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(` `) }),
          setLive(null));
      }
    },
    knopf = (m, l, t) =>
      jsx(`button`, { class: `hex-modus` + (modus === m ? ` an` : ``), title: t || [l].flat().filter((x) => typeof x == `string`).join(``).trim(), onClick: () => ((karteModus.value = m), setWahl(null), m !== `messen` && setMass(null)), children: l }, m),
    eigen = s.heldId ? marker[s.heldId] : null,
    striche = Object.entries(k.striche ?? {}).sort((a, b) => (a[1].t || 0) - (b[1].t || 0)),
    belegt = (cr) => Object.values(marker).some((m) => m && m.c === cr[0] && m.r === cr[1]) || Object.values(gegner).some((g) => g && g.c === cr[0] && g.r === cr[1]),
    heldToken = (id, cr, mm, farbe, an, istDran) => {
      let [x, y] = hexMitte(cr[0], cr[1]),
        vor = String(mm?.held || `?`).split(/\s+/)[0],
        bild = mm?.bild || portraitPfad(mm?.klasse, mm?.geschlecht),
        q = mm?.lepMax ? Math.max(0, Math.min(1, (mm.lep ?? 0) / mm.lepMax)) : null,
        cid = `hc` + id.replace(/[^a-z0-9]/gi, ``);
      return jsx(`g`, {
        class: `hex-token held` + (an ? ` an` : ``) + (istDran ? ` dran` : ``),
        children: [
          jsx(`title`, { children: `${mm?.held || `?`}${q !== null ? ` – LeP ${mm.lep}/${mm.lepMax}` : ``}` }),
          istDran && jsx(`circle`, { cx: x, cy: y, r: 1.02, class: `hex-dran-ring` }),
          jsx(`clipPath`, { id: cid, children: jsx(`circle`, { cx: x, cy: y - 0.08, r: 0.62 }) }),
          jsx(`circle`, { cx: x, cy: y - 0.08, r: 0.68, fill: farbe }),
          jsx(`image`, { href: bild, x: x - 0.62, y: y - 0.7, width: 1.24, height: 1.24, "clip-path": `url(#${cid})`, preserveAspectRatio: `xMidYMin slice` }),
          jsx(`circle`, { cx: x, cy: y - 0.08, r: 0.65, fill: `none`, stroke: an ? `#fff` : farbe, "stroke-width": an ? 0.14 : 0.09 }),
          jsx(`rect`, { x: x - 0.62, y: y + 0.42, width: 1.24, height: 0.34, rx: 0.17, fill: `#000c` }),
          jsx(`text`, { x, y: y + 0.66, "text-anchor": `middle`, "font-size": 0.26, "font-weight": 700, fill: `#fff`, children: vor.length > 9 ? vor.slice(0, 8) + `…` : vor }),
          q !== null && jsx(`rect`, { x: x - 0.55, y: y + 0.8, width: 1.1, height: 0.11, rx: 0.05, fill: `#000a` }),
          q !== null && jsx(`rect`, { x: x - 0.55, y: y + 0.8, width: 1.1 * q, height: 0.11, rx: 0.05, fill: q > 0.5 ? `#3fb950` : q > 0.25 ? `#e3a008` : `#e5534b` }),
        ],
      }, `m` + id);
    },
    token = (key, cr, farbe, txt, titel, an, gegnerArt, istDran, klein) => {
      let [x, y] = hexMitte(cr[0], cr[1]);
      if (klein && belegt(cr)) ((x += 0.6), (y -= 0.55));
      return jsx(`g`, {
        class: `hex-token` + (an ? ` an` : ``) + (istDran ? ` dran` : ``) + (klein ? ` begl` : ``),
        children: [
          jsx(`title`, { children: titel }),
          istDran && jsx(`circle`, { cx: x, cy: y, r: 1.02, class: `hex-dran-ring` }),
          jsx(`circle`, { cx: x, cy: y, r: klein ? 0.46 : 0.72, "stroke-dasharray": klein ? `0.12 0.08` : void 0, fill: farbe, stroke: an ? `#fff` : gegnerArt ? `#3b0000` : `#0009`, "stroke-width": an ? 0.16 : 0.08 }),
          jsx(`text`, { x, y: y + (klein ? 0.16 : 0.24), "text-anchor": `middle`, "font-size": klein ? 0.44 : 0.66, "font-weight": 700, fill: gegnerArt ? `#fff` : `#111`, children: txt }),
        ],
      }, key);
    };
  return jsx(`div`, {
    class: `card hex-karte` + (voll ? ` hex-voll` : ``),
    children: [
      jsx(`div`, {
        class: `row`,
        style: `align-items:center;gap:6px`,
        children: [
          jsx(`div`, {
            class: `grow`,
            style: `min-width:0`,
            children: [
              jsx(`b`, { children: k.titel || `Karte` }),
              jsx(`div`, { class: `small muted`, children: `${k.spalten}×${k.zeilen} Felder · 1 Feld = 1 Schritt` }),
            ],
          }),
          jsx(`button`, { class: `btn ton zoom-knopf`, "aria-label": voll ? `Vollbild beenden` : `Vollbild`, onClick: () => setVoll(!voll), children: voll ? mz(`✕`) : mz(`⛶`) }),
        ],
      }),
      jsx(`div`, {
        class: `hex-modi`,
        children: meister
          ? [knopf(`bewegen`, mz(`✋ Schieben`)), knopf(`figuren`, mz(`♟ Figuren`)), knopf(`felder`, mz(`⬢ Gelände`)), knopf(`objekte`, mz(`🚪 Objekte`)), knopf(`freihand`, mz(`✏️ Zeichnen`)), knopf(`ping`, mz(`📍 Ping`)), knopf(`messen`, mz(`📏 Messen`))]
          : [knopf(`marker`, mz(`♟ Marker`), `Tippe ein Feld, um deinen Marker dorthin zu setzen`), knopf(`ping`, mz(`📍 Ping`)), knopf(`messen`, mz(`📏 Messen`)), knopf(`bewegen`, mz(`✋ Schieben`))],
      }),
      meister &&
        modus === `felder` &&
        jsx(`div`, {
          class: `hex-palette`,
          // 1.76: Übersichtsgelände (ganze Ortschaften) getrennt von Bodentexturen
          children: [false, true].flatMap((uebersicht) => [
            uebersicht && jsx(`div`, { class: `hex-palette-titel`, children: `Übersichtskarte (Reise)` }, `t`),
            ...HEX_GELAENDE.filter(([key]) => !HEX_NUR_ALT.includes(key) && HEX_UEBERSICHT.includes(key) === uebersicht).map(([key, n, f]) =>
              jsx(`button`, { class: `hex-gel` + (gel === key ? ` an` : ``) + (f ? `` : ` leer`) + (HEX_TEXTUR[key] ? ` tex` : ``), style: HEX_TEXTUR[key] ? { background: `${f} url(${HEX_TEXTUR[key]}) center / 160px` } : f ? { background: f } : {}, onClick: () => setGel(key), children: jsx(`span`, { children: n }) }, key),
            ),
          ]),
        }),
      meister &&
        modus === `objekte` &&
        jsx(`div`, {
          class: `hex-objpalette`,
          children: [
            jsx(`div`, {
              class: `hex-palette`,
              children: [
                ...HEX_OBJEKTE.filter((x) => !x[4]).map(([key, n]) =>
                  jsx(`button`, { class: `hex-obj` + (objTyp === key && !objWahl && !zugTyp ? ` an` : ``), onClick: () => (setObjTyp(objTyp === key && !objWahl && !zugTyp ? null : key), setObjWahl(null), setZugTyp(null), setZugPunkte([]), setZugWahl(null)), children: [jsx(`img`, { src: `karte/obj_${key}.webp`, alt: `` }), jsx(`span`, { children: n })] }, key),
                ),
                ...Object.entries(HEX_ZUEGE).map(([key, t]) =>
                  jsx(`button`, { class: `hex-obj zug` + (zugTyp === key ? ` an` : ``), onClick: () => (setZugTyp(key), setZugPunkte([]), setObjWahl(null), setZugWahl(null)), children: [jsx(`img`, { src: t.bild, alt: `` }), jsx(`span`, { children: `${t.n} ziehen` })] }, `z` + key),
                ),
              ],
            }),
            zugTyp
              ? jsx(`div`, {
                  class: `row`,
                  style: `gap:6px;margin:6px 0;flex-wrap:wrap`,
                  children: [
                    jsx(`span`, { class: `small grow`, style: `min-width:100%`, children: zugPunkte.length ? `${zugPunkte.length} Punkt(e) – weitere Felder antippen, um ums Eck zu bauen. Letztes Feld nochmal antippen beendet.` : `Startfeld antippen, dann jedes Feld, an dem die ${HEX_ZUEGE[zugTyp].n} abknickt.` }),
                    jsx(`button`, { class: `btn`, disabled: zugPunkte.length < 2, onClick: zugFertig, children: `Fertig` }),
                    jsx(`button`, { class: `btn ton`, disabled: !zugPunkte.length, onClick: () => setZugPunkte(zugPunkte.slice(0, -1)), children: `Zurück` }),
                    jsx(`button`, { class: `btn ton`, onClick: () => (setZugPunkte([]), setZugTyp(null)), children: `Abbrechen` }),
                  ],
                })
              : zugWahl && zuege[zugWahl]
              ? jsx(`div`, {
                  class: `row`,
                  style: `gap:6px;margin:6px 0`,
                  children: [
                    jsx(`span`, { class: `small grow`, children: `${HEX_ZUEGE[zuege[zugWahl].typ]?.n ?? `Linie`} gewählt.` }),
                    jsx(`button`, { class: `btn ton`, onClick: () => (karteSchreiben(`karte/zuege/${zugWahl}`, null), setZugWahl(null)), children: `Entfernen` }),
                  ],
                })
              : objWahl && objekte[objWahl]
              ? jsx(`div`, {
                  class: `row`,
                  style: `gap:6px;margin:6px 0`,
                  children: [
                    jsx(`span`, { class: `small grow`, children: `Ziehen oder Zielfeld antippen zum Verschieben.` }),
                    jsx(`button`, { class: `btn ton`, onClick: () => karteSchreiben(`karte/objekte/${objWahl}/dreh`, ((objekte[objWahl].dreh || 0) + 30) % 360), children: mz(`↻ Drehen`) }),
                    jsx(`button`, { class: `btn ton`, onClick: () => (karteSchreiben(`karte/objekte/${objWahl}`, null), setObjWahl(null)), children: `Entfernen` }),
                  ],
                })
              : jsx(`div`, {
                  class: `row`,
                  style: `gap:6px;margin:6px 0;align-items:center`,
                  children: [
                    jsx(`span`, {
                      class: `small muted grow`,
                      children: objTyp
                        ? `Feld antippen setzt: ${HEX_OBJEKTE.find((x) => x[0] === objTyp)?.[1]}.${HEX_IN_MAUER.includes(objTyp) ? ` Auf eine Mauer tippen setzt es in die Mauer ein.` : ``} Nochmal auf das Objekt oben tippen hebt die Auswahl auf.`
                        : `Objekt oben wählen und Feld antippen. Gesetzte Objekte lassen sich mit dem Finger verschieben; antippen zum Drehen oder Entfernen.`,
                    }),
                  ],
                }),
          ],
        }),
      meister &&
        modus === `freihand` &&
        jsx(`div`, {
          class: `hex-palette`,
          children: [
            ...HEX_STIFT.map((f) => jsx(`button`, { class: `marken-farbe` + (stift.f === f ? ` an` : ``), style: { background: f }, "aria-label": FARB_NAMEN[f] ?? `Farbe`, onClick: () => setStift({ ...stift, f }) }, f)),
            jsx(`label`, {
              class: `marken-regler`,
              style: `grid-column:1/-1;width:100%`,
              children: [
                jsx(`span`, { children: `Dicke` }),
                jsx(`input`, { type: `range`, min: 0.05, max: 1, step: 0.05, value: stift.d, onInput: (e) => setStift({ ...stift, d: +e.target.value }) }),
                jsx(`b`, { children: Math.round(stift.d * 20) }),
              ],
            }),
            striche.length > 0 && jsx(`button`, { class: `btn ton`, onClick: () => karteSchreiben(`karte/striche/${striche[striche.length - 1][0]}`, null), children: mz(`↶ Letzten Strich`) }),
            striche.length > 0 && jsx(`button`, { class: `btn ton`, onClick: () => karteSchreiben(`karte/striche`, null), children: `Alle Striche löschen` }),
          ],
        }),
      meister &&
        modus === `figuren` &&
        jsx(`div`, {
          class: `small muted`,
          style: `margin:6px 2px`,
          children: wahl
            ? `${wahl.art === `spieler` ? mitglieder?.[wahl.id]?.held : gegner[wahl.id]?.name} gewählt – tippe das Zielfeld.`
            : `Leeres Feld antippen: neuer Gegner. Figur antippen: auswählen, dann Zielfeld tippen.`,
        }),
      !meister &&
        modus === `marker` &&
        jsx(`div`, {
          children: [
            meineBegl.length > 0 &&
              jsx(`div`, {
                class: `chips`,
                style: `margin:6px 0 0`,
                role: `group`,
                "aria-label": `Wen setzen`,
                children: [jsx(`button`, { class: `chip` + (!setzeWen ? ` on` : ``), onClick: () => setSetzeWen(null), children: mitglieder?.[s.heldId]?.held ?? `Held` }), ...meineBegl.map((b) => jsx(`button`, { class: `chip` + (setzeWen === b.id ? ` on` : ``), onClick: () => setSetzeWen(b.id), children: mz(`🐾 ${b.n}`) }, b.id))],
              }),
            jsx(`div`, { class: `small muted`, style: `margin:6px 2px`, children: setzeWen ? `Tippe ein Feld, um ${meineBegl.find((b) => b.id === setzeWen)?.n ?? `den Begleiter`} zu setzen.` : eigen ? `Tippe ein Feld, um deinen Marker zu verschieben.` : `Tippe ein Feld, um deinen Marker zu setzen.` }),
          ],
        }),
      modus === `messen` && jsx(`div`, { class: `small muted`, style: `margin:6px 2px`, children: `Zwei Felder antippen: zeigt den Abstand in Schritt.` }),
      dranName &&
        jsx(`div`, { class: `hex-zug`, role: `status`, children: [jsx(`span`, { children: `KR ${kampfK.kr || 1}` }), ` Am Zug: `, jsx(`b`, { children: dranName })] }),
      jsx(`div`, {
        class: `hex-buehne`,
        children: [
          jsx(`svg`, {
            ref: svg,
            class: `hex-svg`,
            viewBox: `${v.x} ${v.y} ${v.b} ${v.h}`,
            preserveAspectRatio: `xMidYMid meet`,
            onPointerDown: runter,
            onPointerMove: zug,
            onPointerUp: hoch,
            onPointerCancel: hoch,
            onWheel: (e) => (e.preventDefault(), zoomen(e.deltaY < 0 ? 1.15 : 1 / 1.15, welt2(e))),
            children: [
              jsx(`rect`, { x: welt.x, y: welt.y, width: welt.b, height: welt.h, class: `hex-grund` }),
              k.bild?.daten && jsx(`image`, { href: k.bild.daten, x: k.bild.x, y: k.bild.y, width: k.bild.b, opacity: k.bild.o ?? 1, preserveAspectRatio: `xMinYMin meet` }),
              jsx(`defs`, {
                children: [
                  jsx(`mask`, {
                    id: `hex-mauerloch`,
                    maskUnits: `userSpaceOnUse`,
                    x: welt.x - 5,
                    y: welt.y - 5,
                    width: welt.b + 10,
                    height: welt.h + 10,
                    children: [
                      jsx(`rect`, { x: welt.x - 5, y: welt.y - 5, width: welt.b + 10, height: welt.h + 10, fill: `#fff` }),
                      ...Object.entries(objekte).map(([id, o]) => {
                        let t = o && o.x != null && HEX_OBJEKTE.find((x) => x[0] === o.typ);
                        if (!t) return null;
                        let b = t[2] * 0.86,
                          hh = HEX_ZUEGE.mauer.h + 0.4;
                        return jsx(`rect`, { x: o.x - b / 2, y: o.y - hh / 2, width: b, height: hh, fill: `#000`, transform: `rotate(${o.dreh || 0} ${o.x} ${o.y})` }, id);
                      }),
                    ],
                  }),
                  ...Object.entries(HEX_ZUEGE).map(([g, t]) => jsx(`pattern`, { id: `zg-${g}`, patternUnits: `userSpaceOnUse`, x: 0, y: -t.h / 2, width: t.w, height: t.h, children: jsx(`image`, { href: t.bild, width: t.w, height: t.h, preserveAspectRatio: `none` }) }, `zg` + g)),
                  ...Object.entries(HEX_TEXTUR).filter(([g]) => Object.values(felder).includes(g)).map(([g, url]) =>
                  jsx(`pattern`, { id: `hxt-` + g, patternUnits: `userSpaceOnUse`, x: 0, y: 0, width: HEX_TEX_G[g] ?? HEX_TEX_GROESSE, height: HEX_TEX_G[g] ?? HEX_TEX_GROESSE, children: jsx(`image`, { href: url, x: 0, y: 0, width: HEX_TEX_G[g] ?? HEX_TEX_GROESSE, height: HEX_TEX_G[g] ?? HEX_TEX_GROESSE, preserveAspectRatio: `none` }) }, g),
                ),
                ],
              }),
              // 1.75: Gelände je Art als eine Fläche mit ausgefranster, weicher Kante – Nachbargelände greifen ineinander
              jsx(HexGelaende, { felder, welt, bild: !!k.bild, weich: (k.uebergang ?? `weich`) !== `hart` }),
              jsx(`g`, {
                class: `hex-raster-g`,
                style: { opacity: k.rasterO ?? 1 },
                children:
                  (k.rasterArt ?? `fein`) === `aus`
                    ? []
                    : k.rasterArt === `punkte`
                      ? [jsx(`path`, { d: hexPunkte(k.spalten || 20, k.zeilen || 15), class: `hex-raster-punkt-hof` }), jsx(`path`, { d: hexPunkte(k.spalten || 20, k.zeilen || 15), class: `hex-raster-punkt` })]
                      : k.rasterArt === `kraeftig`
                        ? [jsx(`path`, { d: raster, class: `hex-raster-dunkel` }), jsx(`path`, { d: raster, class: `hex-raster` })]
                        : [jsx(`path`, { d: raster, class: `hex-raster-hauch` }), jsx(`path`, { d: raster, class: `hex-raster-tusche` })],
              }),
              jsx(`g`, {
                class: `hex-zuege`,
                mask: Object.values(objekte).some((o) => o && o.x != null) ? `url(#hex-mauerloch)` : undefined,
                children: [
                  ...Object.entries(zuege).map(([id, z]) => z && jsx(ZugZeichnung, { z, gewaehlt: zugWahl === id }, id)),
                  zugTyp && zugPunkte.length > 0 && jsx(ZugZeichnung, { z: { typ: zugTyp, p: zugPunkte }, entwurf: !0 }),
                ],
              }),
              jsx(`g`, {
                class: `hex-objekte`,
                children: Object.entries(objekte).map(([id, o]) => {
                  let t = o && HEX_OBJEKTE.find((x) => x[0] === o.typ);
                  if (!t) return null;
                  let zieht = ziehObj && ziehObj.id === id,
                    [x, y] = zieht ? [ziehObj.x, ziehObj.y] : o.x != null ? [o.x, o.y] : hexMitte(o.c, o.r);
                  return jsx(`g`, {
                    class: zieht ? `hex-obj-zieht` : undefined,
                    transform: `rotate(${o.dreh || 0} ${x} ${y})`,
                    children: [
                      jsx(`image`, { href: `karte/obj_${o.typ}.webp`, x: x - t[2] / 2, y: y - t[3] / 2, width: t[2], height: t[3], preserveAspectRatio: `none` }),
                      objWahl === id && jsx(`rect`, { x: x - t[2] / 2, y: y - t[3] / 2, width: t[2], height: t[3], fill: `none`, stroke: `#ffd54a`, "stroke-width": 0.08, "stroke-dasharray": `0.2 0.12` }),
                    ],
                  }, id);
                }),
              }),
              ...striche.map(([key, st]) =>
                jsx(`polyline`, { points: (st.p || ``).replace(/ /g, ` `), fill: `none`, stroke: st.f, "stroke-width": st.d, "stroke-linecap": `round`, "stroke-linejoin": `round` }, key),
              ),
              live && jsx(`polyline`, { points: live.map((p) => p.join(`,`)).join(` `), fill: `none`, stroke: stift.f, "stroke-width": stift.d, "stroke-linecap": `round`, "stroke-linejoin": `round` }),
              mass?.a &&
                jsx(`g`, {
                  class: `hex-mass`,
                  children: [
                    jsx(`polygon`, { points: hexEcken(mass.a[0], mass.a[1], 0.9).map((p) => p.join(`,`)).join(` `) }),
                    mass.b && jsx(`polygon`, { points: hexEcken(mass.b[0], mass.b[1], 0.9).map((p) => p.join(`,`)).join(` `) }),
                    mass.b && jsx(`line`, { x1: hexMitte(...mass.a)[0], y1: hexMitte(...mass.a)[1], x2: hexMitte(...mass.b)[0], y2: hexMitte(...mass.b)[1] }),
                  ],
                }),
              ...Object.entries(gegner).map(([id, g]) => g && token(`g` + id, [g.c, g.r], `#c62828`, hexKuerzel(g.name).slice(0, 2), g.name, wahl?.id === id, !0, !!dranName && dranArt === `gegner` && g.name === dranName)),
              ...Object.entries(marker).map(
                ([id, m]) => m && heldToken(id, [m.c, m.r], mitglieder?.[id], hexFarbeFuer(id, ids), wahl?.id === id || (!meister && id === s.heldId && modus === `marker`), kampfK?.aktiv && kampfK.dran === id),
              ),
              ...Object.entries(bmarker).flatMap(([h, bl]) =>
                Object.entries(bl ?? {}).map(([b, m]) => m && token(`b${h}${b}`, [m.c, m.r], hexFarbeFuer(h, ids), hexKuerzel(beglName(h, b)).slice(0, 2), `${beglName(h, b)} (${mitglieder?.[h]?.held ?? `?`})`, wahl?.id === `${h}/${b}` || (!meister && h === s.heldId && setzeWen === b && modus === `marker`), !1, !1, !0)),
              ),
              ...aktivePings.map(([id, p]) => {
                let [x, y] = hexMitte(p.c, p.r),
                  f = id === `meister` ? `#ff1744` : hexFarbeFuer(id, ids);
                return jsx(`g`, { class: `hex-ping`, children: [jsx(`circle`, { cx: x, cy: y, r: 1, stroke: f }), jsx(`circle`, { cx: x, cy: y, r: 1, stroke: f, class: `zwei` })] }, `p` + id + p.t);
              }),
            ],
          }),
          hinweis && jsx(`div`, { class: `hex-hinweis`, children: hinweis.txt }),
          jsx(`div`, {
            class: `hex-zoom`,
            children: [
              jsx(`button`, { "aria-label": `vergrößern`, onClick: () => zoomen(1.4), children: `+` }),
              jsx(`button`, { "aria-label": `verkleinern`, onClick: () => zoomen(1 / 1.4), children: `−` }),
              jsx(`button`, { "aria-label": `ganze Karte`, title: `ganze Karte`, onClick: () => setView(ganz), children: `⤢` }),
              eigen && jsx(`button`, { "aria-label": `zu meinem Marker`, title: `zu meinem Marker`, onClick: () => setView(hexStartAnsicht(welt, eigen)), children: mz(`◎`) }),
            ],
          }),
        ],
      }),
      jsx(`div`, {
        class: `hex-legende small`,
        children: [
          ...ids.map((id) =>
            jsx(`span`, { class: `marken-name`, children: [jsx(`i`, { style: { background: hexFarbeFuer(id, ids) } }), mitglieder[id]?.held || `?`, marker[id] ? `` : ` (kein Marker)`] }, id),
          ),
          ...Object.entries(gegner).map(([id, g]) =>
            g && jsx(`span`, { class: `marken-name`, children: [jsx(`i`, { style: { background: `#c62828` } }), g.name] }, id),
          ),
        ],
      }),
      meister &&
        wahl &&
        jsx(`div`, {
          class: `row`,
          style: `gap:6px;margin-top:8px`,
          children:
            wahl.art === `gegner`
              ? [
                  jsx(`input`, {
                    class: `f grow`,
                    value: gegner[wahl.id]?.name || ``,
                    "aria-label": `Name des Gegners`,
                    onChange: (e) => karteSchreiben(`karte/gegner/${wahl.id}/name`, e.target.value || `Gegner`),
                  }),
                  jsx(`button`, { class: `btn ton`, onClick: () => (karteSchreiben(`karte/gegner/${wahl.id}`, null), setWahl(null)), children: `Entfernen` }),
                ]
              : [jsx(`button`, { class: `btn ton grow`, onClick: () => (karteSchreiben(`kartemarker/${wahl.id}`, null), setWahl(null)), children: `Marker vom Feld nehmen` })],
        }),
      meister &&
        jsx(`button`, { class: `btn ton block`, style: `margin-top:10px`, onClick: () => setEinst(!einst), children: einst ? `Karteneinstellungen schließen` : `Karteneinstellungen` }),
      meister && einst && jsx(KarteEinstellungen, { k }),
    ],
  });
}

function KarteEinstellungen({ k }) {
  let [allesWeg, setAllesWeg] = useState(null);
  let w = hexWelt(k),
    b = k.bild,
    setze = (p, v) => karteSchreiben(`karte/${p}`, v),
    // 1.81: beim Verkleinern Figuren, Objekte und Linien ins Raster holen, Gelände außerhalb entfernen
    groesse = (p, v) => {
      let sp = p === `spalten` ? v : k.spalten,
        ze = p === `zeilen` ? v : k.zeilen,
        drin = (c, r) => c < sp && r < ze,
        klemm = ([c, r]) => [Math.min(c, sp - 1), Math.min(r, ze - 1)];
      setze(p, v);
      if (v >= (k[p] ?? 0)) return;
      for (let key of Object.keys(k.felder ?? {})) {
        let [c, r] = key.split(`,`).map(Number);
        drin(c, r) || setze(`felder/${key}`, null);
      }
      for (let [id, g] of Object.entries(k.gegner ?? {})) g && !drin(g.c, g.r) && setze(`gegner/${id}`, { ...g, ...Object.fromEntries([[`c`, klemm([g.c, g.r])[0]], [`r`, klemm([g.c, g.r])[1]]]) });
      for (let [id, o] of Object.entries(k.objekte ?? {})) {
        if (!o || drin(o.c, o.r)) continue;
        let { x, y, ...rest } = o,
          [c, r] = klemm([o.c, o.r]);
        setze(`objekte/${id}`, { ...rest, c, r });
      }
      for (let [id, z] of Object.entries(k.zuege ?? {})) z && z.p?.some(([c, r]) => !drin(c, r)) && setze(`zuege/${id}`, { ...z, p: z.p.map(klemm) });
    };
  return jsx(`div`, {
    class: `hex-einst`,
    children: [
      jsx(`label`, { class: `fl`, children: `Name` }),
      jsx(`input`, { class: `f`, value: k.titel || ``, onChange: (e) => setze(`titel`, e.target.value) }),
      jsx(`div`, {
        class: `row`,
        style: `gap:10px`,
        children: [
          jsx(`div`, { class: `grow`, children: [jsx(`label`, { class: `fl`, children: `Breite` }), jsx(Zaehler, { value: k.spalten, onChange: (v) => groesse(`spalten`, v), min: 6, max: 60 })] }),
          jsx(`div`, { class: `grow`, children: [jsx(`label`, { class: `fl`, children: `Höhe` }), jsx(Zaehler, { value: k.zeilen, onChange: (v) => groesse(`zeilen`, v), min: 4, max: 60 })] }),
        ],
      }),
      jsx(`label`, { class: `fl`, style: `margin-top:10px`, children: `Raster` }),
      jsx(G, { value: k.rasterArt ?? `fein`, options: [[`fein`, `Fein`], [`punkte`, `Punkte`], [`kraeftig`, `Kräftig`], [`aus`, `Aus`]], onChange: (v) => setze(`rasterArt`, v) }),
      jsx(`label`, { class: `fl`, style: `margin-top:10px`, children: `Geländeübergang` }),
      jsx(G, { value: k.uebergang ?? `weich`, options: [[`weich`, `Weich`], [`hart`, `Kanten`]], onChange: (v) => setze(`uebergang`, v) }),
      jsx(`label`, {
        class: `marken-regler`,
        style: `margin-top:8px`,
        children: [
          jsx(`span`, { children: `Deckkraft` }),
          jsx(`input`, { type: `range`, min: 0.2, max: 1, step: 0.05, value: k.rasterO ?? 1, "aria-label": `Deckkraft des Rasters`, onChange: (e) => setze(`rasterO`, +e.target.value) }),
          jsx(`b`, { children: `${Math.round((k.rasterO ?? 1) * 100)} %` }),
        ],
      }),
      b &&
        jsx(Fragment, {
          children: [
            jsx(`div`, { class: `small muted`, style: `margin-top:10px`, children: `Kartenbild am Raster ausrichten:` }),
            [
              [`Größe`, `b`, w.b * 0.3, w.b * 3, w.b / 200],
              [`Links/Rechts`, `x`, w.x - w.b, w.x + w.b, w.b / 400],
              [`Hoch/Runter`, `y`, w.y - w.h, w.y + w.h, w.h / 400],
              [`Deckkraft`, `o`, 0.2, 1, 0.05],
            ].map(([n, key, min, max, step]) =>
              jsx(`label`, {
                class: `marken-regler`,
                children: [
                  jsx(`span`, { children: n }),
                  jsx(`input`, { type: `range`, min, max, step, value: b[key] ?? 1, onChange: (e) => setze(`bild/${key}`, +e.target.value) }),
                  jsx(`b`, { children: key === `o` ? `${Math.round((b.o ?? 1) * 100)} %` : `` }),
                ],
              }, key),
            ),
            jsx(`button`, { class: `btn ton block`, style: `margin-top:6px`, onClick: () => setze(`bild`, null), children: `Kartenbild entfernen` }),
          ],
        }),
      !b &&
        jsx(`label`, {
          class: `btn ton block`,
          style: `margin-top:10px;text-align:center;display:block`,
          children: [
            `Kartenbild hinzufügen`,
            jsx(`input`, {
              type: `file`,
              accept: `image/*`,
              style: `display:none`,
              onChange: async (e) => {
                let f = e.target.files?.[0];
                if (!f) return;
                try {
                  setze(`bild`, { daten: await bildVerkleinern(f), x: w.x, y: w.y, b: w.b, o: 1 });
                } catch (t) {
                  zeigeMeldung(t.message, !1);
                }
              },
            }),
          ],
        }),
      // 1.75: jede Sammel-Löschung fragt einmal nach; 1.76.1: kompakt als 2×2-Raster, Knopf nur aktiv, wenn es etwas zu löschen gibt
      jsx(`div`, {
        class: `karte-aufraeumen`,
        children: [
          ...[
            [`felder`, `Gelände leeren`, `Ja, Gelände leeren`, `Gelände geleert`, () => setze(`felder`, null), Object.keys(k.felder ?? {}).length > 0],
            [
              `marker`,
              `Alle Marker entfernen`,
              `Ja, alle Marker entfernen`,
              `Alle Marker entfernt`,
              () => (karteKinderLoeschen(`kartemarker`), karteKinderLoeschen(`begleitermarker`), karteSchreiben(`karte/gegner`, null)),
              [partyDaten.value?.kartemarker, partyDaten.value?.begleitermarker, k.gegner].some((m) => Object.values(m ?? {}).some(Boolean)),
            ],
            [`objekte`, `Alle Objekte löschen`, `Ja, alle Objekte löschen`, `Alle Objekte entfernt`, () => (karteSchreiben(`karte/objekte`, null), karteSchreiben(`karte/zuege`, null)), Object.values(k.objekte ?? {}).some(Boolean) || Object.values(k.zuege ?? {}).some(Boolean)],
            // 1.81: Karte beenden löscht alles – deshalb ebenfalls mit Rückfrage
            [`ende`, `Karte beenden (für alle)`, `Ja, Karte für alle beenden`, `Karte beendet`, () => karteBeenden(), !0, `color:var(--bad)`],
          ].map(([key, n, ja, ok, tun, moeglich, stil]) =>
            allesWeg === key
              ? jsx(`div`, {
                  class: `karte-frage`,
                  children: [
                    jsx(`button`, { class: `btn klein grow`, style: `background:#b3261e;color:#fff`, onClick: () => (tun(), setAllesWeg(null), zeigeMeldung(ok, !1, `info`)), children: ja }),
                    jsx(`button`, { class: `btn ton klein`, onClick: () => setAllesWeg(null), children: `Abbrechen` }),
                  ],
                }, key)
              : jsx(`button`, { class: `btn ton klein`, style: stil, disabled: !moeglich, onClick: () => setAllesWeg(key), children: n }, key),
          ),
        ],
      }),
    ],
  });
}

export {
  HexGelaende,
  hexMitte,
  hexEcken,
  hexAusPunkt,
  hexAbstand,
  zugSegmente,
  zugGehrung,
  zugEcke,
  ZugZeichnung,
  zugAufMauer,
  zugAbstand,
  hexStartAnsicht,
  hexWelt,
  hexFarbeFuer,
  nHelden,
  anHelden,
  mitHelden,
  hexKuerzel,
  karteSchreiben,
  karteBeenden,
  karteKinderLoeschen,
  KarteNeu,
  Hexkarte,
  HexkarteAnsicht,
  KarteEinstellungen,
};
