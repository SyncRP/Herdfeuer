// Browser-Hilfen für die Online-Tests: gebaute App ausliefern, Geräte (Browser-Kontexte) öffnen.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, devices } from 'playwright';
import { APP_KONFIG } from './hilfe.mjs';

const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..');
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };

export async function appStarten() {
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const datei = path.join(WURZEL, p);
    if (!datei.startsWith(WURZEL) || !fs.existsSync(datei) || fs.statSync(datei).isDirectory()) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': TYPEN[path.extname(datei)] ?? 'application/octet-stream' });
    fs.createReadStream(datei).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch();
  const url = `http://localhost:${server.address().port}/?test`;
  return {
    url,
    browser,
    /** Neues Gerät mit eingetragenem Server (Emulator). Fehler der Seite landen in geraet.fehler. */
    async geraet(name, dunkel = false) {
      // HANDY='Pixel 6' stellt ein Handy nach: Größe, Pixeldichte, Android-Kennung, Fingertipp statt Mausklick
      const handy = process.env.HANDY ? devices[process.env.HANDY] : null;
      const ctx = await browser.newContext(handy ? { ...handy, colorScheme: dunkel ? 'dark' : 'light', serviceWorkers: 'block' } : { viewport: { width: 390, height: 844 }, deviceScaleFactor: +(process.env.FOTO_SKALA || 1), colorScheme: dunkel ? 'dark' : 'light', serviceWorkers: 'block' });
      await ctx.addInitScript((k) => {
        if (!localStorage.getItem('dsa41.firebase')) localStorage.setItem('dsa41.firebase', JSON.stringify(k));
      }, APP_KONFIG);
      const page = await ctx.newPage();
      if (handy) {
        const L = Object.getPrototypeOf(page.locator('body'));
        L.klick ??= L.click;
        L.click = function (o = {}) { return o.button || o.clickCount || o.delay ? this.klick(o) : this.tap(o); };
      }
      const fehler = [];
      page.on('pageerror', (e) => fehler.push(`${name}: ${e}`));
      // Rückfragen der App bestätigen, wenn der Test sie nicht selbst beantwortet
      page.on('dialog', (d) => setTimeout(() => d.accept().catch(() => {}), 0));
      return { name, ctx, page, fehler, foto: (n) => page.screenshot({ path: `test-results/online-${name}-${n}.png`, fullPage: true }) };
    },
    async beenden() {
      await browser.close();
      server.close();
    },
  };
}

/** Wartet, bis eine Bedingung im Emulator erfüllt ist (Live-Abgleich braucht einen Moment). */
export async function warteBis(fn, text = 'Bedingung', ms = 15000) {
  const ende = Date.now() + ms;
  let letzt;
  while (Date.now() < ende) {
    try {
      letzt = await fn();
      if (letzt) return letzt;
    } catch (e) {
      letzt = e;
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Zeitüberschreitung: ${text} (zuletzt: ${letzt instanceof Error ? letzt.message : JSON.stringify(letzt)})`);
}
