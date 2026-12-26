// 1.155: Manöver zwischen Held und Meister – Wirkung statt Schaden, Überrumpeln, Waffenlos, Hilfe für Mitspieler, Abwehr ohne Netz.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { admin, leeren } from './hilfe.mjs';
import { appStarten, warteBis } from './browser.mjs';
import { meisterGruendet, spielerTrittBei, reiter } from './ablauf.mjs';

let app, M, S, S2, code, a, b;
const party = (p) => admin('GET', `parties/${code}/${p}`), setze = (p, v) => admin('PUT', `parties/${code}/${p}`, v);
const held = (g) => g.page.evaluate(() => JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0]);
const wurf = (g, w) => g.page.evaluate((w) => (Math.random = () => (w - 1) / 20 + 0.01), w);
const auftrag = (id) => party(`aktionen/${id}`).then((x) => Object.values(x ?? {})[0]);
const karte = () => M.page.locator('.offener-angriff.held').first();

before(async () => {
  await leeren();
  app = await appStarten();
  [M, S, S2] = [await app.geraet('man-meister'), await app.geraet('man-alrik'), await app.geraet('man-berta', true)];
  code = await meisterGruendet(app, M);
  a = await spielerTrittBei(app, S, code);
  await spielerTrittBei(app, S2, code, { name: 'Berta' });
  await warteBis(async () => Object.keys(await party('mitglieder')).length === 2, 'beide dabei');
  b = Object.keys(await party('mitglieder')).find((x) => x !== a);
  await S.page.evaluate(() => {
    const l = JSON.parse(localStorage.getItem('dsa41.helden.v1')), h = l[0];
    for (const e of Object.values(h.eig)) e.start = 14;
    for (const n of ['Niederwerfen', 'Entwaffnen', 'Wuchtschlag', 'Finte', 'Gerade', 'Fußfeger']) h.sf[n] = {};
    h.kampf.talente = { Schwerter: { taw: 18, at: 10 }, Raufen: { taw: 12, at: 6 } };
    h.kampf.nk = [{ id: 's', name: 'Schwert', talent: 'Schwerter', tp: '1W6+4', tpkk: '11/4', wmAt: 0, wmPa: 0, ini: 0, dk: 'N', bf: 1 }];
    h.kampf.waffe = 's';
    h.zauber = { 'Balsam Salabunde': { zfw: 10, rep: 'Mag' } }; h.magiebegabt = true; h.zukauf = { ...(h.zukauf ?? {}), asp: 40 };
    localStorage.setItem('dsa41.helden.v1', JSON.stringify(l));
  });
  await S.page.reload();
  await reiter(M, 'Kampf');
  await setze('kampf', { aktiv: true, kr: 1, dran: 'ini', lage: { t: 7, v: 7 }, gegner: { g1: { name: 'Oger', wesen: 'Hippogriff', lep: 60, lepMax: 60, ws: 20, ko: 20, rs: 2, at: 15, pa: 5, ini: 5, tp: '1W6+2' } } });
  for (const g of [S, S2]) { await g.page.locator('.zug-banner', { hasText: 'Der Kampf beginnt' }).getByRole('button', { name: 'Initiative' }).click({ timeout: 20000 }); }
  await warteBis(async () => !['ini'].includes((await party('kampf')).dran), 'Kampf läuft');
  await S.page.locator('nav.bottom').getByText('Kampf', { exact: true }).click();
});
after(async () => { for (const g of [M, S, S2]) g?.fehler.length && console.log(g.fehler); await app?.beenden(); });

const attacke = async (manoever, vor = async () => {}) => {
  const p = S.page;
  await wurf(S, 3);
  await p.locator('button.akt', { hasText: /^(Attacke|AT)/ }).first().click();
  const blatt = p.locator('.sheet').last();
  if (manoever) await blatt.locator('.chip', { hasText: new RegExp(`^${manoever}$`) }).click();
  await vor(blatt);
  await blatt.getByRole('button', { name: /^Würfeln/ }).click();
  return blatt;
};

test('Niederwerfen: Schaden und KK-Probe, der Gegner liegt danach am Boden', async () => {
  const blatt = await attacke('Niederwerfen');
  await karte().getByText('Manöver: Niederwerfen').waitFor({ timeout: 15000 });
  await wurf(M, 20);
  await karte().getByRole('button', { name: 'Parade', exact: true }).click();
  await blatt.getByRole('button', { name: 'Schaden auswürfeln' }).click({ timeout: 15000 });
  await karte().getByRole('button', { name: /KK-Probe/ }).click({ timeout: 15000 });
  await M.foto('1-niederwerfen');
  await karte().getByRole('button', { name: 'Bei Oger eintragen' }).click();
  const g = await warteBis(async () => { const x = await party('kampf/gegner/g1'); return x.effekte && x; }, 'Wirkung');
  assert.equal(Object.values(g.effekte)[0].name, 'am Boden'); assert.ok(g.lep < 60); assert.equal(g.akt.pa, 1);
  await blatt.getByRole('button', { name: 'Fertig', exact: true }).click();
  // liegender Gegner: AT um 3 leichter
  const b2 = await attacke('');
  await b2.getByText('Berechnung zeigen').first().click();
  await b2.getByText(/Oger liegt am Boden/).waitFor({ timeout: 5000 });
  await b2.getByRole('button', { name: 'Nochmal' }).click();
  await warteBis(async () => !(await auftrag(a)), 'zurückgezogen');
  await b2.locator('.chip').first().waitFor();
  await S.page.keyboard.press('Escape');
});

