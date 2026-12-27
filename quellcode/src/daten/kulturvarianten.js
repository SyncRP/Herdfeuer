// Herdfeuer – Varianten der Kulturen (Elfen seit 1.161, alle übrigen seit 1.162; WdH S. 40–93)
// gp Aufpreis, vn/vnWeg Vor- und Nachteile, sfWahl Geländekunde nach Wahl, tal Änderungen am Talentpaket, talWeg entfallene Talente,
// g Gruppe: je Gruppe eine Variante, `PFLICHT` nennt Gruppen, die man wählen muss; mehr: mit anderen kombinierbar;
// eig, lep, aup, mr, soMin, soMax Grundwerte; sf, sfWahl, sfVerb, sfWeg, sfVerbWeg Sonderfertigkeiten;
// leit/leitWeg Leittalente, zauber weitere Startzauber, zauberVon Liste einer anderen Kultur, t Hinweis in eigenen Worten
const T = `Talent`, KT = `Kampftalent`;
const KAMPF = new Set(`Armbrust|Blasrohr|Bogen|Diskus|Dolche|Fechtwaffen|Hiebwaffen|Infanteriewaffen|Lanzenreiten|Raufen|Ringen|Säbel|Schleuder|Schwerter|Speere|Wurfbeile|Wurfmesser|Wurfspeere|Zweihand-Hiebwaffen|Zweihandflegel`.split(`|`)),
  FREMD = `Garethi|Tulamidya|Rogolan|Thorwalsch|Nujuka|Alaani|Isdira|Mohisch|Oloarkh|Ferkina`;
