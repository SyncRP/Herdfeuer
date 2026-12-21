// Herdfeuer 1.111: animierter 3D-Würfelwurf (W20 als Ikosaeder, W6 als Würfel) auf dem Würfelteller.
// Reines CSS-3D (keine Bibliothek): jede Fläche ist ein Element mit matrix3d, die Flächenbilder stammen aus
// public/wuerfel/*.webp (je Würfelsatz ein Atlas). Der Satz wird bei jedem Wurf zufällig gewählt.
import { jsx, useEffect, useRef } from '../app.js';

const SAETZE = [`arkan`, `glut`, `opal`, `smaragd`];
const PHI = (1 + Math.sqrt(5)) / 2;

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const skal = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => mul(a, 1 / Math.hypot(...a));

// Ikosaeder: 12 Ecken, 20 Flächen; jede Fläche erhält Spitze (oben im Bild) und Grundlinie (unten)
const ECKEN = [[-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0], [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI], [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1]];
const DREIECKE = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];

function w20Flaechen(kante) {
  let k = kante / 2;
  return DREIECKE.map((d) => {
    let [a, b, c] = d.map((i) => mul(ECKEN[i], k)),
      mitte = mul(add(add(a, b), c), 1 / 3),
      n = norm(mitte);
    // Spitze a, Grundlinie b–c; Richtung so wählen, dass die Fläche nach außen zeigt
    let ex = norm(sub(c, b)), ey = norm(sub(mul(add(b, c), 0.5), a));
    if (skal(kreuz(ex, ey), n) < 0) ((ex = mul(ex, -1)), ([b, c] = [c, b]));
    let o = sub(a, mul(ex, kante / 2));
    return { ex, ey, n, o, b: kante, h: (kante * Math.sqrt(3)) / 2 };
  });
}
function w6Flaechen(kante) {
  let h = kante / 2,
    F = [
      [[1, 0, 0], [0, 1, 0]], // 1 vorne
      [[0, 0, -1], [0, 1, 0]], // 2 rechts
      [[1, 0, 0], [0, 0, 1]], // 3 oben
      [[1, 0, 0], [0, 0, -1]], // 4 unten
      [[0, 0, 1], [0, 1, 0]], // 5 links
      [[-1, 0, 0], [0, 1, 0]], // 6 hinten
    ];
  return F.map(([ex, ey]) => {
    let n = kreuz(ex, ey), o = sub(sub(mul(n, h), mul(ex, h)), mul(ey, h));
    return { ex, ey, n, o, b: kante, h: kante };
  });
}
const m3 = (f) => `matrix3d(${[...f.ex, 0, ...f.ey, 0, ...f.n, 0, ...f.o, 1].map((v) => +v.toFixed(4)).join(`,`)})`;
// Drehung, die eine Fläche zum Betrachter dreht (Zeilen ex, ey, n) – Zahl steht aufrecht
const zielDrehung = (f) => `matrix3d(${[f.ex[0], f.ey[0], f.n[0], 0, f.ex[1], f.ey[1], f.n[1], 0, f.ex[2], f.ey[2], f.n[2], 0, 0, 0, 0, 1].map((v) => +v.toFixed(4)).join(`,`)})`;
function zufallsDrehung(r) {
  let a = r() * 360, b = r() * 360, c = r() * 360;
  return `rotateX(${a}deg) rotateY(${b}deg) rotateZ(${c}deg)`;
}

