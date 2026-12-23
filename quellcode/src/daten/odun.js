// Herdfeuer 1.122: Odûn der Gjalskerländer Tierkrieger (WdZ S. 170f.) – nur Spielwerte, kein Buchtext.
// hauch: Meisterhandwerke; haut: wählbare Körperteile {n, mods, waffe [Name, TP], sf, text}; blut: {mods, sf, reihe (Ersatz für schon Beherrschtes), voll (Bonus, wenn alles beherrscht wird), text}
// Formeln: p = RkP*
const TP1 = { tp: `1` }, INI2 = { ini: `2` };
const FELL2 = { n: `Fell`, mods: { rs: `2` }, text: `Schützt gegen Kälte und Feuchtigkeit.` };
const FEDER = { n: `Federkleid`, mods: { 't:Körperbeherrschung': `p/3` }, text: `Nur bei Stürzen; Sprungweite +2 Spann je RkP*. Wirkt nur leicht bekleidet.` };
export const ODUN = {
  Bär: {
    hauch: `KK, Raufen, Ringen, Zechen`,
    haut: [FELL2, { n: `Tatzen`, tatze: true, waffe: [`Bärentatze`, `1W6+4`], sf: [`Gerade`, `Doppelschlag`, `Schwitzkasten`], text: `FF sinkt um RkP*, nicht unter 2. Schon beherrschte Manöver um RkP*/4 erleichtert.` }, { n: `Gebiss`, waffe: [`Bärengebiss (Biss)`, `1W6+4`], text: `Kieferkraft KK + RkP*/2. Kein Sprechen, nur Brummen.` }],
    blut: { sf: [`Wuchtschlag`, `Niederwerfen`, `Hammerfaust`], reihe: [`Hammerschlag`, `Befreiungsschlag`, `Doppelangriff`, `Kampfreflexe`], voll: TP1, text: `Waffenloser Kampf auch in Distanzklasse N ohne Abzug.` },
  },
  Feuermolch: {
    hauch: `GE, Sich Verstecken, Klettern, Schleichen`,
    haut: [{ n: `Tarnhaut`, text: `Entdecken um RkP*/2 erschwert, solange er sich verbirgt und passend gekleidet ist.` }, { n: `Hände und Füße mit Krallen`, mods: { 't:Klettern': `p/2` }, text: `Klettern bis zu diesem Wert (Meisterentscheid). Waffenlose Schläge +1 TP(A).` }, { n: `Biegsamer Körper`, text: `Wie der Vorteil Schlangenmensch.` }],
    blut: { sf: [`Aufmerksamkeit`, `Ausweichen I`, `Kampf im Wasser`], reihe: [`Ausweichen II`, `Kampfreflexe`, `Ausweichen III`, `Kampfgespür`, `Blindkampf`], voll: INI2 },
  },
  Fischotter: {
    hauch: `GE, Schwimmen, Fischen/Angeln, Körperbeherrschung`,
    haut: [{ n: `Fell`, mods: { rs: `1` }, text: `Schützt fast vollständig gegen Feuchtigkeit, auch gegen Kälte.` }, { n: `Otterpfoten`, mods: { 't:Schwimmen': `p/3` }, text: `Waffenloser Kampf verursacht echte SP.` }, { n: `Schnauze`, text: `Kopf um 90° nach oben drehbar.` }],
    blut: { sf: [`Kampf im Wasser`, `Unterwasserkampf`], reihe: [`Ausweichen II`, `Kampfreflexe`, `Ausweichen III`, `Kampfgespür`], voll: { gs: `1`, aw: `1` }, text: `Vorteil Schlangenmensch; beherrscht er alles schon, Vorteil Flink.` },
  },
  Gebirgsbock: {
    hauch: `GS, Athletik, Klettern, Raufen`,
    haut: [{ n: `Fell`, mods: { rs: `1` }, text: `Schützt gegen Kälte und Feuchtigkeit.` }, { n: `Hörner`, waffe: [`Hörner (Kopfstoß)`, `1W6+2`], sf: [`Kopfstoß`], text: `Kein Schaden, wenn der Gegner den Kopfstoß mit einer Waffe pariert.` }, { n: `Hufe`, waffe: [`Hufe (Tritt)`, `1W6+2`], mods: { gs: `1`, 't:Körperbeherrschung': `p/3` }, sf: [`Tritt`, `Sprungtritt`], text: `Nur barfuß; Körperbeherrschung auf unsicherem Boden bis zu diesem Wert.` }],
    blut: { sf: [`Niederwerfen`, `Sturmangriff`, `Wuchtschlag`], reihe: [`Umreißen`, `Kampfgespür`, `Aufmerksamkeit`, `Finte`, `Klingensturm`], voll: TP1, text: `Vorteil Herausragende Balance.` },
  },
  Rabe: {
    hauch: `IN, Sinnenschärfe, Fährtensuchen, Orientierung`,
    haut: [{ n: `Rabenaugen`, mods: { 't:Sinnenschärfe': `p/2` }, text: `Nur beim Spähen; Kopf um 180° drehbar.` }, FEDER, { n: `Schnabel`, waffe: [`Schnabel (Biss)`, `1W6+2`], text: `Kraft KK + RkP*/2. Kein Sprechen möglich.` }],
    blut: { sf: [`Defensiver Kampfstil`, `Meisterparade`, `Finte`, `Gezielter Stich`], reihe: [`Aufmerksamkeit`, `Ausweichen I`, `Todesstoß`, `Ausweichen II`], voll: INI2 },
  },
  Schneeeule: {
    hauch: `IN, Orientierung, Klettern, Sinnenschärfe`,
    haut: [{ n: `Eulenkopf`, mods: { 't:Sinnenschärfe': `p/4` }, text: `Nur für Sehen und Hören; Kopf um 180° drehbar.` }, { n: `Eulenkrallen`, text: `Waffenloser Kampf +1 TP, wahlweise echte TP.` }, FEDER],
    blut: { sf: [`Ausweichen I`, `Meisterparade`, `Finte`, `Schnellziehen`], reihe: [`Gezielter Stich`, `Ausweichen II`, `Todesstoß`, `Kampfreflexe`, `Ausweichen III`], voll: INI2 },
  },
  Vielfraß: {
    hauch: `MU, Raufen, Klettern, Betören`,
    haut: [{ n: `Fell`, mods: { rs: `2` }, text: `Schützt gegen Kälte.` }, { n: `Gebiss`, waffe: [`Vielfraßgebiss (Biss)`, `1W6+3`] }, { n: `Tatzen mit Krallen`, mods: { 't:Schleichen': `p/3` }, text: `Waffenloser Kampf +1 TP; Schleichen nur barfuß.` }],
    blut: { sf: [`Ausfall`, `Sturmangriff`], reihe: [`Niederwerfen`, `Umreißen`, `Befreiungsschlag`], voll: TP1, text: `Vorteil Kampfrausch.` },
  },
  Wildschwein: {
    hauch: `KO, Raufen, Selbstbeherrschung, Sinnenschärfe`,
    haut: [FELL2, { n: `Hauer`, waffe: [`Hauer (Kopfstoß)`, `1W6+2`], sf: [`Kopfstoß`] }, { n: `Schweinerüssel`, mods: { 't:Sinnenschärfe': `p/2` }, text: `Nur für Gerüche; kann Fährten wie ein Spürhund verfolgen.` }],
    blut: { sf: [`Sturmangriff`, `Ausfall`, `Wuchtschlag`], reihe: [`Niederwerfen`, `Finte`, `Umreißen`, `Befreiungsschlag`], voll: TP1, text: `Vorteile Eisern (Wundschwelle +2 bitte selbst beachten) und Kampfrausch.` },
  },
  Wolf: {
    hauch: `GE, Athletik, Raufen, Schleichen`,
    haut: [FELL2, { n: `Gebiss`, waffe: [`Wolfsgebiss (Biss)`, `1W6+3`], text: `Kieferkraft KK + RkP*/3. Kein Sprechen, nur Knurren.` }, { n: `Wolfsschnauze`, mods: { 't:Sinnenschärfe': `p/2` }, text: `Nur für Gerüche; kann Fährten verfolgen.` }],
    blut: { mods: { at: `1`, pa: `1` }, sf: [`Finte`, `Kampfreflexe`, `Aufmerksamkeit`], reihe: [`Kampfgespür`, `Niederwerfen`, `Ausfall`, `Ausweichen II`], voll: INI2 },
  },
};
// Sonderfertigkeiten durch Blut des Odûn: schon Beherrschtes wird durch die vorderste freie der Reihe ersetzt
export function blutSF(b, hat) {
  let erg = [], frei = b.reihe.filter((n) => !hat(n));
  for (let n of b.sf) {
    if (!hat(n)) { erg.push(n); continue; }
    let e = frei.find((x) => !erg.includes(x));
    e && erg.push(e);
  }
  return { sf: erg, voll: b.sf.every(hat) && !frei.length };
}
