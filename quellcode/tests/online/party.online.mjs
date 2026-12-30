// Live-Test mit zwei Geräten gegen den Emulator: Meister gründet eine Party, ein Spieler tritt bei,
// danach laufen Belohnung, Probe, Schaden, Bild und verdeckte Würfe über den Server.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { admin, leeren, kontoUid } from './hilfe.mjs';
import { reiter } from './ablauf.mjs';
import { appStarten, warteBis } from './browser.mjs';

let app, M, S, code;
const party = (p = '') => admin('GET', `parties/${code}${p ? '/' + p : ''}`);

before(async () => {
  await leeren();
  app = await appStarten();
  M = await app.geraet('meister');
  S = await app.geraet('spieler', true);
});
after(async () => {
  for (const g of [M, S]) if (g?.fehler.length) console.log(g.fehler);
  await app?.beenden();
});

test('Meister legt ein Konto an und gründet eine Party', async () => {
  const p = M.page;
  await p.goto(app.url);
  await p.getByText('Als Meister').click();
  await p.getByText('Mit E-Mail anmelden').click();
  await p.getByText('Neues Konto', { exact: true }).click();
  await p.getByPlaceholder('z. B. Tom').fill('Meisterin Test');
  await p.locator('input[type=email]').fill('meister@test.de');
  await p.locator('input[type=password]').fill('geheim123');
  await p.getByRole('button', { name: 'Konto anlegen' }).click();
  await p.keyboard.press('Escape');
  await p.getByText('Angemeldet als').waitFor();
  await p.getByRole('button', { name: 'Weiter', exact: true }).click();
  await p.getByPlaceholder('z. B. Die Borbarad-Runde').fill('Emulator-Runde');
  await p.getByRole('button', { name: 'Party gründen', exact: true }).click();
  await p.getByText('4. Spieler einladen').waitFor();
  code = await p.evaluate(() => JSON.parse(localStorage.getItem('dsa41.party'))?.code);
  assert.match(code, /^[A-Z0-9]{4,}$/);
  await M.foto('1-gegruendet');

  const info = await warteBis(() => party('info').then((i) => i?.meisterUid && i), 'Party-Info auf dem Server');
  assert.equal(info.name, 'Emulator-Runde');
  assert.equal(info.meisterUid, await kontoUid('meister@test.de'), 'meisterUid gehört zum E-Mail-Konto');
  await warteBis(() => admin('GET', `meisterschluessel/${code}`), 'Meisterschlüssel angelegt');
  assert.deepEqual(M.fehler, []);
});

test('Spieler tritt mit seinem Helden bei, der Meister sieht ihn live', async () => {
  const p = S.page;
  await p.goto(app.url);
  await p.getByText('Als Spieler').click();
  await p.getByText('Neu erschaffen (Assistent)').click();
  await p.waitForTimeout(400);
  await p.evaluate(() => {
    const l = JSON.parse(localStorage.getItem('dsa41.helden.v1'));
    Object.assign(l[0], { name: 'Alrik Testmann', rasse: 'Mittelländer', kultur: 'Mittelreich', profession: 'Standard-Krieger' });
    l[0].ers = { ...(l[0].ers ?? {}), fertig: true };
    l[0].talente = { ...(l[0].talente ?? {}), Sinnenschärfe: { taw: 5 } };
    l[0].vn = { ...l[0].vn, Jähzorn: { stufe: 7 } };
    localStorage.setItem('dsa41.helden.v1', JSON.stringify(l));
  });
  await p.reload();
  await p.getByText('Mehr', { exact: true }).click();
  await p.getByText('Party beitreten oder gründen').first().click();
  await p.getByPlaceholder('z. B. K7MQ2RXA').fill(code);
  await p.getByRole('button', { name: 'Beitreten', exact: true }).click();
  const mitglieder = await warteBis(() => party('mitglieder').then((m) => m && Object.keys(m).length && m), 'Mitglied auf dem Server');
  const [id, m] = Object.entries(mitglieder)[0];
  assert.equal(m.held ?? m.name, 'Alrik Testmann');
  assert.ok(m.uid, 'Mitglied trägt die uid des Geräts');
  S.heldId = id;
  await S.foto('2-beigetreten');
  await reiter(M, 'Gruppe');
  await M.page.getByText('Alrik Testmann').first().waitFor({ timeout: 15000 });
  await M.foto('2-sieht-spieler');
  assert.deepEqual(S.fehler, []);
});

const meisterKnopf = async (text) => {
  const p = M.page;
  if (!(await p.locator('.meister-karte').isVisible())) await reiter(M, 'Aktionen');
  await p.locator('.meister-tasten button', { hasText: text }).click();
};
const heldLokal = () => S.page.evaluate(() => JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0]);

