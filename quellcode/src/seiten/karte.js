import { reitet as reitetJetzt } from '../kern/reiter.js';
// Herdfeuer – Oberfläche: karte (seit 1.93.4 aus app.js ausgelagert)
import { Zeichen, mz } from '../zeichen.js';
import { gegnerWesen } from '../kern/gegner.js';
import { bewegenBuchen, imKampf } from '../kern/aktionen.js';
import { flaecheAktiv, fuellFelder, karteDaten, karteMerken, karteSchreiben, karteTun, karteVergessen, karteVor, karteZurueck, karten, kartenLaden, kartenOnline, nebelSetzen, nebelVerdeckt, verlaufLeeren, verlaufStand } from './kartenwerk.js';
import {
  FARB_NAMEN,
  aktHeld,
  heldAendern,
  heldWerte,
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
  partySitzung,
  useEffect,
  useRef,
  useState,
  notizOffen,
  versionVergleich,
  zeigeMeldung,
  sheetSchliessen,
  sheetZurueck,
} from '../app.js';
import {
  G,
  Zaehler,
  InfoI,
  Sheet,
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

// 1.153: Abstand eines Punkts zu einer gezeichneten Linie (für den Radierer)
function strichAbstand(st, [x, y]) {
  let p = String(st.p || ``).split(` `).map((q) => q.split(`,`).map(Number)),
    best = p.length === 1 ? Math.hypot(p[0][0] - x, p[0][1] - y) : 1 / 0;
  // gefüllte Fläche: auch innen getroffen
  if (st.z && p.length > 2) {
    let innen = !1;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0] && (innen = !innen);
    if (innen) return 0;
  }
  for (let i = 1; i < p.length; i++) {
    let [ax, ay] = p[i - 1],
      dx = p[i][0] - ax,
      dy = p[i][1] - ay,
      t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(ax + t * dx - x, ay + t * dy - y));
  }
  return best;
}
/** Bewegungsweiten einer Figur in Schritt (Bestiarium: „1/25“ = Boden/Flug, „0,5“ möglich), je Wunde −1; leer ohne Angabe */
function gsListe(gs, wunden = 0) {
  let l = (String(gs ?? ``).match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => Number(x.replace(`,`, `.`)));
  return [...new Set(l.map((x) => (wunden && x > 1 ? Math.max(1, x - wunden) : x)))];
}

function hexStartAnsicht(welt, m) {
  // 1.164: am Handy näher heran, damit Figuren und Namen lesbar sind
  let b = Math.min(welt.b + 1, (innerWidth < 600 ? 8 : 13) * HEX_S3),
    h = b * 1.25,
    [cx, cy] = m ? hexMitte(m.c, m.r) : [welt.x + welt.b / 2, welt.y + welt.h / 2],
    lim = (v, a, l, L) => (L <= l ? a + (L - l) / 2 : Math.min(Math.max(v, a), a + L - l)),
    x = lim(cx - b / 2, welt.x - 0.5, b, welt.b + 1),
    y = lim(cy - h / 2, welt.y - 0.5, h, welt.h + 1);
  // die Figur soll nicht hinter der Werkzeugleiste am unteren Rand liegen
  m && cy > y + h * 0.55 && (y = cy - h * 0.45);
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

function karteBeenden() {
  verlaufLeeren();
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
    [zeigen, setZeigen] = useState(!0),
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
      zeigen || (k.verdeckt = !0);
      verlaufLeeren();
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
        style: `gap:4px 10px;flex-wrap:wrap`,
        children: [
          jsx(`div`, { class: `grow`, style: `flex-basis:160px`, children: [jsx(`label`, { class: `fl`, children: `Breite (Felder)` }), jsx(Zaehler, { value: sp, onChange: setSp, min: 6, max: 60 })] }),
          jsx(`div`, { class: `grow`, style: `flex-basis:160px`, children: [jsx(`label`, { class: `fl`, children: bild ? `Höhe: passt sich an` : `Höhe (Felder)` }), !bild && jsx(Zaehler, { value: ze, onChange: setZe, min: 4, max: 60 })] }),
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
      jsx(`label`, { class: `fl`, style: `margin-top:12px`, children: `Spieler sehen die Karte` }),
      jsx(G, { value: zeigen ? `an` : `aus`, options: [[`an`, `Ja`], [`aus`, `Erst nach Freigabe`]], onChange: (v) => setZeigen(v === `an`) }),
      jsx(`button`, { class: `btn block`, style: `margin-top:14px`, onClick: anlegen, children: zeigen ? `Karte erstellen und teilen` : `Karte verdeckt erstellen` }),
      jsx(GespeicherteKarten, {}),
    ],
  });
}

function Hexkarte({ mitglieder }) {
  let s = partySitzung.value,
    d = karteDaten(),
    k = d?.karte,
    meister = istMeister.value;
  if (!k?.aktiv || (k.verdeckt && !meister)) return meister ? jsx(KarteNeu, {}) : jsx(`div`, { class: `card leer`, children: `Der Meister hat noch keine Karte geteilt.` });
  return jsx(HexkarteAnsicht, { k, d, s, meister, mitglieder });
}

