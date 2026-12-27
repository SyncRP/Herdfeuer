// Herdfeuer – Varianten der elfischen Kulturen (seit 1.161, WdH S. 76 f., 81)
// gp Aufpreis, vn/vnWeg Vor- und Nachteile, sfWahl Geländekunde nach Wahl, tal Änderungen am Talentpaket, talWeg entfallene Talente,
// leit/leitWeg Leittalente, zauber weitere Startzauber, zauberVon Liste einer anderen Kultur, t Hinweis in eigenen Worten
const T = `Talent`, KT = `Kampftalent`;
export const KULTUR_VARIANTEN = {
  'Auelfische Sippe': [
    { n: `Hoher Norden`, gp: 0, vnWeg: [`Neugier`], vn: [[`Arroganz`, 5]], talWeg: [`Betören`],
      tal: [[KT, `Speere`, 2, [`Speere`, `Wurfspeere`]], [T, `Schwimmen`, -2], [T, `Sich Verstecken`, -1], [T, `Skifahren`, 1], [T, `Magiekunde`, -2], [T, `Pflanzenkunde`, -1], [T, `Tierkunde`, 1], [T, `Boote Fahren`, 2]],
      leitWeg: [`Heilkunde Wunden`], leit: [`Boote Fahren`], zauber: [`Firnlauf`, `Metamorpho Gletscherform`], t: `Sippen nördlich und östlich des Nuran Riva mit wenig Kontakt zu Menschen.` },
  ],
  'Elfische Siedlung': [
    { n: `Südliche Mittellande`, gp: 1,
      tal: [[KT, `Bogen`, -1], [T, `Fährtensuchen`, -1], [T, `Fischen/Angeln`, 1], [T, `Wildnisleben`, -1], [T, `Pflanzenkunde`, 1], [T, `Sagen/Legenden`, 1], [T, `Sprachen kennen: Asdharia`, 4, [`Sprachen kennen: Asdharia`, `Lesen/Schreiben: Isdira`]], [T, `Ackerbau`, 2]],
      leitWeg: [`Wildnisleben`], leit: [`Pflanzenkunde`], t: `Almada und Garetien.` },
    { n: `Großstadt`, gp: -1,
      tal: [[KT, `Bogen`, -2], [T, `Schwimmen`, -2], [T, `Überreden`, 1], [T, `Fährtensuchen`, -1], [T, `Wildnisleben`, -2], [T, `Rechtskunde`, 2], [T, `Kochen`, 1]],
      t: `Lowangen und Punin. Als Professionen gehen zusätzlich Einbrecher, Krämer, Kurtisane, Bader und Apothekarius.` },
    { n: `Firnelfisch beeinflusst`, gp: 1,
      tal: [[T, `Schwimmen`, -1], [T, `Skifahren`, 1], [T, `Betören`, -2], [T, `Fischen/Angeln`, 1], [T, `Wettervorhersage`, 1]],
      t: `Olport und Keamonmund. Nicht möglich sind Bauer, Botenreiter, Gaukler, Hirte, Hofkünstler und Taugenichts, dafür Walfänger oder Haijäger.` },
    { n: `Waldelfisch beeinflusst`, gp: 2, vnWeg: [`Neugier`], tal: [[T, `Klettern`, 1]], zauberVon: `Waldelfische Sippe`,
      t: `Donnerbach, Gerasim und Kvirasim. Nicht möglich sind Hirte, Hofkünstler und Taugenichts.` },
  ],
  'Firnelfische Sippe': [
    { n: `Küste und Inseln`, gp: 0, gelaendeWahl: [`Eis`, `Meer`],
      tal: [[T, `Klettern`, -1], [T, `Fährtensuchen`, -2], [T, `Fesseln/Entfesseln`, 1], [T, `Fischen/Angeln`, 1]], t: `Als Geländekunde gibt es Eis oder Meer.` },
  ],
};
/** Verweltlichte Elfen (WdH S. 76): ohne Elfische Weltsicht, 5 GP, 3 AsP und 1 MR weniger */
export const WELTLICH_KULTUREN = [`Auelfische Sippe`, `Elfische Siedlung`, `Firnelfische Sippe`];
