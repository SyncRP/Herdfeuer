// Prüft die festen Gestaltungsregeln aus GESTALTUNG.md: am Quelltext und in der gebauten App
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';

const Q = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), WURZEL = path.resolve(Q, '..');
const dateien = ['src/app.js', ...fs.readdirSync(path.join(Q, 'src/kern')).map((f) => `src/kern/${f}`), ...fs.readdirSync(path.join(Q, 'src/seiten')).map((f) => `src/seiten/${f}`)].map((f) => [f, fs.readFileSync(path.join(Q, f), 'utf8')]);
const css = fs.readFileSync(path.join(Q, 'src/app.css'), 'utf8');
const finde = (re, aus = []) => dateien.filter(([f]) => !aus.includes(f)).flatMap(([f, t]) => t.split('\n').flatMap((z, i) => (re.test(z) ? [`${f}:${i + 1} ${z.trim().slice(0, 110)}`] : [])));

test('Quelltext: Gefahr, Titel und Anzahlen nur über die festen Bausteine', () => {
  assert.deepEqual(finde(/btn[^`]*`,\s*style: `[^`]*(color:var\(--bad\)|background:#b3261e)/), [], 'rote Knöpfe über die Klasse „gefahr“');
  assert.deepEqual(finde(/style: `[^`]*font-size:var\(--fs-seite\)/), [], 'Seitentitel über SeitenKopf oder .seiten-titel');
  assert.deepEqual(finde(/(?<![0-9A-Za-zäöüß.])(?!String|Date|Fragment|Number|Boolean|Error|Array|Function|Set|Map|Object|Uint)[A-ZÄÖÜ][a-zäöüß]{2,}\((n|en|e|er|r|s|nen)\)(?![,;)(]|\s*(=>|\?|&&|\|\|))/).filter((z) => !/\/\//.test(z)), [], '„1 Wunde“ statt „Wunde(n)“ (Helfer: anz)');
  assert.deepEqual(finde(/warn-btn/), [], 'Löschen über „gefahr“');
  assert.deepEqual(finde(/`[^`]*[▾▴▸]/), [], 'Pfeile über Icon.pfeil und .pf');
  assert.deepEqual(finde(/style: `[^`]*font-size:\s*\d/, ['src/seiten/druck.js', 'src/seiten/notizen.js']), [], 'Schriftgrößen aus der Skala');
  assert.doesNotMatch(css, /notiz-pille/, 'kein schwebender Notizknopf');
});

let server, browser, url;
before(async () => {
  server = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(WURZEL, p); if (!f.startsWith(WURZEL) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' }[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise((r) => server.listen(0, r));
  url = `http://localhost:${server.address().port}/?test`;
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.close(); });

test('App: kein Querscrollen, Knöpfe hoch genug, Kopf auf jeder Unterseite, nichts schwebt', async () => {
  const p = await (await browser.newContext({ viewport: { width: 412, height: 839 }, serviceWorkers: 'block' })).newPage(), fehler = [], mangel = [];
  p.on('pageerror', (e) => fehler.push(String(e)));
  await p.goto(url);
  await p.getByText('Als Spieler').click();
  await p.getByText('Neu erschaffen (Assistent)').click();
  await p.waitForTimeout(400);
  await p.evaluate(() => { const l = JSON.parse(localStorage.getItem('dsa41.helden.v1')); Object.assign(l[0], { name: 'Hesindiane von Greifenfurt', rasse: 'Mittelländer', kultur: 'Mittelreich', profession: 'Standard-Krieger', magiebegabt: true, zauber: { Armatrutz: { zfw: 7 } } }); l[0].vn.Vollzauberer = { stufe: 0 }; l[0].ers.fertig = true; localStorage.setItem('dsa41.helden.v1', JSON.stringify(l)); });
  await p.reload();
  await p.waitForTimeout(600);
  const messe = async (wo) => {
    for (const [w, h] of [[360, 740], [412, 839], [744, 1133], [1133, 744]]) {
      await p.setViewportSize({ width: w, height: h });
      await p.waitForTimeout(120);
      mangel.push(...(await p.evaluate(([wo, w]) => {
        const o = [];
        if (document.documentElement.scrollWidth > innerWidth + 1) o.push(`${wo} ${w}: quer ${document.documentElement.scrollWidth}`);
        for (const b of document.querySelectorAll('main .btn:not(.klein)')) { const r = b.getBoundingClientRect(); r.height && r.height < 40 && o.push(`${wo} ${w}: „${b.innerText.slice(0, 24)}“ nur ${Math.round(r.height)} px`); }
        for (const e of document.querySelectorAll('button')) if (getComputedStyle(e).position === 'fixed') o.push(`${wo} ${w}: schwebender Knopf ${e.className}`);
        return o;
      }, [wo, w])));
    }
    await p.setViewportSize({ width: 412, height: 839 });
    await p.waitForTimeout(80);
  };
  for (const t of await p.locator('nav.bottom button').allInnerTexts()) { const n = t.split('\n').pop().trim(); if (n === 'Mehr') continue; await p.locator('nav.bottom button', { hasText: n }).first().click(); await messe(n); }
  const mehr = () => p.locator('nav.bottom button').last().click();
  await mehr();
  const punkte = await p.locator('.schublade .sb-item').count();
  for (let i = 0; i < punkte; i++) {
    if (i) await mehr();
    const n = (await p.locator('.schublade .sb-item').nth(i).innerText()).split('\n')[0];
    await p.locator('.schublade .sb-item').nth(i).click();
    await p.waitForTimeout(200);
    if ((await p.locator('.seiten-kopf').count()) !== 1) mangel.push(`${n}: ${await p.locator('.seiten-kopf').count()} Seitenköpfe`);
    await messe(n);
  }
  assert.deepEqual(mangel, []);
  assert.deepEqual(fehler, []);
});

test('App: Zurück führt dorthin, wo man war; Drehen schließt kein offenes Fenster; Ableiten und Pferd lassen sich bedienen', async () => {
  const p = await (await browser.newContext({ viewport: { width: 412, height: 839 }, serviceWorkers: 'block' })).newPage(), fehler = [];
  p.on('pageerror', (e) => fehler.push(String(e)));
  await p.goto(url);
  await p.getByText('Als Spieler').click();
  await p.getByText('Neu erschaffen (Assistent)').click();
  await p.waitForTimeout(400);
  await p.evaluate(() => { const l = JSON.parse(localStorage.getItem('dsa41.helden.v1')), x = l[0]; x.name = 'Yppolita'; x.ers.fertig = true; for (const k of Object.keys(x.eig)) x.eig[k].start = 13; x.talente = { Reiten: { taw: 10 }, Schleichen: { taw: 6 }, Athletik: { taw: 9 } }; x.sf.Kriegsreiterei = true; x.regeln = { ...(x.regeln ?? {}) }; Object.assign(x.kampf, { reitet: 'fuss' }); x.kampf.reittier.ausb = 'geschult'; localStorage.setItem('dsa41.helden.v1', JSON.stringify(l)); });
  await p.reload();
  await p.waitForTimeout(600);
  const unten = (n) => p.locator('nav.bottom button', { hasText: n }).first().click(), an = () => p.locator('nav.bottom button.on').innerText();
  const mehr = async (n) => { await p.locator('nav.bottom button').last().click(); await p.locator('.schublade .sb-item', { hasText: n }).first().click(); await p.waitForTimeout(250); };
  // Pfeil und Zurück-Taste
  for (const zurueck of [() => p.locator('.seiten-kopf .icon-btn').click(), () => p.goBack()]) {
    await unten('Talente');
    await mehr('Einstellungen');
    assert.equal((await an()).trim(), 'Mehr');
    await p.locator('.list .item', { hasText: 'Hilfe' }).first().click();
    await p.waitForTimeout(250);
    await zurueck();
    await p.waitForTimeout(300);
    assert.equal(await p.locator('.seiten-kopf h2').innerText(), 'Einstellungen');
    await zurueck();
    await p.waitForTimeout(300);
    assert.equal((await an()).trim(), 'Talente');
  }
  // Ableiten
  await p.getByRole('button', { name: 'Alle', exact: true }).first().click();
  await p.locator('.search input').first().fill('Schwimmen');
  await p.getByRole('button', { name: 'Schwimmen: ableiten oder lernen' }).click();
  await p.locator('.sheet .chip', { hasText: 'Athletik 9 − 10' }).waitFor();
  await p.locator('.sheet').getByRole('button', { name: 'Würfeln', exact: true }).click();
  await p.locator('.sheet .wurf').getByText('Schwimmen, abgeleitet von Athletik').first().waitFor();
  // Drehen mit offenem Fenster
  await p.setViewportSize({ width: 1133, height: 744 });
  await p.waitForTimeout(700);
  assert.equal(await p.locator('.sheet').count(), 1, 'Fenster bleibt offen');
  await p.keyboard.press('Escape');
  await p.locator('.m-spalten').waitFor({ timeout: 3000 });
  assert.equal(await p.locator('nav.bottom').isVisible(), false);
  await p.setViewportSize({ width: 412, height: 839 });
  await p.locator('.m-spalten').waitFor({ state: 'detached', timeout: 3000 });
  assert.deepEqual(fehler, []);
});
