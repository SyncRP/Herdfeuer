// Hexkarte und Bild-Markierungen live mit zwei Geräten: Meister teilt eine Karte, Spieler setzt Marker und Pings,
// der Meister bewegt Figuren und setzt Gegner; Spieler markiert ein geteiltes Bild.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { admin, leeren } from './hilfe.mjs';
import { appStarten, warteBis } from './browser.mjs';
import { meisterGruendet, spielerTrittBei, reiter } from './ablauf.mjs';

let app, M, S, code, heldId;
const party = (p = '') => admin('GET', `parties/${code}${p ? '/' + p : ''}`);

/** Tippt das Hexfeld (Spalte c, Zeile r) auf der Karte an – Umrechnung wie hexMitte() in der App. */
async function feldTippen(g, c, r) {
  const svg = g.page.locator('.hex-svg');
  await svg.scrollIntoViewIfNeeded();
  const pt = await g.page.evaluate(([c, r]) => {
    const el = document.querySelector('.hex-svg'),
      m = el.getScreenCTM(),
      p = el.createSVGPoint(),
      box = el.getBoundingClientRect();
    p.x = Math.sqrt(3) * (c + 0.5 * (r & 1));
    p.y = 1.5 * r;
    const q = p.matrixTransform(m);
    return { x: q.x, y: q.y, drin: q.x > box.left && q.x < box.right && q.y > box.top && q.y < box.bottom };
  }, [c, r]);
  assert.ok(pt.drin, `Feld ${c},${r} liegt im sichtbaren Kartenausschnitt`);
  await g.page.mouse.click(pt.x, pt.y);
}
const modus = (g, text) => g.page.locator('.hex-modi button', { hasText: text }).click();

before(async () => {
  await leeren();
  app = await appStarten();
  M = await app.geraet('karte-meister');
  S = await app.geraet('karte-spieler', true);
  code = await meisterGruendet(app, M);
  heldId = await spielerTrittBei(app, S, code);
});
after(async () => {
  for (const g of [M, S]) if (g?.fehler.length) console.log(g.fehler);
  await app?.beenden();
});

test('Meister erstellt eine Hexkarte, der Spieler bekommt sie', async () => {
  const p = M.page;
  await reiter(M, 'Karte');
  await p.getByPlaceholder('z. B. Lichtung am Bach').fill('Lichtung');
  await p.getByRole('button', { name: 'Karte erstellen und teilen' }).click();
  const k = await warteBis(async () => (await party('karte'))?.aktiv && party('karte'), 'Karte beim Server');
  assert.equal(k.titel, 'Lichtung');
  assert.equal(k.spalten, 24);
  assert.equal(k.zeilen, 18);
  await reiter(S, 'Karte');
  await S.page.locator('.hex-svg').waitFor();
});

test('1.164: Im Vollbild liegen Fenster und Fragen über der Karte, Zurück und Escape beenden es', async () => {
  const oben = (g, sel) => g.page.evaluate((sel) => { const e = document.querySelector(sel), b = e?.getBoundingClientRect(); return !!b && e.contains(document.elementFromPoint(b.x + b.width / 2, b.y + Math.min(b.height / 2, 60))); }, sel);
  for (const g of [M, S]) {
    const p = g.page, voll = () => p.locator('.hex-voll').count();
    await p.getByRole('button', { name: 'Vollbild', exact: true }).click();
    await p.locator('.hex-voll').getByRole('button', { name: 'Notizen öffnen' }).click();
    await p.locator('.sheet').waitFor();
    await p.waitForTimeout(300);
    assert.equal(await oben(g, '.sheet'), true, 'Notizfenster sichtbar');
    await p.keyboard.press('Escape');
    await p.locator('.sheet').waitFor({ state: 'detached' });
    assert.equal(await voll(), 1, 'Vollbild bleibt');
    await p.waitForTimeout(200);
    await p.goBack();
    await p.locator('.hex-voll').waitFor({ state: 'detached' });
    await p.locator('.hex-svg').waitFor();
    await p.getByRole('button', { name: 'Vollbild', exact: true }).click();
    await p.waitForTimeout(200);
    await p.keyboard.press('Escape');
    await p.locator('.hex-voll').waitFor({ state: 'detached' });
    await p.waitForTimeout(700); // Schutz vor Doppeltipps nach dem Schließen
    await p.getByRole('button', { name: 'Vollbild', exact: true }).click();
    await p.waitForTimeout(500);
    await p.getByRole('button', { name: 'Vollbild beenden' }).click();
    await p.locator('.hex-voll').waitFor({ state: 'detached' });
    await p.waitForTimeout(500);
  }
});

