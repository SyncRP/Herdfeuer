// Konto & Online-Speicher gegen den Emulator: Konto anlegen, Helden automatisch sichern,
// auf einem zweiten Gerät anmelden, Änderungen live abgleichen, Sicherungspunkt erstellen und laden.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { admin, leeren, kontoUid } from './hilfe.mjs';
import { appStarten, warteBis } from './browser.mjs';

let app, A, B, uid, heldId;
const EMAIL = 'spielerin@test.de', PW = 'geheim123';
const cloud = (p = '') => admin('GET', `users/${uid}${p ? '/' + p : ''}`);
const helden = (g) => g.page.evaluate(() => JSON.parse(localStorage.getItem('dsa41.helden.v1') || '[]'));

before(async () => {
  await leeren();
  app = await appStarten();
  A = await app.geraet('handy');
  B = await app.geraet('tablet', true);
});
after(async () => {
  for (const g of [A, B]) if (g?.fehler.length) console.log(g.fehler);
  await app?.beenden();
});

async function anmeldeFenster(g) {
  await g.page.getByText('Mehr', { exact: true }).last().click();
  await g.page.locator('.sb-einst').click();
  await g.page.getByText('Konto', { exact: true }).first().click();
}
const anmeldeKnopf = (p) => p.locator('button.btn.block', { hasText: /^Anmelden$/ });

test('Konto anlegen: vorhandener Held wird automatisch online gesichert', async () => {
  const p = A.page;
  await p.goto(app.url);
  await p.getByText('Als Spieler').click();
  await p.getByText('Neu erschaffen (Assistent)').click();
  await p.waitForTimeout(400);
  await p.evaluate(() => {
    const l = JSON.parse(localStorage.getItem('dsa41.helden.v1'));
    Object.assign(l[0], { name: 'Wolkenheld', rasse: 'Thorwaler', kultur: 'Thorwal', profession: 'Standard-Krieger' });
    l[0].ers = { ...(l[0].ers ?? {}), fertig: true };
    localStorage.setItem('dsa41.helden.v1', JSON.stringify(l));
  });
  await p.reload();
  heldId = (await helden(A))[0].id;
  await anmeldeFenster(A);
  await p.getByText('Neues Konto', { exact: true }).click();
  await p.getByPlaceholder('z. B. Tom').fill('Tilda');
  await p.locator('input[type=email]').fill(EMAIL);
  await p.locator('input[type=password]').fill(PW);
  await p.getByRole('button', { name: 'Konto anlegen' }).click();
  uid = await warteBis(() => kontoUid(EMAIL), 'Konto im Auth-Emulator');
  const h = await warteBis(() => cloud(`helden/${heldId}`), 'Held im Online-Speicher');
  assert.match(JSON.stringify(h), /Wolkenheld/);
  await A.foto('1-konto');
});

test('Zweites Gerät: Anmelden holt den Helden', async () => {
  const p = B.page;
  await p.goto(app.url);
  await p.getByText('Mit E-Mail anmelden').first().click();
  await p.locator('input[type=email]').fill(EMAIL);
  await p.locator('input[type=password]').fill(PW);
  await anmeldeKnopf(p).click();
  await warteBis(async () => (await helden(B)).some((h) => h.id === heldId && h.name === 'Wolkenheld'), 'Held auf Gerät 2');
  await B.foto('2-geholt');
});

test('Änderung auf Gerät 2 kommt live auf Gerät 1 an', async () => {
  await B.page.reload();
  await B.page.getByText('Als Spieler').click().catch(() => {});
  await B.page.evaluate(async (id) => {
    for (let i = 0; i < 40 && !globalThis.__herdfeuer; i++) await new Promise((r) => setTimeout(r, 100));
    const l = JSON.parse(localStorage.getItem('dsa41.helden.v1'));
    if (l[0]?.id !== id) throw new Error('Held nicht aktiv');
    __herdfeuer.heldAendern((h) => { h.name = 'Wolkenheld der Zweite'; }, { art: 'Test', text: 'Umbenannt' });
  }, heldId);
  await warteBis(async () => /der Zweite/.test(JSON.stringify(await cloud(`helden/${heldId}`))), 'Änderung im Online-Speicher');
  await warteBis(async () => (await helden(A)).find((h) => h.id === heldId)?.name === 'Wolkenheld der Zweite', 'Änderung auf Gerät 1', 20000);
});

