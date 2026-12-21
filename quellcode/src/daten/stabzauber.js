// Herdfeuer 1.112: Stabzauber der Gildenmagier (WdZ S. 108–111) – nur Spielwerte, kein Buchtext.
// erschaffung: Probe + Erschwernis und Kosten des Rituals; akt: Aktivierung (probe: null = keine Probe nötig)
// wirkung: was die App nach der Aktivierung anbietet
export const STABZAUBER = {
  'Bindung des Stabes': { seite: 109, erschaffung: { probe: [`KL`, `CH`, `FF`], mod: 3, kosten: `22 AsP (1 pAsP)` }, volumen: 0, kurz: `Stab unzerbrechlich, gilt als magische Waffe; Grundlage aller Stabzauber.` },
  'Doppeltes Maß': { seite: 109, erschaffung: { probe: [`KL`, `FF`, `GE`], mod: 4, kosten: `19 AsP` }, volumen: 1, akt: { probe: null, asp: 1, wd: `beliebig` }, kurz: `Stab wächst auf doppelte Länge (ca. 3 Schritt), bleibt starr; zurück als Freie Aktion.` },
  'Halbes Maß': { seite: 109, erschaffung: { probe: [`KL`, `FF`, `GE`], mod: 8, kosten: `19 AsP` }, volumen: 1, akt: { probe: null, asp: 1, wd: `beliebig` }, waffe: `halb`, kurz: `Stab schrumpft auf halbe Länge; Kampfwerte wie kurzer Stab.` },
  'Ewige Flamme': { seite: 109, erschaffung: { probe: [`KL`, `KL`, `FF`], mod: 4, kosten: `23 AsP` }, volumen: 2, akt: { probe: null, asp: 1, wd: `bis der Stab aus der Hand gelegt wird` }, waffe: `flamme`, kurz: `Stabende brennt wie eine Fackel; Hieb +1W3 TP (separat), nur als Zweihand-Hiebwaffe mit WM 0/−2 zusätzlich.` },
  'Flammenschwert': { seite: 109, erschaffung: { probe: [`MU`, `KL`, `IN`], mod: 7, kosten: `31 AsP` }, volumen: 7, akt: { probe: [`MU`, `IN`, `GE`], asp: 3, wd: `beliebig`, extra: `+1 AsP je Attacke (2 AsP schwebend)` }, waffe: `schwert`, kurz: `Flammenklinge 1W6+4 TP; je 2 RkP* TP +1 oder Gegner-PA −1 (max. 5).` },
  'Hammer des Magus': { seite: 110, erschaffung: { probe: [`MU`, `CH`, `KK`], mod: 6, kosten: `27 AsP` }, volumen: 3, akt: { probe: [`MU`, `CH`, `KK`], asp: 3, dauer: `3 Aktionen`, wd: `augenblicklich` }, wirkung: `hammer`, kurz: `Unbelebtes Ziel: 3W6 + RkP* Strukturpunkte, Härte zählt nicht.` },
  'Kraftfokus': { seite: 110, erschaffung: { probe: [`KL`, `IN`, `CH`], mod: 7, kosten: `27 AsP` }, volumen: 3, kurz: `Jeder Zauber kostet 1 AsP weniger (mind. 1) – rechnet die App bei Zauberproben ein.` },
  'Merkmalsfokus': { seite: 110, erschaffung: { probe: [`KL`, `IN`, `IN`], mod: 9, kosten: `23 AsP` }, volumen: 5, kurz: `Zauber mit dem Merkmal um 1 erleichtert – Merkmal in Klammern an den Namen hängen, z. B. „Merkmalsfokus (Elementar)“.` },
  'Modifikationsfokus': { seite: 110, erschaffung: { probe: [`KL`, `KL`, `IN`], mod: 9, kosten: `27 AsP` }, volumen: 3, kurz: `Eine zusätzliche Spontane Modifikation je Fokus – rechnet die App ein.` },
  'Schuppenhaut': { seite: 110, erschaffung: { probe: [`MU`, `IN`, `CH`], mod: 7, kosten: `24 AsP` }, volumen: 5, akt: { probe: [`MU`, `IN`, `KO`], asp: 3, dauer: `5 Aktionen`, wd: `beliebig` }, wirkung: `schuppen`, kurz: `Stab wird Chamäleon oder Speikobra (LeP 15, RS RkP*/2); Körper des Magiers wie unter Paralysis.` },
  'Seil des Adepten': { seite: 111, erschaffung: { probe: [`KL`, `IN`, `GE`], mod: 5, kosten: `21 AsP` }, volumen: 2, akt: { probe: null, asp: 1, wd: `beliebig` }, kurz: `Stab wird 10 Schritt langes Seil, knotet sich auf Befehl fest und los.` },
  'Zauberspeicher': { seite: 111, erschaffung: { probe: [`KL`, `KL`, `IN`], mod: 11, kosten: `31 AsP` }, volumen: `1 je 20 AsP (max. 5)`, akt: { probe: [`MU`, `IN`, `KL`], asp: 0, dauer: `1 Aktion`, wd: `bis zur nächsten Sommersonnenwende` }, wirkung: `speicher`, kurz: `Speichert einen Zauber (Probe +2 beim Einlegen); Auslösen: Probe + Komplexität + Zahl weiterer gespeicherter Zauber.` },
};

// Name eines Rituals → Stabzauber (auch „Stabzauber: Ewige Flamme“, „Merkmalsfokus (Elementar)“)
export function stabzauberVon(name) {
  let n = String(name ?? ``).replace(/^Stabzauber:?\s*/i, ``).replace(/\s*\(.*\)\s*$/, ``).trim().toLowerCase();
  if (!n) return null;
  let k = Object.keys(STABZAUBER).find((k) => k.toLowerCase() === n);
  return k ? { name: k, ...STABZAUBER[k] } : null;
}

// Komplexität eines Zaubers (Steigerungsspalte A–H) als Erschwernis beim Auslösen aus dem Zauberspeicher (A = 1, B = 2 …)
export function komplexitaetZuschlag(spalte) {
  let i = `ABCDEFGH`.indexOf(String(spalte ?? ``).trim().toUpperCase()[0] ?? ``);
  return i < 0 ? 0 : i + 1;
}