test('Meister malt Gelände', async () => {
  // Nach dem Erstellen steht der Meister im Gelände-Modus
  await M.page.locator('.hex-gel:not(.leer)').first().click();
  await feldTippen(M, 11, 8);
  const f = await warteBis(() => party('karte/felder'), 'Gelände beim Server');
  assert.ok(f['11,8'], 'Feld 11,8 hat Gelände');
});

test('Spieler setzt seinen Marker, der Meister sieht ihn', async () => {
  await modus(S, 'Marker');
  await feldTippen(S, 12, 9);
  const m = await warteBis(() => party(`kartemarker/${heldId}`), 'Marker beim Server');
  assert.deepEqual([m.c, m.r], [12, 9]);
  await M.page.locator('.hex-token.held').first().waitFor();
});

test('Spieler pingt ein Feld, der Ping erscheint beim Meister', async () => {
  await modus(S, 'Ping');
  await feldTippen(S, 13, 10);
  const pi = await warteBis(() => party(`kartepings/${heldId}`), 'Ping beim Server');
  assert.deepEqual([pi.c, pi.r], [13, 10]);
  await M.page.locator('.hex-ping').first().waitFor();
});

test('Meister zieht den Spielermarker und setzt einen Gegner', async () => {
  await modus(M, 'Figuren');
  await feldTippen(M, 12, 9); // Marker wählen
  await feldTippen(M, 13, 9); // ein Feld weiter
  await warteBis(async () => (await party(`kartemarker/${heldId}`))?.c === 13, 'Marker auf 13,9');
  await M.page.getByText('Alrik Testmann: 1 Schritt').waitFor();
  await feldTippen(M, 10, 10); // leeres Feld ohne Auswahl: nichts entsteht
  await M.page.getByText('Wähle zuerst eine Figur aus.').waitFor();
  assert.equal(await party('karte/gegner'), null, 'kein versehentlicher Gegner');
  await M.page.locator('.kw-figuren .chip', { hasText: 'Freie Figur' }).click();
  await feldTippen(M, 10, 10);
  const g = await warteBis(() => party('karte/gegner'), 'Gegner auf der Karte');
  const [gegner] = Object.values(g);
  assert.deepEqual([gegner.c, gegner.r, gegner.name], [10, 10, 'Figur 1']);
  await warteBis(async () => (await S.page.locator('.hex-token').count()) >= 2, 'Spieler sieht Marker und Gegner');
  await M.foto('1-karte');
  await S.foto('1-karte');
});

test('Höhleneingang als Objekt, Höhlenweg als Linienzug mit Knick', async () => {
  const p = M.page;
  await p.setViewportSize({ width: 900, height: 1100 });
  await p.waitForTimeout(900);
  await modus(M, 'Objekte');
  await p.getByRole('button', { name: 'verkleinern' }).click();
  await p.getByRole('button', { name: 'verkleinern' }).click();
  await p.locator('.hex-obj', { hasText: 'Höhleneingang' }).click();
  await p.locator('.hex-obj.an', { hasText: 'Höhleneingang' }).waitFor();
  await p.waitForTimeout(300);
  await feldTippen(M, 6, 3);
  const ein = await warteBis(async () => Object.values((await party('karte/objekte')) ?? {}).find((o) => o.typ === 'hoehleneingang'), 'Eingang beim Server');
  assert.deepEqual([ein.c, ein.r, ein.x], [6, 3, undefined], 'normales Objekt auf dem Feld');
  // Linienzug: Punkte antippen, letzten Punkt erneut antippen beendet den Zug
  await p.locator('.hex-obj', { hasText: 'Höhlenweg ziehen' }).click();
  for (const [c, r] of [[6, 7], [6, 12], [11, 12], [15, 8]]) await feldTippen(M, c, r);
  await feldTippen(M, 15, 8);
  const z = await warteBis(async () => Object.values((await party('karte/zuege')) ?? {}).find((x) => x.typ === 'hoehlenweg'), 'Höhlenweg beim Server');
  assert.equal(z.p.length, 4);
  await warteBis(async () => (await p.locator('.hex-svg image[href*="ecke_hoehlenweg"]').count()) >= 1, 'Eckstück gezeichnet');
  await S.page.locator('.hex-svg polygon[fill="url(#zg-hoehlenweg)"]').first().waitFor();
  // zum Vergleich: Höhlenabgang und ein normaler Weg
  await p.locator('.hex-obj', { hasText: 'Höhlenabgang' }).click();
  await feldTippen(M, 17, 3);
  await p.locator('.hex-obj', { hasText: 'Weg ziehen' }).first().click();
  for (const [c, r] of [[3, 16], [10, 16], [17, 14], [17, 14]]) await feldTippen(M, c, r);
  await warteBis(async () => Object.keys((await party('karte/zuege')) ?? {}).length === 2, 'Weg beim Server');
  await p.locator('.hex-obj', { hasText: 'Höhlenabgang' }).click(); // Auswahl lösen
  await p.locator('.hex-svg').screenshot({ path: 'test-results/online-karte-meister-3-hoehle.png' });
});

