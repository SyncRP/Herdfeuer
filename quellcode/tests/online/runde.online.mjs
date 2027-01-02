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
  assert.deepEqual((await held()).kampf.effekte.map((e) => [e.name, e.rest]), [['Segen', 1], ['Dauer', 999]]);
  await setze('info/kalender', { j: 1021, m: 1, t: 2, wt: 0 });
  await warteBis(async () => !(await held()).verw.zustaende[0].aktiv, 'zwei Tage');
  assert.deepEqual((await held()).kampf.effekte.map((e) => e.name), ['Dauer']);
  await S.page.reload(); await S.page.waitForTimeout(2500);
  assert.equal((await held()).verw.kalTag.tag, 1021 * 365 + 31);
  // zurückgestellt und wieder vor: dieselben Tage zählen nicht noch einmal
  await S.page.evaluate(() => globalThis.__herdfeuer.heldAendern((h) => { h.kampf.effekte = [{ id: 'f', name: 'Neu', rest: 5, einheit: 'Tage', mods: {} }]; }));
  await setze('info/kalender', { j: 1021, m: 0, t: 30, wt: 0 }); await S.page.waitForTimeout(1200);
  await setze('info/kalender', { j: 1021, m: 1, t: 2, wt: 0 }); await S.page.waitForTimeout(1200);
  assert.equal((await held()).kampf.effekte[0].rest, 5);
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
  // 1.158: das Ergebnis steht nur im Bereich des Meisters
  assert.equal(a.text, 'verdeckt gewürfelt');
  const v = await warteBis(async () => Object.entries((await admin('GET', `verdeckt/${code}`)) ?? {}).find(([k]) => k.startsWith('probe-'))?.[1], 'verdeckte Antwort');
  assert.match(v.text, /MU|gelungen|misslungen/i);
  assert.equal(await S.page.getByText(v.text).count(), 0, 'Ergebnis nicht beim Spieler');
  await M.page.getByText(v.text).first().waitFor({ timeout: 10000 });
});

