// Große Runde: ein Meister und acht Spieler auf neun nachgestellten Pixel 6 – Beitritt, Belohnung, Probe, Kampf, Karte
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { admin, leeren } from './hilfe.mjs';
import { appStarten, warteBis } from './browser.mjs';
import { meisterGruendet, spielerTrittBei, reiter } from './ablauf.mjs';

const NAMEN = ['Alrik', 'Berta von Greifenfurt-Weiden', 'Cuano', 'Dragosch Sohn des Dorgrasch', 'Efferdane', 'Firutin', 'Gero', 'Hesindiane'];
let app, M, S = [], code, alt;
const party = (p = '') => admin('GET', `parties/${code}${p ? '/' + p : ''}`), setze = (p, v) => admin('PUT', `parties/${code}/${p}`, v);
const held = (g) => g.page.evaluate(() => JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0]);
const zeit = async (text, fn) => { const t = Date.now(), r = await fn(); console.log(`# ${text}: ${Date.now() - t} ms`); return r; };
const breit = (g) => g.page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const mithoeren = async (g) => {
  const c = await g.ctx.newCDPSession(g.page), url = new Map();
  Object.assign(g, { bytes: 0, strom: new Set(), url });
  await c.send('Network.enable');
  c.on('Network.requestWillBeSent', (e) => url.set(e.requestId, e.request.url));
  c.on('Network.responseReceived', (e) => { if (/9000/.test(e.response.url) && e.response.mimeType === 'text/event-stream') g.strom.add(e.requestId); });
  for (const n of ['loadingFinished', 'loadingFailed']) c.on(`Network.${n}`, (e) => g.strom.delete(e.requestId));
  c.on('Network.dataReceived', (e) => { if (/9000/.test(url.get(e.requestId) ?? '')) g.bytes += e.dataLength; });
  c.on('Network.webSocketCreated', (e) => { if (/9000/.test(e.url)) g.strom.add(e.requestId), url.set(e.requestId, e.url); });
  c.on('Network.webSocketClosed', (e) => g.strom.delete(e.requestId));
  c.on('Network.webSocketFrameReceived', (e) => (g.bytes += e.response.payloadData.length));
};

// UX=1: Bildausschnitte wie auf dem Handy ablegen und messen, was verdeckt oder außerhalb des Bildschirms ist
const UX = !!process.env.UX;
const blick = async (g, n) => {
  if (!UX) return;
  await g.page.waitForTimeout(500);
  await g.page.screenshot({ path: `test-results/ux-${n}.png` });
  const r = await g.page.evaluate(() => {
    const o = [], fest = (e) => { for (; e; e = e.parentElement) if (getComputedStyle(e).position === 'fixed') return e; return null; }, name = (e) => (e.getAttribute('aria-label') || e.innerText || e.className || '').toString().replace(/\s+/g, ' ').slice(0, 34);
    const sheet = [...document.querySelectorAll('.sheet')].filter((e) => e.offsetHeight).pop();
    for (const e of (sheet ?? document).querySelectorAll('button,select,input,.wert,b,li .muted')) {
      const b = e.getBoundingClientRect(); if (!b.width || !b.height || b.bottom < 0 || b.top > innerHeight) continue;
      for (const [x, y] of [[b.left + b.width / 2, b.top + b.height / 2], [b.right - 6, b.top + b.height / 2]]) {
        const d = document.elementFromPoint(x, y); if (!d || d === e || e.contains(d) || d.contains(e)) continue;
        const f = fest(d); if (f && f !== fest(e) && !/bottom|topbar/.test(f.className + (f.closest('nav')?.className ?? '')) ) { o.push(`${name(e)} ← ${name(f) || f.className}`); break; }
      }
    }
    const a = document.querySelector('.zugfolge li.dran, .zugfolge li.on, .zugfolge li[aria-current]'), ab = a?.getBoundingClientRect(), k = sheet && [...sheet.querySelectorAll('button')].filter((x) => /starten|senden|Senden|Würfeln|Annehmen/.test(x.innerText)).pop()?.getBoundingClientRect();
    return { verdeckt: [...new Set(o)].slice(0, 8), dran: a ? [a.innerText.split('\n')[0], Math.round(ab.top), Math.round(ab.bottom), innerHeight] : null, hauptknopf: k ? [Math.round(k.top), innerHeight] : null, scroll: Math.round((document.scrollingElement.scrollHeight / innerHeight) * 10) / 10 };
  });
  console.log(`# UX ${n}: ${JSON.stringify(r)}`);
};

