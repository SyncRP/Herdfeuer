// Online-Tests für Herdfeuer: startet den Firebase-Emulator (Realtime Database + Anmeldung)
// mit genau den Regeln aus der App (FIREBASE_REGELN in src/app.js) und führt dann
// alle Dateien tests/online/*.online.mjs aus.
// Aufruf: cd quellcode && npm run build && npm run test:online
// Voraussetzungen: Java 11+ (für den Datenbank-Emulator), Playwright-Chromium.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const HIER = path.dirname(new URL(import.meta.url).pathname);
const Q = path.resolve(HIER, '../..');

// Regeln genau so aus der App übernehmen, wie Nutzer sie in die Firebase-Konsole kopieren
const app = fs.readFileSync(path.join(Q, 'src/app.js'), 'utf8');
const treffer = /^var FIREBASE_REGELN = `([\s\S]*?)`;/m.exec(app);
if (!treffer) throw new Error('FIREBASE_REGELN in src/app.js nicht gefunden');
JSON.parse(treffer[1]); // muss gültiges JSON sein, sonst lehnt auch die Firebase-Konsole sie ab
fs.writeFileSync(path.join(HIER, 'database.rules.json'), treffer[1]);

const dateien = fs.readdirSync(HIER).filter((f) => f.endsWith('.online.mjs')).sort();
const nur = process.argv.slice(2);
const auswahl = (nur.length ? dateien.filter((f) => nur.some((n) => f.includes(n))) : dateien).map((f) => `tests/online/${f}`);

const r = spawnSync(
  'npx',
  ['firebase', 'emulators:exec', '--config', 'tests/online/firebase.json', '--project', 'demo-herdfeuer', '--only', 'database,auth',
    `node --test --test-concurrency=1 ${auswahl.join(' ')}`],
  { cwd: Q, stdio: 'inherit', env: { ...process.env, FIREBASE_CLI_DISABLE_UPDATE_CHECK: '1' } },
);
process.exit(r.status ?? 1);
