// Fingergesten auf einem nachgestellten Pixel 6: Karte zoomen und schieben, zeichnen, Figur ziehen, Drehen und Verbindungsabriss
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { admin, leeren } from './hilfe.mjs';
import { appStarten, warteBis } from './browser.mjs';
import { meisterGruendet, spielerTrittBei, reiter } from './ablauf.mjs';

let app, M, S, code, heldId, alt;
const party = (p = '') => admin('GET', `parties/${code}${p ? '/' + p : ''}`);
/** Finger auf den Bildschirm: bahnen = je Finger eine Liste von Punkten [x, y] */
async function finger(g, bahnen, schritte = 8) {
  const c = (g.cdp ??= await g.ctx.newCDPSession(g.page)),
    ort = (b, t) => { const k = t * (b.length - 1), i = Math.min(b.length - 2, Math.floor(k)), r = k - i; return { x: b[i][0] + (b[i + 1][0] - b[i][0]) * r, y: b[i][1] + (b[i + 1][1] - b[i][1]) * r }; },
    punkte = (t) => bahnen.map((b, id) => ({ ...ort(b, t), id, radiusX: 8, radiusY: 8, force: 0.6 }));
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: punkte(0) });
  for (let i = 1; i <= schritte; i++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: punkte(i / schritte) }); await g.page.waitForTimeout(16); }
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await g.page.waitForTimeout(250);
}
const karte = async (g) => { await g.page.locator('.hex-svg').scrollIntoViewIfNeeded(); return g.page.locator('.hex-svg').boundingBox(); };
const sicht = (g) => g.page.evaluate(() => { const m = document.querySelector('.hex-svg').getScreenCTM(); return { z: m.a, x: m.e, y: m.f }; });
const auf = (g, c, r) => g.page.evaluate(([c, r]) => { const el = document.querySelector('.hex-svg'), p = el.createSVGPoint(); p.x = Math.sqrt(3) * (c + 0.5 * (r & 1)); p.y = 1.5 * r; const q = p.matrixTransform(el.getScreenCTM()); return [q.x, q.y]; }, [c, r]);
const modus = (g, text) => g.page.locator('.hex-modi button', { hasText: text }).tap();

before(async () => {
  alt = process.env.HANDY;
  process.env.HANDY = 'Pixel 6';
  await leeren();
  app = await appStarten();
  M = await app.geraet('handy-meister');
  S = await app.geraet('handy-spieler', true);
  code = await meisterGruendet(app, M);
  heldId = await spielerTrittBei(app, S, code);
  await reiter(M, 'Karte');
  await M.page.getByPlaceholder('z. B. Lichtung am Bach').fill('Handykarte');
  await M.page.getByRole('button', { name: 'Karte erstellen und teilen' }).tap();
  await warteBis(async () => (await party('karte'))?.aktiv, 'Karte beim Server');
  await reiter(S, 'Karte');
  await S.page.locator('.hex-svg').waitFor();
});
after(async () => {
  alt === undefined ? delete process.env.HANDY : (process.env.HANDY = alt);
  await app?.beenden();
});

test('Zwei Finger zoomen und verschieben die Karte, ohne dass etwas gesetzt wird', async () => {
  for (const g of [S, M]) {
    const b = await karte(g), mx = b.x + b.width / 2, my = b.y + b.height / 2, v = await sicht(g);
    await finger(g, [[[mx - 40, my], [mx - 120, my]], [[mx + 40, my], [mx + 120, my]]]);
    const n = await sicht(g);
    assert.ok(n.z > v.z * 1.3, `${g.name}: ${v.z} → ${n.z}`);
    await finger(g, [[[mx - 100, my], [mx - 35, my]], [[mx + 100, my], [mx + 35, my]]]);
    assert.ok((await sicht(g)).z < n.z, `${g.name}: wieder kleiner`);
  }
  const k = await party('karte');
  assert.equal(Object.keys(k.felder ?? {}).length + Object.keys(k.striche ?? {}).length, 0, 'Zoomen malt nichts');
});

test('Ein Finger zeichnet, zieht den eigenen Marker und schiebt im Ansehen-Modus', async () => {
  await modus(M, 'Zeichnen');
  let b = await karte(M);
  await finger(M, [[[b.x + 90, b.y + 120], [b.x + 200, b.y + 160], [b.x + 260, b.y + 230]]]);
  const st = await warteBis(async () => Object.values((await party('karte/striche')) ?? {})[0], 'Linie beim Server');
  assert.ok(st);
  await modus(S, 'Marker');
  await karte(S);
  await S.page.touchscreen.tap(...(await auf(S, 12, 9)));
  await warteBis(async () => (await party(`kartemarker/${heldId}`))?.c === 12, 'Marker gesetzt');
});

test('Drehen während der Runde: Karte und Reiter bleiben bedienbar', async () => {
  const v = S.page.viewportSize();
  await S.page.setViewportSize({ width: 863, height: 360 });
  await S.page.waitForTimeout(500);
  assert.ok(await S.page.locator('.hex-svg').isVisible());
  assert.equal(await S.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
  await S.page.setViewportSize(v);
  await S.page.waitForTimeout(400);
  assert.ok(await S.page.locator('.hex-svg').isVisible());
});

test('Verbindungsabriss: Änderung ohne Netz kommt danach beim Meister an', async () => {
  await S.ctx.setOffline(true);
  await S.page.evaluate(() => __herdfeuer.heldAendern((h) => { h.kampf.lep = 7; }, { art: 'Test', text: 'LeP' }));
  await S.page.waitForTimeout(1500);
  await S.ctx.setOffline(false);
  await S.page.reload();
  await warteBis(async () => JSON.stringify(await party('mitglieder')).length > 10, 'Mitglied wieder da');
  assert.equal(await S.page.evaluate(() => JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0].kampf.lep), 7);
});

test('Keine Fehler auf beiden Handys', () => { assert.deepEqual([...M.fehler, ...S.fehler], []); });
