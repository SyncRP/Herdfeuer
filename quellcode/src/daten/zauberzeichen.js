// Herdfeuer – Zauberzeichen (seit 1.159): Arkanoglyphen, Bann- und Schutzkreise, Zauberrunen (WdZ S. 57–59; Stäbe, Ringe, Dschinnenlampen S. 61–73)
// k Komplexität, ap Lernkosten, v Verbreitung, s Seite, w Wirkung in eigenen Worten ({p} = RkP*, {w} = RkW), eff Werte auf ein Lebewesen, zu Zusatz zu einem anderen Zeichen
const Z = (n, art, k, ap, v, s, w, mehr = {}) => ({ n, art, k, ap, v, s, w, ...mehr });
export const ZAUBERZEICHEN = [
  Z(`Leuchtendes Zeichen`, `Glyphe`, 1, 25, `Alc 5, Mag 5, Ach 3, Zib 3, Sch 3`, `SRD 65`, `Die Linien leuchten in einer gewählten Farbe, je mehr RkP*, desto heller.`),
  Z(`Singendes Zeichen`, `Glyphe`, 2, 25, `Ach 5, Mag 5, Alc 2`, `SRD 65`, `Gibt beim Auslösen einmal {p} Minuten lang ein lautes Signal oder bis zu {w2x} Worte von sich.`),
  Z(`Siegel der Seelenruhe`, `Glyphe`, 3, 25, `Zib 5, Ach 4, Mag 4`, `SRD 65`, `Im Umkreis von {wh} Schritt schlafen Anwesende ein; Selbstbeherrschung dagegen um {p} − MR erschwert.`),
  Z(`Hermetisches Siegel`, `Glyphe`, 3, 50, `Zib 6, Sch 5, Ach 4, Alc 4, Mag 2`, `SRD 65`, `Verschlossener Inhalt verdirbt nicht, solange das Siegel ungebrochen ist.`),
  Z(`Glyphe der elementaren Attraktion`, `Glyphe`, 4, 75, `Ach 6, Mag 5, Alc 5, Sch 5`, `SRD 65`, `Verstärkt im Umkreis von {p} Schritt ein Element. Erz auf einem Gegenstand: RS +1 oder BF −2; Luft: ein Drittel leichter; Feuer wärmer, Eis kälter. Braucht etwa 10 RkP*.`),
  Z(`Glyphe der elementaren Bannung`, `Glyphe`, 5, 50, `Alc 6, Mag 4, Ach 4, Zib 3`, `SRD 66`, `Das Objekt hat RS {p} gegen Schaden durch ein Element und hält dessen Mindergeister fern.`),
  Z(`Ungesehenes Zeichen`, `Glyphe`, 5, 50, `Zib 5, Sch 4, Mag 3, Ach 3`, `SRD 66`, `Betrachter mit MR unter {p} meiden das Objekt oder die Zone, ohne es zu merken.`),
  Z(`Zähne des Feuers`, `Glyphe`, 6, 75, `Ach 4, Mag 3, Alc 2`, `SRD 66`, `Brennt ein Loch von {ph} Spann Durchmesser und bis zu {wh} Schritt Tiefe in den Untergrund.`),
  Z(`Zeichen der Zauberschmiede`, `Glyphe`, 6, 75, `Mag 3, Ach 1, Zib 1`, `SRD 66`, `Die Waffe verletzt das Wesen, dessen Wahrer Name eingearbeitet ist: doppelte TP plus Qualität des Namens.`),
  Z(`Markierung des Todes`, `Glyphe`, 7, 100, `Mag 2`, `SRD 66`, `Fernkampfangriffe auf das gekennzeichnete Objekt sind um {ph} erleichtert.`),
  Z(`Fanal der Herrschaft`, `Glyphe`, 7, 100, `Ach 2, Mag 1`, `SRD 66`, `Im Umkreis von {w} Schritt hat der Nutznießer gegenüber Anwesenden CH +{p} abzüglich ihrer MR; Befehle und Überreden ebenso erleichtert.`),
  Z(`Glyphe des verfluchten Goldes`, `Glyphe`, 8, 125, `Ach 4, Zib 4, Mag 2`, `SRD 66`, `Wer etwas vom Ort entfernt, verliert täglich {ph} LeP und Eigenschaftspunkte, bis er es zurückbringt.`),
  Z(`Auge der Ewigen Wacht`, `Glyphe`, 9, 150, `Mag 2, Ach 1`, `SRD 66`, `Lässt einen Leichnam als Untoten wachen, solange die Glyphe wirkt.`),
  Z(`Auge des Basilisken`, `Glyphe`, 9, 150, `Mag 2, Ach 1`, `SRD 66`, `Wer die Glyphe auf {p} Schritt erblickt und eine MR unter {p} hat, versteinert innerhalb von 2W6 KR.`),
  Z(`Schutzsiegel`, `Glyphe`, 3, 125, `Ach 5, Alc 2, Mag 2, Zib 2`, `SRD 67`, `Schützt das andere Zeichen: Wer es beschädigt, erleidet einmal 2W6+{p} TP durch ein Element.`, { zu: !0 }),
  Z(`Bann- und Schutzkreis gegen Geisterwesen`, `Kreis`, 5, 25, `Mag 5, Sch 5, Ach 4, Zib 3`, `SRD 68`, `Hält Geister mit MR unter {p} fern (Schutz, bis {wh} Schritt Durchmesser) oder fest (Bann, zieht das erste auf {w} Schritt hinein).`),
  Z(`Bann- und Schutzkreis gegen Niedere Dämonen`, `Kreis`, 6, 50, `Mag 6, Alc 4, Sch 4, Zib 1`, `SRD 68`, `Hält Niedere Dämonen mit MR unter {p} fern (Schutz, bis {wh} Schritt Durchmesser) oder fest (Bann, zieht den ersten auf {w} Schritt hinein).`, { ohneSF: `Invocatio minor` }),
  Z(`Bann- und Schutzkreis gegen Gehörnte Dämonen`, `Kreis`, 8, 75, `Mag 5, Sch 3, Alc 2`, `SRD 68`, `Hält Gehörnte Dämonen mit MR unter {p} fern (Schutz, bis {wh} Schritt Durchmesser) oder fest (Bann, zieht den ersten auf {w} Schritt hinein).`, { ohneSF: `Invocatio maior` }),
  Z(`Bann- und Schutzkreis gegen Elementare`, `Kreis`, 7, 75, `Ach 5, Alc 4, Mag 3, Sch 2`, `SRD 68`, `Hält Elementare mit MR unter {p} fern (Schutz, bis {wh} Schritt Durchmesser) oder fest (Bann, zieht das erste auf {w} Schritt hinein).`),
  Z(`Bannkreis gegen Chimären`, `Kreis`, 0, 75, `–`, `SRD 69`, `Hält eine Chimäre mit MR unter {p} fest, die du selbst mit einem CHIMAEROFORM erschaffen hast.`, { kFrei: !0 }),
  Z(`Schutzkreis gegen Traumgänger`, `Kreis`, 6, 50, `Zib 5, Mag 2`, `SRD 68`, `Wesen mit MR unter {p} dringen nicht in die Träume eines im Kreis Schlafenden ein.`),
  Z(`Schutzkreis gegen Ungeziefer`, `Kreis`, 3, 25, `Ach 6, Mag 4, Alc 3`, `SRD 68`, `Hält Kleintiere mit MR unter {p2x} fern.`),
  Z(`Schutzkreis gegen Reptilien`, `Kreis`, 4, 25, `Mag 3`, `SRD 69`, `Hält echsische Wesen fern, die kleiner als der Zauberer sind und eine MR unter {p} haben.`),
  Z(`Friedensrune`, `Rune`, 5, 50, `Run 4`, `SRD 70`, `Passende Schlechte Eigenschaften sinken um {pd}; beendet einmal einen Blutrausch und erlischt dabei.`),
  Z(`Rauschrune`, `Rune`, 4, 50, `Run 4`, `SRD 70`, `Rauschmittel und Gifte wirken im Ziel um eine Stufe stärker.`),
  Z(`Finsterrune`, `Rune`, 5, 50, `Run 3`, `SRD 71`, `Abzüge durch Dunkelheit sinken um {ph}, wenn auch das Ziel die Rune trägt.`),
  Z(`Wogensturmrune`, `Rune`, 6, 75, `Run 5`, `WdZ 58`, `Lebewesen: Schwimmen um {p5} erleichtert. Auf einem Schiff: Boote Fahren und Seefahrt um {p5} erleichtert.`, { eff: (p) => ({ 't:Schwimmen': Math.ceil(p / 5) }) }),
  Z(`Felsenrune`, `Rune`, 6, 75, `Run 6`, `WdZ 59`, `Wundschwelle +{p5}, mindestens aber {wh}.`, { eff: (p, w, ws) => ({ ws: Math.max(Math.ceil(p / 5), Math.ceil(w / 2) - ws) }) }),
  Z(`Schicksalsrune`, `Rune`, 7, 100, `Run 4`, `SRD 71`, `Hebt den nächsten Patzer des Trägers auf und erlischt dabei.`),
  Z(`Pfeilrune`, `Rune`, 7, 100, `Run 3`, `WdZ 59`, `Fernkampfangriffe auf den Träger sind um {p5} erschwert.`),
  Z(`Waffenrune`, `Rune`, 8, 125, `Run 1`, `SRD 72`, `Die Waffe verletzt das Wesen, dessen Wahrer Name eingearbeitet ist: doppelte TP plus Qualität des Namens.`),
  Z(`Drachenrune`, `Rune`, 8, 150, `Run 4`, `SRD 72`, `Seeungeheuer mit MR unter {w} greifen das Ziel mit AT und PA −{ph} an.`),
  Z(`Furchtrune`, `Rune`, 9, 150, `Run 5`, `SRD 72`, `Wer das Ziel sieht und eine MR unter {ph} hat, gerät in Panik; im Kampf je KR Selbstbeherrschung +{p} dagegen.`),
  Z(`Ottarune`, `Rune`, 5, 0, `Run 3`, `SRD 70`, `Zeichen der Schiffsgemeinschaft: Grundlage für den Ottagaldr, höchstens {p} LeP je Sänger.`, { mitSF: `Ottagaldr` }),
  Z(`Blutrune`, `Rune`, 3, 125, `Run`, `SRD 72`, `Zusatz, braucht die SF Blutmagie: Ein Nichtzauberer kann die andere Rune mit doppelt so vielen LeP wie AsP selbst wieder aktivieren.`, { zu: !0 }),
];
/** Name in der Liste der Sonderfertigkeiten; die vier Kreise gab es dort schon */
export const zeichenSF = (z) => z.mitSF ?? (z.art === `Kreis` && /^Bann/.test(z.n) ? z.n : z.art === `Rune` ? `Zauberrune ${z.n}` : z.art === `Kreis` ? z.n : /^Glyphe/.test(z.n) ? z.n : `Arkanoglyphe ${z.n}`);
export const ZEICHEN_HANDWERK = [`Malen/Zeichnen`, `Steinmetz`, `Feinmechanik`, `Holzbearbeitung`, `Tätowieren`, `Schneidern`, `Webkunst`];
export const ZEICHEN_DAUER = [[0, `ohne Siegel`], [1, `ein Monat (+1)`], [2, `ein Quartal (+2)`], [3, `bis zur Wintersonnenwende (+3)`]];
