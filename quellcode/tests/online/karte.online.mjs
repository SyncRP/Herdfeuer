// Hexkarte und Bild-Markierungen live mit zwei Geräten: Meister teilt eine Karte, Spieler setzt Marker und Pings,
// der Meister bewegt Figuren und setzt Gegner; Spieler markiert ein geteiltes Bild.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { admin, leeren } from './hilfe.mjs';
import { appStarten, warteBis } from './browser.mjs';
import { meisterGruendet, spielerTrittBei, reiter } from './ablauf.mjs';

let app, M, S, code, heldId;
const party = (p = '') => admin('GET', `parties/${code}${p ? '/' + p : ''}`);

/** Tippt das Hexfeld (Spalte c, Zeile r) auf der Karte an – Umrechnung wie hexMitte() in der App. */
async function feldTippen(g, c, r) {
  const svg = g.page.locator('.hex-svg');
  await svg.scrollIntoViewIfNeeded();
  const pt = await g.page.evaluate(([c, r]) => {
    const el = document.querySelector('.hex-svg'),
      m = el.getScreenCTM(),
      p = el.createSVGPoint(),
      box = el.getBoundingClientRect();
    p.x = Math.sqrt(3) * (c + 0.5 * (r & 1));
    p.y = 1.5 * r;
    const q = p.matrixTransform(m);
    return { x: q.x, y: q.y, drin: q.x > box.left && q.x < box.right && q.y > box.top && q.y < box.bottom };
  }, [c, r]);
  assert.ok(pt.drin, `Feld ${c},${r} liegt im sichtbaren Kartenausschnitt`);
  await g.page.mouse.click(pt.x, pt.y);
}
const modus = (g, text) => g.page.locator('.hex-modi button', { hasText: text }).click();

before(async () => {
  await leeren();
  app = await appStarten();
  M = await app.geraet('karte-meister');
  S = await app.geraet('karte-spieler', true);
  code = await meisterGruendet(app, M);
  heldId = await spielerTrittBei(app, S, code);
});
after(async () => {
  for (const g of [M, S]) if (g?.fehler.length) console.log(g.fehler);
  await app?.beenden();
});

test('Meister erstellt eine Hexkarte, der Spieler bekommt sie', async () => {
  const p = M.page;
  await reiter(M, 'Karte');
  await p.getByPlaceholder('z. B. Lichtung am Bach').fill('Lichtung');
  await p.getByRole('button', { name: 'Karte erstellen und teilen' }).click();
  const k = await warteBis(async () => (await party('karte'))?.aktiv && party('karte'), 'Karte beim Server');
  assert.equal(k.titel, 'Lichtung');
  assert.equal(k.spalten, 24);
  assert.equal(k.zeilen, 18);
  await reiter(S, 'Karte');
  await S.page.locator('.hex-svg').waitFor();
});

test('Meister malt Gelände', async () => {
  // Nach dem Erstellen steht der Meister im Gelände-Modus
  await M.page.locator('.hex-gel:not(.leer)').first().click();
  await feldTippen(M, 11, 8);
  const f = await warteBis(() => party('karte/felder'), 'Gelände beim Server');
  assert.ok(f['11,8'], 'Feld 11,8 hat Gelände');
});

test('Spieler setzt seinen Marker, der Meister sieht ihn', async () => {
  await modus(S, 'Marker');
  await feldTippen(S, 12, 9);
  const m = await warteBis(() => party(`kartemarker/${heldId}`), 'Marker beim Server');
  assert.deepEqual([m.c, m.r], [12, 9]);
  await M.page.locator('.hex-token.held').first().waitFor();
});

test('Spieler pingt ein Feld, der Ping erscheint beim Meister', async () => {
  await modus(S, 'Ping');
  await feldTippen(S, 13, 10);
  const pi = await warteBis(() => party(`kartepings/${heldId}`), 'Ping beim Server');
  assert.deepEqual([pi.c, pi.r], [13, 10]);
  await M.page.locator('.hex-ping').first().waitFor();
});

test('Meister zieht den Spielermarker und setzt einen Gegner', async () => {
  await modus(M, 'Figuren');
  await feldTippen(M, 12, 9); // Marker wählen
  await feldTippen(M, 13, 9); // ein Feld weiter
  await warteBis(async () => (await party(`kartemarker/${heldId}`))?.c === 13, 'Marker auf 13,9');
  await M.page.getByText('Alrik Testmann: 1 Schritt').waitFor();
  await feldTippen(M, 10, 10); // leeres Feld: neuer Gegner
  const g = await warteBis(() => party('karte/gegner'), 'Gegner auf der Karte');
  const [gegner] = Object.values(g);
  assert.deepEqual([gegner.c, gegner.r, gegner.name], [10, 10, 'Gegner 1']);
  await warteBis(async () => (await S.page.locator('.hex-token').count()) >= 2, 'Spieler sieht Marker und Gegner');
  await M.foto('1-karte');
  await S.foto('1-karte');
});

