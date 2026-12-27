// Kampf live mit zwei Geräten: Initiative, Zugfolge, Kampfrunden und Gegner aus dem Bestiarium.
// DSA 4.1: Reihenfolge nach INI absteigend; Wunden senken beim Gegner AT/PA/INI um je 2 (Hausentscheid 1.82/1.83).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { admin, leeren } from './hilfe.mjs';
import { appStarten, warteBis } from './browser.mjs';
import { meisterGruendet, spielerTrittBei, reiter } from './ablauf.mjs';

let app, M, S, code, heldId, gegnerId;
const kampf = () => admin('GET', `parties/${code}/kampf`);

before(async () => {
  await leeren();
  app = await appStarten();
  M = await app.geraet('kampf-meister');
  S = await app.geraet('kampf-spieler', true);
  code = await meisterGruendet(app, M);
  heldId = await spielerTrittBei(app, S, code);
});
after(async () => {
  for (const g of [M, S]) if (g?.fehler.length) console.log(g.fehler);
  await app?.beenden();
});

test('Meister legt einen Wolf aus dem Bestiarium an', async () => {
  const p = M.page;
  await reiter(M, 'Kampf');
  await p.getByRole('button', { name: 'Gegner hinzufügen' }).click();
  await p.getByRole('button', { name: /^Aus dem Bestiarium wählen/ }).click();
  await p.getByPlaceholder('Suchen, z. B. Wolf, Shruuf, Dschinn …').fill('Wolf');
  await p.locator('.wesen-kopf', { has: p.locator('b', { hasText: /^Wolf$/ }) }).first().click();
  await p.locator('.wesen-eintrag.auf').getByRole('button', { name: 'Übernehmen' }).click();
  await p.evaluate(() => (Math.random = () => 0)); // Gegner-INI: Basis + 1
  await M.foto('2a-gegner-form');
  await p.getByRole('button', { name: 'Anlegen', exact: true }).click();
  const g = await warteBis(async () => Object.entries((await kampf())?.gegner ?? {})[0], 'Gegner beim Server');
  [gegnerId] = g;
  const wolf = g[1];
  assert.equal(wolf.name, 'Wolf');
  assert.ok(wolf.lepMax > 0 && wolf.ws > 0, `Wolf hat LeP und Wundschwelle (${JSON.stringify(wolf)})`);
  assert.equal(wolf.lep, wolf.lepMax);
  assert.equal(typeof wolf.ini, 'number');
  M.wolf = wolf;
  await M.foto('2-wolf');
});

test('Nur der Meister startet den Kampf und legt die Bedingungen fest', async () => {
  const p = S.page, mp = M.page;
  await p.getByText('Kampf', { exact: true }).last().click();
  await p.getByText('Den Kampf startet der Meister am Spieltisch.').first().waitFor();
  assert.equal(await p.getByRole('button', { name: /Initiative würfeln/ }).count(), 0, 'kein eigener Kampfbeginn');
  await mp.getByRole('button', { name: 'Kampf starten', exact: true }).click();
  const blatt = mp.locator('.sheet', { hasText: 'Die Helden sind' });
  await blatt.getByLabel('Sicht').selectOption('Mondlicht');
  await blatt.getByLabel('Lage von Alrik Testmann').selectOption('Überraschung');
  await M.foto('2b-start');
  await blatt.getByRole('button', { name: 'Kampf starten', exact: true }).click();
  await warteBis(async () => (await kampf())?.dran === 'ini', 'Initiative-Phase');
  const ruf = p.locator('.zug-banner', { hasText: 'Der Kampf beginnt' });
  await ruf.getByText('Du bist überrascht.').waitFor();
  const held = () => p.evaluate(() => JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0].kampf);
  await warteBis(async () => (await held()).ks.sicht === 'Mondlicht' && (await held()).kr.ueberr === 'Überraschung', 'Bedingungen beim Helden');
  // Bedingungen lassen sich ändern: doch nicht überrascht
  await mp.getByRole('button', { name: 'Bedingungen', exact: true }).click();
  await mp.locator('.sheet').getByLabel('Lage von Alrik Testmann').selectOption('');
  await mp.locator('.sheet').getByRole('button', { name: 'Bedingungen übernehmen' }).click();
  await warteBis(async () => (await held()).kr.ueberr === '', 'nicht mehr überrascht');
  await S.foto('1-ruf');
  await p.evaluate(() => (Math.random = () => 0.999)); // 1W6 = 6
  await ruf.getByRole('button', { name: 'Initiative' }).click();
  S.ini = await warteBis(async () => {
    const x = await admin('GET', `parties/${code}/mitglieder/${heldId}`);
    return typeof x?.ini === 'number' && x.ini;
  }, 'INI des Helden beim Server');
  assert.equal((await held()).kr.ini, S.ini);
  // Sobald alle gewürfelt haben, beginnt Kampfrunde 1 von selbst
  await warteBis(async () => !['ini', undefined].includes((await kampf())?.dran), 'Kampfrunde 1 beginnt');
});

