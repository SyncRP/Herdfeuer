// Begleiter im Kampf mit zwei Geräten (seit 1.144): Zugfolge, Zugende über das Meistergerät, Angriff, Abwehr, Treffer; dazu Elementarzauber.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { admin, leeren } from './hilfe.mjs';
import { appStarten, warteBis } from './browser.mjs';
import { meisterGruendet, spielerTrittBei, reiter } from './ablauf.mjs';

let app, M, S, code, heldId;
const kampf = () => admin('GET', `parties/${code}/kampf`),
  aktionen = () => admin('GET', `parties/${code}/aktionen/${heldId}`).then((x) => Object.values(x ?? {})),
  held = () => S.page.evaluate(() => JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0]),
  wuerfel = (g, z) => g.page.evaluate((z) => (Math.random = () => z), z);
const wolf = { id: 'wolf1', name: 'Grauer', wesen: 'Wolf', art: 'tier', lepMax: 23, lep: 23, aspMax: 0, asp: 0, ini: '12+1W6', pa: 7, rs: 2, mr: '2', gs: '12', at: [{ n: 'Biss', dk: 'H', at: 12, tp: '1W6+3' }], notiz: '', q: '' };

before(async () => {
  await leeren();
  app = await appStarten();
  M = await app.geraet('begl-meister');
  S = await app.geraet('begl-spieler', true);
  code = await meisterGruendet(app, M);
  heldId = await spielerTrittBei(app, S, code, { magiebegabt: true, vn: { Vollzauberer: {} }, zauber: { Aquafaxius: { zfw: 10, rep: 'Mag' } }, begleiter: [wolf, { ...wolf, id: 'rabe1', name: 'Rabe' }] });
  const r = { name: 'Räuber', lep: 30, lepMax: 30, at: 12, pa: 10, ini: 5, rs: 1, ws: 6, ko: 12, wr: 'held', tp: '1W6+4' };
  await admin('PUT', `parties/${code}/kampf`, { aktiv: false, gegner: { g1: r } });
  await M.page.keyboard.press('Escape');
  await reiter(M, 'Kampf');
});
after(async () => app?.beenden());

test('Begleiter kämpfen mit; der Meister kann einzelne ausnehmen', async () => {
  const mp = M.page, sp = S.page;
  await mp.getByRole('button', { name: 'Kampf starten', exact: true }).click();
  const blatt = mp.locator('.sheet', { hasText: 'Die Helden sind' });
  await blatt.locator('.switch[aria-label="Rabe kämpft mit"]').click();
  await M.foto('1-start');
  await blatt.getByRole('button', { name: 'Kampf starten', exact: true }).click();
  await wuerfel(S, 0.5);
  await sp.locator('.zug-banner', { hasText: 'Der Kampf beginnt' }).getByRole('button', { name: 'Initiative' }).click();
  const k = await warteBis(async () => { const x = await kampf(); return x.dran !== 'ini' && x; }, 'Kampfrunde 1');
  assert.equal(k.dran, `${heldId}~wolf1`, 'der Wolf hat die höchste Initiative (12 + 4)');
  assert.deepEqual((await mp.locator('.zugfolge li').allTextContents()).map((t) => /Grauer|Alrik|Räuber|Rabe/.exec(t)[0]), ['Grauer', 'Alrik', 'Räuber']);
});

test('Der Begleiter greift an und beendet seinen Zug', async () => {
  const mp = M.page, sp = S.page;
  await sp.locator('.zug-banner', { hasText: 'Grauer ist dran' }).waitFor();
  await sp.locator('nav.bottom').getByText('Kampf', { exact: true }).click();
  await sp.locator('.chip.on', { hasText: 'Grauer' }).waitFor();
  await S.foto('2-aktion');
  await wuerfel(S, 0.3);
  await sp.locator('button.akt', { hasText: 'Biss' }).click();
  await sp.locator('.sheet').getByRole('button', { name: 'Würfeln', exact: true }).click();
  const karte = mp.locator('.offener-angriff.held', { hasText: 'Grauer → Räuber: Biss' });
  await wuerfel(M, 0.9);
  await karte.getByRole('button', { name: 'Parade', exact: true }).click();
  await sp.locator('.sheet').getByRole('button', { name: 'Schaden auswürfeln' }).click();
  await sp.waitForTimeout(500);
  await S.foto('3-schaden');
  await karte.getByRole('button', { name: 'Bei Räuber eintragen' }).click();
  await warteBis(async () => (await kampf()).gegner.g1.lep === 26, '1W6(2)+3 − RS 1 = 4 SP');
  await sp.locator('.sheet').getByRole('button', { name: 'Fertig', exact: true }).click();
  await sp.locator('.zug-banner').getByRole('button', { name: 'Zug beenden' }).click();
  await warteBis(async () => (await kampf()).dran === heldId, 'der Held ist dran');
  await warteBis(async () => (await aktionen()).length === 0, 'Bitte erledigt');
  await sp.locator('.zug-banner', { hasText: 'Du bist dran' }).waitFor();
});