/** „Schwimmen 1;Fechtwaffen|Schwerter 1;S:Garethi 3;W:Kusliker Zeichen 2“ → Paketzeilen; S Sprache, W Schrift, | zur Wahl */
const z = (t) => t.split(`;`).filter(Boolean).map((x) => {
  let [, art, namen, wert] = x.match(/^(?:([SW]):)?(.+) (-?\d+)$/), l = (namen === `*` ? FREMD : namen).split(`|`);
  return [art === `S` ? `Sprache` : art === `W` ? `Schrift` : KAMPF.has(l[0]) ? KT : T, l[0], Number(wert), ...(l.length > 1 ? [l] : [])];
});
const V = (n, gp, tal = ``, mehr = {}) => ({ n, gp, tal: z(tal), ...mehr });
const GEL = `Geländekunde`, KUS = `W:Kusliker Zeichen`, ADLIG = [`Adlige Abstammung`, `Adliges Erbe`, `Amtsadel`], ADEL = `Voraussetzung: SO mindestens 7 und Vorteil Adlig.`;
const HAFEN = `Schwimmen 1;Menschenkenntnis 1;Überreden 1;Fesseln/Entfesseln 1;Fischen/Angeln 1;Geographie 1;Boote Fahren 1;Seefahrt 1`,
  TEMPEL = `Überreden 2;Geographie 1;Geschichtswissen 1;Götter/Kulte 2;S:* 4`,
  ROUTE = `Etikette 1;Menschenkenntnis 1;Geographie 1;Sagen/Legenden 1;S:* 2;Fahrzeuge Lenken 1`,
  GEBIRGE = `Athletik 1;Klettern 1;Wildnisleben 1`,
  KUESTE = `Schwimmen 2;Fesseln/Entfesseln 1;Fischen/Angeln 1;Geographie 1;Boote Fahren 1;Seefahrt 1`,
  FLUSS = `Schwimmen 2;Fesseln/Entfesseln 1;Fischen/Angeln 1;Seefahrt|Boote Fahren 1;Wettervorhersage 1;Geographie 1`,
  WISSEN = `Etikette 1;Geschichtswissen 1;Heraldik 1;Rechtskunde 1`,
  FLUCHT = [0, `Selbstbeherrschung 1;Sich Verstecken 1;Sinnenschärfe 1;Zechen 1;Menschenkenntnis 1;Götter/Kulte -1;Magiekunde 1`, { eig: { MU: -1 }, t: `Als Fremdsprache gehen auch Zhayad und Zhulchammaqra.` }],
  EXIL = (gp) => V(`Maraskanischer Exilant`, gp, `Diskus 2;Selbstbeherrschung 1;Sich Verkleiden 1;Götter/Kulte 1;Philosophie 1;Heilkunde Gift 1;Stoffe Färben 1`, { g: `Herkunft`, mr: 1, vn: [[`Arroganz`, 5], [`Neugier`, 5]] }),
  KASIMIT = V(`Kasimit`, 1, `Ringen 2;Götter/Kulte 2;Rechtskunde 2;Sagen/Legenden 2`, { g: `Glaube`, vn: [[`Vorurteile`, 5, `gegen alle, die nicht aus der Khôm stammen`]], sonst: [[`Waffenloser Kampfstil Unauer Schule (verbilligt)`]], t: `Ohne Zweitsprache.` }),
  LISTE = `Abrichten|Brauer|Fleischer|Gerber/Kürschner|Grobschmied|Kochen|Seiler|Stoffe Färben|Töpfern|Viehzucht|Webkunst|Winzer|Zimmermann`,
  HANDWERK = `Feuersteinbearbeitung|Fleischer|Gerber/Kürschner|Grobschmied|Holzbearbeitung|Lederarbeiten|Schneidern|Steinmetz|Stoffe Färben|Töpfern|Webkunst|Zimmermann|Bogenbau|Heilkunde Wunden|Abrichten|Handel`,
  KASTE = { g: `Kaste` }, STAMM = { g: `Stamm` },
  SUED = (ort, tal) => V(`Südliche Stadtstaaten: ${ort}`, 2, `Gassenwissen 1;Menschenkenntnis 2;Seefahrt 1${tal ? `;${tal}` : ``}`),
  KASTEN = (drasdech, khurkach) => [
    V(`Ergoch`, 1, `Sich Verstecken 2;Überreden 1`, { ...KASTE, eig: { MU: -2, KO: 1 }, soMin: 0, soMax: 2, talWeg: [`Bogen`], t: `Sklaven. Professionen: Erntehelfer, Feldsklave, Knecht, Leibeigener, Bauhelfer, Holzfäller.` }),
    V(`Grishik`, 3, ``, { ...KASTE, soMin: 1, soMax: 4, t: `Bauern. Professionen: Freibauer, Viehzüchter, Bergmann (selten), Fischer, Hirte, Sammler, Goldsucher.` }),
    V(`Drasdech`, drasdech, `${HANDWERK} 2`, { ...KASTE, eig: { FF: 1 }, soMin: 2, soMax: 4, t: `Handwerker. Professionen: archaischer Handwerker, Tauschhändler, Tierbändiger, Wundarzt; je nach Stamm auch Fuhrmann und Händler.` }),
    V(`Khurkach`, khurkach, `Raufen 1;Hiebwaffen|Säbel 1`, { ...KASTE, eig: { MU: 1 }, soMin: 3, soMax: 5, t: `Krieger und Jäger. Professionen: Großwildjäger, Jäger, Kundschafter, Söldner, Stammeskrieger.` }),
    V(`Okwach`, 8, `Raufen 1;Hiebwaffen|Säbel 1;Überreden 1`, { ...KASTE, eig: { MU: 1, KL: 1 }, soMin: 4, soMax: 5, t: `Elitekrieger, Priester und Schamanen.` }),
  ],
  steppe = { sf: [[GEL, `Steppe`]] };
