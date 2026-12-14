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

test('Höhlenteile rasten aneinander ein und drehen in 90°-Schritten', async () => {
  const p = M.page;
  await modus(M, 'Objekte');
  await p.getByRole('button', { name: 'verkleinern' }).click();
  await p.getByRole('button', { name: 'verkleinern' }).click();
  await p.locator('.hex-obj', { hasText: 'Höhleneingang' }).click();
  await feldTippen(M, 11, 3);
  await warteBis(async () => Object.keys((await party('karte/objekte')) ?? {}).length === 1, '1. Teil beim Server');
  await warteBis(async () => (await M.page.locator('.hex-svg image[href*="obj_hoehle"]').count()) === 1, 'Teil auf dem Gerät des Meisters');
  await p.locator('.hex-obj', { hasText: 'Höhlenweg gerade' }).click();
  await feldTippen(M, 10, 12); // nur ungefähr unter den Eingang getippt
  await warteBis(async () => Object.keys((await party('karte/objekte')) ?? {}).length === 2, '2. Teil beim Server');
  await warteBis(async () => (await M.page.locator('.hex-svg image[href*="obj_hoehle"]').count()) === 2, 'Teil auf dem Gerät des Meisters');
  await p.locator('.hex-obj', { hasText: 'Höhlenweg 90°' }).click();
  await feldTippen(M, 19, 13); // ungefähr rechts neben das gerade Stück
  const o = await warteBis(async () => {
    const x = Object.values((await party('karte/objekte')) ?? {});
    return x.length === 3 && x;
  }, 'drei Höhlenteile beim Server').catch(async (e) => {
    await M.foto('3-hoehle-fehler');
    console.log('OBJEKTE', JSON.stringify(await party('karte/objekte')));
    throw e;
  });
  const [ein, ger, eck] = ['hoehleneingang', 'hoehle_gerade', 'hoehle_ecke'].map((t) => o.find((x) => x.typ === t));
  const R = 8 * Math.sqrt(3), mitte = (x) => (x.x != null ? [x.x, x.y] : [Math.sqrt(3) * (x.c + 0.5 * (x.r & 1)), 1.5 * x.r]);
  const [e, g, k] = [ein, ger, eck].map(mitte);
  assert.ok(Math.abs(g[0] - e[0]) < 1e-3 && Math.abs(g[1] - e[1] - R) < 1e-3, `gerade schließt bündig unten an (${g} / ${e})`);
  assert.ok(Math.abs(k[0] - g[0] - R) < 1e-3 && Math.abs(k[1] - g[1]) < 1e-3, '90°-Stück schließt bündig rechts an');
  // 90°-Stück drehen: Auswahl abwählen, Teil antippen, Drehen
  await p.locator('.hex-obj', { hasText: 'Höhlenweg 90°' }).click();
  const ziel = await p.evaluate(([x, y]) => {
    const el = document.querySelector('.hex-svg'), m = el.getScreenCTM(), q = el.createSVGPoint();
    q.x = x; q.y = y; const r = q.matrixTransform(m); return [r.x, r.y];
  }, k);
  await p.mouse.click(ziel[0], ziel[1]);
  await p.getByRole('button', { name: '↻ Drehen' }).click();
  await warteBis(async () => Object.values(await party('karte/objekte')).find((x) => x.typ === 'hoehle_ecke')?.dreh === 90, 'um 90° gedreht');
  await p.waitForTimeout(800);
  await p.locator('.hex-svg').screenshot({ path: 'test-results/online-karte-meister-3-hoehle.png' });
});

test('Spieler markiert ein geteiltes Bild, der Meister sieht die Markierung', async () => {
  const mp = M.page, sp = S.page;
  await reiter(M, 'Meister');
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