test('Zugfolge nach INI, Spieler sieht dieselbe Reihenfolge', async () => {
  const k = await kampf();
  const m = await admin('GET', `parties/${code}/mitglieder`);
  const reihe = await M.page.evaluate(([m, k]) => __herdfeuer.kampfReihe(m, k).map((e) => e.name), [m, k]);
  // Erwartung von Hand: höhere INI zuerst, bei Gleichstand der Held
  const erwartet = S.ini >= M.wolf.ini ? ['Alrik Testmann', 'Wolf'] : ['Wolf', 'Alrik Testmann'];
  assert.deepEqual(reihe, erwartet);
  const liste = async (g) => (await g.page.locator('.zugfolge li').allTextContents()).map((t) => (/Wolf/.test(t) ? 'Wolf' : 'Alrik Testmann'));
  await reiter(S, 'Kampf');
  await warteBis(async () => JSON.stringify(await liste(S)) === JSON.stringify(erwartet), 'Reihenfolge beim Spieler');
  assert.deepEqual(await liste(M), erwartet);
});

test('Züge weitergeben, neue Kampfrunde', async () => {
  const mp = M.page, sp = S.page;
  let k = await warteBis(async () => (await kampf())?.aktiv && kampf(), 'Kampf aktiv');
  assert.equal(k.kr, 1);
  if (k.dran === gegnerId) {
    // Wolf zuerst: der Meister beendet den Zug des Wolfs
    await mp.getByRole('button', { name: /^Zug von Wolf beenden/ }).click();
    k = await warteBis(async () => (await kampf())?.dran === heldId && kampf(), 'Held ist dran');
  }
  assert.equal(k.dran, heldId);
  const banner = sp.locator('.zug-banner');
  await banner.getByText('KR 1').waitFor();
  await S.foto('3-dran');
  // 1.149: offene Aktionen, Nächster in der Reihe, Antippen öffnet den Kampf am Spieltisch
  await banner.getByText('2 von 2 Aktionen offen').waitFor();
  await banner.getByText(/^Danach/).waitFor();
  await sp.locator('nav.bottom').getByText('Talente', { exact: true }).click();
  await banner.getByRole('button', { name: /zum Kampf am Spieltisch/ }).click();
  await sp.getByText('Kampf – KR 1').waitFor();
  // Der Held zählt die Kampfrunde des Meisters mit und kann sie nicht selbst weiterschalten
  const nr = () => sp.evaluate(() => JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0].kampf.kr.nr);
  await warteBis(async () => (await nr()) === 1, 'KR 1 beim Helden');
  await banner.getByRole('button', { name: 'Zug beenden' }).click();
  await warteBis(async () => (await kampf())?.dran !== heldId, 'Zug weitergegeben');
  await banner.waitFor({ state: 'detached' });
  // Danach Wolf in derselben KR oder (Wolf war schon) Warten auf den Meister; die neue KR startet nur er
  k = await kampf();
  assert.equal(k.kr, 1, 'der Spieler startet keine neue Kampfrunde');
  assert.equal(k.dran, S.ini >= M.wolf.ini ? gegnerId : 'ende');
  await mp.getByRole('button', { name: /^Nächste Kampfrunde \(KR 2\)/ }).click();
  k = await warteBis(async () => (await kampf())?.kr === 2 && kampf(), 'KR 2');
  await warteBis(async () => (await nr()) === 2, 'KR 2 beim Helden');
  await sp.getByText('Kampf', { exact: true }).last().click();
  await sp.getByText('Runden und Kampfende gibt der Meister vor.').waitFor();
  assert.equal(await sp.getByRole('button', { name: 'Nächste Kampfrunde' }).count(), 0);
  // 1.148.3: „Atem holen“ steht nur noch unter „… und mehr“
  assert.equal(await sp.getByRole('button', { name: 'Atem holen', exact: true }).count(), 0);
  await S.foto('3b-kampfseite');
  await sp.getByRole('button', { name: 'Initiative, Atem holen und mehr' }).click();
  await sp.getByRole('button', { name: 'Atem holen', exact: true }).waitFor();
  await S.foto('3c-mehr');
  await sp.getByRole('button', { name: 'Weniger', exact: true }).click();
  await reiter(S, 'Kampf');
  assert.equal(k.kr, 2);
  await mp.getByText('Kampf – KR 2').waitFor();
  await sp.getByText('Kampf – KR 2').waitFor();
  // Spieler darf nicht weitergeben, wenn er nicht dran ist (Server lehnt ab, App meldet es)
  if (k.dran !== heldId) assert.equal(await sp.locator('.zug-banner').count(), 0);
});

