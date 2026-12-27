// Herdfeuer – Spieldaten (nur Werte, kein Buchtext): Vorgaben von Rasse und Kultur nach Wege der Helden (seit 1.95)
// vn: automatische Vor- und Nachteile als [Name in der App, Stufe/Wert, Ziel]
// wahl: „A oder B“ – Liste von Möglichkeiten, die erste ist voreingestellt
// sonst: automatische Vor-/Nachteile ohne eigenen Eintrag in der App (nur Anzeige)
// sfVerb: verbilligte Sonderfertigkeiten (halbe Kosten, WdH S. 39) als [Name in der App, Ziel]
// groesse: Körpergröße in Halbfingern (cm) als Formel, gewicht: Gewicht = Größe − gewicht (Stein)

const UNF = `Unfähigkeit für [Talent]`;
const UNFG = `Unfähigkeit für [Talentgruppe]`;
const ELF_N = [[`Sensibler Geruchssinn 6`], [`Zweistimmiger Gesang`]];

export const RASSE_VORGABEN = {
  Mittelländer: { groesse: `160+2W20`, gewicht: 100, q: 25 },
  Tulamiden: { groesse: `155+2W20`, gewicht: 105, q: 26 },
  Thorwaler: { groesse: `168+2W20`, gewicht: 95, vn: [[`Jähzorn`, 6]], q: 26 },
  Nivesen: { groesse: `155+2W20`, gewicht: 110, q: 27 },
  Norbarden: { groesse: `158+2W20`, gewicht: 100, q: 27 },
  Trollzacker: { groesse: `195+1W20`, gewicht: 100, vn: [[`Platzangst`, 6]], q: 28 },
  Rochshaz: { groesse: `215+1W20`, gewicht: 95, vn: [[`Platzangst`, 6], [`Jähzorn`, 6]], q: 28 },
  Waldmenschen: { groesse: `152+3W6`, gewicht: 110, q: 28 },
  Tocamuyac: { sf: [[GELAENDE, `Meer`]],  groesse: `142+3W6`, gewicht: 110, vn: [[`Kleinwüchsig`]], q: 28 },
  Utulus: { groesse: `165+2W20`, gewicht: 110, vn: [[`Hitzeresistenz`]], q: 29 },
  Auelfen: {
    groesse: `168+2W20`, gewicht: 120, q: 30,
    vn: [[`Altersresistenz`], [`Dämmerungssicht`], [`Gut Aussehend`], [`Resistenz gegen Krankheiten`], [`Vollzauberer`], [`Wohlklang`], [UNF, 0, `Zechen`]],
    wahl: [[[`Herausragender Sinn`, 1, `Gehör`], [`Herausragender Sinn`, 1, `Geruch`], [`Herausragender Sinn`, 1, `Sicht`]]],
    sonst: ELF_N,
  },
  Waldelfen: {
    groesse: `166+1W20+4W6`, gewicht: 120, q: 30,
    vn: [[`Altersresistenz`], [`Dämmerungssicht`], [`Gut Aussehend`], [`Resistenz gegen Krankheiten`], [`Richtungssinn`], [`Vollzauberer`], [`Wohlklang`], [UNF, 0, `Zechen`]],
    wahl: [[[`Herausragender Sinn`, 1, `Gehör`], [`Herausragender Sinn`, 1, `Geruch`]]],
    sonst: ELF_N,
  },
  Firnelfen: {
    groesse: `156+2W20`, gewicht: 120, q: 30,
    vn: [[`Altersresistenz`], [`Dämmerungssicht`], [`Kälteresistenz`], [`Resistenz gegen Krankheiten`], [`Richtungssinn`], [`Vollzauberer`], [`Wohlklang`], [`Hitzeempfindlichkeit`], [UNF, 0, `Zechen`]],
    wahl: [[[`Herausragender Sinn`, 1, `Gehör`], [`Herausragender Sinn`, 1, `Sicht`], [`Herausragender Sinn`, 1, `Tastsinn`]]],
    sonst: ELF_N,
  },
  Halbelfen: { groesse: `158+1W20+4W6`, gewicht: 120, vn: [[`Gut Aussehend`], [`Viertelzauberer`]], q: 31 },
  'Zwerge (Erz-/Hügelzwerge)': {
    groesse: `128+2W6`, gewicht: 80, q: 33,
    vn: [[`Dämmerungssicht`], [`Resistenz gegen Gift (eine Giftart)`, 0, `mineralische Gifte`], [`Resistenz gegen Krankheiten`], [`Schwer zu verzaubern`], [`Goldgier`, 5], [UNF, 0, `Schwimmen`], [`Zwergenwuchs`]],
  },
};
RASSE_VORGABEN.Brillantzwerge = { ...RASSE_VORGABEN['Zwerge (Erz-/Hügelzwerge)'], q: 34 };
RASSE_VORGABEN.Ambosszwerge = { ...RASSE_VORGABEN['Zwerge (Erz-/Hügelzwerge)'], q: 34 };
RASSE_VORGABEN['Wilde Zwerge'] = { ...RASSE_VORGABEN['Zwerge (Erz-/Hügelzwerge)'], vn: [...RASSE_VORGABEN['Zwerge (Erz-/Hügelzwerge)'].vn, [`Linkshänder`]], q: 34 };
const ORK_VN = [[`Dämmerungssicht`], [`Kälteresistenz`], [`Richtungssinn`], [`Zäher Hund`], [`Randgruppe`], [`Raubtiergeruch`]];
const ORK_SONST = [[`Natürliche Waffe: Biss (1W+1 TP)`], [`Natürlicher Rüstungsschutz 1`]];
Object.assign(RASSE_VORGABEN, {
  Orks: { groesse: `150+3W6`, gewicht: 95, vn: [...ORK_VN, [`Jähzorn`, 6]], sonst: ORK_SONST, q: 35 },
  Orkfrauen: { groesse: `145+3W6`, gewicht: 90, vn: [...ORK_VN, [UNFG, 0, `Sprachen und Schriften`]], sonst: ORK_SONST, q: 35 },
  Halborks: { groesse: `160+4W6`, gewicht: 100, vn: [[`Richtungssinn`], [`Zäher Hund`], [`Jähzorn`, 6], [`Randgruppe`]], q: 35 },
  Goblins: {
    groesse: `135+4W6`, gewicht: 100, q: 36,
    vn: [[`Dämmerungssicht`], [`Flink`], [`Gefahreninstinkt`], [`Kälteresistenz`], [`Kleinwüchsig`], [`Randgruppe`], [`Unstet`]],
    wahl: [[[`Herausragender Sinn`, 1, `Gehör`], [`Herausragender Sinn`, 1, `Geruch`]]],
    sonst: [[`Natürliche Waffe: Biss (1W TP)`], [`Natürlicher Rüstungsschutz 1`]],
  },
});
RASSE_VORGABEN.Goblinfrauen = {
  ...RASSE_VORGABEN.Goblins,
  vn: RASSE_VORGABEN.Goblins.vn.map((v) => (v[0] === `Dämmerungssicht` ? [`Nachtsicht`] : v)),
};
const ACHAZ_VN = [[`Balance`], [`Begabung für [Talent]`, 0, `Schwimmen`], [`Beidhändig`], [`Dämmerungssicht`], [`Herausragender Sinn`, 1, `Geruch`], [`Richtungssinn`], [`Dunkelangst`, 5], [`Eingeschränkter Sinn`, 0, `Gehör`], [`Randgruppe`], [`Raubtiergeruch`], [UNF, 0, `Singen, Stimmen Imitieren, Musizieren`]];
RASSE_VORGABEN.Achaz = {
  groesse: `167+3W6`, gewicht: 120, q: 38,
  vn: [...ACHAZ_VN, [`Kältestarre`]],
  sonst: [[`Natürliche Waffen: Biss und Schwanz (je 1W6 TP(A))`], [`Natürlicher Rüstungsschutz 2`], [`Zusätzliche Gliedmaße (Schwanz)`]],
  sfVerb: [[`Schwanzfeger`]],
};
RASSE_VORGABEN['Maraskan-Achaz'] = {
  ...RASSE_VORGABEN.Achaz,
  groesse: `172+3W6`,
  sonst: [...RASSE_VORGABEN.Achaz.sonst, [`Tierempathie (Reptilien)`]],
};