/** Weltpunkt → Bildschirm, dann mit gedrückter Taste darüberziehen */
async function ziehen(g, punkte) {
  const l = await g.page.evaluate((pp) => {
    const el = document.querySelector('.hex-svg'), m = el.getScreenCTM();
    return pp.map(([x, y]) => { const p = el.createSVGPoint(); p.x = x; p.y = y; const q = p.matrixTransform(m); return [q.x, q.y]; });
  }, punkte);
  await g.page.mouse.move(...l[0]);
  await g.page.mouse.down();
  for (const q of l.slice(1)) await g.page.mouse.move(...q, { steps: 5 });
  await g.page.mouse.up();
}
const mitte = (c, r) => [Math.sqrt(3) * (c + 0.5 * (r & 1)), 1.5 * r];
const anzahl = async (p) => Object.keys((await party(p)) ?? {}).length;

test('Zeichnen: Radierer löscht einzelne Linien, Rückgängig und Wiederholen, Rückfrage vor „Alle löschen“', async () => {
  const p = M.page;
  await modus(M, 'Zeichnen');
  await ziehen(M, [mitte(8, 4), mitte(14, 4)]);
  await ziehen(M, [mitte(8, 7), mitte(14, 7)]);
  await warteBis(async () => (await anzahl('karte/striche')) === 2, 'zwei Linien');
  await p.getByRole('button', { name: 'Radierer' }).click();
  await M.foto('4-radierer');
  await ziehen(M, [mitte(11, 2), mitte(11, 5)]); // quer über die obere Linie
  await warteBis(async () => (await anzahl('karte/striche')) === 1, 'eine Linie weg');
  await p.getByRole('button', { name: 'Rückgängig' }).click();
  await warteBis(async () => (await anzahl('karte/striche')) === 2, 'Linie wieder da');
  await p.getByRole('button', { name: 'Wiederholen' }).click();
  await warteBis(async () => (await anzahl('karte/striche')) === 1, 'wieder gelöscht');
  await p.getByRole('button', { name: 'Alle löschen' }).click();
  assert.equal(await anzahl('karte/striche'), 1, 'fragt zuerst');
  await p.getByRole('button', { name: 'Ja, alle Linien löschen' }).click();
  await warteBis(async () => (await anzahl('karte/striche')) === 0, 'alle Linien weg');
  await p.keyboard.press('Control+z');
  await warteBis(async () => (await anzahl('karte/striche')) === 1, 'Strg+Z holt sie zurück');
});

