// Geteilte Ansicht am Laptop (seit 1.146): Ziehen, Einrasten, volle Breite, kein Querscrollen – beim Meister und beim Spieler.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { admin, leeren } from './hilfe.mjs';
import { appStarten } from './browser.mjs';
import { meisterGruendet, spielerTrittBei } from './ablauf.mjs';

let app, M, S;
before(async () => {
  await leeren();
  app = await appStarten();
  M = await app.geraet('sp-meister');
  S = await app.geraet('sp-spieler', true);
  const code = await meisterGruendet(app, M);
  await spielerTrittBei(app, S, code);
  await admin('PUT', `parties/${code}/kampf`, { aktiv: true, kr: 1, gegner: { g1: { name: 'Räuber', lep: 30, lepMax: 30, at: 12, pa: 10, ini: 11, rs: 3 } } });
  for (const g of [M, S]) {
    await g.page.setViewportSize({ width: 1366, height: 768 });
    await g.page.keyboard.press('Escape');
  }
  // ab 940 px gibt es keine untere Leiste: von Unterseiten führt der Pfeil zurück
  for (const g of [M, S]) if (await g.page.locator('.seiten-kopf .icon-btn').first().isVisible()) await g.page.locator('.seiten-kopf .icon-btn').first().click();
  await S.page.locator('.m-spalte').first().getByRole('tab', { name: 'Status' }).click();
});
after(async () => app?.beenden());

for (const wer of ['Meister', 'Spieler'])
  test(`${wer}: Teiler ziehen, einrasten und zurücksetzen`, async () => {
    const p = (wer === 'Meister' ? M : S).page;
    const lage = () => p.evaluate(() => {
      const f = document.querySelector('.m-spalten').getBoundingClientRect(), s = [...document.querySelectorAll('.m-spalte')], r = s.map((x) => x.getBoundingClientRect());
      return { anteil: r[0].width / (f.width - 18), rest: Math.round(f.right - r[1].right), quer: s.map((x) => x.scrollLeft + (getComputedStyle(x).overflowX === 'hidden' ? 0 : x.scrollWidth - x.clientWidth)), schmal: Math.round(r[0].width), seite: document.documentElement.scrollHeight - innerHeight };
    });
    const zieh = async (x) => {
      const t = await p.locator('.m-teiler').boundingBox(), f = await p.locator('.m-spalten').boundingBox();
      await p.mouse.move(t.x + 9, t.y + 200);
      await p.mouse.down();
      await p.mouse.move(f.x + f.width * x, t.y + 200, { steps: 6 });
      await p.mouse.up();
      await p.waitForTimeout(150);
      return lage();
    };
    await p.locator('.m-teiler').waitFor();
    const halb = await zieh(0.505);
    assert.ok(Math.abs(halb.anteil - 0.5) < 0.003, 'rastet bei der Hälfte ein: ' + halb.anteil);
    const links = await zieh(0.1);
    assert.ok(links.schmal >= 330, 'bleibt lesbar breit: ' + links.schmal);
    assert.equal(links.rest, 0, 'die rechte Spalte füllt den Platz');
    assert.deepEqual(links.quer, [0, 0]);
    assert.ok(links.seite <= 0, 'die Seite selbst scrollt nicht');
    await p.locator('.m-teiler').dblclick();
    assert.equal(await p.evaluate((k) => JSON.parse(localStorage[k]).breite, `dsa41.${wer.toLowerCase()}.spalten`), null);
  });

test('Mausrad am äußeren Rand bewegt die nähere Spalte', async () => {
  for (const p of [M.page, S.page]) {
    await p.setViewportSize({ width: 2200, height: 520 });
    await p.waitForTimeout(300);
    const oben = () => p.evaluate(() => [...document.querySelectorAll('.m-spalte')].map((x) => [Math.round(x.scrollTop), x.scrollHeight - x.clientHeight > 60]));
    for (const [x, i] of [[20, 0], [2180, -1]]) {
      const [vor, geht] = (await oben()).at(i);
      if (!geht) continue;
      await p.mouse.move(x, 300);
      await p.mouse.wheel(0, 50);
      await p.waitForTimeout(200);
      assert.ok((await oben()).at(i)[0] > vor, `Spalte ${i} bewegt sich`);
    }
    await p.setViewportSize({ width: 1366, height: 768 });
  }
});