test('Entwaffnen: kein Schaden, der Meister trägt die Folge ein', async () => {
  const blatt = await attacke('Entwaffnen');
  await karte().getByText('Manöver: Entwaffnen').waitFor({ timeout: 15000 });
  await karte().getByRole('button', { name: 'Keine Abwehr' }).click();
  await karte().getByRole('button', { name: /KK-Probe/ }).click({ timeout: 15000 });
  assert.equal(await blatt.getByRole('button', { name: 'Schaden auswürfeln' }).count(), 0);
  await karte().getByRole('button', { name: 'Bei Oger eintragen' }).click();
  await warteBis(async () => Object.values((await party('kampf/gegner/g1')).effekte ?? {}).some((x) => x.name === 'entwaffnet'), 'entwaffnet');
  await blatt.getByRole('button', { name: 'Fertig', exact: true }).click();
});

test('Überrumpelter Gegner: keine Abwehr, Schaden sofort', async () => {
  const blatt = await attacke('', (x) => x.getByLabel('Gegner überrumpelt').click());
  await karte().getByText('Dagegen ist keine Abwehr möglich').waitFor({ timeout: 15000 });
  assert.equal(await karte().getByRole('button', { name: 'Parade', exact: true }).count(), 0);
  await blatt.getByRole('button', { name: 'Schaden auswürfeln' }).click();
  const vor = (await party('kampf/gegner/g1')).lep;
  await karte().getByRole('button', { name: 'Bei Oger eintragen' }).click();
  await warteBis(async () => (await party('kampf/gegner/g1')).lep < vor, 'Schaden');
  await blatt.getByRole('button', { name: 'Fertig', exact: true }).click();
});

test('Waffenloser Kampf: Ziel, Abwehr und Schaden wie mit der Waffe', async () => {
  const p = S.page;
  await wurf(S, 3);
  await p.getByRole('button', { name: /^Waffenloser Kampf/ }).first().click();
  const blatt = p.locator('.sheet').last();
  await blatt.locator('.chip', { hasText: /^Gerade$/ }).click();
  await S.foto('2-waffenlos');
  await blatt.getByRole('button', { name: 'Würfeln', exact: true }).click();
  await wurf(M, 20);
  await karte().getByRole('button', { name: 'Keine Abwehr' }).click({ timeout: 15000 });
  await blatt.getByRole('button', { name: /^Schaden auswürfeln/ }).click({ timeout: 15000 });
  const s = await warteBis(async () => (await auftrag(a))?.schaden, 'Schaden gemeldet');
  assert.equal(s.tpA, true);
  await karte().getByRole('button', { name: /Bei Oger eintragen|Ohne Schaden beenden/ }).last().click();
  await warteBis(async () => !(await auftrag(a)), 'erledigt');
  await blatt.getByRole('button', { name: 'Fertig', exact: true }).click();
});

test('Der Oger überrumpelt Alrik: keine Parade, der Meister würfelt gleich', async () => {
  const mp = M.page;
  await wurf(M, 5);
  await mp.getByRole('button', { name: 'Aktion', exact: true }).first().click();
  const blatt = mp.locator('.sheet').last();
  await blatt.locator('.chip', { hasText: 'Alrik Testmann' }).click();
  await blatt.getByLabel('Ziel überrumpelt').click();
  await blatt.getByRole('button', { name: /gegen Alrik Testmann würfeln/ }).click();
  await S.page.getByText('Du bist überrumpelt').waitFor({ timeout: 15000 });
  await M.foto('3-ueberrumpelt');
  await blatt.getByRole('button', { name: 'Schaden würfeln' }).click();
  await S.page.getByRole('button', { name: 'Übernehmen' }).click({ timeout: 15000 });
  await warteBis(async () => !(await auftrag(a)), 'übernommen');
  assert.equal((await party('kampf/gegner/g1')).akt.at, 1);
  await mp.keyboard.press('Escape');
});