/** Gruppen, aus denen laut Buch gewählt werden muss */
export const PFLICHT = [`Kaste`, `Stamm`, `Geschlecht`];
export const KULTUR_VARIANTEN = {
  'Mittelländische Städte': [
    V(`Hafenstadt`, 3, HAFEN, { mehr: 1, t: `Auch Städte an großen Flüssen, z. B. Havena, Festum, Perricum.` }),
    V(`Stadt mit wichtigem Tempel`, 2, TEMPEL, { mehr: 1, t: `Angbar, Gareth, Rommilys.` }),
    V(`Siedlerstadt des Nordens`, 1, `Wildnisleben 1;Ackerbau 1;Viehzucht 1;S:Nujuka|Alaani|Oloarkh 3`, { mehr: 1, talWeg: [`Tulamidya`], t: `Uhdenberg, Donnerbach, Riva, Lowangen, Norburg.` }),
    V(`Städtischer Adel`, 1, `Fechtwaffen|Schwerter 1;Etikette 2;Heraldik 2;${KUS} 2`, { mehr: 1, talWeg: [`Infanteriewaffen`, `Gassenwissen`], soMin: 7, brauchtVn: ADLIG, t: ADEL }),
    V(`Kannemünde oder Mhanerhaven`, 3, `Menschenkenntnis 1;Überreden 1;Geographie 1;Rechnen 1;Boote Fahren|Fischen/Angeln|Kochen 1`, { mehr: 1, talWeg: [`Tulamidya`], sfVerb: [[`Kulturkunde`, `Tulamidenlande`]], t: `Tulamidya ist hier Zweitsprache.` }),
    V(`Flüchtling aus borbaradianisch besetzten Städten`, FLUCHT[0], FLUCHT[1], { ...FLUCHT[2], mehr: 1 }), EXIL(2),
  ],
  'Mittelländische Landbevölkerung': [
    V(`Küste oder großer Fluss`, 3, KUESTE, { mehr: 1 }), V(`Wichtige Handelsroute`, 2, ROUTE, { mehr: 1 }),
    V(`Weiden und Greifenfurt`, 2, `Selbstbeherrschung 1;Fallenstellen 1;Wildnisleben 1;Viehzucht 1`, { mehr: 1 }), V(`Gebirge`, 1, GEBIRGE, { mehr: 1 }),
    V(`Fern der Zivilisation`, 4, `Athletik 1;Menschenkenntnis -1;Überreden -1;Fährtensuchen 1;Orientierung 1;Wettervorhersage 1;Wildnisleben 2;Pflanzenkunde 1;Tierkunde 1`, { mehr: 1, sfWahl: [[[GEL, `Wald`], [GEL, `Gebirge`], [GEL, `Sumpf`], [GEL, `Steppe`], [GEL, `Eis`]]] }),
    V(`Landadel`, 3, `Schwerter 1;Reiten 1;${WISSEN};${KUS} 2`, { mehr: 1, talWeg: [`Infanteriewaffen`], soMin: 7, brauchtVn: ADLIG, t: ADEL }),
    V(`Jilaskan`, 4, `Dolche -1;Hiebwaffen 1;Selbstbeherrschung 2;Singen 2;Zechen -1;Überreden -1;Götter/Kulte 2;Pflanzenkunde 1;Rechtskunde 2;Tierkunde 1;Heilkunde Gift 1`, { mehr: 1, talWeg: [`Tulamidya`], sfVerb: [[GEL, `Maraskan`]] }),
    V(`Borbaradianisch besetztes Gebiet`, FLUCHT[0], FLUCHT[1], { ...FLUCHT[2], mehr: 1 }),
  ],
  'Andergast und Nostria': [
    V(`Stadt`, 0, `Armbrust|Bogen 1;Infanteriewaffen 1;Menschenkenntnis 1;Überreden 1;Wildnisleben -1`, { talWeg: [`Wurfspeere`, `Speere`, `Fallenstellen`], t: `Andergast, Nostria, Salza, Joborn.` }),
    V(`Landadel`, 3, `Schwerter|Hiebwaffen 1;Reiten 2;${WISSEN};${KUS} 2`, { talWeg: [`Speere`], soMin: 7, brauchtVn: ADLIG, t: ADEL }),
    V(`Gebirge`, 1, `Athletik 1;Klettern 1;Fährtensuchen 1`, { sfVerbWeg: [GEL], sfVerb: [[GEL, `Gebirge oder Wald`]] }),
    V(`Küste`, 2, `Schwimmen 1;Fesseln/Entfesseln 1;Fischen/Angeln 2;Seefahrt|Boote Fahren 2`, { sfVerbWeg: [GEL], sfVerb: [[GEL, `Meer oder Wald`]] }),
    V(`Teshkalien`, 4, `Reiten 2;Fährtensuchen 2;Fallenstellen 1;Orientierung 1;Abrichten 2;Fahrzeuge Lenken 2`, steppe),
  ],
  Bornland: [
    V(`Landstadt`, 3, `Bogen 1;Infanteriewaffen 1;Überreden 1;Geographie 1;${LISTE} 2`, { t: `Firunen, Norburg, Notmark, Ouvenmas, Rodebrannt.` }), V(`Küste`, 3, KUESTE),
    V(`Landadel (Bronnjar)`, 5, `Bogen 1;Hiebwaffen|Schwerter 1;Reiten 2;Zechen 1;Etikette 1;Geschichtswissen 1;Heraldik 2;Hauswirtschaft 1`, { soMin: 7, brauchtVn: ADLIG, t: ADEL }),
  ],
  'Svellttal und Nordlande': [
    V(`Stadt`, 0, `Infanteriewaffen 1;Körperbeherrschung -1;Menschenkenntnis 1;Überreden 1;Götter/Kulte 1`, { talWeg: [`Speere`, `Fallenstellen`], t: `Gashok, Tiefhusen, Tjolmar.` }),
    V(`Kleinstadt`, -1, `Armbrust|Bogen|Wurfmesser 1;Infanteriewaffen|Speere 1;Körperbeherrschung -1;Menschenkenntnis 1;Überreden 1;Götter/Kulte 1`, { talWeg: [`Bogen`, `Speere`, `Fallenstellen`] }),
    V(`Küste oder großer Fluss`, 2, `Bogen|Wurfbeile|Wurfspeere 1;Schwimmen 1;Fesseln/Entfesseln 1;Fischen/Angeln 1;Wettervorhersage 1;Holzbearbeitung 1;Boote Fahren 1`, { talWeg: [`Bogen`] }),
    V(`Fern der Zivilisation`, 2, `Athletik 1;Reiten 1;Fischen/Angeln 1;Wettervorhersage 1;S:Goblinisch|Alaani|Garethi|Nujuka|Ologhaijan|Oloarkh|Isdira|Thorwalsch 2;Fahrzeuge Lenken 1`),
    V(`Flüchtling aus Glorania`, -1, `Schwimmen -1;Skifahren 2;Sinnenschärfe 1;Fährtensuchen 1;Magiekunde 1`, { eig: { MU: -1 }, lep: -1, talWeg: [`Pflanzenkunde`], sf: [[GEL, `Eis`]], sfVerbWeg: [GEL], sfVerb: [[GEL, `Steppe`]] }),
  ],
  Almada: [
    V(`Stadt am Yaquir`, 2, HAFEN, { t: `Punin, Ragath.` }), V(`Ort mit wichtigem Tempel`, 2, TEMPEL, { t: `Punin, Brig-Lo.` }),
    V(`Städtischer Adel`, 2, `Fechtwaffen|Schwerter 1;Etikette 2;Geschichtswissen 1;Heraldik 2;${KUS} 2`, { talWeg: [`Infanteriewaffen`], soMin: 7, brauchtVn: ADLIG, t: ADEL }),
    V(`Wichtige Handelsroute`, 1, ROUTE), V(`Gebirge`, 1, GEBIRGE), V(`Landadel`, 2, `Schwerter 1;Reiten 1;${WISSEN};${KUS} 4`, { talWeg: [`Infanteriewaffen`], soMin: 7, brauchtVn: ADLIG, t: ADEL }),
  ],
  Horasreich: [
    V(`Hafenstadt`, 3, HAFEN, { t: `Auch Städte an großen Flüssen: Kuslik, Grangor, Vinsalt.` }), V(`Stadt mit wichtigem Tempel`, 2, TEMPEL, { t: `Kuslik, Bethana, Arivor, Neetha.` }),
    V(`Städtischer Adel`, 1, `Fechtwaffen|Schwerter 1;Etikette 2;Geschichtswissen 1;Heraldik 2;${KUS} 2`, { talWeg: [`Infanteriewaffen`], soMin: 7, brauchtVn: ADLIG, t: ADEL }),
    V(`Dorf an Küste oder Fluss`, 3, KUESTE), V(`Wichtige Handelsroute`, 2, ROUTE), V(`Gebirge`, 1, GEBIRGE),
    V(`Fernab der Zivilisation (Chababien)`, 1, `Bogen|Armbrust 1;Speere 1;Raufen 1;Ringen 1;Athletik 1;Etikette -1;Fährtensuchen 1;Fallenstellen 1;Fischen/Angeln 1;Wildnisleben 2;S:Tulamidya|Mohisch 5;Ackerbau|Hauswirtschaft|Viehzucht 1;Holzbearbeitung 1`, { talWeg: [`Armbrust`, `Infanteriewaffen`, `Fechtwaffen`, `Gassenwissen`, `Rechtskunde`, `Tulamidya`, `Ackerbau`] }),
    V(`Landadel`, 2, `Schwerter 1;Reiten 2;${WISSEN};${KUS} 2`, { talWeg: [`Infanteriewaffen`], soMin: 7, brauchtVn: ADLIG, t: ADEL }),
  ],
  Zyklopeninseln: [V(`Landadel`, 2, `Bogen 1;Hiebwaffen 1;${WISSEN};${KUS} 2`, { talWeg: [`Schleuder`], soMin: 7, brauchtVn: ADLIG, t: ADEL })],
  Aranien: [
    V(`Frauen`, 0, `Etikette 1;Menschenkenntnis 1`, { g: `Geschlecht` }), V(`Männer`, 0, `Ackerbau|Viehzucht 1`, { g: `Geschlecht` }),
    V(`Stadt`, 2, `Gassenwissen 1;Überreden 1`, { sf: [[`Ortskenntnis`]], t: `Anchopal, Baburin, Zorgan, Elburum, Llanka.` }),
    V(`Küste oder Barun-Ulah`, 2, `Schwimmen 2;Fesseln/Entfesseln 1;Fischen/Angeln 1;Seefahrt 1;Geographie 1;Boote Fahren 1`),
    V(`Adel`, 2, `Säbel 1;Reiten|Fahrzeuge Lenken 1;Etikette 2;Geschichtswissen 1;Rechtskunde 1;W:Kusliker Zeichen|Tulamidya 2`, { soMin: 7, brauchtVn: ADLIG, t: ADEL }),
  ],
  Mhanadistan: [
    V(`Wichtige Handelsroute`, 1, `Etikette 1;Menschenkenntnis 1;Geographie 1;Rechnen 1;Schätzen 1`),
    V(`Fern der Zivilisation`, 1, `Bogen|Schleuder|Zweihandflegel 1;Athletik|Klettern 1;Selbstbeherrschung 1;Überreden -1;Orientierung 1;Wildnisleben 1;Kochen 1`, { t: `Ohne Zweitsprache.` }),
    V(`Küste oder großer Fluss`, 3, FLUSS),
    V(`Tulamidischer Nomadenstamm`, 2, `Bogen|Schleuder 1;Athletik 1;Körperbeherrschung 1;Reiten 2;Orientierung 1;Wildnisleben 1;Rechnen 1`, { talWeg: [`Etikette`, `Überreden`, `Ackerbau`], t: `Zweitsprache darf auch Ferkina sein.` }), KASIMIT,
  ],
  'Tulamidische Stadtstaaten': [V(`See- oder Mhanadihafen`, 3, FLUSS), KASIMIT, EXIL(0)],
  'Novadis (Männer)': [V(`Wüstenoase`, -2, `Klettern 2;Reiten -2;Menschenkenntnis 1;Überreden 1;Orientierung -2;Ackerbau 1`, { talWeg: [`Bogen`, `Lanzenreiten`, `Wurfspeere`] })],
  'Novadis (Frauen)': [V(`Wüstenoase`, -1, `Athletik -1;Körperbeherrschung -1;Reiten -1;Orientierung -2;Ackerbau 1;Hauswirtschaft 1;Lederarbeiten -1`)],
  Thorwal: [V(`Binnenland`, 1, `Zweihand-Hiebwaffen 1;Athletik 1;Klettern 1;Schwimmen -1;Fährtensuchen 1;Fallenstellen 1;Fischen/Angeln -2;Orientierung -1;Wildnisleben 2;Boote Fahren -1;Ackerbau|Brauer|Grobschmied|Holzbearbeitung|Lederarbeiten|Schneidern|Stoffe Färben|Viehzucht|Webkunst 1;Viehzucht|Ackerbau|Brauer|Grobschmied|Holzbearbeitung|Lederarbeiten|Schneidern|Stoffe Färben|Webkunst 1`, { talWeg: [`Seefahrt`], sfVerbWeg: [GEL], sfVerb: [[GEL, `Gebirge oder Eis`]] })],
  Dschungelstämme: [
    V(`Tschopukikuha`, -1, `Singen 1;Musizieren 2`, { vnWeg: [`Hitzeresistenz`] }),
    V(`Bergstamm`, -1, `Klettern 2;Schwimmen -1;Boote Fahren -1;Feuersteinbearbeitung 1`, { aup: 2, vnWeg: [`Hitzeresistenz`] }),
    V(`Haipu`, 2, `Klettern -2;Schwimmen 3;Sich Verstecken -1;Fährtensuchen -1;Fischen/Angeln 1;Wildnisleben -1;Boote Fahren 2`, { vnWeg: [`Meeresangst`] }),
  ],
  'Verlorene Stämme': [
    V(`Shokubunga`, -1, `Singen 1;Musizieren 2`, { vnWeg: [`Hitzeresistenz`] }),
    V(`Chirakah`, -2, `Bogen|Wurfspeere 3;Ringen -1;Klettern 1;Körperbeherrschung -1;Schleichen -2;Schwimmen -1;Sich Verstecken -2;Zechen 1;Fährtensuchen -2;Orientierung -2;Wildnisleben -1;Tierkunde 1;Ackerbau|Viehzucht 1;Heilkunde Gift -1;Heilkunde Krankheiten 1;Heilkunde Wunden 1`, { mr: 1, talWeg: [`Blasrohr`, `Fesseln/Entfesseln`], t: `Als Professionen gehen zusätzlich Soldat, Bauer und Tagelöhner.` }),
  ],
  Maraskan: [
    V(`Dschungel`, 5, `Athletik 1;Klettern 1;Körperbeherrschung 1;Schleichen 1;Sich Verstecken 1;Sinnenschärfe 2;Fährtensuchen 1;Fischen/Angeln 1;Orientierung 1;Wildnisleben 2;Pflanzenkunde 1;Tierkunde 1`, { sf: [[GEL, `Maraskan`]] }),
    V(`Küste`, 3, `Wurfspeere 1;Schwimmen 1;Sinnenschärfe 1;Fischen/Angeln 2;Tierkunde 1;Boote Fahren 1;Seefahrt 1`), V(`Stadt`, 1, `Menschenkenntnis 2;Überreden 1;Schätzen 1`, { t: `Exilanten wählen die Kultur ihres Exils (Tulamidische Stadtstaaten, Mittelländische Städte oder Südaventurien) und dort „Maraskanischer Exilant“.` }),
  ],
  Südaventurien: [
    SUED(`Al'Anfa`, `Gassenwissen 1;Götter/Kulte 2`), SUED(`Brabak`, `S:Thorwalsch 2;Seefahrt 1`), SUED(`Charypso oder Sylla`, `Schwimmen 1;Boote Fahren 1`), SUED(`Chorhop`, `S:Tulamidya 2;Holzbearbeitung 2`),
    SUED(`Hôt-Alem`, `Götter/Kulte 1;S:Mohisch 4`), SUED(`Khefu`, `Wildnisleben 2;Geschichtswissen 1`), SUED(`Mengbilla`, `Heilkunde Gift 1`), SUED(`Mirham`, `Etikette 1`),
    V(`Kolonialhafen`, 3, `Hiebwaffen 1;Fischen/Angeln 2;Wildnisleben 1;Geographie 1;S:Mohisch 2;Holzbearbeitung 1;Lederarbeiten 1;Seefahrt 2`),
    V(`Dschungeldorf oder Plantage`, 0, `Hiebwaffen 1;Säbel 1;Wildnisleben 2;Pflanzenkunde 2;Tierkunde 1;Ackerbau|Fallenstellen 1`, { vnWeg: [`Soziale Anpassungsfähigkeit`], talWeg: [`Gassenwissen`] }),
    V(`Selem`, 2, `Philosophie|Heilkunde Seele 1;S:Mohisch|Garethi|Rssahh|Tulamidya|Zelemja 4`, { talWeg: [`Tulamidya`, `Mohisch`], sfVerb: [[`Kulturkunde`, `Stammes-Achaz`], [GEL, `Sumpf`]], t: `Mutter- und Zweitsprache aus Garethi, Rssahh, Tulamidya und Zelemja.` }), EXIL(2),
  ],
  Nivesenstämme: [V(`Halbsesshafter Küstenstamm`, 1, `Schwimmen 1;Boote Fahren 2`, { t: `Als Profession geht zusätzlich Robbenjäger.` })],
  'Nuanaä-Lie': [V(`Nauoke`, 10, `Raufen 2;Ringen 3;Speere 1;Athletik 1;Klettern 1;Körperbeherrschung 1;Schleichen 1;Selbstbeherrschung 2;Sinnenschärfe 1;Fährtensuchen 1;Orientierung 1;Tierkunde 2`, { vn: [[`Wolfskind`, 0, `willentliche Verwandlung`]], brauchtVn: [`Viertelzauberer`, `Halbzauberer`, `Vollzauberer`], t: `Setzt den Vorteil Viertelzauberer voraus.` })],
  'Orkland-Orks': [
    ...KASTEN(5, 5),
    V(`Korogai`, 3, `Bergbau 1;Grobschmied 1`, { ...STAMM, mr: 1, sf: [[`Meister der Improvisation`]] }), V(`Mokolash`, 3, `Schwimmen 2;Fischen/Angeln 2;Boote Fahren 1`, { ...STAMM, sf: [[GEL, `Sumpf`]] }),
    V(`Olochtai`, 4, `Ringen 1;Klettern 2;Wildnisleben 2;Feuersteinbearbeitung 2`, { ...STAMM, aup: 2, vn: [[`Speisegebote`, 0, `nur rohes Fleisch`]], sf: [[GEL, `Steppe`]], sfWahl: [[[GEL, `Gebirge`], [GEL, `Eis`]]], sfVerb: [[GEL, `Gebirge oder Eis`]] }),
    V(`Orichai`, 2, `Ackerbau 1;Feuersteinbearbeitung 1;Holzbearbeitung 1;Lederarbeiten 1;Viehzucht 1`, { ...STAMM, ...steppe }),
    V(`Truanzhai`, 3, `Klettern 1;Orientierung 1;Wildnisleben 1;Lederarbeiten 1`, { ...STAMM, sf: [[GEL, `Gebirge`], [GEL, `Steppe`]] }),
    V(`Tscharshai`, 5, `Überreden 1;Rechnen 2;Schätzen 2;Fahrzeuge Lenken 2`, { ...STAMM, eig: { KL: 1 }, ...steppe }),
    V(`Zholochai`, 4, `Raufen 1;Ringen 1;Fährtensuchen 1;Kriegskunst 1`, { ...STAMM, eig: { MU: 1 }, ...steppe }),
  ],
  'Svellttal-Besatzer': KASTEN(6, 6),
  Goblinstamm: [
    V(`Männer`, 4, ``, { g: `Geschlecht` }),
    V(`Frauen`, 5, `Athletik -1;Lehren 1;Menschenkenntnis 2;Fährtensuchen -1;Wildnisleben -1;Heilkunde Krankheiten 1;Holzbearbeitung 1;Kochen 1;Lederarbeiten 1`, { g: `Geschlecht`, talWeg: [`Bogen`, `Geschichtswissen`], t: `Nur Goblinfrauen können magiebegabt sein.` }),
    V(`Ebene`, 4, `Reiten 2;S:Garethi 3;Abrichten 2`, steppe), V(`Gebirge`, 3, `Klettern 3`, { sf: [[GEL, `Gebirge`]] }),
    V(`Schneegoblins`, 1, `Klettern 2;Körperbeherrschung 2`, { vn: [[`Hitzeempfindlichkeit`]], sf: [[GEL, `Eis`]], t: `Als Profession geht zusätzlich Robbenjäger.` }),
  ],
  'Stammes-Achaz': [
    V(`Maraskan`, 0, `Schwimmen -1;Pflanzenkunde 1;Tierkunde 2;Boote Fahren -1`),
    V(`Orkland`, 0, `Wurfspeere 2;S:Ologhaijan|Oloarkh 2`, { talWeg: [`Blasrohr`, `Tulamidya`], sfWahlWeg: 1, sf: [[GEL, `Sumpf`]], sfVerbWeg: [GEL], sfVerb: [[GEL, `Steppe`]] }),
    V(`Echsensümpfe`, 1, ``, { sfWahlWeg: 1, sfVerbWeg: [GEL], sf: [[GEL, `Dschungel`], [GEL, `Sumpf`]] }),
    V(`Loch Harodrôl`, 3, `Schwimmen 1;Fischen/Angeln 2;Tierkunde 2;Boote Fahren 2`, { sonst: [[`Talentspezialisierung Schwimmen (Tauchen)`]] }),
    V(`Waldinseln oder Südaventurien`, 0, `S:Mohisch 2`, { talWeg: [`Tulamidya`] }),
  ],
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
    { n: `Küste und Inseln`, gp: 0, sfWeg: [GEL], sfWahl: [[[GEL, `Eis`], [GEL, `Meer`]]],
      tal: [[T, `Klettern`, -1], [T, `Fährtensuchen`, -2], [T, `Fesseln/Entfesseln`, 1], [T, `Fischen/Angeln`, 1]], t: `Als Geländekunde gibt es Eis oder Meer.` },
  ],
};
/** Verweltlichte Elfen (WdH S. 76): ohne Elfische Weltsicht, 5 GP, 3 AsP und 1 MR weniger */
export const WELTLICH_KULTUREN = [`Auelfische Sippe`, `Elfische Siedlung`, `Firnelfische Sippe`];
