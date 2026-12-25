// Herdfeuer – gezeichnete Zeichen statt Emojis (seit 1.148, vom User ausgewählt). mz(text) ersetzt die Zeichen im Text durch Strichsymbole.
import { jsx } from './app.js';

const K = (x, y, r, voll) => ({ x, y, r, voll }),
  E = (x, y, rx, ry) => ({ x, y, rx, ry }),
  R = (x, y, w, h, r) => ({ x, y, w, h, r }),
  STERN = `M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z`,
  STIFT = `M4 20h4L19 9l-4-4L4 16zM14 6l4 4`,
  ZEICHEN = {
    '☠': [`M12 3a8 8 0 0 0-8 8c0 2.6 1.2 4.4 3 5.6V19a1.5 1.5 0 0 0 1.5 1.5h7A1.5 1.5 0 0 0 17 19v-2.4c1.8-1.2 3-3 3-5.6a8 8 0 0 0-8-8zM10.3 20.5V18M13.7 20.5V18M12 13.5l-1 2h2z`, K(8.8, 11, 1.7), K(15.2, 11, 1.7)],
    '🐾': [`M12 12.5c2.8 0 5 2.4 5 4.8 0 1.8-1.3 2.7-2.7 2.7-.9 0-1.5-.4-2.3-.4s-1.4.4-2.3.4C8.3 20 7 19.1 7 17.3c0-2.4 2.2-4.8 5-4.8z`, E(5, 11.5, 1.6, 2.1), E(9.2, 6.7, 1.7, 2.4), E(14.8, 6.7, 1.7, 2.4), E(19, 11.5, 1.6, 2.1)],
    '⚔': [`M5 4h2.5L18 16.5 16.5 18zM19 4h-2.5L6 16.5 7.5 18zM15 20l4.5-4.5M4.5 15.5L9 20`],
    '✉': [K(12, 12, 9.5), K(12, 9.5, 3), `M6 19c1-3 3.3-4.5 6-4.5s5 1.5 6 4.5`],
    '🌙': [`M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z`],
    '📅': [`M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 9h16M8 3v4M16 3v4M9.5 14.5l2 2 3.5-4`],
    '🎁': [`M4 11h16v9H4zM3 7.5h18V11H3zM12 7.5V20M12 7.5C10 7.5 7 6.5 7.5 4.5S11.5 4 12 7.5c.5-3.5 4-5 4.5-3s-2.5 3-4.5 3z`],
    '🔒': [R(5, 11, 14, 10, 2), `M8 11V7a4 4 0 0 1 8 0v4M12 15v2.5`],
    '🎲': [R(3, 3, 18, 18, 4), K(8.5, 8.5, 1.2, 1), K(12, 12, 1.2, 1), K(15.5, 15.5, 1.2, 1)],
    '✎': [STIFT],
    '★': [STERN],
    '☆': [STERN],
    '⚠': [`M12 3.5L21.5 20h-19zM12 10v4.5M12 17.2v.01`],
    '✋': [`M12 3v18M3 12h18M9.5 5.5L12 3l2.5 2.5M9.5 18.5L12 21l2.5-2.5M5.5 9.5L3 12l2.5 2.5M18.5 9.5L21 12l-2.5 2.5`],
    '♟': [K(12, 6.5, 3.5), `M9 10h6M10.5 10c0 4-1.5 6-3.5 8h10c-2-2-3.5-4-3.5-8M5.5 21h13M7 18v3M17 18v3`],
    '⬢': [`M2.5 19L9 7l4 7.5L15.5 11l6 8zM7 10.7l2 1.3 1.7-1.8`],
    '🚪': [`M6 21V5a6 6 0 0 1 12 0v16M3.5 21h17M12 3v18M14.5 12.5v1.5`],
    '✏': [STIFT + `M12 20h8`],
    '📍': [`M12 21.5c5-5.5 7-8.5 7-11.5a7 7 0 0 0-14 0c0 3 2 6 7 11.5z`, K(12, 10, 2.5)],
    '📏': [`M3 15.5L15.5 3 21 8.5 8.5 21zM7 11.5l2 2M10 8.5l3 3M13 5.5l2 2`],
    '◎': [K(12, 12, 6), K(12, 12, 1.5, 1), `M12 2.5V6M12 18v3.5M2.5 12H6M18 12h3.5`],
    '↻': [`M20 12a8 8 0 1 1-2.5-5.8M20 3.5V8h-4.5`],
    '⛶': [`M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5`],
    '📷': [`M3 8h4l1.5-3h7L17 8h4v12H3z`, K(12, 13.5, 3.5)],
    '🗑': [`M4 6.5h16M9 6.5V4h6v2.5M6 6.5L7 21h10l1-14.5M10 10.5v6.5M14 10.5v6.5`],
    '⇄': [`M4 8h15M15.5 4.5L19 8l-3.5 3.5M20 16H5M8.5 12.5L5 16l3.5 3.5`],
    '↶': [`M4 9h10a6 6 0 0 1 0 12H9M8 5L4 9l4 4`],
    '✓': [`M5 12.5l4.5 4.5L19.5 7`],
    '✕': [`M6 6l12 12M18 6L6 18`],
    '✗': [`M6 6l12 12M18 6L6 18`],
    // 1.153: Werkzeuge der Karte
    notiz: [`M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7`],
    radierer: [`M8.5 19.5L3.8 14.8a1.5 1.5 0 0 1 0-2.1l8.4-8.4a1.5 1.5 0 0 1 2.1 0l5.4 5.4a1.5 1.5 0 0 1 0 2.1l-7.7 7.7zM8 8.5l7.5 7.5M8.5 19.5H21`],
    nebel: [`M6.5 13a4 4 0 0 1 .6-7.9 5.2 5.2 0 0 1 9.9 1.2 3.4 3.4 0 0 1 .5 6.7zM4 16.5h11M18 16.5h2M7 20h12`],
    wiederholen: [`M20 9H10a6 6 0 0 0 0 12h5M16 5l4 4-4 4`],
    regler: [`M4 7h8M18 7h2M4 17h2M12 17h8`, K(15, 7, 2.6), K(9, 17, 2.6)],
    // 1.150: Symbole der Knopf-Kacheln
    weiter: [`M4 12h15M13 6l6 6-6 6`],
    herzbruch: [`M12 20.5C6 16 3.5 12.8 3.5 9A4.5 4.5 0 0 1 12 6.8 4.5 4.5 0 0 1 20.5 9c0 3.8-2.5 7-8.5 11.5zM12 6.8l-2 3.7 3.5 2-2 3.5`],
    wind: [`M3 9h11a3 3 0 1 0-3-3M3 13h15.5a2.8 2.8 0 1 1-2.8 2.8M3 17h7.5a2 2 0 1 1-2 2`],
    flasche: [`M10 3h4M10.5 3v6L5.5 18a2 2 0 0 0 1.8 3h9.4a2 2 0 0 0 1.8-3l-5-9V3M7.8 14.5h8.4`],
    muenzen: [E(9, 7, 5.5, 2.8), `M3.5 7v5c0 1.5 2.5 2.8 5.5 2.8M14.5 7v2.5`, E(15, 13.5, 5.5, 2.8), `M9.5 13.5v4c0 1.5 2.5 2.8 5.5 2.8s5.5-1.3 5.5-2.8v-4`],
    pflaster: [`M4.7 13.5l8.8-8.8a4 4 0 0 1 5.8 5.8l-8.8 8.8a4 4 0 0 1-5.8-5.8zM8.5 9.7l5.8 5.8M12 10.7v.01M13.3 12v.01M10.7 12v.01M12 13.3v.01`],
    lanze: [`M3 21L17 7M14 4.5L20.5 3.5 19.5 10zM5 15l4 4`],
    sturm: [`M4 12h11M11 6.5l6 5.5-6 5.5M20.5 5v14M4 7.5h3M4 16.5h3`],
    sturz: [K(16.5, 5.5, 2.2), `M4 20.5h16M13.5 8.5L8.5 12l3 3-3.5 3M13.5 8.5l1 4 4 1`],
    fahne: [`M6 21V4M6 4.5c4-2 7 2 12 0v8.5c-5 2-8-2-12 0`],
    sonne: [K(12, 12, 4), `M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4`],
    bett: [`M3 19v-13M3 16h18v3M21 16v-3a3 3 0 0 0-3-3h-7v6`, K(7, 11.5, 1.8)],
    bild: [R(3, 5, 18, 14, 2), K(8.5, 10, 1.5), `M4 17.5l5-4 3 2.5 4-4.5 5 5`],
    auffuellen: [`M12 20.5C6 16 3.5 12.8 3.5 9A4.5 4.5 0 0 1 12 6.8 4.5 4.5 0 0 1 20.5 9c0 3.8-2.5 7-8.5 11.5zM12 10v6M9 13h6`],
    schild: [`M12 3l7.5 2.5V11c0 4.5-3 8-7.5 10-4.5-2-7.5-5.5-7.5-10V5.5z`],
    hand: [`M8 12.5V6.3a1.5 1.5 0 0 1 3 0V11M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v7.5c0 4.5-2 7.5-5.5 7.5-3 0-4.3-1.5-7-6a1.5 1.5 0 0 1 2.5-1.7l1 1.2`],
    umhang: [`M9 4h6l4.5 15.5c-2.5 1.5-5 .5-7.5 1.5-2.5-1-5 0-7.5-1.5zM9 4c0 2 1.3 3 3 3s3-1 3-3M12 7v13.5`],
    ruestung: [`M8 4L4 6.5l1.5 5L7 11v9h10v-9l1.5.5 1.5-5L16 4c-.5 2-2 3-4 3S8.5 6 8 4zM12 11v5`],
  },
  WORTE = { '✓': `ja`, '✗': `nein`, '★': `Favorit` },
  SUCHE = new RegExp(`(${Object.keys(ZEICHEN).filter((k) => !/^[a-z]/.test(k)).join(`|`)})\uFE0F?`, `u`);