test('Der Räuber greift den Begleiter an: Parade, Schaden und Wunde', async () => {
  const mp = M.page, sp = S.page;
  await wuerfel(M, 0.3);
  await mp.locator('.zugfolge li.gegner').getByRole('button', { name: 'Aktion' }).click();
  const blatt = mp.locator('.sheet', { hasText: 'Fähigkeiten' });
  assert.equal(await blatt.locator('.chip', { hasText: 'Rabe' }).count(), 0, 'der ausgenommene Begleiter ist kein Ziel');
  await blatt.locator('.chip', { hasText: 'Grauer' }).click();
  await M.foto('4-ziel');
  await blatt.getByRole('button', { name: /gegen Grauer würfeln$/ }).click();
  const post = sp.locator('.angriff-post', { hasText: 'Räuber greift Grauer an' });
  await wuerfel(S, 0.9);
  await post.getByRole('button', { name: 'Parade' }).click();
  await sp.waitForTimeout(400);
  await S.foto('5-parade');
  await sp.locator('.sheet').getByRole('button', { name: 'Fertig', exact: true }).click();
  await blatt.getByLabel('Schaden des Angriffs').fill('17');
  await blatt.getByRole('button', { name: 'Schaden würfeln' }).click();
  await sp.locator('.meister-post', { hasText: 'Grauer: Treffer: 17 TP' }).getByRole('button', { name: 'Übernehmen' }).click();
  const b = await warteBis(async () => { const x = (await held()).begleiter[0]; return x.lep < 23 && x; }, 'Wolf getroffen');
  assert.deepEqual([b.lep, b.wunden], [8, 1]);
  await mp.keyboard.press('Escape');
});

test('Aquafaxius: KK- und KO-Probe des Räubers', async () => {
  const mp = M.page, sp = S.page;
  await wuerfel(S, 0.3);
  await sp.locator('.chip', { hasText: 'Alrik Testmann' }).click();
  await sp.locator('.aktion-art').getByRole('button', { name: 'Zauber' }).click();
  await sp.locator('button.akt', { hasText: 'Aquafaxius' }).click();
  const fenster = sp.locator('.sheet').last();
  await fenster.locator('.chip.on', { hasText: 'Räuber' }).waitFor();
  await fenster.getByRole('button', { name: /^Würfeln/ }).click();
  await sp.waitForTimeout(700);
  assert.equal(await fenster.getByText('wird mit „Fertig“ abgezogen').count(), 0);
  await S.foto('6-zauber');
  // weniger Würfel: Die neuen Kosten auf dem Knopf müssen genau abgezogen werden
  for (let i = 0; i < 3; i++) await fenster.locator('.wirkung-block').getByRole('button', { name: 'weniger', exact: true }).click();
  await fenster.getByRole('button', { name: 'Schaden würfeln', exact: true }).click();
  const fertig = fenster.getByRole('button', { name: /^Fertig \(−14 AsP\)$/ });
  await fertig.waitFor();
  await fertig.click();
  assert.equal(await sp.evaluate(() => { const H = __herdfeuer, h = JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0], w = H.berechneWerte(h); return w.aspMax - w.asp; }), 14);
  // 1.159: Aquafaxius dauert länger als eine Kampfrunde und wirkt erst am Ende
  for (let i = 0; i < 4 && !(await sp.getByRole('button', { name: /^Auf Räuber wirken/ }).count()); i++) { await admin('PUT', `parties/${code}/kampf/kr`, ((await kampf()).kr || 1) + 1); await sp.waitForTimeout(1200); }
  await sp.getByRole('button', { name: /^Auf Räuber wirken/ }).click();
  const karte = mp.locator('.offener-angriff.held', { hasText: 'Aquafaxius' });
  await wuerfel(M, 0.9);
  await karte.getByRole('button', { name: /^KO-Probe/ }).click();
  await karte.getByText(/misslungen – kampfunfähig/).waitFor();
  await M.foto('7-wasser');
  await karte.getByRole('button', { name: 'Bei Räuber eintragen' }).click();
  const g = await warteBis(async () => { const x = (await kampf()).gegner.g1; return x.effekte && x; }, 'Wirkung');
  assert.equal(Object.values(g.effekte)[0].name, 'kampfunfähig');
  await mp.locator('.gegner-wirkung', { hasText: 'kampfunfähig' }).waitFor();
  await M.foto('8-ende');
});

test('Nach dem Kampf ist die Initiative der Begleiter weg, keine Fehler', async () => {
  await M.page.getByRole('button', { name: 'Kampf beenden', exact: true }).click();
  await warteBis(async () => (await held()).begleiter.every((b) => !b.kini), 'INI entfernt');
  assert.deepEqual([...M.fehler, ...S.fehler], []);
});