test('Belohnung: Meister vergibt AP, Spieler nimmt an', async () => {
  await meisterKnopf('Belohnung');
  await M.page.locator('.chip', { hasText: '+50' }).click();
  await M.page.getByRole('button', { name: 'An einen Helden senden', exact: true }).click();
  await warteBis(() => party(`belohnungen/${S.heldId}`), 'Belohnung auf dem Server');
  const vorher = (await heldLokal()).ap?.gesamt ?? 0;
  await S.page.getByText(/Belohnung vom Meister – ansehen/).click();
  await S.page.getByRole('button', { name: 'Annehmen', exact: true }).click();
  await warteBis(async () => ((await heldLokal()).ap?.gesamt ?? 0) === vorher + 50, 'AP beim Spieler gutgeschrieben');
  await warteBis(async () => !(await party(`belohnungen/${S.heldId}`)), 'Belohnung auf dem Server abgeholt');
  await warteBis(async () => Object.values((await party('verlauf')) ?? {}).some((v) => v.an === S.heldId && v.angenommen > 0), 'Verlauf zeigt „angenommen“');
  await S.foto('3-belohnung');
});

test('1.167: spezielle Erfahrung nach Wahl des Spielers; Spieler trägt AP selbst ein', async () => {
  await meisterKnopf('Belohnung');
  await M.page.getByRole('button', { name: '+ Spezielle Erfahrung' }).click();
  await M.page.locator('.sheet').getByText('– wählen –').click();
  await M.page.locator('.sheet').last().getByText('Spieler wählt selbst', { exact: true }).last().click();
  await M.page.waitForTimeout(500);
  await M.page.getByRole('button', { name: 'An einen Helden senden', exact: true }).click();
  await S.page.getByText(/Belohnung vom Meister – ansehen/).click();
  const an = S.page.getByRole('button', { name: 'Annehmen', exact: true });
  await an.waitFor();
  assert.equal(await an.isDisabled(), true, 'erst wählen');
  await S.page.getByText('– wählen –').click();
  await S.page.waitForTimeout(300);
  const name = Object.keys((await heldLokal()).talente).sort((a, b) => a.localeCompare(b, 'de'))[0], vor = (await heldLokal()).talente[name].se ?? 0;
  await S.page.locator('.sheet').last().getByText(name, { exact: true }).last().click();
  await S.page.waitForTimeout(500);
  await an.click();
  await warteBis(async () => ((await heldLokal()).talente[name].se ?? 0) === vor + 1, 'SE beim gewählten Talent');
  const ap = (await heldLokal()).ap.gesamt;
  await S.page.evaluate(() => localStorage.setItem('dsa41.heldreiter', 'ap'));
  await S.page.reload();
  await S.page.locator('.kopf-mehr, nav.bottom button').last().click();
  await S.page.locator('.schublade .sb-item', { hasText: 'Charakter' }).first().click();
  await S.page.getByRole('button', { name: 'AP und Erfahrungen eintragen' }).click();
  await S.page.locator('.chip', { hasText: '+100' }).click();
  await S.page.getByRole('button', { name: 'Eintragen', exact: true }).click();
  await warteBis(async () => (await heldLokal()).ap.gesamt === ap + 100, 'AP selbst eingetragen');
  await S.page.waitForTimeout(400);
  assert.match(await S.page.locator('.sub-ap').innerText(), new RegExp(`von ${(ap + 100).toLocaleString('de-DE').replace('.', '\\.')}`));
});

test('Schaden: Meister sendet 5 TP ohne Rüstung, Spieler übernimmt', async () => {
  await meisterKnopf('Schaden / Zustand');
  const sheet = M.page.locator('.sheet', { hasText: 'Schaden / Zustand senden' });
  for (let i = 0; i < 5; i++) await sheet.getByRole('button', { name: 'mehr', exact: true }).first().click();
  await sheet.locator('[aria-label="RS"]').click();
  await sheet.getByRole('button', { name: 'Senden', exact: true }).click();
  const akt = await warteBis(() => party(`aktionen/${S.heldId}`), 'Aktion auf dem Server');
  assert.equal(Object.values(akt)[0].tp, 5);
  const post = S.page.locator('.meister-post');
  await post.getByText('Treffer: 5 TP').waitFor();
  await post.getByRole('button', { name: 'Übernehmen' }).click();
  await warteBis(async () => (await heldLokal()).energie?.lep === 22, 'LeP 27 → 22 beim Spieler');
  await warteBis(async () => (await party(`mitglieder/${S.heldId}`))?.lep === 22, 'neue LeP beim Server');
  await reiter(M, 'Gruppe');
  await M.page.locator('td', { hasText: /^22$/ }).first().waitFor();
  await M.foto('4-schaden');
});

