// 1.158: Einladungslink bis zum Beitritt (auch mit schon laufender Party), Held in zwei Partys löschen
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { admin, leeren } from './hilfe.mjs';
import { appStarten, warteBis } from './browser.mjs';
import { meisterGruendet, spielerTrittBei } from './ablauf.mjs';

let app, M, M2, S, c1, c2, id;
const mitglied = (c, h) => admin('GET', `parties/${c}/mitglieder/${h}`);
const link = (code) => { const b = new URL(app.url); b.searchParams.set('party', code); return String(b); };

before(async () => {
  await leeren();
  app = await appStarten();
  [M, M2, S] = [await app.geraet('einl-meister'), await app.geraet('einl-meister2'), await app.geraet('einl-spieler')];
  c1 = await meisterGruendet(app, M);
  c2 = await meisterGruendet(app, M2, { email: 'zwei@test.de', gruppe: 'Zweite Runde' });
  id = await spielerTrittBei(app, S, c1);
});
after(async () => app?.beenden());

test('Neues Gerät: Link öffnen, Held anlegen, Code steht schon da, Beitritt', async () => {
  const N = await app.geraet('einl-neu'), p = N.page;
  await p.goto(link(c1));
  await p.getByText(c1).first().waitFor();
  await p.goto(app.url);
  await p.getByText('Als Spieler').click();
  await p.getByText('Neu erschaffen (Assistent)').click(); await p.waitForTimeout(400);
  await p.evaluate(() => { const l = JSON.parse(localStorage.getItem('dsa41.helden.v1')); Object.assign(l[0], { name: 'Neuling', rasse: 'Mittelländer', kultur: 'Mittelreich', profession: 'Standard-Krieger' }); l[0].ers = { ...(l[0].ers ?? {}), fertig: true }; localStorage.setItem('dsa41.helden.v1', JSON.stringify(l)); });
  await p.reload();
  await p.getByText('Mehr', { exact: true }).click();
  await p.getByText('Party beitreten oder gründen').first().click();
  assert.equal(await p.getByPlaceholder('z. B. K7MQ2RXA').inputValue(), c1);
  await p.getByRole('button', { name: 'Beitreten', exact: true }).click();
  await warteBis(async () => Object.values((await admin('GET', `parties/${c1}/mitglieder`)) ?? {}).some((m) => m.held === 'Neuling'), 'Neuling dabei');
  assert.equal(await p.evaluate(() => localStorage.getItem('dsa41.einladung')), null);
  assert.deepEqual(N.fehler, []);
});

test('Schon in einer Party: der Link führt zum Beitritt in die zweite, die erste bleibt', async () => {
  const p = S.page;
  await p.goto(link(c2)); await p.waitForTimeout(1500);
  await S.foto('einladung-zweite');
  await p.getByRole('button', { name: 'Zum Beitritt' }).click();
  const feld = p.getByPlaceholder('z. B. K7MQ2RXA');
  await feld.waitFor({ timeout: 8000 });
  assert.equal(await feld.inputValue(), c2);
  await p.getByRole('button', { name: 'Beitreten', exact: true }).click();
  await warteBis(() => mitglied(c2, id), 'zweite Party');
  assert.ok(await mitglied(c1, id), 'erste Party bleibt');
  assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('dsa41.partys')).length), 2);
});

test('Rüstung löschen und mit „Rückgängig“ zurückholen', async () => {
  const p = S.page, namen = () => p.evaluate(() => JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0].kampf.ruestung.map((x) => x.name));
  await p.goto(app.url); await p.waitForTimeout(1500); await p.keyboard.press('Escape');
  await p.evaluate(() => globalThis.__herdfeuer.heldAendern((h) => { h.kampf.ruestung = [{ id: 'r1', name: 'Kettenhemd', rs: [0, 3, 3, 2, 2, 2, 0, 0], be: 3, getragen: true }, { id: 'r2', name: 'Lederhelm', rs: [2, 0, 0, 0, 0, 0, 0, 0], be: 1, getragen: true }]; }));
  await p.locator('nav.bottom').getByText('Mehr', { exact: true }).click();
  await p.getByText('Ausrüstung & Inventar').first().click();
  await p.getByText('Kettenhemd').first().click();
  await p.locator('.sheet').last().getByRole('button', { name: 'Löschen' }).click();
  await warteBis(async () => (await namen()).join() === 'Lederhelm', 'gelöscht');
  await p.getByRole('button', { name: 'Rückgängig' }).click();
  await warteBis(async () => (await namen()).join() === 'Kettenhemd,Lederhelm', 'zurück');
});

test('Held in zwei Partys löschen: er verschwindet aus beiden', async () => {
  const p = S.page;
  await p.goto(app.url); await p.waitForTimeout(1500);
  await p.keyboard.press('Escape');
  await p.evaluate(() => globalThis.__herdfeuer.heldLoeschen(JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0].id));
  await p.getByRole('button', { name: 'Löschen', exact: true }).click();
  await warteBis(async () => !(await mitglied(c1, id)) && !(await mitglied(c2, id)), 'aus beiden entfernt');
  assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('dsa41.partys') || '[]').length), 0);
});

test('keine Fehler', () => assert.deepEqual([...M.fehler, ...M2.fehler, ...S.fehler], []));