function Wuerfel({ art, wert, satz, kante, x, y = 0, verzoegerung, aus }) {
  let ref = useRef(null),
    fl = art === `w20` ? w20Flaechen(kante) : w6Flaechen(kante),
    ziel = fl[Math.max(0, Math.min(fl.length - 1, wert - 1))];
  useEffect(() => {
    let el = ref.current;
    if (!el || aus) return;
    let r = Math.random, end = zielDrehung(ziel), dauer = 950 + r() * 200;
    let a = el.animate(
      [
        { transform: `translate3d(${x}px,${y - 240}px,120px) ${zufallsDrehung(r)}`, opacity: 0, offset: 0 },
        { transform: `translate3d(${x}px,${y - 150}px,90px) ${zufallsDrehung(r)}`, opacity: 1, offset: 0.15 },
        { transform: `translate3d(${x}px,${y}px,0px) ${zufallsDrehung(r)}`, offset: 0.55, easing: `ease-out` },
        { transform: `translate3d(${x}px,${y - 26}px,0px) ${zufallsDrehung(r)}`, offset: 0.72, easing: `ease-in` },
        { transform: `translate3d(${x}px,${y}px,0px) ${end}`, opacity: 1, offset: 1 },
      ],
      { duration: dauer, delay: verzoegerung, easing: `cubic-bezier(.35,.0,.25,1)`, fill: `backwards` },
    );
    // am Ende die exakte Ruhelage setzen (die Matrix-Interpolation kann sonst leicht verzerren)
    el.style.transform = `translate3d(${x}px,${y}px,0px) ${end}`;
    return () => a.cancel();
  }, []);
  let bild = `./wuerfel/${satz}_${art}.webp`;
  return jsx(`div`, {
    ref,
    class: `w3d-koerper`,
    style: aus ? { transform: `translate3d(${x}px,${y}px,0) ${zielDrehung(ziel)}` } : undefined,
    children: fl.map((f, i) =>
      jsx(
        `div`,
        {
          class: `w3d-flaeche w3d-${art}`,
          style: {
            width: `${f.b}px`,
            height: `${f.h}px`,
            transform: m3(f),
            backgroundImage: `url(${bild})`,
            backgroundSize: art === `w20` ? `${f.b * 5}px ${f.h * 4}px` : `${f.b * 6}px ${f.h}px`,
            backgroundPosition: art === `w20` ? `${-(i % 5) * f.b}px ${-Math.floor(i / 5) * f.h}px` : `${-i * f.b}px 0`,
          },
        },
        i,
      ),
    ),
  });
}

// Würfelteller mit den Würfeln eines Wurfs: w = [{ s: 20|6, w: Wert }]
export function WuerfelTeller({ w, schluessel }) {
  let liste = (w ?? []).filter((x) => x.s === 20 || x.s === 6).slice(0, 12),
    satz = useRef(SAETZE[Math.floor(Math.random() * SAETZE.length)]).current,
    aus = typeof matchMedia === `function` && matchMedia(`(prefers-reduced-motion: reduce)`).matches;
  if (!liste.length) return null;
  // Reihen: erst die W20, dann die W6, je Reihe höchstens 5 Würfel
  let reihen = [];
  for (let art of [20, 6]) {
    let l = liste.filter((x) => x.s === art);
    for (let i = 0; i < l.length; i += 5) reihen.push(l.slice(i, i + 5));
  }
  let viele = liste.length > 4 || reihen.length > 1,
    k20 = viele ? 34 : 44,
    k6 = viele ? 36 : 50,
    rh = viele ? 62 : 0,
    pos = [];
  reihen.forEach((r, ri) => {
    let k = r[0].s === 20 ? k20 : k6, ab = k * 1.75, y = (ri - (reihen.length - 1) / 2) * rh;
    r.forEach((x, i) => pos.push({ x: (i - (r.length - 1) / 2) * ab, y, k, d: x }));
  });
  return jsx(`div`, {
    class: `w3d-teller` + (reihen.length > 2 ? ` hoch` : ``),
    role: `img`,
    "aria-label": `Gewürfelt: ${liste.map((x) => `W${x.s} ${x.w}`).join(`, `)}`,
    children: jsx(`div`, {
      class: `w3d-buehne`,
      children: pos.map((p, i) =>
        jsx(Wuerfel, { art: p.d.s === 20 ? `w20` : `w6`, wert: p.d.w, satz, kante: p.k, x: p.x, y: p.y, verzoegerung: i * 60, aus }, `${schluessel}-${i}`),
      ),
    }),
  });
}