// ganz im Bild, ohne dass jemand scrollen muss
const imBild = (g, sel) => warteBis(() => g.page.evaluate((s) => { const e = [...document.querySelectorAll(s)].pop(), b = e?.getBoundingClientRect(); if (!b?.height || b.top < 0 || b.bottom > innerHeight) return false; const d = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return e.contains(d); }, sel), `${sel} im Bild bei ${g.name}`);

before(async () => {
  alt = process.env.HANDY;
  process.env.HANDY = 'Pixel 6';
  await leeren();
  app = await appStarten();
  M = await app.geraet('gross-meister');
  await mithoeren(M);
  code = await meisterGruendet(app, M);
  for (let i = 0; i < 8; i++) S.push(await app.geraet(`gross-${i + 1}`, i % 2 === 1));
  for (const g of S) await mithoeren(g);
});
after(async () => {
  alt === undefined ? delete process.env.HANDY : (process.env.HANDY = alt);
  await app?.beenden();
});

test('Acht Spieler treten gleichzeitig bei, der Meister sieht alle', async () => {
  await zeit('acht Beitritte zugleich', () => Promise.all(S.map((g, i) => spielerTrittBei(app, g, code, { name: NAMEN[i] }))));
  for (const g of S) g.id = (await held(g)).id;
  await warteBis(async () => Object.keys((await party('mitglieder')) ?? {}).length === 8, 'acht Mitglieder');
  assert.equal(new Set(S.map((g) => g.id)).size, 8);
  await M.foto('0-beitritt');
  if (await M.page.getByText('Zum Spieltisch').count()) await M.page.getByText('Zum Spieltisch').first().click();
  else await M.page.keyboard.press('Escape');
  await reiter(M, 'Gruppe');
  for (const n of NAMEN) await M.page.getByText(n).first().waitFor();
  console.log('# Party auf dem Server:', JSON.stringify(await party()).length, 'Zeichen');
  assert.ok((await breit(M)) <= 1);
  console.log('# offene Verbindungen je Gerät:', [M, ...S].map((g) => g.strom.size).join(' '), [...M.strom].map((x) => M.url.get(x)?.replace(/\?.*/, '')).join(' '));
  await M.foto('1-gruppe');

  await blick(M, 'm-gruppe');
  await blick(S[1], 's-gruppe');
});

test('Alle ändern gleichzeitig ihre LeP, der Meister sieht jeden Wert', async () => {
  await new Promise((r) => setTimeout(r, 1500));
  const vor = [M, ...S].map((g) => g.bytes);
  await zeit('acht Änderungen beim Server', async () => {
    await Promise.all(S.map((g, i) => g.page.evaluate((n) => __herdfeuer.heldAendern((h) => { h.kampf.lepVerlust = 1; h.energie = { ...h.energie, lep: 10 + n }; }, { art: 'Test', text: 'LeP' }), i)));
    await warteBis(async () => { const m = await party('mitglieder'); return S.every((g, i) => m[g.id].lep === 10 + i); }, 'alle LeP beim Server');
  });
  // 1.168: höchster und niedrigster Wert farbig, Werte mit Maximum
  await reiter(S[0], 'Gruppe');
  await warteBis(() => S[0].page.evaluate(() => { const z = [...document.querySelectorAll('.lage-tab tbody tr')][0]; return z && z.querySelectorAll('.best').length === 1 && z.querySelectorAll('.schwach').length === 1; }), 'LeP-Zeile gefärbt');
  await S[0].foto('1-gruppe');
  await new Promise((r) => setTimeout(r, 1500));
  console.log('# empfangen je Gerät (Zeichen):', [M, ...S].map((g, i) => g.bytes - vor[i]).join(' '));
});