function HexkarteAnsicht({ k, d, s, meister, mitglieder }) {
  let welt = hexWelt(k),
    svg = useRef(null),
    [view, setView] = useState(null),
    startFest = useRef(null),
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
    [radierer, setRadierer] = useState(!1),
    // 1.159: Linien umfärben, geschlossene Flächen, Gelände füllen, Zauberflächen
    [faerben, setFaerben] = useState(!1),
    [flaeche, setFlaeche] = useState(!1),
    [fuellen, setFuellen] = useState(!1),
    [zf, setZf] = useState({ n: ``, rad: 2, f: `#ff1744`, kr: 0 }),
    [zfWahl, setZfWahl] = useState(null),
    [radPunkt, setRadPunkt] = useState(null),
    [pinsel, setPinsel] = useState(0),
    [nebelArt, setNebelArt] = useState(`auf`),
    [entwurf, setEntwurf] = useState(null),
    [setzen, setSetzen] = useState(null),
    [ziehFig, setZiehFig] = useState(null),
    [zu, setZu] = useState(!1),
    [frage, setFrage] = useState(null),
    [gsWahl, setGsWahl] = useState({}),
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
    felder = entwurf?.art === `felder` ? entwurf.wert ?? {} : (k.felder ?? {}),
    nebel = entwurf?.art === `nebel` ? entwurf.wert : k.nebel,
    imNebel = (c, r) => nebelVerdeckt(nebel, c, r),
    // 1.153: Figuren hängen an den Gegnern der Kampfliste (k = Kennung im Kampf)
    kampfG = kampfK?.aktiv ? (kampfK.gegner ?? {}) : {},
    figur = (g) => {
      let q = g?.k ? kampfG[g.k] : null;
      return { q, name: q?.name ?? g?.name ?? `Gegner`, dran: !!kampfK?.aktiv && !!kampfK.dran && (g?.k ? kampfK.dran === g.k : dranArt === `gegner` && !!dranName && g?.name === dranName) };
    },
    ungesetzt = Object.entries(kampfG).filter(([id, g]) => g && !g.aus && !Object.values(gegner).some((x) => x?.k === id)),
    objekte = k.objekte ?? {},
    zuege = k.zuege ?? {},
    zugFertig = () => {
      zugPunkte.length >= 2 && karteTun([[`karte/zuege/z${Date.now().toString(36)}`, { typ: zugTyp, p: zugPunkte }]]);
      (setZugPunkte([]), setZugTyp(null));
    },
    ganz = { x: welt.x - 0.5, y: welt.y - 0.5, b: welt.b + 1, h: welt.h + 1 },
    // 1.153: Die Karte bleibt immer im Bild – höchstens 40 % der Fläche dürfen daneben leer sein (Platz für die Werkzeuge)
    begrenzt = (n) => {
      let el = svg.current?.getBoundingClientRect();
      if (!el?.width || !el.height) return n;
      let sk = Math.max(n.b / el.width, n.h / el.height),
        eng = (mitte, sicht, a, l) => {
          let x = mitte - sicht / 2,
            lo = a - sicht * 0.4,
            hi = a + l - sicht * 0.6;
          return Math.min(Math.max(x, Math.min(lo, hi)), Math.max(lo, hi)) + sicht / 2;
        };
      return { ...n, x: eng(n.x + n.b / 2, sk * el.width, welt.x, welt.b) - n.b / 2, y: eng(n.y + n.h / 2, sk * el.height, welt.y, welt.h) - n.h / 2 };
    },
    setAnsicht = (n) => setView(begrenzt(n)),
    maxB = Math.max(welt.b, welt.h * 0.8) * 1.3,
    // der Meister sieht zuerst die Mitte aller Figuren
    startMarke = (() => {
      if (s.heldId) return (d?.kartemarker ?? {})[s.heldId] ?? null;
      let l = [...Object.values(marker), ...Object.values(gegner)].filter((x) => x && Number.isFinite(x.c));
      if (startFest.current?.t === k.t) return startFest.current.m;
      let m = l.length ? { c: Math.round(l.reduce((a, x) => a + x.c, 0) / l.length), r: Math.round(l.reduce((a, x) => a + x.r, 0) / l.length) } : null;
      // einmal je Karte, sonst springt die Ansicht mit jeder neuen Figur
      startFest.current = { t: k.t, m };
      return m;
    })(),
    v = view ?? hexStartAnsicht(welt, startMarke),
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
        nb = Math.min(maxB, Math.max(4, v.b / f)),
        g = nb / v.b;
      setAnsicht({ x: c[0] - (c[0] - v.x) * g, y: c[1] - (c[1] - v.y) * g, b: nb, h: v.h * g });
    },
    tokenBei = (cr) => {
      for (let [id, m] of Object.entries(marker)) if (m && m.c === cr[0] && m.r === cr[1]) return { art: `spieler`, id };
      for (let [h, bl] of Object.entries(bmarker)) for (let [b, m] of Object.entries(bl ?? {})) if (m && m.c === cr[0] && m.r === cr[1]) return { art: `begleiter`, id: `${h}/${b}` };
      for (let [id, g] of Object.entries(gegner)) if (g && g.c === cr[0] && g.r === cr[1]) return { art: `gegner`, id };
      return null;
    },
    zeigen = (txt) => (setHinweis({ txt, t: Date.now() }), setTimeout(() => setHinweis((h) => (h && Date.now() - h.t >= 2900 ? null : h)), 3000)),
    // Rückgängig gibt es nur für den Meister; Spieler setzen allein ihre eigenen Marker
    schreib = (l, gruppe) => (meister ? karteTun(l, gruppe) : l.forEach(([p, w]) => karteSchreiben(p, w))),
    bewegeGegner = (id, cr) => {
      let g = gegner[id];
      g && (schreib([[`karte/gegner/${id}`, { ...g, c: cr[0], r: cr[1] }]]), zeigen(`${figur(g).name}: ${hexAbstand([g.c, g.r], cr)} Schritt`));
    },
    bewege = (t, cr) => (t.art === `spieler` ? bewegeSpieler(t.id, cr) : t.art === `begleiter` ? bewegeBegleiter(t.id, cr) : bewegeGegner(t.id, cr)),
    bewegeBegleiter = (hb, cr) => {
      let [h, b] = hb.split(`/`),
        alt = bmarker[h]?.[b],
        dist = alt ? hexAbstand([alt.c, alt.r], cr) : null;
      (schreib([[`begleitermarker/${h}/${b}`, { c: cr[0], r: cr[1], t: Date.now() }]]), dist !== null && zeigen(`${beglName(h, b)}: ${dist} Schritt`));
    },
    bewegeSpieler = (id, cr) => {
      let alt = marker[id],
        dist = alt ? hexAbstand([alt.c, alt.r], cr) : null;
      (schreib([[`kartemarker/${id}`, { c: cr[0], r: cr[1], t: Date.now() }]]),
        !meister && dist > 0 && aktHeld.value?.id === id && d?.kampf?.aktiv && imKampf(aktHeld.value) && !reitetJetzt(aktHeld.value) && heldAendern((h) => bewegenBuchen(h, dist, heldWerte.value.gs), { art: `Kampf`, text: `Bewegen auf der Karte: ${dist} Schritt` }),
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
        return setMass({ ...mass, b: cr });
      }
      if (!imRaster(cr)) return;
      if (modus === `zauber` && meister) {
        let da = flaechen.filter(([, f]) => hexAbstand([f.c, f.r], cr) <= f.rad).sort((a, b) => hexAbstand([a[1].c, a[1].r], cr) - hexAbstand([b[1].c, b[1].r], cr))[0];
        if (zfWahl && k.flaechen?.[zfWahl]) return da?.[0] === zfWahl ? setZfWahl(null) : (karteTun([[`karte/flaechen/${zfWahl}`, { ...k.flaechen[zfWahl], c: cr[0], r: cr[1] }]]), setZfWahl(null));
        if (da) return setZfWahl(da[0]);
        let id = `f${Date.now().toString(36)}`;
        // abgelaufene gleich mit wegräumen
        return karteTun([...Object.entries(k.flaechen ?? {}).filter(([, f]) => f && !flaecheAktiv(f, kampfK)).map(([x]) => [`karte/flaechen/${x}`, null]), [`karte/flaechen/${id}`, { n: zf.n.trim() || `Zauber`, rad: zf.rad, f: zf.f, c: cr[0], r: cr[1], ...(zf.kr && kampfK?.aktiv ? { bis: (kampfK.kr || 1) + zf.kr - 1, kt: kampfK.lage?.t ?? 0 } : {}) }]]);
      }
      if (modus === `objekte` && meister && zugTyp) {
        let l = zugPunkte[zugPunkte.length - 1];
        if (l && l[0] === cr[0] && l[1] === cr[1]) return zugFertig();
        return setZugPunkte([...zugPunkte, cr]);
      }
      if (modus === `objekte` && meister) {
        let da = objektBei(pt),
          platz = (typ, alt) => platzBei(typ, alt, pt);
        if (objWahl && objekte[objWahl] && !(da && da[0] === objWahl)) return (karteTun([[`karte/objekte/${objWahl}`, platzBei(objekte[objWahl].typ, objekte[objWahl], pt)]]), setObjWahl(null));
        // 1.76: Ist oben ein Objekt gewählt, setzt ein Tipp immer ein neues – auch neben/auf ein vorhandenes (Verschieben per Ziehen)
        if (da && !objTyp) return (setZugWahl(null), setObjWahl(objWahl === da[0] ? null : da[0]));
        if (objTyp && HEX_IN_MAUER.includes(objTyp) && zugAufMauer(zuege, pt[0], pt[1])) return (setZugWahl(null), karteTun([[`karte/objekte/o${Date.now().toString(36)}`, platz(objTyp)]]));
        let zt = Object.entries(zuege).find(([, z]) => z && zugAbstand(z, pt[0], pt[1]) < HEX_ZUEGE[z.typ]?.h / 2);
        if (zt && (!objTyp || zugWahl)) return (setObjWahl(null), setZugWahl(zugWahl === zt[0] ? null : zt[0]));
        setZugWahl(null);
        if (!objTyp) return zt && setZugWahl(zt[0]);
        return karteTun([[`karte/objekte/o${Date.now().toString(36)}`, platz(objTyp)]]);
      }
      if (modus === `marker` && !meister && s.heldId) return setzeWen ? bewegeBegleiter(`${s.heldId}/${setzeWen}`, cr) : bewegeSpieler(s.heldId, cr);
      if (modus === `figuren` && meister) {
        let t = tokenBei(cr);
        if (setzen?.art === `gegner` && !ungesetzt.some(([x]) => x === setzen.id)) return (setSetzen(null), zeigen(`${setzen.name} ist nicht mehr im Kampf.`));
        if (setzen) {
          let { art, id, name } = setzen;
          if (art === `spieler`) bewegeSpieler(id, cr);
          else if (art === `begleiter`) bewegeBegleiter(id, cr);
          else schreib([[`karte/gegner/g${Date.now().toString(36)}`, { name, c: cr[0], r: cr[1], ...(id ? { k: id } : {}) }]]);
          // der nächste Gegner aus dem Kampf ist gleich gewählt
          let rest = art === `gegner` ? ungesetzt.filter(([x]) => x !== id)[0] : null;
          return setSetzen(rest ? { art: `gegner`, id: rest[0], name: rest[1].name } : null);
        }
        if (wahl && !(t && t.id === wahl.id)) return (bewege(wahl, cr), setWahl(null));
        if (t) return setWahl(wahl ? null : t);
        zeigen(`Wähle zuerst eine Figur aus.`);
      }
    },
    // 1.153: Pinsel – Radius 0, 1 oder 2 Felder
    fleck = ([c, r]) => {
      let l = [];
      for (let y = r - pinsel; y <= r + pinsel; y++) for (let x = c - pinsel - 1; x <= c + pinsel + 1; x++) imRaster([x, y]) && hexAbstand([c, r], [x, y]) <= pinsel && l.push(`${x},${y}`);
      return l;
    },
    radR = () => {
      let el = svg.current?.getBoundingClientRect();
      return el?.width ? Math.max(v.b / el.width, v.h / el.height) * 13 : 0.5;
    },
    radiere = (pt) => {
      let g = geste.current,
        von = g.letzter ?? pt,
        rad = radR(),
        n = Math.max(1, Math.ceil(Math.hypot(pt[0] - von[0], pt[1] - von[1]) / rad)),
        spur = Array.from({ length: n }, (_, i) => [von[0] + ((pt[0] - von[0]) * (i + 1)) / n, von[1] + ((pt[1] - von[1]) * (i + 1)) / n]),
        weg = Object.entries(k.striche ?? {}).filter(([id, st]) => st && !g.weg.has(id) && spur.some((q) => strichAbstand(st, q) <= rad + (st.d || 0) / 2));
      g.letzter = pt;
      setRadPunkt([pt[0], pt[1], rad]);
      weg.forEach(([id]) => g.weg.add(id));
      weg.length && karteTun(faerben ? weg.map(([id]) => [`karte/striche/${id}/f`, stift.f]) : weg.map(([id]) => [`karte/striche/${id}`, null]), g.gruppe);
    },
    malen = (pt, start) => {
      let g = geste.current;
      if (!g) return;
      if (modus === `freihand` && radierer) return radiere(pt);
      if (modus === `felder` || modus === `nebel`) {
        let von = g.letzter ?? pt,
          n = Math.max(1, Math.ceil(Math.hypot(pt[0] - von[0], pt[1] - von[1]) / 0.7)),
          l = new Set();
        g.letzter = pt;
        if (modus === `felder` && fuellen) start && imRaster(hexAusPunkt(...pt)) && fuellFelder(k.felder, hexAusPunkt(...pt), k.spalten || 20, k.zeilen || 15).forEach((f) => l.add(f));
        else for (let i = 1; i <= n; i++) fleck(hexAusPunkt(von[0] + ((pt[0] - von[0]) * i) / n, von[1] + ((pt[1] - von[1]) * i) / n)).forEach((f) => l.add(f));
        l = [...l].filter((f) => !g.gemalt.has(f));
        if (!l.length) return;
        l.forEach((f) => g.gemalt.add(f));
        if (modus === `nebel`) g.wert = nebelSetzen(g.wert === void 0 ? k.nebel : g.wert, l, nebelArt === `zu`);
        else {
          g.wert = { ...(g.wert ?? k.felder ?? {}) };
          for (let f of l) gel === `leer` ? delete g.wert[f] : (g.wert[f] = gel);
        }
        setEntwurf({ art: modus, wert: g.wert });
      } else if (modus === `freihand`) {
        start ? (g.punkte = [pt]) : Math.hypot(pt[0] - g.punkte[g.punkte.length - 1][0], pt[1] - g.punkte[g.punkte.length - 1][1]) > 0.08 && g.punkte.push(pt);
        setLive([...g.punkte]);
      }
    },
    malModus = meister && [`felder`, `freihand`, `nebel`].includes(modus);
  let zurueck = () => (zugTyp && zugPunkte.length ? setZugPunkte(zugPunkte.slice(0, -1)) : karteZurueck()),
    zurueckRef = useRef(null);
  zurueckRef.current = zurueck;
  // Zurück-Taste und Escape beenden das Vollbild wie jedes Fenster
  sheetZurueck(voll, () => setVoll(!1));
  useEffect(() => {
    if (!meister) return;
    let f = (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.querySelector(`.sheet`)) return;
      let t = e.key.toLowerCase();
      t === `z` ? (e.preventDefault(), e.shiftKey ? karteVor() : zurueckRef.current()) : t === `y` && (e.preventDefault(), karteVor());
    };
    return (addEventListener(`keydown`, f), () => removeEventListener(`keydown`, f));
  }, [meister]);
  // 1.153: Die Karte endet genau über der unteren Leiste, damit die Werkzeuge immer sichtbar sind
  useEffect(() => {
    let el = svg.current?.parentElement;
    if (!el || voll) return;
    let mess = () => {
        let leiste = document.querySelector(`nav.bottom:not(.weg)`)?.getBoundingClientRect().height ?? 0;
        el.style.setProperty(`--kh`, `${Math.max(300, Math.round(window.innerHeight - (el.getBoundingClientRect().top + window.scrollY) - leiste - 12))}px`);
      },
      ob = new ResizeObserver(mess),
      m = el.closest(`main`);
    mess();
    m && ob.observe(m);
    addEventListener(`resize`, mess);
    return () => (ob.disconnect(), removeEventListener(`resize`, mess));
  }, [voll]);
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
        return (setLive(null), setEntwurf(null), setZiehFig(null), setZiehObj(null), setRadPunkt(null));
      }
      let pt = welt2(ev),
        // 1.72: Objekte per Drag & Drop verschieben (Meister, Objekte-Modus, kein Linienzug aktiv)
        oz = modus === `objekte` && meister && !zugTyp ? objektBei(pt) : null;
      if (oz) return (geste.current = { art: `objekt`, id: oz[0], sx: ev.clientX, sy: ev.clientY, pt, dx: oz[3] - pt[0], dy: oz[4] - pt[1], bewegt: !1 });
      // 1.153: Figuren lassen sich ziehen – der Meister alle, Spieler ihre eigenen
      let ft = ((modus === `figuren` && meister) || (modus === `marker` && !meister)) && tokenBei(hexAusPunkt(pt[0], pt[1]));
      if (ft && (meister || ft.id === s.heldId || (ft.art === `begleiter` && ft.id.startsWith(`${s.heldId}/`)))) return (geste.current = { art: `figur`, t: ft, sx: ev.clientX, sy: ev.clientY, pt, bewegt: !1 });
      geste.current = { art: malModus ? `malen` : `zug`, sx: ev.clientX, sy: ev.clientY, v: { ...v }, pt, bewegt: !1, weg: new Set(), gemalt: new Set(), gruppe: `radieren${Date.now()}` };
      // Radierer: erst beim Wischen oder Loslassen, sonst löscht der Zwei-Finger-Zoom
      malModus && (modus === `freihand` && radierer ? setRadPunkt([pt[0], pt[1], radR()]) : malen(pt, !0));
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
          nb = Math.min(maxB, Math.max(4, g.v.b / f)),
          q = nb / g.v.b;
        return setAnsicht({ x: g.mitte[0] - (g.mitte[0] - g.v.x) * q, y: g.mitte[1] - (g.mitte[1] - g.v.y) * q, b: nb, h: g.v.h * q });
      }
      if (g.art === `malen`) {
        if (modus === `freihand` && radierer && !g.bewegt) {
          if (Math.hypot(ev.clientX - g.sx, ev.clientY - g.sy) < 6) return;
          g.bewegt = !0;
          g.letzter = g.pt;
        }
        return malen(welt2(ev));
      }
      if (g.art === `figur`) {
        if (!g.bewegt && Math.hypot(ev.clientX - g.sx, ev.clientY - g.sy) < 8) return;
        g.bewegt = !0;
        return setZiehFig({ ...g.t, p: welt2(ev), start: g.pt });
      }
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
        setAnsicht({ ...g.v, x: g.v.x - dx * sk, y: g.v.y - dy * sk });
      }
    },
    hoch = (ev) => {
      zeiger.current.delete(ev.pointerId);
      let g = geste.current;
      if (zeiger.current.size > 0) return;
      geste.current = null;
      if (!g) return;
      if (g.art === `zug` && !g.bewegt && modus !== `bewegen`) tippen(g.pt);
      if (g.art === `malen` && modus === `freihand` && radierer && !g.bewegt && ev.type !== `pointercancel`) (geste.current = g), radiere(g.pt), (geste.current = null);
      setRadPunkt(null);
      if (g.art === `figur`) {
        setZiehFig(null);
        let cr = hexAusPunkt(...welt2(ev));
        if (ev.type === `pointercancel`) return;
        return g.bewegt ? imRaster(cr) && (bewege(g.t, cr), setWahl(null)) : tippen(g.pt);
      }
      if (g.art === `malen` && (modus === `felder` || modus === `nebel`)) {
        g.wert !== void 0 && karteTun([[`karte/${modus}`, g.wert && Object.keys(g.wert).length ? g.wert : null]]);
        return setEntwurf(null);
      }
      if (g.art === `objekt`) {
        if (!g.bewegt) return tippen(g.pt);
        let q = welt2(ev),
          ziel = [q[0] + g.dx, q[1] + g.dy],
          o = objekte[g.id];
        setZiehObj(null);
        if (!o || !imRaster(hexAusPunkt(ziel[0], ziel[1]))) return;
        return (karteTun([[`karte/objekte/${g.id}`, platzBei(o.typ, o, ziel)]]), setZugWahl(null), setObjWahl(g.id));
      }
      if (g.art === `malen` && modus === `freihand` && !radierer && g.punkte?.length) {
        let p = g.punkte.length === 1 ? [g.punkte[0], [g.punkte[0][0] + 0.02, g.punkte[0][1]]] : g.punkte;
        (karteTun([[`karte/striche/s${Date.now().toString(36)}`, { f: stift.f, d: stift.d, t: Date.now(), ...(flaeche && p.length > 2 ? { z: 1 } : {}), p: p.filter((_, i) => i % Math.ceil(p.length / 800) === 0 || i === p.length - 1).map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(` `) }]]),
          setLive(null));
      }
    },
    eigen = s.heldId ? marker[s.heldId] : null,
    flaechen = Object.entries(k.flaechen ?? {}).filter(([, f]) => flaecheAktiv(f, kampfK)),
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
    // gezogene Figur folgt dem Finger
    schub = (id) => {
      if (ziehFig?.id !== id) return;
      let o = hexMitte(...hexAusPunkt(...ziehFig.start));
      return `translate(${(ziehFig.p[0] - o[0]).toFixed(2)} ${(ziehFig.p[1] - o[1]).toFixed(2)})`;
    },
    token = (key, cr, farbe, txt, titel, an, gegnerArt, istDran, klein, lep = null) => {
      let [x, y] = hexMitte(cr[0], cr[1]);
      if (klein && belegt(cr)) ((x += 0.6), (y -= 0.55));
      return jsx(`g`, {
        class: `hex-token` + (an ? ` an` : ``) + (istDran ? ` dran` : ``) + (klein ? ` begl` : ``),
        children: [
          jsx(`title`, { children: titel }),
          istDran && jsx(`circle`, { cx: x, cy: y, r: 1.02, class: `hex-dran-ring` }),
          jsx(`circle`, { cx: x, cy: y, r: klein ? 0.46 : 0.72, "stroke-dasharray": klein ? `0.12 0.08` : void 0, fill: farbe, stroke: an ? `#fff` : gegnerArt ? `#3b0000` : `#0009`, "stroke-width": an ? 0.16 : 0.08 }),
          jsx(`text`, { x, y: y + (klein ? 0.16 : gegnerArt ? 0.12 : 0.24), "text-anchor": `middle`, "font-size": klein ? 0.44 : 0.66, "font-weight": 700, fill: gegnerArt ? `#fff` : `#111`, children: txt }),
          gegnerArt && jsx(`rect`, { x: x - 0.7, y: y + 0.46, width: 1.4, height: 0.34, rx: 0.17, fill: `#000c` }),
          gegnerArt && jsx(`text`, { x, y: y + 0.7, "text-anchor": `middle`, "font-size": 0.26, "font-weight": 700, fill: `#fff`, children: titel.length > 10 ? titel.slice(0, 9) + `…` : titel }),
          lep !== null && jsx(`rect`, { x: x - 0.55, y: y + 0.84, width: 1.1, height: 0.11, rx: 0.05, fill: `#000a` }),
          lep !== null && jsx(`rect`, { x: x - 0.55, y: y + 0.84, width: 1.1 * Math.max(0, Math.min(1, lep)), height: 0.11, rx: 0.05, fill: lep > 0.5 ? `#3fb950` : lep > 0.25 ? `#e3a008` : `#e5534b` }),
        ],
      }, key);
    };
  let ICON = { bewegen: `✋`, figuren: `♟`, felder: `⬢`, objekte: `🚪`, freihand: `✏`, nebel: `nebel`, zauber: `flamme`, messen: `📏`, ping: `📍`, marker: `♟` },
    werkzeug = (m, l) =>
      jsx(`button`, {
        type: `button`,
        class: `hex-modus` + (modus === m ? ` an` : ``),
        "aria-pressed": modus === m,
        "aria-expanded": modus === m && m !== `bewegen` ? !zu : void 0,
        // Tipp auf das aktive Werkzeug blendet seine Auswahl aus und wieder ein
        onClick: () => (modus === m ? setZu(!zu) : ((karteModus.value = m), setZu(!1)), setWahl(null), setSetzen(null), setFrage(null), setObjWahl(null), setZugWahl(null), setZfWahl(null), setMass(null)),
        children: [jsx(Zeichen, { z: ICON[m], gross: !0 }), jsx(`span`, { children: l })],
      }, m),
    pinselWahl = jsx(`div`, { class: `kw-gruppe`, role: `group`, "aria-label": `Pinselgröße`, children: [[0, 8, `1 Feld`], [1, 15, `3 Felder breit`], [2, 23, `5 Felder breit`]].map(([n, g, t]) => jsx(`button`, { type: `button`, class: `kw-punkt` + (pinsel === n ? ` an` : ``), "aria-label": t, title: t, "aria-pressed": pinsel === n, onClick: () => setPinsel(n), children: jsx(`i`, { style: `width:${g}px;height:${g}px` }) }, n)) }),
    chip = (an, text, tun, key) => jsx(`button`, { type: `button`, class: `chip` + (an ? ` on` : ``), "aria-pressed": an, onClick: tun, children: text }, key ?? text),
    // Rückfrage vor dem Löschen: der Knopf wird zur Frage
    loeschen = (key, text, ja, tun, moeglich = !0) =>
      frage === key
        ? [jsx(`button`, { type: `button`, class: `btn klein gefahr voll`, onClick: () => (tun(), setFrage(null)), children: ja }, key + `j`), jsx(`button`, { type: `button`, class: `btn ton klein`, onClick: () => setFrage(null), children: `Abbrechen` }, key + `n`)]
        : jsx(`button`, { type: `button`, class: `btn ton klein`, disabled: !moeglich, onClick: () => setFrage(key), children: text }, key),
    gsVon = (t) => {
      if (t.art === `spieler`) return gsListe(mitglieder?.[t.id]?.gs);
      if (t.art === `begleiter`) {
        let [h, b] = t.id.split(`/`),
          x = (mitglieder?.[h]?.begleiter ?? []).find((y) => y.id === b);
        return gsListe(x?.gs, x?.wunden);
      }
      let q = figur(gegner[t.id]).q;
      return q ? gsListe(gegnerWesen(q)?.gs, q.wunden) : [];
    },
    ortVon = (t) => (t.art === `spieler` ? marker[t.id] : t.art === `begleiter` ? bmarker[t.id.split(`/`)[0]]?.[t.id.split(`/`)[1]] : gegner[t.id]),
    nameVon = (t) => (t.art === `spieler` ? mitglieder?.[t.id]?.held : t.art === `begleiter` ? beglName(...t.id.split(`/`)) : figur(gegner[t.id]).name) ?? `Figur`,
    // Reichweite: gewählte oder gezogene Figur; beim Spieler außerdem, wenn er am Zug ist
    eigenerZug = !meister && modus === `marker` && kampfK?.aktiv ? (setzeWen ? { art: `begleiter`, id: `${s.heldId}/${setzeWen}` } : kampfK.dran === s.heldId ? { art: `spieler`, id: s.heldId } : null) : null,
    laeuft = ziehFig ?? wahl ?? eigenerZug,
    laufOrt = laeuft && ortVon(laeuft),
    gsAlle = laufOrt ? gsVon(laeuft) : [],
    // mehrere Gangarten (Boden, Flug …): wählbar, vorgegeben ist die höchste
    laufWert = gsAlle.includes(gsWahl[laeuft?.id]) ? gsWahl[laeuft.id] : gsAlle.length ? Math.max(...gsAlle) : null,
    laufGs = Math.floor(laufWert ?? 0),
    laufPfad = ``;
  if (laufGs)
    for (let r = Math.max(0, laufOrt.r - laufGs); r <= Math.min((k.zeilen || 15) - 1, laufOrt.r + laufGs); r++)
      for (let c = Math.max(0, laufOrt.c - laufGs - 1); c <= Math.min((k.spalten || 20) - 1, laufOrt.c + laufGs + 1); c++)
        hexAbstand([laufOrt.c, laufOrt.r], [c, r]) <= laufGs && (laufPfad += `M${hexEcken(c, r).map((p) => p.map((x) => x.toFixed(2)).join(` `)).join(`L`)}Z`);
  let strichArt = radierer ? (faerben ? 1 : 2) : 0,
    zfFeld = () => {
      let w = zfWahl && k.flaechen?.[zfWahl],
        x = w || zf,
        aendern = (q) => (w ? karteTun([[`karte/flaechen/${zfWahl}`, { ...w, ...q }]], `zf${zfWahl}`) : setZf({ ...zf, ...q })),
        drin = w ? [...Object.values(gegner).filter((g) => g && hexAbstand([g.c, g.r], [w.c, w.r]) <= w.rad).map((g) => figur(g).name), ...Object.entries(marker).filter(([, m]) => m && hexAbstand([m.c, m.r], [w.c, w.r]) <= w.rad).map(([id]) => mitglieder?.[id]?.held ?? `Held`), ...Object.entries(bmarker).flatMap(([h, l]) => Object.entries(l ?? {}).filter(([, m]) => m && hexAbstand([m.c, m.r], [w.c, w.r]) <= w.rad).map(([b]) => beglName(h, b)))] : [];
      return [
        jsx(`div`, { class: `kw-zeile`, children: [
          jsx(`input`, { class: `f grow`, value: x.n, placeholder: `Name, z. B. Ignisphaero`, "aria-label": `Name der Zauberfläche`, onChange: (e) => aendern({ n: e.target.value.trim() || (w ? `Zauber` : ``) }) }),
          w && jsx(`button`, { type: `button`, class: `btn ton klein gefahr`, onClick: () => (karteTun([[`karte/flaechen/${zfWahl}`, null]]), setZfWahl(null)), children: `Entfernen` }),
        ] }),
        jsx(`div`, { class: `kw-zeile`, children: [
          jsx(`label`, { class: `row small`, style: `gap:6px`, children: [`Radius`, jsx(Zaehler, { value: x.rad, min: 0, max: 20, onChange: (n) => aendern({ rad: n }) })] }),
          !w && kampfK?.aktiv && jsx(`label`, { class: `row small`, style: `gap:6px`, children: [`Dauer in KR`, jsx(Zaehler, { value: zf.kr, min: 0, max: 99, onChange: (n) => aendern({ kr: n }) })] }),
          jsx(`div`, { class: `kw-gruppe`, role: `group`, "aria-label": `Farbe`, children: HEX_STIFT.map((f) => jsx(`button`, { type: `button`, class: `marken-farbe` + (x.f === f ? ` an` : ``), style: { background: f }, "aria-label": FARB_NAMEN[f] ?? `Farbe`, "aria-pressed": x.f === f, onClick: () => aendern({ f }) }, f)) }),
        ] }),
        jsx(`div`, { class: `small muted`, children: w ? `${drin.length ? `In der Fläche: ${drin.join(`, `)}.` : `Niemand steht in der Fläche.`} Zielfeld antippen verschiebt sie.` : `Mittelpunkt antippen. Alle sehen die Fläche${kampfK?.aktiv ? `; mit Dauer 0 bleibt sie, bis du sie entfernst` : ``}.` }),
      ];
    },
    ziehFeld = ziehFig && hexAusPunkt(...ziehFig.p),
    ziehText = ziehFig && laufOrt && imRaster(ziehFeld) ? `${nameVon(ziehFig)}: ${hexAbstand([laufOrt.c, laufOrt.r], ziehFeld)} Schritt` : null,
    gsText = laufWert === null ? `` : laufWert === 0 ? `GS 0: bewegt sich nicht.` : laufGs ? `GS ${laufGs}: eine Aktion Bewegen reicht ${laufGs} Schritt weit, Sprinten (2 Aktionen) ${laufGs * 3} Schritt.` : `GS ${String(laufWert).replace(`.`, `,`)}: schafft mit einer Aktion kein ganzes Feld.`,
    gsChips = gsAlle.length > 1 && jsx(`div`, { class: `chips`, role: `group`, "aria-label": `Bewegungsart`, children: gsAlle.map((x) => chip(x === laufWert, `GS ${String(x).replace(`.`, `,`)}`, () => setGsWahl({ ...gsWahl, [laeuft.id]: x }))) }),
    heldOhne = ids.filter((id) => !marker[id]),
    beglOhne = ids.flatMap((h) => (mitglieder?.[h]?.begleiter ?? []).filter((b) => !bmarker[h]?.[b.id]).map((b) => [`${h}/${b.id}`, b.n])),
    alteApps = meister && (k.verdeckt || nebel) ? ids.filter((id) => versionVergleich(`1.153.0`, mitglieder[id]?.v || `0`) > 0).map((id) => mitglieder[id]?.held || `?`) : [],
    auswahl = zu
      ? null
      : modus === `felder` && meister
        ? [jsx(`div`, { class: `kw-zeile`, children: [jsx(`div`, { class: `seg kw-seg`, role: `group`, "aria-label": `Pinsel oder Füllen`, children: [[!1, `Pinsel`], [!0, `Fläche füllen`]].map(([w, t]) => jsx(`button`, { type: `button`, class: fuellen === w ? `on` : ``, "aria-pressed": fuellen === w, onClick: () => setFuellen(w), children: t }, t)) }), !fuellen && pinselWahl] }), fuellen && jsx(`div`, { class: `small muted`, children: `Feld antippen: Alle zusammenhängenden Felder mit gleichem Gelände werden gefüllt.` }), jsx(`div`, {
          class: `hex-palette`,
          // 1.76: Übersichtsgelände (ganze Ortschaften) getrennt von Bodentexturen
          children: [false, true].flatMap((uebersicht) => [
            uebersicht && jsx(`div`, { class: `hex-palette-titel`, children: `Übersichtskarte (Reise)` }, `t`),
            ...HEX_GELAENDE.filter(([key]) => !HEX_NUR_ALT.includes(key) && HEX_UEBERSICHT.includes(key) === uebersicht).map(([key, n, f]) =>
              jsx(`button`, { type: `button`, "aria-pressed": gel === key, class: `hex-gel` + (gel === key ? ` an` : ``) + (f ? `` : ` leer`) + (HEX_TEXTUR[key] ? ` tex` : ``), style: HEX_TEXTUR[key] ? { background: `${f} url(${HEX_TEXTUR[key]}) center / 160px` } : f ? { background: f } : {}, onClick: () => setGel(key), children: jsx(`span`, { children: n }) }, key),
            ),
          ]),
        })]
        : modus === `objekte` && meister
          ? jsx(`div`, {
          class: `hex-objpalette`,
          children: [
            jsx(`div`, {
              class: `hex-palette`,
              children: [
                ...HEX_OBJEKTE.filter((x) => !x[4]).map(([key, n]) =>
                  jsx(`button`, { type: `button`, "aria-pressed": objTyp === key && !objWahl && !zugTyp, class: `hex-obj` + (objTyp === key && !objWahl && !zugTyp ? ` an` : ``), onClick: () => (setObjTyp(objTyp === key && !objWahl && !zugTyp ? null : key), setObjWahl(null), setZugTyp(null), setZugPunkte([]), setZugWahl(null)), children: [jsx(`img`, { src: `karte/obj_${key}.webp`, alt: `` }), jsx(`span`, { children: n })] }, key),
                ),
                ...Object.entries(HEX_ZUEGE).map(([key, t]) =>
                  jsx(`button`, { type: `button`, "aria-pressed": zugTyp === key, class: `hex-obj zug` + (zugTyp === key ? ` an` : ``), onClick: () => (setZugTyp(key), setZugPunkte([]), setObjWahl(null), setZugWahl(null)), children: [jsx(`img`, { src: t.bild, alt: `` }), jsx(`span`, { children: `${t.n} ziehen` })] }, `z` + key),
                ),
              ],
            }),
            zugTyp
              ? jsx(`div`, {
                  class: `row`,
                  style: `gap:6px;margin:6px 0;flex-wrap:wrap`,
                  children: [
                    jsx(`span`, { class: `small grow`, style: `min-width:100%`, children: zugPunkte.length ? `${zugPunkte.length === 1 ? `1 Punkt` : `${zugPunkte.length} Punkte`} – weitere Felder antippen, um ums Eck zu bauen. Letztes Feld nochmal antippen beendet.` : `Startfeld antippen, dann jedes Feld, an dem die ${HEX_ZUEGE[zugTyp].n} abknickt.` }),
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
                    jsx(`button`, { class: `btn ton gefahr`, onClick: () => (karteTun([[`karte/zuege/${zugWahl}`, null]]), setZugWahl(null)), children: `Entfernen` }),
                  ],
                })
              : objWahl && objekte[objWahl]
              ? jsx(`div`, {
                  class: `row`,
                  style: `gap:6px;margin:6px 0`,
                  children: [
                    jsx(`span`, { class: `small grow`, children: `Ziehen oder Zielfeld antippen zum Verschieben.` }),
                    jsx(`button`, { class: `btn ton`, onClick: () => karteTun([[`karte/objekte/${objWahl}/dreh`, ((objekte[objWahl].dreh || 0) + 30) % 360]]), children: mz(`↻ Drehen`) }),
                    jsx(`button`, { class: `btn ton gefahr`, onClick: () => (karteTun([[`karte/objekte/${objWahl}`, null]]), setObjWahl(null)), children: `Entfernen` }),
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
        })
          : modus === `freihand` && meister
            ? [
                jsx(`div`, { class: `kw-zeile`, children: [
                  jsx(`div`, { class: `seg kw-seg`, role: `group`, "aria-label": `Stift, Umfärben oder Radierer`, children: [[0, `✏`, `Stift`], [1, `farbe`, `Umfärben`], [2, `radierer`, `Radierer`]].map(([w, z, t]) => jsx(`button`, { type: `button`, class: strichArt === w ? `on` : ``, "aria-pressed": strichArt === w, onClick: () => (setRadierer(w > 0), setFaerben(w === 1)), children: [jsx(Zeichen, { z }), t] }, t)) }),
                  loeschen(`striche`, `Alle löschen`, `Ja, alle Linien löschen`, () => karteTun([[`karte/striche`, null]]), striche.length > 0),
                ] }),
                radierer && !faerben
                  ? jsx(`div`, { class: `small muted`, children: striche.length ? `Über eine Linie wischen oder sie antippen: Sie verschwindet ganz.` : `Es gibt noch keine Linien.` })
                  : jsx(`div`, { class: `kw-zeile`, children: [
                      jsx(`div`, { class: `kw-gruppe`, role: `group`, "aria-label": `Farbe`, children: HEX_STIFT.map((f) => jsx(`button`, { type: `button`, class: `marken-farbe` + (stift.f === f ? ` an` : ``), style: { background: f }, "aria-label": FARB_NAMEN[f] ?? `Farbe`, "aria-pressed": stift.f === f, onClick: () => setStift({ ...stift, f }) }, f)) }),
                      faerben ? jsx(`div`, { class: `small muted`, children: striche.length ? `Farbe wählen und über eine Linie wischen oder sie antippen.` : `Es gibt noch keine Linien.` }) : jsx(`div`, { class: `kw-gruppe`, role: `group`, "aria-label": `Dicke`, children: [[0.07, 4, `Fein`], [0.15, 8, `Mittel`], [0.35, 14, `Dick`], [0.9, 23, `Sehr dick`]].map(([w, g, t]) => jsx(`button`, { type: `button`, class: `kw-punkt` + (stift.d === w ? ` an` : ``), "aria-label": t, title: t, "aria-pressed": stift.d === w, onClick: () => setStift({ ...stift, d: w }), children: jsx(`i`, { style: `width:${g}px;height:${g}px` }) }, t)) }),
                      !faerben && chip(flaeche, `Fläche füllen`, () => setFlaeche(!flaeche)),
                    ] }),
              ]
            : modus === `zauber` && meister
              ? zfFeld()
            : modus === `nebel` && meister
              ? [
                  jsx(`div`, { class: `kw-zeile`, children: [
                    jsx(`div`, { class: `seg kw-seg`, role: `group`, "aria-label": `Verdecken oder aufdecken`, children: [[`auf`, `Aufdecken`], [`zu`, `Verdecken`]].map(([w, t]) => jsx(`button`, { type: `button`, class: nebelArt === w ? `on` : ``, "aria-pressed": nebelArt === w, onClick: () => setNebelArt(w), children: t }, w)) }),
                    pinselWahl,
                  ] }),
                  jsx(`div`, { class: `kw-zeile`, children: [
                    jsx(`button`, { type: `button`, class: `btn ton klein`, disabled: !!nebel?.alles && !nebel.auf, onClick: () => (karteTun([[`karte/nebel`, { alles: !0 }]]), setNebelArt(`auf`)), children: `Alles verdecken` }),
                    jsx(`button`, { type: `button`, class: `btn ton klein`, disabled: !nebel, onClick: () => karteTun([[`karte/nebel`, null]]), children: `Alles aufdecken` }),
                  ] }),
                  !nebel && jsx(`div`, { class: `small muted`, children: `Spieler sehen im Nebel weder Karte noch Gegner. Du siehst ihn durchscheinend.` }),
                ]
              : modus === `figuren` && meister
                ? wahl && ortVon(wahl)
                  ? [
                      jsx(`div`, { class: `kw-zeile`, children: [
                        wahl.art === `gegner` && !figur(gegner[wahl.id]).q
                          ? jsx(`input`, { class: `f grow`, value: gegner[wahl.id]?.name || ``, "aria-label": `Name der Figur`, onChange: (e) => karteTun([[`karte/gegner/${wahl.id}/name`, e.target.value.trim() || `Figur`]]) })
                          : jsx(`b`, { class: `grow`, children: nameVon(wahl) }),
                        jsx(`button`, { type: `button`, class: `btn ton klein`, onClick: () => (karteTun([[wahl.art === `spieler` ? `kartemarker/${wahl.id}` : wahl.art === `begleiter` ? `begleitermarker/${wahl.id}` : `karte/gegner/${wahl.id}`, null]]), setWahl(null)), children: `Vom Feld nehmen` }),
                      ] }),
                      gsChips,
                      jsx(`div`, { class: `small muted`, children: [`Zielfeld antippen.`, gsText].filter(Boolean).join(` `) }),
                    ]
                  : [
                      jsx(`div`, { class: `chips`, role: `group`, "aria-label": `Figur aufstellen`, children: [
                        ...ungesetzt.map(([id, g]) => chip(setzen?.art === `gegner` && setzen.id === id, g.name, () => setSetzen(setzen?.id === id ? null : { art: `gegner`, id, name: g.name }), `g` + id)),
                        ...heldOhne.map((id) => chip(setzen?.art === `spieler` && setzen.id === id, mitglieder[id]?.held || `Held`, () => setSetzen(setzen?.id === id ? null : { art: `spieler`, id }), `h` + id)),
                        ...beglOhne.map(([id, n]) => chip(setzen?.art === `begleiter` && setzen.id === id, n, () => setSetzen(setzen?.id === id ? null : { art: `begleiter`, id }), `b` + id)),
                        chip(setzen?.art === `frei`, `Freie Figur`, () => setSetzen(setzen?.art === `frei` ? null : { art: `frei`, name: `Figur ${Object.values(gegner).filter((g) => g && !g.k).length + 1}` })),
                      ] }),
                      jsx(`div`, { class: `small muted`, children: setzen ? `Feld antippen, um die Figur aufzustellen.` : `Oben wählen und aufstellen. Figuren auf der Karte ziehen oder antippen.` }),
                    ]
                : modus === `marker` && !meister
                  ? [jsx(`div`, {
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
        }), eigen && jsx(`button`, { type: `button`, class: `btn ton klein`, onClick: () => karteTun([[`kartemarker/${s.heldId}`, null]]), children: `Meine Figur vom Feld nehmen` }), eigenerZug && gsChips, gsText && eigenerZug && jsx(`div`, { class: `small muted`, children: gsText })]
                  : modus === `messen`
                    ? jsx(`div`, { class: `small muted`, children: `Zwei Felder antippen: Der Abstand steht auf der Linie.` })
                    : modus === `ping`
                      ? jsx(`div`, { class: `small muted`, children: `Feld antippen: Alle sehen dort kurz einen Kreis.` })
                      : null;
  return jsx(`div`, {
    class: `card hex-karte` + (voll ? ` hex-voll` : ``),
    children: [
      jsx(`div`, {
        class: `row kw-kopf`,
        children: [
          jsx(`div`, { class: `grow`, style: `min-width:0`, children: [jsx(`b`, { children: k.titel || `Karte` }), jsx(`div`, { class: `small muted`, children: `${k.spalten}×${k.zeilen} Felder, je 1 Schritt` })] }),
          jsx(`button`, { type: `button`, class: `btn ton zoom-knopf kw-notiz`, "aria-label": `Notizen öffnen`, title: `Notizen`, onClick: () => (notizOffen.value = !0), children: jsx(Zeichen, { z: `notiz` }) }),
          meister && jsx(`button`, { type: `button`, class: `btn ton zoom-knopf`, "aria-label": `Karteneinstellungen`, title: `Karteneinstellungen`, onClick: () => setEinst(!0), children: jsx(Zeichen, { z: `regler` }) }),
          jsx(`button`, { type: `button`, class: `btn ton zoom-knopf`, "aria-label": voll ? `Vollbild beenden` : `Vollbild`, title: voll ? `Vollbild beenden` : `Vollbild`, onClick: () => (voll ? sheetSchliessen() : setVoll(!0)), children: voll ? mz(`✕`) : mz(`⛶`) }),
        ],
      }),
      alteApps.length > 0 && jsx(`div`, { class: `kw-verdeckt small`, role: `status`, children: `Ältere App-Version bei ${alteApps.join(`, `)}: Dort ist alles sichtbar, auch Nebel und verdeckte Karten. Bitte erst aktualisieren.` }),
      meister && k.verdeckt && jsx(`div`, { class: `row kw-verdeckt`, role: `status`, children: [jsx(`span`, { class: `grow small`, children: `Die Spieler sehen diese Karte noch nicht.` }), jsx(`button`, { type: `button`, class: `btn klein`, onClick: () => karteSchreiben(`karte/verdeckt`, null), children: `Den Spielern zeigen` })] }),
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
              ...striche.filter(([, st]) => st).map(([key, st]) =>
                jsx(st.z ? `polygon` : `polyline`, { points: st.p || ``, fill: st.z ? st.f : `none`, "fill-opacity": 0.35, stroke: st.f, "stroke-width": st.d, "stroke-linecap": `round`, "stroke-linejoin": `round` }, key),
              ),
              live && jsx(flaeche ? `polygon` : `polyline`, { points: live.map((p) => p.join(`,`)).join(` `), fill: flaeche ? stift.f : `none`, "fill-opacity": 0.35, stroke: stift.f, "stroke-width": stift.d, "stroke-linecap": `round`, "stroke-linejoin": `round` }),
              ...flaechen.map(([id, f]) => {
                let d = ``, [x, y] = hexMitte(f.c, f.r), g = Math.max(v.b, v.h * 0.8) * 0.03;
                for (let r = f.r - f.rad; r <= f.r + f.rad; r++) for (let c = f.c - f.rad - 1; c <= f.c + f.rad + 1; c++) imRaster([c, r]) && hexAbstand([f.c, f.r], [c, r]) <= f.rad && (d += `M${hexEcken(c, r).map((p) => p.map((q) => q.toFixed(2)).join(` `)).join(`L`)}Z`);
                return jsx(`g`, { class: `kw-zflaeche` + (zfWahl === id ? ` an` : ``), children: [jsx(`path`, { d, fill: f.f, stroke: f.f }), jsx(`text`, { x, y: y - f.rad * 1.5 - 1.15, "font-size": g, "text-anchor": `middle`, class: `kw-mass-text`, children: `${f.n}${f.bis && kampfK?.aktiv ? ` (${f.bis - (kampfK.kr || 1) + 1} KR)` : ``}` })] }, id);
              }),
              laufPfad && jsx(`path`, { d: laufPfad, class: `kw-reichweite` }),
              // Nebel: für Spieler dicht, für den Meister durchscheinend
              nebel && jsx(`mask`, { id: `kw-nebelmaske`, maskUnits: `userSpaceOnUse`, x: welt.x - 1, y: welt.y - 1, width: welt.b + 2, height: welt.h + 2, children: [
                jsx(`rect`, { x: welt.x - 1, y: welt.y - 1, width: welt.b + 2, height: welt.h + 2, fill: nebel.alles ? `#fff` : `#000` }),
                jsx(`path`, { d: Object.keys((nebel.alles ? nebel.auf : nebel.zu) ?? {}).map((f) => `M${hexEcken(...f.split(`,`).map(Number)).map((p) => p.map((x) => x.toFixed(2)).join(` `)).join(`L`)}Z`).join(``), fill: nebel.alles ? `#000` : `#fff`, stroke: nebel.alles ? `#000` : `#fff`, "stroke-width": 0.08 }),
              ] }),
              nebel && jsx(`rect`, { x: welt.x - 1, y: welt.y - 1, width: welt.b + 2, height: welt.h + 2, class: `kw-nebelflaeche` + (meister ? ` meister` : ``), mask: `url(#kw-nebelmaske)` }),
              radPunkt && jsx(`circle`, { cx: radPunkt[0], cy: radPunkt[1], r: radPunkt[2], class: `kw-radierer` }),
              mass?.a &&
                jsx(`g`, {
                  class: `hex-mass`,
                  children: [
                    jsx(`polygon`, { points: hexEcken(mass.a[0], mass.a[1], 0.9).map((p) => p.join(`,`)).join(` `) }),
                    mass.b && jsx(`polygon`, { points: hexEcken(mass.b[0], mass.b[1], 0.9).map((p) => p.join(`,`)).join(` `) }),
                    mass.b && jsx(`line`, { x1: hexMitte(...mass.a)[0], y1: hexMitte(...mass.a)[1], x2: hexMitte(...mass.b)[0], y2: hexMitte(...mass.b)[1] }),
                    mass.b && (() => {
                      let [ax, ay] = hexMitte(...mass.a), [bx, by] = hexMitte(...mass.b), g = Math.max(v.b, v.h * 0.8) * 0.034, t = `${hexAbstand(mass.a, mass.b)} Schritt`, w = t.length * g * 0.62;
                      return jsx(`g`, { transform: `translate(${(ax + bx) / 2} ${(ay + by) / 2})`, children: [jsx(`rect`, { x: -w / 2, y: -g * 0.85, width: w, height: g * 1.7, rx: g * 0.5, class: `kw-mass-feld` }), jsx(`text`, { y: g * 0.36, "font-size": g, "text-anchor": `middle`, class: `kw-mass-text`, children: t })] });
                    })(),
                  ],
                }),
              ...Object.entries(gegner).map(([id, g]) => {
                if (!g || (!meister && imNebel(g.c, g.r))) return null;
                let { q, name, dran } = figur(g);
                return jsx(`g`, { class: q?.aus ? `kw-aus` : ``, transform: schub(id), children: token(`g` + id, [g.c, g.r], `#c62828`, hexKuerzel(name).slice(0, 2), name, wahl?.id === id, !0, dran, !1, meister && q?.lepMax ? (q.lep ?? q.lepMax) / q.lepMax : null) }, `gg` + id);
              }),
              ...Object.entries(marker).map(
                ([id, m]) => m && jsx(`g`, { transform: schub(id), children: heldToken(id, [m.c, m.r], mitglieder?.[id], hexFarbeFuer(id, ids), wahl?.id === id || (!meister && id === s.heldId && modus === `marker`), kampfK?.aktiv && kampfK.dran === id) }, `hh` + id),
              ),
              ...Object.entries(bmarker).flatMap(([h, bl]) =>
                Object.entries(bl ?? {}).map(([b, m]) => m && jsx(`g`, { transform: schub(`${h}/${b}`), children: token(`b${h}${b}`, [m.c, m.r], hexFarbeFuer(h, ids), hexKuerzel(beglName(h, b)).slice(0, 2), `${beglName(h, b)} (${mitglieder?.[h]?.held ?? `?`})`, wahl?.id === `${h}/${b}` || (!meister && h === s.heldId && setzeWen === b && modus === `marker`), !1, kampfK?.aktiv && kampfK.dran === `${h}~${b}`, !0) }, `bb${h}${b}`)),
              ),
              ...aktivePings.map(([id, p]) => {
                let [x, y] = hexMitte(p.c, p.r),
                  f = id === `meister` ? `#ff1744` : hexFarbeFuer(id, ids);
                return jsx(`g`, { class: `hex-ping`, children: [jsx(`circle`, { cx: x, cy: y, r: 1, stroke: f }), jsx(`circle`, { cx: x, cy: y, r: 1, stroke: f, class: `zwei` })] }, `p` + id + p.t);
              }),
            ],
          }),
          jsx(`div`, { class: `kw-oben`, children: [
            dranName && !(dranArt === `gegner` && !meister && Object.values(gegner).some((g) => g?.k === kampfK.dran && imNebel(g.c, g.r))) && jsx(`div`, { class: `hex-zug`, role: `status`, children: [jsx(`span`, { children: `KR ${kampfK.kr || 1}` }), ` Am Zug: `, jsx(`b`, { children: dranName })] }),
            (ziehText || hinweis) && jsx(`div`, { class: `hex-hinweis`, role: `status`, children: ziehText ?? hinweis.txt }),
          ] }),
          meister &&
            jsx(`div`, { class: `kw-verlauf`, children: [
              jsx(`button`, { type: `button`, "aria-label": `Rückgängig`, title: `Rückgängig (Strg+Z)`, disabled: !verlaufStand().zurueck.length && !zugPunkte.length, onClick: zurueck, children: jsx(Zeichen, { z: `↶` }) }),
              jsx(`button`, { type: `button`, "aria-label": `Wiederholen`, title: `Wiederholen (Strg+Y)`, disabled: !verlaufStand().vor.length, onClick: karteVor, children: jsx(Zeichen, { z: `wiederholen` }) }),
            ] }),
          jsx(`div`, {
            class: `hex-zoom`,
            children: [
              jsx(`button`, { "aria-label": `vergrößern`, onClick: () => zoomen(1.4), children: `+` }),
              jsx(`button`, { "aria-label": `verkleinern`, onClick: () => zoomen(1 / 1.4), children: `−` }),
              jsx(`button`, { "aria-label": `ganze Karte`, title: `ganze Karte`, onClick: () => setAnsicht(ganz), children: `⤢` }),
              eigen && jsx(`button`, { "aria-label": `zu meinem Marker`, title: `zu meinem Marker`, onClick: () => setAnsicht(hexStartAnsicht(welt, eigen)), children: mz(`◎`) }),
            ],
          }),
          jsx(`div`, { class: `kw-bedienung`, children: [
            auswahl && jsx(`div`, { class: `kw-auswahl kw-${modus}`, children: auswahl }),
            jsx(`div`, {
              class: `hex-modi`,
              role: `toolbar`,
              "aria-label": `Werkzeuge`,
              children: (meister
                ? [[`bewegen`, `Schieben`], [`figuren`, `Figuren`], [`felder`, `Gelände`], [`objekte`, `Objekte`], [`freihand`, `Zeichnen`], [`nebel`, `Nebel`], [`zauber`, `Zauber`], [`messen`, `Messen`], [`ping`, `Ping`]]
                : [[`marker`, `Marker`], [`messen`, `Messen`], [`ping`, `Ping`], [`bewegen`, `Schieben`]]
              ).map(([m, l]) => werkzeug(m, l)),
            }),
          ] }),
        ],
      }),
      meister && jsx(Sheet, { open: einst, onClose: () => setEinst(!1), children: einst && jsx(KarteEinstellungen, { k }) }),
    ],
  });
}