test('Höhleneingang als Objekt, Höhlenweg als Linienzug mit Knick', async () => {
  const p = M.page;
  await modus(M, 'Objekte');
  await p.getByRole('button', { name: 'verkleinern' }).click();
  await p.getByRole('button', { name: 'verkleinern' }).click();
  await p.locator('.hex-obj', { hasText: 'Höhleneingang' }).click();
  await feldTippen(M, 6, 3);
  const ein = await warteBis(async () => Object.values((await party('karte/objekte')) ?? {}).find((o) => o.typ === 'hoehleneingang'), 'Eingang beim Server');
  assert.deepEqual([ein.c, ein.r, ein.x], [6, 3, undefined], 'normales Objekt auf dem Feld');
  // Linienzug: Punkte antippen, letzten Punkt erneut antippen beendet den Zug
  await p.locator('.hex-obj', { hasText: 'Höhlenweg ziehen' }).click();
  for (const [c, r] of [[6, 7], [6, 12], [11, 12], [15, 8]]) await feldTippen(M, c, r);
  await feldTippen(M, 15, 8);
  const z = await warteBis(async () => Object.values((await party('karte/zuege')) ?? {}).find((x) => x.typ === 'hoehlenweg'), 'Höhlenweg beim Server');
  assert.equal(z.p.length, 4);
  await warteBis(async () => (await p.locator('.hex-svg image[href*="ecke_hoehlenweg"]').count()) >= 1, 'Eckstück gezeichnet');
  await S.page.locator('.hex-svg polygon[fill="url(#zg-hoehlenweg)"]').first().waitFor();
  // zum Vergleich: Höhlenabgang und ein normaler Weg
  await p.locator('.hex-obj', { hasText: 'Höhlenabgang' }).click();
  await feldTippen(M, 17, 3);
  await p.locator('.hex-obj', { hasText: 'Weg ziehen' }).first().click();
  for (const [c, r] of [[3, 16], [10, 16], [17, 14], [17, 14]]) await feldTippen(M, c, r);
  await warteBis(async () => Object.keys((await party('karte/zuege')) ?? {}).length === 2, 'Weg beim Server');
  await p.locator('.hex-obj', { hasText: 'Höhlenabgang' }).click(); // Auswahl lösen
  await p.locator('.hex-svg').screenshot({ path: 'test-results/online-karte-meister-3-hoehle.png' });
});

test('Spieler markiert ein geteiltes Bild, der Meister sieht die Markierung', async () => {
  const mp = M.page, sp = S.page;
  await reiter(M, 'Aktionen');
  await mp.locator('.meister-tasten button', { hasText: 'Bild teilen' }).click();
  const sheet = mp.locator('.sheet', { hasText: 'Bild teilen' });
  await sheet.locator('input[type=file]').setInputFiles(new URL('../../public/portraits/barbar_m.webp', import.meta.url).pathname);
  await sheet.getByPlaceholder('z. B. Karte der Gruft').fill('Gruftplan');
  await sheet.getByRole('button', { name: 'Teilen', exact: true }).click();
  const bilder = await warteBis(() => party('bilder'), 'Bild beim Server');
  const bildId = Object.keys(bilder)[0];
  const rahmen = sp.locator('.bild-rahmen', { hasText: 'Gruftplan' });
  await rahmen.waitFor();
  await rahmen.getByRole('button', { name: '✏️ Markieren' }).click();
  const box = await rahmen.locator('svg.bild-marken').boundingBox();
  await sp.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.3);
  await sp.mouse.down();
  await sp.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.4, { steps: 6 });
  await sp.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.6, { steps: 6 });
  await sp.mouse.up();
  const marken = await warteBis(() => party(`bildmarken/${bildId}/${heldId}`), 'Markierung beim Server');
  const strich = Object.values(marken)[0];
  assert.ok(strich.p.split(' ').length >= 3, 'Strich hat mehrere Punkte');
  await S.foto('2-markiert');
  // Meister: geteiltes Bild öffnen (Stift zeigt: es gibt Markierungen) und Markierung des Spielers sehen
  await M.foto('2-bilderliste');
  await mp.getByRole('button', { name: 'Ansehen ✏️' }).click();
  await M.page.locator('.marken-name', { hasText: 'Alrik' }).first().waitFor({ timeout: 15000 }).catch(async () => {
    await M.foto('2-bild-meister');
    throw new Error('Meister sieht die Markierung nicht (siehe Foto)');
  });
});

test('Karte beenden räumt Karte, Marker und Pings ab', async () => {
  const p = M.page;
  await p.getByRole('button', { name: 'Bild schließen' }).click();
  await reiter(M, 'Karte');
  await p.getByRole('button', { name: /^Karteneinstellungen/ }).click();
  await p.getByRole('button', { name: 'Karte beenden (für alle)' }).click();
  await p.getByRole('button', { name: 'Ja, Karte für alle beenden' }).click();
  await warteBis(async () => !(await party('karte')) && !(await party('kartemarker')) && !(await party('kartepings')), 'Karte abgeräumt');
  await S.page.getByText('Der Meister hat noch keine Karte geteilt.').or(S.page.locator('.tisch-reiter:not(:has-text("Karte"))')).first().waitFor();
});

test('Keine Fehler auf beiden Geräten', () => {
  assert.deepEqual([...M.fehler, ...S.fehler], []);
});
