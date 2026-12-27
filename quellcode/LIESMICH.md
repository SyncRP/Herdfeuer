# Herdfeuer – Quellcode

Der ursprüngliche TypeScript-Quellcode ist verloren gegangen. Dieser Ordner enthält den
aus der veröffentlichten App 1.15.1 zurückgewonnenen, lesbar formatierten Code. Ab hier
wird hier weiterentwickelt.

- `src/app.js` – App-Code (Preact, Regeln, Oberfläche); Variablennamen sind teils kurz
- `src/daten/` – Spieldaten als Module (seit 1.93.2): Talente, Zauber, Liturgien, Vor-/Nachteile, Sonderfertigkeiten, Rassen/Kulturen, Professionen, optionale Regeln, Götter, Arsenal, Bestiarium, Meisterschirm, Trefferzonen. Nur Werte, kein Buchtext. `build.mjs` bündelt alles mit esbuild zu einer Datei.
- `src/app.css` – Stile
- `vendor/` – Firebase-, QR- und Workbox-Bibliotheken (unverändert)
- `public/` – Icons, Figuren, Portraits, Manifest
- `index.html`, `sw-vorlage.js` – Vorlagen für Startseite und Service Worker

## Bauen und veröffentlichen
1. Version in `package.json` erhöhen (Semantic Versioning).
2. `cd quellcode && npm install && npm run build`
3. Der Build schreibt die App in den Hauptordner des Repositorys (GitHub Pages, Branch main).

## Tests
- `npm test` – Regeltests (Rechenwerte nach DSA 4.1) in der gebauten App.
- `npm run test:online` – Online-Funktionen gegen den Firebase-Emulator (braucht Java 11+):
  - `tests/online/regeln.online.mjs` prüft die Firebase-Regeln (`FIREBASE_REGELN` in `src/app.js`) für Meister, Spieler, Fremde und Gäste.
  - `tests/online/party.online.mjs` spielt mit zwei Browsern Meister ↔ Spieler durch: Party gründen, beitreten, Belohnung, Schaden, Probe, verdeckter Wurf, Bild.
  - `tests/online/konto.online.mjs` prüft Konto, automatischen Online-Speicher zwischen zwei Geräten und Sicherungspunkte.
  - `tests/online/kampf.online.mjs`: Initiative, Zugfolge, KR-Wechsel, Gegner aus dem Bestiarium mit Treffer/Wunde.
  - `tests/online/karte.online.mjs`: Hexkarte teilen, Gelände, Spielermarker, Pings, Figuren ziehen, Gegner setzen, Bild-Markierungen, Karte beenden.
  - `tests/gestaltung.test.mjs` prüft die festen Gestaltungsregeln aus `GESTALTUNG.md` (vor jeder Änderung an der Oberfläche lesen).
  - Gemeinsame Abläufe (Party gründen, beitreten, Reiter wechseln) stehen in `tests/online/ablauf.mjs`.
  - Einzelne Datei: `npm run test:online -- party`. Bildschirmfotos landen in `test-results/online-*.png`.
  - Die App spricht den Emulator an, wenn in `dsa41.firebase` `emulatorAuth` gesetzt ist und sie auf `localhost` läuft (siehe `APP_KONFIG` in `tests/online/hilfe.mjs`).

