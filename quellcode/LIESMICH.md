# Herdfeuer – Quellcode

Der ursprüngliche TypeScript-Quellcode ist verloren gegangen. Dieser Ordner enthält den
aus der veröffentlichten App 1.15.1 zurückgewonnenen, lesbar formatierten Code. Ab hier
wird hier weiterentwickelt.

- `src/app.js` – gesamte App (Preact, Regeln, Daten); Variablennamen sind kurz
- `src/app.css` – Stile
- `vendor/` – Firebase-, QR- und Workbox-Bibliotheken (unverändert)
- `public/` – Icons, Figuren, Portraits, Manifest
- `index.html`, `sw-vorlage.js` – Vorlagen für Startseite und Service Worker

## Bauen und veröffentlichen
1. Version in `package.json` erhöhen (Semantic Versioning).
2. `cd quellcode && npm install && npm run build`
3. Der Build schreibt die App in den Hauptordner des Repositorys (GitHub Pages, Branch main).
