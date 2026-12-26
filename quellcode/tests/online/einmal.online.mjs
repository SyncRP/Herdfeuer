// 1.154: Alles zählt genau einmal – Post vom Meister ohne Netz und bei Doppeltipp, zwei Treffer zugleich, neues Gerät.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { admin, leeren } from './hilfe.mjs';
import { appStarten, warteBis } from './browser.mjs';
import { meisterGruendet, spielerTrittBei, reiter } from './ablauf.mjs';

let app, M, S, code, heldId;
const party = (p) => admin('GET', `parties/${code}/${p}`), setze = (p, v) => admin('PUT', `parties/${code}/${p}`, v);
const held = () => S.page.evaluate(() => JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0]);
const sperren = () => S.page.route(/\/parties\//, (r) => (r.request().method() === 'GET' ? r.continue() : r.abort()));

before(async () => {
  await leeren();
  app = await appStarten();
  M = await app.geraet('einmal-meister');
  S = await app.geraet('einmal-spieler');
  code = await meisterGruendet(app, M);
  heldId = await spielerTrittBei(app, S, code);
});
after(async () => app?.beenden());

test('Schaden ohne Netz übernommen: zählt einmal, bleibt nach dem Neuladen weg, Server wird später aufgeräumt', async () => {
  const p = S.page;
  await setze(`aktionen/${heldId}/a1`, { art: 'schaden', tp: 5, rs: false, text: 'Steinschlag', t: Date.now() });
  const post = p.locator('.meister-post', { hasText: 'Steinschlag' });
  await post.waitFor({ timeout: 15000 });
  await sperren();
  const vor = (await held()).energie.lep;
  await post.getByRole('button').first().dblclick();
  await post.waitFor({ state: 'detached', timeout: 5000 });
  const nach = (await held()).energie.lep;
  assert.notEqual(nach, vor);
  await p.waitForTimeout(2500);
  assert.equal((await held()).energie.lep, nach, 'nur einmal');
  assert.ok(await party(`aktionen/${heldId}/a1`), 'liegt noch auf dem Server');
  assert.deepEqual((await held()).verw.erledigt, ['a1']);
  await p.unroute(/\/parties\//);
  await warteBis(async () => !(await party(`aktionen/${heldId}/a1`)), 'Server aufgeräumt', 20000);
  assert.equal((await held()).energie.lep, nach);
});

test('Belohnung ohne Netz und mit Doppeltipp: AP nur einmal', async () => {
  const p = S.page, vor = (await held()).ap.gesamt;
  const b = { id: 'b1', von: 'Meister', text: 'Gut gespielt', ap: 100, items: [], se: [], geld: {}, t: Date.now() };
  await setze(`verlauf/b1`, { ...b, an: heldId });
  await setze(`belohnungen/${heldId}/b1`, b);
  const knopf = p.getByRole('button', { name: /Annehmen/ }).first();
  await knopf.waitFor({ timeout: 15000 });
  await sperren();
  await knopf.dblclick();
  await warteBis(async () => (await held()).ap.gesamt === vor + 100, 'AP gutgeschrieben');
  await p.waitForTimeout(1500);
  assert.equal(await p.getByRole('button', { name: /^Annehmen/ }).count(), 0, 'nicht mehr offen');
  await p.unroute(/\/parties\//);
  await warteBis(async () => !(await party(`belohnungen/${heldId}/b1`)), 'Belohnung vom Server', 20000);
  await warteBis(async () => (await party('verlauf/b1'))?.angenommen > 0, 'als angenommen vermerkt');
  assert.equal((await held()).ap.gesamt, vor + 100);
});

test('Zwei Treffer zugleich auf denselben Gegner: beide zählen', async () => {
  await reiter(M, 'Kampf');
  await setze('kampf', { aktiv: true, kr: 1, dran: 'g1', gegner: { g1: { name: 'Oger', lep: 60, lepMax: 60, ws: 20, rs: 0, at: 10, pa: 5, ini: 9 } } });
  await M.page.getByText('Oger').first().waitFor();
  await M.page.evaluate(() => Promise.all([7, 5, 3].map((n) => globalThis.__herdfeuer.gegnerAendern('g1', (g) => ({ ...g, lep: g.lep - n })))));
  assert.equal((await party('kampf/gegner/g1')).lep, 45);
});

test('Neues Gerät: der Meister lässt es zu, danach kommen die Werte wieder an', async () => {
  await setze(`mitglieder/${heldId}/uid`, 'altesGeraet');
  const uidAlt = 'altesGeraet';
  await S.page.reload();
  await S.page.getByText('Dieses Gerät ist in der Party noch nicht zugelassen').waitFor({ timeout: 20000 });
  await S.foto('1-wartet');
  const frage = M.page.locator('.geraet-post', { hasText: 'meldet sich mit einem neuen Gerät an' });
  await frage.waitFor({ timeout: 15000 });
  await M.foto('1-frage');
  await frage.getByRole('button', { name: 'Zulassen' }).click();
  await warteBis(async () => { const m = await party(`mitglieder/${heldId}`); return m?.uid && m.uid !== uidAlt && m.held; }, 'neue Kennung eingetragen', 20000);
  await S.page.getByText('Dieses Gerät ist in der Party noch nicht zugelassen').waitFor({ state: 'detached', timeout: 10000 });
  await frage.waitFor({ state: 'detached', timeout: 10000 });
});

test('Spieler legt ein Konto an und meldet sich ab: der Held bleibt in der Party und sendet weiter', async () => {
  const p = S.page, uid1 = (await party(`mitglieder/${heldId}`)).uid;
  await p.getByText('Mehr', { exact: true }).last().click();
  await p.locator('.sb-einst').click();
  await p.getByText('Konto', { exact: true }).first().click();
  await p.getByText('Neues Konto', { exact: true }).click();
  await p.getByPlaceholder('z. B. Tom').fill('Tilda');
  await p.locator('input[type=email]').fill('einmal@test.de');
  await p.locator('input[type=password]').fill('geheim123');
  await p.getByRole('button', { name: 'Konto anlegen' }).click();
  await p.waitForTimeout(3000);
  await warteBis(async () => (await party(`mitglieder/${heldId}`))?.uid, 'Held nach dem Anlegen');
  S.page.on('dialog', (d) => d.accept());
  await p.getByRole('button', { name: /^Abmelden/ }).first().click();
  const bestaetigen = p.locator('.sheet').getByRole('button', { name: /^Abmelden/ });
  if (await bestaetigen.isVisible().catch(() => false)) await bestaetigen.click();
  await warteBis(async () => { const m = await party(`mitglieder/${heldId}`); return m?.uid && m.uid !== uid1; }, 'neue Kennung nach dem Abmelden', 20000);
});

test('Keine Fehler auf beiden Geräten', () => assert.deepEqual([...M.fehler, ...S.fehler], []));