function Zeichen({ z, gross, wort }) {
  return jsx(`svg`, { class: (gross ? `i` : `i zi`) + (z === `★` ? ` voll` : ``), viewBox: `0 0 24 24`, ...(wort ? { role: `img`, "aria-label": wort } : { "aria-hidden": `true` }), children: ZEICHEN[z].map((f, i) =>
    typeof f == `string` ? jsx(`path`, { d: f }, i)
    : f.w ? jsx(`rect`, { x: f.x, y: f.y, width: f.w, height: f.h, rx: f.r }, i)
    : f.rx ? jsx(`ellipse`, { cx: f.x, cy: f.y, rx: f.rx, ry: f.ry }, i)
    : jsx(`circle`, { cx: f.x, cy: f.y, r: f.r, ...(f.voll ? { fill: `currentColor`, stroke: `none` } : {}) }, i)) });
}
/** Text mit Zeichen → Text und Symbole; steht ein ✓ oder ✗ allein, bekommt es ein Wort für Vorleseprogramme */
function mz(text) {
  if (typeof text != `string` || !SUCHE.test(text)) return text;
  let teile = text.split(SUCHE).filter((x) => x !== ``);
  return teile.map((x, i) => (ZEICHEN[x] ? jsx(Zeichen, { z: x, wort: teile.length === 1 ? WORTE[x] : void 0 }, i) : x));
}
/** 1.150: Inhalt einer Knopf-Kachel – Symbol über dem Text (Klasse „btn kachel“) */
const kachel = (z, text) => [jsx(Zeichen, { z, gross: !0 }), jsx(`span`, { children: text })];
export { Zeichen, kachel, mz };
