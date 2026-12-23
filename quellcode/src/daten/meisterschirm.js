// Herdfeuer – Spieldaten (nur Werte, kein Buchtext). Ausgelagert aus app.js.

import { FALLEN } from './fallen.js';

// Meisterschirm-Tabellen
export const SCHIRM = [
  [`Zauberei`, `Zauberprobe: Modifikatoren`, [
    [`Magieresistenz des Opfers`, `+MR`], [`Niedrige LE (½ / ⅓ / ¼)`, `+3 / +6 / +9`], [`Niedrige AU (⅓ / ¼ / 0)`, `+3 / +6 / unmöglich`],
    [`Wunden`, `+2 je Wunde`], [`Aufrechterhaltene Zauber`, `+3 je Zauber (Simultanzaubern +1)`], [`Folgeversuch (optional)`, `+3 je Versuch`],
    [`Behinderung (optional)`, `+(BE−2)`], [`Passende Gewandung (optional)`, `−2`], [`Verbotene Pforten`, `+2`], [`Blutmagie`, `+2`],
  ]],
  [`Zauberei`, `AsP-Regeneration`, [
    [`Grundwert je 6 Std. Schlaf (max. 2×/Tag)`, `1W6`], [`IN-Probe gelungen`, `+1`], [`Astrale Regeneration I/II/III`, `+1 / +2 / +3`],
    [`Astraler Block`, `−1`], [`SF Regeneration I / II`, `+1 / +2`], [`Wetter, Lager, Ruhe`, `−8 bis +2`], [`Held erkrankt`, `nur 1 AsP`],
    [`Meisterliche Regeneration`, `Leiteigenschaft/3 statt 1W6, +3 statt Reg. I/II`],
  ], `IN-Probe je Stufe Astrale Regeneration −1 leichter, mit Astralem Block +1 schwerer.`],
  [`Zauberei`, `Spontane Modifikationen`, [
    [`Veränderte Technik`, `7 ZfP/Komp. · +3 Akt.`], [`… zentrale Komponente`, `12 ZfP/Komp. · +3 Akt.`], [`Zauberdauer halbieren`, `5 ZfP je Halbierung · −50 %`],
    [`Zauberdauer verdoppeln (einmal)`, `Probe −3 · +100 %`], [`Erzwingen`, `−1 je 1/2/4/8/16 … AsP · +1 Akt./Punkt`], [`Kosten sparen (max. 50 %)`, `3 ZfP je −10 % · +1 Akt.`],
    [`Freiwillig → unfreiwillig`, `5 ZfP · +MR · +1 Akt.`], [`Unfreiwillig → freiwillig`, `2 ZfP · −½ MR · +1 Akt.`], [`Mehrere Gefährten`, `3 ZfP · +1/Person · +1 Akt.`],
    [`Mehrere Gegner`, `+höchste MR + Anzahl · +1 Akt.`], [`Reichweite/Radius +1 Stufe`, `5 ZfP · +1 Akt.`], [`Reichweite/Radius −1 Stufe`, `3 ZfP · +1 Akt.`],
    [`Wirkungsdauer verdoppeln`, `7 ZfP · +1 Akt.`], [`Wirkungsdauer halbieren (Kosten ⅔)`, `3 ZfP · +1 Akt.`], [`(A) → feste Dauer`, `7 ZfP · +1 Akt.`],
  ], `Nur in eigener Repräsentation (außer Matrixverständnis), höchstens Leiteigenschaft − 12 Modifikationen, ZfP-Summe ≤ ZfW. Reichweiten: Selbst – Berührung – 1 – 3 – 7 – 21 – 49 Schritt – Horizont – außer Sicht.`],
  [`Zauberei`, `MR: Tiere`, [
    [`Riesenamöbe, Morfu`, `18/10`], [`Würmer, Egel`, `12/6`], [`Krakenmolch`, `10/15`], [`Insekten`, `15/5`], [`Rieseninsekten`, `12–15/12`], [`Insektenstaat`, `15`],
    [`Spinnen, Skorpione`, `8/3`], [`Riesenspinnen`, `9/8`], [`Fische`, `5`], [`Große Raubfische`, `5/8`], [`Reptilien`, `6/2–10`], [`Hasentiere`, `0`], [`Fiedertiere`, `2`],
    [`Kleinvögel`, `3`], [`Raub-, Rabenvögel, Papageien`, `2/3`], [`Katzen`, `1`], [`Großkatzen`, `0–2/2–8`], [`Wölfe, Hunde`, `0–2`], [`Delphine`, `0/2`], [`Wale`, `0–2/4–15`],
    [`Huftiere`, `0/2–10`], [`Amphibien`, `3`], [`Nagetiere`, `0`],
  ], `Erster Wert gegen geistige Beeinflussung, zweiter gegen körperliche Verwandlung.`],
  [`Zauberei`, `MR: magische Wesen`, [
    [`Kobolde`, `variabel`], [`Grolme`, `6–12`], [`Frostwürmer`, `7–9/15`], [`Höhlendrachen`, `8–10/13`], [`Kaiserdrachen`, `12–18/21`], [`Meckerdrachen, Zwergdrachen`, `6/8`],
    [`Perldrachen`, `8/14`], [`Purpurwürmer`, `12–20/18`], [`Riesenlindwürmer`, `10–15/21`], [`Westwinddrachen`, `8/15`], [`Feen`, `variabel`], [`Einhörner`, `12+`],
    [`Basilisken`, `unendlich`], [`Borbaradmoskitos`, `2/10`], [`Gargyle`, `10/unendlich`], [`Ghule`, `15/10`], [`Hippogriffe`, `8/10`], [`Ikanariaschmetterlinge`, `10/7`],
    [`Klammermoloche`, `12/10`], [`Nachtwinde`, `7/3`], [`Werwesen`, `+0/+7`],
  ], `Gargyle: gegen Einfluss/Herrschaft MR 0, gegen Form/Hellsicht immun, sonst MR 10.`],
  [`Zauberei`, `MR: Kulturschaffende (unerfahren)`, [
    [`Achaz`, `3–7`], [`Affenmenschen`, `3–5`], [`Elfen`, `3–7`], [`Goblins`, `0–4`], [`Grolme`, `6–12`], [`Halbelfen`, `2–5`], [`Hummerier`, `6–10`], [`Krakonier`, `7–15`],
    [`Mahre`, `7–12`], [`Marus`, `7–12`], [`Menschen`, `0–5`], [`Minotauren`, `3–12`], [`Necker`, `7–12`], [`Oger`, `0–4/8`], [`Orks`, `0–3`], [`Riesen`, `6–25/25`],
    [`Risso`, `4–10`], [`Trolle`, `5–10/10`], [`Yetis`, `0–4/10`], [`Ziliten`, `5–12`], [`Zwerge`, `1–4`], [`Zyklopen`, `8–15/13`],
  ]],
  [`Götter`, `Liturgien: Grundlagen`, [
    [`Kosten`, `5 KaP je Grad (Grad 0: 2 KaP)`], [`permanente KaP`, `Grad V: 1 · VI: 3 · VII: 5`], [`Mirakel`, `5 KaP`], [`Probe`, `+(Grad−1)×2`],
    [`Ziel`, `G selbst · P 1 · PP ≤10 · PPP ≤100 · PPPP ≤1000 · Z 10 / ZZ 30 / ZZZ 100 / ZZZZ 300 Schritt Radius`],
    [`Reichweite`, `Selbst · Berührung · Sicht · Fern`], [`Ritualdauer`, `Stoßgebet 2–20 Akt. · Gebet 5 Min. · Andacht ½ Std. · Zeremonie Stunden · Zyklus Tage`],
    [`Wirkungsdauer-Stufen`, `augenbl. · LkP* KR · ×10 KR · SR · Std. · Tage · Wochen · Monate · Jahre · permanent`],
  ], `Modifikatoren nach Zeit, Ort, Motivation gelten bei Mirakeln nur zur Hälfte; ebenso bei KaP-Regeneration und Karmalqueste.`],
  [`Götter`, `Liturgien: Modifikatoren`, [
    [`Notlage`, `−3`], [`göttlicher/kirchlicher Auftrag`, `bis −7`], [`eigensüchtig`, `bis +7`], [`unter Beherrschung`, `+12`], [`frisch konvertiert`, `+3`], [`Eidbrecher / Frevler`, `+3 / +7`],
    [`Boden eines anderen Zwölfgottes`, `−1`], [`Kapelle/Schrein`, `−2`], [`Tempel`, `−3`], [`Heiliger Ort`, `−4`], [`unter Ungläubigen`, `+3`], [`Globule, Limbus, dämonisch`, `mind. +7`],
    [`Monat der Gottheit`, `−1`], [`Feiertag`, `−3`], [`Namenlose Tage`, `+7`], [`Harmonie mit dem Weltgeschehen`, `−2 bis +7`], [`Ziel Eidbrecher/Frevler (Segen)`, `+2 / +5`],
    [`aufgestuft`, `+2 je Veränderung`], [`Mitbeter bis 6 / 12 / 60 / mehr`, `−1 / −2 / −3 / −5`], [`mitbetender Geweihter (eigene Probe)`, `+3; je 3 LkP* = 1 Bonus-LkP`],
    [`mitbetender Akoluth`, `±0; je 5 LkP* = 1 Bonus-LkP`], [`Mirakel: erwünscht / neutral / missbilligt`, `0 / +6 / +18`], [`KaP-Regen.: 1 Tag / 2 Tage / Woche / Monat`, `+12 / +8 / +4 / 0`],
  ], `KaP-Regeneration: 4 Std. Meditation, Mirakelprobe, Erfolg bringt LkP* KaP. Experte: zusätzlich 1 KaP/Tag.`],
  [`Talente`, `Talentproben`, [
    [`Für Ungeübte zu schaffen`, `−7`], [`Einstiegsübung`, `−3`], [`Routine`, `±0`], [`etwas Übung nötig`, `+3`], [`ohne Übung kaum zu schaffen`, `+7`], [`auch für Könner schwer`, `+12`],
    [`ohne Hilfsmittel unmöglich`, `+18`], [`selbst mit Hilfsmitteln kaum machbar`, `+25`], [`hochwertiges / außergewöhnliches Werkzeug`, `−3 / −7`],
    [`Offene Probe: gelungen / gut / meisterlich / vollendet`, `0–4 / 5–9 / 10–17 / 18+ TaP*`],
    [`Vergleichend: aktive misslungen`, `passive −7`], [`Vergleichend: aktive gelungen`, `passive +TaP*`], [`Hilfstalent`, `halbe TaP* als Erleichterung, misslungen +7`],
    [`Sich Zeit lassen (doppelte Zeit)`, `automatisch TaW−10 TaP* (mind. 1)`], [`Ansammeln: Patzer`, `−2W6 TaP*`],
  ], `Doppel-1 automatischer Erfolg, Doppel-20 Patzer. Höchstens TaW TaP*, 0 TaP* zählen als 1.`],
  [`Talente`, `TaW typischer Meisterpersonen`, [
    [`Lehrling`, `3+`], [`Geselle`, `7+`], [`Altgeselle`, `10+`], [`Meister`, `15+`], [`landesweit bekannt`, `18+`], [`kontinentweit bekannt`, `21+`],
  ]],
  [`Kampf`, `Glückliche Schläge und Patzer`, [
    [`AT-Wurf 1`, `Bestätigung: gelingt → Kritischer Treffer (TP ×2), Abwehr nur mit halbem Wert`], [`PA-Wurf 1`, `Bestätigung: Glückliche Parade (freie Aktion)`],
    [`Wurf 20`, `Bestätigung misslingt → Patzer (2W6)`], [`Kritischer Treffer`, `zusätzliche Wunde, wenn SP > WS`],
  ]],
  [`Kampf`, `Patzertabelle Nahkampf (2W6)`, [
    [`2 Waffe zerstört`, `INI −4 (BF ≤ 0: verloren, BF +2; natürlich: wie 12)`], [`3–5 Sturz`, `INI −2, am Boden; Aufstehen: Position + GE-Probe +BE`], [`6–8 Stolpern`, `INI −2`],
    [`9–10 Waffe verloren`, `INI −2, Position + GE-Probe (natürlich: Sturz)`], [`11 selbst verletzt`, `INI −3, Waffen-TP ohne KK/Ansage`], [`12 schwerer Eigentreffer`, `INI −4, doppelte TP`],
  ], `Bei jedem Patzer gehen alle weiteren Aktionen der KR verloren.`],
  [`Kampf`, `Patzertabelle Fernkampf (2W6)`, [
    [`2 Waffe zerstört`, `INI −4`], [`3 Waffe beschädigt`, `INI −3, mind. 30 Akt. Reparatur (Wurfwaffe zerstört)`], [`4–10 Fehlschuss`, `INI −2, Geschoss weg, 2 Akt.`],
    [`11–12 Kamerad getroffen`, `INI −3, TP nach Entfernung (sonst selbst)`],
  ]],
  [`Kampf`, `Bruchtest (2W6)`, [
    [`≤ BF`, `Waffe/Schild des Verteidigers zerbricht`], [`> BF und < 12`, `BF +1, dann Test für den Angreifer`], [`12`, `BF unverändert, Test für den Angreifer`],
    [`fällig bei`, `abgewehrtem Kritischen Treffer, Wuchtschlag-Varianten mit Gesamt-Ansage ≥ 10, Schildspalter, Waffe zerbrechen`],
  ]],
  [`Kampf`, `Wunden, LE und AU`, [
    [`Wundschwellen`, `1 Wunde > KO/2 · 2 > KO · 3 > 1,5×KO`], [`je Wunde`, `AT, PA, FK, INI-Basis, GE −2; GS −1`], [`WS −2`, `Pfeile/Bolzen, Gezielter Stich, Todesstoß, Glasknochen`], [`WS +2`, `TP(A)-Angriffe, Eisern`],
    [`LE < ½`, `Eig./Kampf +1, Talent/Zauber +3, GS −1`], [`LE < ⅓`, `+2 / +6, GS −2`], [`LE < ¼`, `+3 / +9, GS −3`], [`LE ≤ 5`, `kampfunfähig (außer Zäher Hund, Eisern)`],
    [`LE ≤ 0`, `bewusstlos, Tod in 1W6×KO KR`], [`LE < −KO`, `sofortiger Tod`], [`AU < ⅓`, `+1 / +3, Erschöpfung +1`], [`AU < ¼`, `+2 / +6`], [`AU 0`, `kampfunfähig, Erschöpfung +1W6`],
  ]],
  [`Kampf`, `Besondere Kampfsituationen`, [
    [`Mondlicht / Sternenlicht / Dunkelheit`, `AT/PA +3 / +5 / +8`], [`Wasser knie- / hüft- / schultertief`, `PA+2 · AT+2/PA+4 · AT+4/PA+6`], [`unter Wasser`, `AT+6/PA+6`],
    [`beengt: lange / kurze Schwungwaffe / Stangen`, `AT+6/PA+2 · AT+2 · AT+2/PA+2`], [`falsche Hand (Linkhand / Beidh. I)`, `+9 (+6 / +3)`], [`gegen Fliegende`, `AT+2/PA+4`],
    [`gegen Unsichtbare`, `AT+6/PA+6`], [`selbst liegend / kniend`, `+3 (kein Ausweichen) / +1`], [`gegen Liegenden / Knienden`, `AT−3/PA−5 · AT−1/PA−3`],
    [`überrumpelt / wehrlos / unbeweglich`, `AT −5 / −8 / −10, keine PA`], [`Gegner in Überzahl`, `PA +1 je Gegner (max. +2)`], [`Freunde in Überzahl`, `AT −1; INI +1 je Kopf (max. +4)`],
  ]],
  [`Kampf`, `Fernkampf`, [
    [`Zielgröße winzig / sehr klein / klein / mittel / groß / sehr groß`, `+8 / +6 / +4 / +2 / ±0 / −2`], [`kleiner als winzig`, `+2 je Klasse`],
    [`Deckung halb / ¾ · großer / sehr großer Schild`, `1 / 2 Klassen kleiner`], [`Dämmerung / Mond / Stern`, `1 / 2 / 3 Klassen kleiner`], [`Finsternis / unsichtbar`, `4 Klassen kleiner`],
    [`Dunst / Nebel`, `1 / 2 Klassen kleiner`], [`schnell / schnell quer / Ausweichen`, `1 / 2 / 2 Klassen kleiner`], [`unbewegt / fest montiert`, `1 / 2 Klassen größer`],
    [`Entfernung sehr nah / nah / mittel / weit / extrem`, `−2 / ±0 / +4 / +8 / +12`], [`Steilschuss nach unten / oben`, `+2 / +4 bis +8`], [`böiger / starker Seitenwind`, `+4 / +8`],
    [`Zielen normal / Scharf-, Meisterschütze`, `−1 je 2 Akt. / −1 je Akt. (max. −4)`], [`ins Kampfgetümmel`, `+2 / +3 je Beteiligtem`], [`Schnellschuss normal / Scharf / Meister`, `+2 / +1 / ±0`],
    [`zweiter Schuss / Wurf je KR`, `+4 / +2`], [`vom Reittier steht / Schritt / Galopp / ohne Sattel`, `+2/+1 · +4/+2 · +8/+4 · +4/+2 (Schuss/Wurf)`],
  ]],
  [`Kampf`, `Berittener Kampf`, [
    [`Niederreiten (≤5 / ≤15 / ab 16 Schritt)`, `1W6 / 2W6 / 2W6+2`], [`Turnierlanze`, `1W6+4 / 2W6+4 / 3W6+4 (A)`], [`Dschadra`, `1W6+5 / 2W6+5 / 3W6+5`], [`Kriegslanze`, `1W6+6 / 2W6+8 / 3W6+10`],
    [`Lanzenreiten: Reiter Gestech/Ernstkampf`, `+5`], [`Reittier im Gestech (von vorn)`, `+3`], [`Ziel winzig / sehr klein / klein / mittel / groß / sehr groß`, `+12 / +9 / +6 / +4 / +2 / ±0`],
    [`Arm oder Kopf / Rumpf / Bein`, `+8 / +6 / +10`], [`fliegend · improvisierte Lanze`, `+6 · +4`], [`Ziel bewegt sich längs / quer · bodennah`, `+2 / +4 · +2`],
  ]],
  [`Kampf`, `Distanzklassen`, [
    [`Waffe 1 Klasse zu kurz`, `AT −6, PA ±0`], [`2+ Klassen zu kurz`, `AT unmöglich, PA ±0`], [`1 Klasse zu lang`, `AT −6, PA −6`], [`2+ Klassen zu lang`, `AT und PA unmöglich`],
    [`DK um 1 / 2 verkürzen`, `AT ±0 / +8, parierbar`], [`DK um 1 / 2 vergrößern`, `AT +4 / +8, nicht parierbar`],
  ], `Klassen: Handgemenge – Nahkampf – Stangenwaffe – Pike. Misslingt die Aktion, bleibt die DK.`],
  [`Kampf`, `Trefferzonen`, [
    [`Kopf`, `gezielt +4 · Fuß 19–20 · Reiter 17–20`], [`Brust`, `+6 · 15–18 · 11–16`], [`Arme (Schwert/Schild)`, `+4/+6 · 9–14 · 3–10`], [`Bauch`, `+4 · 7–8 · 1–2`], [`Beine`, `+2 · 1–6 · –`],
  ], `Ungerade Zufallswerte: Schildarm bzw. linkes Bein.`],
  [`Kampf`, `Zonenwunden`, [
    [`Kopf`, `MU, KL, IN, INI-Basis −2; INI −2W6; 3. Wunde: +2W6 SP, bewusstlos 1W20 KR`], [`Brust`, `AT, PA, KO, KK −1; +1W6 SP; 3.: bewusstlos`], [`Arm`, `AT, PA, KK, FF −2 (mit dem Arm); 3.: Arm unbrauchbar`],
    [`Bauch`, `AT, PA, KO, KK, GS, INI-Basis −1; +1W6 SP; 3.: bewusstlos`], [`Bein`, `AT, PA, GE, INI-Basis −2; GS −1; 3.: Sturz, kein Nahkampf`],
  ], `Bewusstlos durch 3. Wunde: 1 LeP je KR, bis die Wunde versorgt ist.`],
  [`Kampf`, `Gezielter Schuss`, [
    [`Zweibeiner Brust / Bauch`, `+6 / +4 / +3 (normal / Scharf / Meister)`], [`Bein / Schwanz`, `+8 / +5 / +4`], [`Arm / Kopf`, `+10 / +7 / +5`], [`Hand / Fuß`, `+16 / +11 / +8`],
    [`Auge / Herz`, `+20 / +13 / +10`], [`Vierbeiner Rumpf`, `+4 / +3 / +2`], [`Vierbeiner Bein`, `+10 / +7 / +5`], [`Vierbeiner Kopf`, `+16 / +11 / +8`],
    [`Vierbeiner Schwanz`, `+8–16 / +5–11 / +4–8`], [`verwundbare Stelle`, `+12 / +8 / +6`], [`Sinnesorgane`, `+16 / +11 / +8 oder mehr`],
  ]],
  [`Talente`, `Fallen: suchen und entschärfen`, [
    [`Suchen (Sinnenschärfe)`, `+Tarnung (1–15)`], [`Entschärfen (Schlösser Knacken, Feinmechanik)`, `+Schwierigkeit (1–18)`], [`Meisterlicher Fallenbauer`, `bis +7`], [`Dunkelheit`, `16 − Helligkeit`],
    [`Kerze / Fackel / Laterne`, `4–6 / 8–12 / 6–14 Helligkeit`], [`Spezialisierung Fallen`, `−2`], [`Kenntnis der Falle`, `−1 bis −5`], [`Werkzeug`, `−7 / −3 / 0 / +3 / +7 (fehlt)`],
    [`Ab Schwierigkeit 10`, `doppelte Schwierigkeit an TaP*, 1 Probe je SR; Zuschlag je Probe: Meisterentscheid (Optionale Regeln)`], [`Ohne Probe`, `Schwierigkeit in SR, wenn TaW über 10 und über der Schwierigkeit`], [`Ausgelöst`, `IN-Probe (Überraschung, mit Sinnenschärfe), dann Körperbeherrschung oder Ausweichen + halbe Schwierigkeit`],
  ]],
  [`Talente`, `Fallen: Tarnung, Schwierigkeit, Schaden`, FALLEN.map((f) => [f.n, `T ${f.t.join(`–`)} · S ${f.s ? (f.tap ? `${f.tap} TaP*` : f.zfp ? `2 × ZfP*` : f.s[0] === f.s[1] ? f.s[0] : f.s.join(`–`)) : `–`} · ${f.schaden}`])],
];
