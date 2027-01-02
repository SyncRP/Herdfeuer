# Gestaltung von Herdfeuer (verbindlich seit 1.164)

Ziel: Wer die App zum ersten Mal öffnet, findet alles ohne Hilfe. Gleiches sieht überall gleich aus und steht an derselben Stelle.
`tests/gestaltung.test.mjs` prüft die Regeln, die sich automatisch prüfen lassen.

## Aufbau
- **Kopfzeile**: links Bild und Name (Held oder Party wechseln), rechts die Werkzeuge: letzter Wurf, Notizen, Sicherung, „Mehr“ (`KopfKnopf`). Neue Werkzeuge kommen dorthin.
- **Nichts schwebt über dem Inhalt.** Keine schwebenden Knöpfe. Ausnahmen: die Leiste mit dem letzten Wurf, die sich nach 8 s in die Kopfzeile zurückzieht, und ein verkleinertes Bild des Meisters.
- **Untere Leiste**: höchstens sieben Hauptbereiche, „Mehr“ steht oben. Der Bereich wird dort markiert und bekommt deshalb beim Spieler keine eigene Überschrift.
- **„Mehr“**: Gruppen Held/Am Spieltisch, Runde, Einstellungen. Jeder Punkt hat eine zweite Zeile, die sagt, was darin steckt (`MenueText`, `SICHT_WAS`). Jede Seite gibt es genau einmal im Menü.
- **Unterseiten** beginnen immer mit `SeitenKopf` (Zurück-Pfeil und Titel in einer Zeile). Der Titel heißt wie der Menüpunkt. Pfeil und Zurück-Taste führen dorthin, wo man vorher war (`useTiefe`), auf dem Menüpunkt „Mehr“ steht so lange die Markierung.
- **Fenster** (`Sheet`): Titel `h3`, Inhalt, Hauptknopf unten. Bei langen Fenstern bleibt er mit `sheet-fuss` sichtbar. Fenster liegen immer oben, auch über der Vollbildkarte; Vollbild und Fenster hängen an Zurück-Taste und Escape (`sheetZurueck`).

## Bausteine
| Zweck | Baustein |
|---|---|
| Hauptaktion, höchstens eine je Karte oder Fenster | `btn` (dunkel gefüllt, im Dunkelmodus hell) |
| Nebenaktion | `btn ton` |
| Aktion mit Symbol in einer Reihe | `btn ton kachel` |
| unauffällig, nur in Karten und Fenstern | `btn txt` |
| löschen, verlassen, beenden mit Verlust | `btn … gefahr` (rote Schrift), in der Rückfrage `gefahr voll` |
| Umschalten zwischen Ansichten oder Werten | `G` (`.seg`), bei vielen Reitern waagerecht scrollbar |
| Auswahl aus einer Liste, auch mehrere | `chip`, gewählt = `on` |
| an/aus | `SchalterFeld`, mit Text über `Wl` |
| Zahl ändern | `Q` |
| Aufklappen | `Klappkarte` oder `details`; der Pfeil (`Icon.pfeil` in `.pf`) zeigt zu nach rechts, offen nach unten |
| Hinweis, Erklärung | `hinweis`, lange Erklärungen hinter `InfoI` |

## Farbe, Schrift, Maße
- Farben nur über Variablen. **Gold heißt „gewählt“** (`--wahl`), nie „Hauptaktion“ und nie Schriftfarbe. Rot heißt Gefahr oder Schaden, Grün heißt erledigt oder Heilung.
- Schriftgrößen nur aus der Skala `--fs-mini … --fs-anzeige`, eine Schriftfamilie. Ausnahmen: Notizbuch und Druckbogen.
- Ecken: Karten `--radius`, Knöpfe und Felder `--knopf-r` bzw. 12 px. Tippflächen mindestens 40 px (kleinere Zeichen bekommen die Fläche über `::after`), Knöpfe 44 px hoch. Hinweise zu einem Modus stehen als Zeile in der Seite, nie als Meldung über den Bedienelementen. Was hier nicht passt, aber wählbar bleibt: `chip unpassend`.
- Symbole nur aus `Icon` und `src/zeichen.js`, keine Emojis im sichtbaren Text (über `mz()`).

## Sprache
- Knöpfe sagen, was passiert („Karte speichern“), dieselbe Sache heißt überall gleich.
- Anzahlen ausgeschrieben: „1 Wunde“, „3 Wunden“, nie „Wunde(n)“ (Helfer `anz` in `kern/text.js`). Minus als „−“.
- Regelwerk nur als Wert und Fundstelle, kein Buchtext.

## Bildschirmgrößen
- Handy ab 360 px: eine Spalte. Tablet hoch (700–939 px): eine Spalte, Status in zwei Kartenspalten. Ab 940 px (Tablet quer, Laptop): zwei Bereiche nebeneinander, Reiter mit Namen, auf keiner Seite eine untere Leiste. Beim Drehen bleibt ein offenes Fenster stehen.
- Jede neue Ansicht bei 360, 412, 744, 1133 und 1366 px und in Hell und Dunkel ansehen. Es darf nie quer scrollen.

## Breite Bildschirme (seit 1.167)

- Unter 940 px eine Seite, ab 940 px zwei Spalten, ab 1700 px drei Spalten (`ZweiSpalten`, Spieler und Meister gleich). Die Zahl schaltet der Knopf rechts neben den Reitern um.
- Kopfzeile und Inhalt haben denselben Rand: `--rand`. Nichts in der Kopfzeile bekommt einen eigenen Abstand.
- Was oben ausgelöst wird, öffnet am PC oben: Heldenwahl unter dem Namen (`Sheet` mit `art: 'unter-name'`), letzter Wurf unter „Wurf“.
- Knöpfe der Kopfzeile verschwinden beim Anklicken nicht; offen heißt Goldton (`KopfKnopf` mit `an`).
- Freie und gesamte AP stehen nur auf der Seite Charakter, als Feld links vor den Reitern (`.char-ap`); es bleibt beim Scrollen sichtbar.

## Kopfzeile und Meldungen (seit 1.168)

- „Mehr“ steht auf jeder Breite oben rechts, nie in der unteren Leiste.
- „Wurf“ blendet erst die kurze Zeile ein (Rand läuft grün, bei Misserfolg rot); sie öffnet die Berechnung. Zuklappen schließt beides ganz.
- Ein Zustand ist ein Knopf und nennt in der Pille Auslöser und Ende (`kern/zustand.js`).
- Der Punkt an einem Reiter heißt „neu“ und verschwindet, sobald man die Seite gesehen hat.
- Schaltet eine optionale Regel etwas ab, verschwinden auch ihre Felder, Spalten und Hinweise (`regelAn`, in der Party `partyRegel`).
- Fußnote (`Fussnote`, Version und Fanprojekt) unter jeder Seite und auf dem Startbildschirm; in mehreren Spalten einmal, links.
- Zustände und Effekte: grüner Rahmen nur Boni, roter nur Mali, beide Farben bei gemischter Wirkung (`effektRahmen`). Grün heißt hier „Bonus“, nicht „gewählt“.
- Ansehen zusätzlich bei 839×412, 1920 und 2546 px.