test('Der Wolf greift an: Abwehr beim Spieler, Schaden vom Meister', async () => {
  const mp = M.page, sp = S.page;
  await mp.evaluate(() => (Math.random = () => 0.2)); // W20 = 5: Attacke gelingt, W6 = 2
  await mp.locator('.zugfolge li.gegner', { hasText: 'Wolf' }).getByRole('button', { name: 'Aktion' }).click();
  const blatt = mp.locator('.sheet', { hasText: 'Fähigkeiten' });
  await M.foto('5a-angriff');
  await blatt.getByRole('button', { name: /gegen Alrik Testmann würfeln$/ }).click();
  const post = sp.locator('.angriff-post');
  await post.getByText(/Wolf greift dich an/).waitFor();
  await S.foto('5b-angriff');
  await post.getByRole('button', { name: 'Ausweichen' }).click();
  await sp.evaluate(() => (Math.random = () => 0.9)); // W20 = 19: misslingt
  await sp.locator('.sheet').getByRole('button', { name: 'Würfeln', exact: true }).click();
  const akt = () => admin('GET', `parties/${code}/aktionen/${heldId}`).then((x) => Object.values(x ?? {})[0]);
  await warteBis(async () => (await akt())?.abwehr?.ok === false, 'Abwehr misslungen beim Server');
  await blatt.getByText(/Nicht abgewehrt/).waitFor();
  await M.foto('5c-abwehr');
  await blatt.getByRole('button', { name: 'Schaden würfeln' }).click();
  const sch = await warteBis(async () => (await akt())?.art === 'schaden' && akt(), 'Schaden beim Spieler');
  assert.ok(sch.tp > 0 && sch.rs === true, JSON.stringify(sch));
  assert.match(sch.text, /^Wolf: /);
  await mp.keyboard.press('Escape');
  await sp.locator('.sheet').getByRole('button', { name: 'Fertig', exact: true }).click();
  await sp.locator('.meister-post').getByRole('button', { name: 'Übernehmen' }).click();
  await warteBis(async () => !(await akt()), 'Angriff erledigt');
});

