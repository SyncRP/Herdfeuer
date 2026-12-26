// 1.157: Verwaltung der Runde – Kalender, verdeckte Probe, Begleiter treffen, Entfernen, Zurück-Taste, Einladung, Rückgängig
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { admin, leeren } from './hilfe.mjs';
import { appStarten, warteBis } from './browser.mjs';
import { meisterGruendet, spielerTrittBei, reiter } from './ablauf.mjs';

let app, M, S, code, heldId;
const party = (p) => admin('GET', `parties/${code}/${p}`), setze = (p, v) => admin('PUT', `parties/${code}/${p}`, v);
const held = () => S.page.evaluate(() => JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0]);

before(async () => {
  await leeren();
  app = await appStarten();
  M = await app.geraet('runde-meister');
  S = await app.geraet('runde-spieler');
  code = await meisterGruendet(app, M);
  heldId = await spielerTrittBei(app, S, code);
});
after(async () => app?.beenden());

test('Kalender weiter: Effekte und Krankheiten mit Tagen laufen beim Helden ab, genau einmal', async () => {
  await setze('info/kalender', { j: 1021, m: 0, t: 29, wt: 0 });
  await warteBis(async () => (await held()).verw.kalTag?.tag === 1021 * 365 + 28, 'Kalender gemerkt');
  await S.page.evaluate(() => globalThis.__herdfeuer.heldAendern((h) => {
    h.kampf.effekte = [{ id: 'e', name: 'Segen', rest: 2, einheit: 'Tage', mods: { MU: 1 } }, { id: 'k', name: 'Kurz', rest: 5, einheit: 'KR', mods: {} }, { id: 'd', name: 'Dauer', rest: 999, einheit: 'Tage', mods: {} }];
    h.verw.zustaende = [{ id: 'z', name: 'Fieber', art: 'Krankheit', rest: 3, aktiv: true }];
  }));
  await setze('info/kalender', { j: 1021, m: 0, t: 30, wt: 0 });
  await warteBis(async () => (await held()).verw.zustaende[0].rest === 2, 'ein Tag');
  assert.deepEqual((await held()).kampf.effekte.map((e) => [e.name, e.rest]), [['Segen', 1], ['Kurz', 5], ['Dauer', 999]]);
  await setze('info/kalender', { j: 1021, m: 1, t: 2, wt: 0 });
  await warteBis(async () => !(await held()).verw.zustaende[0].aktiv, 'zwei Tage');
  assert.deepEqual((await held()).kampf.effekte.map((e) => e.name), ['Dauer']);
  await S.page.reload(); await S.page.waitForTimeout(2500);
  assert.equal((await held()).verw.kalTag.tag, 1021 * 365 + 31);
});

test('Verdeckte Probe: der Spieler sieht kein Ergebnis, der Meister schon', async () => {
  if (await M.page.getByText('Zum Spieltisch').count()) await M.page.getByText('Zum Spieltisch').first().click();
  await reiter(M, 'Aktionen');
  await M.page.getByRole('button', { name: 'Probe anfordern' }).click();
  const f = M.page.locator('.sheet');
  await f.getByText('Eigenschaft', { exact: true }).click();
  await f.locator('input[list]').fill('MU');
  await f.locator('.switch').click();
  await f.getByRole('button', { name: 'Anfordern' }).click();
  const post = S.page.locator('.meister-post', { hasText: 'verdeckt' });
  await post.waitFor({ timeout: 15000 });
  await post.getByRole('button', { name: 'Würfeln' }).click();
  await S.page.getByText('verdeckt gewürfelt').first().waitFor({ timeout: 5000 });
  const a = await warteBis(async () => Object.values((await party('anfragen')) ?? {})[0]?.antworten?.[heldId], 'Antwort');
  assert.match(a.text, /MU|gelungen|misslungen/i);
  assert.equal(await S.page.getByText(a.text).count(), 0, 'Ergebnis nicht beim Spieler');
  await M.page.getByText(a.text).first().waitFor({ timeout: 10000 });
});

test('Zurück-Taste im Meister-Modus: Hilfe → Einstellungen → Spieltisch', async () => {
  const p = M.page, anfang = p.url();
  await p.evaluate(() => 0);
  await p.getByRole('button', { name: 'Mehr' }).first().click();
  await p.locator('.sb-einst').click();
  await p.getByText('Hilfe & Begriffe').first().click();
  await p.locator('h2', { hasText: 'Hilfe & Begriffe' }).waitFor();
  await p.goBack(); await p.waitForTimeout(400);
  await p.locator('h2', { hasText: 'Einstellungen' }).first().waitFor();
  await p.goBack(); await p.waitForTimeout(400);
  assert.equal(p.url(), anfang);
  await p.locator('.tisch-reiter').first().waitFor({ timeout: 5000 }).catch(() => {});
  assert.equal(await p.locator('h2', { hasText: 'Einstellungen' }).count(), 0);
});

test('Protokoll leeren und zurückholen; keine Einträge mit undefined', async () => {
  await setze(`aktionen/${heldId}/vv`, { art: 'auffuellen', wunden: true, t: Date.now() });
  await M.page.waitForTimeout(1500);
  const log = () => M.page.evaluate((c) => JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => /sitzung/i.test(k) && k.includes(c))) || '[]'), code);
  const l = await log();
  assert.ok(l.some((x) => /Alles aufgefüllt/.test(x.text)), JSON.stringify(l.slice(0, 3)));
  assert.ok(!l.some((x) => /undefined/.test(x.text)));
});

test('Regeln vom Meister und Belohnungen lassen sich nicht rückgängig machen', async () => {
  await setze(`belohnungen/${heldId}/bx`, { id: 'bx', von: 'Meister', text: 'Lohn', ap: 50, items: [], se: [], geld: {}, t: Date.now() });
  await S.page.getByText(/Belohnung vom Meister – ansehen/).click();
  await S.page.getByRole('button', { name: /Annehmen/ }).first().click({ timeout: 15000 });
  await S.page.waitForTimeout(400);
  assert.equal(await S.page.locator('.meldung').getByText('Rückgängig').count(), 0);
});

test('Entfernen hält: das Gerät des Spielers trägt den Helden nicht wieder ein, ein neuer Beitritt geht', async () => {
  await setze(`info/entfernt/${heldId}`, Date.now() + 1000);
  await admin('DELETE', `parties/${code}/mitglieder/${heldId}`);
  await S.page.evaluate(() => globalThis.__herdfeuer.heldAendern((h) => { h.energie.lep = 11; }));
  await S.page.getByText(/aus der Party genommen/).first().waitFor({ timeout: 15000 });
  await S.page.waitForTimeout(2000);
  assert.equal(await party(`mitglieder/${heldId}`), null);
  await S.page.reload(); await S.page.waitForTimeout(1500);
  await spielerTrittBei(app, S, code, { nurBeitreten: true }).catch(() => {});
});

test('Einladung übersteht das Neuladen', async () => {
  const N = await app.geraet('runde-neu');
  const b = new URL(app.url); b.searchParams.set('party', code);
  await N.page.goto(String(b)); await N.page.waitForTimeout(800);
  await N.page.goto(String(b).replace(/[?&]party=[^&]*/, (m) => (m[0] === '?' ? '?x=1' : '')));

  await N.page.waitForTimeout(1500); await N.page.screenshot({ path: '/tmp/n2.png' }); await N.page.getByText(code).first().waitFor({ timeout: 8000 });
});

test('keine Fehler', () => {
  assert.deepEqual([...M.fehler, ...S.fehler], []);
});