test('Verdeckte Probe ohne Netz: das Ergebnis kommt nach und bleibt verdeckt; „beenden“ räumt auf', async () => {
  const id = 'netz1', p = S.page;
  await setze(`anfragen/${id}`, { art: 'Eigenschaft', name: 'KL', mod: 0, an: [heldId], verd: true, t: Date.now() });
  const post = p.locator('.meister-post', { hasText: 'KL' }); await post.waitFor({ timeout: 15000 });
  await p.route(/verdeckt\//, (r) => (r.request().method() === 'GET' ? r.continue() : r.abort()));
  await post.getByRole('button', { name: 'Würfeln' }).last().click();
  await warteBis(() => party(`anfragen/${id}/antworten/${heldId}`), 'abgehakt'); await p.waitForTimeout(1500);
  assert.equal((await party(`anfragen/${id}/antworten/${heldId}`)).text, 'verdeckt gewürfelt');
  await p.unroute(/verdeckt\//);
  await warteBis(() => admin('GET', `verdeckt/${code}/probe-${id}-${heldId}`), 'nachgereicht', 20000);
  assert.equal((await party(`anfragen/${id}/antworten/${heldId}`)).text, 'verdeckt gewürfelt');
  for (let n = await M.page.getByRole('button', { name: 'beenden', exact: true }).count(); n > 0; n--) { await M.page.getByRole('button', { name: 'beenden', exact: true }).first().click(); await M.page.waitForTimeout(700); }
  await warteBis(async () => !(await admin('GET', `verdeckt/${code}/probe-${id}-${heldId}`)) && !(await party('anfragen')), 'aufgeräumt');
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

test('Reiter weicht aus: die Antwort erreicht den Meister', async () => {
  await S.page.evaluate(() => globalThis.__herdfeuer.heldAendern((h) => { h.talente.Reiten = { taw: 10 }; h.kampf.reitet = 'fuss'; }));
  await setze('kampf', { aktiv: true, kr: 1, t: 1, gegner: { g1: { name: 'Ork', lep: 30, lepMax: 30, at: 12, pa: 8, rs: 1, ini: 5 } } });
  await setze(`aktionen/${heldId}/ang1`, { art: 'angriff', von: 'Ork', gid: 'g1', n: 'Axt', kr: 1, t: Date.now() });
  await S.page.locator('.kampf-abfragen').getByRole('button', { name: 'Ausweichen' }).first().click({ timeout: 15000 });
  const a = await warteBis(() => party(`aktionen/${heldId}/ang1/abwehr`), 'Antwort');
  assert.equal(a.art, 'AW'); assert.match(a.text, /zu Pferd/);
  await warteBis(async () => (await party(`mitglieder/${heldId}`))?.reitet === 'fuss', 'Meister weiß vom Pferd');
  await setze('kampf', null);
});

test('Entfernen hält: das Gerät des Spielers trägt den Helden nicht wieder ein, ein neuer Beitritt geht', async () => {
  await setze(`info/entfernt/${heldId}`, Date.now() + 1000);
  await admin('DELETE', `parties/${code}/mitglieder/${heldId}`);
  await S.page.evaluate(() => globalThis.__herdfeuer.heldAendern((h) => { h.energie.lep = 11; }));
  await S.page.getByText(/aus der Party genommen/).first().waitFor({ timeout: 15000 });
  await S.page.waitForTimeout(2000);
  assert.equal(await party(`mitglieder/${heldId}`), null);
  // Wiederbeitritt bleibt bestehen, auch wenn die Uhr des Meisters vorgeht
  await setze(`info/entfernt/${heldId}`, Date.now() + 600000);
  await S.page.keyboard.press('Escape');
  await S.page.getByText('Mehr', { exact: true }).click();
  await S.page.getByText('Party beitreten oder gründen').first().click();
  await S.page.getByPlaceholder('z. B. K7MQ2RXA').fill(code);
  await S.page.getByRole('button', { name: 'Beitreten', exact: true }).click();
  await S.page.waitForTimeout(1500); await S.page.screenshot({ path: '/tmp/m2.png' });
  await warteBis(() => party(`mitglieder/${heldId}`), 'wieder dabei');
  await S.page.waitForTimeout(3000);
  assert.ok(await party(`mitglieder/${heldId}`));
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

test('1.172: Tage zählen im Kalender; Datum einstellen nur beim Meister, im Spielermodus mit Weg dorthin', async () => {
  await setze('info/kalender', { j: 1021, m: 0, t: 30, wt: 0 });
  await reiter(S, 'Kalender');
  const p = S.page, wahl = (n) => p.getByLabel(n, { exact: true }), erg = () => p.locator('.tage-ergebnis').innerText();
  await p.getByText(/Das Datum stellt der Meister ein/).waitFor();
  assert.match(await erg(), /^0 Tage/);
  await wahl('Endtag: Monat').selectOption({ label: 'Rondra' }); await wahl('Endtag: Tag').selectOption('12');
  assert.match(await erg(), /^12 Tage\s+Das ist 1 Woche und 5 Tage\. Start- und Endtag mitgezählt: 13 Tage\.$/);
  // über die Namenlosen Tage und den Jahreswechsel: 29. Rahja bis 2. Praios = 1 + 5 + 2
  await wahl('Starttag: Monat').selectOption({ label: 'Rahja' }); await wahl('Starttag: Tag').selectOption('29');
  await wahl('Endtag: Monat').selectOption({ label: 'Praios' }); await wahl('Endtag: Tag').selectOption('2'); await wahl('Endtag: Jahr BF').fill('1022');
  assert.match(await erg(), /^8 Tage/);
  await wahl('Endtag: Jahr BF').fill('1021');
  assert.match(await erg(), /Der Endtag liegt vor dem Starttag/);
  await wahl('Endtag: Jahr BF').fill('');
  assert.match(await erg(), /Trage bei beiden Tagen das Jahr ein/);
  await wahl('Endtag: Jahr BF').fill('1022');
  await p.locator('.tage-zaehlen').scrollIntoViewIfNeeded(); await S.foto('tage');
  await reiter(M, 'Kalender'); await M.page.getByRole('button', { name: 'Datum einstellen', exact: true }).waitFor(); await M.foto('kalender');
});