test('Belohnung an alle: jeder bekommt sie genau einmal', async () => {
  const vorher = await Promise.all(S.map(async (g) => (await held(g)).ap.gesamt));
  await reiter(M, 'Aktionen');
  await M.page.getByRole('button', { name: 'Belohnung' }).first().click();
  await M.page.locator('.chip', { hasText: '+50' }).click();
  await M.foto('2-belohnung');
  if (await M.page.locator('.sheet').getByText('Alle', { exact: true }).count()) await M.page.locator('.sheet').getByText('Alle', { exact: true }).first().click();
  await blick(M, 'm-belohnung');
  await M.page.locator('.sheet').getByRole('button', { name: /senden$/i }).click();
  await warteBis(async () => Object.keys((await party('belohnungen')) ?? {}).length === 8, 'acht Belohnungen');
  await blick(S[1], 's-belohnung');
  await zeit('alle nehmen an', async () => {
    await Promise.all(S.map(async (g) => { await g.page.getByText(/Belohnung vom Meister – ansehen/).click(); await g.page.getByRole('button', { name: 'Annehmen', exact: true }).click(); }));
    await warteBis(async () => !(await party('belohnungen')), 'alle abgeholt');
  });
  for (const [i, g] of S.entries()) assert.equal((await held(g)).ap.gesamt, vorher[i] + 50, NAMEN[i]);
});

test('Probe an alle: acht Antworten kommen beim Meister an', async () => {
  await setze('anfragen/alle', { art: 'Eigenschaft', name: 'MU', mod: 0, an: S.map((g) => g.id), t: Date.now() });
  await zeit('acht Proben', async () => {
    await Promise.all(S.map((g) => g.page.locator('.meister-post', { hasText: 'MU' }).getByRole('button', { name: 'Würfeln' }).click()));
    await warteBis(async () => Object.keys((await party('anfragen/alle/antworten')) ?? {}).length === 8, 'acht Antworten');
  });
  await M.foto('3-proben');
  await blick(M, 'm-proben');
  await blick(S[1], 's-probe');
});

test('Kampf mit acht Helden und vier Gegnern: Initiative zugleich, zwei Kampfrunden', async () => {
  for (const g of S) await g.page.keyboard.press('Escape');
  await M.page.keyboard.press('Escape');
  await reiter(M, 'Kampf');
  const p = M.page;
  await p.getByRole('button', { name: 'Gegner hinzufügen' }).click();
  await p.getByRole('button', { name: /^Aus dem Bestiarium wählen/ }).click();
  await p.getByPlaceholder('Suchen, z. B. Wolf, Shruuf, Dschinn …').fill('Wolf');
  await p.locator('.wesen-kopf', { has: p.locator('b', { hasText: /^Wolf$/ }) }).first().click();
  await p.locator('.wesen-eintrag.auf').getByRole('button', { name: 'Übernehmen' }).click();
  await p.getByRole('button', { name: 'Anlegen', exact: true }).click();
  const [id, wolf] = await warteBis(async () => Object.entries((await party('kampf/gegner')) ?? {})[0], 'Wolf');
  for (const n of [2, 3, 4]) await setze(`kampf/gegner/${id}${n}`, { ...wolf, name: `Wolf ${n}` });
  await p.getByRole('button', { name: 'Kampf starten', exact: true }).click();
  await M.foto('4-start');
  await blick(M, 'm-start');
  await imBild(M, '.sheet .sheet-fuss');
  await p.locator('.sheet').getByRole('button', { name: 'Kampf starten', exact: true }).click();
  await blick(M, 'm-ini');
  await blick(S[1], 's-ini');
  await zeit('acht würfeln Initiative', async () => {
    await Promise.all(S.map((g) => g.page.locator('.zug-banner').getByRole('button', { name: 'Initiative' }).click()));
    await warteBis(async () => !['ini', undefined].includes((await party('kampf'))?.dran), 'Kampfrunde 1');
  });
  for (const kr of [1, 2]) {
    const dran = [], dauer = [];
    for (;;) {
      const k = await party('kampf');
      if (k.dran === 'ende') break;
      assert.ok(!dran.includes(k.dran), `doppelt dran: ${k.dran} nach ${dran}`);
      dran.push(k.dran);
      const g = S.find((x) => x.id === k.dran);
      if (kr === 1 && [1, 6, 9, 12].includes(dran.length)) { await reiter(S[7], 'Kampf').catch(() => {}); await blick(M, `m-dran${dran.length}`); await blick(S[7], `s-dran${dran.length}`); if (g) await blick(g, `s-selbst${dran.length}`); }
      if (kr === 1) { await imBild(M, '.zugfolge li.dran'); await warteBis(() => M.page.evaluate(() => { const b = document.querySelector('.hud-port.dran')?.getBoundingClientRect(); return !!b && b.left >= 0 && b.right <= innerWidth; }), 'Porträt im Bild'); if (dran.length > 2 && k.dran !== S[7].id) await imBild(S[7], '.zugfolge li.dran'); }
      if (UX && kr === 1 && dran.length === 9) for (const [n, w, h] of [['quer', 839, 360], ['laptop', 1366, 768]]) {
        for (const x of [M, S[7]]) await x.page.setViewportSize({ width: w, height: h });
        if (n === 'quer') for (const x of [M, S[7]]) await x.page.evaluate(() => document.querySelector('.zugfolge li.dran')?.scrollIntoView({ block: 'center' }));
        await blick(M, `m-${n}`); await blick(S[7], `s-${n}`);
        for (const x of [M, S[7]]) await x.page.setViewportSize({ width: 412, height: 839 });
      }
      // würfelt ein Gegner die niedrigste Initiative, beendet „Nächste Kampfrunde“ seinen Zug gleich mit
      if (!g && dran.length === 12) break;
      const t = Date.now();
      if (g) await g.page.locator('.zug-banner').getByRole('button', { name: 'Zug beenden' }).click();
      else await p.getByRole('button', { name: `Zug von ${k.gegner[k.dran].name} beenden` }).first().click();
      await warteBis(async () => (await party('kampf')).dran !== k.dran, 'Zug weiter');
      dauer.push(Date.now() - t);
      if (kr === 1 && dran.length === 2) { await M.foto('5-kampf'); await reiter(S[7], 'Kampf'); await S[7].foto('5-kampf'); await reiter(S[7], 'Gruppe'); assert.equal(await S[7].page.locator('[data-reiter=kampf] .tr-punkt').count(), 0, 'Punkt am Kampf nur, bis man ihn gesehen hat'); await reiter(S[7], 'Kampf'); assert.ok((await breit(M)) <= 1 && (await breit(S[7])) <= 1); }
    }
    assert.equal(dran.length, 12, `KR ${kr}: alle zwölf waren dran`);
    console.log(`# KR ${kr}, Zugwechsel in ms:`, dauer.join(' '));
    if (kr === 1) { await p.getByRole('button', { name: /^Nächste Kampfrunde/ }).click(); await warteBis(async () => (await party('kampf')).kr === 2, 'KR 2'); }
  }
});