/** 1.153: Karten auf diesem Gerät speichern, wieder laden, löschen */
function GespeicherteKarten({ k = null }) {
  let [weg, setWeg] = useState(null),
    [laeuft, setLaeuft] = useState(!1),
    l = karten.value,
    tun = async (f) => {
      setLaeuft(!0);
      try {
        await f();
      } catch {
        zeigeMeldung(`Das Speichern auf diesem Gerät hat nicht geklappt. Es wurde nichts geändert.`, !1);
      } finally {
        setLaeuft(!1);
      }
    },
    laden = (x) =>
      tun(async () => {
        // die offene Karte geht beim Wechsel nicht verloren
        k && (await karteMerken());
        let frisch = karten.value?.find((y) => y.id === x.id) ?? x;
        verlaufLeeren();
        if (!(await karteSchreiben(`karte`, { ...frisch.karte, sid: x.id, aktiv: !0, t: Date.now(), verdeckt: !0 }))) return;
        await Promise.all([karteKinderLoeschen(`kartemarker`), karteKinderLoeschen(`kartepings`)]);
        karteModus.value = `bewegen`;
        zeigeMeldung(`„${x.titel}“ geladen. Die Spieler sehen sie erst, wenn du sie zeigst.`, !1, `info`);
      });
  useEffect(() => {
    kartenLaden().then(kartenOnline);
  }, []);
  if (!k && !l?.length) return null;
  return jsx(`div`, {
    class: `kw-karten`,
    children: [
      jsx(`label`, { class: `fl`, style: `margin-top:14px`, children: [`Gespeicherte Karten`, jsx(InfoI, { text: `Mit angemeldetem Konto auf allen deinen Geräten, sonst nur hier. Gespeichert werden Gelände, Objekte, Linien, Nebel, Bild und Gegnerfiguren, nicht die Marker der Helden.` })] }),
      k && jsx(`button`, { type: `button`, class: `btn ton`, disabled: laeuft, onClick: () => tun(async () => (await karteMerken(), zeigeMeldung(`Karte gespeichert`, !1, `info`))), children: k.sid && l?.some((x) => x.id === k.sid) ? `Stand speichern` : `Diese Karte speichern` }),
      ...(l ?? []).map((x) =>
        jsx(`div`, {
          class: `row kw-karte`,
          children: [
            jsx(`span`, { class: `grow`, children: [jsx(`b`, { children: x.titel }), jsx(`span`, { class: `small muted`, style: `display:block`, children: k?.sid === x.id ? `gerade offen` : new Date(x.t).toLocaleDateString(`de-DE`, { day: `numeric`, month: `long`, year: `numeric` }) })] }),
            weg === x.id
              ? [jsx(`button`, { type: `button`, class: `btn klein gefahr voll`, onClick: () => (setWeg(null), tun(() => karteVergessen(x.id))), children: `Ja, löschen` }), jsx(`button`, { type: `button`, class: `btn ton klein`, onClick: () => setWeg(null), children: `Abbrechen` })]
              : [k?.sid !== x.id && jsx(`button`, { type: `button`, class: `btn ton klein`, disabled: laeuft, onClick: () => laden(x), children: `Laden` }), jsx(`button`, { type: `button`, class: `icon-btn`, "aria-label": `${x.titel} löschen`, onClick: () => setWeg(x.id), children: mz(`🗑`) })],
          ],
        }, x.id),
      ),
    ],
  });
}

