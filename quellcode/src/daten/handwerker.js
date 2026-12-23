// Herdfeuer 1.132: Handwerksberufe nach Wege der Helden S. 150 – nur Spielwerte, kein Buchtext.
// n: Beruf, v: zusätzliche Voraussetzung (Buch), h: vorgeschlagenes Haupttalent (das Buch nennt es nicht; u: Vorschlag ist Auslegung), z: nur Angroschim
export const HANDWERK_BERUFE = [
  { n: `Bogenbauer / Armbruster`, v: `FF 13, KK 12`, h: `Bogenbau` },
  { n: `Brauer`, v: `KL 11, IN 11, KO 11, KK 11`, h: `Brauer` },
  { n: `Brot- und Zuckerbäcker`, v: `IN 11, KK 11`, h: `Kochen`, u: 1 },
  { n: `Edelsteinschleifer / Steinschneider / Juwelier`, v: `FF 13`, h: `Steinschneider/Juwelier` },
  { n: `Färber`, v: `IN 11`, h: `Stoffe Färben` },
  { n: `Fleischer / Metzger / Schlachter`, v: `KK 12`, h: `Fleischer` },
  { n: `Gerber / Kürschner`, v: `KO 12`, h: `Gerber/Kürschner` },
  { n: `Glasbläser`, v: `FF 12, KO 11`, h: `Glaskunst` },
  { n: `Goldschmied / Feinschmied / Graveur`, v: `FF 13`, h: `Feinmechanik`, u: 1 },
  { n: `Grobschmied`, v: `KK 13`, h: `Grobschmied` },
  { n: `Gussmaurer`, v: `KO 12, KK 12`, h: `Maurer`, u: 1, z: 1 },
  { n: `Harnischmacher / Plättner`, v: `KK 12, FF 12`, h: `Grobschmied`, u: 1 },
  { n: `Instrumentenbauer`, v: `IN 12, FF 12`, h: `Instrumentenbauer` },
  { n: `Koch`, v: `IN 11`, h: `Kochen` },
  { n: `Kristallzüchter`, v: `FF 13`, h: `Kristallzucht`, z: 1 },
  { n: `Maurer`, v: `KK 12, KO 12`, h: `Maurer` },
  { n: `Porzellanbrenner`, v: `FF 12`, h: `Töpfern`, u: 1 },
  { n: `Sattler / Schuster`, v: `FF 12`, h: `Lederarbeiten` },
  { n: `Schneider`, v: `FF 12`, h: `Schneidern` },
  { n: `Schreiner / Tischler`, v: `IN 11`, h: `Holzbearbeitung` },
  { n: `Segelmacher`, v: `GE 11`, h: `Schneidern`, u: 1 },
  { n: `Seiler`, v: ``, h: `Seiler` },
  { n: `Spengler`, v: `KK 12`, h: `Grobschmied`, u: 1 },
  { n: `Steinmetz`, v: `FF 11, KK 12`, h: `Steinmetz` },
  { n: `Stellmacher / Wagner / Küfer`, v: `FF 11`, h: `Stellmacher` },
  { n: `Tätowierer`, v: `FF 13`, h: `Tätowieren` },
  { n: `Töpfer`, v: `FF 12`, h: `Töpfern` },
  { n: `Waffenschmied`, v: `FF 12, KK 12`, h: `Grobschmied`, u: 1 },
  { n: `Weber`, v: `FF 12`, h: `Webkunst` },
  { n: `Zimmermann / Schiffszimmermann / Dachdecker`, v: `FF 12, GE 11, KK 11`, h: `Zimmermann` },
];
export const berufVon = (n) => HANDWERK_BERUFE.find((x) => x.n === n) ?? null;
// städtische und dörfliche Handwerker: 1 × +7, 2 × +4, 4 × +2; archaische: 2 × +5, 2 × +4, 3 × +2
export const handwerkArt = (prof) => (prof === `Handwerker` ? { haupt: 1, hauptWert: 7, vier: 2, zwei: 4 } : /^Archaische[r]? Handwerker/.test(prof ?? ``) ? { haupt: 2, hauptWert: 5, vier: 2, zwei: 3 } : null);