test('Karte: acht Marker auf einmal, alle sehen alle', async () => {
  await reiter(M, 'Karte');
  await M.page.getByPlaceholder('z. B. Lichtung am Bach').fill('Großkarte');
  await M.page.getByRole('button', { name: 'Karte erstellen und teilen' }).click();
  await warteBis(async () => (await party('karte'))?.aktiv, 'Karte');
  for (const g of S) { await reiter(g, 'Karte'); await g.page.locator('.hex-svg').waitFor(); await g.page.locator('.hex-modi button', { hasText: 'Marker' }).click(); await g.page.locator('.hex-svg').scrollIntoViewIfNeeded(); }
  await zeit('acht Marker', async () => {
    await Promise.all(S.map(async (g, i) => {
      const [x, y] = await g.page.evaluate(([c, r]) => { const el = document.querySelector('.hex-svg'), q = el.createSVGPoint(); q.x = Math.sqrt(3) * (c + 0.5 * (r & 1)); q.y = 1.5 * r; const z = q.matrixTransform(el.getScreenCTM()); return [z.x, z.y]; }, [10 + (i % 4), 8 + Math.floor(i / 4)]);
      await g.page.touchscreen.tap(x, y);
    }));
    await warteBis(async () => Object.keys((await party('kartemarker')) ?? {}).length === 8, 'acht Marker beim Server');
    await Promise.all([M, ...S].map((g) => warteBis(async () => (await g.page.locator('.hex-token.held').count()) === 8, `acht Marker bei ${g.name}`)));
  });
  await S[0].foto('6-karte');
  await blick(S[0], 's-karte');
  await blick(M, 'm-karte');
  await blick(S[1], 's-karte2');
  console.log('# insgesamt empfangen je Gerät (KB):', [M, ...S].map((g) => Math.round(g.bytes / 1024)).join(' '));
});

test('Keine Fehler auf allen neun Geräten', () => { assert.deepEqual([M, ...S].flatMap((g) => g.fehler), []); });