test('1.159: Umfärben, gefüllte Fläche, Gelände füllen und Zauberfläche', async () => {
  const p = M.page;
  if (!(await p.getByRole('button', { name: 'Umfärben' }).count())) await modus(M, 'Zeichnen');
  await p.getByRole('button', { name: 'Umfärben' }).click();
  await p.locator('.marken-farbe[aria-label]').nth(4).click();
  const vor = Object.values(await party('karte/striche'))[0].f;
  await ziehen(M, [mitte(11, 2), mitte(11, 9)]);
  await warteBis(async () => Object.values(await party('karte/striche')).some((s) => s.f === '#2979ff'), `umgefärbt (vorher ${vor})`);
  await p.getByRole('button', { name: 'Stift', exact: true }).click();
  await p.getByRole('button', { name: 'Fläche füllen' }).click();
  await ziehen(M, [mitte(9, 8), mitte(12, 8), mitte(12, 10), mitte(9, 10)]);
  await warteBis(async () => Object.values(await party('karte/striche')).some((s) => s.z === 1), 'gefüllte Fläche');
  await p.getByRole('button', { name: 'Fläche füllen' }).click();
  await modus(M, 'Zauber');
  await p.getByLabel('Name der Zauberfläche').fill('Dunkelheit');
  await p.getByLabel('Name der Zauberfläche').blur();
  await feldTippen(M, 11, 8);
  const f = await warteBis(async () => Object.values((await party('karte/flaechen')) ?? {})[0], 'Zauberfläche');
  assert.deepEqual([f.n, f.rad, f.c, f.r], ['Dunkelheit', 2, 11, 8]);
  await S.page.locator('.kw-zflaeche', { hasText: 'Dunkelheit' }).waitFor({ state: 'attached' });
  await M.foto('4b-zauberflaeche');
  await feldTippen(M, 11, 8);
  await M.foto('4c-gewaehlt');
  await p.getByRole('button', { name: 'Entfernen', exact: true }).click();
  await warteBis(async () => !(await party('karte/flaechen')), 'Zauberfläche weg');
});

test('Gelände mit großem Pinsel ist ein einziger Schritt im Rückgängig', async () => {
  const p = M.page, vor = await anzahl('karte/felder');
  await modus(M, 'Gelände');
  await p.getByRole('button', { name: '3 Felder breit' }).click();
  await ziehen(M, [mitte(8, 5), mitte(13, 5)]);
  await warteBis(async () => (await anzahl('karte/felder')) >= vor + 15, 'breite Spur');
  await p.getByRole('button', { name: 'Rückgängig' }).click();
  await warteBis(async () => (await anzahl('karte/felder')) === vor, 'ganze Spur zurück');
});

test('Schnelles Rückgängig und Wiederholen: die Anzeige bleibt beim letzten Stand', async () => {
  const p = M.page, linien = () => p.locator('.hex-svg polyline[stroke="#ffffff"]').count(), vor = await linien(), alle = await anzahl('karte/striche');
  await modus(M, 'Zeichnen');
  await p.getByRole('button', { name: 'Stift' }).click();
  await p.getByRole('button', { name: 'Weiß' }).click();
  await ziehen(M, [mitte(8, 6), mitte(13, 6)]);
  for (const n of ['Rückgängig', 'Wiederholen', 'Rückgängig', 'Wiederholen', 'Rückgängig']) await p.getByRole('button', { name: n }).click();
  await p.waitForTimeout(2500);
  assert.equal(await linien(), vor);
  assert.equal(await anzahl('karte/striche'), alle);
});