test('Abgewehrt und alte Angriffe: die Meldung bleibt nicht stehen', async () => {
  const sp = S.page, pfad = `parties/${code}/aktionen/${heldId}`, post = sp.locator('.angriff-post');
  const k = await kampf(), basis = { art: 'angriff', von: 'Wolf', n: 'Biss', tp: '1W6' };
  // Rest aus einem früheren Kampf: wird nicht gezeigt; der neue Angriff schon
  await admin('PUT', `${pfad}/alt1`, { ...basis, n: 'Altbiss', t: k.lage.t - 60000 });
  await admin('PUT', `${pfad}/neu1`, { ...basis, t: Date.now() });
  await post.getByText('Wolf greift dich an: Biss').waitFor();
  assert.equal(await post.count(), 1, 'alter Angriff wird nicht gezeigt');
  // abgewehrt, der Meister tippt nichts an: verschwindet von selbst
  await admin('PUT', `${pfad}/neu1/abwehr`, { art: 'PA', ok: true, text: 'Parade', t: Date.now() });
  await post.getByText('Abgewehrt.', { exact: true }).waitFor();
  await S.foto('5d-abgewehrt');
  await post.waitFor({ state: 'detached', timeout: 8000 });
  // nach dem Neuladen ebenfalls nicht wieder da
  await sp.reload();
  await sp.waitForTimeout(6000);
  assert.equal(await post.count(), 0, 'nach dem Neuladen weg');
  // nicht abgewehrt: ausblenden, der Eintrag bleibt für den Schaden des Meisters
  await admin('PUT', `${pfad}/neu2`, { ...basis, t: Date.now(), abwehr: { art: 'PA', ok: false, text: 'Parade', t: Date.now() } });
  await post.getByRole('button', { name: 'Ausblenden' }).click();
  await post.waitFor({ state: 'detached' });
  assert.ok(await admin('GET', `${pfad}/neu2`));
  await admin('DELETE', `${pfad}/neu2`);
  // Zugwechsel: der Meister räumt Abgewehrtes und Altes beim Server weg
  await admin('PUT', `parties/${code}/kampf/dran`, k.dran === heldId ? gegnerId : heldId);
  await warteBis(async () => !(await admin('GET', pfad)), 'Angriffe weggeräumt');
  await admin('PUT', `parties/${code}/kampf/dran`, k.dran);
});

test('Mehrere Gegner: erst das Ziel; Schaden bleibt nach dem Schließen offen', async () => {
  const mp = M.page, sp = S.page, akt = () => admin('GET', `parties/${code}/aktionen/${heldId}`);
  const k = await kampf(), wolf = k.gegner[gegnerId], stapel = sp.locator('.kampf-abfragen');
  await admin('PUT', `parties/${code}/kampf/gegner/zwei`, { ...wolf, name: 'Zweitwolf', ini: 1 });
  await sp.locator('nav.bottom').getByText('Kampf', { exact: true }).click();
  await sp.locator('.chip', { hasText: 'Zweitwolf' }).first().waitFor();
  await sp.evaluate(() => (Math.random = () => 0.05));
  await sp.locator('button.akt', { hasText: /^(Attacke|AT)/ }).first().click();
  const blatt = sp.locator('.sheet').last();
  if (await blatt.locator('.chip.on', { hasText: 'Wolf' }).count() === 0) assert.ok(await blatt.getByRole('button', { name: 'Zuerst das Ziel wählen' }).isDisabled(), 'ohne Ziel kein Wurf');
  await blatt.locator('.chip', { hasText: 'Zweitwolf' }).click();
  await blatt.getByRole('button', { name: 'Würfeln', exact: true }).click();
  await warteBis(akt, 'Angriff beim Meister');
  // Fenster schließen, während der Meister noch überlegt
  await sp.locator('.scrim').click({ position: { x: 10, y: 10 } });
  await stapel.getByText('Warte auf die Abwehr von Zweitwolf').waitFor();
  assert.ok(await akt(), 'Schließen zieht den Angriff nicht zurück');
  await mp.locator('.offener-angriff.held').getByRole('button', { name: 'Keine Abwehr' }).click();
  await stapel.getByText('Du triffst Zweitwolf').waitFor();
  await S.foto('5e-treffer');
  await sp.reload();
  await stapel.getByRole('button', { name: 'Schaden würfeln' }).click();
  await sp.locator('.sheet').getByRole('button', { name: 'Schaden auswürfeln' }).click();
  await warteBis(async () => Object.values((await akt()) ?? {})[0]?.schaden?.tp > 0, 'Schaden beim Meister');
  await sp.locator('.sheet').getByRole('button', { name: 'Fertig', exact: true }).click();
  await stapel.getByText('Du triffst').waitFor({ state: 'detached' });
  await admin('DELETE', `parties/${code}/aktionen/${heldId}`);
  // „ohne Ziel“ gilt nur für einen Wurf
  await sp.locator('button.akt', { hasText: /^(Attacke|AT)/ }).first().click();
  await sp.locator('.sheet').last().locator('.chip', { hasText: 'ohne Ziel' }).click();
  await sp.locator('.sheet').last().getByRole('button', { name: 'Würfeln', exact: true }).click();
  await sp.locator('.sheet').getByRole('button', { name: 'Fertig', exact: true }).click();
  await sp.locator('.sheet').waitFor({ state: 'detached' });
  assert.equal(await akt(), null, 'ohne Ziel geht nichts an den Meister');
  await sp.getByText('Wen greifst du an?').first().waitFor();
  // Abwehrfrage bleibt beim Scrollen frei sichtbar
  await admin('PUT', `parties/${code}/aktionen/${heldId}/s1`, { art: 'angriff', von: 'Wolf', n: 'Biss', tp: '1W6', t: Date.now() });
  await stapel.getByText('Wolf greift dich an').waitFor();
  await sp.evaluate(() => scrollTo(0, 400));
  await sp.waitForTimeout(300);
  assert.ok(await sp.evaluate(() => { const b = [...document.querySelectorAll('.kampf-abfragen b')][0].getBoundingClientRect(); return document.elementFromPoint(b.left + 5, b.top + 5)?.closest('.angriff-post') != null; }), 'Frage nicht verdeckt');
  await admin('DELETE', `parties/${code}/aktionen/${heldId}`);
  await admin('DELETE', `parties/${code}/kampf/gegner/zwei`);
  await sp.locator('.chip', { hasText: 'Zweitwolf' }).first().waitFor({ state: 'detached' });
  await reiter(S, 'Kampf');
});