test('Probe anfordern: Spieler würfelt, Meister sieht das Ergebnis', async () => {
  await meisterKnopf('Probe anfordern');
  const sheet = M.page.locator('.sheet', { hasText: 'Probe anfordern' });
  await sheet.getByRole('button', { name: 'Eigenschaft', exact: true }).click();
  await sheet.getByPlaceholder('z. B. MU').fill('MU');
  await sheet.getByRole('button', { name: 'Anfordern', exact: true }).click();
  const post = S.page.locator('.meister-post');
  await post.getByText('Probe: MU').waitFor();
  // 1.139: Vor- und Nachteile stehen auch bei Proben des Meisters zur Wahl
  await post.locator('.chip', { hasText: 'Jähzorn 7 (+4)' }).click();
  await post.locator('.chip[aria-pressed="true"]', { hasText: 'Jähzorn 7' }).waitFor();
  await S.foto('5-probe-nachteil');
  await S.page.evaluate(() => (Math.random = () => 0)); // erzwingt eine 1
  await post.getByRole('button', { name: 'Würfeln' }).click();
  await warteBis(async () => Object.values((await party('anfragen')) ?? {})[0]?.antworten?.[S.heldId], 'Antwort auf dem Server');
  await M.page.locator('.anfrage', { hasText: 'Alrik Testmann:' }).filter({ hasNotText: 'wartet' }).waitFor();
  await M.foto('5-probe');
});

test('Verdeckter Wurf: kommt nur beim Meister an', async () => {
  const p = S.page;
  await p.getByText('Talente', { exact: true }).last().click();
  await p.getByText('Sinnenschärfe').first().click();
  await p.getByText('Verdeckt würfeln – nur der Meister sieht das Ergebnis').click();
  await p.getByRole('button', { name: 'Würfeln', exact: true }).last().click();
  const v = await warteBis(() => admin('GET', `verdeckt/${code}`), 'verdeckter Wurf beim Server');
  assert.equal(Object.keys(v).length, 1);
  const offen = Object.values((await party('wuerfe')) ?? {});
  assert.ok(!offen.some((w) => /Sinnenschärfe/.test(JSON.stringify(w))), 'nicht in den offenen Würfen');
  await reiter(M, 'Würfe');
  await M.page.locator('.zi').first().waitFor();
  await M.foto('6-verdeckt');
});

test('Bild teilen: öffnet sich beim Spieler', async () => {
  await meisterKnopf('Bild teilen');
  const sheet = M.page.locator('.sheet', { hasText: 'Bild teilen' });
  await sheet.locator('input[type=file]').setInputFiles(new URL('../../public/portraits/barbar_m.webp', import.meta.url).pathname);
  await sheet.getByPlaceholder('z. B. Karte der Gruft').fill('Testbild');
  await sheet.getByRole('button', { name: 'Teilen', exact: true }).click();
  await warteBis(() => party('bilder'), 'Bild auf dem Server');
  // Neues Bild öffnet sich groß (.bild-rahmen), geschlossen bleibt es als Bubble
  await S.page.locator('.bild-rahmen, .bild-bubble').first().waitFor({ timeout: 15000 });
  await S.page.locator('.bild-rahmen', { hasText: 'Testbild' }).waitFor();
  await S.foto('7-bild');
});

test('Versionen: Meister sieht veraltete Spieler, Spieler sieht ältere eigene App', async () => {
  await warteBis(() => party('info/v'), 'Meister schreibt seine Version in info/v');
  const v = await party('info/v');
  assert.match(v, /^\d+\.\d+\.\d+$/);
  await warteBis(async () => (await party(`mitglieder/${S.heldId}/v`)) === v, 'Spieler meldet seine Version');
  // Spieler mit alter App: Meister sieht den Hinweis
  await admin('PUT', `parties/${code}/mitglieder/${S.heldId}/v`, '1.0.0');
  await M.page.locator('.versions-hinweis', { hasText: 'Alrik Testmann 1.0.0' }).waitFor({ timeout: 15000 });
  await M.foto('8-versionen-meister');
  // Runde ist neuer als der Spieler: Spieler bekommt „Jetzt aktualisieren“
  await admin('PUT', `parties/${code}/info/v`, '99.0.0');
  // frisch laden: Bild und Probenfenster aus den vorigen Tests sind dann zu
  await S.page.reload();
  await S.page.getByRole('button', { name: 'Bild schließen' }).click({ timeout: 5000 }).catch(() => {});
  await S.page.getByText('Spieltisch', { exact: true }).locator('visible=true').first().click();
  await S.page.locator('.versions-hinweis', { hasText: 'älter als die der Runde (99.0.0)' }).waitFor({ timeout: 15000 });
  await S.foto('8-versionen-spieler');
  await admin('PUT', `parties/${code}/info/v`, v);
  await admin('PUT', `parties/${code}/mitglieder/${S.heldId}/v`, v);
  await M.page.locator('.versions-hinweis').waitFor({ state: 'detached', timeout: 15000 });
});