test('Gegner aus dem Kampf: aufstellen, ziehen, Reichweite, Entfernung im Fernkampf', async () => {
  const p = M.page;
  await admin('PUT', `parties/${code}/kampf`, { aktiv: true, kr: 1, dran: 'g1', lage: { t: 5 }, gegner: { g1: { name: 'Wolf 1', wesen: 'Wolf', lep: 10, lepMax: 20, at: 10, pa: 5, ini: 12 }, g2: { name: 'Wolf 2', wesen: 'Wolf', lep: 20, lepMax: 20, at: 10, pa: 5, ini: 11 } } });
  await modus(M, 'Figuren');
  await p.locator('.kw-figuren .chip', { hasText: 'Wolf 1' }).click();
  await feldTippen(M, 10, 6);
  await feldTippen(M, 14, 6); // Wolf 2 ist danach gleich gewählt
  await warteBis(async () => Object.values((await party('karte/gegner')) ?? {}).filter((g) => g.k).length === 2, 'beide Wölfe stehen');
  await ziehen(M, [mitte(10, 6), mitte(10, 8)]);
  const w = await warteBis(async () => Object.values(await party('karte/gegner')).find((g) => g.k === 'g1' && g.r === 8), 'Wolf 1 gezogen');
  assert.equal(w.c, 10);
  await feldTippen(M, 10, 8);
  await p.getByText(/eine Aktion Bewegen reicht/).waitFor();
  assert.ok(await p.locator('.kw-reichweite').count(), 'Reichweite eingezeichnet');
  await M.foto('5-reichweite');
  await feldTippen(M, 10, 8);
  // Spieler steht auf 13,9, Wolf 1 auf 10,8: mit einem Ziel im Kampf gilt die Entfernung sofort
  const schritt = () => S.page.evaluate(() => { const h = JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0]; return [globalThis.__herdfeuer.fkSchritt(h), h.kampf.fkm.schritt ?? 0]; });
  await S.page.goto(app.url + '?test');
  await S.page.waitForFunction(() => globalThis.__herdfeuer);
  await warteBis(async () => (await schritt())[0] === 0, 'zwei Gegner, keiner gewählt: keine Entfernung');
  await admin('PUT', `parties/${code}/kampf/gegner/g2/aus`, true);
  await warteBis(async () => (await schritt())[0] === 4, 'Entfernung von der Karte');
  assert.equal((await schritt())[1], 0, 'der Held selbst bleibt unverändert');
  // 1.158: die eigene Figur im Kampf ziehen kostet eine Aktion, Angriff und Abwehr werden schwerer
  await S.page.evaluate(() => globalThis.__herdfeuer.heldAendern((h) => { h.kampf.kr.ini = 9; h.kampf.kr.nr = 1; h.kampf.kr.liste = []; h.kampf.kr.akt = 0; }));
  const kr = () => S.page.evaluate(() => JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0].kampf.kr), vor = await party(`kartemarker/${heldId}`);
  await S.page.locator('nav.bottom').getByText('Spieltisch', { exact: true }).click(); await reiter(S, 'Karte'); await modus(S, 'Marker');
  await feldTippen(S, vor.c - 2, vor.r);
  await warteBis(async () => (await kr()).schritt === 2, 'zwei Schritt gebucht');
  assert.deepEqual((await kr()).liste, ['bew']);
  await feldTippen(S, vor.c, vor.r);
  await warteBis(async () => (await kr()).schritt === 4, 'vier Schritt'); assert.equal((await kr()).akt, 1);
  await admin('DELETE', `parties/${code}/kampf`);
  await warteBis(async () => (await schritt())[0] === 0, 'nach dem Kampf keine Entfernung mehr');
});

test('Rückgängig überschreibt keinen neueren Zug des Spielers und gilt nicht für eine andere Karte', async () => {
  const p = M.page;
  await modus(M, 'Figuren');
  await ziehen(M, [mitte(13, 9), mitte(13, 11)]);
  await warteBis(async () => (await party(`kartemarker/${heldId}`)).r === 11, 'Meister hat gezogen');
  await admin('PUT', `parties/${code}/kartemarker/${heldId}`, { c: 15, r: 11, t: Date.now() });
  await p.waitForTimeout(1500);
  await p.getByRole('button', { name: 'Rückgängig' }).click();
  await p.getByText('inzwischen anders geändert').first().waitFor();
  assert.equal((await party(`kartemarker/${heldId}`)).c, 15, 'der Zug des Spielers bleibt');
  await admin('PUT', `parties/${code}/kartemarker/${heldId}`, { c: 13, r: 9, t: Date.now() });
  const t = await party('karte/t');
  await admin('PUT', `parties/${code}/karte/t`, 1);
  await warteBis(() => p.getByRole('button', { name: 'Rückgängig' }).isDisabled(), 'andere Karte: kein Rückgängig');
  await admin('PUT', `parties/${code}/karte/t`, t);
});

test('Nebel verdeckt Gegner nur für Spieler', async () => {
  const p = M.page;
  await S.page.locator('nav.bottom').getByText('Spieltisch', { exact: true }).click();
  await reiter(S, 'Karte');
  await warteBis(async () => (await S.page.locator('.hex-token:not(.held)').count()) >= 2, 'Spieler sieht die Figuren');
  await modus(M, 'Nebel');
  await p.getByRole('button', { name: 'Alles verdecken' }).click();
  await warteBis(async () => (await S.page.locator('.hex-token:not(.held)').count()) === 0, 'Figuren im Nebel');
  assert.ok(await p.locator('.hex-token:not(.held)').count(), 'der Meister sieht sie weiter');
  await ziehen(M, [mitte(9, 8), mitte(12, 8)]);
  await warteBis(async () => (await S.page.locator('.hex-token:not(.held)').count()) >= 1, 'aufgedeckt');
  await M.foto('6-nebel');
  await S.foto('6-nebel');
  await p.getByRole('button', { name: 'Alles aufdecken' }).click();
  await warteBis(async () => !(await party('karte/nebel')), 'Nebel weg');
});