test('Treffer am Wolf: SP, Wunde und INI-Abzug wie nach Regel', async () => {
  const mp = M.page;
  const w = M.wolf;
  // genau eine Wunde nach der Wundregel des Wesens (1.89: Tiere über KO, ZBA S. 10)
  const grenze = w.wr === 'tier' ? w.ko : w.wr === 'drittel' ? Math.floor(w.lepMax / 3) : w.ws;
  const tp = (w.rs || 0) + grenze + 1;
  const zeile = mp.locator('.zugfolge li.gegner', { hasText: 'Wolf' });
  // 1.164: wer schon dran war, steht einzeilig da
  const auf = zeile.getByRole('button', { name: 'Wolf: Aktionen zeigen' });
  if (await auf.count()) await auf.click();
  await zeile.getByRole('button', { name: 'Treffer', exact: true }).click();
  const sheet = mp.locator('.sheet', { hasText: 'Treffer: Wolf' });
  for (let i = 0; i < tp; i++) await sheet.getByRole('button', { name: 'mehr', exact: true }).first().click();
  await M.foto('4a-treffer-dialog');
  await sheet.getByRole('button', { name: 'Eintragen', exact: true }).click();
  const erwartet = await mp.evaluate(([g, tp]) => __herdfeuer.gegnerTreffer(g, tp, true), [w, tp]);
  assert.equal(erwartet._sp, grenze + 1, 'RS wird abgezogen');
  assert.equal(erwartet._w, 1, 'SP über der Grenze = 1 Wunde');
  const g = await warteBis(async () => {
    const x = (await kampf())?.gegner?.[gegnerId];
    return x?.wunden === 1 && x;
  }, 'Wunde beim Server');
  assert.equal(g.lep, w.lepMax - (grenze + 1));
  assert.equal(w.wr, 'tier', 'Wolf ist ein Tier (ZBA)');
  // Spieler sieht die um 2 gesenkte INI des Wolfs
  await S.page.locator('.zugfolge li', { hasText: 'Wolf' }).getByText(`INI ${w.ini - 2}`).waitFor();
  await mp.locator('.zugfolge li.gegner', { hasText: 'Wolf' }).getByText(/AT/).first().waitFor();
  await M.foto('4-treffer');
  await S.foto('4-treffer');
});

