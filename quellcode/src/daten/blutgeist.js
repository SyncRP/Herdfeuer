// Herdfeuer 1.127: Blutgeister der Ferkina-Besessenen (WdZ S. 172f.) – nur Spielwerte, kein Buchtext.
// kw: Kontrollwert; eig: Eigenschaft und tal: Talente des Meisterhandwerks; merkmal: Körper bei Kontrollverlust; zauber: Übernatürliche Begabungen
export const BLUTGEISTER = {
  Stier: { kw: 7, eig: `KK`, tal: [`Athletik`, `Körperbeherrschung`, `Raufen`], merkmal: `Hörner, Fell, Phallus`, zauber: [`Horriphobus Schreckgestalt`, `Lunge des Leviatan`] },
  Khoramsbestie: { kw: 5, eig: `KO`, tal: [`Athletik`, `Körperbeherrschung`, `Raufen`], merkmal: `Reißzähne, Fell`, zauber: [`Movimento Dauerlauf`, `Zaubernahrung Hungerbann`] },
  Berglöwe: { kw: 5, eig: `MU`, tal: [`Klettern`, `Raufen`, `Schleichen`], merkmal: `Mähne, Krallen`, zauber: [`Axxeleratus Blitzgeschwind`, `Standfest Katzengleich`] },
  Raschtulsluchs: { kw: 5, eig: `IN`, tal: [`Schleichen`, `Sich Verstecken`, `Sinnenschärfe`], merkmal: `Ohren, Krallen`, zauber: [`Adlerauge Luchsenohr`, `Sensattacco Meisterstreich`] },
  Widder: { kw: 4, eig: `GE`, tal: [`Klettern`, `Raufen`, `Betören`], merkmal: `Hörner, Fell, Phallus`, zauber: [`Armatrutz`, `Satuarias Herrlichkeit`], hinweis: `Levthans Pracht wirkt wie Satuarias Herrlichkeit.` },
  Wildkatze: { kw: 5, eig: `GE`, tal: [`Akrobatik`, `Klettern`, `Schleichen`], merkmal: `Fell, Schnurrhaare, Krallen`, zauber: [`Hexenkrallen`, `Katzenaugen`] },
  Sandlöwe: { kw: 5, eig: `MU`, tal: [`Athletik`, `Raufen`, `Schleichen`], merkmal: `Mähne, Krallen`, zauber: [`Axxeleratus Blitzgeschwind`, `Sensattacco Meisterstreich`] },
  Höhlenpanther: { kw: 4, eig: `KO`, tal: [`Schleichen`, `Sich Verstecken`, `Sinnenschärfe`], merkmal: `Fell, Mähne, Krallen`, zauber: [`Katzenaugen`, `Spurlos Trittlos`] },
  Mungo: { kw: 3, eig: `GE`, tal: [`Körperbeherrschung`, `Sich Verstecken`, `Ringen`], merkmal: `Fell, Krallen`, zauber: [`Klarum Purum`, `Armatrutz`], hinweis: `Klarum Purum nur auf sich selbst.` },
  Khoramswühler: { kw: 6, eig: `KO`, tal: [`Körperbeherrschung`, `Sich Verstecken`, `Raufen`], merkmal: `Zähne, Fell`, zauber: [`Eiseskälte Kämpferherz`, `Hexengalle`] },
  Gepard: { kw: 4, eig: `GE`, tal: [`Athletik`, `Klettern`, `Körperbeherrschung`], merkmal: `Fell, Krallen`, zauber: [`Axxeleratus Blitzgeschwind`, `Krötensprung`] },
  Sandwolf: { kw: 5, eig: `KO`, tal: [`Körperbeherrschung`, `Raufen`, `Schleichen`], merkmal: `Fell, Krallen`, zauber: [`Movimento Dauerlauf`, `Lunge des Leviatan`] },
  Hengst: { kw: 4, eig: `KO`, tal: [`Athletik`, `Körperbeherrschung`, `Tanzen`], merkmal: `Hufe, Mähne`, zauber: [`Axxeleratus Blitzgeschwind`, `Movimento Dauerlauf`] },
  Warzennashorn: { kw: 6, eig: `KK`, tal: [`Athletik`, `Körperbeherrschung`, `Raufen`], merkmal: `Horn, Haut`, zauber: [`Armatrutz`, `Eiseskälte Kämpferherz`] },
  Gebirgsbock: { kw: 3, eig: `GE`, tal: [`Akrobatik`, `Klettern`, `Raufen`], merkmal: `Hörner, Fell`, zauber: [`Krötensprung`, `Standfest Katzengleich`] },
};
