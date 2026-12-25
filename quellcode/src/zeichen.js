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
  },
  WORTE = { '✓': `ja`, '✗': `nein`, '★': `Favorit` },
  SUCHE = new RegExp(`(${Object.keys(ZEICHEN).join(`|`)})\uFE0F?`, `u`);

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
export { Zeichen, mz };