test('Karte speichern, verdeckt laden und zeigen', async () => {
  const p = M.page;
  await p.getByRole('button', { name: /^Karteneinstellungen/ }).click();
  await p.getByRole('button', { name: 'Diese Karte speichern' }).click();
  await warteBis(() => party('karte/sid'), 'gespeichert');
  await M.foto('7-einstellungen');
  await p.getByRole('button', { name: 'Karte beenden (für alle)' }).click();
  await p.getByRole('button', { name: 'Speichern und beenden' }).click();
  await warteBis(async () => !(await party('karte')), 'Karte beendet');
  await p.getByRole('button', { name: 'Laden', exact: true }).click();
  await warteBis(async () => (await party('karte'))?.verdeckt && (await anzahl('karte/objekte')) >= 2, 'verdeckt geladen');
  assert.equal(await S.page.locator('.hex-svg').count(), 0, 'Spieler sieht sie noch nicht');
  await p.getByRole('button', { name: 'Den Spielern zeigen' }).click();
  await warteBis(async () => !(await party('karte'))?.verdeckt, 'freigegeben');
});

test('Spieler markiert ein geteiltes Bild, der Meister sieht die Markierung', async () => {
  const mp = M.page, sp = S.page;
  await reiter(M, 'Aktionen');
  await mp.locator('.meister-tasten button', { hasText: 'Bild teilen' }).click();
  const sheet = mp.locator('.sheet', { hasText: 'Bild teilen' });
  await sheet.locator('input[type=file]').setInputFiles(new URL('../../public/portraits/barbar_m.webp', import.meta.url).pathname);
  await sheet.getByPlaceholder('z. B. Karte der Gruft').fill('Gruftplan');
  await sheet.getByRole('button', { name: 'Teilen', exact: true }).click();
  const bilder = await warteBis(() => party('bilder'), 'Bild beim Server');
  const bildId = Object.keys(bilder)[0];
  const rahmen = sp.locator('.bild-rahmen', { hasText: 'Gruftplan' });
  await rahmen.waitFor();
  await rahmen.getByRole('button', { name: 'Markieren' }).click();
  const box = await rahmen.locator('svg.bild-marken').boundingBox();
  await sp.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.3);
  await sp.mouse.down();
  await sp.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.4, { steps: 6 });
  await sp.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.6, { steps: 6 });
  await sp.mouse.up();
  const marken = await warteBis(() => party(`bildmarken/${bildId}/${heldId}`), 'Markierung beim Server');
  const strich = Object.values(marken)[0];
  assert.ok(strich.p.split(' ').length >= 3, 'Strich hat mehrere Punkte');
  await S.foto('2-markiert');
  // Meister: geteiltes Bild öffnen (Stift zeigt: es gibt Markierungen) und Markierung des Spielers sehen
  await M.foto('2-bilderliste');
  await mp.getByRole('button', { name: 'Ansehen' }).click();
  await M.page.locator('.marken-name', { hasText: 'Alrik' }).first().waitFor({ timeout: 15000 }).catch(async () => {
    await M.foto('2-bild-meister');
    throw new Error('Meister sieht die Markierung nicht (siehe Foto)');
  });
});

test('Karte beenden räumt Karte, Marker und Pings ab', async () => {
  const p = M.page;
  await p.getByRole('button', { name: 'Bild schließen' }).click();
  await reiter(M, 'Karte');
  await p.getByRole('button', { name: /^Karteneinstellungen/ }).click();
  await p.getByRole('button', { name: 'Karte beenden (für alle)' }).click();
  await p.getByRole('button', { name: 'Ja, Karte für alle beenden' }).click();
  await warteBis(async () => !(await party('karte')) && !(await party('kartemarker')) && !(await party('kartepings')), 'Karte abgeräumt');
  await S.page.getByText('Der Meister hat noch keine Karte geteilt.').or(S.page.locator('.tisch-reiter:not(:has-text("Karte"))')).first().waitFor();
});

test('Keine Fehler auf beiden Geräten', () => {
  assert.deepEqual([...M.fehler, ...S.fehler], []);
});