test('Alrik greift den Wolf an: Ziel, Parade beim Meister, Schaden landet beim Wolf', async () => {
  const mp = M.page, sp = S.page;
  await sp.locator('nav.bottom').getByText('Kampf', { exact: true }).click();
  await sp.evaluate(() => (Math.random = () => 0.05)); // W20 = 2, W6 = 1
  await sp.locator('.chip.on', { hasText: 'Wolf' }).first().waitFor();
  await S.foto('6a-aktion');
  await sp.locator('button.akt', { hasText: /^(Attacke|AT)/ }).first().click();
  const blatt = sp.locator('.sheet', { hasText: 'Ziel' });
  await blatt.getByRole('button', { name: /^Würfeln/ }).click();
  await sp.getByText('Warte auf die Abwehr von Wolf').waitFor();
  await S.foto('6b-attacke');
  await mp.evaluate(() => (Math.random = () => 0.9)); // W20 = 19
  const karte = mp.locator('.offener-angriff.held');
  await M.foto('6c-abwehr');
  await karte.getByRole('button', { name: /^Parade \(/ }).click();
  await sp.getByText('wehrt nicht ab – würfle den Schaden').waitFor();
  await sp.locator('.sheet').getByRole('button', { name: /TP würfeln|Schaden/ }).first().click();
  await S.foto('6d-schaden');
  const vor = (await kampf()).gegner[gegnerId];
  await karte.getByText('LeP übrig').waitFor().catch(() => {});
  const a = await warteBis(async () => Object.values((await admin('GET', `parties/${code}/aktionen/${heldId}`)) ?? {}).find((x) => x.schaden), 'Schaden beim Meister');
  await M.foto('6e-eintragen');
  if (a.schaden.tp <= (vor.rs || 0)) for (let i = 0; i < 6; i++) await karte.getByRole('button', { name: 'mehr', exact: true }).last().click();
  await karte.getByRole('button', { name: 'Bei Wolf eintragen' }).click();
  await warteBis(async () => (await kampf()).gegner[gegnerId].lep < vor.lep, 'LeP des Wolfs gesunken');
  await warteBis(async () => !(await admin('GET', `parties/${code}/aktionen/${heldId}`)), 'Angriff erledigt');
  // 1.164: „Rückgängig“ nimmt den eingetragenen Treffer zurück
  await mp.locator('.meldung').getByRole('button', { name: 'Rückgängig' }).click();
  await warteBis(async () => (await kampf()).gegner[gegnerId].lep === vor.lep, 'Treffer zurückgenommen');
  await sp.locator('.sheet').getByRole('button', { name: 'Fertig', exact: true }).click();
});

test('Zauber mit Ziel: AsP mit „Fertig“, Schaden und Wirkung beim Wolf', async () => {
  const mp = M.page, sp = S.page;
  await sp.evaluate(() => {
    const l = JSON.parse(localStorage.getItem('dsa41.helden.v1')), h = l[0];
    h.zauber = { 'Ignifaxius Flammenstrahl': { zfw: 10, rep: 'Mag' }, 'Corpofrigo Kälteschock': { zfw: 8, rep: 'Mag' } };
    h.magiebegabt = true;
    h.vn = { ...(h.vn ?? {}), Vollzauberer: {} };
    h.zukauf = { ...(h.zukauf ?? {}), asp: 40 };
    h.mods = { ...(h.mods ?? {}), asp: 40 };
    for (const e of Object.values(h.eig)) e.start = 14;
    localStorage.setItem('dsa41.helden.v1', JSON.stringify(l));
  });
  await sp.reload();
  const asp = () => sp.evaluate(() => JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0].energie.asp);
  const zaubere = async (name, foto) => {
    await sp.evaluate(() => { Math.random = () => 0.3; __herdfeuer.heldAendern((h) => { Object.assign(h.kampf.kr, { liste: [], akt: 0, lang: null }); }); }); // W20 = 7, W6 = 2
    await sp.locator('.aktion-art').getByRole('button', { name: 'Zauber' }).click();
    if (foto) await S.foto('7a-zauberwahl');
    await sp.locator('button.akt', { hasText: name }).click();
    const blatt = sp.locator('.sheet').last();
    await blatt.locator('.chip.on', { hasText: 'Wolf' }).waitFor();
    if (foto) await S.foto('7b-fenster');
    await blatt.getByRole('button', { name: /^Würfeln|Probe würfeln/ }).click();
    const fertig = blatt.getByRole('button', { name: /^Fertig \(−\d+ AsP\)$/ });
    await fertig.waitFor();
    assert.equal(await blatt.getByRole('button', { name: 'Abziehen' }).count(), 0, 'kein zweiter Knopf');
    await blatt.locator('.s-asp').waitFor();
    if (foto) { await sp.waitForTimeout(500); await S.foto('7c-ergebnis'); }
    const k = Number(/\d+/.exec(await fertig.textContent())[0]), vor = await asp();
    await fertig.click();
    await warteBis(async () => { const n = await asp(); return n != null && (vor == null || n === vor - k); }, 'AsP abgezogen');
    // 1.159: dauert der Zauber länger als die Kampfrunde, wirkt er erst am Ende
    const kr = () => sp.evaluate(() => { const k = JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0].kampf.kr; return { lang: k.lang, wirkt: k.wirkt }; });
    if ((await kr()).lang?.wirk) {
      lange++;
      assert.equal(Object.values((await admin('GET', `parties/${code}/aktionen/${heldId}`)) ?? {}).some((x) => x.zauber), false, 'noch nicht beim Meister');
      for (let i = 0; i < 4 && !(await kr()).wirkt?.length; i++) { await admin('PUT', `parties/${code}/kampf/kr`, ((await kampf()).kr || 1) + 1); await sp.waitForTimeout(1200); }
      if (foto) await S.foto('7c2-fertig');
      await sp.getByRole('button', { name: /^Auf Wolf wirken/ }).click();
    }
    return warteBis(async () => Object.values((await admin('GET', `parties/${code}/aktionen/${heldId}`)) ?? {}).find((x) => x.zauber), 'Zauber beim Meister');
  };
  let lange = 0;
  const karte = mp.locator('.offener-angriff.held');
  const a = await zaubere('Corpofrigo', false);
  assert.equal(a.eff.at, -4);
  await karte.getByRole('button', { name: 'Bei Wolf eintragen' }).click();
  const g = await warteBis(async () => { const x = (await kampf()).gegner[gegnerId]; return x.effekte && x; }, 'Wirkung beim Wolf');
  assert.equal(Object.values(g.effekte)[0].rest, a.eff.rest);
  await mp.locator('.gegner-wirkung', { hasText: 'AT −4' }).waitFor();
  const b = await zaubere('Ignifaxius', true);
  assert.ok(b.schaden.tp > 0, JSON.stringify(b));
  await M.foto('7d-zauber');
  assert.ok(lange > 0, 'mindestens ein langer Zauber');
  // bleibt absichtlich offen: der Kampf endet gleich
});

