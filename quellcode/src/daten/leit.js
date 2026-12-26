// Herdfeuer – Leittalente der Elfen (seit 1.160, WdH S. 75–81, 163–166, 262)
// Ohne den Aufschlag der Elfischen Weltsicht zu steigern; `wahl`: n Talente aus der Liste nach Wahl
export const LEIT_NATUR = [`Athletik`, `Körperbeherrschung`, `Malen/Zeichnen`, `Musizieren`, `Orientierung`, `Schleichen`, `Singen`, `Sinnenschärfe`, `Tanzen`, `Wettervorhersage`,
  `Sprachen kennen: Isdira`, `Sprachen kennen: Asdharia`, `Lesen/Schreiben: Isdira`, `Lesen/Schreiben: Asdharia`];
export const LEIT_KULTUR = {
  'Auelfische Sippe': { l: [`Bogen`, `Schwimmen`, `Sich Verstecken`, `Fährtensuchen`, `Fischen/Angeln`, `Wildnisleben`, `Heilkunde Wunden`], wahl: [{ n: 1, aus: [`Bogenbau`, `Boote Fahren`] }], gelaende: `Sumpf` },
  'Elfische Siedlung': { l: [`Bogen`, `Schwimmen`, `Fischen/Angeln`, `Wildnisleben`, `Holzbearbeitung`], wahl: [{ n: 2, aus: [`Abrichten`, `Bogenbau`, `Boote Fahren`, `Heilkunde Gift`, `Heilkunde Wunden`], text: `aus dieser Liste (Malen/Zeichnen ist immer Leittalent)` }, { n: 1, gruppe: `Sprachen`, text: `Zweitsprache des Wohnorts` }] },
  'Steppenelfische Sippe': { l: [`Bogen`, `Reiten`, `Selbstbeherrschung`, `Sich Verstecken`, `Fährtensuchen`, `Wildnisleben`, `Tierkunde`, `Abrichten`], gelaende: `Steppe` },
  'Waldelfische Sippe': { l: [`Klettern`, `Sich Verstecken`, `Fährtensuchen`, `Wildnisleben`, `Pflanzenkunde`, `Tierkunde`, `Holzbearbeitung`], wahl: [{ n: 1, aus: [`Bogen`, `Wurfspeere`] }], gelaende: `Wald` },
  'Firnelfische Sippe': { l: [`Klettern`, `Selbstbeherrschung`, `Sich Verstecken`, `Fischen/Angeln`, `Wildnisleben`], wahl: [{ n: 1, aus: [`Bogen`, `Wurfspeere`] }, { n: 2, aus: [`Boote Fahren`, `Feuersteinbearbeitung`, `Gerber/Kürschner`, `Heilkunde Wunden`, `Holzbearbeitung`, `Lederarbeiten`, `Schneidern`] }], gelaende: `Eis` },
};
const LAEUFER = [`Tierkunde`],
  KAEMPFER = { l: [`Selbstbeherrschung`, `Kriegskunst`, `Heilkunde Wunden`], wahl: [{ n: 1, aus: [`Fechtwaffen`, `Hiebwaffen`, `Säbel`, `Schwerter`, `Speere`, `Stäbe`] }] },
  SAENGER = { l: [`Menschenkenntnis`, `Überzeugen`, `Geschichtswissen`, `Magiekunde`, `Sagen/Legenden`] },
  BESCHUETZER = { l: [`Überreden`, `Magiekunde`, `Kriegskunst`] };
export const LEIT_PROFESSION = {
  Bewahrer: { l: [`Pflanzenkunde`, `Tierkunde`], wahl: [{ n: 2, gruppe: `Handwerk` }] },
  // die beiden Magischen Meisterhandwerke gehören zu den vier
  Former: { l: [], wahl: [{ n: 4, gruppe: `Handwerk`, auchGruppe: `Wissen`, text: `Handwerks- oder passende Wissenstalente (die beiden Magischen Meisterhandwerke zählen dazu)` }] },
  'Auelfischer Kämpfer': KAEMPFER, 'Steppenelfischer Kämpfer': KAEMPFER, 'Waldelfischer Kämpfer': KAEMPFER, 'Firnelfischer Kämpfer': KAEMPFER, Kämpfer: KAEMPFER,
  Legendensänger: SAENGER, Unterhändler: SAENGER,
  Auenläufer: { l: [...LAEUFER, `Stimmen Imitieren`, `Pflanzenkunde`] },
  Steppenreiter: { l: [...LAEUFER, `Stimmen Imitieren`, `Pflanzenkunde`] },
  Wipfelläufer: { l: [...LAEUFER, `Stimmen Imitieren`, `Heilkunde Gift`] },
  Schneeläufer: { l: [...LAEUFER, `Skifahren`, `Boote Fahren`] },
  Wildnisläufer: { l: LAEUFER },
  Zauberweber: { l: [`Lehren`, `Magiekunde`, `Sternenkunde`] },
  Beschützer: BESCHUETZER, 'Zauberweber – Beschützer': BESCHUETZER,
  Wanderer: { l: [`Überreden`, `Geographie`], wahl: [{ n: 1, gruppe: `Sprachen`, text: `eine Fremdsprache` }] },
};
/** Sonderfertigkeiten ohne den Aufschlag von 50 % (WdH S. 76) */
export const LEIT_SF = [`Ausweichen I`, `Ausweichen II`, `Ausweichen III`, `Gefäß der Sterne`, `Große Meditation`, `Meisterliche Regeneration`, `Ortskenntnis`, `Regeneration`, `Regeneration I`, `Regeneration II`, `Salasandra`, `Simultanzaubern`, `Tierischer Begleiter`, `Zauberkontrolle`, `Zauber unterbrechen`, `Zauber vereinigen`];