test('Nachtruhe mit besonderem Raum: Auftrag trägt den Raum, Spieler würfelt damit', async () => {
  await meisterKnopf('Nachtruhe');
  const sheet = M.page.locator('.sheet', { hasText: 'Nachtruhe ansetzen' });
  await sheet.getByText('Schlafkunde', { exact: true }).click();
  await sheet.getByRole('button', { name: 'Nachtruhe senden' }).click();
  await warteBis(async () => Object.values((await party(`aktionen/${S.heldId}`)) ?? {}).some((a) => a.art === 'rast' && a.raum === 'schlafkunde'), 'Raum im Auftrag');
  const vorher = (await heldLokal()).energie?.lep;
  await S.page.locator('.meister-post', { hasText: 'Nachtruhe' }).getByRole('button').first().click();
  const nacht = S.page.locator('.sheet', { hasText: 'Schlafraum nach der Schlafkunde' });
  await nacht.waitFor({ timeout: 15000 });
  await nacht.getByRole('button', { name: /Nachtruhe|würfeln/i }).last().click();
  await warteBis(async () => { const l = (await heldLokal()).energie?.lep; return l === null || l >= vorher + 3; }, 'LeP mindestens +3 (1W6 + 2)');
});

test('Regeln: Meister schaltet den Zuschlag bei schwierigen Fallen ab, Spieler übernimmt', async () => {
  await M.page.keyboard.press('Escape');
  await M.page.waitForTimeout(500);
  if (!(await M.page.locator('.sb-held').isVisible())) await M.page.getByRole('button', { name: 'Mehr', exact: true }).last().click();
  await M.page.locator('.sb-held').click();
  await M.page.getByRole('button', { name: /^Regeln (festlegen|ändern) …$/ }).click();
  const sheet = M.page.locator('.sheet', { hasText: 'Regeln der Party festlegen' });
  await sheet.locator('label.item', { hasText: 'Schwierige Fallen' }).click();
  await sheet.getByRole('button', { name: 'Speichern' }).click();
  await warteBis(async () => (await party('regeln'))?.opt?.FallenZuschlag === false, 'Regel auf dem Server');
  assert.notEqual((await heldLokal()).opt.FallenZuschlag, false);
  await S.page.reload();
  await S.page.getByRole('button', { name: 'Bild schließen' }).click({ timeout: 4000 }).catch(() => {});
  await S.page.locator('.sheet', { hasText: 'Neue Regeln vom Meister' }).getByRole('button', { name: 'Verstanden' }).click({ timeout: 15000 });
  await warteBis(async () => (await heldLokal()).opt.FallenZuschlag === false, 'Regel beim Spieler');
});

test('Statistik: zweites Gerät desselben Helden bleibt erhalten, „Heute“ zeigt das Diagramm', async () => {
  const d = new Date(), heute = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const zwei = { d: heute, g20: '0,0,7', g6: '0', h20: '0,0,7', h6: '0' }, pfad = `mitglieder/${S.heldId}`;
  await admin('PUT', `parties/${code}/${pfad}/stats/gzweites1`, zwei);
  await new Promise((r) => setTimeout(r, 800));
  await S.page.getByText('Kampf', { exact: true }).locator('visible=true').last().click();
  // seit 1.142 startet der Meister den Kampf
  await admin('PUT', `parties/${code}/kampf`, { aktiv: true, kr: 1, dran: 'ini', lage: { t: 5, v: 5 } });
  await S.page.getByText(/Initiative würfeln|INI neu würfeln/).first().click();
  await warteBis(async () => Object.keys((await party(`${pfad}/stats`)) ?? {}).length === 2, 'beide Geräte in stats');
  assert.equal((await party(`${pfad}/stats/gzweites1`)).h20, '0,0,7');
  // veralteter Stand auf dem Server: das eigene Gerät zählt trotzdem
  await admin('PUT', `parties/${code}/${pfad}/stat`, { ...zwei, d: '2020-01-01' });
  await S.page.getByText('Spieltisch', { exact: true }).locator('visible=true').first().click();
  await S.page.locator('.tisch-reiter button', { hasText: 'Würfe' }).click();
  await S.page.locator('summary', { hasText: 'Statistik' }).click();
  await S.page.locator('.glueck-diagramm').first().waitFor({ timeout: 10000 });
  await S.foto('9-statistik');
});

test('Keine Fehler auf beiden Geräten', () => {
  assert.deepEqual([...M.fehler, ...S.fehler], []);
});