test('1.159: Der Gegner zaubert: Schaden und Wirkung gehen fertig ausgefüllt an den Helden', async () => {
  const mp = M.page, sp = S.page;
  await admin('DELETE', `parties/${code}/aktionen/${heldId}`);
  await sp.keyboard.press('Escape');
  await mp.evaluate(() => (Math.random = () => 0.3));
  await mp.locator('.zugfolge li.gegner', { hasText: 'Wolf' }).first().getByRole('button', { name: 'Aktion' }).click();
  const blatt = mp.locator('.sheet', { hasText: 'Fähigkeiten' });
  await blatt.getByRole('button', { name: 'Zauber', exact: true }).click();
  await blatt.locator('input[list=gegner-zauber]').fill('Ignifaxius Flammenstrahl');
  await blatt.locator('input[list=gegner-zauber]').blur();
  for (const l of ['MU', 'KL', 'KO', 'IN', 'CH', 'FF', 'GE', 'KK']) { const f = blatt.locator('.row', { hasText: new RegExp(`^${l} \\(nicht`) }).locator('input'); if (await f.count()) { await f.fill('14'); await f.blur(); } }
  await blatt.locator('.chip', { hasText: 'Alrik' }).first().click();
  await blatt.getByRole('button', { name: 'Zauberprobe würfeln' }).click();
  await M.foto('7e-gegnerzauber');
  // Zauberdauer über zwei Kampfrunden: erst am Ende wirkt er
  await blatt.getByText(/wirkt am Ende von KR/).first().waitFor();
  const g0 = await warteBis(async () => { const x = (await kampf()).gegner[gegnerId]; return x.zaubert && x; }, 'laufender Zauber');
  await admin('PUT', `parties/${code}/kampf/kr`, g0.zaubert.kr);
  await blatt.getByRole('button', { name: 'Weiterer Zauber' }).click();
  await M.foto('7f-gegnerzauber');
  await blatt.getByRole('button', { name: 'Schaden senden' }).click();
  const a = await warteBis(async () => Object.values((await admin('GET', `parties/${code}/aktionen/${heldId}`)) ?? {}).find((x) => x.art === 'schaden'), 'Schaden beim Helden');
  assert.ok(a.tp > 0 && a.rs === true && /Ignifaxius/.test(a.text), JSON.stringify(a));
  await sp.getByText(/^Treffer: \d+ TP/).waitFor();
  await admin('DELETE', `parties/${code}/aktionen/${heldId}`);
  await mp.keyboard.press('Escape');
});