test('Abwehr ohne Netz gilt sofort und kommt nach', async () => {
  const p = S.page;
  await setze(`aktionen/${a}/w1`, { art: 'angriff', von: 'Oger', gid: 'g1', n: 'Hieb', tp: '1W6+2', t: Date.now() });
  const frage = p.locator('.angriff-post', { hasText: 'Oger greift dich an: Hieb' });
  await frage.getByRole('button', { name: 'Parade' }).waitFor({ timeout: 15000 });
  await p.route(/\/parties\//, (r) => (r.request().method() === 'GET' ? r.continue() : r.abort()));
  await frage.getByRole('button', { name: 'Keine Abwehr' }).click();
  await p.getByText('Nicht abgewehrt').first().waitFor();
  assert.equal(await frage.getByRole('button', { name: 'Parade' }).count(), 0);
  await p.unroute(/\/parties\//);
  await warteBis(async () => (await party(`aktionen/${a}/w1`))?.abwehr?.art === 'keine', 'nachgereicht', 20000);
  await setze(`aktionen/${a}/w1`, null);
});

test('Alrik heilt Berta direkt, ohne das Gerät des Meisters', () => heilen(false));
test('Mit alten Server-Regeln reicht der Meister die Heilung weiter', () => heilen(true));
async function heilen(alteRegeln) {
  const sperre = (r) => (r.request().method() === 'PUT' ? r.fulfill({ status: 401, contentType: 'application/json', body: '{"error":"Permission denied"}' }) : r.continue());
  const direkt = new RegExp(`/aktionen/${b}/`);
  if (alteRegeln) await S.page.route(direkt, sperre);
  else await M.page.context().setOffline(true);

  await S2.page.evaluate(() => { const l = JSON.parse(localStorage.getItem('dsa41.helden.v1')); l[0].energie.lep = 5; l[0].geaendert = Date.now(); localStorage.setItem('dsa41.helden.v1', JSON.stringify(l)); });
  await S2.page.reload();
  const p = S.page;
  await wurf(S, 3);
  await p.locator('.aktion-art').getByRole('button', { name: 'Zauber' }).click();
  await p.locator('button.akt', { hasText: 'Balsam' }).click();
  const blatt = p.locator('.sheet').last();
  assert.equal(await blatt.locator('.chip.on', { hasText: 'Oger' }).count(), 0, 'Heilzauber wählt keinen Gegner');
  await blatt.getByRole('button', { name: /^Würfeln|Probe würfeln/ }).click();
  await S.foto('4-heilen');
  await blatt.getByRole('button', { name: /^Berta heilen/ }).click();
  const post = S2.page.locator('.meister-post', { hasText: 'Alrik Testmann hilft dir' });
  await post.waitFor({ timeout: 20000 });
  await S2.foto('4-hilfe');
  await post.getByRole('button', { name: 'Übernehmen' }).click();
  await warteBis(async () => (await held(S2)).energie.lep > 5, 'geheilt');
  await blatt.getByRole('button', { name: /^Fertig/ }).click();
  await S.page.unroute(direkt);
  await M.page.context().setOffline(false);
  await warteBis(async () => !(await party(`aktionen/${a}`)) && !(await party(`aktionen/${b}`)), 'aufgeräumt', 20000);
}

test('Der Oger bindet das Schwert: seine nächste Attacke leichter, die Abwehr schwerer', async () => {
  await S.page.locator('.aktion-art').getByRole('button').first().click();
  await S.page.evaluate(() => globalThis.__herdfeuer.heldAendern((h) => { h.kampf.waffe = 's'; h.kampf.kr.lang = null; })); await S.page.waitForTimeout(400); await S.foto('9-bind');
  await attacke('');
  const k = karte(); await k.locator('.switch').first().click();
  await k.getByText('mit Parierwaffe').waitFor();
  await wurf(M, 1); await k.getByRole('button', { name: 'Binden', exact: true }).click();
  await warteBis(async () => (await party('kampf/gegner/g1'))?.bind?.n === 4, 'gebunden');
  await k.getByRole('button', { name: 'Fertig' }).click();
  await S.page.keyboard.press('Escape'); await S.page.waitForTimeout(300);
  await M.page.getByRole('button', { name: 'Aktion', exact: true }).first().click();
  const f = M.page.locator('.sheet').last();
  if (await f.locator('.chip', { hasText: 'Alrik' }).count()) await f.locator('.chip', { hasText: 'Alrik' }).click();
  await f.getByText('gebunden (WdS S. 67): AT +4').waitFor();
  await M.foto('8-binden');
  await wurf(M, 5); await f.getByRole('button', { name: /gegen Alrik.* würfeln/ }).click();
  await S.page.getByText('Deine Waffe ist gebunden: Abwehr +4').waitFor({ timeout: 15000 });
  await warteBis(async () => !(await party('kampf/gegner/g1'))?.bind, 'verbraucht');
  await admin('DELETE', `parties/${code}/aktionen`); await M.page.keyboard.press('Escape');
});

test('Bewusstloser Held steht nicht mehr in der Zugfolge', async () => {
  await S2.page.evaluate(() => { const l = JSON.parse(localStorage.getItem('dsa41.helden.v1')); l[0].energie.lep = -2; l[0].geaendert = Date.now(); localStorage.setItem('dsa41.helden.v1', JSON.stringify(l)); });
  await S2.page.reload();
  await M.page.getByText('Bewusstlos oder tot: Berta').waitFor({ timeout: 20000 });
  assert.equal(await M.page.locator('.zugfolge li', { hasText: 'Berta' }).count(), 0);
});

test('Keine Fehler auf allen Geräten', () => assert.deepEqual([...M.fehler, ...S.fehler, ...S2.fehler], []));