test('Sicherungspunkt erstellen und wiederherstellen', async () => {
  const p = A.page;
  await anmeldeFenster(A);
  await p.getByRole('button', { name: 'Sicherungspunkt erstellen' }).click();
  const liste = await warteBis(() => cloud('sicherungsliste'), 'Sicherungspunkt auf dem Server');
  const [t, eintrag] = Object.entries(liste)[0];
  assert.equal(eintrag.anzahl, 1);
  assert.match(eintrag.namen, /Wolkenheld der Zweite/);
  assert.ok(await cloud(`sicherungen/${t}`), 'Daten der Sicherung');

  // Held verändern, dann Sicherung laden: alter Name kommt zurück
  await p.evaluate(() => __herdfeuer.heldAendern((h) => { h.name = 'Verpfuscht'; }, { art: 'Test', text: 'kaputt' }));
  await warteBis(async () => /Verpfuscht/.test(JSON.stringify(await cloud(`helden/${heldId}`))), 'kaputter Stand online');
  p.once('dialog', (d) => d.accept());
  await anmeldeFenster(A);
  await p.getByRole('button', { name: 'Laden', exact: true }).first().click();
  await warteBis(async () => (await helden(A)).some((h) => h.name === 'Wolkenheld der Zweite'), 'Sicherung lokal geladen');
  await warteBis(async () => /der Zweite/.test(JSON.stringify(await cloud('helden'))), 'geladener Stand wieder online');
  await A.foto('3-sicherung');
});

test('1.159: Partys gehen über das Konto auf das zweite Gerät und beim Verlassen wieder weg', async () => {
  const partys = (g) => g.page.evaluate(() => JSON.parse(localStorage.getItem('dsa41.partys') || '[]').map((p) => p.code));
  const da = async () => Object.values((await cloud('partys')) ?? {}).filter((p) => !p.weg).length;
  await A.page.evaluate((id) => { const H = __herdfeuer; H.partyListeSpeichern([{ code: 'KTEST1', rolle: 'spieler', heldId: id, name: '', titel: 'Kontorunde' }, { code: 'KTEST2', rolle: 'meister', name: 'M' }]); }, heldId);
  await warteBis(async () => (await da()) === 2, 'Partys im Konto');
  await warteBis(async () => (await partys(B)).length === 2, 'Partys auf Gerät 2', 15000);
  await B.page.evaluate(() => __herdfeuer.partyListeSpeichern(__herdfeuer.partyListe.value.filter((p) => p.code !== 'KTEST2')));
  await warteBis(async () => (await da()) === 1, 'Party aus dem Konto entfernt');
  await warteBis(async () => (await partys(A)).join() === 'KTEST1', 'auf Gerät 1 entfernt', 15000);
  await A.page.evaluate(() => __herdfeuer.partyListeSpeichern([])); await warteBis(async () => (await da()) === 0, 'alles entfernt');
});

test('1.164: Gespeicherte Karten gehen über das Konto auf das zweite Gerät, Löschen gilt überall', async () => {
  const lager = (g) => g.page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('herdfeuer-karten', 1); r.onupgradeneeded = () => r.result.createObjectStore('karten', { keyPath: 'id' }); r.onsuccess = () => { const q = r.result.transaction('karten').objectStore('karten').getAll(); q.onsuccess = () => { r.result.close(); ok(q.result.map((x) => x.id)); }; }; }));
  const ab = (g) => g.page.evaluate(() => __herdfeuer.kartenOnline());
  await lager(A);
  await A.page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('herdfeuer-karten', 1); r.onsuccess = () => { const t = r.result.transaction('karten', 'readwrite'); t.objectStore('karten').put({ id: 'k1', titel: 'Lichtung', t: Date.now(), karte: { titel: 'Lichtung', spalten: 10, zeilen: 8, felder: { '1,1': 'wald' } } }); t.oncomplete = () => { r.result.close(); ok(); }; }; }));
  assert.equal(await ab(A), true, 'Abgleich lief');
  assert.equal((await cloud('kartenliste/k1')).titel, 'Lichtung');
  assert.equal(await ab(B), true);
  assert.deepEqual(await lager(B), ['k1']);
  await B.page.evaluate(() => __herdfeuer.karteVergessen('k1'));
  assert.ok((await cloud('kartenliste/k1')).weg > 0, 'Löschvermerk');
  await ab(A);
  assert.deepEqual(await lager(A), []);
});

