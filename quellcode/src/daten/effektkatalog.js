// Herdfeuer – Spieldaten (nur Werte, kein Buchtext): Wirkungen von Zaubern und Liturgien auf Werte (seit 1.105)
// Formeln: p = ZfP*/LkP*, w = ZfW/LkW, x = gewählte Zahl (wahl.art `zahl`). Ergebnisse werden kaufmännisch gerundet.
// mods-Schlüssel: MU…KK, at, pa, fk, ini, mr, gs, aw (Ausweichen), tp (Nahkampf-TP), rs (alle Zonen), be,
//   probe (alle Proben), talent (alle Talentproben), zauber (alle Zauberproben), `t:Talent` (ein Talent).
// x2: Werte, die verdoppelt werden (gs, ini = INI-Basiswert). sf: Sonderfertigkeiten für die Dauer.
// flags: ohneBasis (Eigenschaftsänderung ändert AT/PA/INI/MR-Basis nicht), keineLePMali, keineWundMali.
// ziel: selbst | fremd | beide. dauer: ersetzt die Wirkungsdauer des Spruchs (z. B. bei „augenblicklich“).
export const EFFEKT_KATALOG = {
  // --- Zauber (Liber Cantiones) ---
  'Adlerauge Luchsenohr': { dauer: `1 SR`, ziel: `beide`, mods: { 't:Sinnenschärfe': `p` }, hinweis: `Plötzlicher Lärm, grelles Licht oder Gestank: Selbstbeherrschung, sonst W20 Sekunden desorientiert.` },
  Armatrutz: { dauer: `1 SR`, ziel: `selbst`, wahl: { art: `zahl`, label: `Zusätzlicher RS`, max: `w/2` }, mods: { rs: `x` }, kostenText: `x·x − ZfP*/2 AsP, mindestens 4`, hinweis: `Keine Behinderung; wirkt nur gegen materielle Angriffe, nicht gegen Zauber wie den Fulminictus.` },
  Attributo: { dauer: `1 Stunden`, ziel: `beide`, wahl: { art: `eig` }, mods: { '@eig': `p/3` }, hinweis: `LE, AU und AE werden nicht neu berechnet.` },
  'Axxeleratus Blitzgeschwind': { dauer: `p*3 KR`, ziel: `beide`, mods: { pa: `2`, aw: `2`, tp: `2` }, x2: [`gs`, `ini`], sf: [`Schnellziehen`, `Schnellladen (Bogen)`, `Schnellladen (Armbrust)`], hinweis: `Abwehr gegen seine Nahkampfangriffe +2 erschwert. Athletik-TaW für Sprints und Sprünge verdoppelt. Beherrscht er Schnellziehen/Schnellladen schon: eine Aktion weniger (mind. 1, FF-Probe). Nur körperliche Aktionen.` },
  'Eins mit der Natur': { dauer: `12 Stunden`, ziel: `selbst`, mods: { 't:Fährtensuchen': `p`, 't:Orientierung': `p`, 't:Wettervorhersage': `p`, 't:Wildnisleben': `p` }, hinweis: `Gefahreninstinkt in Höhe ZfP* für natürliche Gefahren; nur halber Schaden durch Klima und Landschaft.` },
  'Eiseskälte Kämpferherz': { dauer: `w*2 KR`, ziel: `beide`, mods: { rs: `p/5`, 't:Selbstbeherrschung': `p` }, flags: [`keineLePMali`], hinweis: `Selbstbeherrschung +ZfP* nur gegen LeP-Verlust. ZfP*/2 Wunden werden ignoriert. Danach 1W6 Erschöpfung.` },
  'Falkenauge Meisterschuss': { dauer: `w KR`, ziel: `selbst`, mods: { fk: `p` }, hinweis: `Gilt nur für den nächsten Schuss/Wurf auf das anvisierte Ziel.` },
  Hexenkrallen: { dauer: `p/2 SR`, ziel: `selbst`, mods: { 't:Klettern': `p/2` }, hinweis: `Krallen: 1W6+1 TP im Nahkampf.` },
  'Karnifilo Raserei': { dauer: `p*5 KR`, ziel: `beide`, mods: { at: `5`, pa: `-5`, MU: `5`, KK: `5`, KL: `-5`, CH: `-5` }, flags: [`ohneBasis`, `keineLePMali`, `keineWundMali`], hinweis: `Nur Ausweichen, Befreiungsschlag, Hammerschlag, Niederwerfen, Schildparade, Sturmangriff, Wuchtschlag. Danach AU 0 und ZfP*/2 Erschöpfung.` },
  Psychostabilis: { ziel: `beide`, dauer: `x SR`, wahl: { art: `zahl`, label: `Wirkungsdauer in SR (nach AsP, vorher festgelegt)`, max: `60` }, mods: { mr: `p` }, nameZusatz: ` (MR nur gg. Einfluss/Hellsicht/Herrschaft/Verständigung)` },
  'Satuarias Herrlichkeit': { dauer: `p Stunden`, ziel: `selbst`, mods: { 't:Betören': `p` } },
  'Standfest Katzengleich': { dauer: `p*3 KR`, ziel: `selbst`, hinweis: `Keine Patzer im Nahkampf; Zuschläge auf AT/PA durch Manöver um 4 gemindert; Entwaffnen +8 erschwert.` },
  'Sensattacco Meisterstreich': { dauer: `p*5 KR`, ziel: `selbst`, hinweis: `Glückliche Attacke schon bei höheren Würfen (siehe LC).` },
  Katzenaugen: { ziel: `selbst`, hinweis: `Dunkelheitsstufe −1 je 2 ZfP*.` },
  'Chamaelioni Mimikry': { ziel: `selbst`, dauer: `p*10 KR`, hinweis: `Sinnenschärfe gegen den Verzauberten um ZfP*/2+7 erschwert, solange er ruhig bleibt.` },
  'Duplicatus Doppelbild': { dauer: `p*2 KR`, ziel: `selbst`, hinweis: `Angriffe gegen den Zaubernden treffen oft nur ein Abbild.` },
  // Wirkungen auf Gegner (werden angezeigt; auf Begleiter anwendbar)
  'Corpofrigo Kälteschock': { ziel: `fremd`, dauer: `p KR`, mods: { at: `-4`, pa: `-4`, ini: `-4`, GE: `-4`, FF: `-4`, KK: `-4` }, flags: [`ohneBasis`] },
  'Große Verwirrung': { dauer: `p SR`, ziel: `fremd`, mods: { KL: `-p/2`, IN: `-p/2`, mr: `-p/4`, fk: `-p/4`, ini: `-p/4`, pa: `-p/4` }, flags: [`ohneBasis`] },
  'Plumbumbarum schwerer Arm': { dauer: `5 KR`, ziel: `fremd`, mods: { at: `-p`, ini: `-p` } },
  Fesselranken: { dauer: `p KR`, ziel: `fremd`, mods: { gs: `-p/2`, GE: `-p/2`, KK: `-p/2`, ini: `-p/2`, at: `-p/2`, pa: `-p/2`, fk: `-p/2` }, flags: [`ohneBasis`], hinweis: `Befreiung mit KK-Probe.` },
  'Corpofesso Gliederschmerz': { dauer: `p*10 KR`, ziel: `fremd`, mods: { KK: `-w/2`, GE: `-w/4` }, hinweis: `Zusätzlich ZfW/2 Erschöpfung; keine Kraftanstrengung möglich.` },
  'Erinnerung verlasse dich!': { dauer: `p Stunden`, ziel: `fremd`, mods: { KL: `-p`, IN: `-p` } },
  'Blitz dich find': { dauer: `w/4 KR`, ziel: `fremd`, mods: { talent: `-p`, zauber: `-p`, fk: `-p` }, hinweis: `Geblendet: Abzüge im Nahkampf nach Meister.` },
  'Aerogelo Atemqual': { dauer: `p SR`, ziel: `fremd`, mods: { at: `-6`, pa: `-6` }, hinweis: `GE-Proben −6, Atemnot (KO-Proben gegen Erschöpfung).` },
  Schelmenkleister: { dauer: `p*5 KR`, ziel: `fremd`, mods: { gs: `-p/2` }, hinweis: `Bei GS 0 bleibt man kleben.` },
  // --- Liturgien (Wege der Götter) ---
  Eidechsenhaut: { dauer: `p Stunden`, ziel: `beide`, mods: { rs: `p/2` } },
  'Rondras wundersame Rüstung': { dauer: `p Stunden`, ziel: `selbst`, rsSetzen: 12, flags: [`keineWundMali`], hinweis: `RS 12, BE 0 statt der Rüstung. Nach dem Ablegen brechen alle Verletzungen auf.` },
  Weisheitssegen: { dauer: `p Stunden`, ziel: `beide`, mods: { mr: `p/4` }, hinweis: `Zusätzlich LkP*/2 Punkte auf KL und IN verteilen (unter „Laufende Effekte“ nachtragen).` },
  'Märtyrersegen': { dauer: `p SR`, ziel: `beide`, mods: { 't:Selbstbeherrschung': `p/2` }, flags: [`keineLePMali`, `keineWundMali`] },
  'Innere Ruhe': { dauer: `p SR`, ziel: `beide`, mods: { 't:Selbstbeherrschung': `p/2` } },
  Mondsilberzunge: { dauer: `p SR`, ziel: `selbst`, mods: { 't:Überreden': `p+5` } },
  'Sulvas Gnade': { dauer: `p Stunden`, ziel: `beide`, mods: { 't:Reiten': `p/2+5` } },
  'Thalionmels Schlachtgesang': { dauer: `p SR`, ziel: `beide`, mods: { at: `p/2` }, flags: [`keineLePMali`, `keineWundMali`], hinweis: `Patzer werden ignoriert; kämpft auch bei 0 LeP weiter.` },
  'Speisung der Bedürftigen': { ziel: `beide`, dauer: `p Stunden`, mods: { MU: `1`, GE: `-1` }, hinweis: `AU +1 (nach Meister).` },
  'Blendstrahl aus Alveran': { ziel: `fremd`, dauer: `p KR`, mods: { talent: `-p/2`, zauber: `-p/2`, fk: `-p/2`, ini: `-p/2` }, hinweis: `AT und PA zusammen −LkP*/2 (aufteilen).` },
  "Entzug von Nandus' Gaben": { dauer: `p Stunden`, ziel: `fremd`, mods: { KL: `-7`, IN: `-3`, 't:Sinnenschärfe': `-7` } },
  Reisesegen: { dauer: `p Tage`, ziel: `beide`, hinweis: `LkP*/2+5 Bonuspunkte auf Reisetalente verteilen (Orientierung, Wildnisleben, Menschenkenntnis, Überreden, Lederarbeiten, Schneidern).` },
  'Großer Reisesegen': { dauer: `p Tage`, ziel: `beide`, hinweis: `Wie Reisesegen, zusätzlich Vom Schicksal begünstigt.` },
  // 1.106: weitere Wirkungen nach LC (Werte am Buchtext geprüft)
  'Balsam Salabunde': { ziel: `beide`, heil: { proAsp: 1, max: `w*2` }, hinweis: `Selbstheilung möglich (übliche Zuschläge für Wunden und niedrige LE). Krankheiten und Gifte wirken weiter.` },
  'Hexenspeichel': { ziel: `fremd`, heil: { arten: [[`Wunden`, 0.5], [`Krankheit`, 1], [`Vergiftung`, 2]] }, hinweis: `Sich selbst heilen nur mit Spontaner Modifikation. Gift und Krankheit wirken weiter.` },
  'Langer Lulatsch': { ziel: `fremd`, dauer: `x SR`, wahl: { art: `zahl`, label: `Wirkungsdauer in SR (nach AsP-Einsatz)`, max: `60` }, mods: { GE: `-5`, FF: `-5`, at: `-5`, pa: `-5` }, flags: [`ohneBasis`] },
  'Dunkelheit': { ziel: `beide`, dauer: `x SR`, wahl: { art: `zahl`, label: `Wirkungsdauer in SR (nach AsP-Einsatz)`, max: `60` }, mods: { at: `-ab((p/2+7)/2)`, pa: `-auf((p/2+7)/2)`, fk: `-(p/2+7)` }, hinweis: `Gilt für alle in der Zone, zusätzlich zu natürlicher Dunkelheit.` },
  'Vipernblick': { ziel: `selbst`, dauer: `20 KR`, mods: { talent: `-7` }, hinweis: `Solange der Blickkontakt hält; jede weitere Minute Selbstbeherrschungs-Probe.` },
  'Schelmenrausch': { ziel: `fremd`, dauer: `p*10 KR`, mods: { MU: `-2`, KL: `-2`, IN: `-2`, CH: `-2`, FF: `-2`, GE: `-2`, KO: `-2`, KK: `-2` }, flags: [`ohneBasis`], hinweis: `Schlechte Eigenschaften werden ignoriert.` },
  'Axxeleratus Blitzgeschwind (Reversalis)': { ziel: `beide`, dauer: `p*3 KR`, mods: { at: `-2`, pa: `-2`, aw: `-2`, tp: `-2` }, halb: [`gs`], hinweis: `Athletik für Sprints und Sprünge halbiert. Unfreiwilliges Ziel: Regeln dafür beachten.` },
  // 1.106.1: Reversalis-Wirkungen auf Werte (LC)
  'Attributo (Reversalis)': { dauer: `1 Stunden`, ziel: `fremd`, wahl: { art: `eig` }, mods: { '@eig': `-p/3` }, hinweis: `Die gewählte Eigenschaft sinkt um den Betrag, um den sie sonst steigen würde.` },
  'Große Verwirrung (Reversalis)': { dauer: `p SR`, ziel: `beide`, mods: { KL: `p/2`, IN: `p/2` }, flags: [`ohneBasis`], hinweis: `Laut LC steigen KL und IN „je nach ZfP*“; angesetzt wie die Senkung der Grundwirkung (ZfP*/2) – Meister kann abweichen.` },
  'Eigne Ängste quälen dich! (Reversalis)': { dauer: `p Stunden`, ziel: `selbst`, mods: { 't:Sinnenschärfe': `p` }, hinweis: `Alle Ängste (Angst, Phobie) sinken um ZfP*/2.` },
  'Eiseskälte Kämpferherz (Reversalis)': { dauer: `w*2 KR`, ziel: `beide`, mods: { 't:Selbstbeherrschung': `-p` }, hinweis: `Wunden verursachen doppelte Abzüge; Selbstbeherrschung um ZfP* erschwert, wenn wegen LeP-Verlust gefordert.` },
  'Lach dich gesund': { ziel: `beide`, heil: { fest: `p` }, hinweis: `Variante: baut statt LeP ZfP* Erschöpfung ab.` },
  'Stillstand': { ziel: `fremd`, dauer: `x SR`, wahl: { art: `zahl`, label: `Wirkungsdauer in SR (nach AsP-Einsatz)`, max: `p` }, halb: [`gs`], hinweis: `In der Zone: nur halb so viele Aktionen je KR, AT-Werte halbiert, Treffer richten nur halbe TP an; keine Patzer. Der Zaubernde ist nicht betroffen.` },
  // 1.106.2: Liturgien (WdG S. 251ff.)
  'Heilungssegen': { ziel: `beide`, heil: { fest: `3+p/2` }, hinweis: `Schließt keine Wunden (dafür Wundsegen, WdG S. 278). Auch bei LeP 0 bis −KO möglich.` },
  'Goldene Rüstung': { ziel: `selbst`, dauer: `p*10 KR`, hinweis: `Angreifer: MU-Probe +LkP*/2 nötig, AT gegen den Geweihten −LkP*/2, FK −LkP*; Zauber gegen ihn +LkP*/2 erschwert. Wirkt wie Sonnenlicht auf lichtscheue Wesen.` },
  'Göttliches Zeichen': { ziel: `beide`, dauer: `p SR`, mods: { MU: `1` }, flags: [`ohneBasis`], hinweis: `Gilt für alle Gläubigen, die das Zeichen wahrnehmen.` },
  'Mannschaftssegen': { ziel: `beide`, dauer: `p SR`, mods: { MU: `p/4` }, flags: [`ohneBasis`], hinweis: `MU der ganzen Mannschaft „etwa um LkP*/4“ erhöht (Meisterentscheid); Talentproben für die Seefahrt um LkP*/2 erleichtert; Dauer nach Meister.` },
  'Wundsegen': { ziel: `beide`, heil: { wunde: 1 }, hinweis: `Schließt eine Wunde und verhindert Wundbrand. Grad III: alle Wunden und zusätzlich LkP*+5 LeP; Grad IV: abgetrennte Gliedmaßen anfügen (WdG S. 278).` },
  'Sternenstaub': { ziel: `selbst`, dauer: `p*10 KR`, hinweis: `Angreifer: AT gegen den Geweihten um LkP*/2+5 erschwert, FK um LkP*+5.` },
  'Serpentialis Schlangenleib': { ziel: `selbst`, begleiter: { name: `Schlangenarm`, anzahl: `p/2`, min: 2, ini: `p`, pa: 0, rs: 3, lep: 10, at: [{ n: `Vipernzähne`, dk: `HNS`, at: `p`, tp: `1W6+3` }], notiz: `INI-Basis ZfP*, keine PA. Gift Stufe 7 bei Schaden durch die Rüstung (1 SP(A)/KR für ZfP* KR; GE, KO, KK, PA je −2 für einen Tag). Die Hälfte des Schadens an den Schlangen verliert der Zaubernde nach Ablauf an LeP.` }, hinweis: `Die Schlangen sind mit den Schultern verbunden und greifen in H, N und S an. Wirkungsdauer nach AsP-Aufwand (LC S. 240).` },
  // 1.112: Stabzauber Schuppenhaut (WdZ S. 110) – p = RkP* der Aktivierung; Speikobra nach ZBA
  'Schuppenhaut (Speikobra)': { ziel: `selbst`, begleiter: { name: `Stab als Speikobra`, art: `tier`, ini: `7+2W6`, pa: 4, rs: `p/2`, lep: 15, gs: 3, mr: `6/3`, at: [{ n: `Biss`, dk: `HN`, at: 12, tp: `1W6+1 (+Gift)` }, { n: `Speiangriff`, dk: `NSP`, at: 17, tp: `Gift` }], notiz: `Geist des Magiers im Stab (WdZ S. 110); sein Körper ist wie unter Paralysis. Kein Zaubern in Tiergestalt. Je volle RkP* Spielrunden W20: bei 20 Ritualkenntnisprobe MU/IN/KO +7, sonst gefangen.` } },
  'Schuppenhaut (Chamäleon)': { ziel: `selbst`, begleiter: { name: `Stab als Chamäleon`, art: `tier`, ini: `–`, pa: 0, rs: `p/2`, lep: 15, notiz: `Geist des Magiers im Stab (WdZ S. 110); Farbe nach Belieben, Schriftzeichen auf der Haut mit KL-Probe. Sein Körper ist wie unter Paralysis. Kein Zaubern in Tiergestalt. Je volle RkP* Spielrunden W20: bei 20 Ritualkenntnisprobe MU/IN/KO +7, sonst gefangen.` } },
  'Schlangenstab': { ziel: `selbst`, dauer: `p SR`, begleiter: { name: `Smaragdnatter`, art: `tier`, ini: `7+1W6`, pa: 4, rs: 1, lep: 10, gs: 5, mr: 12, at: [{ n: `Biss`, at: 12, tp: `3 SP` }], notiz: `AuP 15, KO 7; gilt als einfach geweiht, Immunität gegen profane Angriffe; befolgt außer der Verteidigung keine Befehle (WdG S. 270).` } },
};

// 1.107: Gnadenformen anderer Kirchen (Feld „alias“ der Liturgie) wirken wie die Liturgie, auf die sie verweisen
import { LITURGIE_DATEN } from './liturgien.js';
for (let l of LITURGIE_DATEN) l.alias && !EFFEKT_KATALOG[l.name] && EFFEKT_KATALOG[l.alias] && (EFFEKT_KATALOG[l.name] = EFFEKT_KATALOG[l.alias]);