test('Ohne untere Leiste: „Mehr“ steht oben und öffnet das Menü; einspaltig bleibt es dabei', async () => {
  for (const p of [M.page, S.page]) {
    assert.equal(await p.locator('nav.bottom').isVisible(), false);
    await p.locator('.kopf-mehr').click();
    await p.locator('.schublade').waitFor();
    await p.getByRole('button', { name: 'Menü schließen' }).click();
    await p.locator('.schublade').waitFor({ state: 'detached' });
    await p.getByRole('button', { name: 'Nur eine Spalte zeigen' }).click();
    await p.waitForTimeout(800);
    assert.equal(await p.locator('nav.bottom').isVisible(), false);
    assert.equal(await p.locator('.kopf-mehr').isVisible(), true);
    await p.getByRole('button', { name: 'Zwei Spalten zeigen' }).click();
    await p.locator('.kopf-mehr').waitFor();
  }
  await M.foto('laptop');
  await S.foto('laptop');
});

test('1.167: breiter Bildschirm – drei Spalten, Zahl der Spalten umschaltbar, Heldenwahl und letzter Wurf oben', async () => {
  for (const p of [M.page, S.page]) {
    await p.setViewportSize({ width: 2400, height: 1200 });
    await p.locator('.m-spalten.drei').waitFor();
    assert.equal(await p.locator('.m-spalte').count(), 3);
    await p.getByRole('button', { name: 'Zwei Spalten zeigen' }).click();
    await p.waitForTimeout(700);
    assert.equal(await p.locator('.m-spalte').count(), 2);
    await p.getByRole('button', { name: 'Nur eine Spalte zeigen' }).click();
    await p.waitForTimeout(700);
    assert.equal(await p.locator('.m-spalte').count(), 1);
    await p.getByRole('button', { name: 'Drei Spalten zeigen' }).click();
    await p.waitForTimeout(700);
    assert.equal(await p.locator('.m-spalte').count(), 3);
  }
  const p = S.page, rand = async (s) => (await p.locator(s).first().boundingBox());
  await p.getByRole('button', { name: 'Held wechseln' }).last().click();
  await p.waitForTimeout(400);
  assert.ok((await rand('.sheet.unter-name')).y < 90, 'Heldenwahl direkt unter dem Namen');
  await p.locator('.scrim').click({ position: { x: 1800, y: 1000 } });
  await p.waitForTimeout(600);
  await p.locator('.eig').first().click();
  await p.locator('.sheet').getByRole('button', { name: /würfeln/i }).first().click();
  await p.waitForTimeout(500);
  await p.locator('.scrim').click({ position: { x: 1900, y: 1000 } });
  await p.waitForTimeout(700);
  const w = p.locator('.kopf-knoepfe button', { hasText: 'Wurf' });
  // die kurze Zeile steht nach dem Wurf noch da; ein Klick auf das Symbol blendet sie aus, der nächste wieder ein
  if (await p.locator('.wurfleiste').count()) { await w.click(); await p.locator('.wurfleiste').waitFor({ state: 'detached' }); await p.waitForTimeout(600); }
  await w.click();
  // 1.168: erst die kurze Zeile (leuchtet), sie öffnet die Berechnung
  await p.locator('.wurfleiste.leuchtet').waitFor();
  await p.locator('.wurfleiste .wl-titel').click();
  await p.locator('.wurfleiste.auf').waitFor();
  assert.equal(await w.isVisible(), true, 'Symbol bleibt stehen');
  assert.ok((await rand('.wurfleiste')).y < 90);
  await S.foto('drei');
  await w.click();
  await p.locator('.wurfleiste').waitFor({ state: 'detached' });
  assert.equal(await w.isVisible(), true);
  await M.foto('drei');
});

test('keine Fehler', () => assert.deepEqual([...M.fehler, ...S.fehler], []));