test('1.160: Aquafaxius beim Helden: Proben, Sturz, Wasser in der Lunge', async () => {
  const sp = S.page, held = () => sp.evaluate(() => JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0]);
  await sp.evaluate(() => __herdfeuer.heldAendern((h) => { h.energie.lep = null; h.energie.aup = null; h.wunden = h.wunden.map(() => 0); }));
  const senden = (id) => admin('PUT', `parties/${code}/aktionen/${heldId}/${id}`, { art: 'schaden', tp: 12, rs: false, zone: -1, element: 'Wasser', p: 4, text: 'Aquafaxius', t: Date.now() });
  await senden('w1');
  await sp.getByRole('button', { name: 'Übernehmen', exact: true }).click();
  await warteBis(async () => (await held()).kampf.kr.elem?.[0]?.proben.length === 2, 'zwei Proben offen');
  await sp.evaluate(() => (Math.random = () => 0.3)); // W20 = 7: gelungen
  await sp.getByText(/^KK-Probe/).waitFor();
  await sp.locator('.angriff-post', { hasText: 'KK-Probe' }).getByRole('button', { name: 'Würfeln' }).click();
  await warteBis(async () => (await held()).kampf.kr.elem?.[0]?.proben.length === 1, 'KK-Probe erledigt');
  assert.notEqual((await held()).kampf.ks.pos, 'liegend');
  await sp.evaluate(() => (Math.random = () => 0.99)); // W20 = 20: misslungen
  await sp.waitForTimeout(900); // Schutz gegen Doppeltipp
  await sp.locator('.angriff-post', { hasText: 'KO-Probe' }).getByRole('button', { name: 'Würfeln' }).click();
  await warteBis(async () => (await held()).kampf.effekte.some((x) => x.kampfunf && x.rest === 4), 'kampfunfähig');
  assert.match(await sp.evaluate(() => __herdfeuer.berechneWerte(JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0]).zustand), /^kampfunfähig \(Wasser/);
  await sp.evaluate(() => __herdfeuer.heldAendern((h) => { h.kampf.effekte = []; h.energie.lep = null; h.energie.aup = null; h.wunden = h.wunden.map(() => 0); }));
  await admin('DELETE', `parties/${code}/aktionen/${heldId}`);
});

test('Kampf beenden', async () => {
  await M.page.getByRole('button', { name: 'Kampf beenden', exact: true }).click();
  await warteBis(async () => (await kampf())?.aktiv === false, 'Kampf beendet');
  // nichts bleibt stehen: keine offenen Angriffe, keine Wirkung, kein Hinweis oben
  await warteBis(async () => !(await admin('GET', `parties/${code}/aktionen/${heldId}`)), 'Angriffe weg');
  assert.equal((await kampf()).gegner[gegnerId].effekte, undefined);
  await M.page.locator('.offener-angriff').waitFor({ state: 'detached' });
  for (const g of [M, S]) await g.page.waitForFunction(() => !document.querySelector('.meldung, .zug-banner, .angriff-post, .hud-kr, .hud-ini'), null, { timeout: 9000 });
  await S.foto('8-ende');
  await M.foto('8-ende');
});

test('Keine Fehler auf beiden Geräten', () => {
  assert.deepEqual([...M.fehler, ...S.fehler], []);
});
