// Herdfeuer – Build: erzeugt die veröffentlichte App im Repository-Hauptordner.
// Aufruf: cd quellcode && npm install && npm run build
import { build, transform } from 'esbuild';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const Q = path.dirname(new URL(import.meta.url).pathname);
const ZIEL = path.resolve(Q, '..');
const lies = (p) => fs.readFileSync(path.join(Q, p), 'utf8');
const md5 = (b) => createHash('md5').update(b).digest('hex');
const version = JSON.parse(lies('package.json')).version;

// 1. App-Code mit Version, gebündelt (src/app.js + src/daten/*.js) und minifiziert
const versionEinsetzen = {
  name: 'version',
  setup(b) {
    b.onLoad({ filter: /src[\\/]app\.js$/ }, () => ({ contents: lies('src/app.js').replace(/^const __APP_VERSION__ = `[^`]*`;/m, `const __APP_VERSION__ = \`${version}\`;`), loader: 'js' }));
  },
};
const js = (
  await build({
    entryPoints: [path.join(Q, 'src/app.js')],
    bundle: true,
    write: false,
    format: 'esm',
    minify: true,
    legalComments: 'none',
    // Nachgeladene Bibliotheken liegen fertig in assets/ und bleiben eigene Dateien
    external: ['./jsQR.js', './pdf-lib.esm.min.js', './index.esm-*', './pdf.min.mjs', './tesseract.esm.min.js', './xlsx.mjs', './workbox-*'],
    plugins: [versionEinsetzen],
    logLevel: 'error',
  })
).outputFiles[0].text;
const css = (await transform(lies('src/app.css'), { minify: true, loader: 'css' })).code;
let jsqr = lies('vendor/jsQR.js');

const h = md5(js + css + jsqr + version).slice(0, 8);
const nApp = `index-${h}.js`, nCss = `index-${h}.css`, nQr = `jsQR-${h}.js`;
const jsFertig = js.replace('`./jsQR.js`', '`./' + nQr + '`').replace('"./jsQR.js"', '"./' + nQr + '"');
if (jsFertig === js) throw new Error('jsQR-Verweis im App-Code nicht gefunden');
jsqr = jsqr.replace('"./app.js"', '"./' + nApp + '"');

// 2. Alte Ausgabe entfernen
for (const e of ['assets', 'figuren', 'portraits', 'daten']) fs.rmSync(path.join(ZIEL, e), { recursive: true, force: true });

// 3. Schreiben
fs.mkdirSync(path.join(ZIEL, 'assets'));
fs.writeFileSync(path.join(ZIEL, 'assets', nApp), jsFertig);
fs.writeFileSync(path.join(ZIEL, 'assets', nCss), css);
fs.writeFileSync(path.join(ZIEL, 'assets', nQr), jsqr);
for (const f of fs.readdirSync(path.join(Q, 'vendor'))) if (f !== 'jsQR.js') fs.copyFileSync(path.join(Q, 'vendor', f), path.join(ZIEL, 'assets', f));
fs.cpSync(path.join(Q, 'public'), ZIEL, { recursive: true });
fs.writeFileSync(path.join(ZIEL, 'index.html'), lies('index.html').replace('./assets/app.js', './assets/' + nApp).replace('./assets/app.css', './assets/' + nCss));

// 4. Service Worker mit Precache-Liste
const liste = [];
const sammle = (dir, rel = '') => {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f), r = rel ? rel + '/' + f : f;
    if (fs.statSync(p).isDirectory()) { if (!['quellcode', '.git', '.github'].includes(f)) sammle(p, r); continue; }
    if (/^(sw\.js|workbox-[^/]*\.js|\.nojekyll|LIESMICH\.md|README\.md|\.gitignore)$/.test(r)) continue;
    // 1.162: daten/ kommt gleich mit, sonst fehlen ohne Netz die Pakete der Erschaffung
    // Selten gebrauchte Teile lädt der Service Worker erst bei Bedarf (und speichert sie dann offline)
    if (/^(figuren|portraits|klaenge|karte)\/|^assets\/(pdf-lib|jsQR|index\.esm|xlsx|pdf\.|tesseract)/.test(r)) { bedarf += fs.statSync(p).size; continue; }
    vorab += fs.statSync(p).size;
    liste.push({ url: r, revision: md5(fs.readFileSync(p)) });
  }
};
let vorab = 0, bedarf = 0;
sammle(ZIEL);
console.log(`Erstinstallation ${(vorab / 1024).toFixed(0)} KB, bei Bedarf ${(bedarf / 1024).toFixed(0)} KB`);
fs.writeFileSync(path.join(ZIEL, 'sw.js'), lies('sw-vorlage.js').replace('__PRECACHE__', JSON.stringify(liste)));
console.log(`Herdfeuer ${version} gebaut: ${nApp} (${(jsFertig.length / 1024).toFixed(0)} KB), ${liste.length} Dateien im Offline-Speicher`);