function KarteEinstellungen({ k }) {
  let [allesWeg, setAllesWeg] = useState(null);
  let w = hexWelt(k),
    b = k.bild,
    setze = (p, v, gruppe = `einst-${p}`) => karteTun([[`karte/${p}`, v]], gruppe),
    // 1.81: beim Verkleinern Figuren, Objekte und Linien ins Raster holen, Gelände außerhalb entfernen
    groesse = (p, v) => {
      let sp = p === `spalten` ? v : k.spalten,
        ze = p === `zeilen` ? v : k.zeilen,
        drin = (c, r) => c < sp && r < ze,
        klemm = ([c, r]) => [Math.min(c, sp - 1), Math.min(r, ze - 1)],
        ort = (x) => { let [c, r] = klemm([x.c, x.r]); return { ...x, c, r }; },
        l = [[`karte/${p}`, v]];
      if (v < (k[p] ?? 0)) {
        let d = karteDaten();
        l.push([`karte/felder`, Object.fromEntries(Object.entries(k.felder ?? {}).filter(([key]) => drin(...key.split(`,`).map(Number))))]);
        for (let [id, g] of Object.entries(k.gegner ?? {})) g && !drin(g.c, g.r) && l.push([`karte/gegner/${id}`, ort(g)]);
        for (let [id, m] of Object.entries(d.kartemarker ?? {})) m && !drin(m.c, m.r) && l.push([`kartemarker/${id}`, ort(m)]);
        for (let [h, bl] of Object.entries(d.begleitermarker ?? {})) for (let [b, m] of Object.entries(bl ?? {})) m && !drin(m.c, m.r) && l.push([`begleitermarker/${h}/${b}`, ort(m)]);
        for (let [id, o] of Object.entries(k.objekte ?? {})) {
          if (!o || drin(o.c, o.r)) continue;
          let { x, y, ...rest } = o;
          l.push([`karte/objekte/${id}`, ort(rest)]);
        }
        for (let [id, f] of Object.entries(k.flaechen ?? {})) f && !drin(f.c, f.r) && l.push([`karte/flaechen/${id}`, ort(f)]);
        for (let [id, z] of Object.entries(k.zuege ?? {})) z && z.p?.some(([c, r]) => !drin(c, r)) && l.push([`karte/zuege/${id}`, { ...z, p: z.p.map(klemm) }]);
      }
      karteTun(l);
    };
  return jsx(`div`, {
    class: `hex-einst`,
    children: [
      jsx(`h3`, { children: `Karteneinstellungen` }),
      jsx(`label`, { class: `fl`, children: `Spieler sehen die Karte` }),
      jsx(G, { value: k.verdeckt ? `aus` : `an`, options: [[`an`, `Ja`], [`aus`, `Erst nach Freigabe`]], onChange: (v) => karteSchreiben(`karte/verdeckt`, v === `aus` ? !0 : null) }),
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
            jsx(`button`, { class: `btn ton block gefahr`, style: `margin-top:6px`, onClick: () => setze(`bild`, null), children: `Kartenbild entfernen` }),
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
      jsx(GespeicherteKarten, { k }),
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
              () =>
                karteTun([
                  ...Object.keys(partyDaten.value?.kartemarker ?? {}).map((id) => [`kartemarker/${id}`, null]),
                  ...Object.entries(partyDaten.value?.begleitermarker ?? {}).flatMap(([h, l]) => Object.keys(l ?? {}).map((b) => [`begleitermarker/${h}/${b}`, null])),
                  [`karte/gegner`, null],
                ]),
              [partyDaten.value?.kartemarker, partyDaten.value?.begleitermarker, k.gegner].some((m) => Object.values(m ?? {}).some(Boolean)),
            ],
            [`objekte`, `Alle Objekte löschen`, `Ja, alle Objekte löschen`, `Alle Objekte entfernt`, () => karteTun([[`karte/objekte`, null], [`karte/zuege`, null]]), Object.values(k.objekte ?? {}).some(Boolean) || Object.values(k.zuege ?? {}).some(Boolean)],
            [`flaechen`, `Alle Zauberflächen löschen`, `Ja, alle Zauberflächen löschen`, `Alle Zauberflächen gelöscht`, () => setze(`flaechen`, null), Object.values(k.flaechen ?? {}).some(Boolean)],
            [`striche`, `Alle Linien löschen`, `Ja, alle Linien löschen`, `Alle Linien gelöscht`, () => setze(`striche`, null), Object.values(k.striche ?? {}).some(Boolean)],
            // 1.81: Karte beenden löscht alles – deshalb ebenfalls mit Rückfrage
            [`ende`, `Karte beenden (für alle)`, `Ja, Karte für alle beenden`, `Karte beendet`, () => karteBeenden(), !0, `color:var(--bad)`],
          ].map(([key, n, ja, ok, tun, moeglich, stil]) =>
            allesWeg === key
              ? jsx(`div`, {
                  class: `karte-frage`,
                  children: [
                    key === `ende` && jsx(`button`, { class: `btn klein grow`, onClick: () => karteMerken().then(() => karteBeenden()).then(() => zeigeMeldung(`Karte gespeichert und beendet`, !1, `info`), () => zeigeMeldung(`Die Karte ließ sich auf diesem Gerät nicht speichern und bleibt offen.`, !1)), children: `Speichern und beenden` }),
                    jsx(`button`, { class: `btn klein grow gefahr voll`, onClick: () => (tun(), setAllesWeg(null), zeigeMeldung(ok, !1, `info`)), children: ja }),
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