const GELAENDE = `Geländekunde`;
const KULT = `Kulturkunde`;
const ELF_K = [[`Elfische Weltsicht`], [`Freundschaftslied`]];
export const KULTUR_VORGABEN = {
  'Mittelländische Städte': { sf: [[`Ortskenntnis`]], },
  'Mittelländische Landbevölkerung': {},
  'Andergast und Nostria': { sf: [[`Meister der Improvisation`]],  sfVerb: [[GELAENDE, `Wald`]] },
  Bornland: { sfVerb: [[GELAENDE, `Eis, Sumpf oder Wald`]] },
  'Svellttal und Nordlande': { sfVerb: [[`Meister der Improvisation`], [GELAENDE, `Steppe oder Sumpf`]] },
  Almada: {},
  Horasreich: { sfVerb: [[`Nandusgefälliges Wissen`]] },
  Zyklopeninseln: { sfVerb: [[GELAENDE, `Meer`]] },
  Amazonenburg: { vn: [[`Arroganz`, 5], [`Vorurteile`, 5, `gegen Männer`]] },
  Aranien: {},
  Mhanadistan: {},
  'Tulamidische Stadtstaaten': {},
  'Novadis (Männer)': { sf: [[GELAENDE, `Wüste`]],  vn: [[`Hitzeresistenz`], [`Richtungssinn`], [`Jähzorn`, 5], [`Raumangst`, 5], [`Speisegebote`]], wahl: [[[`Arroganz`, 5], [`Rachsucht`, 5]]], sonst: [[`Waffenloser Kampfstil Unauer Schule (verbilligt)`]] },
  'Novadis (Frauen)': { sf: [[GELAENDE, `Wüste`]],  vn: [[`Hitzeresistenz`], [`Richtungssinn`], [`Jähzorn`, 5], [`Raumangst`, 5], [`Speisegebote`]], wahl: [[[`Arroganz`, 5], [`Rachsucht`, 5]]], sonst: [[`Waffenloser Kampfstil Unauer Schule (verbilligt)`]] },
  Ferkina: { sf: [[GELAENDE, `Gebirge`]],  vn: [[`Rachsucht`, 5], [`Randgruppe`]] },
  Zahori: { vn: [[`Rachsucht`, 5], [`Randgruppe`]] },
  Thorwal: { vn: [[`Aberglaube`, 5]], sfVerb: [[GELAENDE, `Meer`]], sonst: [[`Waffenloser Kampfstil Hammerfaust (verbilligt)`]] },
  Gjalskerland: { vn: [[`Kälteresistenz`], [`Meeresangst`, 5], [`Totenangst`, 5]], sfVerb: [[GELAENDE, `Sumpf, Gebirge oder Eis`]] },
  Fjarninger: { sf: [[GELAENDE, `Eis`], [GELAENDE, `Gebirge`]],  vn: [[`Balance`], [`Kälteresistenz`], [`Richtungssinn`], [`Aberglaube`, 5], [`Meeresangst`, 5], [UNFG, 0, `Gesellschaft`]] },
  Dschungelstämme: { sf: [[GELAENDE, `Dschungel`]],  vn: [[`Gefahreninstinkt`], [`Hitzeresistenz`], [`Aberglaube`, 5], [`Eitelkeit`, 5], [`Meeresangst`, 5], [`Neugier`, 5]], sonst: [[`Waffenloser Kampfstil Hruruzat (verbilligt)`]] },
  Darna: { sf: [[GELAENDE, `Dschungel`]],  vn: [[`Viertelzauberer`], [`Aberglaube`, 5], [`Eitelkeit`, 5], [`Neugier`, 5]], sonst: [[`Waffenloser Kampfstil Hruruzat (verbilligt)`]] },
  'Verlorene Stämme': { sf: [[GELAENDE, `Dschungel`]],  vn: [[`Gefahreninstinkt`], [`Hitzeresistenz`], [`Aberglaube`, 5], [`Eitelkeit`, 5], [`Meeresangst`, 5], [`Neugier`, 5]], sfVerb: [[KULT, `Südliche Stadtstaaten`]], sonst: [[`Waffenloser Kampfstil Hruruzat (verbilligt)`]] },
  'Waldinsel-Utulu': { sf: [[GELAENDE, `Dschungel`]],  vn: [[`Gefahreninstinkt`], [`Aberglaube`, 5], [`Meeresangst`, 5], [`Totenangst`, 5]] },
  Miniwatu: { sf: [[GELAENDE, `Dschungel`]],  vn: [[`Entfernungssinn`], [`Hitzeresistenz`], [`Aberglaube`, 5], [`Eitelkeit`, 5], [`Neugier`, 5]], sonst: [[`Waffenloser Kampfstil Hruruzat (verbilligt)`]] },
  Tocamuyac: { vn: [[`Begabung für [Talent]`, 0, `Schwimmen`], [`Richtungssinn`], [`Aberglaube`, 5], [`Höhenangst`, 5], [`Raumangst`, 5]], sonst: [[`Waffenloser Kampfstil Hruruzat (verbilligt)`]] },
  Maraskan: { vn: [[`Arroganz`, 5], [`Neugier`, 5]], sfVerb: [[GELAENDE, `Maraskan`]] },
  Südaventurien: { vn: [[`Soziale Anpassungsfähigkeit`]] },
  Bukanier: { vn: [[`Randgruppe`], [`Vorurteile`, 5, `Misstrauen`]] },
  Nivesenstämme: { sf: [[GELAENDE, `Eis`], [GELAENDE, `Steppe`]],  vn: [[`Totenangst`, 5]], sonst: [[`Talentspezialisierung Fahrzeug Lenken (Hundeschlitten, verbilligt)`]] },
  'Nuanaä-Lie': { sf: [[GELAENDE, `Gebirge`]],  vn: [[`Randgruppe`], [UNFG, 0, `Gesellschaft`]], sonst: [[`dreimal Weltfremd 5 (Auswahl aus Religion, Adelsherrschaft, Geld, Gesetze)`]] },
  Norbardensippe: { sfWahl: [[[GELAENDE, `Steppe`], [GELAENDE, `Wald`]]],  vn: [[`Höhenangst`, 6], [`Neugier`, 5]], sfVerb: [[KULT, `Bornland, Nivesen`], [GELAENDE, `Steppe oder Wald`]] },
  Trollzacken: { sf: [[GELAENDE, `Gebirge`]],  vn: [[`Randgruppe`], [`Unansehnlich`]], sfVerb: [[KULT, `Trolle`]] },
  'Auelfische Sippe': { sf: [[GELAENDE, `Sumpf`], [`Große Meditation`], [`Salasandra`]], vn: [[`Neugier`, 5], [`Randgruppe`]], sonst: [...ELF_K, [`Weltfremd (Besitz) 6`], [`Weltfremd (Götterverehrung) 6`]], sfVerb: [[`Aufmerksamkeit`], [`Kampf im Wasser`], [`Regeneration I`]] },
  'Elfische Siedlung': { sf: [[`Große Meditation`], [`Salasandra`]], vn: [[`Neugier`, 5]], sonst: [...ELF_K, [`Weltfremd 6 (Götter/Religion, Adel/Hierarchien oder Geld und Besitz)`]], sfVerb: [[`Regeneration I`]] },
  'Steppenelfische Sippe': { sf: [[GELAENDE, `Steppe`], [`Große Meditation`], [`Salasandra`], [`Tierischer Begleiter`]], vn: [[`Arroganz`, 5], [`Raumangst`, 10]], sonst: [...ELF_K, [`Weltfremd (Götter/Religion) 6`], [`Weltfremd (Adel/Hierarchien) 6`], [`Weltfremd (Geld und Besitz) 6`]], sfVerb: [[`Aufmerksamkeit`], [`Ausweichen I`], [`Berittener Schütze`], [`Regeneration I`]] },
  'Waldelfische Sippe': { sf: [[GELAENDE, `Wald`], [`Große Meditation`], [`Salasandra`]], vn: [[`Arroganz`, 5], [`Raumangst`, 6]], sonst: [...ELF_K, [`Weltfremd (Götter/Religion) 6`], [`Weltfremd (Adel/Hierarchien) 6`], [`Weltfremd (Geld und Besitz) 6`]], sfVerb: [[`Aufmerksamkeit`], [`Ausweichen I`], [`Regeneration I`]] },
  'Firnelfische Sippe': { sf: [[GELAENDE, `Eis`], [`Große Meditation`], [`Salasandra`]], vn: [[`Arroganz`, 5]], sonst: [...ELF_K, [`Weltfremd (Götter/Religion) 6`], [`Weltfremd (Adel/Hierarchien) 6`], [`Weltfremd (Geld und Besitz) 6`]], sfVerb: [[`Aufmerksamkeit`], [`Konzentrationsstärke`], [`Regeneration I`]] },
  Ambosszwerge: { sf: [[GELAENDE, `Höhle`], [`Rüstungsgewöhnung I`, `Kettenhemd`]],  vn: [[`Platzangst`, 6], [`Meeresangst`, 5]] },
  Erzzwerge: { sf: [[GELAENDE, `Höhle`]],  vn: [[`Höhenangst`, 5], [`Platzangst`, 5], [`Meeresangst`, 5]] },
  Hügelzwerge: { vn: [[`Meeresangst`, 5]] },
  Brillantzwerge: { sf: [[GELAENDE, `Höhle`]],  vn: [[`Platzangst`, 6], [`Meeresangst`, 5]], wahl: [[[`Eitelkeit`, 5], [`Neugier`, 5]]] },
  Brobim: { sf: [[GELAENDE, `Höhle`]],  vn: [[`Aberglaube`, 5], [`Platzangst`, 5], [UNFG, 0, `Handwerk`], [`Vorurteile`, 5, `andere Zwergenvölker`]] },
  'Orkland-Orks': { vn: [[`Aberglaube`, 5]] },
  Yurach: { vn: [[`Aberglaube`, 5]] },
  'Svellttal-Besatzer': { vn: [[`Aberglaube`, 5]], sfVerb: [[KULT, `Svelltal und Nordlande`], [GELAENDE, `Sumpf oder Steppe`]] },
  Goblinstamm: { vn: [[`Aberglaube`, 5]] },
  Goblinbande: { sf: [[`Ortskenntnis`]],  vn: [[`Aberglaube`, 5]] },
  'Festumer Ghetto': { sf: [[`Meister der Improvisation`]],  vn: [[`Aberglaube`, 5]], sfVerb: [[KULT, `Bornland`]] },
  'Archaische Achaz': { sfWahl: [[[GELAENDE, `Dschungel`], [GELAENDE, `Sumpf`]]],  sfVerb: [[GELAENDE, `Dschungel oder Sumpf`]] },
  'Stammes-Achaz': { sfWahl: [[[GELAENDE, `Dschungel`], [GELAENDE, `Sumpf`]]],  sfVerb: [[GELAENDE, `Dschungel oder Sumpf`]] },
};