test('1.160: Löschen ohne Anmeldung bleibt lokal, Löschen im Konto gilt überall, ein zweites Konto fasst fremde Helden nicht an', async () => {
  const p = A.page, namen = async (g) => (await helden(g)).map((h) => h.name).join(), online = async (u = uid) => Object.keys((await admin('GET', `users/${u}/helden`)) ?? {}).length;
  const ab = async () => { await p.waitForTimeout(1500); p.once('dialog', (d) => d.accept()); await anmeldeFenster(A); await p.getByRole('button', { name: 'Abmelden', exact: true }).click(); await p.locator('input[type=email]').first().waitFor(); };
  const an = async (mail) => { await p.locator('input[type=email]').first().fill(mail); await p.locator('input[type=password]').first().fill(PW); await anmeldeKnopf(p).click(); };
  await p.reload();
  await p.evaluate((id) => { const H = __herdfeuer, l = JSON.parse(localStorage.getItem('dsa41.helden.v1')), z = structuredClone(l.find((h) => h.id === id)); z.id = 'zweiter'; z.name = 'Zweiter'; z.geaendert = Date.now(); localStorage.setItem('dsa41.helden.v1', JSON.stringify([...l, z])); }, heldId);
  await p.reload();
  await warteBis(async () => (await online()) === 2, 'zweiter Held online');
  await ab();
  // abgemeldet löschen: kommt mit der Anmeldung zurück
  await p.evaluate(() => __herdfeuer.heldEntfernen('zweiter'));
  assert.doesNotMatch(await namen(A), /Zweiter/);
  await an(EMAIL);
  await warteBis(async () => /Zweiter/.test(await namen(A)), 'Held ist wieder da', 15000);
  assert.equal(await online(), 2);
  // angemeldet löschen: gilt auch online und auf Gerät 2
  await p.evaluate(() => __herdfeuer.heldEntfernen('zweiter'));
  await warteBis(async () => (await online()) === 1, 'online gelöscht');
  await warteBis(async () => !/Zweiter/.test(await namen(B)), 'auf Gerät 2 gelöscht', 15000);
  // gelöschter Held aus einer Datei zurückgeholt: bleibt da und geht wieder online
  await p.evaluate((id) => { const H = __herdfeuer, z = structuredClone(JSON.parse(localStorage.getItem('dsa41.helden.v1')).find((h) => h.id === id)); z.id = 'zweiter'; z.name = 'Zweiter'; z.geaendert = 1000; H.heldenLaden([z], 'ersetzen'); }, heldId);
  await warteBis(async () => (await online()) === 2, 'geladener Held wieder online', 15000);
  await warteBis(async () => /Zweiter/.test(await namen(B)), 'auch auf Gerät 2', 15000);
  await p.waitForTimeout(1000); assert.match(await namen(A), /Zweiter/);
  // während eines laufenden Abgleichs löschen: der Vermerk geht nicht verloren
  await p.evaluate((id) => { const H = __herdfeuer; H.heldAendern((h) => { h.notizTest = 1; }, { art: 'Test', text: 'x' }); H.kontoAbgleich(); H.heldEntfernen('zweiter'); }, heldId);
  await warteBis(async () => (await online()) === 1, 'im laufenden Abgleich gelöscht', 15000);
  await p.waitForTimeout(1500); assert.doesNotMatch(await namen(A), /Zweiter/); assert.equal(await online(), 1);
  // zweites Konto auf demselben Gerät: Helden beiseitelegen
  await ab();
  await p.getByText('Neues Konto', { exact: true }).click();
  await p.getByPlaceholder('z. B. Tom').fill('Bert');
  await p.locator('input[type=email]').fill('bert@test.de');
  await p.locator('input[type=password]').fill(PW);
  p.once('dialog', (d) => d.dismiss());
  await p.getByRole('button', { name: 'Konto anlegen' }).click();
  await warteBis(async () => (await helden(A)).length === 0, 'fremde Helden beiseite', 15000);
  const bert = await kontoUid('bert@test.de');
  assert.equal(await online(bert), 0); assert.equal(await online(), 1);
  await p.waitForTimeout(800);
  await p.reload();
  await p.waitForTimeout(3000); assert.equal(await online(bert), 0); assert.equal((await helden(A)).length, 0); await A.foto('4-bert');
  // ohne Helden steht die Startseite da, auch dort geht das Abmelden
  await p.getByRole('button', { name: 'Abmelden', exact: true }).click();
  await p.getByText('Mit E-Mail anmelden').first().click();
  await an(EMAIL);
  await warteBis(async () => (await helden(A)).some((h) => h.id === heldId), 'eigener Held wieder da', 15000);
  assert.equal(await online(), 1);
});

test('Ohne Anmeldung kein Zugriff auf den Online-Speicher', async () => {
  const fremd = await fetch(`http://127.0.0.1:9000/users/${uid}.json?ns=demo-herdfeuer-default-rtdb`);
  assert.equal(fremd.status, 401, 'ohne Anmeldung kein Zugriff');
});

test('Keine Fehler auf beiden Geräten', () => {
  assert.deepEqual([...A.fehler, ...B.fehler], []);
});
