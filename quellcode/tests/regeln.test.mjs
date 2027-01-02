// Regeltests für Herdfeuer: startet die gebaute App im Browser und prüft Rechenwerte.
// Aufruf: cd quellcode && npm run build && npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
let server, browser, page, port;

before(async () => {
  server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const datei = path.join(WURZEL, p);
    if (!datei.startsWith(WURZEL) || !fs.existsSync(datei)) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': TYPEN[path.extname(datei)] ?? 'application/octet-stream' });
    fs.createReadStream(datei).pipe(res);
  });
  await new Promise((r) => server.listen(0, r));
  port = server.address().port;
  browser = await chromium.launch();
  page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(String(e)));
  await page.goto(`http://localhost:${port}/?test`);
  await page.getByText('Als Spieler').click();
  await page.getByText('Neu erschaffen (Assistent)').click();
  await page.waitForTimeout(500);
  assert.deepEqual(fehler, []);
});
after(async () => {
  await browser?.close();
  server?.close();
});

// Testheld: Mittelländer, alle Eigenschaften 13
const held = (extra = '') =>
  page.evaluate(`(async () => {
    const h = JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0];
    h.rasse = 'Mittelländer'; h.kultur = 'Mittelreich'; h.profession = 'Standard-Krieger';
    for (const k of Object.keys(h.eig)) h.eig[k].start = 13;
    h.wunden = [0,0,0,0,0,0,0,0];
    ${extra}
    return h;
  })()`);
const rechne = (h) => page.evaluate((h) => { const w = __herdfeuer.berechneWerte(h); return { eig: w.eig, probe: w.probe, lepMax: w.lepMax, aupMax: w.aupMax, mr: w.mr, iniBasis: w.iniBasis, atBasis: w.atBasis, paBasis: w.paBasis, fkBasis: w.fkBasis, ws: w.ws }; }, h);

test('Basiswerte nach DSA 4.1 (Mittelländer, alle Eigenschaften 13)', async () => {
  const w = await rechne(await held());
  assert.equal(w.lepMax, 32, 'LeP = (KO+KO+KK)/2 + 10, Krieger +2 (WdH S. 103)');
  assert.equal(w.aupMax, 33, 'AuP = (MU+KO+GE)/2 + 10, Krieger +3 (WdH S. 103)');
  assert.equal(w.mr, 4, 'MR = (MU+KL+KO)/5 − 4');
  assert.equal(w.iniBasis, 10, 'INI = (2·MU+IN+GE)/5');
  assert.equal(w.atBasis, 8, 'AT = (MU+GE+KK)/5');
  assert.equal(w.paBasis, 8, 'PA = (IN+GE+KK)/5');
  assert.equal(w.fkBasis, 8, 'FK = (IN+FF+KK)/5');
  assert.equal(w.ws, 7, 'WS = KO/2 gerundet (WdS S. 58: KO 13 → 7)');
});

test('Kopfwunde senkt MU, KL und IN für Proben um 2', async () => {
  const w = await rechne(await held(`h.opt.Wunden = true; h.wunden[0] = 1;`));
  for (const k of ['MU', 'KL', 'IN']) assert.equal(w.probe[k], 11, k);
  assert.equal(w.probe.KO, 13);
});

test('Ohne Optionalregel Wunden wirken Wunden nicht', async () => {
  const w = await rechne(await held(`h.opt.Wunden = false; h.wunden[0] = 2;`));
  assert.equal(w.probe.MU, 13);
});

test('Dreifach-1 gelingt immer, Dreifach-20 ist ein Patzer', async () => {
  const h = await held(`h.talente['Klettern'] = { taw: 0 };`);
  const r = await page.evaluate((h) => {
    const w = __herdfeuer.berechneWerte(h);
    const eins = __herdfeuer.talentProbe(h, w, 'Klettern', { mod: 0 }, () => 0);
    const zwanzig = __herdfeuer.talentProbe(h, w, 'Klettern', { mod: 0 }, () => 0.999);
    return [eins.ok, __herdfeuer.wurfArt(eins), zwanzig.ok, __herdfeuer.wurfArt(zwanzig)];
  }, h);
  assert.deepEqual(r, [true, 'krit', false, 'patzer']);
});

test('Eigenschaftsprobe nennt Wunden im Rechenweg', async () => {
  const h = await held(`h.opt.Wunden = true; h.wunden[0] = 1;`);
  const schritte = await page.evaluate((h) => {
    const w = __herdfeuer.berechneWerte(h);
    return __herdfeuer.eigenschaftsProbe(h, w, 'KL', { mod: 0 }, () => 0.2).schritte.map((s) => s.text ?? s[0] ?? JSON.stringify(s));
  }, h);
  assert.ok(schritte.some((s) => String(s).includes('Wunde Kopf')), schritte.join(' | '));
});

test('INI-Wurf: benannte Bestandteile ergeben die Summe', async () => {
  const h = await held(`h.sf['Kampfreflexe'] = { bez: 'AP' };`);
  const r = await page.evaluate((h) => __herdfeuer.initiativeWurf(h, null, () => 0.5), h);
  const text = JSON.stringify(r.schritte);
  assert.ok(text.includes('SF Kampfreflexe'), text);
  assert.ok(/= Initiative/.test(text));
});

test('Klassen werden an Profession und Gottheit erkannt', async () => {
  const r = await page.evaluate(() => {
    const k = (p, w = {}) => __herdfeuer.heldKlasse({ profession: p, liturgiekenntnis: {} }, w);
    return [k('Streuner'), k('Ferkina-Stammeskrieger'), k('Gaukler'), k('Bannstrahler'), k('Söldner'),
      __herdfeuer.heldKlasse({ profession: 'Geweihter des Praios', liturgiekenntnis: {} }, { geweiht: true })];
  });
  assert.deepEqual(r, ['streuner', 'barbar', 'gaukler', 'paladin', 'krieger', 'geweiht_praios']);
});

test('Party-Regeln: Abweichungen werden erkannt und übernommen', async () => {
  const h = await held(`h.opt.Wunden = true; h.opt.BF = true;`);
  const r = await page.evaluate((h) => {
    const regeln = { opt: { Wunden: false, BF: true }, t: 1 };
    const vorher = __herdfeuer.regelDiff(h, regeln).map((e) => e.key);
    __herdfeuer.regelAnwenden(h, regeln);
    return [vorher, __herdfeuer.regelDiff(h, regeln).length];
  }, h);
  assert.deepEqual(r, [['Wunden'], 0]);
});

test('Tränke nach Wege der Alchimie: Qualitäten, Inventar, Wunden, Fehlschlag', async () => {
  const h = await held(`h.energie.lep = 5; h.wunden = [0,0,2,0,0,0,0,0]; h.verw.inventar.push({ id: 'tr1', name: 'Heiltrank Stufe D (3W6+6 = 9-24 HP)', anzahl: 2, gewicht: 0, wert: 0 });`);
  const r = await page.evaluate((h) => {
    const H = __herdfeuer;
    const t = H.trankAusName('Zaubertrank Stufe C (2W6+4 = 6-16 Mana)');
    const d = H.trankTrinken(h, { typ: 'heil', qual: 'D', invId: 'tr1' }, () => 0);   // 3+6 = 9 LeP → 1 Wunde
    const m = H.trankTrinken(h, { typ: 'heil', qual: 'M' }, () => 0);                 // 2 SP
    const f = H.trankTrinken(h, { typ: 'heil', qual: 'F' }, () => 0.999);            // 18+25, über Max
    const lepMax = H.berechneWerte(h).lepMax;
    const frei = H.trankTrinken(h, { formel: '1W6+1', ziel: 'lep' }, () => 0);
    return [H.wuerfelFormel('2W6+4'), t.typ, t.qual, d.h.energie.lep, d.h.wunden[2],
      d.h.verw.inventar.find((i) => i.id === 'tr1').anzahl, m.h.energie.lep, f.h.energie.lep === 5 + 43 && 48 > lepMax, frei.h.energie.lep];
  }, h);
  assert.deepEqual(r, [{ n: 2, s: 6, mod: 4 }, 'zauber', 'C', 14, 1, 1, 3, true, 7]);
});

test('Erschaffung: Steigern bucht Talent-AP, Abschluss füllt Energien, Spezialisierungskosten', async () => {
  const h = await held(`h.energie.lep = 3; h.energie.aup = 1;`);
  const r = await page.evaluate((h) => {
    const H = __herdfeuer;
    const vorher = H.berechneWerte(h);
    const frei0 = (vorher.startwert.KL + vorher.startwert.IN) * 20 - h.ap.ausgegeben;
    const s = H.steigerPlan(h, 'tal', 'Athletik');
    const fertig = H.erschaffungAbschliessen(h).h;
    return [s.kosten > 0, s.frei === frei0 - s.kosten, fertig.energie.lep, fertig.energie.aup, H.spezKosten('B', 0), H.spezKosten('B', 1), H.spezKosten('D', 0)];
  }, h);
  assert.deepEqual(r, [true, true, null, null, 40, 80, 80]);
});

test('WdS S. 58/63/109: Wundschwelle gerundet, GS durch Wunden, Finte-Grenzen', async () => {
  const h = await held(`h.opt.Wunden = true; h.opt.Zonen = true;`);
  const r = await page.evaluate((h) => {
    const H = __herdfeuer;
    const w = (tp) => H.schadenNehmen(h, { tp, rsAbziehen: false, zone: 7, tpA: false }, () => 0.5).wunden;
    const bein = structuredClone(h); bein.wunden = [0,0,0,0,0,1,0,0];
    const gs0 = H.berechneWerte(h).gs, gs1 = H.berechneWerte(bein).gs;
    return [w(7), w(8), w(13), w(14), w(20), w(21), gs0 - gs1];
  }, h);
  assert.deepEqual(r, [0, 1, 1, 2, 2, 3, 1]);
});

test('1.34 WdS: Sicht-Vorteile, Kampf im Wasser, Ausweichen-Boni, Fernkampf, Patzer', async () => {
  const h = await held(`h.talente['Akrobatik'] = { taw: 15 };`);
  const r = await page.evaluate((h) => {
    const H = __herdfeuer;
    const k = (mod) => { const x = structuredClone(h); mod(x); return H.kampfSituation(x); };
    const mond = (x) => { x.kampf.ks.sicht = 'Mondlicht'; };
    const ohne = k(mond).at, daem = k((x) => { mond(x); x.vn['Dämmerungssicht'] = {}; }).at,
      blind = k((x) => { x.kampf.ks.sicht = 'Sternenlicht'; x.vn['Nachtblind'] = {}; }).at,
      nacht = k((x) => { x.kampf.ks.sicht = 'Dunkelheit'; x.vn['Nachtsicht'] = {}; }).at,
      wasser = k((x) => { x.kampf.ks.wasser = 'schultertief'; x.sf['Kampf im Wasser'] = {}; }).pa;
    const aw = H.awBoni(h).reduce((s, x) => s + x[1], 0);
    const flink = structuredClone(h); flink.vn.Flink = {};
    const f = (mod) => { const x = structuredClone(h); mod(x.kampf.fkm); return H.fkMod(x); };
    const basis = f(() => {}), nebel = f((m) => { m.sicht = 'Nebel (+4)'; }) - basis,
      unbew = f((m) => { m.bew = 'unbeweglich / fest montiert (−4)'; }) - basis,
      tuem = f((m) => { m.getuemmel = 'Nahkampf/Stangen (+3 je Kämpfer)'; m.kaempfer = 2; }) - basis,
      uw = f((m) => { m.wasser = 'unter Wasser (+3)'; }) - basis;
    const p = H.patzer('NK', () => 0, h, true);
    return [ohne, daem, blind, nacht, wasser, aw, H.awBoni(flink).reduce((s, x) => s + x[1], 0), nebel, unbew, tuem, uw, /12/.test(p)];
  }, h);
  assert.deepEqual(r, [3, 2, 8, 2, 3, 2, 3, 4, -4, 6, 3, true]);
});

test('1.34 WdZ/LC/WdG: Regeneration, Repräsentation, Zauberdaten, Mirakelprobe', async () => {
  const h = await held(`h.magiebegabt = true; h.eig.KL.start = 15; h.zauber['Ecliptifactus Schattenkraft'] = { zfw: 5, rep: 'Elf' }; h.zauber['Attributo'] = { zfw: 5 };`);
  const r = await page.evaluate((h) => {
    const H = __herdfeuer;
    const m = structuredClone(h); m.sf['Meisterliche Regeneration'] = {}; m.sf['Regeneration II'] = {}; m.sf['Regeneration I'] = {}; m.energie.asp = 0; m.magie.reps = ['Mag'];
    const n = H.nachtruhe(m, { umst: 0, stunden: 8 }, () => 0.999).erg.schritte.map((s) => s.text);
    const kr = H.nachtruhe(m, { umst: 0, stunden: 8, krank: true }, () => 0).erg.text;
    const g = structuredClone(h); g.magie.reps = ['Mag'];
    const st = H.steigerInfo(g, 'zau', 'Ecliptifactus Schattenkraft');
    let fehler = '';
    try { H.zauberProbe(g, H.berechneWerte(g), 'Ecliptifactus Schattenkraft', { mod: 0, spontan: { schritte: [], erschw: 0 } }); } catch (e) { fehler = e.message; }
    const at = H.zauberProbe(h, H.berechneWerte(h), 'Attributo', { mod: 0, attrEig: 'KK' }, () => 0.3);
    const z = H.zauber('Ecliptifactus Schattenkraft');
    const s = { z() {} };
    const mir = H.probe3W20(['MU','IN','CH'], [5,5,5], 0, 0, s, () => 0.999, true);
    return [n.some((t) => /Meisterliche Regeneration \(KL\/3\)/.test(t)), n.some((t) => /ersetzt/.test(t)), /LeP \+0/.test(kr), st.vorschlag, st.max, /Matrixverständnis/.test(fehler), at.titel, z.probe.join('/') + z.spalte, mir.ok === false && !/PATZER/.test(mir.text)];
  }, h);
  assert.deepEqual(r, [true, true, true, 2, 13, true, 'Zauber Attributo (KL/CH/KK)', 'MU/KL/KOD', true]);
});

test('1.35 Nachträgliche Magiebegabung und Spätweihe', async () => {
  const h = await held(`h.ers.fertig = true; h.ap.gesamt = 3000; h.ap.ausgegeben = 0; h.magiebegabt = false; h.geweiht = false;`);
  const r = await page.evaluate((h) => {
    const H = __herdfeuer;
    const vor = H.berechneWerte(h);
    const m = H.spaetBegabung(h, { art: 'magie', typ: 'Halbzauberer', modus: 'meister', grund: 'Splitter' });
    const w = H.berechneWerte(m.h);
    const v = H.spaetBegabung(h, { art: 'magie', typ: 'Vollzauberer', modus: 'ap' });
    const s = H.spaetBegabung(m.h, { art: 'weihe', typ: 'alveranisch', modus: 'ap', gottheit: 'Rondra' });
    const ws = H.berechneWerte(s.h);
    let f = ''; try { H.spaetBegabung(s.h, { art: 'weihe', typ: 'alveranisch', modus: 'ap', gottheit: 'Praios' }); } catch (e) { f = e.message; }
    return [vor.aspMax, w.aspMax, w.mr - vor.mr, m.kosten, v.kosten, s.kosten, ws.kapMax, s.h.liturgiekenntnis.taw, ws.mr - vor.mr, /bereits geweiht/.test(f)];
  }, h);
  // (13+13+13)/2 = 19,5 → 20; +6 = 26
  assert.deepEqual(r, [0, 26, 1, 0, 1000, 1500, 24, 3, 2, true]);
});

test('1.36 Bild nur nach Profession: AsP/KaP ändern es nicht, Unbekanntes → Handwerker', async () => {
  const r = await page.evaluate(() => {
    const k = (p, w = {}) => __herdfeuer.heldKlasse({ profession: p, liturgiekenntnis: {} }, w);
    return [k('Jäger', { magiebegabt: true, geweiht: true }), k('Bettelmönch'), k('Söldner', { geweiht: true }), k('Bannakademie Fasar')];
  });
  assert.deepEqual(r, ['jaeger', 'handwerker', 'krieger', 'daemonen']);
});

test('1.37 Geteilte Bilder: Sichtbarkeit nach Empfängern; Efferd/Rondra-Bilder', async () => {
  const r = await page.evaluate(() => {
    const H = __herdfeuer;
    const d = { bilder: { a: { t: 1, daten: 'data:x', an: null }, b: { t: 2, daten: 'data:y', an: ['h1'] }, c: { t: 3, daten: 'data:z', an: ['h2'] } } };
    const ids = (s) => H.sichtbareBilder(d, s).map((e) => e[0]).join('');
    const k = (p) => H.heldKlasse({ profession: p, liturgiekenntnis: {} }, {});
    return [ids({ rolle: 'spieler', heldId: 'h1' }), ids({ rolle: 'meister' }), k('Geweihte der Rondra'), k('Geweihter des Efferd')];
  });
  assert.deepEqual(r, ['ba', 'cba', 'geweiht_rondra', 'geweiht_efferd']);
});

test('1.37.1 Party-Daten von Firebase ohne leere Listen werden ergänzt', async () => {
  const r = await page.evaluate(() => {
    const d = __herdfeuer.partyNorm({ mitglieder: { a: { held: 'X' } }, belohnungen: { a: { b1: { ap: 5 } } }, bilder: { x: { daten: 'd' } } });
    return [d.mitglieder.a.zustaende.length, d.belohnungen.a.b1.items.length, d.bilder.x.an];
  });
  assert.deepEqual(r, [0, 0, null]);
});

test('1.38 Meister: Zugreihenfolge, Gegnertreffer, angeforderte Probe, Werte', async () => {
  const h = await held(`h.talente['Sinnenschärfe'] = { taw: 7 };`);
  const r = await page.evaluate((h) => {
    const H = __herdfeuer;
    const reihe = H.kampfReihe({ a: { held: 'Alrik', ini: 12 }, b: { held: 'Bo', ini: null } }, { gegner: { g1: { name: 'Ork', ini: 14, lepMax: 30 }, g2: { name: 'Tot', ini: 20, aus: true } } }).map((e) => e.name).join(',');
    const t = H.gegnerTreffer({ lepMax: 30, rs: 2, ws: 6 }, 15);
    const p = H.anfrageWuerfeln(h, { art: 'Talent', name: 'Sinnenschärfe', mod: 0 }, () => 0);
    const d = H.heldDetails(h);
    return [reihe, t.lep, t.wunden, p.ok, d.talente.some((e) => /Sinnenschärfe 7/.test(e))];
  }, h);
  assert.deepEqual(r, ['Ork,Alrik', 17, 2, true, true]);
});

test('1.39 Zug beenden, NSC, Meisterschirm', async () => {
  const r = await page.evaluate(() => {
    const H = __herdfeuer;
    const mit = { a: { held: 'Alrik', ini: 12 } }, k = { aktiv: true, kr: 1, dran: 'g1', gegner: { g1: { name: 'Ork', ini: 14, lepMax: 20 } } };
    const n1 = H.zugNaechster(mit, k), n2 = H.zugNaechster(mit, { ...k, dran: 'a' });
    let i = 0; const rnd = () => ((i = (i * 9301 + 49297) % 233280) / 233280);
    const nsc = H.nscErzeugen({ herkunft: 'Zwerge', geschlecht: 'w' }, rnd);
    return [n1.dran, n1.kr, n2.dran, n2.kr, nsc.herkunft, nsc.geschlecht, !!nsc.name, H.SCHIRM.length > 15];
  });
  assert.deepEqual(r, ['a', 1, 'g1', 2, 'Zwerge', 'weiblich', true, true]);
});

test('1.40 Import: Text, Helden-XML, Anlegen', async () => {
  const r = await page.evaluate(() => {
    const H = __herdfeuer;
    const t = H.impText('Name: Alrik\nMU 14 KL 12 IN 13 CH 11\nFF 10 GE 14 KO 15 KK 16\nKlettern 7\nSinnesschärfe 9\nEisern', 'PDF');
    const x = H.impXml('<helden><held name="Rona"><basis><geschlecht name="weiblich"/><rasse name="Thorwaler"/></basis><eigenschaften><eigenschaft name="Mut" value="14" mod="1"/></eigenschaften><talentliste><talent name="Klettern" value="6"/></talentliste></held></helden>');
    const h = H.heldAusImport(t);
    return [t.eig.KK, t.tal['Klettern'], t.tal['Sinnenschärfe'], !!t.vn['Eisern'], x.name, x.eig.MU, x.tal['Klettern'], h.eig.MU.start, h.talente['Klettern'].taw, h.ers.fertig];
  });
  assert.deepEqual(r, [16, 7, 9, true, 'Rona', 15, 6, 14, 7, true]);
});

test('1.41 Hexkarte, Notizen, Portraits', async () => {
  const r = await page.evaluate(() => {
    const H = __herdfeuer;
    const rund = [[0, 0], [3, 2], [4, 5], [7, 1]].every(([c, r]) => { const [x, y] = H.hexMitte(c, r); const [c2, r2] = H.hexAusPunkt(x + 0.3, y - 0.2); return c2 === c && r2 === r; });
    const clean = H.notizBereinigen('<div onclick="x()"><span style="color:red;position:fixed">A</span><script>bad()</script><img src=x onerror=y>B</div>');
    return [H.hexAbstand([0, 0], [3, 0]), H.hexAbstand([0, 0], [0, 2]), H.hexAbstand([2, 3], [2, 3]), H.hexAbstand([1, 1], [2, 2]), rund, clean, H.notizTextZuHtml('a<b\n\nc'),
      H.heldKlasse({ profession: 'Geweihte der Ifirn' }), H.heldKlasse({ profession: 'Geweihter des Boron' })];
  });
  assert.deepEqual(r, [3, 2, 0, 1, true, '<div><span style="color:red">A</span>B</div>', '<div>a&lt;b</div><div><br></div><div>c</div>', 'geweiht_firun', 'geweiht_boron']);
});

test('1.81: Prüfungs-Korrekturen (Doppel-1, angeforderte Proben mit SF, Bestiarium, Gegnerwunden)', async () => {
  const h = await held(`h.talente['Körperbeherrschung'] = { taw: 8 }; h.sf['Standfest (Talente)'] = {};`);
  const r = await page.evaluate((h) => {
    const H = __herdfeuer;
    const folge = (ws) => { let i = 0; return () => (ws[i++] - 0.5) / 20; };
    const sf = H.anfrageSfListe(h, { art: 'Talent', name: 'Körperbeherrschung' }).map((x) => x.name);
    const mit = H.anfrageWuerfeln(h, { art: 'Talent', name: 'Körperbeherrschung', mod: 0 }, folge([14, 14, 14]), false, { 'Standfest (Talente)': true });
    const ohne = H.anfrageWuerfeln(h, { art: 'Talent', name: 'Körperbeherrschung', mod: 0 }, folge([14, 14, 14]));
    const d1 = H.talentProbe(h, H.berechneWerte(h), 'Körperbeherrschung', { mod: 5 }, folge([1, 1, 20]));
    return [sf.includes('Standfest (Talente)'), mit.punkte > ohne.punkte, d1.ok, d1.punkte,
      JSON.stringify(H.wesenIni({ ini: '9+2W6' })), H.wesenRs('8 (Kopf) / 5 (Leib)'), H.wesenWs({ eigw: 'MU 10, KO 12, KK 9' }),
      H.gegnerWunden(12, 6), H.gegnerWunden(13, 6)];
  }, h);
  assert.deepEqual(r, [true, true, true, 8, '[9,"2W6"]', 5, 6, 1, 2]);
});

test('1.82 Hausentscheide: Wunden (Held = Gegner), eBE-Aufteilung, TP/KK, Rüstungsgewöhnung I', async () => {
  const h = await held(`h.opt.TPKK = true; h.opt.WM = true; h.kampf.talente['Schwerter'] = { taw: 10, at: 5 };
    h.kampf.nk = [{ id: 'w1', name: 'Testschwert', talent: 'Schwerter', tp: '1W6+4', tpkk: '16/3', fuehrung: '', wmAt: 0, wmPa: 0, ini: 0, gewicht: 0 }];
    h.sf['Rüstungsgewöhnung I'] = {};`);
  const r = await page.evaluate((h) => {
    const H = __herdfeuer;
    // Gegner mit WS 7 / KO 13 rechnet wie der Held: über 7 / 13 / 20
    const g = [7, 8, 13, 14, 20, 21].map((sp) => H.gegnerWunden(sp, 7, 13));
    const ohneKo = H.gegnerSchwellen(6, 0);
    // eBE 3 bei ungeradem Wert: AT −1, PA −2
    const nackt = H.kampftalentWerte(h, H.berechneWerte(h)).get('Schwerter');
    const r3 = structuredClone(h); r3.kampf.ruestung = [{ id: 'r1', name: 'Test', an: true, rs: [0,0,0,0,0,0,0,0], be: 5, gewicht: 0 }];
    const mit = H.kampftalentWerte(r3, H.berechneWerte(r3)).get('Schwerter');
    // TP/KK: KK 13 unter Schwelle 16, Stufe 3 → AT und PA je −1
    const w = H.nahkampfWerte(h, H.berechneWerte(h))[0];
    // Rüstungsgewöhnung I nur für die eingetragene Rüstung
    const rg = structuredClone(r3); rg.kampf.ruestung[0].be = 3;
    const ohneRg = H.berechneWerte(rg).beEff;
    rg.kampf.rg1Id = 'r1';
    const mitRg = H.berechneWerte(rg).beEff;
    rg.kampf.rg1Id = 'andere';
    const falscheRg = H.berechneWerte(rg).beEff;
    return [g, ohneKo, [nackt.at - mit.at, nackt.pa - mit.pa, mit.ebe], [w.tpkk, nackt.at - w.at, nackt.pa - w.pa], [ohneRg, mitRg, falscheRg]];
  }, h);
  assert.deepEqual(r[0], [0, 1, 1, 2, 2, 3], 'Gegner-Wunden wie beim Helden');
  assert.deepEqual(r[1], [6, 12, 18], 'ohne KO: 2×/3×WS');
  assert.deepEqual(r[2], [1, 2, 3], 'eBE 3 → AT −1, PA −2');
  assert.deepEqual(r[3], [-1, 1, 1], 'TP/KK unter Schwelle senkt AT und PA');
  assert.deepEqual(r[4], [3, 2, 3], 'Rüstungsgewöhnung I nur für eingetragene Rüstung');
});

test('1.83: Gegnerwunden mit Wirkung (AT/PA/INI −2, GS −1, kampfunfähig ≤ 5 LeP)', async () => {
  const r = await page.evaluate(() => {
    const H = __herdfeuer;
    const g = { name: 'Ork', lepMax: 30, lep: 30, at: 14, pa: 8, rs: 2, ws: 6, ko: 12, ini: 12 };
    const t = H.gegnerTreffer(g, 16);           // 14 SP: über KO 12 → 2 Wunden
    const f = H.gegnerEffektiv(t);
    const schwach = H.gegnerEffektiv({ ...g, lep: 5 });
    const reihe = H.kampfReihe({}, { gegner: { a: t, b: { name: 'Goblin', ini: 10 } } }).map((x) => x.name + ':' + x.ini);
    return [t._sp, t.wunden, f.at, f.pa, f.ini, f.gsMod, f.kampfunfaehig, schwach.kampfunfaehig, reihe];
  });
  assert.deepEqual(r, [14, 2, 10, 4, 8, -2, false, true, ['Goblin:10', 'Ork:8']]);
});

test('1.86.1: Höhlenweg als Linienzug mit Eckstück wie Weg und Straße', async () => {
  const r = await page.evaluate(() => {
    const H = __herdfeuer, t = H.HEX_ZUEGE.hoehlenweg, s3 = Math.sqrt(3);
    const gerade = H.zugEcke(t, [[0, 0], [s3, 0], [2 * s3, 0]], 1);            // kein Knick
    const sanft = H.zugEcke(t, [[0, 0], [4 * s3, 0], [6 * s3, 6]], 1);          // 60° Richtungswechsel
    const scharf = H.zugEcke(t, [[0, 0], [4 * s3, 0], [2 * s3, 6]], 1);         // 120° Richtungswechsel
    const kurz = H.zugEcke(t, [[0, 0], [0.2, 0], [0.2, 0.2], [0.4, 0.2], [5, 5]], 2);        // zu kurz → Gehrung
    return [t.n, t.b / t.h, gerade, !!sanft?.m, !!scharf?.m, kurz];
  });
  assert.deepEqual(r, ['Höhlenweg', 0.6, null, true, true, null]);
});

test('1.89: Wundregeln im Bestiarium nach WdZ und ZBA', async () => {
  const r = await page.evaluate(() => {
    const H = __herdfeuer, w = (n) => H.WESEN.find((x) => x.n === n), g = (n) => H.wesenZuGegner(w(n));
    const regel = ['Shruuf', 'Geist der Luft', 'Irrlicht', 'Zombie', 'Skelett', 'Riesenamöbe', 'Adler (Berg-/Seeadler)', 'Grubenwurm (50 Jahre)', 'Ork (erfahren)', 'Steingolem (mittel)'].map((n) => n + ':' + H.wesenWundregel(w(n)));
    // Tier: Wunde nur über voller KO, Fernkampf über KO/2
    const auer = { ...g('Auerochse'), rs: 0 };                       // KO 18
    const tier = [H.gegnerTreffer(auer, 18)._w, H.gegnerTreffer(auer, 19)._w, H.gegnerTreffer(auer, 40)._w, H.gegnerTreffer(auer, 10, true, true)._w];
    // ohne feste KO: über ⅓ LeP (Grubenwurm 50 Jahre: LeP 35 → über 11,67)
    const wurm = { ...g('Grubenwurm (50 Jahre)'), rs: 0 };
    const drittel = [wurm.lepMax, H.gegnerTreffer(wurm, 11)._w, H.gegnerTreffer(wurm, 12)._w, H.gegnerTreffer(wurm, 30)._w];
    // keine Wunden, nicht kampfunfähig bei niedriger LE
    const shruuf = g('Shruuf');
    const keine = [H.gegnerTreffer({ ...shruuf, rs: 0 }, 45)._w, H.gegnerEffektiv({ ...shruuf, lep: 3 }).kampfunfaehig];
    const golem = [g('Steingolem (mittel)').ko, g('Steingolem (mittel)').ws, g('Ogerstatue').ws];
    const ini = [H.wesenIni(w('Nachtalp')).join('+'), H.wesenIni(w('Wilder Zwerg (Veteran)')).join('+'), H.wesenIni(w('Maraske (Maraskantarantel)')).join('+')];
    return { regel, tier, drittel, keine, golem, ini };
  });
  assert.deepEqual(r.regel, ['Shruuf:keine', 'Geist der Luft:keine', 'Irrlicht:keine', 'Zombie:keine', 'Skelett:held', 'Riesenamöbe:keine', 'Adler (Berg-/Seeadler):tier', 'Grubenwurm (50 Jahre):drittel', 'Ork (erfahren):drittel', 'Steingolem (mittel):held']);
  assert.deepEqual(r.tier, [0, 1, 1, 1], 'Tier: über KO 18 eine Wunde je Treffer, Fernkampf über KO/2');
  assert.deepEqual(r.drittel, [35, 0, 1, 1], 'ohne KO: über ⅓ LeP genau eine Wunde');
  assert.deepEqual(r.keine, [0, false], 'Dämon: keine Wunden, nicht kampfunfähig');
  assert.deepEqual(r.golem, [20, 10, 13], 'Golem: WS = halbe KO (WdZ 199)');
  assert.deepEqual(r.ini, ['25+1W6', '15+1W6', '7+1W6']);
});

test('1.90: Sicherung vor dem Update (lokal) beim ersten Start einer neuen Version', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  const fehler = [];
  p.on('pageerror', (e) => fehler.push(String(e)));
  await p.goto(`http://localhost:${port}/?test`);
  const held = [{ id: 'h-alt', name: 'Alrik Altstand', ers: { fertig: true } }];
  await p.evaluate((h) => {
    localStorage.setItem('dsa41.helden.v1', JSON.stringify(h));
    localStorage.setItem('dsa41.version.lauf', '1.0.0');
  }, held);
  await p.reload();
  await p.waitForFunction(async () => (await globalThis.__herdfeuer.sicherungenListe()).some((s) => String(s.art).startsWith('vor Update')));
  const r = await p.evaluate(async () => ({
    lauf: localStorage.getItem('dsa41.version.lauf'),
    b: globalThis.__herdfeuer.updateSicherungLesen(),
    liste: (await globalThis.__herdfeuer.sicherungenListe()).map((s) => ({ art: s.art, namen: s.namen })),
  }));
  assert.notEqual(r.lauf, '1.0.0');
  assert.equal(r.b.von, '1.0.0');
  assert.equal(r.b.nach, r.lauf);
  assert.equal(r.b.inListe, true);
  const s = r.liste.find((x) => x.art.startsWith('vor Update'));
  assert.equal(s.art, `vor Update 1.0.0 → ${r.lauf}`);
  assert.deepEqual(s.namen, ['Alrik Altstand']);
  // Zweiter Start derselben Version: keine weitere Sicherung
  await p.reload();
  await p.waitForTimeout(400);
  const n = await p.evaluate(async () => (await globalThis.__herdfeuer.sicherungenListe()).filter((s) => String(s.art).startsWith('vor Update')).length);
  assert.equal(n, 1);
  assert.deepEqual(fehler, []);
  await ctx.close();
});

test('1.91: Rückfragen nach dem Einlesen – offene Schritte und Werte vom Bogen', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const imp = { name: 'Imp', quelle: 'Test', geschlecht: '', rasse: 'Mittelländer', kultur: 'Gibtsnicht', profession: '', eig: { MU: 12, KL: 12, IN: 12, CH: 12, FF: 12, GE: 12, KO: 12, KK: 12 }, lep: 40, asp: null, kap: null, mr: null, ap: 1000, tal: {}, kt: {}, zau: {}, vn: { 'Astrale Regeneration': { stufe: 2 }, 'Begabung für [Talent]': true }, sf: {}, hinweise: [] };
    const h = H.heldAusImport(imp);
    const offen1 = H.importOffen(h);
    const lepVorher = H.berechneWerte(h).lepMax;
    h.kultur = 'Mittelreich';
    h.zukauf.lep = 0;
    H.impWerteAngleichen(h);
    return { offen1, lepVorher, lepNachher: H.berechneWerte(h).lepMax, stufe: h.vn['Astrale Regeneration'].stufe, kultur: h.kultur, gelesen: h.ers.imp.gelesen.kultur, offen2: H.importOffen({ ...h, ers: { ...h.ers, imp: { ...h.ers.imp, erledigt: { herkunft: true, grund: true, details: true, waffen: true, werte: true } } } }) };
  });
  assert.equal(r.lepVorher, 40, 'LeP vom Bogen über Zukauf');
  assert.equal(r.lepNachher, 40, 'nach geänderter Kultur wieder an den Bogen angeglichen');
  assert.deepEqual(r.offen1, ['herkunft', 'grund', 'details', 'waffen', 'werte']);
  assert.equal(r.stufe, 2, 'Stufe aus der Datei übernommen');
  assert.equal(r.gelesen, 'Gibtsnicht');
  assert.deepEqual(r.offen2, []);
});

test('1.91.1: Talentspezialisierung im Einlese-Assistenten (ab TaW 7)', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const imp = { name: 'Spez', quelle: 'Test', rasse: 'Mittelländer', kultur: 'Mittelreich', profession: '', eig: {}, lep: null, asp: null, kap: null, mr: null, ap: null, tal: { Athletik: 9, Klettern: 3 }, kt: {}, zau: {}, vn: {}, sf: {}, hinweise: [] };
    const h = H.heldAusImport(imp);
    h.geschlecht = 'weiblich'; h.so = '7'; h.ers.mutter = 'Garethi'; h.alter = '20';
    return { offen: H.importOffen(h) };
  });
  assert.deepEqual(r.offen, ['herkunft', 'details', 'waffen'], 'Talent mit TaW 9 öffnet den Schritt „Stufen und Details“');
});

test('1.92: Waffen und Rüstungen einlesen (Excel, Text, XML)', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const xl = H.impTabellen([{ name: 'Kampf', zeilen: [
      ['Name', 'Alrik'],
      [],
      ['Waffe', 'Talent', 'TP', 'TP/KK', 'INI', 'WM', 'BF'],
      ['Langschwert', 'Schwerter', '1W6+5', '12/4', 0, '0/0', 1],
      ['Ochsenherde-Spezial', 'Hiebwaffen', '2W6+1', '13/3', -1, '0/-1', 3],
      [],
      ['Rüstung', 'RS', 'BE'],
      ['Kettenhemd, ½ Arm', 3, 3],
      [],
      ['Talent', 'TaW'],
      ['Klettern', 5],
    ] }]);
    const tx = H.impText('Eigenschaften MU 12\nLangbogen 1W6+6\nDolch 1W6+1 12/5\nDolche 8\nLederharnisch', 'Foto');
    const xml = H.impXml('<helden><held name="X"><basis/><gegenstaende><gegenstand name="Säbel"/><gegenstand name="Kurzbogen"/><gegenstand name="Seil"/></gegenstaende><talentliste><talent name="Dolche" value="7"/></talentliste></held></helden>');
    const h = H.heldAusImport(xl);
    return { xlW: xl.waffen, xlR: xl.ruestung, xlTal: xl.tal, txW: tx.waffen, txR: tx.ruestung, txKt: tx.kt, xmlW: xml.waffen.map((w) => w.n + ':' + w.art), nk: h.kampf.nk.map((w) => [w.name, w.tp, w.tpkk, w.talent]), rue: h.kampf.ruestung.map((w) => [w.name, w.rs.join('/')]) };
  });
  assert.equal(r.xlW.length, 2, JSON.stringify(r.xlW));
  assert.equal(r.xlW[0].kat, '(Lang-)Schwert', 'Langschwert im Arsenal gefunden');
  assert.equal(r.xlW[0].tp, '1W6+5', 'Wert vom Bogen');
  assert.equal(r.xlW[1].kat, null, 'eigene Waffe ohne Katalog');
  assert.equal(r.xlW[1].tpkk, '13/3');
  assert.equal(r.xlR[0]?.kat, 'Kettenhemd, ½ Arm', JSON.stringify(r.xlR));
  assert.equal(r.xlTal.Klettern, 5, 'Talente nach der Waffentabelle werden weiter gelesen');
  assert.deepEqual(r.nk[0], ['Langschwert', '1W6+5', '12/4', 'Schwerter']);
  assert.equal(r.nk[1][1], '2W6+1');
  assert.deepEqual(r.txW.map((w) => [w.n, w.art, w.tp ?? null, w.tpkk ?? null]), [['Langbogen', 'fk', '1W6+6', null], ['Dolch', 'nk', '1W6+1', '12/5']], JSON.stringify(r.txW));
  assert.equal(r.txKt.Dolche?.taw, 8, 'Talent „Dolche“ bleibt Talent');
  assert.equal(r.txR[0]?.n, 'Lederharnisch', JSON.stringify(r.txR));
  assert.deepEqual(r.xmlW, ['Säbel:nk', 'Kurzbogen:fk']);
});

test('1.93: Zweite Profession – GP, AP-Bonus, Aktivierungen und Einlesen', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const pd = H.professionDaten;
    const namen = [...pd.keys()];
    const p1 = namen.find((n) => pd.get(n).gp > 0 && !pd.get(n).typ);
    const p2 = namen.find((n) => n !== p1 && pd.get(n).gp > 0 && !pd.get(n).typ);
    const basis = { profession: p1 };
    const breit = H.prof2Werte({ ...basis, prof2: { art: 'breit', name: p2 } });
    const vet = H.prof2Werte({ ...basis, prof2: { art: 'veteran' } });
    const frei = H.prof2Werte({ ...basis, prof2: { art: 'frei', name: p2, gp: 12, ap: 400 } });
    const keine = H.prof2Werte(basis);
    const xml = H.impXml(`<helden><held name="Z"><basis><ausbildung art="Hauptprofession" name="${p1}"/><ausbildung art="BGB" name="${p2}"/></basis></held></helden>`);
    const hx = H.heldAusImport(xml);
    const tx = H.impText(`Profession: ${p1}\nVorteile: Veteran, Zäher Hund`, 'Foto');
    const ht = H.heldAusImport(tx);
    return { g1: H.professionGP(p1), g2: H.professionGP(p2), variante: H.prof2Werte({ prof2: { art: 'breit', name: 'Unterhändler' } }).gp, breit, vet, frei, keine, hx: hx.prof2, ht: ht.prof2, p2 };
  });
  assert.equal(r.variante, 13, 'Legendensänger 4 + Unterhändler 2 + 7');
  assert.deepEqual(r.breit, { gp: r.g2 + 7, ap: (r.g2 + 7) * 50, akt: 8 });
  assert.deepEqual(r.vet, { gp: r.g1 + 3, ap: (r.g1 + 3) * 50, akt: 8 });
  assert.deepEqual(r.frei, { gp: 12, ap: 400, akt: 5 });
  assert.deepEqual(r.keine, { gp: 0, ap: 0, akt: 5 });
  assert.deepEqual(r.hx, { art: 'breit', name: r.p2 });
  assert.deepEqual(r.ht, { art: 'veteran' });
});

test('1.95: Vorgaben von Rasse und Kultur (WdH), verbilligte SF, Mindestwerte der Profession', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const h = H.neuerHeld('Test');
    h.rasse = 'Thorwaler'; h.kultur = 'Thorwal';
    H.rkpAnwenden(h);
    const vor = { jz: { ...h.vn['Jähzorn'] }, ab: { ...h.vn['Aberglaube'] }, kk: h.sf.Kulturkunde?.bez, gp: H.gpKonto(h) };
    h.vn['Jähzorn'].stufe = 8; // zwei Punkte über der Vorgabe bringen GP
    const jz8 = H.vnKosten(h, 'Jähzorn');
    // Wechsel der Rasse entfernt alte Vorgaben
    h.rasse = 'Zwerge (Erz-/Hügelzwerge)'; h.kultur = 'Erzzwerge'; H.rkpAnwenden(h);
    const zw = Object.keys(h.vn).filter((n) => h.vn[n].rkp).sort();
    // Auswahl „Herausragender Sinn“ bei Elfen
    const e = H.neuerHeld('Elf'); e.rasse = 'Auelfen'; e.kultur = 'Auelfische Sippe'; e.ers.rkpWahl = { 'Rasse:0': 2 }; H.rkpAnwenden(e);
    // verbilligte SF: Andergast – Geländekunde zum halben Preis
    const a = H.neuerHeld('A'); a.kultur = 'Andergast und Nostria';
    // Mindestwerte: Profession mit KO 13, KK 12
    const p = H.neuerHeld('P'); p.rasse = 'Mittelländer'; p.kultur = 'Mittelländische Städte'; p.profession = 'Söldnerin – Schweres Fußvolk'; H.mindestwerteSetzen(p);
    return { vor, jz8, zw, sinn: e.vn['Herausragender Sinn'], zechen: e.vn['Unfähigkeit für [Talent]']?.ziel, gel: H.sfAP(a, 'Geländekunde'), auf: H.sfAP(a, 'Aufmerksamkeit'), ko: p.eig.KO.start, kk: p.eig.KK.start, mu: p.eig.MU.start, g: H.herkunftVorgaben({ rasse: 'Zwerge (Erz-/Hügelzwerge)', ers: {} }) };
  });
  assert.deepEqual([r.vor.jz.stufe, r.vor.jz.rkpStufe, r.vor.jz.ausRKP, r.vor.jz.rkp], [6, 6, true, 'Rasse']);
  assert.deepEqual([r.vor.ab.stufe, r.vor.ab.rkp], [5, 'Kultur']);
  assert.equal(r.vor.kk, 'frei', 'Kulturkunde der eigenen Kultur automatisch');
  assert.ok(r.vor.gp.nachteile + r.vor.gp.schlecht === 0, 'Vorgaben bringen keine GP');
  assert.ok(r.jz8 < 0, 'nur Punkte über 6 zählen');
  assert.ok(r.zw.includes('Goldgier') && r.zw.includes('Zwergenwuchs') && r.zw.includes('Höhenangst') && !r.zw.includes('Jähzorn'));
  assert.deepEqual([r.sinn.stufe, r.sinn.ziel], [1, 'Sicht']);
  assert.equal(r.zechen, 'Zechen');
  assert.deepEqual([r.gel, r.auf], [75, 200]);
  assert.deepEqual([r.ko, r.kk, r.mu], [13, 12, 12], 'KO/KK der Waffengattung, MU der Grundprofession Söldner (WdH S. 116)');
  assert.deepEqual([r.g.groesse, r.g.gewicht], ['128+2W6', 80]);
});

test('1.94: Effekte mit Werten wirken auf Werte und Proben (mit Namen im Rechenweg)', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const h = H.neuerHeld('E'); h.rasse = 'Mittelländer'; for (const k of Object.keys(h.eig)) h.eig[k].start = 12;
    const vor = H.berechneWerte(h);
    h.kampf.effekte = [{ id: 'a', name: 'Axxeleratus', rest: 3, einheit: 'KR', mods: { pa: 2, ini: 3 } }];
    h.verw.zustaende.push({ id: 'z', name: 'Schnupfen', art: 'Krankheit', aktiv: true, rest: null, mods: { KL: -1, probe: -2 } });
    const nach = H.berechneWerte(h);
    let i = 0; const rnd = () => [0.45, 0.45, 0.45][i++ % 3];
    const p = H.eigenschaftsProbe(h, nach, 'KL', { mod: 0 }, rnd);
    return { pa: nach.paBasis - vor.paBasis, ini: nach.iniEff - vor.iniEff, kl: nach.eig.KL - vor.eig.KL, schritte: p.schritte.map((s) => s.text ?? s[0]).join(' | '), n: H.effektListe(h).length };
  });
  assert.deepEqual([r.pa, r.ini, r.kl, r.n], [2, 3, -1, 2]);
  assert.match(r.schritte, /Effekt Schnupfen/);
});

test('1.96: Vorgaben der Professionen (WdH) und Varianten als Zuschlag', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const h = H.neuerHeld('A'); h.rasse = 'Mittelländer'; h.kultur = 'Amazonenburg'; h.profession = 'Amazone'; H.rkpAnwenden(h);
    const a = H.neuerHeld('B'); a.profession = 'Akrobat'; H.rkpAnwenden(a);
    const k = H.professionVorgaben('Krieger aus Gareth');
    return { sf: Object.keys(h.sf).filter((n) => h.sf[n].rkp === 'Profession').sort(), bez: h.sf['Linkhand']?.bez, gpA: H.professionGP('Akrobat'), gpG: H.professionGP('Gaukler'), akrobat: Object.keys(a.sf).filter((n) => a.sf[n].rkp), kSf: (k?.sf ?? []).map((x) => x[0]), sfAP: H.sfAP(h, 'Finte'), gpKonto: H.gpKonto(h).sf };
  });
  assert.deepEqual(r.sf, ['Ausweichen I', 'Linkhand', 'Reiterkampf', 'Rüstungsgewöhnung I', 'Schildkampf I']);
  assert.equal(r.bez, 'frei');
  assert.equal(r.gpA, r.gpG + 4, 'Akrobat = Gaukler + 4 GP');
  assert.ok(r.akrobat.includes('Ausweichen I') && !r.akrobat.includes('Ausweichen II') && !r.akrobat.includes('Aufmerksamkeit'), 'Variante übernimmt SF der Grundprofession; Ausweichen II und Aufmerksamkeit sind laut WdH S. 137 nur verbilligt');
  assert.equal(r.sfAP, 100, 'Finte verbilligt bei Amazonen');
  assert.equal(r.gpKonto, 0, 'feste SF kosten keine GP');
});

test('1.97: Wirkung nach gelungenem Zauber – ZfP* eingesetzt, Schaden gewürfelt, Bonus als Effekt', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const h = H.neuerHeld('M'); for (const k of Object.keys(h.eig)) h.eig[k].start = 14;
    h.magiebegabt = true; h.zauber = { 'Fulminictus Donnerkeil': { zfw: 10 }, Psychostabilis: { zfw: 8 } };
    const w = H.berechneWerte(h);
    const f = H.zauberProbe(h, w, 'Fulminictus Donnerkeil', { mod: 0 }, () => 0.05);
    const p = H.zauberProbe(h, w, 'Psychostabilis', { mod: 0 }, () => 0.05);
    return { ok: f.ok, zfp: f.punkte, schaden: f.wirkung?.schaden, text: f.text, mods: p.wirkung?.mods, pz: p.punkte };
  });
  assert.ok(r.ok);
  assert.equal(r.schaden.length, 1);
  assert.equal(r.schaden[0].art, 'SP');
  assert.equal(r.schaden[0].wert, 2 + r.zfp, '2W6 (je 1 bei Wurf 0,05) + ZfP*');
  assert.match(r.text, /Wirkung: \d+ SP/);
  assert.deepEqual(r.mods, { mr: r.pz });
});

test('1.98: Waffenmeister nach WdS S. 190f. – Beispiel Langdolch (15 Punkte), TP/KK und Manöver', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const h = H.neuerHeld('W'); for (const k of Object.keys(h.eig)) h.eig[k].start = 14;
    h.sf.Waffenmeister = { bez: 'AP' };
    h.kampf.talente = { Dolche: { taw: 18 } };
    h.kampf.nk = [{ id: 'd', name: 'Langdolch', talent: 'Dolche', tp: '1W6+2', tpkk: '12/4', wmAt: 0, wmPa: -1, ini: 0, fuehrung: '', spez: true }];
    const ohne = H.nahkampfWerteH(h)[0];
    h.kampf.wms = { waffe: 'Langdolch', ini: 1, at: 0, pa: 0, tpkk: 1, manL: { 'Todesstoß': 3 }, zusatz: 'Wuchtschlag', man: 'Todesstoß:3', eig: [['GE', 18], ['KK', 14]] };
    const p = H.wmPunkte(h);
    const mit = H.nahkampfWerteH(h)[0];
    const v = H.wmVoraussetzungen(h, H.berechneWerte(h));
    // zu viel und unzulässig
    h.kampf.wms.at = 3; h.kampf.wms.manL = { 'Todesstoß': 4, 'Gezielter Stich': 3 };
    const q = H.wmPunkte(h);
    return { summe: p.summe, grenze: p.grenze, iniPlus: mit.ini - ohne.ini, tpkk: [ohne.tpkk, mit.tpkk], v: v.map(([t, ok]) => ok), q: q.grenze };
  });
  assert.equal(r.summe, 15, 'Dolch 2 + INI 3 + TP/KK 2 + Wuchtschlag 5 + Todesstoß 3');
  assert.deepEqual(r.grenze, []);
  assert.equal(r.iniPlus, 1);
  assert.ok(r.tpkk[1] >= r.tpkk[0], 'TP/KK-Schwelle sinkt');
  assert.ok(r.q.some((g) => /höchstens je 2/.test(g)) && r.q.some((g) => /Nur ein Manöver/.test(g)) && r.q.some((g) => /zu viel/.test(g)));
});

test('1.98.1: Waffenmeister – Reichweite +10 %, Entfernung aus Schritt, Ladezeit halbiert; Waffenmeister (Schild)', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const h = H.neuerHeld('S'); for (const k of Object.keys(h.eig)) h.eig[k].start = 14;
    h.kampf.fk = [{ id: 'a', name: 'Leichte Armbrust', talent: 'Armbrust', tp: '1W6+6', reichweiten: '10/15/25/40/60 (+1/0/0/0/-1)', ladezeit: '15' }];
    h.kampf.waffe = 'a';
    const ohne = H.fkReichweiten(h);
    h.kampf.fkm.schritt = 28;
    const iOhne = H.fkEntfIndex(h);
    h.sf.Waffenmeister = { bez: 'AP' };
    h.kampf.wms = { waffe: 'Leichte Armbrust', reich: 2, ladezeit: true, man: '' };
    const mit = H.fkReichweiten(h), iMit = H.fkEntfIndex(h), lz = H.fkLadezeit(h, h.kampf.fk[0]);
    const pa0 = H.schildPA(h); h.sf['Waffenmeister (Schild)'] = { bez: 'AP' }; const pa1 = H.schildPA(h);
    return { ohne, mit, iOhne, iMit, lz, pa: pa1 - pa0 };
  });
  assert.deepEqual(r.ohne, [10, 15, 25, 40, 60]);
  assert.deepEqual(r.mit, [12, 18, 30, 48, 72], '+20 %');
  assert.deepEqual([r.iOhne, r.iMit], [3, 2], '28 Schritt: ohne Bonus weit, mit Bonus mittel');
  assert.deepEqual([r.lz.n, r.lz.roh, r.lz.halb], [8, 15, true]);
  assert.equal(r.pa, 2);
});

test('1.98.2: Schadenszauber – Frigosphaero wie Ignisphaero (LC S. 124), Kosten mit LeP und Erschöpfung; Fulminictus kostet 1 AsP je SP', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const h = H.neuerHeld('M'); for (const k of Object.keys(h.eig)) h.eig[k].start = 14;
    h.magiebegabt = true; h.zauber = { Frigosphaero: { zfw: 10 }, 'Fulminictus Donnerkeil': { zfw: 10 }, Frigifaxius: { zfw: 6 } };
    const w = H.berechneWerte(h);
    const f = H.zauberProbe(h, w, 'Frigosphaero', { mod: 0 }, () => 0.05);
    const g = H.zauberProbe(h, w, 'Fulminictus Donnerkeil', { mod: 0 }, () => 0.05);
    const x = H.zauberProbe(h, w, 'Frigifaxius', { mod: 0 }, () => 0.05);
    return { f: { s: f.wirkung.schaden[0], k: f.wirkung.kosten, a: f.wirkung.abstand.length, n: !!f.wirkung.neben, zfp: f.punkte }, g: { s: g.wirkung.schaden[0].wert, asp: g.wirkung.kosten.asp }, x: { s: x.wirkung.schaden[0], asp: x.wirkung.kosten.asp } };
  });
  assert.equal(r.f.s.wert, 5 + Math.round(r.f.zfp / 2), '5W6 (je 1) + ZfP*/2');
  assert.deepEqual([r.f.k.asp, r.f.k.lep, r.f.k.ersch, r.f.a, r.f.n], [21, 1, 1, 5, true]);
  assert.equal(r.g.asp, r.g.s);
  assert.equal(r.x.s.ausdruck, '6W6'); assert.equal(r.x.asp, r.x.s.wert);
});

test('1.98.3: Hexengalle (AsP = SP), Schwarz und Rot (3 AsP je Stunde), Iribaars Hand und Tlalucs Odem nach LC', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const h = H.neuerHeld('M'); for (const k of Object.keys(h.eig)) h.eig[k].start = 14;
    h.magiebegabt = true; h.zauber = { Hexengalle: { zfw: 9 }, 'Schwarz und Rot': { zfw: 10 }, 'Iribaars Hand': { zfw: 8 }, 'Tlalucs Odem Pestgestank': { zfw: 8 } };
    const w = H.berechneWerte(h), p = (n) => H.zauberProbe(h, w, n, { mod: 0 }, () => 0.05).wirkung;
    const hg = p('Hexengalle'), sr = p('Schwarz und Rot'), ih = p('Iribaars Hand'), tl = p('Tlalucs Odem Pestgestank');
    return { hg: [hg.anzahl, hg.schaden[0].wert, hg.kosten.asp], sr: [sr.anzahl, sr.kosten.asp], ih: [ih.kosten.asp, ih.kosten.lep], tl: tl.kosten.asp };
  });
  assert.deepEqual(r.hg, [9, 9, 9], 'Vorgabe: ZfW AsP eingesetzt = SP = Kosten');
  assert.deepEqual(r.sr, [1, 3]);
  assert.deepEqual(r.ih, [13, 0], 'Bor-Kosten in Klammern zählen nicht');
  assert.equal(r.tl, 11);
});

test('1.101: Herkunft – Natürliche Waffen und RS (Orks), Weltfremd in Proben, Prinzipientreue als Nachteil (WdH)', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const h = H.neuerHeld('M'); h.rasse = 'Orks'; h.kultur = 'Auelfische Sippe';
    H.rkpAnwenden(h);
    const w = H.berechneWerte(h);
    const biss = h.kampf.nk.find((x) => x.natuerlich);
    const rs = H.ruestungWerte({ ...h.kampf, natRS: h.kampf.natRS });
    const mods = H.probenMods(h, 'Talentprobe', 'Etikette').map((x) => [x.label, x.wert]);
    return { vn: Object.keys(h.vn), biss: biss && [biss.name, biss.tp], natRS: h.kampf.natRS, grs: rs.grs, mods, weltfremd: h.vn.Weltfremd };
  });
  assert.deepEqual(r.biss, ['Biss (natürlich)', '1W6+1']);
  assert.equal(r.natRS, 1); assert.equal(r.grs, 1);
  assert.ok(r.vn.includes('Weltfremd') && r.weltfremd.stufe === 6);
  assert.ok(r.mods.some(([l, w]) => /^Weltfremd/.test(l) && w === -6));
});

test('1.101: Professionen – Feuerelementarist erbt Konzil und Standardmagier, Rondra-Geweihte (WdH)', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const h = H.neuerHeld('M'); h.rasse = 'Mittelländer'; h.kultur = 'Mittelländische Städte'; h.profession = 'Feuerelementarist (Magier, Drakonia)';
    H.rkpAnwenden(h);
    const g = H.neuerHeld('W'); g.rasse = 'Mittelländer'; g.kultur = 'Mittelländische Städte'; g.profession = 'Geweihte der Rondra';
    H.rkpAnwenden(g);
    const k = H.neuerHeld('M'); k.rasse = 'Mittelländer'; k.kultur = 'Mittelländische Städte'; k.profession = 'Halle der Metamorphosen zu Kuslik'; H.rkpAnwenden(k);
    return { k: Object.entries(k.sf).map(([n, x]) => n + (x.ziel ? ':' + x.ziel : '')), vn: Object.keys(h.vn), sf: Object.entries(h.sf).map(([k, x]) => k + (x.ziel ? ':' + x.ziel : '')), gvn: Object.keys(g.vn), gsf: Object.keys(g.sf) };
  });
  for (const n of ['Vollzauberer', 'Akademische Ausbildung (Magier)', 'Affinität zu Elementaren', 'Hitzeresistenz', 'Weltfremd']) assert.ok(r.vn.includes(n), n);
  assert.ok(r.sf.some((x) => x.startsWith('Repräsentation:Gildenmagie')));
  assert.ok(r.sf.includes('Merkmalskenntnis:Elementar (Feuer)'), r.sf.join());
  assert.ok(r.k.includes('Merkmalskenntnis:Eigenschaften') && r.k.includes('Merkmalskenntnis (2.):Form'), r.k.join());
  for (const n of ['Geweiht', 'Moralkodex', 'Akademische Ausbildung (Krieger)']) assert.ok(r.gvn.includes(n), n);
  assert.ok(r.gsf.includes('Karmalqueste') && r.gsf.includes('Wuchtschlag'));
});

test('1.102: Liturgiekenntnis, Rituale, Hauszauber, Dschinngeboren', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const g = H.neuerHeld('W'); g.rasse = 'Mittelländer'; g.kultur = 'Mittelländische Städte'; g.profession = 'Geweihte der Rondra'; H.rkpAnwenden(g);
    const m = H.neuerHeld('M'); m.rasse = 'Mittelländer'; m.kultur = 'Mittelländische Städte'; m.profession = 'Halle der Metamorphosen zu Kuslik'; H.rkpAnwenden(m);
    const s = H.neuerHeld('W'); s.rasse = 'Mittelländer'; s.kultur = 'Mittelländische Städte'; s.profession = 'Theaterzauberin'; H.rkpAnwenden(s);
    const d = H.neuerHeld('M'); d.vn.Dschinngeboren = { stufe: 0, ziel: 'Feuer' }; H.dschinnAnwenden(d);
    return { lk: g.liturgiekenntnis, rit: m.magie.rituale.map((x) => x.name), hz: m.magie.hauszauber, srk: s.magie.rk.map((x) => x.name + ':' + x.rkw), dvn: Object.keys(d.vn), dbeg: d.vn['Begabung für [Merkmal]']?.ziel };
  });
  assert.equal(r.lk.gottheit, 'Rondra'); assert.equal(r.lk.taw, 3);
  assert.ok(r.rit.includes('Bindung des Stabes'));
  assert.ok(r.hz.includes('Attributo') && r.hz.length === 7, r.hz.join());
  assert.ok(r.srk.includes('Ritualkenntnis (Scharlatan):3'), r.srk.join());
  for (const n of ['Viertelzauberer', 'Wahrer Name']) assert.ok(r.dvn.includes(n), n);
  assert.equal(r.dbeg, 'Elementar (Feuer)');
});

test('1.103: Herkunft – Wahl Verpflichtungen/Schulden, Hauszauber Andergast, Rafim Bey mit Bannkreisen', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const a = H.neuerHeld('M'); a.rasse = 'Mittelländer'; a.kultur = 'Mittelländische Städte'; a.profession = 'Kampfseminar Andergast'; H.rkpAnwenden(a);
    const b = H.neuerHeld('M'); b.rasse = 'Mittelländer'; b.kultur = 'Mittelländische Städte'; b.profession = 'Schüler des Rafim Bey'; H.rkpAnwenden(b);
    return { hz: a.magie.hauszauber, sf: Object.keys(b.sf) };
  });
  assert.equal(r.hz.length, 7);
  assert.ok(r.sf.includes('Bann- und Schutzkreis gegen Niedere Dämonen') && r.sf.includes('Invocatio Integra'), r.sf.join());
});

test('1.105: Zauberwirkungen – Axxeleratus, Armatrutz, Karnifilo, Attributo (LC)', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const h = H.neuerHeld('M');
    for (const k of ['MU', 'KL', 'IN', 'CH', 'FF', 'GE', 'KO', 'KK']) h.eig[k].start = 12;
    const vor = H.berechneWerte(h);
    const ax = H.katalogEffekt('Axxeleratus Blitzgeschwind', { p: 6, w: 10 });
    h.kampf.effekte = [{ id: 'a', name: ax.name, rest: 18, einheit: 'KR', mods: ax.mods, x2: ax.x2, sf: ax.sf, flags: ax.flags }];
    H.effekteNachfuehren(h);
    const nach = H.berechneWerte(h);
    const ar = H.katalogEffekt('Armatrutz', { p: 4, w: 9, x: 9 });
    const ka = H.katalogEffekt('Karnifilo Raserei', { p: 5, w: 8 });
    const h2 = H.neuerHeld('M'); for (const k of ['MU', 'KL', 'IN', 'CH', 'FF', 'GE', 'KO', 'KK']) h2.eig[k].start = 12;
    const v2 = H.berechneWerte(h2);
    h2.kampf.effekte = [{ id: 'k', name: ka.name, rest: 25, einheit: 'KR', mods: ka.mods, flags: ka.flags }];
    const n2 = H.berechneWerte(h2);
    const at = H.katalogEffekt('Attributo', { p: 9, w: 10, eig: 'GE' });
    return { vor, nach, sf: Object.keys(h.sf), ar: ar.mods, max: ar.maxWahl, atBas: [v2.atBasis, n2.atBasis, v2.paBasis, n2.paBasis, v2.lepMax, n2.lepMax], attr: at.mods };
  });
  assert.equal(r.nach.paBasis, r.vor.paBasis + 2);
  assert.equal(r.nach.ausweichen, r.vor.ausweichen + 4);
  assert.equal(r.nach.gs, r.vor.gs * 2);
  assert.ok(r.nach.iniBasis >= r.vor.iniBasis * 2 - 1);
  assert.ok(r.sf.includes('Schnellziehen') && r.sf.includes('Schnellladen (Bogen)') && r.sf.includes('Schnellladen (Armbrust)'));
  assert.equal(r.max, 5); assert.equal(r.ar.rs, 9 === 9 ? 9 : 0);
  assert.deepEqual(r.atBas, [r.atBas[0], r.atBas[0] + 5, r.atBas[2], r.atBas[2] - 5, r.atBas[4], r.atBas[4]]);
  assert.deepEqual(r.attr, { GE: 3 });
});

test('1.105.1: Rechenweg ohne „sonstige Anpassung“ (Axxeleratus INI ×2, Ausweichen) und Pfeiltypen (Arsenal S. 46–48)', async () => {
  const r = await page.evaluate(() => { try {
    const H = globalThis.__herdfeuer;
    const h = H.neuerHeld('S'); for (const k of Object.keys(h.eig)) h.eig[k].start = 14;
    h.kampf.talente.Bogen = { taw: 10, at: 10 };
    h.kampf.fk = [{ id: 'b', name: 'Kurzbogen', talent: 'Bogen', tp: '1W6+4', reichweiten: '5/15/25/40/60 (+1/+1/0/0/-1)', ladezeit: '2', munition: null }];
    h.kampf.waffe = 'b';
    const k = H.katalogEffekt('Axxeleratus Blitzgeschwind', { p: 6, w: 10 });
    h.kampf.effekte = [{ ...k, name: 'Axxeleratus Blitzgeschwind', rest: 18, einheit: 'KR' }];
    const w = H.berechneWerte(h);
    const ini = H.initiativeWurf(h, {}, () => 0);
    const opt = { mod: 0, man: 0, p: [], sf: {}, aw: { art: 0, fk: 0, nah: false } };
    const aw = H.kampfProbe(h, { ...opt, art: 'AW' }, () => 0.5);
    const z = (s) => s.schritte.filter(({ text: t }) => /sonstige|nicht zugeordnet/.test(t)).length;
    const rw0 = H.fkReichweiten(h);
    h.kampf.fk[0].geschoss = 'Brandpfeil / Brandbolzen';
    const rw1 = H.fkReichweiten(h);
    const fk = H.kampfProbe(h, { ...opt, art: 'AT', waffeId: 'b', talent: 'Bogen' }, () => 0.05);
    h.kampf.fk[0].geschoss = 'Sehnen- / Seilschneider';
    const sch = H.schadenWurf(h, { waffeId: 'b', talent: 'Bogen', entfTP: 0, fkTP: 0 }, { ausdruck: '1W6+4' }, () => 0.5);
    return { ini: z(ini), iniX2: ini.schritte.some(({ text: t }) => /INI-Basis ×2/.test(t)), aw: z(aw), awEff: aw.schritte.some(({ text: t }) => /Effekt Axxeleratus/.test(t)),
      rw0, rw1, brand: fk.schritte.filter(({ text: t }) => /Brand/.test(t)).map((x) => x.wert).join(), tpA: !!fk.schaden?.tpA,
      sehne: sch.schritte.filter(({ text: t }) => /Sehnen/.test(t)).length };
  } catch (e) { return { err: e.stack }; } });
  if (r.err) throw new Error(r.err);
  assert.equal(r.ini, 0); assert.ok(r.iniX2); assert.equal(r.aw, 0); assert.ok(r.awEff);
  assert.deepEqual(r.rw1, r.rw0.map((x) => Math.round(x / 2)), 'Brandpfeil: Reichweite halbiert');
  assert.equal(r.brand, '-4', 'Brandpfeil: Probe +4'); assert.ok(r.tpA, 'Brandpfeil: TP(A)');
  assert.equal(r.sehne, 2, 'Sehnenschneider: +1W6 und RS-Hinweis');
});

test('1.105.2: Schnellladen (WdS S. 76) – Bogen −1 Aktion, Armbrust ¾, nur bis BE 4, auch über Axxeleratus', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const h = H.neuerHeld('S'); for (const k of Object.keys(h.eig)) h.eig[k].start = 14;
    const bogen = { id: 'b', name: 'Kurzbogen', talent: 'Bogen', ladezeit: '2' }, arm = { id: 'a', name: 'Leichte Armbrust', talent: 'Armbrust', ladezeit: '15' };
    const ohne = [H.fkLadezeit(h, bogen).n, H.fkLadezeit(h, arm).n];
    h.sf['Schnellladen (Bogen)'] = { bez: 'AP' };
    const nurBogen = [H.fkLadezeit(h, bogen).n, H.fkLadezeit(h, arm).n];
    delete h.sf['Schnellladen (Bogen)'];
    const k = H.katalogEffekt('Axxeleratus Blitzgeschwind', { p: 4, w: 10 });
    h.kampf.effekte = [{ ...k, id: 'x1', name: 'Axxeleratus Blitzgeschwind', rest: 12, einheit: 'KR' }];
    H.effekteNachfuehren(h);
    const axx = [H.fkLadezeit(h, bogen).n, H.fkLadezeit(h, arm).n, H.fkLadezeit(h, arm).posten.map((x) => x[0]).join()];
    h.kampf.effekte = []; H.effekteNachfuehren(h);
    h.sf['Schnellladen (Armbrust)'] = { bez: 'AP' }; h.sf.Waffenmeister = { bez: 'AP' };
    h.kampf.wms = { waffe: 'Leichte Armbrust', ladezeit: true, man: '' };
    const wm = H.fkLadezeit(h, arm).n;
    h.kampf.effekte = [{ ...k, id: 'x2', name: 'Axxeleratus Blitzgeschwind', rest: 12, einheit: 'KR' }]; H.effekteNachfuehren(h);
    const wmAxx = H.fkLadezeit(h, arm).n;
    h.kampf.effekte = []; H.effekteNachfuehren(h);
    h.kampf.effekte = [{ id: 'y', name: 'Last', mods: { be: 5 }, rest: 5, einheit: 'KR' }];
    const schwer = H.fkLadezeit(h, arm);
    return { ohne, nurBogen, axx, wm, wmAxx, schwer: [schwer.n, schwer.posten.at(-1)[0]] };
  });
  assert.deepEqual(r.ohne, [2, 15]);
  assert.deepEqual(r.nurBogen, [1, 15]);
  assert.deepEqual(r.axx.slice(0, 2), [1, 12]); assert.match(r.axx[2], /Axxeleratus/);
  assert.equal(r.wm, 6, '15 → Waffenmeister 8 → ¾ = 6');
  assert.equal(r.wmAxx, 5, 'Axxeleratus bei beherrschtem Schnellladen: −1');
  assert.equal(r.schwer[0], 8); assert.match(r.schwer[1], /BE/);
});

test('1.106: Zaubervarianten (LC) – Zuschlag, Mindest-ZfW, Reversalis', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const h = H.neuerHeld('V'); for (const k of Object.keys(h.eig)) h.eig[k].start = 14;
    h.zauber['Axxeleratus Blitzgeschwind'] = { zfw: 9, rep: 'Mag' };
    const opt = { mod: 0, sf: {} };
    const grund = H.zauberProbe(h, H.berechneWerte(h), 'Axxeleratus Blitzgeschwind', opt, () => 0.05);
    const kobold = H.zauberProbe(h, H.berechneWerte(h), 'Axxeleratus Blitzgeschwind', { ...opt, variante: '1' }, () => 0.05);
    let fehler = ''; try { H.zauberProbe(h, H.berechneWerte(h), 'Axxeleratus Blitzgeschwind', { ...opt, variante: '0' }, () => 0.05); } catch (e) { fehler = e.message; }
    h.zauber['Axxeleratus Blitzgeschwind'].zfw = 12;
    const blitz = H.zauberProbe(h, H.berechneWerte(h), 'Axxeleratus Blitzgeschwind', { ...opt, variante: '0' }, () => 0.05);
    const rev = H.zauberProbe(h, H.berechneWerte(h), 'Axxeleratus Blitzgeschwind', { ...opt, variante: 'rev' }, () => 0.05);
    const z = (x) => x.schritte.map((s) => `${s.text}=${s.wert}`).filter((s) => /Variante|Reversalis/.test(s));
    return { grund: z(grund), kobold: z(kobold), fehler, blitz: z(blitz), rev: z(rev), revText: rev.text };
  });
  assert.deepEqual(r.grund, []);
  assert.match(r.kobold[0], /Variante Koboldisch.*±0/);
  assert.match(r.fehler, /ZfW 11/);
  assert.match(r.blitz[0], /Variante Blitzgeschwind.*\+7/);
  assert.match(r.rev[0], /Reversalis/); assert.match(r.revText, /Reversalis/);
});

test('1.106: Wirkungen – Dunkelheit (AT/PA geteilt), Reversalis Axxeleratus (GS halb), Langer Lulatsch, Balsam als Heilung', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const d = H.katalogEffekt('Dunkelheit', { p: 5, w: 10, x: 3 });
    const rev = H.katalogEffekt('Axxeleratus Blitzgeschwind (Reversalis)', { p: 4, w: 10 });
    const h = H.neuerHeld('D'); for (const k of Object.keys(h.eig)) h.eig[k].start = 14;
    const gs0 = H.berechneWerte(h).gs;
    h.kampf.effekte = [{ ...rev, id: 'r', rest: 12, einheit: 'KR' }];
    const w = H.berechneWerte(h);
    const ll = H.katalogEffekt('Langer Lulatsch', { p: 4, w: 10, x: 5 });
    const b = H.katalogEffekt('Balsam Salabunde', { p: 4, w: 9 });
    return { d: [d.mods.at, d.mods.pa, d.mods.fk, d.dauer], gs: [gs0, w.gs], ll: [ll.mods.GE, ll.mods.at, ll.dauer], heil: b.heil };
  });
  assert.deepEqual(r.d, [-4, -5, -10, '3 SR']);
  assert.equal(r.gs[1], Math.floor(r.gs[0] / 2));
  assert.deepEqual(r.ll, [-5, -5, '5 SR']);
  assert.equal(r.heil.max, 'w*2');
});

test('1.106.2: Heilungssegen heilt 3 + LkP*/2, Göttliches Zeichen MU +1', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    return { h: H.katalogEffekt('Heilungssegen', { p: 7, w: 10 }).heil, g: H.katalogEffekt('Göttliches Zeichen', { p: 4, w: 10 }) };
  });
  assert.equal(r.h.fest, '3+p/2'); assert.equal(r.g.mods.MU, 1); assert.equal(r.g.dauer, '4 SR');
});

test('1.107: Serpentialis und Schlangenstab als Begleiter, Wundsegen, Gnadenformen', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const s = H.katalogEffekt('Serpentialis Schlangenleib', { p: 7, w: 10 });
    const st = H.katalogEffekt('Schlangenstab', { p: 5, w: 10 });
    const w = H.katalogEffekt('Wundsegen', { p: 5, w: 10 });
    return { s: s.begleiter, st: st.begleiter, w: w.heil };
  });
  assert.equal(r.s.min, 2); assert.equal(r.s.rs, 3); assert.equal(r.s.at[0].tp, '1W6+3');
  assert.equal(r.st.at[0].at, 12); assert.equal(r.st.pa, 4);
  assert.equal(r.w.wunde, 1);
});

test('1.108: Köcher je Pfeiltyp – Schuss zählt den gewählten Typ herunter', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const h = H.neuerHeld('K'); for (const k of Object.keys(h.eig)) h.eig[k].start = 14;
    h.kampf.talente.Bogen = { taw: 10, at: 10 };
    h.kampf.fk = [{ id: 'b', name: 'Kurzbogen', talent: 'Bogen', tp: '1W6+4', reichweiten: '5/15/25/40/60 (+1/+1/0/0/-1)', ladezeit: '2', munition: 20, koecher: { 'Jagdpfeil / Jagdbolzen': 20, 'Brandpfeil / Brandbolzen': 1 }, geschoss: 'Brandpfeil / Brandbolzen' }];
    h.kampf.waffe = 'b';
    const opt = { mod: 0, man: 0, p: [], sf: {}, aw: { art: 0, fk: 0, nah: false }, art: 'AT', waffeId: 'b', talent: 'Bogen' };
    const p1 = H.kampfProbe(h, opt, () => 0.05);
    p1.aenderung(h);
    let leer = ''; try { H.kampfProbe(h, opt, () => 0.05); } catch (e) { leer = e.message; }
    h.kampf.fk[0].geschoss = undefined;
    const p2 = H.kampfProbe(h, opt, () => 0.05); p2.aenderung(h);
    return { text: p1.text, k: h.kampf.fk[0].koecher, leer };
  });
  assert.match(r.text, /Brandpfeil: noch 0/);
  assert.match(r.leer, /Keine Brandpfeil/);
  assert.deepEqual(r.k, { 'Jagdpfeil / Jagdbolzen': 19, 'Brandpfeil / Brandbolzen': 0 });
});

test('1.109: Magische Gegenstände wirken auf Werte, solange angelegt; Rechenweg nennt sie', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const h = H.neuerHeld('G'); for (const k of Object.keys(h.eig)) h.eig[k].start = 14;
    const w0 = H.berechneWerte(h);
    h.verw.inventar.push({ id: 'r', name: 'Ring der Abwehr', anzahl: 1, gewicht: 0, wert: 0, ort: 'am Körper', magisch: true, angelegt: true, mods: { pa: 1, mr: 2 } });
    const w1 = H.berechneWerte(h);
    h.verw.inventar[0].angelegt = false;
    const w2 = H.berechneWerte(h);
    return { mr: [w0.mr, w1.mr, w2.mr] };
  });
  assert.equal(r.mr[1], r.mr[0] + 2);
  assert.equal(r.mr[2], r.mr[0]);
});

test('1.110: Stabzauber – Kraftfokus −1 AsP (mind. 1), Merkmalsfokus Probe −1', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const h = H.neuerHeld('S'); for (const k of Object.keys(h.eig)) h.eig[k].start = 14;
    h.zauber['Ignifaxius Flammenstrahl'] = { zfw: 10, rep: 'Mag' };
    h.magie.rituale = [{ id: 'a', name: 'Kraftfokus' }, { id: 'b', name: 'Merkmalsfokus (Elementar)' }];
    const p = H.zauberProbe(h, H.berechneWerte(h), 'Ignifaxius Flammenstrahl', { mod: 0, sf: {} }, () => 0.05);
    return { schritte: p.schritte.map((x) => x.text + '=' + x.wert).filter((x) => /fokus/i.test(x)), kosten: p.wirkung?.kosten?.zeilen ?? p.wk?.kosten?.zeilen ?? null, keys: Object.keys(p) };
  });
  assert.ok(r.schritte.some((x) => /Merkmalsfokus/.test(x)), JSON.stringify(r));
  assert.ok((r.kosten ?? []).some((x) => /Kraftfokus/.test(x)), JSON.stringify(r.kosten));
});

test('1.112: Freie Wahl in Herkunftstexten – Übernatürliche Begabungen, Meisterhandwerke, Spezialisierung', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const h = H.neuerHeld('Z'); h.profession = 'Magiebegabte Alchimistin'; h.rasse = 'Mittelländer'; h.kultur = 'Mittelländische Städte';
    h.talente.Alchimie = h.talente.Alchimie ?? { taw: 0 };
    h.ers.rkpFrei = { 'Profession:mh': { z: ['Grobschmied', 'Metallguss'] } };
    const v = H.herkunftVorgaben(h);
    const ueb = v.frei.find((f) => f.art === 'ueb');
    h.ers.rkpFrei[ueb.key] = { z: ['Flim Flam Funkel', 'Balsam Salabunde', 'Fulminictus Donnerkeil'] };
    const spez = v.frei.find((f) => f.art === 'spez');
    h.ers.rkpFrei[spez.key] = { n: 'Elixiere' };
    H.rkpAnwenden(h);
    const a = { zauber: Object.keys(h.zauber).filter((n) => h.zauber[n].ueb).sort(), mh: h.vn.Meisterhandwerk?.ziel, spez: h.talente.Alchimie?.spez, arten: v.frei.map((f) => f.art) };
    h.ers.rkpFrei[ueb.key] = { z: ['Flim Flam Funkel'] }; h.zauber['Odem Arcanum'].zfw = 3;
    h.ers.rkpFrei[spez.key] = { n: 'Gifte' };
    H.rkpAnwenden(h);
    return { a, b: { zauber: Object.keys(h.zauber).sort(), spez: h.talente.Alchimie?.spez } };
  });
  assert.deepEqual(r.a.zauber, ['Balsam Salabunde', 'Flim Flam Funkel', 'Fulminictus Donnerkeil', 'Odem Arcanum']);
  assert.equal(r.a.mh, 'Alchimie, Grobschmied, Metallguss');
  assert.match(r.a.spez, /Elixiere/);
  assert.ok(r.a.arten.includes('spezVerb'), JSON.stringify(r.a.arten));
  assert.ok(r.b.zauber.includes('Odem Arcanum') && r.b.zauber.includes('Flim Flam Funkel') && !r.b.zauber.includes('Balsam Salabunde'), JSON.stringify(r.b));
  assert.ok(/Gifte/.test(r.b.spez) && !/Elixiere/.test(r.b.spez), r.b.spez);
});

test('1.112: Heiler-Variante – Balsam oder Ruhe Körper, dazu Bärenruhe', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const h = H.neuerHeld('Z'); h.profession = 'Heiler'; h.rasse = 'Mittelländer'; h.kultur = 'Mittelländische Städte';
    const f = H.herkunftVorgaben(h).frei.find((f) => f.art === 'ueb');
    h.ers.rkpFrei = { [f.key]: { g: [1] } };
    H.rkpAnwenden(h);
    return Object.keys(h.zauber).filter((n) => h.zauber[n].ueb).sort();
  });
  assert.deepEqual(r, ['Bärenruhe Winterschlaf', 'Ruhe Körper, ruhe Geist']);
});

test('1.112: Ewige Flamme – Zusatzschaden 1W3 separat, Schuppenhaut-Begleiter mit RS RkP*/2', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const h = H.neuerHeld('S'); for (const k of Object.keys(h.eig)) h.eig[k].start = 12;
    h.kampf.talente['Zweihand-Hiebwaffen'] = { at: 5, pa: 3 };
    h.kampf.nk.push({ id: 'ef', name: 'Magierstab (Ewige Flamme)', talent: 'Zweihand-Hiebwaffen', tp: '1W6+1', tpkk: '11/5', ini: 0, wmAt: -1, wmPa: -3, dk: 'NS', tpExtra: '1W3', tpExtraName: 'Ewige Flamme (Feuer)', stab: 'Ewige Flamme' });
    const s = H.schadenWurf(h, { waffeId: 'ef', talent: 'Zweihand-Hiebwaffen', wuchtTP: 0, fkTP: 0 }, { ausdruck: '1W6+1' }, () => 0.5);
    const k = H.katalogEffekt('Schuppenhaut (Speikobra)', { p: 6 });
    return { text: s.text, extra: s.extraTP, punkte: s.punkte, beg: k?.begleiter };
  });
  assert.match(r.text, /TP Ewige Flamme \(Feuer\) \(separat\)/);
  assert.equal(r.extra, 2);
  assert.equal(r.punkte, 5);
  assert.equal(r.beg.lep, 15);
  assert.equal(r.beg.rs, 'p/2');
});

test('1.113.3: Talentpakete – Varianten enthalten die Grundwerte, geprüfte Pakete ohne negative Werte', async () => {
  const { readFile } = await import('node:fs/promises');
  const d = JSON.parse(await readFile(new URL('../public/daten/wdh-pakete-2.json', import.meta.url), 'utf8'));
  const w = (p, t) => d[p].z.filter((r) => r[1] === t).reduce((a, r) => a + r[2], 0);
  for (const p of ['Adersin', 'Fedorino', 'Schwertgesellin nach Uinin', 'Khunchomer Säbelfechter', 'Rashduler Säbelfechter']) assert.equal(w(p, 'Rechnen'), 2, p);
  assert.equal(w('Fedorino', 'Etikette'), 5);
  assert.equal(w('Krieger aus Hylailos', 'Reiten'), 1);
  assert.equal(w('Rashduler Säbelfechter', 'Dolche'), 6);
  assert.equal(w('Rashduler Säbelfechter', 'Säbel'), 4);
  assert.equal(w('Leichte Reiterei (Söldner)', 'Schleichen'), 2);
  for (const [p, v] of Object.entries(d)) if (/geprüft/.test(v.q) && !/Punin|Drakonia|Kristallomant/.test(p)) assert.ok(v.z.every((r) => r[2] > 0), p);
});

test('1.114: Krieger, Gladiatoren, Tierkrieger mit Grundwerten; neue Professionen und Umbenennungen', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    const held = (p) => { const h = H.neuerHeld('K'); for (const k of Object.keys(h.eig)) h.eig[k].start = 12; h.profession = p; return h; };
    const w = (p) => { const a = H.berechneWerte(held('')), b = H.berechneWerte(held(p)); return [b.lepMax - a.lepMax, b.aupMax - a.aupMax]; };
    const vg = (p) => { const v = H.herkunftVorgaben(held(p)); return { vn: v.vn.map((x) => x.name), sf: v.sf.map((x) => x.name) }; };
    return { werte: Object.keys(H.berechneWerte(held(''))).filter((k) => /lep|aup/i.test(k)), gareth: w('Krieger aus Gareth'), baburin: w('Krieger aus Baburin'), fasar: w('Fasarer Gladiator'), wolf: w('Wolf'),
      hyl: vg('Krieger aus Hylailos'), wolfV: vg('Wolf'), alt: vg('Stammeskrieger'), troll: vg('Stammeskrieger der Trollzacker'), wald: vg('Stammeskrieger der Waldmenschen'), adersin: vg('Adersin'), wand: vg('Wanderer') };
  });
  assert.deepEqual(r.gareth, [2, 3], JSON.stringify(r));
  assert.deepEqual(r.baburin, [1, 3]);
  assert.deepEqual(r.fasar, [1, 2]);
  assert.deepEqual(r.wolf, [0, 5]);
  assert.ok(r.hyl.sf.includes('Rüstungsgewöhnung I') && !r.hyl.sf.includes('Linkhand') && r.hyl.vn.includes('Prinzipientreue'));
  assert.ok(r.wolfV.vn.includes('Viertelzauberer') && r.wolfV.vn.includes('Schutzgeist'));
  assert.ok(r.troll.vn.includes('Eisern') && r.troll.sf.includes('Hammerfaust') && !r.troll.sf.includes('Aufmerksamkeit'));
  assert.ok(r.wald.sf.includes('Hruruzat'));
  assert.ok(r.adersin.vn.includes('Arroganz') && r.adersin.vn.includes('Schulden'));
  assert.ok(r.wand.vn.includes('Sippenlosigkeit') && !r.wand.vn.includes('Viertelzauberer'));
  assert.deepEqual(r.alt, r.troll);
});

test('1.114: Talentpakete vom Buch – Stichproben', async () => {
  const { readFile } = await import('node:fs/promises');
  const d = JSON.parse(await readFile(new URL('../public/daten/wdh-pakete-2.json', import.meta.url), 'utf8'));
  const w = (p, t) => d[p].z.filter((r) => r[1] === t).reduce((a, r) => a + r[2], 0);
  assert.equal(w('Wolf', 'Fährtensuchen'), 6);
  assert.equal(w('Fischotter', 'Fallenstellen'), 0);
  assert.equal(w('Kanutepeku', 'Sich Verstecken'), 1);
  assert.equal(w('Auenläufer', 'Fährtensuchen'), 5);
  assert.equal(w('Unterhändler', 'Tanzen'), 4);
  assert.equal(w('Schule des Drachenkampfes zu Xorlosch', 'Reiten'), 0);
  assert.equal(w('Achaz-Tempelwache', 'Raufen'), 3);
  for (const [p, v] of Object.entries(d)) if (/am Buch/.test(v.q) && !/Punin|Drakonia|Kristallomant/.test(p)) assert.ok(v.z.every((r) => r[2] > 0), p);
});

test('1.115: Magier und Druiden – AsP, MR, Vorgaben, alte Namen, Start-Zauber', async () => {
  const { readFile } = await import('node:fs/promises');
  const d = JSON.parse(await readFile(new URL('../public/daten/wdh-pakete-2.json', import.meta.url), 'utf8'));
  const r = await page.evaluate((d) => {
    const H = globalThis.__herdfeuer, pd = H.professionDaten;
    const held = (p) => { const h = H.neuerHeld('M'); h.profession = p; h.rasse = 'Mittelländer'; h.kultur = 'Mittelländische Städte'; H.rkpAnwenden(h); return h; };
    const vg = (p) => { const v = H.herkunftVorgaben(held(p)); return { vn: v.vn.map((x) => x.name + ' ' + x.stufe), sf: v.sf.map((x) => x.name) }; };
    const gruppen = [...pd.values()].filter((x) => ['Magier', 'Druide'].includes(x.gruppe));
    const zauber = [...H.zauberDaten.keys()];
    const fehlt = [];
    for (const [p, v] of Object.entries(d)) for (const z of v.z) if (z[0] === 'Zauber') for (const n of z[3] ?? [z[1]]) if (!zauber.includes(n)) fehlt.push(p + ': ' + n);
    return { ohneAsp: gruppen.filter((x) => !x.asp || !x.mr).map((x) => x.name), anzahl: gruppen.length, alt: pd.get('Gareth')?.name, el: pd.get('Feuerelementarist')?.name, el2: pd.get('Feuerelementarist (2)')?.gp,
      punin: vg('Akademie der Hohen Magie zu Punin (I: Beschwörung)'), hain: vg('Haindruide'), brabak: vg('Dunkle Halle der Geister zu Brabak'), gareth: vg('Gareth'), fehlt };
  }, d);
  assert.deepEqual(r.ohneAsp, []);
  assert.deepEqual(r.fehlt, []);
  assert.equal(r.alt, 'Akademie der Magischen Rüstung zu Gareth');
  assert.equal(r.el, 'Feuerelementarist (Konzilsdruide)');
  assert.equal(r.el2, 31);
  assert.ok(r.punin.vn.includes('Arroganz 7') && r.punin.vn.includes('Akademische Ausbildung (Magier) 0'), JSON.stringify(r.punin));
  assert.ok(r.hain.vn.includes('Unverträglichkeit mit verarbeitetem Metall 0'));
  assert.ok(r.brabak.vn.includes('Neugier 8') && !r.brabak.vn.includes('Neugier 7'));
  assert.ok(r.gareth.vn.includes('Prinzipientreue 10'));
  const w = (p, t) => d[p].z.filter((r) => r[1] === t).reduce((a, r) => a + r[2], 0);
  assert.equal(w('Akademie Schwert und Stab zu Gareth', 'Ignifaxius Flammenstrahl'), 7);
  assert.equal(w('Haindruide', 'Pflanzenkunde'), 6);
  assert.equal(w('Erzelementarist (Magier, Drakonia)', 'Gesteinskunde'), 5);
  assert.ok(Object.values(d).every((v) => v.z.every((r) => !(r[0] === 'Kampftalent' && r[1] === 'Fahrzeuge Lenken'))));
});

test('1.116: Hexen, Schelme, Tänzer, Schamanen, Alchimisten – Grundwerte, GP, Vorgaben', async () => {
  const { readFile } = await import('node:fs/promises');
  const d = JSON.parse(await readFile(new URL('../public/daten/wdh-pakete-2.json', import.meta.url), 'utf8'));
  const r = await page.evaluate((d) => {
    const H = globalThis.__herdfeuer, pd = H.professionDaten, alle = [...pd.values()];
    const held = (p) => { const h = H.neuerHeld('M'); h.profession = p; h.rasse = 'Mittelländer'; h.kultur = 'Mittelländische Städte'; for (const k of Object.keys(h.eig)) h.eig[k].start = 12; H.rkpAnwenden(h); return h; };
    const vg = (p) => { const v = H.herkunftVorgaben(held(p)); return { vn: v.vn.map((x) => x.name + ' ' + x.stufe), sf: v.sf.map((x) => x.name) }; };
    const zauber = [...H.zauberDaten.keys()], fehlt = [];
    for (const [p, v] of Object.entries(d)) for (const z of v.z) if (z[0] === 'Zauber') for (const n of z[3] ?? [z[1]]) if (!zauber.includes(n)) fehlt.push(p + ': ' + n);
    return { ohne: alle.filter((x) => ['Hexe', 'Geode', 'Scharlatan', 'Schelm', 'Zaubertänzer', 'Durro-Dûn (Tierkrieger)'].includes(x.gruppe) && !x.asp).map((x) => x.name), fehlt,
      gp: ['Tulamidische Sharisad (Zaubertänzerin)', "Chamib al'Chimie der Drachenei-Akademie zu Khunchom", 'Vagabundin', 'Unterhändler', 'Tochter der Erde'].map((p) => H.professionGP(p)),
      asp: H.berechneWerte(held('Schöne der Nacht')).aspMax, aspBeispiel: pd.get('Schöne der Nacht').asp, alt: pd.get('Hazaqi')?.name, darna: pd.get('Darna')?.name,
      hazaqi: vg('Hazaqi'), chamib: vg("Chamib al'Chimie der Drachenei-Akademie zu Khunchom"), kammer: vg('Kammerjäger') };
  }, d);
  assert.deepEqual(r.ohne, []);
  assert.deepEqual(r.fehlt, []);
  assert.deepEqual(r.gp, [9, 16, 12, 6, 16]);
  assert.equal(r.aspBeispiel, 13);
  assert.ok(r.asp >= 13 + 18, 'AsP ' + r.asp);
  assert.equal(r.alt, 'Zahorische(r) Hazaqi (Zaubertänzer)');
  assert.equal(r.darna, 'Medizinmann (Darna)');
  assert.ok(r.hazaqi.vn.includes('Halbzauberer 0') && r.hazaqi.vn.includes('Eitelkeit 5') && r.hazaqi.sf.includes('Aufmerksamkeit'), JSON.stringify(r.hazaqi));
  assert.ok(r.chamib.vn.includes('Viertelzauberer 0') && r.chamib.vn.includes('Goldgier 7'));
  assert.ok(!r.kammer.vn.some((x) => x.startsWith('Goldgier')) && r.kammer.vn.includes('Krankhafte Reinlichkeit 5'));
  const w = (p, t) => d[p].z.filter((r) => r[1] === t).reduce((a, r) => a + r[2], 0);
  assert.equal(w('Tochter der Erde', 'Kochen'), 7);
  assert.equal(w('Schöne der Nacht', 'Wildnisleben'), 0);
  assert.equal(w('Klabauterlehrling', 'Sich Verstecken'), 8);
  assert.equal(w('Schwarze Witwe', 'Geisterruf'), 6);
});

test('1.117: Geweihte – KaP, MR, Liturgiekenntnis, Start-Liturgien und Wechsel der Profession', async () => {
  const { readFile } = await import('node:fs/promises');
  const d = JSON.parse(await readFile(new URL('../public/daten/wdh-pakete-2.json', import.meta.url), 'utf8'));
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, alle = [...H.professionDaten.values()];
    const h = H.neuerHeld('G'); h.rasse = 'Mittelländer'; h.kultur = 'Mittelländische Städte'; h.profession = 'Geweihter des Praios'; h.liturgien.Reisesegen = true;
    H.rkpAnwenden(h);
    const praios = { lit: Object.keys(h.liturgien), lk: { ...h.liturgiekenntnis }, kap: H.berechneWerte(h).kapMax };
    H.rkpAnwenden(h); const zweimal = Object.keys(h.liturgien).length;
    h.profession = "Al'Anfaner Ritus"; H.rkpAnwenden(h);
    const boron = { lit: Object.keys(h.liturgien), lk: { ...h.liturgiekenntnis }, sonst: H.herkunftVorgaben(h).sonst.map((x) => x.t) };
    h.profession = 'Standard-Krieger'; H.rkpAnwenden(h);
    return { praios, zweimal, boron, danach: Object.keys(h.liturgien),
      ohneKap: alle.filter((x) => /^Geweihte[rs]? /.test(x.name) && (!x.kap || !x.mr)).map((x) => x.name),
      gp: ['Geweihter des Praios (Hüterorden)', "Geweihter des Boron (Al'Anfaner Ritus, Diener Golgaris)", 'Geweihter des Nandus (Rechtshelfer)', 'Krieger aus Rommilys (Gänseritter)'].map((p) => H.professionGP(p)),
      bild: ['Bannstrahler (nicht geweiht)', 'Golgarit (geweiht)', 'Rahja-Kavalier', 'Draconiterin (sakraler Zweig)', 'Geweihter des Boron (Marbide)'].map((p) => H.heldKlasse({ profession: p })),
      laie: H.professionDaten.get('Bannstrahler (nicht geweiht)').kap, alt: H.professionDaten.get('Marbide')?.name };
  });
  assert.equal(r.praios.kap, 24);
  assert.equal(r.praios.lk.gottheit, 'Praios'); assert.equal(r.praios.lk.taw, 3);
  assert.equal(r.praios.lit.length, 21, r.praios.lit.join());
  assert.equal(r.zweimal, 21);
  assert.equal(r.boron.lk.gottheit, "Boron (Al'Anfa)");
  assert.ok(r.boron.lit.includes('Segen der Heiligen Velvenya') && r.boron.lit.includes('Reisesegen') && !r.boron.lit.includes('Ucuris Geleit'));
  assert.ok(r.boron.sonst.some((t) => /Ruf in Borons Arme/.test(t)));
  assert.deepEqual(r.danach, ['Reisesegen']);
  assert.deepEqual(r.ohneKap, []);
  assert.deepEqual(r.gp, [16, 12, 11, 19]);
  assert.equal(r.laie, 0);
  assert.deepEqual(r.bild, ['paladin', 'paladin', 'krieger', 'geweiht_hesinde', 'geweiht_boron']);
  assert.equal(r.alt, 'Geweihter des Boron (Marbide)');
  const w = (p, t) => d[p].z.filter((r) => r[1] === t).reduce((a, r) => a + r[2], 0);
  assert.equal(w('Bannstrahler (geweiht)', 'Kusliker Zeichen'), 8);
  assert.equal(w('Geweihte der Travia (Badilakanerin)', 'Überzeugen'), 2);
  assert.equal(w('Geweihter des Swafnir (Hirte der Walwütigen)', 'Schwimmen'), 3);
});

test('1.118: Weltliche Professionen vom Buch – Werte, Vorgaben und Pakete', async () => {
  const { readFile } = await import('node:fs/promises');
  const pak = JSON.parse(await readFile(new URL('../public/daten/wdh-pakete-2.json', import.meta.url), 'utf8'));
  let r = await page.evaluate((pk) => {
    let H = globalThis.__herdfeuer, D = (n) => H.professionDaten.get(n);
    let wert = (p, n) => pk[p].z.filter((x) => x[1] === n).reduce((s, x) => s + x[2], 0);
    let namen = [...new Set([...H.professionDaten.values()].map((x) => x.name))];
    return {
      gp: ['Knappe', 'Knappe des traditionellen Ritters', 'Fallensteller', 'Akrobat', 'Handwerker', 'Bastler', 'Zureiter', 'Medicus', 'Grabräuber'].map((n) => H.professionGP(n)),
      lep: ["Fähnrich der Fußkämpfer (Festum)", 'Schachtfeger', 'Pilzzüchter', 'Lastenträger'].map((n) => [D(n).lep, D(n).aup]),
      so: ['Geheimagent', 'Falkner', 'Medicus', 'Freischärler'].map((n) => [D(n).soMin, D(n).soMax]),
      alias: [D('Festum')?.name, D('Walfänger')?.name, D('Zahlenmystiker (Handwerker)')?.name],
      taw: [wert('Zureiter', 'Reiten'), wert('Schachtfeger', 'Bergbau'), wert('Medicus', 'Anatomie'), wert('Kutscher', 'Fahrzeuge Lenken'), wert('Erzieher der Achaz', 'Reiten'), wert('Hausdiener', 'Hauswirtschaft'), wert('Skalde', 'Singen')],
      ohne: namen.filter((n) => !pk[n] || !/am Buch/.test(pk[n].q)),
      mz: H.herkunftVorgaben({ ...H.neuerHeld('M'), rasse: 'Tulamide', kultur: 'Novadi', profession: 'Mawdli' }),
    };
  }, pak);
  assert.deepEqual(r.gp, [11, 12, 9, 6, 1, 0, 8, 4, 1]);
  assert.deepEqual(r.lep, [[1, 3], [1, 3], [1, 0], [0, 2]]);
  assert.deepEqual(r.so, [[4, null], [5, 10], [7, 12], [1, null]]);
  assert.deepEqual(r.alias, ['Fähnrich der Fußkämpfer (Festum)', 'Walfänger oder Haijäger', 'Handwerker']);
  assert.deepEqual(r.taw, [7, 5, 5, 6, 0, 7, 7]);
  assert.deepEqual(r.ohne.length, 0, r.ohne.join()); // seit 1.124 auch die vier Akademien aus Q11
  assert.match(JSON.stringify(r.mz), /Akademische Ausbildung \(Gelehrter\)/);
  assert.match(JSON.stringify(r.mz), /Ungläubige/);
});

test('1.119: INI der Profession, Achaz-Liturgien, neue Vor-/Nachteile und Traumgänger', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, held = (p) => { const h = H.neuerHeld('T'); h.rasse = 'Mittelländer'; h.kultur = 'Mittelländische Städte'; h.profession = p; H.rkpAnwenden(h); return h; };
    const d = held('Dieb'), b = held('Bettler'), s = held('Schelmin'), z = held('Zibilja'), k = held('Kaskjua'), zs = held('Priester der Zsahh'), hs = held('Priester der H\'Szint');
    s.magiebegabt = true; s.magie.reps = ['Sch'];
    const mrZauber = [...H.zauberDaten.values()].find((x) => /\+MR/i.test(x.notiz)).name; s.zauber[mrZauber] = { zfw: 7, rep: 'Sch' };
    const probe = (mr, sf = {}) => H.zauberProbe(s, H.berechneWerte(s), mrZauber, { mod: 0, mr, sf }, () => 0.5).schritte.map((x) => JSON.stringify(x)).join('|');
    const mr7 = probe(7), mr8 = probe(8); s.vn['Madas Fluch'] = { stufe: 2 }; const mond = probe(0, { 'VN Madas Fluch': true }), ohne = probe(0);
    z.magie.rk = [{ id: 'x', name: 'Ritualkenntnis Zibilja', rkw: 5 }];
    const rit = (w) => H.ritualProbe(z, H.berechneWerte(z), { name: 'R', probe: ['MU', 'IN', 'CH'], rk: 'x' }, 0, () => 0.5, w).schritte.map((x) => JSON.stringify(x)).join('|');
    return { ini: H.berechneWerte(d).iniBasis - H.berechneWerte(b).iniBasis, mr7, mr8, mond, ohne, rit6: rit({ seffer: 'eins' }), rit0: rit({}), zvn: Object.keys(z.vn), kvn: k.vn['Madas Fluch']?.stufe, svn: !!s.vn['Unbeschwertes Zaubern'], lit: Object.keys(zs.liturgien), lit2: Object.keys(hs.liturgien), sf: H.sfAP(held('Seherin von Heute und Morgen'), 'Traumgänger'), sfZ: H.sfAP(z, 'Traumgänger') };
  });
  assert.equal(r.ini, 1);
  assert.match(r.mr7, /Unbeschwertes Zaubern/); assert.doesNotMatch(r.mr8, /Unbeschwertes/);
  assert.match(r.mond, /Vollmond/); assert.doesNotMatch(r.ohne, /Vollmond/);
  assert.match(r.rit6, /eines von beiden fehlt.*6/); assert.doesNotMatch(r.rit0, /Seffer/);
  assert.ok(r.zvn.includes('Seffer Manich')); assert.equal(r.kvn, 1); assert.ok(r.svn);
  assert.ok(r.lit.includes('Alte Schuppen') && r.lit.includes('Schutz des Geleges'), r.lit.join());
  assert.ok(r.lit2.includes('Bindung der Schlange') && r.lit2.includes('Elementwandlung'), r.lit2.join());
  assert.equal(r.sfZ, 75);
});

test('1.120: Ritualkatalog – Proben, Kosten, Start-Rituale und Ritualfertigkeiten der Schamanen', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, held = (p) => { const h = H.neuerHeld('T'); h.rasse = 'Mittelländer'; h.kultur = 'Mittelländische Städte'; h.profession = p; H.rkpAnwenden(h); return h; };
    const k = held('Kaskjua'), z = held('Zibilja'), t = held('Zahorische(r) Hazaqi (Zaubertänzer)'), s = held('Scharlatanische Seherin'), g = held('Geode'), m = held('Magier'), d = held('Medizinmann (Tocamuyac)');
    const rit = (h, n) => h.magie.rituale.find((x) => x.name === n), rk = (h, n) => h.magie.rk.find((x) => x.id === rit(h, n)?.rk)?.name;
    const text = (x) => x.schritte.map((y) => JSON.stringify(y)).join('|');
    const wurf = H.ritualProbe(k, H.berechneWerte(k), rit(k, 'Macht der Elemente'), 0, () => 0.5, { grad: 1 });
    const anz = k.magie.rituale.length; H.rkpAnwenden(k);
    return {
      n: H.RITUALE.length, probe: [rit(k, 'Exorzismus').probe, rit(z, 'Traumseherin').probe, rit(t, 'Zarpada').probe, rit(s, 'Bindung der Kugel').probe, rit(g, 'Weihe der Schlange').probe, rit(m, 'Bindung des Stabes').probe].map((x) => x.join('/')),
      rk: [rk(k, 'Exorzismus'), rk(z, 'Traumseherin'), rk(t, 'Zarpada'), rk(s, 'Bindung der Kugel'), rk(g, 'Weihe der Schlange')],
      werte: k.magie.rk.filter((x) => /^Geister/.test(x.name)).map((x) => x.rkw), alle: k.magie.rituale.every((x) => x.katalog || x.name === 'Weihe der Keule'), gleich: anz === k.magie.rituale.length,
      toc: d.magie.rituale.map((x) => x.name), text: text(wurf), kosten: H.ritualKosten('3W6 AsP', 1, () => 0.5).asp, fest: H.ritualKosten('13 AsP (1 pAsP)').asp, alias: H.ritualVon('M’char Utrak Rikaii')?.s,
    };
  });
  assert.equal(r.n, 225);
  assert.deepEqual(r.probe, ['MU/CH/KK', 'IN/IN/CH', 'MU/CH/CH', 'KL/CH/FF', 'MU/IN/CH', 'KL/CH/FF']);
  assert.match(r.rk[0], /Geister bannen/); assert.match(r.rk[1], /Zibilja/); assert.match(r.rk[2], /Zaubert/); assert.match(r.rk[3], /Scharlatan/); assert.match(r.rk[4], /Geode/);
  assert.deepEqual(r.werte, [2, 1, 1, 0]);
  assert.ok(r.alle && r.gleich);
  assert.ok(r.toc.includes('Reinigen des Wassers') && r.toc.includes('Exorzismus'), r.toc.join());
  assert.match(r.text, /Grad 3.*4/); assert.match(r.text, /Grad erhöht/);
  assert.equal(r.kosten, 16); assert.equal(r.fest, 13); assert.equal(r.alias, 160);
});

test('1.121: Rituale mit Vorprobe, Elfenlieder, Keule, Effekte', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, held = (p) => { const h = H.neuerHeld('T'); h.rasse = 'Mittelländer'; h.kultur = 'Mittelländische Städte'; h.profession = p; H.rkpAnwenden(h); return h; };
    const text = (x) => x.schritte.map((y) => JSON.stringify(y)).join('|'), fehler = (f) => { try { f(); return ''; } catch (e) { return e.message; } };
    const folge = (...w) => { let i = 0; return () => (w[Math.min(i++, w.length - 1)] - 0.5) / 20; };
    const rit = (n, rk) => { const k = H.ritualVon(n); return { id: 'r', name: n, rk, probe: [...k.p], kosten: k.k, katalog: true }; };
    const h = H.neuerHeld('T'); h.magie.rk = [{ id: 'x', name: 'Ritualkenntnis (Zaubertänze)', rkw: 5 }, { id: 'g', name: 'Geister binden', rkw: 5 }];
    const w = () => H.berechneWerte(h), wurf = (n, rk, f, wahl) => H.ritualProbe(h, w(), rit(n, rk), 0, f, wahl);
    delete h.talente.Tanzen; delete h.talente.Musizieren; delete h.talente.Singen;
    const ohneTanz = fehler(() => wurf('Tanz der Ermutigung', 'x', folge(5)));
    h.talente.Tanzen = { taw: 4 }; h.talente.Musizieren = { taw: 7 };
    const gut = wurf('Tanz der Ermutigung', 'x', folge(5)), schlecht = wurf('Tanz der Ermutigung', 'x', folge(19));
    const lied = wurf('Zaubermelodie', '', folge(5)), beide = fehler(() => wurf('Sorgenlied', '', folge(5)));
    h.magie.rituale = [{ id: 'k', name: 'Hilfe der Keule' }, { id: 'l', name: 'Hilfe der Keule' }];
    const jagd = wurf('Jagdfieber', 'g', folge(5));
    const mr0 = w().mr; h.eig.MU.start = 13; const mrA = w();
    h.kampf.effekte = [{ id: 'e', name: 'Schutz', rest: 5, einheit: 'Stunden', mods: { mr: 2, MU: 5 }, flags: ['ohneMR'] }]; const mrB = w();
    const d = held('Durro-Dûn'), dw = held('Derwisch, Rufer der Macht Rastullahs'), a = held('Kristallomant');
    return { ohneTanz, gut: [gut.ok, gut.punkte, text(gut)], schlecht: [schlecht.ok, !!schlecht.vorprobe], lied: [lied.ok, lied.punkte, text(lied)], beide, jagd: text(jagd), mr: mrB.mr - mrA.mr, mu: mrB.eig.MU - mrA.eig.MU,
      odun: d.magie.rituale.map((x) => x.name), rkD: d.magie.rk.map((x) => x.name), derw: dw.magie.rituale.map((x) => [x.name, x.probe.join('/')]), krist: a.magie.rituale.map((x) => [x.name, x.kosten]), schaf: H.ritualVon('Attributo (Schamanenritual)').rk, vert: H.ritualVon('Schlaf rauben (Vertrauter)').t, fluch: H.ritualVon('Schlaf rauben').t };
  });
  assert.match(r.ohneTanz, /Tanzen/);
  assert.equal(r.gut[0], true); assert.equal(r.gut[1], 9, 'RkW 5 + TaP* 4'); assert.match(r.gut[2], /Vorprobe Tanzen/);
  assert.deepEqual(r.schlecht, [false, true]);
  assert.equal(r.lied[0], true); assert.equal(r.lied[1], 1, 'TaW 7 − 6'); assert.match(r.lied[2], /Zaubermelodie/);
  assert.match(r.beide, /Musizieren und Singen/);
  assert.match(r.jagd, /Hilfe der Keule.*2/);
  assert.equal(r.mr, 2); assert.equal(r.mu, 5);
  assert.ok(r.odun.includes('Hauch des Odûn')); assert.ok(r.rkD.some((x) => /Durro/.test(x)));
  assert.deepEqual(r.derw.find((x) => /Ruf des Krieges/.test(x[0]))?.[1], 'MU/CH/KO');
  assert.ok(r.krist.some((x) => x[0] === 'Kristallbindung' && /13 AsP/.test(x[1])), JSON.stringify(r.krist));
  assert.equal(r.schaf, 'Geister binden'); assert.equal(r.vert, 'Vertrautenzauber'); assert.equal(r.fluch, 'Hexenfluch');
});

test('1.122: Odûn-Tiere – Haut und Blut des Odûn, Waffen nur während des Effekts', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, h = H.neuerHeld('T'), haut = H.ritualVon('Haut des Odûn'), blut = H.ritualVon('Blut des Odûn');
    h.magie.odun = 'Bär';
    const x = H.odunEffekt(h, haut, ['Fell', 'Gebiss'], 6), b1 = H.odunEffekt(h, blut, [], 4);
    h.sf.Wuchtschlag = { bez: 'AP' }; h.sf.Hammerschlag = { bez: 'AP' };
    const b2 = H.odunEffekt(h, blut, [], 4);
    const vor = h.kampf.nk.length; h.kampf.effekte = [{ id: 'q', ...x }]; H.effekteNachfuehren(h); H.effekteNachfuehren(h);
    const mit = h.kampf.nk.map((w) => [w.name, w.tp]), rs = h.kampf.effRS; h.kampf.effekte[0].rest = 0; H.effekteNachfuehren(h);
return { n: Object.keys(H.ODUN).length, x, b1: [b1.sf, b1.rest, b1.einheit], b2: b2.sf, mit, rs, nach: h.kampf.nk.length - vor };
  });
  assert.equal(r.n, 9); assert.equal(r.x.mods.rs, 2); assert.equal(r.x.rest, 6);
  assert.deepEqual(r.b1, [['Wuchtschlag', 'Niederwerfen', 'Hammerfaust'], 20, 'KR']);
  assert.deepEqual(r.b2, ['Befreiungsschlag', 'Niederwerfen', 'Hammerfaust']);
  assert.equal(r.mit.filter((x) => /Bärengebiss/.test(x[0])).length, 1); assert.equal(r.rs, 2); assert.equal(r.nach, 0);
  const S = await import('../src/daten/sonderfertigkeiten.js'), O = (await import('../src/daten/odun.js')).ODUN, namen = new Set(Object.values(S).filter(Array.isArray).flat().map((x) => x.name));
  assert.deepEqual(Object.values(O).flatMap((o) => [...o.blut.sf, ...o.blut.reihe]).filter((n) => !namen.has(n)), []);
});

test('1.124: Quellenbände Klingentänzer, Verschworene Gemeinschaften, Katakomben und Kavernen', async () => {
  const { readFile } = await import('node:fs/promises');
  const pak = JSON.parse(await readFile(new URL('../public/daten/wdh-pakete-2.json', import.meta.url), 'utf8')), L = 'Akademie zu Ehren Anshag von Glodenhofs zu Arivor (Laienbruder der Ardariten)';
  const wert = (p, n) => pak[p].z.find((x) => x[1] === n)?.[2] ?? 0;
  assert.deepEqual(['Körperbeherrschung', 'Reiten', 'Orientierung', 'Kriegskunst'].map((n) => wert('Birkholter Krieger', n)), [5, 3, 5, 6]);
  assert.deepEqual([wert('Festumer Krieger der Kavalliersschule', 'Lanzenreiten'), wert('Methumiser Krieger', 'Bosparano'), wert('Neethaner Kriegerin', 'Kriegskunst'), wert('Krieger aus Baliho', 'Wildnisleben'), wert(L, 'Götter/Kulte')], [5, 5, 3, 2, 5]);
  const r = await page.evaluate((L) => {
    const H = globalThis.__herdfeuer, sf = (n) => { const h = H.neuerHeld('T'); h.rasse = 'Mittelländer'; h.kultur = 'Mittelreich'; h.profession = n; H.rkpAnwenden(h); return Object.keys(h.sf); }, g = (n) => H.wesenZuGegner(H.WESEN.find((x) => x.n === n)), D = (n) => H.professionDaten.get(n);
    return { ne: sf('Neethaner Kriegerin'), fe: sf('Festumer Krieger der Kavalliersschule'), l: [D(L).gp, D(L).soMin, D(L).soMax, sf(L)], am: [g('Amazone').at, g('Amazone').ws, g('Amazone').iniBasis], fw: [g('Feuerwühler').lepMax, g('Feuerwühler').ws, g('Feuerwühler').wr] };
  }, L);
  for (const n of ['Reiterkampf', 'Rüstungsgewöhnung I', 'Linkhand']) assert.ok(r.ne.includes(n) && r.fe.includes(n), n);
  assert.deepEqual(r.l.slice(0, 3), [21, 5, 12]); assert.ok(r.l[3].includes('Schildkampf I'));
  const bk = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, h = H.neuerHeld('T'), w = (s) => { h.kampf.ks.sicht = s; const x = H.kampfSituation(h); return [x.at, x.pa]; };
    const ohne = w('Dunkelheit'); h.sf.Blindkampf = { bez: 'AP' };
    return [ohne, w('Dunkelheit'), w('Gegner unsichtbar'), w('klar')];
  });
  assert.deepEqual(bk, [[8, 8], [2, 2], [2, 2], [0, 0]]);
  assert.deepEqual(r.am, [18, 9, 15]); assert.deepEqual(r.fw, [100, 12, 'held']);
});

test('1.123: Bestiarium und Arsenal am Buch verglichen', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, w = (n) => H.WESEN.find((x) => x.n === n), g = (n) => H.wesenZuGegner(w(n));
    return {
      wal: ['Wal (Grünwal)', 'Wal (Pottwal)', 'Wal (Olportwal)'].map((n) => w(n).lep), utulu: [w('Mensch (Utulu) (erfahren)').lep, w('Mensch (Waldmensch) (erfahren)').lep],
      adler: [g('Adler (Berg-/Seeadler)').at, g('Adler (Berg-/Seeadler)').pa], assel: g('Pei-Pei-Assel').pa, otter: w('Boronsotter').gw,
      neu: ['Zwerg (Veteran)', 'Zilit (erfahren)', 'Berglöwe', 'Luchs', 'Schaf', 'Baumdrache (30 Jahre)'].map((n) => g(n).lepMax), doppelt: H.WESEN.length - new Set(H.WESEN.map((x) => x.n)).size,
    };
  });
  assert.deepEqual(r.wal, [700, 500, 300]); assert.deepEqual(r.utulu, [35, 28]); assert.deepEqual(r.adler, [14, 6]);
  assert.equal(r.assel, 5); assert.equal(r.otter, '11'); assert.deepEqual(r.neu, [45, 27, 42, 19, 20, 30]); assert.equal(r.doppelt, 0);
  const A = (await import('../src/daten/arsenal.js')).ARSENAL_DATEN, alle = [...A.nk, ...A.fk].map((x) => x.name);
  assert.equal(new Set(alle).size, alle.length);
  for (const n of ['Nachtwind', 'Borndorn', 'Speer', 'Knüppel', 'Panzerstecher', 'Wurfspeer im Nahkampf', 'Kettenkugel']) assert.ok(alle.includes(n), n);
  assert.ok(!A.nk.some((x) => x.wm.includes('++')));
  for (const x of A.nk) assert.ok(x.wm.includes(`${x.wmAt}`), x.name);
});

test('1.122: Soldaten und Söldner mit gemeinsamen Grundwerten (WdH S. 113, 116)', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, d = (n) => { const x = H.professionDaten.get(n); return [x.lep, x.aup, x.soMin, x.soMax]; };
    const sf = (n) => { const h = H.neuerHeld('T'); h.rasse = 'Mittelländer'; h.kultur = 'Mittelreich'; h.profession = n; H.rkpAnwenden(h); return Object.keys(h.sf); };
    return { so: d('Schützin (Soldat)'), sa: d('Sappeur (Söldner)'), sr: d('Schwere Reiterei (Soldat)'), alt: H.professionDaten.get('Leichte Reiterei')?.name, sf: sf('Seesöldner (Söldner)'), gp: H.professionGP('Schütze (Söldner)'), be: d('Beschützer') };
  });
  assert.deepEqual(r.so, [0, 2, 3, 8]); assert.deepEqual(r.sa, [1, 4, 2, 10]); assert.deepEqual(r.sr, [0, 2, 5, 12]);
  assert.equal(r.alt, 'Leichte Reiterei (Söldner)'); assert.equal(r.gp, 8); assert.deepEqual(r.be.slice(2), [6, 10]);
  assert.ok(r.sf.includes('Rüstungsgewöhnung I') && r.sf.includes('Standfest (Talente)'), r.sf.join());
});

test('1.125: Fallen, Mantel im Kampf und besondere Orte', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, F = H.fallen, h = H.neuerHeld('T'), w = (h) => H.berechneWerte(h);
    for (const k of Object.keys(h.eig)) h.eig[k].start = 13;
    h.talente.Sinnenschärfe = { taw: 10 }; h.talente['Schlösser Knacken'] = { taw: 12 }; h.talente.Körperbeherrschung = { taw: 6 };
    const mit = (n, stufe) => { const x = structuredClone(h); x.vn[n] = { stufe }; return x; };
    const licht = [F.fallenLicht(h, 10).mod, F.fallenLicht(h, 0).mod, F.fallenLicht(mit('Nachtblind', 1), 6).mod, F.fallenLicht(mit('Nachtsicht', 1), 6).mod, F.fallenLicht(mit('Nachtsicht', 1), 12).mod, F.fallenLicht(mit('Nachtsicht', 1), 0).mod, F.fallenLicht(mit('Dämmerungssicht', 1), 6).mod];
    const o = { tarn: 5, schwer: 5, tap: 0, meister: 0, hell: 16, plan: 0, hilfe: 0, sonst: 0, werkzeug: 0, talent: 'Schlösser Knacken', rettung: 'kb', nase: 'plus', angst: true, instinkt: true };
    const such = F.falleSuchen(h, w(h), { ...o, hell: 10 }, () => 0.4), blind = F.falleSuchen(h, w(h), { ...o, tarn: 15, hell: 0 }, () => 0.4);
    const neu = F.falleSuchen(mit('Neugier', 8), w(h), { ...o, Neugier: true }, () => 0.9);
    const leicht = F.falleEntschaerfen(h, w(h), { ...o, werkzeug: -3 }, () => 0.4);
    const lang = F.falleEntschaerfen(h, w(h), { ...o, schwer: 10 }, () => 0.1), lang2 = F.falleEntschaerfen(h, w(h), { ...o, schwer: 10, stand: { tap: 19, sr: 4 } }, () => 0.1);
    const nadel = F.falleEntschaerfen(h, w(h), { ...o, schwer: 0, tap: 12 }, () => 0.1);
    const ohne = [F.falleOhneProbe(h, o), F.falleOhneProbe(h, { ...o, schwer: 12 }), F.falleOhneProbe(h, { ...o, talent: 'Feinmechanik' })];
    const auf = [F.falleReaktion(h, w(h), o, () => 0.96).ok, F.falleReaktion(h, w(h), o, () => 0.2).ok, F.falleReaktion(h, w(h), { ...o, rettung: 'aw', schwer: 10 }, () => 0.2).schritte];
    // Mantel
    const aw0 = w(h).ausweichen, m = structuredClone(h); m.kampf.ks.mantel = true;
    // Orte
    const z = structuredClone(h); z.vn.Vollzauberer = {}; z.energie.lep = 5; z.energie.asp = 1;
    const nacht = (raum, x = {}) => H.nachtruhe(z, { umst: 0, stunden: 8, raum, ...x }, () => 0.3).erg;
    z.sf['Astrale Meditation'] = {}; const wz = w(z), med = (ort) => H.meditation(z, { ...wz, magiebegabt: true, asp: 5, aspMax: 40, lep: 25 }, { n: 5, erl: 0, ort }, () => 0.3).erg;
    return { licht, such, blind, neu, leicht, lang, lang2, nadel, ohne, auf, aw: w(m).ausweichen - aw0, n0: nacht(''), n1: nacht('schlafkunde'), n1b: nacht('schlafkunde', { umst: 3 }), n2: nacht('meditation'), m0: med(''), m1: med('kuslik'), m2: med('donnerbach'), magie: wz.magiebegabt };
  });
  assert.deepEqual(r.licht, [6, 16, 16, 5, 1, 16, 5]);
  assert.ok(r.such.schritte.some((s) => /Tarnung/.test(s.text)) && r.such.schritte.some((s) => /Dunkelheit/.test(s.text)));
  assert.equal(r.such.ok, true); assert.equal(r.blind.ok, false);
  assert.equal(r.neu.ok, false); assert.match(r.neu.text, /Neugier/);
  assert.equal(r.leicht.entschaerft, true); assert.equal(r.leicht.stand, null);
  assert.equal(r.lang.entschaerft, false); assert.ok(r.lang.stand.tap > 0 && r.lang.stand.sr === 1); assert.equal(r.lang2.entschaerft, true);
  assert.equal(r.nadel.schritte.some((s) => /Schwierigkeit der Falle/.test(s.text)), false);
  assert.deepEqual(r.ohne, [5, 0, 0]); assert.deepEqual(r.auf.slice(0, 2), [false, true]);
  assert.ok(r.auf[2].some((s) => /halbe Schwierigkeit/.test(s.text) && /5/.test(s.wert)));
  assert.equal(r.aw, 2);
  const lep = (e) => Number(/LeP \+(\d+)/.exec(e.text)[1]), asp = (e) => Number(/AsP \+(\d+)/.exec(e.text)?.[1]);
  assert.equal(lep(r.n1) - lep(r.n0), 2); assert.equal(lep(r.n1b), lep(r.n1)); assert.equal(lep(r.n2), lep(r.n0));
  if (r.magie) { assert.equal(asp(r.n1) - asp(r.n0), 2); assert.ok(r.n2.schritte.some((s) => /Meditationskammer/.test(s.text))); }
  assert.match(r.m0.text, /in 5 AsP/); assert.match(r.m1.text, /in 6 AsP/); assert.ok(r.m2.schritte.some((s) => /Donnerbach/.test(s.text)));
});

test('1.125: Klinge mit dem Mantel gegriffen erleichtert ein Entwaffnen, Beschwörung nennt jeden Posten', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, h = H.neuerHeld('T');
    for (const k of Object.keys(h.eig)) h.eig[k].start = 13; h.sf.Entwaffnen = {}; h.sf.Binden = {}; h.kampf.talente.Schwerter = { taw: 10, at: 5, pa: 5 };
    h.kampf.nk = [{ id: 's', name: 'Schwert', talent: 'Schwerter', tp: '1W6+4', wmAt: 0, wmPa: 0, ini: 0, bf: 1, gewicht: 80, dk: 'N', tpkk: '11/4' }];
    const wurf = (x) => H.kampfProbe(x, { art: 'AT', waffeId: 's', talent: 'Schwerter', mod: 0, man: 7, p: { x: 0 }, sf: {}, aw: { art: 0, fk: 0, nah: false } }, () => 0.3);
    let a, b, nach, fehler = '';
    try { a = wurf(h); const m = structuredClone(h); m.kampf.ks.mantel = m.kampf.ks.mantelGriff = true; b = wurf(m); b.aenderung(m); nach = m.kampf.ks.mantelGriff; } catch (e) { fehler = e.message; }
    let be = null; try { h.vn.Vollzauberer = {}; h.zauber['Elementarer Diener'] = { zfw: 10 }; const z = { typ: 2, bs: 4, wn: 0, ausr: -1, faeh: 0, zeit: 0, ort: -7, raum: 'Kammer', gesch: 0, mat: 0, eig: 2, sonst: 0 }; be = H.beschwoerung(h, H.berechneWerte(h), 'Elementarer Diener', z, () => 0.3).schritte; } catch (e) { fehler += ' | ' + e.message; }
    return { a: a?.schritte, b: b?.schritte, nach, be, fehler };
  });
  assert.equal(r.fehler, '');
  assert.ok(r.a.some((s) => /Entwaffnen: Grund/.test(s.text)));
  assert.ok(!r.a.some((s) => /Mantel/.test(s.text)) && r.b.some((s) => /Mantel/.test(s.text)));
  assert.equal(r.nach, false);
  for (const n of ['Ausrüstung', 'Kammer', 'Besondere Eigenschaften']) assert.ok(r.be.some((s) => s.text === n), n);
});

test('1.126: Schwierige Fallen – Zuschlag je Probe ist Meisterentscheid', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, h = H.neuerHeld('T'); for (const k of Object.keys(h.eig)) h.eig[k].start = 13;
    h.talente['Schlösser Knacken'] = { taw: 12 };
    const w = { schwer: 10, tap: 0, meister: 2, hell: 16, sonst: 0, werkzeug: 3, talent: 'Schlösser Knacken' };
    const wurf = (x, o = w) => H.fallen.falleEntschaerfen(x, H.berechneWerte(x), o, () => 0.3);
    const aus = structuredClone(h); H.regelAnwenden(aus, { opt: { FallenZuschlag: false } });
    return { std: h.opt.FallenZuschlag, an: wurf(h).stand, aus: wurf(aus), leicht: [wurf(h, { ...w, schwer: 5 }).text, wurf(aus, { ...w, schwer: 5 }).text], gruppe: H.OPT_REGELN.some((x) => x.key === 'FallenZuschlag') };
  });
  assert.equal(r.std, true); assert.ok(r.gruppe);
  assert.equal(r.an.tap, 1); assert.equal(r.aus.stand.tap, 9); // 12 − 3 Werkzeug, Ziel 24
  assert.ok(r.aus.schritte.some((s) => /Meisterentscheid/.test(s.text)) && r.aus.schritte.some((s) => /24/.test(s.wert)));
  assert.equal(r.leicht[0], r.leicht[1]);
});

test('1.127: Große Meditation, Magieanalyse, Blutgeist, Foramen und Mantelwurf', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, M = H.magiewerk, W = (h) => H.berechneWerte(h), erg = {};
    const basis = () => { const h = H.neuerHeld('T'); for (const k of Object.keys(h.eig)) h.eig[k].start = 13; h.vn.Vollzauberer = {}; h.magiebegabt = true; h.magie.reps = ['Mag']; h.magie.rk[0].rkw = 9; h.ap.gesamt = 1000; h.talente.Selbstbeherrschung = { taw: 8 }; h.talente.Magiekunde = { taw: 13 }; h.talente.Sinnenschärfe = { taw: 9 }; return h; };
    const wirft = (f) => { try { f(); return ''; } catch (e) { return e.message; } };
    // Große Meditation
    let h = basis(); erg.ohneSF = wirft(() => M.grosseMeditation(h, W(h), {}));
    h.sf['Große Meditation'] = {}; const vor = W(h).aspMax;
    let g = M.grosseMeditation(h, W(h), { ort: 'kuslik', unruhig: true, sonst: 0 }, () => 0.3); g.aenderung(h);
    erg.gm = [g.plus, W(h).aspMax - vor, h.ap.ausgegeben, g.erg.schritte.map((s) => s.text).filter((t) => /Kuslik|Rückzug/.test(t)).length];
    h.ap.ausgegeben = 700; erg.wenigAP = wirft(() => M.grosseMeditation(h, W(h), {})); h.ap.ausgegeben = 0; h.magie.aspPerm = 1; erg.perm = wirft(() => M.grosseMeditation(h, W(h), {}));
    // Analyse: Buchbeispiel WdZ S. 52 (Zuschlag 10)
    h = basis(); h.zauber['Analys Arcanstruktur'] = { zfw: 14, rep: 'Mag' }; h.talente.Magiekunde.taw = 11;
    const w = { weg: 'analys', art: 'artefakt', vor: 8, pasp: 6, schaff: 8, arc: 27, fremd: false, komplex: 0, missl: false, tarn: 0, sonst: 0 };
    const sum = (z) => z.reduce((s, x) => s + x[1], 0);
    erg.mod = [sum(M.analyseMods(h, w)), sum(M.analyseMods(h, { ...w, kuslik: true }))];
    let a = M.analyseSchritt(h, W(h), w, null, () => 0.3), b = M.analyseSchritt(h, W(h), w, a.stand, () => 0.3), c = M.analyseSchritt(h, W(h), w, b.stand, () => 0.95);
    erg.ana = [a.stand.zfp, a.kosten, b.stand.zfp, b.stand.std, b.kosten, c.stand.ende, c.stand.zfp]; erg.stufen = [3, 7, 12, 18, 19].map((n) => M.stufen('artefakt', n).length);
    h.zauber['Oculus Astralis'] = { zfw: 14, rep: 'Mag' }; const o = M.analyseSchritt(h, W(h), { ...w, weg: 'oculus' }, null, () => 0.3); erg.oc = [o.stand.zfp <= o.stand.oz, o.stand.zfp > 0, o.kosten, o.erg.wuerfel.length];
    // Blutgeist
    h = basis(); h.energie.asp = 20; h.vn.Meisterhandwerk = { stufe: 0, ziel: 'alt' }; h.zauber.Katzenaugen = { zfw: 4 };
    M.geistAufnehmen(h, 'Wildkatze', false); erg.bg = [W(h).asp, h.vn.Meisterhandwerk.ziel, !!h.zauber.Hexenkrallen, h.zauber.Katzenaugen.zfw];
    h.zauber.Hexenkrallen.zfw = 3; M.geistVerlassen(h); erg.weg = [h.vn.Meisterhandwerk.ziel, !!h.zauber.Hexenkrallen, h.zauber.Katzenaugen.zfw, h.magie.blutgeist];
    M.geistAufnehmen(h, 'Wildkatze', true); erg.wieder = [h.zauber.Hexenkrallen.zfw, W(h).asp];
    const k1 = M.geistKontrolle(h, W(h), false, () => 0.1), k2 = M.geistKontrolle(h, W(h), false, () => 0.93); const e0 = h.erschoepfung; k2.aenderung(h); erg.kon = [k1.erg.ok, /Volle Kontrolle|Knapp/.test(k1.erg.text), /übernimmt/.test(k2.erg.text), /Blutrausch/.test(k2.erg.text), h.magie.blutgeist.stunden, h.erschoepfung - e0];
    h.talente.Schleichen = { taw: 4 }; erg.kraft = M.geistKraft(h, W(h), 'Schleichen', 5, () => 0.4); erg.kraftE = M.geistKraft(h, W(h), 'GE', 3, () => 0.4).kosten;
    // Zauber gibt es alle
    erg.fehlt = Object.values(M.BLUTGEISTER).flatMap((x) => x.zauber).filter((n) => !H.zauberDa(n)); erg.zahl = Object.keys(M.BLUTGEISTER).length;
    // Foramen
    h = basis(); h.zauber['Foramen Foraminor'] = { zfw: 8, rep: 'Mag' }; const f = H.fallen.falleForamen(h, W(h), { schwer: 9, meister: 0, sonst: 0, fAsp: 4 }, () => 0.3); erg.fo = [f.ok, f.kosten, f.schritte.find((s) => /halbe Schwierigkeit/.test(s.text)).wert];
    // Mantel werfen
    h.kampf.talente.Raufen = { taw: 8, at: 4, pa: 4 }; erg.keinSF = wirft(() => H.mantelWerfen(h, { ansage: 0, bewaffnet: true })); h.sf['Schmutzige Tricks'] = {};
    erg.mw = H.mantelWerfen(h, { ansage: 0, bewaffnet: true }, () => 0.3);
    return erg;
  });
  assert.match(r.ohneSF, /fehlt/); assert.deepEqual(r.gm, [5, 5, 400, 2]); assert.match(r.wenigAP, /AP/); assert.match(r.perm, /zurückgekauft/);
  assert.deepEqual(r.mod, [10, 7]); assert.equal(r.ana[1], 6); assert.equal(r.ana[4], 3); assert.equal(r.ana[3], 1); assert.ok(r.ana[2] > r.ana[0]); assert.equal(r.ana[5], true); assert.equal(r.ana[6], r.ana[2]);
  assert.deepEqual(r.stufen, [1, 2, 3, 4, 5]); assert.deepEqual(r.oc, [true, true, 11, 9]);
  assert.deepEqual(r.bg, [13, 'GE, Akrobatik, Klettern, Schleichen', true, 4]); assert.deepEqual(r.weg, ['alt', false, 4, null]); assert.deepEqual(r.wieder, [3, 13]);
  assert.deepEqual(r.kon.slice(0, 4), [true, true, true, true]); assert.equal(r.kon[4], 12); assert.equal(r.kon[5], 1);
  assert.equal(r.kraft.kosten, 5); assert.equal(r.kraft.erg.ok, true); assert.equal(r.kraftE, 6);
  assert.deepEqual(r.fehlt, []); assert.equal(r.zahl, 15);
  assert.deepEqual(r.fo, [true, 4, '+5']); assert.match(r.keinSF, /nicht verfügbar/); assert.match(r.mw.text, /verliert \d AuP oder/);
});

test('1.129: Statistik je Gerät und Würfelform', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, st = (n) => ({ d: 'x', g20: '1', g6: '0', h20: String(n) }), lokal = st('neu');
    const pd = { info: { stat: st('alt') }, mitglieder: { a: { held: 'A', stats: { gpc: st('pc'), gich: st('veraltet') } }, b: { held: 'B', stat: st('b') } } };
    const q = (s) => H.statQuellen(pd, s, lokal, 'gich');
    const h = H.neuerHeld('T'), form = (e) => e.wuerfel.map((x) => H.istIkosaeder(x, e));
    return {
      sp: q({ rolle: 'spieler', heldId: 'a' }), me: q({ rolle: 'meister' })[0], ohne: H.statQuellen(null, null, lokal, 'gich'),
      ini: form(H.initiativeWurf(h, {}, () => 0.5)), nacht: form(H.nachtruhe(h, { umst: 0, stunden: 8 }, () => 0.5).erg), ff: form(H.eigenschaftsProbe(h, H.berechneWerte(h), 'FF', { mod: 0, sf: {} }, () => 0.5)),
      alt: [H.istIkosaeder({ w: 5 }, { titel: 'Schaden Bogen' }), H.istIkosaeder({ w: 18 }, { titel: 'Fernkampf Bogen' })],
    };
  });
  assert.equal(r.sp[1].geraete.gich.h20, 'neu'); assert.equal(r.sp[1].geraete.gpc.h20, 'pc'); assert.equal(r.sp[0].geraete.alt.h20, 'alt'); assert.equal(r.sp[2].geraete.alt.h20, 'b');
  assert.deepEqual(Object.keys(r.me.geraete), ['gich']); assert.equal(r.me.geraete.gich.h20, 'neu'); assert.equal(r.ohne.length, 1);
  assert.deepEqual(r.ini, [false]); assert.deepEqual(r.nacht.slice(0, 2), [false, true]); assert.deepEqual(r.ff, [true]); assert.deepEqual(r.alt, [false, true]);
});

test('1.130: Schaden zeigt die gefallenen Würfel, Summen bleiben als Zahl', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, h = H.neuerHeld('T'); for (const k of Object.keys(h.eig)) h.eig[k].start = 11;
    h.kampf.talente.Schwerter = { taw: 8, at: 4, pa: 4 }; h.kampf.nk = [{ id: 's', name: 'Schwert', talent: 'Schwerter', tp: '2W6+4', tpkk: '11/4', wmAt: 0, wmPa: 0, ini: 0, bf: 1, gewicht: 80, dk: 'N' }];
    const s = { waffeId: 's', talent: 'Schwerter', tp: '2W6+4', kritisch: false, wuchtTP: 0, tpFaktor: 1, tpA: false, fkTP: 0, entfTP: 0 };
    const a = H.schadenWurf(h, s, { ausdruck: '2W6+4' }, () => 0.5), b = H.schadenWurf(h, s, { ausdruck: '5' }, () => 0.5);
    return [a.wuerfel, a.punkte, b.wuerfel, b.punkte];
  });
  assert.deepEqual(r[0], [{ w: 4, s: 6 }, { w: 4, s: 6 }]); assert.equal(r[1], 12); assert.deepEqual(r[2], [{ w: 5, s: 0 }]); assert.equal(r[3], 5);
});

test('1.131: Lied der Lieder, Melodie der Kunstfertigkeit, Sturm der Wüste und AuP-Boni', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, W = (h) => H.berechneWerte(h), h = H.neuerHeld('T'), t = {};
    for (const k of Object.keys(h.eig)) h.eig[k].start = 13;
    h.talente.Singen = { taw: 7 }; h.talente.Musizieren = { taw: 5 }; h.talente.Holzbearbeitung = { taw: 4 }; h.talente.Reiten = { taw: 6 }; h.kampf.talente.Lanzenreiten = { taw: 5, at: 5 };
    const mit = (n, o, art = {}) => { const x = structuredClone(h), k = H.katalogEffekt(n, o); x.kampf.effekte = [{ id: 'e', name: k.name, rest: 3, einheit: 'SR', mods: k.mods, sf: k.sf }]; Object.assign(x.energie, art); return [x, k]; };
    t.lied = H.katalogEffekt('Lied der Lieder', { p: 11, x: 5, tal: 'Singen', taw: 7 }).mods; t.beide = H.katalogEffekt('Lied der Lieder', { p: 4, x: 5, tal: 'beide' }).mods;
    t.mel = [3, 1].map((p) => H.katalogEffekt('Melodie der Kunstfertigkeit', { p, tal: 'Holzbearbeitung', taw: 4 }).mods); t.fehl = H.katalogEffekt('Melodie der Kunstfertigkeit (misslungen)', { tal: 'Holzbearbeitung', taw: 4 }).mods;
    const [m] = mit('Melodie der Kunstfertigkeit', { p: 3, tal: 'Holzbearbeitung', taw: 4 }), pr = H.talentProbe(m, W(m), 'Holzbearbeitung', { mod: 0, sf: {} }, () => 0.1); t.probe = [pr.punkte, pr.schritte.some((s) => /Melodie.*\(TaW\)/.test(s.text))];
    const [s] = mit('Sturm der Wüste', { p: 10 }), at = (x) => H.kampftalentWerte(x, W(x)).get('Lanzenreiten').at; t.lanze = at(s) - at(h); t.sf = H.katalogEffekt('Sturm der Wüste', { p: 10 }).sf;
    const [f] = mit('Firuns Jagd', { p: 4, x: 1, y: 6 }), [j] = mit('Jagdfieber', { p: 5 }); t.aup = [W(f).aupMax - W(h).aupMax, W(j).aupMax - W(h).aupMax, W(f).eig.GE - W(h).eig.GE];
    const zu = structuredClone(h); zu.energie.aup = W(h).aupMax + 8; t.deckel = W(zu).aup - W(h).aupMax;
    return t;
  });
  assert.deepEqual(r.lied, { 'taw:Singen': 5, CH: 2, MU: -2, KL: -2, IN: -2, FF: -2, GE: -2, KO: -2, KK: -2 }); assert.deepEqual(r.beide, { 'taw:Musizieren': 2, 'taw:Singen': 2 });
  assert.deepEqual(r.mel, [{ 'taw:Holzbearbeitung': 4 }, { 'taw:Holzbearbeitung': 2 }]); assert.deepEqual(r.fehl, { 't:Holzbearbeitung': -5 });
  assert.deepEqual(r.probe, [8, true]); assert.equal(r.lanze, 3); assert.deepEqual(r.sf, ['Reiterkampf']); assert.deepEqual(r.aup, [6, 10, 1]); assert.equal(r.deckel, 0);
});

test('1.132: Handwerksberufe – Voraussetzungen, Talentverteilung, Höchstwert 8 und Spezialisierung', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, K = H.handwerk, t = {}, h = H.neuerHeld('T');
    t.n = K.HANDWERK_BERUFE.length; t.fremd = K.HANDWERK_BERUFE.filter((b) => !K.talente.has(b.h)).map((b) => b.n);
    for (const k of Object.keys(h.eig)) h.eig[k].start = 11;
    h.profession = 'Handwerker';
    const z = (name, wert) => ({ id: name, quelle: 'Profession', art: 'Talent', name, wert, gebucht: false, alt: [] });
    h.ers.pakete = [z('Haupttalent des Berufs (Handwerkstalent)', 7), z('ein erstes Hilfstalent (Handwerk oder Wissen)', 4), z('ein zweites Hilfstalent (Handwerk oder Wissen)', 4), z('ein drittes Hilfstalent', 2), { ...z('Kochen', 3), quelle: 'Kultur' }];
    t.ohne = K.pruefeVoraussetzung(h, H.berechneWerte(h)).fehl;
    h.ers.handwerk = { beruf: 'Koch', h: ['Kochen'], v4: ['Fleischer', 'Hauswirtschaft'], v2: ['Schätzen'], spez: 'Backen' };
    K.handwerkAnwenden(h); t.zeilen = h.ers.pakete.map((p) => p.name);
    h.ers.handwerk = { ...h.ers.handwerk, v4: ['', 'Hauswirtschaft'] }; K.handwerkAnwenden(h); t.leer = h.ers.pakete[1].name;
    h.ers.handwerk = { ...h.ers.handwerk, v4: ['Fleischer', 'Hauswirtschaft'] }; K.handwerkAnwenden(h);
    const b = K.paketBuchen(h).h; t.taw = ['Kochen', 'Fleischer', 'Hauswirtschaft', 'Schätzen'].map((n) => b.talente[n]?.taw);
    t.zwei = K.paketBuchen(b).h.talente.Kochen.taw;
    t.spez = H.herkunftVorgaben(h).spez.filter((s) => s.talent === 'Kochen').map((s) => s.n); t.name = K.professionMitZweiter(h);
    const f = (beruf, rasse) => { const x = structuredClone(h); x.ers.handwerk = { beruf }; if (rasse) x.rasse = rasse; return K.pruefeVoraussetzung(x, H.berechneWerte(x)).fehl; };
    t.gold = f('Goldschmied / Feinschmied / Graveur'); t.guss = f('Gussmaurer').at(-1);
    const d = structuredClone(h); d.ers.pakete = [z('Etikette', 1), z('Gassenwissen', 1), z('Lehren', 2)]; d.ers.handwerk = { dorf: true }; K.handwerkAnwenden(d); t.dorf = d.ers.pakete.map((p) => p.name); d.ers.handwerk = { dorf: false }; K.handwerkAnwenden(d); t.stadt = d.ers.pakete.map((p) => p.name);
    const a = structuredClone(h); a.profession = 'Söldner'; t.anders = K.handwerkWahl(a);
    return t;
  });
  assert.equal(r.n, 30); assert.deepEqual(r.fremd, []); assert.deepEqual(r.ohne, []);
  assert.deepEqual(r.zeilen, ['Kochen', 'Fleischer', 'Hauswirtschaft', 'Schätzen', 'Kochen']); assert.match(r.leer, /erstes Hilfstalent/);
  assert.deepEqual(r.taw, [8, 4, 4, 2]); assert.equal(r.zwei, 8); assert.deepEqual(r.spez, ['Backen']); assert.equal(r.name, 'Handwerker (Koch)');
  assert.deepEqual(r.gold, ['FF 13 (hat 11)']); assert.equal(r.guss, 'nur für Angroschim'); assert.deepEqual(r.dorf, ['Orientierung', 'Wettervorhersage', 'Wildnisleben', 'Lehren']); assert.deepEqual(r.stadt, ['Etikette', 'Gassenwissen', 'Lehren']); assert.equal(r.anders, null);
});

// --- 1.133.0: Regelprüfung gegen die Regelwerke, Teil A ---
test('1.133: Schild – halbe eBE auf die Parade, AT- und INI-Modifikator auf die Hauptwaffe (WdS S. 70), BE senkt die GS (S. 139)', async () => {
  const r = await page.evaluate((h) => {
    const H = globalThis.__herdfeuer;
    h.kampf.talente.Hiebwaffen = { taw: 9, at: 5 };
    h.kampf.nk = [{ id: 'w', name: 'Axt', talent: 'Hiebwaffen', tp: '1W6+4', tpkk: '12/3', ini: 0, wmAt: 0, wmPa: 0, dk: 'N', bf: 1, gewicht: 100, fuehrung: 'normal' }];
    h.kampf.waffe = 'w'; h.sf = { Linkhand: {}, 'Schildkampf I': {} };
    const ohne = H.nahkampfWerteH(h)[0], gs0 = H.berechneWerte(h).gs, pa0 = H.berechneWerte(h).paBasis;
    h.kampf.neben = 'Schild'; h.kampf.nebenName = 'Reiterschild'; h.kampf.nebenWM = 5;
    const mit = H.nahkampfWerteH(h)[0];
    h.be = 5; const w = H.berechneWerte(h);
    return { dAT: mit.at - ohne.at, dINI: mit.ini - ohne.ini, dPA: mit.pa - ohne.pa, schild: H.schildPA(h) - pa0, gs: gs0 - w.gs };
  }, await held());
  assert.deepEqual(r, { dAT: -2, dINI: -2, dPA: 0, schild: 5 + 3 - 1, gs: 5 });
});
test('1.133: TP(A) kosten auch halbe LeP, kritischer Hammerschlag nur ×3, laufende INI sinkt durch Wunden', async () => {
  const r = await page.evaluate((h) => {
    const H = globalThis.__herdfeuer;
    let a = structuredClone(h), s = H.schadenNehmen(a, { tp: 7, tpA: true, rsAbziehen: false }, () => 0.5), w0 = H.berechneWerte(a); s.aenderung(a); let w1 = H.berechneWerte(a);
    let b = structuredClone(h), s2 = H.schadenNehmen(b, { tp: 20, tpA: true, rsAbziehen: false }, () => 0.5);
    let c = structuredClone(h); c.kampf.kr.ini = 15; const s3 = H.schadenNehmen(c, { tp: 8, tpA: false, zone: 7, rsAbziehen: false }, () => 0.5); s3.aenderung(c);
    const k = (krit) => H.schadenWurf(h, { talent: 'Hiebwaffen', wuchtTP: 2, fkTP: 0, tpFaktor: 3, kritisch: krit }, { ausdruck: '1W6+4', hammerVerfehlt: true }, () => 0.5).punkte;
    return { aup: w0.aup - w1.aup, lep: w0.lep - w1.lep, w: s.wunden, w2: s2.wunden, ini: c.kampf.kr.ini, k1: k(false), k2: k(true) };
  }, await held());
  assert.deepEqual(r, { aup: 7, lep: 4, w: 0, w2: 1, ini: 13, k1: 30, k2: 30 });
});
test('1.133: misslungene Ansage erschwert die nächste Aktion, Klingentänzer halb; Binden erleichtert nur die nächste AT', async () => {
  const r = await page.evaluate((h) => {
    const H = globalThis.__herdfeuer;
    h.kampf.talente.Schwerter = { taw: 12, at: 6 };
    h.kampf.nk = [{ id: 'w', name: 'Langschwert', talent: 'Schwerter', tp: '1W6+4', tpkk: '11/4', ini: 0, wmAt: 0, wmPa: 0, dk: 'N', bf: 1, gewicht: 80, fuehrung: 'normal' }];
    h.sf = { Wuchtschlag: {}, Binden: {}, Meisterparade: {} };
    const hoch = () => 0.9, tief = () => 0.2;
    const w = (h, art, man, p, rnd) => { const e = H.kampfProbe(h, { art, waffeId: 'w', man, p, mod: 0, sf: {} }, rnd); e.aenderung(h); return e; };
    const a = structuredClone(h); w(a, 'AT', 2, { x: 5 }, hoch); const m1 = a.kampf.ansageMalus; const t = w(a, 'PA', 0, {}, tief); const m2 = a.kampf.ansageMalus;
    const b = structuredClone(h); b.sf.Klingentänzer = {}; w(b, 'AT', 2, { x: 5 }, hoch);
    const c = structuredClone(h); w(c, 'PA', 2, { x: 0, y: 2 }, () => 0.01); const mp = c.kampf.mpBonus, nur = c.kampf.mpNurAT; w(c, 'PA', 0, {}, tief); const nach = c.kampf.mpBonus; w(c, 'AT', 0, {}, tief);
    return { m1, m2, zeile: t.schritte.some((s) => /misslungene Ansage/.test(s.text)), kt: b.kampf.ansageMalus, mp, nur, nach, leer: c.kampf.mpBonus };
  }, await held());
  assert.deepEqual(r, { m1: 5, m2: 0, zeile: true, kt: 3, mp: 2, nur: true, nach: 2, leer: 0 });
});
test('1.133: AsP sparen, Varianten, Kraftlinie, Zauberwerkstatt und SF-Preise nach WdZ/WdH', async () => {
  const r = await page.evaluate((h) => {
    const H = globalThis.__herdfeuer;
    for (const k of Object.keys(h.eig)) h.eig[k].start = 14;
    const w = H.berechneWerte(h), T = (a, e = 0) => ({ anzahl: a, zahl: {}, erzwingen: e });
    const o = (t, opt) => H.spontanMod(h, w, 'KL', 15, t, opt).fehler;
    const kost = (k, st) => H.zauberKosten(k, true, { kostenStufen: st, kostFaktor: 1, erzwAsP: 0 });
    return { k: [kost('10 AsP', 3), kost('4 AsP', 2), kost('3 AsP', 2), kost('20 AsP', 5)], zwei: o(T({ 4: 2 })), var3: /Variante/.test(o(T({ 4: 2 }), { variante: true })), komb: /Erzwingen/.test(o(T({ 3: 1 }, 1))), fremd: /Matrixverständnis/.test(o(T({ 4: 1 }), { fremd: true })) };
  }, await held());
  assert.deepEqual(r, { k: [7, 2, 2, 10], zwei: '', var3: true, komb: true, fremd: true });
});
test('1.133: Mirakel/Liturgie, Zukauf-Höchstwerte, Astrale Meditation, Ausweichen vor Fernkampf', async () => {
  const r = await page.evaluate((h) => {
    const H = globalThis.__herdfeuer;
    const lim = ['lep', 'aup', 'asp', 'mr'].map((k) => H.lernLimit(h, 'basis', k));
    h.liturgiekenntnis.taw = 3; h.liturgien = { 'Göttliches Zeichen': true };
    const l = [2, 0].map(() => { try { return H.liturgieProbe(h, H.berechneWerte(h), 'Wort der Wahrheit', { aufstufen: 0, mod: 0 }, () => 0.5).grad; } catch (e) { return e.message; } })[0];
    let auf; try { H.liturgieProbe(h, H.berechneWerte(h), 'Wort der Wahrheit', { aufstufen: 1, mod: 0 }, () => 0.5); auf = 'ging'; } catch (e) { auf = /Aufstufen/.test(e.message); }
    const aw = H.kampfProbe(h, { art: 'AW', aw: { art: 3, fk: 2, nah: true }, p: {}, mod: 0, sf: {} }, () => 0.5).schritte.find((s) => /vor Fernkampf/.test(s.text)).wert;
    return { lim, l, auf, aw };
  }, await held());
  assert.deepEqual(r.lim, [7, 13, 13, 7]);
  assert.equal(typeof r.l, 'number', String(r.l));
  assert.equal(r.auf, true); assert.equal(r.aw, '-10');
});

// --- 1.134.0: Regelprüfung Teil B, Kampf ---
test('1.134: Manöver – Klingensturm, Klingenwand, Umreißen, Gezielter Schlag, Tod von Links, Schildattacke, Sperren und Ansage-Grenze', async () => {
  const r = await page.evaluate((h) => {
    const H = globalThis.__herdfeuer;
    const W = (name, talent, x = {}) => ({ id: 'w', name, talent, tp: '1W6+4', tpkk: '12/4', ini: 0, wmAt: 0, wmPa: 0, dk: 'N', bf: 1, gewicht: 80, fuehrung: 'normal', ...x });
    for (const t of ['Schwerter', 'Speere', 'Dolche', 'Hiebwaffen', 'Stäbe', 'Raufen']) h.kampf.talente[t] = { taw: 12, at: 6 };
    const mk = (w, sf, x = {}) => { const k = structuredClone(h); k.kampf.nk = [w]; k.kampf.waffe = 'w'; k.sf = Object.fromEntries(sf.map((s) => [s, {}])); Object.assign(k.kampf, x); return k; };
    const wurf = (k, art, man, p = {}, rnd = () => 0.3) => { try { return H.kampfProbe(k, { art, waffeId: 'w', man, p, mod: 0, sf: {} }, rnd); } catch (e) { return { fehler: e.message }; } };
    const ziel = (o) => o.fehler ?? Number(o.schritte.find((s) => s.text === '= Zielwert')?.wert);
    const s = W('Langschwert', 'Schwerter'), at = H.nahkampfWerteH(mk(s, []))[0].at, pa = H.nahkampfWerteH(mk(s, []))[0].pa;
    const ks = mk(s, ['Klingensturm']), sp = mk(W('Speer', 'Speere'), ['Umreißen', 'Finte']);
    const pw = mk(s, ['Tod von Links', 'Linkhand', 'Finte'], { neben: 'Parierwaffe', nebenName: 'Linkhand', nebenWM: 1, nebenAT: -2 });
    const sch = mk(s, ['Schildkampf I', 'Linkhand', 'Finte'], { neben: 'Schild', nebenName: 'Holzschild', nebenWM: 3 });
    const tdl = wurf(pw, 'AT', 21);
    return { at, pa, ks: ziel(wurf(ks, 'AT', 19)), kw: ziel(wurf(mk(s, ['Klingenwand']), 'PA', 10)), um: ziel(wurf(sp, 'AT', 22)), umTreffer: !wurf(sp, 'AT', 22, {}, () => 0.01).schaden.nurProbe,
      gz: ziel(wurf(mk(s, ['Finte']), 'AT', 23, { zo: 0 })), gz2: ziel(wurf(mk(s, []), 'AT', 23, { zo: 5 })), tdl: ziel(tdl), haupt: H.nahkampfWerteH(pw)[0].at,
      sa: ziel(wurf(sch, 'AT', 24)), fs: ziel(wurf(sch, 'AT', 1, { x: 3 })), sperr: ziel(wurf(mk(s, ['Umreißen']), 'AT', 22)), zuviel: ziel(wurf(mk(s, ['Wuchtschlag']), 'AT', 2, { x: 13 })),
      stab: ziel(wurf(mk(W('Kampfstab', 'Stäbe', { laenge: 150 }), []), 'AT', 18)), lang: ziel(wurf(mk(W('Langaxt', 'Stäbe', { laenge: 210 }), []), 'AT', 18)) };
  }, await held());
  const h2 = (x) => Math.floor(x / 2 + 0.5) + 2;
  assert.equal(r.ks, h2(r.at)); assert.equal(r.kw, h2(r.pa)); assert.equal(r.um, r.at - 8); assert.equal(r.umTreffer, false);
  assert.equal(r.gz, r.at - 6); assert.equal(r.gz2, r.at - 6); assert.equal(r.tdl, r.at - 2 - 6); assert.equal(r.haupt, r.at, 'Parierwaffe ändert die AT der Hauptwaffe nicht');
  assert.equal(r.sa, r.at - 1 - 3); assert.equal(r.fs, r.at - 1 - 3 - 2);
  assert.match(r.sperr, /nicht mit Schwerter/); assert.match(r.zuviel, /darf nicht höher/); assert.equal(r.stab, r.at); assert.match(r.lang, /zwei Schritt/);
});
test('1.134: Wunden durch Todesstoß und kritische Treffer, höchstens drei je Zone; Ausweichen kostet INI; Zat und Biss', async () => {
  const r = await page.evaluate((h) => {
    const H = globalThis.__herdfeuer; h.opt = { ...(h.opt ?? {}) };
    const w = (art, tp) => H.schadenNehmen(structuredClone(h), { tp, tpA: false, zone: 7, rsAbziehen: false, art }, () => 0.5).wunden;
    const k = structuredClone(h); k.kampf.kr.ini = 12; H.kampfProbe(k, { art: 'AW', aw: { art: 1 }, p: {}, mod: 0, sf: {} }, () => 0.5).aenderung(k);
    return { n: w('', 8), krit: w('krit', 8), krit0: w('krit', 5), stich: w('stich', 6), todes: w('todes', 2), ini: k.kampf.kr.ini };
  }, await held());
  assert.deepEqual(r, { n: 1, krit: 2, krit0: 0, stich: 2, todes: 2, ini: 8 });
});

// --- 1.135.0: Regelprüfung Teil B, Magie und Vor-/Nachteile ---
test('1.135: Repräsentationen – Kosten, Metallrüstung und magische Nachteile', async () => {
  const r = await page.evaluate((h) => {
    const H = globalThis.__herdfeuer;
    const mk = (rep, vn = {}, sf = {}) => { const k = structuredClone(h); k.magie.repraesentation = rep; k.magie.rep = rep; k.zauber = { Ignifaxius: { zfw: 10, rep }, Odem: { zfw: 10, rep } }; k.vn = { ...k.vn, Vollzauberer: {}, ...vn }; k.sf = sf; return k; };
    const n = 'Ignifaxius Flammenstrahl' in Object.fromEntries(H.zauberDaten) ? 'Ignifaxius Flammenstrahl' : [...H.zauberDaten.keys()].find((x) => /^Ignifaxius/i.test(x));
    const p = H.zauber(n).probe;
    const wurf = (vn, w) => { const k = mk('Mag', vn); k.zauber = { [n]: { zfw: 10, rep: 'Mag' } }; let i = 0; const o = H.zauberProbe(k, H.berechneWerte(k), n, { mod: 0, sf: {} }, () => ((w[i++ % w.length]) - 0.5) / 20); return { ok: o.ok, pkt: o.punkte, text: o.text, s: o.schritte.map((x) => x.text + ' ' + x.wert).join('|') }; };
    return { p, normal: wurf({}, [19, 19, 2]), wild: wurf({ 'Wilde Magie': {} }, [19, 19, 2]), fest: wurf({ 'Feste Matrix': {} }, [20, 20, 2]), fest3: wurf({ 'Feste Matrix': {} }, [20, 20, 18]),
      nt: wurf({ 'Animalische Magie': { stufe: 3 }, 'Festgefügtes Denken': { stufe: 2 }, 'Schwache Ausstrahlung': { stufe: 1 }, 'Zögerlicher Zauberer': { stufe: 4 } }, [5, 5, 5]) };
  }, await held());
  assert.doesNotMatch(r.normal.text, /PATZER/); assert.match(r.wild.text, /ZAUBERPATZER/); assert.equal(r.wild.ok, false);
  assert.match(r.fest.text, /kein Patzer/); assert.doesNotMatch(r.fest.text, /ZAUBERPATZER/); assert.match(r.fest3.text, /ZAUBERPATZER/);
  for (const [e, n] of [['KL', 'Animalische Magie'], ['IN', 'Festgefügtes Denken'], ['CH', 'Schwache Ausstrahlung'], ['MU', 'Zögerlicher Zauberer']]) assert.equal(r.nt.s.includes(`Nachteil ${n}`), r.p.includes(e), n);
});
test('1.135: Vor- und Nachteile – Lahm, Einbeinig, Fettleibig, Tollpatsch, Kleinwüchsig, Balance, Ruf, Astrale Regeneration', async () => {
  const r = await page.evaluate((h) => {
    const H = globalThis.__herdfeuer, W = (vn) => { const k = structuredClone(h); k.vn = Object.fromEntries(Object.entries(vn).map(([n, s]) => [n, { stufe: s }])); return k; };
    const b = (vn) => { const w = H.berechneWerte(W(vn)); return { ge: w.eig.GE, gs: w.gs, aup: w.aupMax, max: w.max.GE }; };
    h.talente = { ...h.talente, Klettern: { taw: 6 }, Etikette: { taw: 5 } };
    h.kampf.talente.Speere = { taw: 12, at: 6 }; h.kampf.talente.Stäbe = { taw: 12, at: 6 };
    const nk = (vn, talent) => { const k = W(vn); k.kampf.nk = [{ id: 'w', name: 'X', talent, tp: '1W6+4', tpkk: '12/4', ini: 0, wmAt: 0, wmPa: 0, dk: 'NS', bf: 1, gewicht: 80, laenge: 200, fuehrung: 'normal' }]; k.kampf.waffe = 'w'; const w = H.nahkampfWerteH(k)[0]; const o = H.kampfProbe(k, { art: 'AT', waffeId: 'w', man: 0, p: {}, mod: 0, sf: {} }, () => 0.3); return [w.at, w.pa, Number(o.schritte.find((s) => s.text === '= Zielwert').wert)]; };
    const m = (vn, art, n, g) => H.probenMods(W(vn), art, n, g).filter((x) => /^VN/.test(x.name)).map((x) => x.wert);
    const w19 = () => 18.5 / 20;
    const t = (vn) => { const k = W(vn); let i = 0; return H.talentProbe(k, H.berechneWerte(k), 'Klettern', { mod: 0, sf: {} }, () => [18.5, 18.5, 1.5][i++ % 3] / 20).text; };
    const e = (vn) => { const k = W(vn); return H.eigenschaftsProbe(k, H.berechneWerte(k), 'GE', { mod: 0, sf: {} }, w19).text; };
    return { n: b({}), lahm: b({ Lahm: 0 }), ein: b({ Einbeinig: 0 }), fett: b({ Fettleibig: 0 }), k0: nk({}, 'Stäbe'), k1: nk({ Kleinwüchsig: 0 }, 'Stäbe'), k2: nk({ Kleinwüchsig: 0 }, 'Speere'), s0: nk({}, 'Speere'),
      bal: m({ Balance: 0 }, 'Talentprobe', 'Klettern', 'Körper'), bal2: m({ Balance: 0 }, 'Eigenschaftsprobe', 'GE'), bal3: m({ 'Herausragende Balance': 0 }, 'Talentprobe', 'Körperbeherrschung', 'Körper'), ruf: m({ 'Guter Ruf': 5 }, 'Talentprobe', 'Etikette', 'Gesellschaft'),
      t0: t({}), t1: t({ Tollpatsch: 0 }), e0: e({}), e1: e({ Tollpatsch: 0 }) };
  }, await held());
  assert.equal(r.lahm.ge, r.n.ge - 2); assert.equal(r.lahm.gs, r.n.gs - 1); assert.equal(r.ein.ge, r.n.ge - 5); assert.ok(r.ein.gs <= r.n.gs - 3);
  assert.equal(r.fett.max, r.n.max - 4); assert.equal(r.fett.aup < r.n.aup, true);
  assert.deepEqual(r.k1, r.k0.map((x) => x - 3)); assert.deepEqual(r.k2, r.s0);
  assert.deepEqual([r.bal, r.bal2, r.bal3, r.ruf], [[], [2], [7], [2]]);
  assert.doesNotMatch(r.t0, /PATZER/); assert.match(r.t1, /PATZER/); assert.doesNotMatch(r.e0, /PATZER/); assert.match(r.e1, /PATZER|MISSLUNGEN/);
});
test('1.135: Metallrüstung erschwert Zauber und sperrt Rituale; Kosten je Repräsentation; neue SF im Katalog', async () => {
  const r = await page.evaluate((h) => {
    const H = globalThis.__herdfeuer, k = structuredClone(h), n = [...H.zauberDaten.keys()].find((x) => /^Ignifaxius/i.test(x));
    k.kampf.ruestung = [{ name: 'Kettenhemd', be: 3, an: true }];
    const holz = structuredClone(k); holz.kampf.ruestung[0].metall = false;
    const aff = structuredClone(k); aff.vn['Eisenaffine Aura'] = {};
    const kost = (rep, ok, sf = {}, opt = {}) => { const x = structuredClone(h); x.magie.reps = [rep]; x.zauber = { [n]: { zfw: 10, rep } }; x.sf = sf; return H.kostenRep(x, n, '12', ok, 0, opt); };
    return { m: [k, holz, aff].map((x) => H.metallMalus(x).z), ap: ['Kraftkontrolle', 'Zauberroutine', 'Eisenhagel', 'Kontakt zum Großen Geist'].map((a) => H.sfAP(h, a)),
      mag: kost('Mag', true), sch: kost('Sch', true), elf: kost('Elf', true), magF: kost('Mag', false), hexF: kost('Hex', false), kk: kost('Mag', true, { Kraftkontrolle: {} }, { kraftkontrolle: true }) };
  }, await held());
  assert.deepEqual(r.m, [9, 0, 3]); assert.deepEqual(r.ap, [300, 100, 150, 700]);
  assert.deepEqual([r.mag, r.sch, r.elf, r.magF, r.hexF, r.kk].map(Number), [12, 8, 11, 6, 4, 11]);
});

// --- 1.136.0: Blutmagie, Armwunden, restliche Vor-/Nachteile und SF ---
test('1.136: Blutmagie – Probe, AsP aus Blut, Bezahlung und Zuschläge; Borbaradianer', async () => {
  const r = await page.evaluate((h) => {
    const H = globalThis.__herdfeuer, k = structuredClone(h), n = [...H.zauberDaten.keys()].find((x) => /^Ignifaxius/i.test(x));
    k.sf = { Blutmagie: {} }; k.magie.rk = [{ id: 'r', name: 'Ritualkenntnis', spalte: 'E', rkw: 10 }]; k.talente.Selbstbeherrschung = { taw: 10 };
    const w = (x, q, lep, v = 0.2) => { const o = H.blutRitual(x, H.berechneWerte(x), { quelle: q, lep }, () => v); const y = structuredClone(x); o.aenderung(y); return [o.erg.ok, o.asp, o.sp, y.magie.blutAsP ?? 0]; };
    const ohne = structuredClone(k); ohne.magie.rk = [];
    const p = structuredClone(k); p.magie.blutAsP = 7; const rest = [H.blutZahlen(p, 10), p.magie.blutAsP];
    const bor = structuredClone(k); bor.magie.reps = ['Bor']; bor.zauber = { [n]: { zfw: 10, rep: 'Bor' } }; const mag = structuredClone(bor); mag.magie.reps = ['Mag']; mag.zauber[n].rep = 'Mag';
    let fehler = ''; try { H.blutRitual(h, H.berechneWerte(h), { quelle: 'eigen', lep: 5 }); } catch (e) { fehler = e.message; }
    return { eigen: w(k, 'eigen', 5), tier: w(k, 'tier', 40), don: w(k, 'donarium', 40), dolch: w(k, 'dolch', 40), fehl: w(k, 'eigen', 5, 0.99), ohne: w(ohne, 'tier', 40), rest, fehler, erl: [H.blutErlaubt(bor, n), H.blutErlaubt(mag, n), H.blutErlaubt(mag, 'Invocatio minor'), H.blutErlaubt(mag, 'Beschwörung vereiteln')],
      kost: [H.kostenRep(bor, n, '12', true, null, { blut: true }), H.kostenRep(bor, n, '60', true, null, { blut: true }), H.kostenRep(bor, n, '12', true, null, { blut: true, blutBesch: true })].map(Number) };
  }, await held());
  assert.deepEqual(r.eigen, [true, 5, 7, 5]); assert.deepEqual(r.tier, [true, 4, 0, 4]); assert.equal(r.don[1], 8); assert.equal(r.dolch[1], 20);
  assert.deepEqual(r.fehl, [false, 0, 0, 0]); assert.equal(r.ohne[0], true); assert.deepEqual(r.rest, [3, 0]); assert.match(r.fehler, /Blutmagie fehlt/);
  assert.deepEqual(r.erl, [true, false, true, false]); assert.deepEqual(r.kost, [14, 63, 12]);
});
test('1.136: Armwunden, Aussehen, Verwöhnt, Sucht, Zauberhaar, Körpergebundene Kraft, Artefaktgebunden, Zielschwierigkeiten', async () => {
  const r = await page.evaluate((h) => {
    const H = globalThis.__herdfeuer, W = (vn, x = {}) => { const k = structuredClone(h); k.vn = Object.fromEntries(Object.entries(vn).map(([n, s]) => [n, { stufe: s }])); return Object.assign(k, x); };
    h.opt = { ...h.opt }; h.talente = { ...h.talente, 'Schlösser Knacken': { taw: 5 }, Klettern: { taw: 5 }, Etikette: { taw: 5 } };
    const a = W({}); a.wunden = [0, 0, 0, 2, 0, 0, 0, 0];
    const t = (k, n, sf, v = 0.6) => H.talentProbe(k, H.berechneWerte(k), n, { mod: 0, sf }, () => v);
    const arm = 'Armwunde Schwertarm', sch = (o) => o.schritte.map((s) => `${s.text} ${s.wert}`).join('|');
    const eig = (sf) => Number(H.eigenschaftsProbe(a, H.berechneWerte(a), 'FF', { mod: 0, sf }, () => 0.5).schritte.find((s) => s.text === '= Zielwert').wert);
    const m = (vn, art, n) => H.probenMods(W(vn), art, n, '').filter((x) => /^VN/.test(x.name)).map((x) => x.wert);
    const nacht = (vn, o, v) => { const e = H.nachtruhe(W(vn), { umst: 0, stunden: 8, ...o }, () => v).erg; return Number(e.schritte.find((s) => s.text === '= LeP-Regeneration').wert); };
    const asp = (vn, kurz) => { const k = W({ Vollzauberer: 0, ...vn }); k.magie.haarKurz = kurz; return H.berechneWerte(k).aspMax; };
    const z = [...H.zauberDaten.keys()].find((x) => /^Ignifaxius/i.test(x)), zp = (vn, zfw, o) => { const k = W({ Vollzauberer: 0, ...vn }); k.zauber = { [z]: { zfw, rep: 'Mag' } }; k.magie.reps = ['Mag']; try { return sch(H.zauberProbe(k, H.berechneWerte(k), z, { mod: 0, sf: {}, ...o }, () => 0.3)); } catch (e) { return e.message; } };
    return { frage: H.probenMods(a, 'Talentprobe', 'Schlösser Knacken', 'Handwerk').some((x) => x.name === arm), keine: H.probenMods(a, 'Talentprobe', 'Etikette', 'Gesellschaft').some((x) => x.name === arm),
      p0: t(a, 'Schlösser Knacken', {}).punkte, p1: sch(t(a, 'Schlösser Knacken', { [arm]: true })), e: [eig({}), eig({ [arm]: true })],
      aus: [m({ Unansehnlich: 0 }, 'Talentprobe', 'Etikette'), m({ 'Herausragendes Aussehen': 0 }, 'Talentprobe', 'Etikette'), m({ Sucht: 6 }, 'Talentprobe', 'Klettern'), m({ 'Glück im Spiel': 0 }, 'Eigenschaftsprobe', 'IN')],
      n: [nacht({}, {}, 0.6), nacht({ Verwöhnt: 6 }, { ohneBett: true }, 0.6), nacht({ Verwöhnt: 6 }, {}, 0.6), nacht({ Sucht: 6 }, { entzug: true }, 0.6)],
      asp: [asp({}), asp({ Zauberhaar: 0 }), asp({ Zauberhaar: 0 }, true), asp({ 'Körpergebundene Kraft': 0 }), asp({ 'Körpergebundene Kraft': 0 }, true)],
      art: [zp({ Artefaktgebunden: 0 }, 5, { sf: { 'VN Artefaktgebunden': true } }), zp({ Artefaktgebunden: 0 }, 9, { sf: { 'VN Artefaktgebunden': true } })], ziel: zp({ Zielschwierigkeiten: 0, Farbenblind: 0 }, 9, { rep: { zielStufe: 3, zielMod: 2 } }) };
  }, await held());
  assert.equal(r.frage, true); assert.equal(r.keine, false); assert.match(r.p1, /Wunde Schwertarm: FF und KK -4/); assert.equal(r.e[1], r.e[0] - 4);
  assert.deepEqual(r.aus, [[-2], [3], [-2], [7]]);
  assert.equal(r.n[1], r.n[0] - 2, 'KO-Probe misslingt: Bonus weg und −1'); assert.equal(r.n[2], r.n[0]); assert.equal(r.n[3], 0);
  assert.equal(r.asp[1], r.asp[0] + 7); assert.equal(r.asp[2], r.asp[0]); assert.equal(r.asp[3], r.asp[0]); assert.equal(r.asp[4], r.asp[0] - Math.round(r.asp[0] / 5));
  assert.match(r.art[0], /Unter ZfW 7/); assert.match(r.art[1], /Traditionsartefakt \+7/); assert.match(r.ziel, /bis 7 Schritt \+6/); assert.match(r.ziel, /Farbenblind beim Zielen \+4/);
});
test('1.136: Eisenhagel, Geschützmeister, Wesen der Meister-SF', async () => {
  const r = await page.evaluate((h) => {
    const H = globalThis.__herdfeuer;
    const mk = (talent, sf, fkm = {}) => { const k = structuredClone(h); k.sf = Object.fromEntries(sf.map((s) => [s, {}])); k.kampf.talente[talent] = { taw: 12 }; k.kampf.fk = [{ id: 'f', name: 'X', talent, tp: '1W6', reichweiten: '2/4/8/12/20', tpEntf: '0/0/0/0/0', ladezeit: '20', gewicht: 1 }]; k.kampf.fkWaffe = 'f'; Object.assign(k.kampf.fkm, fkm); return k; };
    const z = (k) => { try { const o = H.kampfProbe(k, { art: 'FK', waffeId: 'f', man: 0, p: {}, mod: 0, sf: {} }, () => 0.3); return Number(o.schritte.find((s) => s.text === '= Zielwert')?.wert); } catch (e) { return e.message; } };
    return { h: [z(mk('Wurfmesser', [])), z(mk('Wurfmesser', ['Eisenhagel'], { hagel: 2 })), z(mk('Wurfmesser', ['Eisenhagel'], { hagel: 1 }))], g: [z(mk('Belagerungswaffen', [])), z(mk('Belagerungswaffen', ['Geschützmeister']))], l: H.fkLadezeit(mk('Belagerungswaffen', ['Geschützmeister']), { name: 'X', talent: 'Belagerungswaffen', ladezeit: '20' }).n };
  }, await held());
  assert.equal(typeof r.h[0], 'number', String(r.h[0])); assert.equal(r.h[1], r.h[0] - 4); assert.equal(r.h[2], r.h[0]); assert.equal(r.g[1], r.g[0] + 2); assert.equal(r.l, 15);
});

// --- 1.137.0: Meister-SF der Beschwörung, Zahlung, restliche SF und Nachteile ---
test('1.137: Chimärenmeister, Golembauer, Nekromant, Signaturkenntnis – Anrufung und Kontrollprobe', async () => {
  const r = await page.evaluate((h) => {
    const H = globalThis.__herdfeuer, find = (re) => [...H.zauberDaten.keys()].find((x) => re.test(x));
    const mk = (n, sf) => { const k = structuredClone(h); k.zauber = { [n]: { zfw: 10, rep: 'Mag' } }; k.magie.reps = ['Mag']; k.sf = Object.fromEntries(sf.map((s) => [s, {}])); return k; };
    const an = { typ: 4, bs: 5, wn: 0, ausr: 0, faeh: 0, zeit: 0, ort: 0, gesch: 0, mat: 0, eig: 0, sonst: 0 }, ko = { gefolgschaft: false, lo: 10, schwierigkeit: 4, gesin: 0, dauer: 0, verst: 0, bez: 0, gk: 0, blut: 0, zfpEinsatz: 0 };
    const A = (n, sf) => { const k = mk(n, sf), o = H.beschwoerung(k, H.berechneWerte(k), n, an, () => 0.05); return o.schritte.filter((s) => /^SF /.test(s.text)).map((s) => s.text + s.wert).concat(o.punkte); };
    const K = (n, sf, gef = false) => { const k = mk(n, sf); return Number(H.kontrolle(k, H.berechneWerte(k), n, an, { ...ko, gefolgschaft: gef }, () => 0.3).schritte.find((s) => s.text === '= Zielwert').wert); };
    const c = find(/^Chimaeroform/i), g = find(/^Stein wandle/i), s = find(/^Skelettarius/i), o = 'Odem Arcanum', odem = mk(o, ['Signaturkenntnis']);
    const z = (sf) => H.zauberProbe(odem, H.berechneWerte(odem), o, { mod: 5, sf }, () => 0.3).punkte;
    return { c: [A(c, []), A(c, ['Chimärenmeister']), A(c, ['Golembauer'])], g: [A(g, []), A(g, ['Golembauer'])], kc: [K(c, []), K(c, ['Chimärenmeister']), K(c, [], true), K(c, ['Chimärenmeister'], true)], ks: [K(s, []), K(s, ['Nekromant'])], sig: [H.probenMods(odem, 'Zauberprobe', o, '').some((x) => x.name === 'Signaturkenntnis'), z({}), z({ Signaturkenntnis: true })] };
  }, await held());
  assert.equal(r.c[1].at(-1), r.c[0].at(-1) + 3); assert.match(r.c[1][0], /Chimärenmeister/); assert.deepEqual(r.c[2], r.c[0]);
  assert.equal(r.g[1].at(-1), r.g[0].at(-1) + 3); assert.equal(r.kc[1], r.kc[0] + 3); assert.equal(r.kc[3], r.kc[2]); assert.equal(r.ks[1], r.ks[0] + 2);
  assert.equal(r.sig[0], true); assert.equal(r.sig[2], r.sig[1] + 2);
});
test('1.137: Beschwörung bezahlen, Dämonenbindung, Druidenrache, Ottagaldr, UNITATIO', async () => {
  const r = await page.evaluate((h) => {
    const H = globalThis.__herdfeuer, B = H.beschw, n = [...H.zauberDaten.keys()].find((x) => /^Ignifaxius/i.test(x));
    const mk = (sf, x = {}) => { const k = structuredClone(h); k.vn = { ...k.vn, Vollzauberer: { stufe: 0 } }; k.sf = Object.fromEntries(sf.map((s) => [s, {}])); k.zauber = { [n]: { zfw: 6, rep: 'Mag' } }; k.magie.reps = ['Mag']; k.energie.asp = 20; Object.assign(k.magie, x); return k; };
    const f = (fn) => { try { fn(); return ''; } catch (e) { return e.message; } }, st = (k) => [H.berechneWerte(k).asp, k.magie.blutAsP ?? 0];
    const a = mk([], { blutAsP: 8 }); B.beschwoerungZahlen(a, 11, true); const b = mk([], { blutAsP: 8 }); B.beschwoerungZahlen(b, 11, false);
    const g = mk(['Dämonenbindung I'], { gebunden: [{ id: 'x', name: 'Zant' }] }); const n1 = B.nachtBindung(g, 'x', 'asp', () => 0.5), arm = mk([], { gebunden: [{ id: 'x', name: 'Zant' }] }); arm.energie.asp = 1; const n2 = B.nachtBindung(arm, 'x', 'asp', () => 0.5);
    const d = mk([]), w0 = H.berechneWerte(d), plus = B.druidenrache(d), w1 = H.berechneWerte(d), dz = H.zauberProbe(d, w1, n, { mod: 0, sf: {} }, () => 0.05).punkte; B.racheZurueck(d);
    const o = mk(['Ottagaldr']); B.ottaBeginnen(o, 50, 2); const ok1 = H.blutErlaubt(o, n), rest = H.blutZahlen(o, 10, false, () => 0.5), nach = [rest, o.magie.blutAsP, o.magie.otta, o.erschoepfung], kost = Number(H.kostenRep(o, n, '12', true, null, { blut: true })); H.blutZahlen(o, 1, false, () => 0.5);
    const s = mk(['Ottagaldr']); s.talente.Selbstbeherrschung = { taw: 12 }; const vor = H.berechneWerte(s), bs = B.bundsaenger(s, vor, { lep: 5, rune: 6 }, () => 0.05); bs.aenderung(s); const nb = H.berechneWerte(s);
    const u = mk([]), z = (rep) => H.zauberProbe(u, H.berechneWerte(u), n, { mod: 0, sf: {}, rep }, () => 0.05).punkte;
    return { a: st(a), b: st(b), zu: f(() => B.beschwoerungZahlen(mk([]), 25, false)), dk: [B.dienstKosten(mk([]), 1, 10), B.dienstKosten(mk([]), 1, 10, { bez: 2 }), B.dienstKosten(mk([]), 1, 10, { zfp: 9 }), B.dienstKosten(mk([]), 1, 10, { zfp: 40 }), B.dienstKosten(mk(['Höhere Dämonenbindung']), 1, 12, { zfp: 9 }), B.dienstKosten(mk(['Höhere Dämonenbindung']), 2, 12)],
      sk: [B.skelettKosten(mk([]), 'skelett', 1), B.skelettKosten(mk([]), 'zombie', 3), B.skelettKosten(mk(['Nekromant']), 'zombie', 3), B.skelettKosten(mk(['Nekromant']), 'mumie', 1)], bind: [B.bindbar(g, 'Invocatio minor'), B.bindbar(g, 'Invocatio maior')], n1: [n1.ok, st(g)[0]], n2: [n2.ok, st(arm)[0]],
      rache: [plus === w0.lep + w0.aup + w0.eig.KO + w0.eig.CH + w0.eig.MU, w1.asp - w0.asp - plus, dz, H.berechneWerte(d).asp], otta: [ok1, nach, kost, o.magie.otta, o.magie.blutAsP], bs: [bs.erg.ok, vor.lep - nb.lep, vor.aup - nb.aup, s.erschoepfung], zuviel: f(() => B.bundsaenger(s, nb, { lep: 9, rune: 6 })),
      u: [z({}), z({ bund: true, bundN: 3, bundOk: 2, bundSF: 1 }), z({ bund: true, bundN: 9, bundOk: 9, bundSF: 20 })], uk: [Number(H.kostenRep(u, n, '14', true, null, { bund: true, bundN: 3 })), Number(H.kostenRep(u, n, '14', true, null, {}))] };
  }, await held());
  assert.deepEqual(r.a, [17, 0]); assert.deepEqual(r.b, [9, 8]); assert.match(r.zu, /25 AsP nötig/);
  assert.deepEqual(r.dk, [10, 14, 7, 5, 8, 12]);
  assert.deepEqual(r.sk, [{ asp: 11, kontrolle: 3, sr: 1 }, { asp: 24, kontrolle: 6, sr: 2 }, { asp: 21, kontrolle: 6, sr: 2 }, { asp: 11, kontrolle: 5, sr: 2 }]);
  assert.deepEqual(r.bind, [true, false]); assert.deepEqual(r.n1, [true, 16]); assert.deepEqual(r.n2, [false, 1]);
  assert.deepEqual(r.rache, [true, 0, 18, 20]); assert.deepEqual(r.otta, [true, [0, 36, 1, 2], 12, 0, 0]);
  assert.deepEqual(r.bs, [true, 5, 5, 1]); assert.match(r.zuviel, /Höchstens 6 LeP/); assert.deepEqual(r.u, [6, 9, 12]); assert.deepEqual(r.uk, [5, 14]);
});
test('1.137: Spießgespann, MR-Malus als Effekt', async () => {
  const r = await page.evaluate((h) => {
    const H = globalThis.__herdfeuer, mk = (sf) => { const k = structuredClone(h); k.opt = { ...k.opt }; k.sf = Object.fromEntries(sf.map((s) => [s, {}])); k.kampf.talente.Speere = { taw: 12, at: 6 }; k.kampf.nk = [{ id: 'p', name: 'Pike', talent: 'Speere', tp: '1W6+5', tpkk: '14/4', ini: -2, wmAt: -1, wmPa: -2, dk: 'P', bf: 6, gewicht: 180, laenge: 350, fuehrung: 'normal' }]; return k; };
    const S = (k, g, krit) => H.schaden(k, { waffeId: 'p', talent: 'Speere', tp: '1W6+5', wuchtTP: 0, tpFaktor: 1, fkTP: 0, entfTP: 0, kritisch: krit }, { ausdruck: '1W6+5', gespann: g }, () => 0.5), kk = H.berechneWerte(h).eig.KK, an = H.regelAn(h, 'TPKK');
    const m = (vn, art, n) => { const k = structuredClone(h); k.vn = { [vn]: { stufe: 7 } }; return H.probenMods(k, art, n, '').filter((x) => /^VN/.test(x.name)).map((x) => [x.wert, x.abfrage]); };
    const e = structuredClone(h); e.kampf.effekte = [{ id: 'a', name: 'Arkanophobie', rest: 3, einheit: 'SR', mods: { mr: -3 } }];
    return { s: [S(mk([]), 0).punkte, S(mk(['Spießgespann']), 13).punkte, S(mk(['Spießgespann']), 0).punkte, S(mk(['Spießgespann']), 13, true).punkte], kk, an, mr: H.berechneWerte(h).mr - H.berechneWerte(e).mr };
  }, await held());
  const bon = (x) => (r.an ? Math.trunc((x - 14) / 4) : 0);
  assert.deepEqual(r.s, [9 + bon(r.kk), 18 + bon(r.kk + 13), 9 + bon(r.kk), 18 + bon(r.kk + 13)]);
  assert.equal(r.mr, 3);
});

// --- 1.139.0 ---
test('1.139: Vorteile und Nachteile in Proben – Schlechte Eigenschaften, mehrere zugleich, Rechenweg', async () => {
  const r = await page.evaluate((h) => {
    const H = globalThis.__herdfeuer, k = structuredClone(h);
    k.vn = { Jähzorn: { stufe: 7 }, Höhenangst: { stufe: 5 }, Vorurteile: { stufe: 6, ziel: 'Orks' }, Weltfremd: { stufe: 4 }, Neugier: { stufe: 0 }, Eisern: { stufe: 0 }, 'Innerer Kompass': { stufe: 0 } };
    k.talente = { ...k.talente, Klettern: { taw: 15 }, Orientierung: { taw: 9 } };
    const w = H.berechneWerte(k), q = (a, n) => H.probenMods(k, a, n, '').filter((y) => /^VN/.test(y.name) && y.name !== 'VN Weltfremd').map((y) => [y.label, y.wert]);
    const t = (n, sf) => { const o = H.talentProbe(k, w, n, { mod: 0, sf }, () => 0.05); return [o.punkte, o.schritte.filter((s) => /^(Vorteil|Nachteil) /.test(s.text)).map((s) => s.text + ' ' + s.wert)]; };
    const komp = H.probenMods(k, 'Talentprobe', 'Orientierung', '').filter((x) => x.vn === 'Innerer Kompass').map((x) => x.name);
    const e = (sf) => Number(H.eigenschaftsProbe(k, w, 'MU', { mod: 0, sf }, () => 0.5).schritte.find((s) => s.text === '= Zielwert').wert);
    return { tal: q('Talentprobe', 'Klettern'), eig: q('Eigenschaftsprobe', 'MU'), zau: q('Zauberprobe', 'Odem Arcanum'), a: t('Klettern', {}), b: t('Klettern', { 'VN Höhenangst': true, 'VN Vorurteile': true }), c: t('Klettern', { 'VN Höhenangst': false }), o: t('Orientierung', { 'VN Höhenangst': true, [komp[0]]: true }), n: komp.length, e: [e({}), e({ 'VN Jähzorn': true })] };
  }, await held());
  assert.deepEqual(r.tal, [['Jähzorn 7', -7], ['Höhenangst 5', -5], ['Vorurteile (Orks) 6', -6]]);
  assert.deepEqual(r.eig.map((x) => x[1]), [-4, -3, -3]); assert.deepEqual(r.zau, []);
  assert.deepEqual([r.a, r.b, r.c].map((x) => x[0]), [15, 4, 15]); assert.deepEqual(r.b[1], ['Nachteil Höhenangst 5 +5', 'Nachteil Vorurteile (Orks) 6 +6']);
  assert.equal(r.n, 2); assert.equal(r.o[1].length, 2); assert.match(r.o[1].join(), /Vorteil Innerer Kompass (-|−)7/); assert.equal(r.e[1], r.e[0] - 4);
});
test('1.139: jeder Vorteil und Nachteil der Tabelle erscheint in passenden Proben (WdH S. 246–274)', async () => {
  const r = await page.evaluate((h) => {
    const H = globalThis.__herdfeuer, g = (vn, art, n, ziel) => { const k = structuredClone(h); k.vn = { [vn]: { stufe: 0, ...(ziel ? { ziel } : {}) } }; k.talente.Magiegespür = { taw: 0 }; return H.probenMods(k, art, n, '').filter((x) => x.vn === vn).map((x) => x.wert); };
    const T = 'Talentprobe', E = 'Eigenschaftsprobe', Z = 'Zauberprobe';
    const alleDa = H.vnProben.map(([vn]) => vn).filter((vn) => !H.vnDaten.has(vn));
    const k = structuredClone(h); k.vn = { Vollzauberer: { stufe: 0 }, Meisterhandwerk: { stufe: 0, ziel: 'Klettern, Kochen' } }; k.talente.Klettern = { taw: 7 }; k.energie.asp = 3;
    const mh = (n) => H.talentProbe(k, H.berechneWerte(k), 'Klettern', { mod: 0, sf: { 'VN Meisterhandwerk': n } }, () => 0.05).punkte;
    const m = structuredClone(h); m.vn = {}; m.talente.Magiegespür = { taw: 11 };
    return { alleDa, w: [g('Wohlklang', T, 'Singen'), g('Wohlklang', T, 'Etikette'), g('Wohlklang', T, 'Klettern'), g('Tierfreund', T, 'Reiten'), g('Tierfreund', Z, 'Sanftmut'), g('Eidetisches Gedächtnis', E, 'KL'), g('Eidetisches Gedächtnis', E, 'MU'), g('Resistenz gegen Krankheiten', E, 'KO'), g('Immunität gegen Gift (alle Gifte)', E, 'KO'), g('Eigeboren', T, 'Betören'), g('Richtungssinn', T, 'Wildnisleben'), g('Entfernungssinn', E, 'IN')],
      n: [g('Lichtscheu', T, 'Klettern'), g('Lichtscheu', E, 'MU'), g('Lichtscheu', Z, 'Odem Arcanum'), g('Übler Geruch', T, 'Etikette'), g('Raubtiergeruch', T, 'Reiten'), g('Sprachfehler', T, 'Überreden'), g('Impulsiv', E, 'IN'), g('Unansehnlich', E, 'CH')],
      s: [g('Kräfteschub', E, 'KK'), g('Kräfteschub', E, 'MU'), g('Talentschub', T, 'Klettern', 'Klettern'), g('Talentschub', T, 'Kochen', 'Klettern')], mh: [mh(0), mh(1), mh(9)], max: H.probenMods(k, T, 'Klettern', '').find((x) => x.eigen)?.max, mg: H.probenMods(m, Z, 'Odem Arcanum', '').find((x) => x.name === 'VN Magiegespür')?.wert };
  }, await held());
  assert.deepEqual(r.alleDa, [], 'alle Namen stehen im Katalog');
  assert.deepEqual(r.w, [[5], [2], [], [3, 2], [3], [7], [], [7], [15], [3], [5], [3]]);
  assert.deepEqual(r.n, [[-3], [-1], [-3], [-2], [-5], [-3], [-5], [-2]]);
  assert.deepEqual(r.s, [['?'], [], ['?'], []]); assert.deepEqual(r.mh, [7, 9, 13]); assert.equal(r.max, 3); assert.equal(r.mg, 2);
});

// --- 1.140.0 ---
test('1.140: Schutzgeist – Patzer abwenden, wiederholen, Wurf senken; Begabung für Rituale (WdH S. 248, 256)', async () => {
  const r = await page.evaluate((h) => {
    const H = globalThis.__herdfeuer, k = structuredClone(h); k.vn = { Viertelzauberer: { stufe: 0 }, Schutzgeist: { stufe: 0 } }; k.talente.Klettern = { taw: 5 }; k.energie.asp = 4;
    const w = H.berechneWerte(k), folge = (l) => { let i = 0; return () => (l[i++ % l.length] - 0.5) / 20; }, st = (art, name) => ({ art, name, held: k, werte: w, opt: { mod: 0, sf: {} } });
    const T = (l) => H.talentProbe(k, w, 'Klettern', { mod: 0, sf: {} }, folge(l)), f = (fn) => { try { fn(); return ''; } catch (e) { return e.message; } };
    const pat = T([20, 20, 5]), a = H.schutzgeist(k, st('tal', 'Klettern'), pat, 'patzer');
    const mi = T([19, 19, 19]), b = H.schutzgeist(k, st('tal', 'Klettern'), mi, 'neu', 0, folge([3, 3, 3])), c = H.schutzgeist(k, st('tal', 'Klettern'), mi, 'wurf', 1);
    const e0 = H.eigenschaftsProbe(k, w, 'MU', { mod: 0, sf: {} }, folge([w.eig.MU + 3])), e1 = H.schutzgeist(k, st('eig', 'MU'), e0, 'wurf', 0), x = structuredClone(k); e1.aenderung(x);
    const tief = H.schutzgeist(k, st('eig', 'MU'), H.eigenschaftsProbe(k, w, 'MU', { mod: 0, sf: {} }, folge([4])), 'wurf', 0).erg.wuerfel[0].w, leer = structuredClone(k); leer.energie.asp = 0;
    const rit = (ziel, name = 'Hexenfluch: Pestilenz') => { const q = structuredClone(h); q.vn = ziel ? { 'Begabung für [Ritual]': { stufe: 2, ziel } } : {}; q.magie.rk = [{ id: 'r', name: 'RK', spalte: 'E', rkw: 12 }]; return H.ritualProbe(q, H.berechneWerte(q), { id: 'z', name, probe: ['MU', 'KL', 'CH'], rk: 'r', rkId: 'r', kosten: '' }, 5, () => 0.05).punkte; };
    return { pat: [pat.text, a.erg.text, a.erg.ok, a.asp], b: [mi.ok, b.erg.ok, b.erg.text], c: c.erg.wuerfel.map((y) => y.w), e: [e0.ok, e1.erg.ok, H.berechneWerte(x).asp], tief, leer: f(() => H.schutzgeist(leer, st('tal', 'Klettern'), mi, 'neu')), ok: f(() => H.schutzgeist(k, st('tal', 'Klettern'), T([3, 3, 3]), 'neu')), r: [rit(''), rit('Hexenfluch: Pestilenz'), rit('hexenfluch: pestilenz', 'Hexenfluch: Pestilenz (Aktivierung)'), rit('Anderes')] };
  }, await held());
  assert.match(r.pat[0], /PATZER/); assert.doesNotMatch(r.pat[1], /PATZER/); assert.match(r.pat[1], /abgewendet/); assert.deepEqual(r.pat.slice(2), [false, 4]);
  assert.equal(r.b[0], false); assert.equal(r.b[1], true); assert.match(r.b[2], /Schutzgeist/); assert.deepEqual(r.c, [19, 15, 19]);
  assert.deepEqual(r.e, [false, true, 0]); assert.equal(r.tief, 2); assert.match(r.leer, /mindestens 1 AsP/); assert.match(r.ok, /Nur misslungene/);
  assert.deepEqual(r.r, [7, 10, 10, 7]);
});

test('1.141 Kampfrunde vom Meister: Held zieht nach, Spieler startet keine neue Runde', async () => {
  const r = await page.evaluate(() => {
    const H = __herdfeuer, h = H.neuerHeld ? H.neuerHeld() : JSON.parse(JSON.stringify(H.aktHeld?.value ?? null));
    const mit = { a: { held: 'Alrik', ini: 12 }, b: { held: 'Bosper', ini: 9 } }, k = { aktiv: true, kr: 3, dran: 'b' };
    const zug = [H.zugNaechster(mit, k, true), H.zugNaechster(mit, k), H.zugNaechster(mit, { ...k, dran: 'ende' }), H.zugNaechster(mit, { ...k, dran: 'a' }, true)];
    const spalten = [H.spaltenAnteil('karte', 'meister') > 0.6, H.spaltenAnteil('kampf', 'gruppe')];
    if (!h) return { zug, spalten, runde: null };
    const kr = (nr, ini) => ({ ...h, kampf: { ...h.kampf, effekte: [{ id: 'x', name: 'Test', rest: 5, einheit: 'KR', mods: {} }], kr: { ...h.kampf.kr, nr, ini } } });
    const lauf = (nr, ini, soll) => { const x = JSON.parse(JSON.stringify(kr(nr, ini))), f = H.rundeFolgen(x, soll); f?.aenderung(x); return [x.kampf.kr.nr, x.kampf.effekte[0]?.rest]; };
    return { zug, spalten, runde: [lauf(0, 11, 4), lauf(2, 11, 4), lauf(4, 11, 4), lauf(6, 11, 1), lauf(0, null, 4)] };
  });
  assert.deepEqual(r.zug, [{ dran: 'ende' }, { dran: 'a', kr: 4 }, { dran: 'a', kr: 4 }, { dran: 'b', kr: 3 }]);
  assert.deepEqual(r.spalten, [true, 0.5]);
  // neu dabei: nur Zahl; sonst je Runde ein Schritt samt Effekten; ohne INI nichts
  assert.deepEqual(r.runde, [[4, 5], [3, 4], [4, 5], [1, 5], [0, 5]]);
});

test('1.142 Gegner: Angriffe, Schaden, Abwehr, Zauber und Kampfbedingungen', async () => {
  const r = await page.evaluate(() => {
    const H = __herdfeuer, folge = (...w) => { let i = 0; return () => (w[i++] - 0.5) / 20; };
    const bk = H.WESEN.find((w) => w.n === 'Borkenbär'), g = { ...H.wesenZuGegner(bk), lep: 45, wunden: 1 };
    const an = H.gegnerAngriffe(g), alt = H.gegnerAngriffe({ name: 'Borkenbär 2', at: 9, tp: '1W6+3' });
    const at = (w, o) => { const x = H.gegnerAttacke(g, an[0], o, folge(...w)); return [x.ok, x.krit, x.gluck, x.patzer]; };
    const w6 = (n) => () => (n - 0.5) / 6;
    const h = H.neuerHeld();
    H.lageUebernehmen(h, { t: 1, v: 1, helden: { [h.id]: 'Hinterhalt' }, gegner: true, sicht: 'Dunkelheit', wasser: 'trocken', ueberzahl: 2 }, true).aenderung(h);
    const lage = [h.kampf.ks.sicht, h.kampf.ks.ueberr, h.kampf.ks.ueberzahl, h.kampf.fkm.sicht, h.kampf.kr.ueberr, h.kampf.kr.ueberrPA];
    H.lageLoesen(h);
    return {
      an: an.map((a) => [a.n, a.at, a.tp]), alt: alt.map((a) => a.at),
      // AT 11, 1 Wunde −2 = 9
      at: [at([9]), at([10]), at([10], { ueberrascht: true }), at([1, 9]), at([1, 10]), at([20, 5]), at([20, 15]), at([8], { ansage: 'Finte', x: 2 })],
      sch: [H.gegnerSchaden('1W6+3', {}, w6(4)).tp, H.gegnerSchaden('1W6+3', { krit: true, plus: 2 }, w6(4)).tp],
      // PA 8: halb 4, Wunde −2
      pa: [H.gegnerAbwehr(g, {}, folge(6)).ok, H.gegnerAbwehr(g, {}, folge(7)).ok, H.gegnerAbwehr(g, { halb: true }, folge(3)).ok],
      tp: ['1W6 (+Gift)', '1W3 (A)', '1W6 SP', '1W6−1'].map((x) => { const t = H.tpZerlegen(x); return [t.tp, t.tpA, t.sp, t.zusatz]; }),
      zau: H.gegnerZauber({ name: 'Erbe der Gräber' }).map((z) => [z.n, z.zfw, !!z.kat]),
      eig: H.gegnerEigenschaften({ name: 'Erbe der Gräber' }).KL, faeh: H.gegnerFaehigkeiten(g).kampf,
      lage, danach: [h.kampf.ks.sicht, h.kampf.ks.ueberr, h.kampf.fkm.sicht, h.kampf.lage],
      fehlt: H.iniFehlt({ a: { ini: 5, kampfT: 1 }, b: { ini: 5, kampfT: 2 }, c: { ini: null }, d: {} }, { lage: { t: 2, helden: { d: 'nicht' } } }),
    };
  });
  assert.deepEqual(r.an, [['Tatze', 11, '1W6+3'], ['Biss', 12, '2W6+2']]);
  assert.deepEqual(r.alt, [9, 12]);
  const [ja, nein] = [[true, false, false, false], [false, false, false, false]];
  assert.deepEqual(r.at, [ja, nein, ja, [true, true, true, false], [true, false, true, false], nein, [false, false, false, true], nein]);
  assert.deepEqual(r.sch, [7, 16]);
  assert.deepEqual(r.pa, [true, false, false]);
  assert.deepEqual(r.tp, [['1W6', false, false, '1W6 (+Gift)'], ['1W3', true, false, ''], ['1W6', false, true, ''], ['1W6-1', false, false, '']]);
  assert.deepEqual(r.zau.slice(0, 3), [['Armatrutz', 10, true], ['Blitz dich', 12, true], ['Dupplicatus', 7, true]]);
  assert.equal(r.zau.at(-1)[0], 'Invocatio minor');
  assert.equal(r.eig, 15);
  assert.deepEqual(r.faeh, ['Doppelangriff']);
  assert.deepEqual(r.lage, ['Dunkelheit', 'nein', 2, 'Finsternis (+8)', 'Hinterhalt', 1]);
  assert.deepEqual(r.danach.slice(0, 3), ['klar', 'nein', 'klar']);
  assert.deepEqual(r.fehlt, ['a', 'c']);
});

test('1.143: Treffer und Zauberwirkung auf Gegner (RS, Wunden, TP(A), Dauer)', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, g = { name: 'Räuber', lep: 30, lepMax: 30, at: 12, pa: 10, ini: 11, rs: 3, ko: 12, ws: 6, wr: 'held', wunden: 0 };
    const t = (o, x = g) => { const y = H.trefferAuf(x, o); return [y.sp, y.wunden, y.lep, y.g.aus]; };
    const corpo = H.zauberAufGegner('Corpofrigo Kälteschock', { p: 5 }), mit = { ...g, effekte: [{ ...corpo, name: 'C', ab: 2 }] };
    return {
      t: [t({ tp: 8 }), t({ tp: 11 }), t({ tp: 11, krit: true }), t({ tp: 11, sp: true }), t({ tp: 11, tpA: true }), t({ tp: 40 })],
      corpo, plumb: H.zauberAufGegner('Plumbumbarum schwerer Arm', { p: 4, dauer: { rest: 2, einheit: 'SR' } }), feuer: H.zauberAufGegner('Ignifaxius Flammenstrahl', { p: 4, tp: 23, element: 'Feuer' }),
      eff: ((e) => [e.at, e.pa, e.ini])(H.gegnerEffektiv(mit)),
      pa: [0.25, 0.3].map((w) => H.gegnerAbwehr(mit, {}, () => w).ok), // PA 10 − 4 = 6
      runde: [2, 3, 6, 7].map((k) => H.gegnerRunde(mit, k)?.map((x) => x.rest) ?? null),
    };
  });
  assert.deepEqual(r.t, [[5, 0, 25, false], [8, 1, 22, false], [8, 2, 22, false], [11, 1, 19, false], [4, 0, 26, false], [37, 3, -7, true]]);
  assert.deepEqual([r.corpo.at, r.corpo.pa, r.corpo.ini, r.corpo.rest], [-4, -4, -4, 5]);
  assert.deepEqual([r.plumb.at, r.plumb.ini, r.plumb.rest], [-4, -4, 200]);
  assert.equal(r.feuer.rs, -2);
  assert.deepEqual(r.eff, [8, 6, 7]);
  assert.deepEqual(r.pa, [true, false]);
  assert.deepEqual(r.runde, [null, [4], [1], []]);
});

test('1.144: Elementare Nebenwirkungen auf Gegner und Begleiter in der Zugfolge', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, g = { name: 'Räuber', lep: 30, lepMax: 30, at: 12, pa: 10, ini: 11, rs: 0, ko: 12, ws: 6, wr: 'held', wunden: 0 };
    const e = (el, tp, p) => { const x = H.elementFolge(el, tp, p); return [x.eff, x.proben.map((q) => [q.eig, q.mod, q.folge.name, q.folge.rest])]; };
    const wolf = { id: 'b1', n: 'Wolf', lep: 20, lepMax: 20, ini: 14, kampfT: 5 }, held = { held: 'Alrik', ini: 10, kampfT: 5, begleiter: [wolf] };
    const reihe = (m, k = {}) => H.kampfReihe({ h: m }, { aktiv: true, lage: { t: 5, ...k }, gegner: { g } }).map((x) => x.id);
    const b = { id: 'b1', name: 'Wolf', wesen: 'Wolf', lep: 20, lepMax: 20, at: [{ n: 'Biss', at: 12, tp: '1W6+2' }], pa: 6, rs: 2 };
    H.begl.begleiterTreffer(b, { tp: 17, rs: true });
    return {
      el: { Eis: e('Eis', 23, 5), Erz: e('Erz', 23, 5), Luft: e('Luft', 23, 5), Wasser: e('Wasser', 23, 5), Humus: e('Humus', 23, 5), Feuer: e('Feuer', 23, 5) },
      frigi: H.zauberAufGegner('Frigifaxius', { p: 4, tp: 23, element: 'Eis' }),
      erz: [H.trefferAuf(g, { tp: 5 }).wunden, H.trefferAuf(g, { tp: 5, erz: true }).wunden, H.trefferAuf(g, { tp: 11, erz: true }).wunden],
      eig: [H.gegnerEig(g, 'KO'), H.gegnerEig({ ...g, effekte: [{ eig: { n: 'KO', w: -2 } }] }, 'KO')],
      probe: [H.gegnerProbe(12, 2, () => 0.45).ok, H.gegnerProbe(12, 2, () => 0.5).ok],
      reihe: [reihe(held), reihe({ ...held, begleiter: [{ ...wolf, nk: true }] }), reihe({ ...held, begleiter: [{ ...wolf, lep: 0 }] }), reihe(held, { helden: { 'h~b1': 'nicht' } }), reihe({ ...held, begleiter: [{ ...wolf, wunden: 2 }] })],
      wolf: [b.lep, b.wunden],
    };
  });
  const boden = (m) => ['KK', m, 'am Boden', 1];
  assert.deepEqual(r.el, { Eis: [{ ersch: 2, kr: 999 }, []], Erz: [{}, [boden(4)]], Luft: [{ ersch: 2, kr: 999 }, [boden(2)]], Wasser: [{}, [boden(2), ['KO', 2, 'kampfunfähig', 5]]], Humus: [{ eig: { n: 'KK', w: -2 }, kr: 500 }, []], Feuer: [{ rs: -2, kr: 999 }, []] });
  assert.deepEqual([r.frigi.ersch, r.frigi.rest], [2, 999]);
  assert.deepEqual(r.erz, [0, 1, 2]);
  assert.deepEqual(r.eig, [12, 10]);
  assert.deepEqual(r.probe, [true, false]);
  assert.deepEqual(r.reihe, [['h~b1', 'g', 'h'], ['g', 'h'], ['g', 'h'], ['g', 'h'], ['g', 'h', 'h~b1']]); // Gleichstand: Held vor Begleiter
  assert.deepEqual(r.wolf, [5, 1]);
});

test('1.145: Symbole für Schaden, Ausdauer und Heilung', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer;
    return [H.schadenSymbol(5, 'TP').art, H.schadenSymbol(5, 'SP').art, H.schadenSymbol(5, 'TP(A)').art, H.schadenSymbol(5, 'SP(A)').art];
  });
  assert.deepEqual(r, ['schaden', 'schaden', 'aup', 'aup']);
});

test('Aktionen je Kampfrunde: Soll, Verbrauch und Zusatzaktionen (WdS S. 53f., 71f.)', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, held = (sf = [], k = {}) => { const h = H.neuerHeld('A'); h.sf = Object.fromEntries(sf.map((x) => [x, {}])); Object.assign(h.kampf, { neben: 'keine', nebenName: '', nk: [{ talent: 'Schwerter' }, { talent: 'Dolche' }] }, k); h.kampf.kr = { ...h.kampf.kr, nr: 1, akt: 0, ini: 10, amBoden: 0, ...(k.kr ?? {}) }; return h; };
    const nach = (h, ...arten) => (arten.forEach((a) => H.aktionBuchen(h, a)), H.aktionenStand(h, 'Schwerter')), kurz = (s) => [s.soll, s.offen, s.zuviel, s.plaetze.filter((p) => p.weg).map((p) => p.k).join('+')];
    const alt = held(); alt.kampf.kr.akt = 1;
    const frei = held(); H.aktionBuchen(frei, 'at'); H.aktionUmschalten(frei, H.aktionenStand(frei).plaetze[0]);
    return {
      leer: kurz(nach(held())), at: kurz(nach(held(), 'at')), zwei: kurz(nach(held(), 'at', 'at')), drei: kurz(nach(held(), 'at', 'pa', 'pa')),
      schild: kurz(nach(held(['Schildkampf II'], { neben: 'Schild' }), 'pa', 'pa')), schildAt: kurz(nach(held(['Schildkampf II'], { neben: 'Schild' }), 'at', 'at', 'at')),
      turm: nach(held(['Schildkampf II'], { neben: 'Schild', nebenName: 'Turmschild' })).soll,
      links: kurz(nach(held(['Parierwaffen II', 'Tod von Links'], { neben: 'Parierwaffe' }), 'at', 'plus')),
      bk: nach(held(['Beidhändiger Kampf II'])).soll, bkZwei: H.aktionenStand(held(['Beidhändiger Kampf II']), 'Zweihandschwerter/-säbel').soll,
      aw: kurz(nach(held(['Schildkampf II'], { neben: 'Schild' }), 'aw', 'aw')),
      ini: nach(held([], { kr: { nr: 1, akt: 0, ini: -1, amBoden: 0 } })).plaetze.map((p) => p.k), alt: kurz(H.aktionenStand(alt)), frei: kurz(H.aktionenStand(frei)),
      frei2: (() => { const h = held(); ['pa', 'pa'].forEach((a) => H.aktionBuchen(h, a)); H.aktionUmschalten(h, H.aktionenStand(h).plaetze[1]); return kurz(H.aktionenStand(h)); })(),
      sturm: (() => { const h = held(); H.probeBuchen(h, 'AT', 10, 'Sturmangriff'); return kurz(H.aktionenStand(h)); })(),
      doppel: (() => { const h = held(['Beidhändiger Kampf II']); for (let i = 0; i < 2; i++) H.probeBuchen(h, 'AT', 15, 'Doppelangriff', { teile: 2 }); return kurz(H.aktionenStand(h, 'Schwerter')); })(),
      glueck: (() => { const h = held(); H.probeBuchen(h, 'PA', 0, '', { frei: true }); return kurz(H.aktionenStand(h)); })(),
      langIni: (() => { const h = held([], { kr: { ini: -1 } }); H.handlungBuchen(h, 2); return kurz(H.aktionenStand(h)); })(),
      langNach: (() => { const h = held(); H.aktionBuchen(h, 'at'); H.handlungBuchen(h, 2); return kurz(H.aktionenStand(h)); })(),
      art: [H.probenAktion('AT', 0, 'Passierschlag'), H.probenAktion('AT', 18, 'umgewandelte Abwehraktion'), H.probenAktion('PA', 13), H.probenAktion('FK', 0)],
      zd: [H.zauberAktionen('5 Akt'), H.zauberAktionen('1 Akt'), H.zauberAktionen('2 Akt', null, { 1: 1 }), H.zauberAktionen('1 SR')],
    };
  });
  assert.deepEqual(r, {
    leer: [2, 2, 0, ''], at: [2, 1, 0, 'at'], zwei: [2, 0, 0, 'at+pa'], drei: [2, 0, 1, 'at+pa'],
    schild: [3, 1, 0, 'pa+plus'], schildAt: [3, 1, 1, 'at+pa'], turm: 2, links: [3, 1, 0, 'at+plus'], bk: 3, bkZwei: 2, aw: [3, 1, 0, 'at+pa'],
    ini: ['pa'], alt: [2, 1, 0, 'at'], frei: [2, 2, 0, ''], frei2: [2, 1, 0, 'at'], sturm: [2, 0, 0, 'at+pa'], doppel: [2, 1, 0, 'at'], glueck: [2, 2, 0, ''], langIni: [1, 0, 0, 'pa'], langNach: [2, 0, 0, 'at+pa'], art: ['', 'pa', 'plus', 'at'], zd: [5, 1, 1, 2],
  });
});

test('Zugfolge: Initiative ändert sich mitten in der Kampfrunde – niemand fällt aus, niemand ist doppelt dran', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, held = (ini, x = {}) => ({ held: 'x', ini, kampfT: 5, ...x }), g = (ini, x = {}) => ({ name: 'Ork', ini, lep: 30, lepMax: 30, ...x });
    const k = (dran, war, gegner, x = {}) => ({ aktiv: true, kr: 2, lage: { t: 5 }, dran, war: war && { t: 5, kr: 2, ids: Object.fromEntries(war.map((i) => [i, true])) }, gegner, ...x });
    const n = (mit, ka, sp) => { const z = H.zugNaechster(mit, ka, sp); return `${z.dran}/${z.kr ?? '-'}`; };
    const mit = { a: held(17), b: held(12) };
    return {
      // Ork A war mit INI 13 dran, sinkt durch Wunden auf 7: Berta (12) kommt noch
      gesunken: n(mit, k('g1', ['a', 'g1'], { g1: g(13, { wunden: 3 }), g2: g(5) })),
      danach: n(mit, k('b', ['a', 'g1', 'b'], { g1: g(13, { wunden: 3 }), g2: g(5) })),
      // Alrik sinkt nach seinem Zug unter die anderen: nicht noch einmal
      nichtDoppelt: n({ a: held(4), b: held(12) }, k('b', ['a', 'b'], { g2: g(3) })),
      // toter Gegner am Zug: weiter mit dem Nächsten, der noch nicht dran war
      tot: n(mit, k('g1', ['a', 'g1'], { g1: g(13, { aus: true }), g2: g(5) })),
      ende: n(mit, k('g2', ['a', 'b', 'g2'], { g2: g(5) })), endeSpieler: n(mit, k('b', ['a', 'g2', 'b'], { g2: g(5) }), true),
      // Meistergerät schläft: die Helden melden ihr Zugende selbst
      selbst: n({ a: held(17, { zug: 2 }), b: held(12, { zug: 2 }), c: held(11) }, k('c', ['a'], { g2: g(5) })),
      alterKampf: n({ a: held(17), b: held(12, { zug: 2, kampfT: 4 }) }, k('a', ['a'], {}, {})),
      // zweiter Kampf, wieder dieselbe Kampfrunde: die alte Mitschrift gilt nicht
      zweiterKampf: n({ a: held(17, { kampfT: 9 }), b: held(12, { kampfT: 9 }) }, { ...k('a', ['a', 'g1', 'b'], { g1: g(13) }), lage: { t: 9 } }),
      totLetzter: n(mit, k('g1', ['a', 'b', 'g1'], { g1: g(5, { aus: true }) }), true),
      ohneMitschrift: n(mit, k('a', null, { g1: g(13) })),
    };
  });
  assert.deepEqual(r, { gesunken: 'b/2', danach: 'g2/2', nichtDoppelt: 'g2/2', tot: 'b/2', ende: 'a/3', endeSpieler: 'ende/-', selbst: 'g2/2', alterKampf: 'a/3', zweiterKampf: 'g1/2', totLetzter: 'ende/-', ohneMitschrift: 'g1/2' });
});

test('1.154: schwere Fehler aus der Gesamtprüfung', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, wk = (n) => ({ name: n, schaden: [], teile: [] });
    const kosten = (n) => H.kostenAuswerten(H.zauberDaten.get(n)?.kosten, wk(n), () => 0)?.asp ?? null;
    // Import: Endwerte vom Bogen bleiben Endwerte, auch wenn die Rasse erst danach gewählt wird
    const imp = H.impText('Name: Rona\nMU 14 KL 12 IN 13 CH 11\nFF 10 GE 14 KO 15 KK 16', 'PDF');
    const a = H.heldAusImport({ ...imp, rasse: 'Thorwaler', kultur: 'Thorwal' }), b = H.heldAusImport(imp);
    b.rasse = 'Thorwaler'; H.impEigSetzen(b, b.ers.imp.eig);
    // Erschaffung zweimal abschließen: die Start-AP zählen nur einmal
    const e1 = H.erschaffungAbschluss(H.neuerHeld('E')).h, e2 = H.erschaffungAbschluss(e1).h;
    const ohneWaffe = H.neuerHeld('W'); ohneWaffe.kampf.waffe = null;
    return {
      eig: [H.berechneWerte(a).eig, H.berechneWerte(b).eig].map((x) => [x.MU, x.KO, x.KK]),
      ap: [e1.ap.gesamt > 0, e2.ap.gesamt - e1.ap.gesamt, e2.ap.ausgegeben - e1.ap.ausgegeben],
      waffe: H.heldNormieren(ohneWaffe).kampf.waffe,
      kosten: ['Paralysis starr wie Stein', 'Psychostabilis', 'Gardianum Zauberschild', 'Visibili Vanitar', 'Totes handle!', 'Zagibu Ubigaz', 'Ecliptifactus Schattenkraft', 'Animatio stummer Diener'].map(kosten),
      leer: [...H.zauberDaten.values()].filter((z) => !z.kosten || /^(speziell|siehe)/i.test(z.kosten)).map((z) => z.name),
    };
  });
  assert.deepEqual(r.eig, [[14, 15, 16], [14, 15, 16]]);
  assert.deepEqual(r.ap, [true, 0, 0]);
  assert.equal(r.waffe, '');
  assert.deepEqual(r.kosten, [11, 8, 3, 4, 8, 2, 5, 12]);
  assert.ok(r.leer.length <= 14, r.leer.join(', '));
});


test('1.154: Gezielter Stich und Todesstoß mit eigenem Namen, Schildzuschlag nur mit großem Schild', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, lauf = (man, neben, nebenName) => {
      const h = H.neuerHeld('S'); for (const k of Object.keys(h.eig)) h.eig[k].start = 14;
      for (const n of ['Finte', 'Gezielter Stich', 'Todesstoß', 'Schildkampf I', 'Schildkampf II']) h.sf[n] = {};
      h.kampf.talente.Dolche = { taw: 12, at: 6 }; h.kampf.nk = [{ id: 'd', name: 'Dolch', talent: 'Dolche', tp: '1W6+1', tpkk: '12/5', wmAt: 0, wmPa: -1, ini: 0, dk: 'H' }];
      Object.assign(h.kampf, { waffe: 'd', neben, nebenName });
      try { const w = H.kampfProbe(h, { mod: 0, man, x: 0, rs: 0, p: [], sf: {}, art: 'AT', waffeId: 'd', talent: 'Dolche', aw: { art: 0, fk: 0, nah: false } }, () => 0.3); return JSON.stringify(w); } catch (e) { return `Fehler: ${e.message}`; }
    };
    return [lauf(4, 'keine', ''), lauf(13, 'keine', ''), lauf(4, 'Schild', 'Großschild (Reiterschild)')];
  });
  for (const [i, n] of [[0, 'Gezielter Stich'], [1, 'Todesstoß'], [2, 'Gezielter Stich']]) { assert.ok(!r[i].startsWith('Fehler'), r[i]); assert.match(r[i], new RegExp(`${n}: Grunderschwernis`)); }
  assert.doesNotMatch(r[0], /mit Schild/); assert.match(r[2], /mit Schild/);
});

test('1.155: Manöver melden dem Meister ihre Wirkung; Treffer auf Gegner mit RS-Faktor, Ausdauer und Zusatzwunden', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, h = H.neuerHeld('M'); for (const k of Object.keys(h.eig)) h.eig[k].start = 14;
    for (const n of ['Finte', 'Wuchtschlag', 'Niederwerfen', 'Entwaffnen', 'Gezielter Stich', 'Todesstoß', 'Befreiungsschlag', 'Schildspalter']) h.sf[n] = {};
    h.kampf.talente = { Schwerter: { taw: 18, at: 10 }, Bogen: { taw: 18, at: 18 }, Raufen: { taw: 10, at: 5 } };
    h.kampf.nk = [{ id: 's', name: 'Schwert', talent: 'Schwerter', tp: '1W6+4', tpkk: '11/4', wmAt: 0, wmPa: 0, ini: 0, dk: 'N' }];
    h.kampf.fk = [{ id: 'b', name: 'Kurzbogen', talent: 'Bogen', tp: '1W6+4*', reichweiten: '5/15/25/40/60 (+1/+1/0/0/-1)', ladezeit: '2', munition: 5 }];
    h.kampf.waffe = 's';
    const at = (man, x = {}, plus = {}, waffeId = 's') => { try { const w = H.kampfProbe(h, { mod: 0, man, p: x, sf: {}, art: waffeId === 'b' ? 'FK' : 'AT', waffeId, talent: waffeId === 'b' ? 'Bogen' : 'Schwerter', aw: { art: 0, fk: 0, nah: false }, ...plus }, () => 0.05); return { ...w.meld, schaden: !!w.schaden }; } catch (e) { return e.message; } };
    const g = { name: 'X', lep: 40, lepMax: 40, rs: 4, ws: 8, ko: 16, aupMax: 20 }, T = (x) => { const t = H.trefferAuf(g, x); return [t.sp, t.wunden, t.g.aus, t.g.aup ?? null]; };
    h.kampf.fkm.schritt = 20; const schuss = at(0, {}, {}, 'b'); h.kampf.fkm.schritt = 999; const weit = at(0, {}, {}, 'b'); h.kampf.fkm.schritt = 0;
    const parse = (t) => H._i ? H._i(t, () => 0.3) : null;
    return {
      nieder: at(6, { x: 2 }), entw: at(7), schild: at(8), ueberr: at(0, {}, { ueberr: true }).ohneAbwehr, schlag: at(16, { g: 2 }), schuss, weit,
      stich: T({ tp: 12, rsF: 0, ws: -2, wPlus: 1 }), normal: T({ tp: 12 }), pfeil: [T({ tp: 11 })[1], T({ tp: 11, ws: -2 })[1]], ausd: T({ tp: 14, tpA: true }), betaeubt: T({ tp: 30, tpA: true })[2], halb: T({ tp: 12, faktor: 0.5 })[0],
      gift: T({ tp: 20, sp: true, keineWunde: true })[1],
      waffenlos: [H.waffenlosFolge('Fußfeger').folgen[0].eig, H.waffenlosFolge('Griff', 6).folgen[0].folge.at, H.waffenlosFolge('Schmutzige Tricks').iniWurf],
    };
  });
  assert.equal(r.nieder.folgen[0].eig, 'KK'); assert.equal(r.nieder.folgen[0].mod, 2); assert.equal(r.nieder.schaden, true);
  assert.deepEqual([r.entw.schaden, r.entw.folgen[0].folge.name], [false, 'entwaffnet']);
  assert.equal(r.ueberr, true); assert.deepEqual([r.schlag.ziele, r.schlag.iniWurf], [2, '1W6']);
  assert.equal(r.schuss.treff.ws, -2); assert.match(r.weit, /außer Reichweite/);
  assert.deepEqual(r.normal, [8, 0, false, null]); assert.deepEqual(r.stich.slice(0, 2), [12, 2]); assert.deepEqual(r.pfeil, [0, 1]);
  assert.deepEqual(r.ausd, [5, 0, false, 10]); assert.equal(r.betaeubt, true); assert.equal(r.halb, 4); assert.equal(r.gift, 0);
  assert.deepEqual(r.waffenlos, ['GE', -3, '1W6']);
});

test('1.156: Kampf vom Pferd, eine Hand, Meta-Talente, Miserable Eigenschaft, Muttersprache, Ansteckung', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, h = H.neuerHeld('R'); for (const k of Object.keys(h.eig)) h.eig[k].start = 14;
    h.kampf.talente = { Schwerter: { taw: 10, at: 5 }, 'Zweihand-Hiebwaffen': { taw: 10, at: 5 }, Bogen: { taw: 9, at: 9 } };
    const s = { id: 's', name: 'Schwert', talent: 'Schwerter', tp: '1W6+4', tpkk: '11/4', wmAt: 0, wmPa: 0, ini: 0, dk: 'N', fuehrung: 'normal' }, z = { ...s, id: 'z', name: 'Kriegshammer', talent: 'Zweihand-Hiebwaffen' };
    h.kampf.nk = [s, z]; h.kampf.waffe = 's';
    const v = (id, art = 'AT', x = {}) => { try { return H.kampfProbe(h, { mod: 0, man: 0, p: {}, sf: {}, art, waffeId: id, talent: '', ...x }, () => 0.45).erg?.ok ?? 'ok'; } catch (e) { return String(e.message); } };
    const w = () => H.nahkampfWerteH(h).map((x) => [x.at, x.pa]);
    const fuss = w(); h.kampf.reitet = 'fuss'; h.sf.Reiterkampf = {}; const pferd = w(); h.sf.Kriegsreiterei = {}; h.kampf.reitet = 'reiter'; const ritter = w();
    const sperre = [H.reiterSperre(h, 'Finte'), H.reiterSperre(h, 'Meisterparade'), H.reiterSperre(h, 'Wuchtschlag')];
    const aw = v('s', 'AW'); h.kampf.reitet = '';
    h.vn.Einarmig = { stufe: 1 }; const arm = [v('z'), v('s', 'PA', { neben: 'Schild' })]; delete h.vn.Einarmig;
    h.talente = { Wildnisleben: { taw: 9 }, Tierkunde: { taw: 2 }, 'Fährtensuchen': { taw: 8 }, Schleichen: { taw: 10 } };
    const pirsch = H.metaWert(h, H.META[0]);
    h.ers.fertig = true; h.ap.gesamt = 9999;
    const kost = () => H.steigern(h, H.berechneWerte(h), H.steigerInfo(h, 'eig', 'MU'), { stufen: 1, verschiebung: 0, seEinsatz: 0, lern: 0, lehren: 10 }).kosten;
    h.ers.mutter = 'Garethi';
    const n = [H.paketName({ art: 'Sprache', name: 'Muttersprache' }, h), H.paketName({ art: 'Schrift', name: 'Schrift der Muttersprache' }, h), H.paketName({ art: 'Sprache', name: 'Tulamidya' }, h)];
    const an = H.ansteckung(h, { art: 2, name: 'Zorganpocken', stufe: 5 }, () => 0.96).h.verw.zustaende;
    h.wunden[0] = 3; const zust = H.berechneWerte(h).zustand;
    return { fuss, pferd, ritter, sperre, aw, arm, pirsch: [pirsch.taw, pirsch.mittel, pirsch.max], n, an: an.map((x) => x.art), zust };
  });
  assert.equal(r.pferd[0][0] - r.fuss[0][0], 3); assert.equal(r.pferd[1][0] - r.fuss[1][0], -5); assert.equal(r.pferd[1][1] - r.fuss[1][1], -3);
  assert.equal(r.ritter[1][0] - r.fuss[1][0], -1); assert.equal(r.ritter[0][0], r.fuss[0][0]);
  assert.match(r.sperre[0], /zu Pferd nicht/); assert.deepEqual(r.sperre.slice(1), ['', '']); assert.match(r.aw, /Reiten-Probe/);
  assert.match(r.arm[0], /beide Hände/); assert.match(r.arm[1], /zweite Hand/);
  assert.deepEqual(r.pirsch, [4, 8, 4]);
  assert.deepEqual(r.n, ['Sprachen kennen: Garethi', 'Lesen/Schreiben: Kusliker Zeichen', 'Sprachen kennen: Tulamidya']);
  assert.deepEqual(r.an, ['Krankheit']); assert.notEqual(r.zust, 'in Ordnung');
});

test('1.157.1: Prüfrunde – Rausch, Spruchhemmung, Höchstwerte, SE mit Begabung, INI zu Pferd, Kalender, beschädigter Held', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, h = H.neuerHeld('P'); for (const k of Object.keys(h.eig)) h.eig[k].start = 13;
    h.eig.MU.start = 16; h.ers.fertig = true; h.ap.gesamt = 9999;
    h.kampf.talente = { Schwerter: { taw: 10, at: 5 } }; h.kampf.nk = [{ id: 's', name: 'Schwert', talent: 'Schwerter', tp: '1W6+4', tpkk: '11/4', wmAt: 0, wmPa: 0, ini: 0, dk: 'N', fuehrung: 'normal' }]; h.kampf.waffe = 's';
    const W = () => H.berechneWerte(h), v = W(); h.kampf.kr.rausch = 'Kampfrausch'; const kr = W(); h.kampf.kr.rausch = 'Blutrausch'; const br = W();
    let pa; try { H.kampfProbe(h, { mod: 0, man: 0, p: {}, sf: {}, art: 'PA', waffeId: 's', talent: '' }); } catch (e) { pa = e.message; } delete h.kampf.kr.rausch;
    h.vn.Spruchhemmung = { stufe: 1 }; h.magiebegabt = true; h.zauber = { 'Ignifaxius Flammenstrahl': { zfw: 8 } };
    const z = (l) => { let i = 0; return H.zauberProbe(h, W(), 'Ignifaxius Flammenstrahl', { mod: 0, sf: {} }, () => ((l[i++ % l.length] ?? 5) - 0.5) / 20).text; };
    const hem = [z([1, 1, 9]), z([5, 5, 9]), z([20, 20, 9])];
    h.kampf.be = 0; h.be = 4; const iniF = W().iniEff; h.kampf.reitet = 'fuss'; const iniP = W().iniEff; h.kampf.reitet = '';
    h.talente.Klettern = { taw: 7, se: 1 }; h.vn['Begabung für [Talent]'] = { ziel: 'Klettern' };
    const inf = H.steigerInfo(h, 'tal', 'Klettern'), f = (se) => H.steigern(h, W(), inf, { stufen: 1, verschiebung: inf.vorschlag, seEinsatz: se, lern: 0, lehren: 10 }).kosten;
    return { at: [kr.atBasis - v.atBasis, br.atBasis - v.atBasis, kr.paBasis - v.paBasis], pa, hem, ini: iniP - iniF, max: H.steigerInfo(h, 'kt', 'Schwerter').max, se: [f(0), f(1)] };
  });
  assert.deepEqual(r.at, [1, 5, -1]); assert.match(r.pa, /Blutrausch/);
  assert.doesNotMatch(r.hem[0], /VERPUFFT/); assert.match(r.hem[1], /VERPUFFT/); assert.doesNotMatch(r.hem[2], /VERPUFFT/);
  assert.equal(r.ini, 2); assert.equal(r.max, 16); assert.ok(r.se[1] < r.se[0], JSON.stringify(r.se));
});

test('1.158: Laden, lange Zauber und Bewegen über Kampfrunden', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, neu = () => { const h = H.neuerHeld('L'); for (const k of Object.keys(h.eig)) h.eig[k].start = 13; h.kampf.kr.ini = 10; h.kampf.kr.nr = 1; h.kampf.fk = [{ id: 'b', name: 'Langbogen', talent: 'Bogen', ladezeit: '3', leer: true }]; return h; };
    const kr = (h) => { const n = H.neueKampfrunde(h, () => 0.5); n.aenderung(h); return n.text; }, o = {};
    let h = neu(); H.langBeginnen(h, { art: 'laden', name: 'Langbogen laden', w: 'b' }, 3);
    o.a = [h.kampf.kr.lang.rest, H.aktionenStand(h).offen, h.kampf.fk[0].leer]; const t = kr(h);
    o.b = [t, h.kampf.kr.lang, H.aktionenStand(h).offen, h.kampf.fk[0].leer];
    h = neu(); H.handlungBuchen(h, 5, 'Paralysis'); const l = [h.kampf.kr.lang.rest]; kr(h); l.push(h.kampf.kr.lang.rest);
    // eine Abwehr unterbricht: der Zauber verfällt, die vorgemerkten Aktionen sind frei
    H.probeBuchen(h, 'PA', 0, ''); o.c = [l, h.kampf.kr.lang, h.kampf.kr.liste];
    h = neu(); H.handlungBuchen(h, 1, 'Blitz'); o.d = [h.kampf.kr.lang ?? null, H.aktionenStand(h).offen];
    h = neu(); H.bewegenBuchen(h, 3, 8); H.bewegenBuchen(h, 4, 8); const s1 = h.kampf.kr.akt; H.bewegenBuchen(h, 4, 8); o.e = [s1, h.kampf.kr.akt]; H.bewegenZurueck(h); o.e.push(h.kampf.kr.akt, h.kampf.kr.schritt);
    h = neu(); h.kampf.talente = { Schwerter: { taw: 10, at: 5 } }; h.kampf.nk = [{ id: 's', name: 'Schwert', talent: 'Schwerter', tp: '1W6+4', tpkk: '11/4', wmAt: 0, wmPa: 0, ini: 0, dk: 'N', fuehrung: 'normal' }]; h.kampf.waffe = 's';
    const at = () => H.kampfProbe(h, { mod: 0, man: 0, p: {}, sf: {}, art: 'AT', waffeId: 's', talent: '' }, () => 0.45).meld.rest; const v = at(); H.bewegenBuchen(h, 1, 0); o.f = v - at();
    return o;
  });
  assert.deepEqual(r.a, [1, 0, true]);
  assert.match(r.b[0], /in dieser Kampfrunde fertig \(1 Aktion\)/); assert.deepEqual(r.b.slice(1, 3), [null, 1]); assert.ok(!r.b[3]);
  assert.deepEqual(r.c, [[3, 1], null, ['pa']]); assert.deepEqual(r.d, [null, 1]);
  assert.deepEqual(r.e, [1, 2, 0, 0]); assert.equal(r.f, 4);
});

test('1.158: Reiten-INI, Gezielter Schlag vom Pferd, Blutrausch, Orientieren, Gezielter Schuss, Merkmalskenntnis, Binden durch Gegner', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, h = H.neuerHeld('X'), o = {}; for (const k of Object.keys(h.eig)) h.eig[k].start = 14;
    h.ers.fertig = true; h.ap.gesamt = 5000; h.talente = { Reiten: { taw: 8 } };
    h.kampf.talente = { Schwerter: { taw: 15, at: 8 }, Schleuder: { taw: 15, at: 15 }, Bogen: { taw: 15, at: 15 }, Wurfmesser: { taw: 9, at: 9 } };
    h.kampf.nk = [{ id: 's', name: 'Schwert', talent: 'Schwerter', tp: '1W6+4', tpkk: '11/4', wmAt: 0, wmPa: 0, ini: 0, dk: 'N', fuehrung: 'normal' }]; h.kampf.waffe = 's'; h.sf.Finte = {};
    const f = (l) => { let i = 0; return () => l[Math.min(i++, l.length - 1)]; };
    const fuss = H.initiativeWurf(h, 's', () => 0.3); h.kampf.reitet = 'fuss';
    const gut = H.initiativeWurf(h, 's', () => 0.3), pech = H.initiativeWurf(h, 's', () => 0.99); const g = structuredClone(h), p = structuredClone(h); gut.aenderung(g); pech.aenderung(p);
    fuss.aenderung(h); o.ini = [g.kampf.kr.ini - h.kampf.kr.ini, g.kampf.kr.reitPlus, p.kampf.kr.reitFehl, H.aktionenStand(p).plaetze.map((x) => x.k)];
    const gez = (zo) => { try { const m = H.kampfProbe(h, { mod: 0, man: 23, p: { zo }, sf: {}, art: 'AT', waffeId: 's', talent: '' }, () => 0.45); return [m.meld.rest, m.meld.paPlus, m.meld.name]; } catch (e) { return e.message; } };
    o.pferd = [0, 1, 2, 3, 5].map(gez); h.kampf.reitet = ''; o.fuss = [0, 1, 2, 3, 5].map(gez);
    h.energie.aup = 3; const mu = H.berechneWerte(h).probe.MU, at0 = H.berechneWerte(h).atBasis; h.kampf.kr.rausch = 'Blutrausch'; o.mu = [H.berechneWerte(h).probe.MU - mu, H.berechneWerte(h).atBasis - at0];
    const x = structuredClone(h), k = () => { const q = H.kampfProbe(x, { mod: 0, man: 0, p: {}, sf: {}, art: 'AT', waffeId: 's', talent: '' }, () => 0.45); q.aenderung?.(x); return [x.energie.aup, x.kampf.kr.rausch ?? '']; };
    o.keys = Object.keys(H.kampfProbe(x, { mod: 0, man: 0, p: {}, sf: {}, art: 'AT', waffeId: 's', talent: '' }, () => 0.45)); o.aup = [k(), k()];
    delete h.kampf.kr.rausch; h.energie.aup = null; h.kampf.kr.ini = 3; h.kampf.kr.iniWund = 4; const w = H.orientieren(h, () => 0.05); w.aenderung(h); o.ori = [h.kampf.kr.ini, H.berechneWerte(h).iniEff + 2];
    h.kampf.kr.iniWund = 0; const fk = (name, talent) => { h.kampf.fk = [{ id: 'f', name, talent, ladezeit: '2', tp: '1W6+4', reichweiten: '5/10/20/40/60' }]; h.kampf.waffe = 'f'; const q = (man) => { try { return H.kampfProbe(h, { mod: -30, man, p: { z: 1 }, sf: {}, art: 'FK', waffeId: 'f', talent: '' }, () => 0.45).meld.rest; } catch (e) { return e.message; } }; const a = q(0), b = q(3); return typeof b === 'number' ? a - b : b; };
    o.fk = [fk('Kurzbogen', 'Bogen'), fk('Schleuder', 'Schleuder'), H.manSperre(h, 'FK', { id: 3 }, { name: 'Dolch als Wurfwaffe (improvisiert)' }, 'Wurfmesser')];
    o.mk = ['Heilung', 'Elementar (Feuer)', 'Antimagie', 'Elementar (gesamt)', 'Dämonisch', 'Metamagie', 'Form', 'Dämonisch (Blakharaz)', ''].map(H.merkmalAP);
    H.sfKauf(h, 'Merkmalskenntnis', 'AP').aenderung(h); o.ap = [h.ap.ausgegeben];
    h.sf.Merkmalskenntnis.ziel = 'Antimagie'; h.sf.Merkmalskenntnis.gez = 200; h.ap.ausgegeben = 200; H.sfKauf(h, 'Merkmalskenntnis', null).aenderung(h); o.ap.push(h.ap.ausgegeben);
    h.sf.Merkmalskenntnis = { bez: 'AP', ziel: 'Antimagie' }; H.sfKauf(h, 'Merkmalskenntnis', null).aenderung(h); o.ap.push(h.ap.ausgegeben);
    o.bind = [H.gegnerBinden(0, { parierwaffe: true }), H.gegnerBinden(6, { parierwaffe: true, ansage: 2 }), H.gegnerBinden(0, { ansage: 3 }), H.bindbar('Hiebwaffen'), H.bindbar('Schwerter')];
    return o;
  });
  assert.equal(r.ini[0], r.ini[1]); assert.ok(r.ini[1] >= 1); assert.equal(r.ini[2], true); assert.deepEqual(r.ini[3], ['pa']);
  assert.match(r.pferd[4], /Beine/); const d = [0, 1, 2, 3].map((i) => r.pferd[i][0] - r.fuss[i][0]); assert.deepEqual(d, [2, 2, -2, 0], JSON.stringify([r.pferd, r.fuss])); assert.equal(r.pferd[0][1] - r.fuss[0][1], -2);
  assert.deepEqual(r.mu, [5, 5]); assert.deepEqual(r.aup, [[1, 'Blutrausch'], [0, '']], JSON.stringify([r.aup, r.keys]));
  assert.deepEqual(r.fk.slice(0, 2), [8, 16], JSON.stringify(r.fk)); assert.match(String(r.fk[2]), /nicht mit|improvis/);
  assert.equal(r.ori[0], r.ori[1]); assert.deepEqual(r.mk, [100, 100, 200, 300, 300, 300, 200, 100, 0]); assert.deepEqual(r.ap, [0, 0, 0]);
  assert.deepEqual(r.bind, [{ mod: 4, gesamt: 4 }, { mod: 8, gesamt: 8 }, { mod: 7, gesamt: 3 }, false, true]);
});

test('1.158: Prüfrunde – Unterbrechung in der letzten Runde, umgewandelte Aktion, Sprint, Orientieren mit einer Aktion, Merkmal verbilligt', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, o = {}, neu = () => { const h = H.neuerHeld('L'); for (const k of Object.keys(h.eig)) h.eig[k].start = 13; h.kampf.kr.ini = 10; h.kampf.kr.nr = 1; h.kampf.talente = { Schwerter: { taw: 10, at: 5 } }; h.kampf.nk = [{ id: 's', name: 'Schwert', talent: 'Schwerter', tp: '1W6+4', tpkk: '11/4', wmAt: 0, wmPa: 0, ini: 0, dk: 'N', fuehrung: 'normal' }]; h.kampf.waffe = 's'; h.kampf.fk = [{ id: 'b', name: 'Winden-Armbrust', talent: 'Armbrust', ladezeit: '8', leer: true }]; return h; };
    const kr = (h) => { const n = H.neueKampfrunde(h, () => 0.5); n.aenderung(h); return n.text; };
    const pr = (h, art = 'AT') => { try { return H.kampfProbe(h, { mod: 0, man: 0, p: {}, sf: {}, art, waffeId: 's', talent: '' }, () => 0.45); } catch (e) { return e.message; } };
    let h = neu(); H.handlungBuchen(h, 4, 'Zauber'); kr(h); o.a = [h.kampf.kr.lang.rest, pr(h, 'PA').text.includes('unterbrochen')]; const t = structuredClone(h); pr(t, 'PA').aenderung(t); o.a.push(t.kampf.kr.lang, t.kampf.kr.liste); o.a.push(kr(h).includes('Zauber: fertig'), h.kampf.kr.lang);
    h = neu(); H.langBeginnen(h, { art: 'laden', name: 'Laden', w: 'b' }, 8); kr(h); H.handlungBuchen(h, 2, 'Kurz'); o.b = [h.kampf.kr.liste, h.kampf.kr.lang, h.kampf.fk[0].teil, h.kampf.fk[0].leer];
    h = neu(); const v = pr(h).meld.rest; H.handlungBuchen(h, 1, 'Blitz'); o.c = v - pr(h).meld.rest;
    h = neu(); H.bewegenBuchen(h, H.KNOPF_SCHRITT, 0); H.bewegenBuchen(h, 8, 8); o.d = [h.kampf.kr.akt]; H.bewegenBuchen(h, 1, 8); o.d.push(h.kampf.kr.akt, pr(h)); H.bewegenZurueck(h); o.d.push(typeof pr(h));
    h = neu(); H.aktionBuchen(h, 'at'); h.kampf.kr.ini = 3; H.orientieren(h, () => 0.05).aenderung(h); o.e = [h.kampf.kr.ini, h.kampf.kr.lang.art]; kr(h); o.e.push(h.kampf.kr.ini > 3);
    h = neu(); h.kampf.kr.nr = 0; h.kampf.kr.reitFehl = true; H.rundeFolgen(h, 1).aenderung(h); o.f = h.kampf.kr.reitFehl;
    h = neu(); h.kampf.fkm.zielen = 3; H.bewegenBuchen(h, 3, 8); H.aktionUmschalten(h, H.aktionenStand(h).plaetze.find((p) => p.weg)); o.g = [h.kampf.kr.schritt, h.kampf.kr.akt];
    o.h = [['Einfluss', 'Antimagie'], ['Einfluss', 'Einfluss'], ['Einfluss oder Herrschaft', 'Herrschaft'], ['Elementar (Einzelelement)', 'Elementar (Feuer)'], ['Elementar (Einzelelement)', 'Elementar (gesamt)'], ['Elementar (Eis oder Wasser)', 'Elementar (Feuer)'], ['Elementar (Eis oder Wasser)', 'Elementar (Wasser)'], ['Elementar (Einzelelement außer Eis)', 'Elementar (Eis)'], ['Dämonisch (Domäne nach Wahl)', 'Dämonisch (Blakharaz)'], ['nach Wahl', 'Form'], ['Dämonisch (allgemein)', 'Dämonisch (gesamt)']].map((x) => H.merkmalPasst(...x));
    o.i = ['Elementar Feuer', 'Blakharaz', 'Elementar'].map(H.merkmalAP); h = neu(); h.sf.Merkmalskenntnis = { bez: 'AP', ziel: 'Einfluss', gez: 0 }; const f = H.erschaffungAbschluss(h).h, a1 = f.ap.ausgegeben; H.sfKauf(f, 'Merkmalskenntnis', null).aenderung(f); o.l = [a1, f.ap.ausgegeben]; o.k = H.manSperre(neu(), 'FK', { id: 3 }, { name: 'Stein, Flasche' });
    return o;
  });
  assert.deepEqual(r.a, [0, true, null, ['pa'], true, null]);
  assert.deepEqual(r.b, [['x', 'x'], null, 6, true]); assert.equal(r.c, 4);
  assert.deepEqual([r.d[0], r.d[1], r.d[3]], [1, 2, 'object']); assert.match(r.d[2], /Sprinten/);
  assert.deepEqual(r.e, [3, 'orientieren', true]); assert.equal(r.f, true); assert.deepEqual(r.g, [0, 0]);
  assert.deepEqual(r.h, [false, true, true, true, false, false, true, false, true, true, true]);
  assert.deepEqual(r.l, [200, 0]); assert.deepEqual(r.i, [100, 100, 300]); assert.match(r.k, /nicht mit/);
});

test('1.159: Schuss nach Bewegen, Zielen, Sprint-AuP, lange Zauber wirken am Ende, Startzauber, zweite Profession, Zeichen, Füllen, Partyabgleich', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, o = {}, neu = () => { const h = H.neuerHeld('L'); for (const k of Object.keys(h.eig)) h.eig[k].start = 13; h.kampf.kr.ini = 10; h.kampf.kr.nr = 1; h.kampf.talente = { Bogen: { taw: 10 }, Schwerter: { taw: 8, at: 4 } }; h.kampf.fk = [{ id: 'b', name: 'Kurzbogen', talent: 'Bogen', ladezeit: '2', tp: '1W6+4', reichweiten: '5/10/20/40/60' }]; h.kampf.waffe = 'b'; return h; };
    const fk = (h) => { try { return H.kampfProbe(h, { mod: -20, man: 0, p: {}, sf: {}, art: 'FK', waffeId: 'b', talent: '' }, () => 0.45).meld.rest; } catch (e) { return e.message; } };
    const g = fk(neu()), nach = (f) => { const h = neu(); f(h); return g - fk(h); };
    o.fk = [nach((h) => H.bewegenBuchen(h, 2, 8)), nach((h) => H.langBeginnen(h, { art: 'laden', name: 'L', w: 'b' }, 1)), nach((h) => H.handlungBuchen(h, 1, 'Z'))];
    let h = neu(); H.zielenBuchen(h); H.zielenBuchen(h); o.z = [h.kampf.fkm.zielen, h.kampf.kr.liste]; H.aktionNehmen(h, 'pa'); o.z.push(h.kampf.fkm.zielen);
    h = neu(); const a0 = H.berechneWerte(h).aup; H.bewegenBuchen(h, 20, 8); o.s = [a0 - H.berechneWerte(h).aup]; H.bewegenZurueck(h); o.s.push(a0 - H.berechneWerte(h).aup);
    h = neu(); H.handlungBuchen(h, 5, 'Ignifaxius'); o.l = [H.wirkungVormerken(h, 'Ignifaxius', [{ id: 'g', zn: 'Ork', daten: {} }]), h.kampf.kr.lang.rest]; for (let i = 0; i < 3 && !h.kampf.kr.wirkt; i++) H.neueKampfrunde(h, () => 0.5).aenderung(h); o.l.push(h.kampf.kr.wirkt?.[0]?.ziele[0].zn, h.kampf.kr.lang);
    h = neu(); H.handlungBuchen(h, 1, 'Kurz'); o.l.push(H.wirkungVormerken(h, 'Kurz', []));
    h = neu(); h.profession = 'Beschützer'; h.kultur = 'Auelfische Sippe'; h.zauber = {}; H.zauberKaufen(h, 'Fulminictus Donnerkeil', 5, false); const k1 = H.zauberKaufStand(h).summe; H.zauberKaufen(h, 'Fulminictus Donnerkeil', 5, true); o.k = [k1, H.zauberKaufStand(h).summe, h.zauber['Fulminictus Donnerkeil'].zfw]; H.zauberKaufen(h, 'Fulminictus Donnerkeil', null); o.k.push(Object.keys(h.zauber).length);
    h = neu(); h.profession = 'Standard-Krieger'; const v = H.berechneWerte(h); h.prof2 = { art: 'breit', name: 'Dieb' }; const alt = H.berechneWerte(h).aupMax; h.prof2.auto = true; const w = H.berechneWerte(h); o.p = [H.prof2Boni(h), w.aupMax - v.aupMax, alt - v.aupMax];
    const fr = H.zeichenVon('Felsenrune'), gl = H.zeichenVon('Ungesehenes Zeichen'); o.c = [H.zeichenKomplex(gl, { dauer: 2, namen: 1, ausloeser: 3 }), H.zeichenKomplex(fr, { dauer: 3 }), fr.eff(7, 10, 7), H.zeichenDauer(gl, 9).tage, /RkP|\{/.test(H.zeichenText(fr, 7, 10))];
    h = neu(); h.ers.fertig = true; h.talente['Malen/Zeichnen'] = { taw: 14 }; h.vn['Gutes Gedächtnis'] = {}; const kf = H.sfKauf(h, 'Zauberrune Felsenrune', 'AP'); kf.aenderung(h); o.c.push(h.ap.ausgegeben); h.talente['Malen/Zeichnen'].taw = 18; H.sfKauf(h, 'Zauberrune Felsenrune', null).aenderung(h); o.c.push(h.ap.ausgegeben);
    o.f = [H.fuellFelder({}, [0, 0], 6, 5).length, H.fuellFelder({ '2,0': 'w', '2,1': 'w', '2,2': 'w', '2,3': 'w', '2,4': 'w' }, [0, 0], 6, 5).length, H.fuellFelder({ '2,0': 'w', '2,1': 'w' }, [2, 0], 6, 5).length];
    const pa = { code: 'A', rolle: 'spieler', heldId: 'h' }, pb = { code: 'B', rolle: 'meister' }, ab = (l, f, b) => { const x = H.partyAbgleich(l, f, Object.fromEntries(b.map((k) => [k, 0]))); return [x.liste.map((p) => p.code).join(), x.hoch.length, x.weg.length]; };
    o.pa = [ab([pa], {}, []), ab([], { A_spieler_h: pa }, []), ab([pa], {}, ['A_spieler_h']), ab([], { A_spieler_h: pa }, ['A_spieler_h']), ab([pa], { B_meister_x: pb }, [])];
    return o;
  });
  assert.deepEqual(r.fk, [4, 0, 4]); assert.deepEqual(r.z, [2, ['z', 'z'], 0]); assert.deepEqual(r.s, [2, 0]);
  assert.deepEqual(r.l, [true, 3, 'Ork', null, false]); assert.deepEqual(r.k, [18, 12, 5, 0]);
  assert.deepEqual(r.p, [{ lep: 0, aup: 1, mr: 0, ini: 1 }, 1, 0]);
  assert.deepEqual(r.c, [9, 6, { ws: 2 }, 5, false, 54, 0]); assert.deepEqual(r.f, [30, 10, 2]);
  assert.deepEqual(r.pa, [['A', 1, 0], ['A', 0, 0], ['A', 1, 0], ['', 0, 1], ['A,B', 1, 0]]);
});

test('1.159: Prüfrunde – Zauberdauer, Gegnerzauber, zweiter Schuss, Laden, Sprint, Basiswertposten, Vorgaben, Startzauber, Partyvermerke', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, o = {}, neu = () => { const h = H.neuerHeld('L'); for (const k of Object.keys(h.eig)) h.eig[k].start = 13; h.kampf.kr.ini = 10; h.kampf.kr.nr = 1; h.kampf.talente = { Bogen: { taw: 10 } }; h.kampf.fk = [{ id: 'b', name: 'Kurzbogen', talent: 'Bogen', ladezeit: '2', tp: '1W6+4', reichweiten: '5/10/20/40/60' }]; h.kampf.waffe = 'b'; return h; };
    const fk = (h) => H.kampfProbe(h, { mod: -20, man: 0, p: {}, sf: {}, art: 'FK', waffeId: 'b', talent: '' }, () => 0.45);
    o.d = ['Fesselranken', 'Corpofesso Gliederschmerz', 'Satuarias Herrlichkeit', 'Zunge lähmen', 'Dunkelheit'].map((n) => H.katalogDauer(n, { p: 8, w: 10 }));
    const g = (n, a) => H.gegnerZauberWirkung(n, 8, 10, a), ig = g('Ignifaxius Flammenstrahl', 3);
    o.g = [g('Leidensbund').schaden, ig.schaden.tp === ig.kosten.asp, ig.schaden.tp <= 18, g('Ignisphaero Feuerball').kosten.asp, H.gegnerZauberWerte(g('Ignisphaero Feuerball'), 25).mods.rs, H.gegnerZauberWerte(g('Ignisphaero Feuerball'), 12).mods.rs, H.gegnerZauberWerte(g('Blitz dich find')).mods.at, H.gegnerZauberWerte(g('Fesselranken')).eff];
    let h = neu(); const p1 = fk(h); p1.aenderung(h); h.kampf.fk[0].leer = false; o.s = [p1.meld.rest - fk(h).meld.rest, H.zweiterSchuss(h, 'Wurfmesser')[1]];
    h = neu(); H.langBeginnen(h, { art: 'laden', name: 'L', w: 'b' }, 1); H.zielenBuchen(h); o.l = [[...h.kampf.kr.liste]]; H.aktionUmschalten(h, H.aktionenStand(h).plaetze.filter((x) => x.weg)[1]); o.l.push(h.kampf.fkm.zielen);
    h = neu(); h.energie.aup = 1; H.bewegenBuchen(h, 20, 8); const a1 = H.berechneWerte(h).aup; H.bewegenZurueck(h); o.a = [a1, H.berechneWerte(h).aup];
    h = neu(); const i0 = H.berechneWerte(h).iniBasis; h.kampf.effekte = [{ name: 'Axxeleratus', rest: 5, einheit: 'KR', x2: ['ini', 'gs'] }]; o.x = [H.basiswertPosten(h).ini.rest === i0, H.basiswertPosten(h).ini.posten]; o.zb = [1, 2, 3, 4, 5].map((k) => { const a = H.gegnerAktionen({ zaubert: { kr: 4, akt: 7 } }, k); return a.at + a.pa; });
    h = neu(); Object.assign(h, { rasse: 'Zwerge (Erz-/Hügelzwerge)', kultur: 'Erzzwerge', profession: 'Standard-Krieger', prof2: { art: 'breit', name: 'Dieb', auto: true } }); H.rkpAnwenden(h); h.mods.ws = 1; h.vn['Hohe Lebenskraft'] = { stufe: 2 }; const w = H.berechneWerte(h), b = H.basiswertPosten(h), R = (x) => Math.round(x + 1e-9), e = w.eigBasis ?? w.eig;
    o.b = [b.lep.rest - R((e.KO * 2 + e.KK) / 2), b.mr.rest - R((e.MU + e.KL + e.KO) / 5), b.ini.rest - R((e.MU * 2 + e.IN + e.GE) / 5), b.ws.rest - R(w.eig.KO / 2), b.aup.rest - R((e.MU + e.KO + e.GE) / 2), b.ini.posten.some(([n]) => /zweite Profession/.test(n))];
    h = neu(); h.ers.fertig = false; h.profession = 'Standard-Krieger'; h.vn['Jähzorn'] = { stufe: 7 }; H.rkpAnwenden(h); const pr = h.vn.Prinzipientreue?.stufe; h.prof2 = { art: 'breit', name: 'Amazone', auto: true }; H.rkpAnwenden(h); const mit = h.vn.Prinzipientreue?.stufe; h.prof2 = null; H.rkpAnwenden(h); o.v = [pr === h.vn.Prinzipientreue?.stufe, mit > pr, h.vn['Jähzorn'].stufe];
    h.prof2 = { art: 'breit', name: 'Schwester des Wissens', auto: true }; H.rkpAnwenden(h); h.prof2 = null; H.rkpAnwenden(h); o.v.push(h.vn['Jähzorn']?.stufe);
    h = neu(); h.ers.fertig = false; h.profession = 'Beschützer'; h.kultur = 'Auelfische Sippe'; H.zauberKaufen(h, 'Armatrutz', 3); h.profession = 'Standard-Krieger'; H.rkpAnwenden(h); o.z = Object.keys(h.zauber);
    const pa = { code: 'A', rolle: 'spieler', heldId: 'h', entf: 5 }, k = 'A_spieler_h', ab = (...x) => { const y = H.partyAbgleich(...x); return [y.liste.map((p) => p.entf).join(), y.hoch.length, y.weg.length]; };
    o.p = [ab([pa], { [k]: { weg: 9 } }, { [k]: 5 }), ab([pa], { [k]: { weg: 9 } }, {}), ab([pa], { [k]: { ...pa, entf: 8 } }, { [k]: 5 }), ab([], { [k]: { ...pa, entf: 8 } }, { [k]: 5 }), ab([], { [k]: pa }, {}, { h: 1 })];
    return o;
  });
  assert.deepEqual(r.d, ['8 KR', '80 KR', '8 Stunden', '4 SR', null]); assert.deepEqual(r.g, [null, true, true, 21, -2, -1, -4, { rest: 8, einheit: 'KR' }]);
  assert.deepEqual(r.s, [4, -2]); assert.deepEqual(r.l, [['ld', 'z'], 0]); assert.deepEqual(r.a, [0, 1]); assert.deepEqual(r.b, [0, 0, 0, 0, 0, true]);
  assert.equal(r.x[0], true); assert.match(r.x[1][0][0], /Axxeleratus/); assert.deepEqual(r.zb, [2, 2, 2, 1, 0]);
  assert.deepEqual(r.v, [true, true, 7, 7]); assert.deepEqual(r.z, []);
  assert.deepEqual(r.p, [['', 0, 0], ['5', 1, 0], ['8', 0, 0], ['8', 0, 0], ['', 0, 1]]);
});

test('1.162: Kulturvarianten – alle Zeilen buchbar, Kasten und Stämme, Kombination, Grundwerte, Sonderfertigkeiten der Kultur', async () => {
  const r = await page.evaluate(async () => {
    const H = globalThis.__herdfeuer, o = { fehl: [], weg: [] }, rk = (await (await fetch('daten/wdh-rk-3.json')).json()).kultur;
    const held = (k, kvar) => { const h = H.neuerHeld('V'); for (const e of Object.keys(h.eig)) h.eig[e].start = 12; h.kultur = k; h.ers.fertig = false; if (kvar) h.ers.kvar = kvar; H.rkpAnwenden(h); return h; };
    let n = 0, id = 0;
    for (const k of Object.keys(rk)) for (const v of H.kulturVarianten({ kultur: k })) {
      const h = held(k, [v.n]); n++;
      h.ers.pakete = H.kulturZeilen(h, rk[k].z).flatMap((z) => (z[3] ?? [z[1]]).map((name) => ({ id: `x${id++}`, quelle: 'Kultur', art: z[0], name, wert: z[2], gebucht: false })));
      const f = H.handwerk.paketBuchen(h).fehl; f.length && o.fehl.push([k, v.n, ...f]);
      for (const w of v.talWeg ?? []) rk[k].z.some((z) => z[1] === w) || o.weg.push([k, v.n, w]);
      for (const [x] of [...(v.vn ?? []), ...(v.vnWeg ?? [])]) typeof x === 'string' && x.length > 1 && !H.vnGibt(x) && o.fehl.push([k, v.n, x]);
      for (const [x] of [...(v.sf ?? []), ...(v.sfVerb ?? []), ...(v.sfWahl ?? []).flat()]) H.sfGibt(x) || o.fehl.push([k, v.n, x]);
    }
    o.n = n;
    // Orks: Kaste und Stamm müssen gewählt sein und gelten zusammen
    let h = held('Orkland-Orks'); o.offen = H.kulturOffen(h); H.kulturWaehlen(h, 'Khurkach'); H.kulturWaehlen(h, 'Zholochai'); H.rkpAnwenden(h);
    const kv = H.kulturVon(h); o.ork = [H.kulturOffen(h), kv.eig.MU - H.kulturVon({ kultur: 'Orkland-Orks' }).eig.MU, kv.gp - H.kulturVon({ kultur: 'Orkland-Orks' }).gp, kv.soMin, kv.soMax, h.sf['Geländekunde']?.ziel];
    H.kulturWaehlen(h, 'Okwach'); o.kaste = [...h.ers.kvar].sort();
    h = held('Mittelländische Städte'); H.kulturWaehlen(h, 'Hafenstadt'); H.kulturWaehlen(h, 'Städtischer Adel'); o.stadt = [h.ers.kvar.length, !!h.sf.Ortskenntnis];
    h = held('Almada'); H.kulturWaehlen(h, 'Gebirge'); H.kulturWaehlen(h, 'Landadel'); o.almada = h.ers.kvar;
    o.sf = ['Fjarninger', 'Gjalskerland', 'Novadis (Männer)', 'Norbardensippe'].map((k) => held(k).sf['Geländekunde']?.ziel ?? null);
    h = held('Dschungelstämme', ['Bergstamm']); o.berg = [!!h.vn.Hitzeresistenz, H.berechneWerte(h).aupMax - H.berechneWerte(held('Dschungelstämme')).aupMax];
    return o;
  });
  assert.deepEqual(r.fehl, []); assert.deepEqual(r.weg, []); assert.ok(r.n > 90, String(r.n));
  assert.deepEqual(r.offen, ['Kaste', 'Stamm']); assert.deepEqual(r.ork, [[], 2, 9, 3, 5, 'Steppe']); assert.deepEqual(r.kaste, ['Okwach', 'Zholochai']);
  assert.deepEqual(r.stadt, [2, true]); assert.deepEqual(r.almada, ['Landadel']);
  assert.deepEqual(r.sf, ['Eis, Gebirge', null, 'Wüste', 'Steppe']); assert.deepEqual(r.berg, [false, 2]);
});
test('1.161: Elfen-Varianten, verweltlicht, Wanderer, Transversalis und Hilfreiche Tatze, Lehrer Druide, Kulturpakete', async () => {
  const r = await page.evaluate(async () => {
    const H = globalThis.__herdfeuer, o = {}, neu = (k, p, ers = {}) => { const h = H.neuerHeld('V'); for (const e of Object.keys(h.eig)) h.eig[e].start = 13; h.rasse = 'Auelfen'; h.kultur = k; h.profession = p; Object.assign(h.ers, { fertig: false }, ers); h.vn.Vollzauberer = { stufe: 0 }; H.rkpAnwenden(h); return h; };
    let h = neu('Auelfische Sippe', 'Zauberweber', { kvar: 'Hoher Norden' });
    o.norden = [H.kulturName(h), h.vn.Neugier?.stufe ?? null, h.vn.Arroganz?.stufe, H.leitStatus(h, 'tal', 'Boote Fahren'), H.leitStatus(h, 'tal', 'Heilkunde Wunden'), H.zauberKaufListe(h, 'k').includes('Firnlauf')];
    const rk = await (await fetch('daten/wdh-rk-3.json')).json(), z = H.kulturZeilen(h, rk.kultur['Auelfische Sippe'].z), w = (n) => z.find((x) => x[1] === n)?.[2] ?? null;
    o.paket = [w('Schwimmen'), w('Betören'), w('Magiekunde'), w('Skifahren'), w('Tierkunde')];
    const a = neu('Auelfische Sippe', 'Zauberweber'), b = neu('Auelfische Sippe', 'Zauberweber', { weltlich: true }), wa = H.berechneWerte(a), wb = H.berechneWerte(b);
    o.weltlich = [wb.aspMax - wa.aspMax, wb.mr - wa.mr, H.kulturVon(b).gp - H.kulturVon(a).gp, !!b.vn['Elfische Weltsicht'], !!b.sf['Große Meditation'], !!a.sf['Große Meditation'], H.basiswertPosten(b).asp.posten.some(([n, x]) => /verweltlicht/.test(n) && x === -3)];
    const k = neu('Firnelfische Sippe', 'Firnelfischer Kämpfer', { kvar: 'Küste und Inseln', rkpWahl: { 'Kultur:sf0': 1 } });
    o.kueste = [k.sf['Geländekunde'].ziel, H.kulturVon(k).aup];
    const wd = neu('Auelfische Sippe', 'Auelfischer Kämpfer', { wanderer: true });
    o.wanderer = [H.professionName(wd), !!wd.vn.Sippenlosigkeit, H.leitStatus(wd, 'tal', 'Geographie'), H.zauberKaufListe(wd).length > 20];
    const c = (n, x, zahl) => { const m = H.kostenMehrere(n, x, { zahl }); return m && m.asp; };
    o.kosten = [c('Transversalis Teleport', 1, 5), c('Transversalis Teleport', 2, 5), c('Hilfreiche Tatze, rettende Schwinge', 1, 6), c('Hilfreiche Tatze, rettende Schwinge', 3, 10)];
    const n = H.neuerHeld('N'); n.profession = 'Nuranshär'; o.druide = [H.ritualLernAP(n, 'Wurzel des Blutes')?.druide, H.ritualLernAP(H.neuerHeld('X'), 'Wurzel des Blutes')?.druide];
    // jede Kultur hat ein Paket, und alle Namen gibt es in der App
    o.pakete = Object.entries(rk.kultur).filter(([, v]) => v.z.some((q) => ['KL', 'AuP', 'MR'].includes(q[1])) || !v.z.length).map(([q]) => q); o.horas = rk.kultur.Horasreich.z.length > 15 && !!H.kulturVon({ kultur: 'Horasreich' });
    return o;
  });
  assert.deepEqual(r.norden, ['Auelfische Sippe (Hoher Norden)', null, 5, 'fest', '', true]);
  assert.deepEqual(r.paket, [2, null, 1, 1, 3]);
  assert.deepEqual(r.weltlich, [-3, -1, 5, false, false, true, true]);
  assert.deepEqual(r.kueste, ['Meer', 2]);
  assert.deepEqual(r.wanderer, ['Auelfischer Kämpfer, Wanderer', true, 'fest', true]);
  assert.deepEqual(r.kosten, [15, 34, 9, 28]);
  assert.deepEqual(r.druide, [true, false]);
  assert.deepEqual(r.pakete, []); assert.ok(r.horas);
});
test('1.160: Elfische Weltsicht, Startzauber der Kultur, Kosten je Opfer, elementare Folgen am Helden, Lernkosten der Rituale', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, o = {}, neu = (k, p) => { const h = H.neuerHeld('L'); for (const e of Object.keys(h.eig)) h.eig[e].start = 13; h.rasse = 'Auelfen'; h.kultur = k; h.profession = p; h.ers.fertig = false; h.vn.Vollzauberer = { stufe: 0 }; H.rkpAnwenden(h); return h; };
    let h = neu('Auelfische Sippe', 'Zauberweber');
    o.vn = !!h.vn['Elfische Weltsicht']; o.reps = h.magie.reps; o.sf = ['Salasandra', 'Große Meditation', 'Geländekunde'].map((n) => h.sf[n]?.bez);
    const v = (art, n) => H.steigerInfo(h, art, n).vorschlag;
    o.t = [v('tal', 'Athletik'), v('tal', 'Fährtensuchen'), v('tal', 'Lehren'), v('tal', 'Etikette'), v('kt', 'Bogen'), v('kt', 'Säbel'), v('tal', 'Sprachen kennen: Isdira'), v('tal', 'Sprachen kennen: Garethi')];
    h.leit = { Etikette: true }; o.t.push(v('tal', 'Etikette'));
    h.zauber = {}; const z = (n) => v('zau', n); o.z = [z('Armatrutz'), z('Motoricus Geisteshand'), z('Silentium Schweigekreis')];
    H.zauberKaufen(h, 'Motoricus Geisteshand', 3, false, 'k', true); o.z.push(z('Motoricus Geisteshand')); H.zauberKaufen(h, 'Motoricus Geisteshand', 3, true, 'k'); o.z.push(z('Motoricus Geisteshand'));
    H.zauberKaufen(h, 'Motoricus Geisteshand', 2, false, 'p'); o.k = [h.zauber['Motoricus Geisteshand'].zfw, H.zauberKaufStand(h, 'k').summe, H.zauberKaufStand(h, 'p').summe, h.zauber['Motoricus Geisteshand'].hauszauber];
    H.zauberKaufen(h, 'Motoricus Geisteshand', null, false, 'k'); o.k.push(h.zauber['Motoricus Geisteshand'].zfw, h.zauber['Motoricus Geisteshand'].hauszauber); H.zauberKaufen(h, 'Motoricus Geisteshand', null, false, 'p'); o.k.push(Object.keys(h.zauber).length);
    h.sf = { Kulturkunde: { bez: 'AP', ziel: 'Garetien' } }; o.s = ['Finte', 'Salasandra', 'Aufmerksamkeit', 'Kulturkunde'].map((n) => H.sfAP(h, n));
    h.ers.fertig = true; delete h.sf.Finte; const a0 = h.ap.ausgegeben; H.sfKauf(h, 'Finte', 'AP').aenderung(h); const a1 = h.ap.ausgegeben - a0; H.sfKauf(h, 'Finte', null).aenderung(h); o.s.push(a1, h.ap.ausgegeben - a0); h.sf.Finte = { bez: 'AP' }; H.sfKauf(h, 'Finte', null).aenderung(h); o.s.push(a0 - h.ap.ausgegeben);
    o.r = [H.ritualLernAP(h, 'Sorgenlied').ap, H.ritualLernAP(h, 'Apport').ap, H.ritualLernAP(h, 'Exorzismus')]; h.vn = { 'Begabung für [Ritual]': { ziel: 'Apport' } }; o.r.push(H.ritualLernAP(h, 'Apport').ap); h.vn = {}; h.sf = { Merkmalskenntnis: { ziel: 'Kraft' } }; o.r.push(H.ritualLernAP(h, 'Madakristall').ap);
    h = neu('Elfische Siedlung', 'Botenreiter'); o.sied = [H.zauberKaufStand(h, 'p').k?.punkte, H.zauberKaufStand(h, 'k').k?.punkte];
    h = neu('Mittelländische Städte', 'Standard-Krieger'); h.rasse = 'Mittelländer'; o.m = [H.leitAufschlag(h, 'tal', 'Etikette'), H.leitSF(h, 'Finte'), H.zauberKaufStand(h, 'k').k];
    o.o = [H.kostenMehrere('Horriphobus Schreckgestalt', 3).asp, H.kostenMehrere('Plumbumbarum schwerer Arm', 1).asp, H.kostenMehrere('Langer Lulatsch', 2).asp, H.kostenMehrere('Schwarz und Rot', 2, { stunden: 3 }).asp, H.kostenMehrere('Horriphobus Schreckgestalt', 1), H.kostenMehrere('Höllenpein zerreiße dich!', 3)];
    const e = H.elementHeld('Wasser', 23, 4), i = H.elementHeld('Eis', 23, 4); o.e = [e.proben.map((q) => q.eig + q.mod).join(), i.ersch, i.effekt.rest, H.elementHeld('Humus', 9, 4).humus, H.elementHeld('Erz', 23).proben[0].mod];
    h.kampf.effekte = [{ ...i.effekt }]; h.kampf.neben = 'Schild'; h.kampf.nebenName = 'Holzschild'; o.e.push(H.eisBF(h, { name: 'Langschwert', talent: 'Schwerter' }), H.eisBF(h, { name: 'Kampfstab', talent: 'Stäbe' }), H.eisBF(h));
    return o;
  });
  assert.equal(r.vn, true); assert.deepEqual(r.reps, ['Elf']); assert.deepEqual(r.sf, ['frei', 'frei', 'frei']);
  assert.deepEqual(r.t, [0, 0, 0, 1, 0, 1, 0, 1, 0]); assert.deepEqual(r.z, [0, 1, 0, 0, -1]);
  assert.deepEqual(r.k, [5, 8, 9, true, 2, false, 0]);
  assert.deepEqual(r.s.slice(1), [200, r.s[2], 225, r.s[0], 0, Math.floor(r.s[0] / 1.5)]); assert.equal(r.s[0] % 3, 0);
  assert.deepEqual(r.r, [75, 300, null, 100, 150]); assert.deepEqual(r.sied, [60, 100]); assert.deepEqual(r.m, [0, true, null]);
  assert.deepEqual(r.o, [18, 6, 12, 12, null, null]); assert.deepEqual(r.e, ['KK2,KO2', 2, 23, null, 4, 2, 10, 10]);
});

test('1.160: Visibili auf mehrere; eingelesener Held behält seine AP beim Öffnen der Erschaffung', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, o = {};
    o.visi = [H.kostenMehrere('Visibili Vanitar', 3, { zahl: 2 }).asp, H.kostenMehrere('Visibili Vanitar', 1, { zahl: 2 })];
    // eingelesen: 3000 AP vom Bogen bleiben 3000 AP, ohne Angabe kommen die Start-AP dazu
    const e = (ap) => { let h = H.neuerHeld('I'); for (const x of Object.keys(h.eig)) h.eig[x].start = 12; h.ers.fertig = true; h.ers.imp = {}; h.ap.gesamt = h.ap.ausgegeben = ap; H.ersOeffnen(h); h = H.erschaffungAbschluss(h).h; return [h.ap.gesamt, h.ap.ausgegeben]; };
    o.imp = [e(3000), e(0)];
    return o;
  });
  assert.deepEqual(r.visi, [24, null]);
  assert.deepEqual(r.imp[0], [3000, 3000]);
  assert.equal(r.imp[1][0], 480);
});
test('1.160: Prüfrunde – Erstattung alter Elfen, Wiederöffnen, Aufschlag je Stufe, Schelmenkosten, Eis, RS nie unter 0, Vorgaben', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, o = {}, neu = (k, p, ra = 'Auelfen') => { const h = H.neuerHeld('L'); for (const e of Object.keys(h.eig)) h.eig[e].start = 13; h.rasse = ra; h.kultur = k; h.profession = p; h.ers.fertig = false; h.vn.Vollzauberer = { stufe: 0 }; H.rkpAnwenden(h); return h; };
    let h = neu('Auelfische Sippe', 'Bewahrer'); h.ers.fertig = true; h.ap.gesamt = 5000; h.ap.ausgegeben = 1000;
    Object.assign(h.sf, { Aufmerksamkeit: { bez: 'AP' }, Wuchtschlag: { bez: 'AP' }, Finte: { bez: 'AP' } });
    o.b = ['Aufmerksamkeit', 'Wuchtschlag'].map((n) => H.sfBezahlt(h, n) / H.sfAP(h, n));
    H.ersOeffnen(h); const zu = H.erschaffungAbschluss(h).h; o.o = [zu.ap.ausgegeben, zu.sf.Finte.gez === H.sfBezahlt(h, 'Finte')];
    H.ersOeffnen(zu); o.o.push(H.erschaffungAbschluss(zu).h.ap.ausgegeben);
    const m = H.neuerHeld('M'); m.ers.fertig = true; m.ap.ausgegeben = 0; m.sf = {}; H.sfKauf(m, 'Wuchtschlag', 'AP').aenderung(m); const v = m.ap.ausgegeben; H.ersOeffnen(m); o.m = H.erschaffungAbschluss(m).h.ap.ausgegeben - v;
    h = neu('Auelfische Sippe', 'Bewahrer'); h.ers.fertig = true; h.ap.gesamt = 5000; h.talente.Etikette = { taw: 3 };
    const p = () => H.steigerInfo(h, 'tal', 'Etikette'), alt = H.senken(h, p()).kosten; const f = H.steigerPlan(h, 'tal', 'Etikette');
    o.w = [h.talente.Etikette.wl, H.senken(h, p()).kosten === f.kosten]; h.leit = { Etikette: true }; o.w.push(H.senken(h, p()).kosten === f.kosten); H.senkenAnwenden(h, p(), H.senken(h, p())); o.w.push(h.talente.Etikette.wl, H.senken(h, p()).kosten === alt);
    o.l = [H.leitStatus(h, 'zau', "Weiße Mähn' und gold'ner Huf"), H.leitStatus(h, 'zau', 'Wellenlauf'), H.leitStatus(h, 'zau', 'Firnlauf')];
    o.k = [H.kostenMehrere('Plumbumbarum schwerer Arm', 3, { sch: true }).asp, H.kostenMehrere('Schelmenlaune', 5, { sch: true }).asp, H.kostenMehrere('Langer Lulatsch', 2, { zahl: 3 }).asp, H.kostenMehrere('Nackedei', 2, { zahl: 5 }).asp];
    h.kampf.effekte = [{ name: 'E', rest: 9, einheit: 'KR', mods: { bfH: 10, bfM: 2 } }]; o.e = [{ name: 'Magierstab', talent: 'Stäbe', bf: null }, { name: 'Holzfälleraxt', talent: 'Hiebwaffen', bf: 5 }, { name: 'Speer', talent: 'Speere', bf: 5 }, { name: 'Zweililien', talent: 'Stäbe', bf: 4 }].map((w) => H.eisBF(h, w));
    h.kampf.ruestung = []; h.kampf.effekte = [{ name: 'Feuer', rest: 9, einheit: 'KR', mods: { rs: -2 } }]; o.rs = H.berechneWerte(h).rs ?? null; o.t = H.schadenNehmen ? H.schadenNehmen(h, { tp: 10, tpA: false, zone: 7, rsAbziehen: true, art: '', ignorieren: false }).text : '';
    h = neu('Auelfische Sippe', 'Bewahrer'); h.rasse = 'Mittelländer'; h.kultur = 'Mittelländische Städte'; h.profession = 'Standard-Krieger'; H.rkpAnwenden(h); o.reps = h.magie.reps;
    h = neu('Waldelfische Sippe', 'Bewahrer', 'Waldelfen'); o.v = [h.vn.Weltfremd.ziel.split(', ').length, h.sf['Geländekunde'].ziel];
    return o;
  });
  assert.deepEqual(r.b, [1, 2 / 3]); assert.deepEqual(r.o, [1000, true, 1000]); assert.equal(r.m, 0);
  assert.deepEqual(r.w, [[4], true, true, [], true]); assert.deepEqual(r.l, ['fest', 'fest', '']); assert.deepEqual(r.k, [6, 9, 20, 13]);
  assert.deepEqual(r.e, [0, 2, 10, 2]); assert.deepEqual(r.reps, []); assert.deepEqual(r.v, [3, 'Wald']);
  assert.doesNotMatch(r.t, /12 SP/);
});

test('1.162.1: Ohne Netz startet die App und hat die Pakete der Erschaffung, auch wenn sie nie geöffnet waren', async () => {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 839 } });
  const p = await ctx.newPage();
  await p.goto(`http://localhost:${port}/?test`);
  await p.evaluate(async () => {
    await navigator.serviceWorker.ready;
    for (let i = 0; i < 60; i++) {
      const k = (await caches.keys()).find((x) => x.includes('precache'));
      if (k && (await (await caches.open(k)).keys()).some((r) => r.url.includes('wdh-rk'))) return;
      await new Promise((r) => setTimeout(r, 250));
    }
  });
  await p.reload();
  await ctx.setOffline(true);
  await p.reload();
  await p.getByText('Als Spieler').waitFor();
  // Quelle prüfen: die Antwort kommt vom Offline-Dienst, nicht vom Testserver
  const r = await p.evaluate(async () => { const e = await Promise.all(['wdh-rk-3', 'wdh-pakete-2', 'wdh-farben-2'].map((n) => caches.match(`daten/${n}.json`, { ignoreSearch: true }).then((x) => !!x))); return [!!navigator.serviceWorker.controller, ...e, ...(await Promise.all(['wdh-rk-3', 'wdh-pakete-2', 'wdh-farben-2'].map((n) => fetch(`daten/${n}.json`).then((x) => x.ok, () => false))))]; });
  await ctx.close();
  assert.deepEqual(r, [true, true, true, true, true, true, true]);
});

test('1.164: Gegner – Ausweichen, Sicht und Wasser, Element der Angriffe, Furcht, Schutz und Karten im Konto', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, G = (n, x = {}) => ({ name: n, wesen: n, lepMax: 30, at: 12, pa: 8, rs: 1, ...x }), o = {}, sechs = () => 0.999;
    o.aw = [H.gegnerAusweichen(G('Mepharasch, der Feuerwirsch')), H.gegnerAusweichen(G('Wolf')), H.gegnerAusweichen(G('Wolf', { aw: 11 }))];
    const l = { sicht: 'Sternenlicht', wasser: 'hüfttief' }, su = (g, a) => H.gegnerUmgebung(g, l, a).map((x) => x[1]);
    o.um = [su(G('Mensch (Mittelländer) (erfahren)'), 'at'), su(G('Mensch (Mittelländer) (erfahren)'), 'pa'), su(G('Ork (erfahren)'), 'at'), su(G('Ork (erfahren)'), 'fk'), su(G('Wolf'), 'at'), su(G('Wolf', { umg: true }), 'at'), su(G('Krakonier (erfahren)'), 'pa'), su({ name: 'Räuber' }, 'at')];
    o.el = ['Geist des Feuers', 'Dschinn der Luft', 'Elementarer Meister des Erzes', 'Rosendschinn', 'Hagelfalke', 'Wolf', 'Drachenfliege'].map((n) => H.gegnerElement(G(n)));
    o.f = [H.zauberFolgen('Horriphobus Schreckgestalt', 3), H.zauberFolgen('Horriphobus Schreckgestalt', 5, sechs)[0], H.zauberFolgen('Horriphobus Schreckgestalt', 8, sechs)[0], H.zauberFolgen('Waliburias Wehr', 6)[0].mod, H.zauberAufGegner('Waliburias Wehr', { p: 6 }).ini];
    const ork = G('Ork (erfahren)'); o.mu = [H.gegnerEig(ork, 'MU'), H.gegnerEig({ ...ork, effekte: [{ name: 'B', halb: 'MU', rest: 5 }] }, 'MU'), H.gegnerEig({ ...ork, effekte: [{ name: 'H', eigs: { MU: -3 }, rest: 5 }] }, 'MU')];
    const h = H.neuerHeld('B'); for (const e of ['MU', 'KL', 'IN', 'CH', 'FF', 'GE', 'KO', 'KK']) h.eig[e].start = 13; const vor = H.berechneWerte(h);
    h.kampf.effekte = [{ name: 'Böser Blick', rest: 5, einheit: 'KR', halb: ['MU'], mods: {} }]; const nach = H.berechneWerte(h); o.h = [vor.wert?.MU ?? vor.eig?.MU, nach.wert?.MU ?? nach.eig?.MU, vor.iniBasis > nach.iniBasis];
    o.ka = H.kartenAbgleich([{ id: 'a', t: 5 }, { id: 'b', t: 1, konto: 'u' }, { id: 'c', t: 3 }, { id: 'd', t: 3, konto: 'x' }, { id: 'e', t: 9 }], { a: { t: 7 }, b: { weg: 2 }, e: { t: 4 }, f: { t: 1 } }, 'u');
    return o;
  });
  assert.deepEqual(r.aw.map((x) => [x.wert, x.aus]), [[19, 'Bestiarium'], [8, 'PA als Näherung'], [11, 'eingetragen']]);
  assert.deepEqual(r.um, [[-5, -2], [-5, -4], [-3, -2], [-3], [], [-5, -2], [-5, -4], [-5, -2]]);
  assert.deepEqual(r.el, ['Feuer', 'Luft', 'Erz', 'Humus', 'Eis', '', '']);
  assert.deepEqual(r.f[0], []); assert.deepEqual([r.f[1].mod, r.f[1].folge.at, r.f[1].folge.ini, r.f[1].folge.eigs, r.f[1].folge.pa, r.f[1].folge.rest], [5, -6, -6, { MU: -6 }, undefined, 300]);
  assert.deepEqual([r.f[2].folge.pa, r.f[2].folge.eigs], [-6, { MU: -6, KL: -6, CH: -6, FF: -6 }]); assert.deepEqual(r.f.slice(3), [11, -11]);
  if (r.mu[0]) assert.deepEqual(r.mu.slice(1), [Math.round(r.mu[0] / 2), r.mu[0] - 3]);
  assert.equal(r.h[2], true); if (r.h[0]) assert.equal(r.h[1], Math.round(r.h[0] / 2));
  assert.deepEqual([r.ka.holen.map((x) => x.id), r.ka.senden.map((x) => x.id), r.ka.weg], [['a', 'f'], ['e', 'c'], ['b']]);
});

test('1.164: Schutz laut Bestiarium, Varianten des Bösen Blicks, Ableiten, Angriffe des Pferdes', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, G = (n) => ({ name: n, wesen: n, lepMax: 30 }), o = {};
    const mit = (re) => H.WESEN.find((w) => re.test(w.eig ?? ''))?.n;
    const prof = mit(/^Immunität gegen profane Waffen|, Immunität gegen profane Waffen/), feuer = mit(/Immun gegen Feuer/), wasser = mit(/empfindlich gegen Wasser/), form = mit(/Resistenz gegen Form-Zauber/);
    o.f = [H.schutzFaktor(G(prof), {}), H.schutzFaktor(G(prof), { waffe: 'magisch' }), H.schutzFaktor(G(prof), { zauber: true }), H.schutzFaktor(G(feuer), { element: 'Feuer', zauber: true }), H.schutzFaktor(G(feuer), {}), H.schutzFaktor(G(wasser), { element: 'Wasser' }), H.schutzFaktor(G(form), { waffe: 'magisch' }), H.schutzFaktor(G('Wolf'), {})];
    o.w = [H.gegnerWinzig(G(H.WESEN.find((w) => /winzig/.test(w.kampf ?? '')).n)), H.gegnerWinzig(G('Wolf'))];
    o.b = ['', 'Hass', 'Zweifel', 'Reversalis'].map((v) => { const e = H.zauberAufGegner('Böser Blick', { p: 5, variante: v }); return [e.halb ?? '', e.eigs ?? null]; });
    o.e = ['Frostfee', 'Quecksilbergeist', 'Dornenwolf', 'Regenbringer'].map((n) => H.gegnerElement(G(n)));
    const h = H.neuerHeld('A'); h.talente = { Akrobatik: { taw: 9 }, Athletik: { taw: 12 }, Körperbeherrschung: { taw: 5 }, Holzbearbeitung: { taw: 8 } };
    o.a = [H.ersatzFuer(h, 'Klettern').map((x) => [x.n, x.z]), H.ersatzFuer(h, 'Zimmermann')[0].z, H.ersatzFuer(h, 'Rechnen').length];
    h.sf['Meister der Improvisation'] = true; o.a.push(H.ersatzFuer(h, 'Zimmermann')[0].z);
    const namen = new Set(H.TALENT_DATEN.map((t) => t.name)); o.fehlt = Object.entries(H.ERSATZ_TALENTE).flatMap(([k, l]) => [k, ...l.map((x) => x[0])]).filter((n) => !namen.has(n));
    h.talente.Reiten = { taw: 8 }; o.r = [H.rossSperre(h, 'Niederreiten') !== '']; h.sf.Kriegsreiterei = true; o.r.push(H.rossSperre(h, 'Niederreiten'), H.rossSperre(h, 'Hufschlag') !== ''); h.kampf.reittier.ausb = 'geschult'; o.r.push(H.rossSperre(h, 'Hufschlag'), H.niederreitTP(5), H.niederreitTP(15), H.niederreitTP(16));
    o.k = H.kartenAbgleich([{ id: 'a', t: 1 }, { id: 'b', t: 1, konto: 'u' }], {}, 'u', false).senden.map((x) => x.id);
    return o;
  });
  assert.deepEqual(r.f, [0, null, null, 0, null, 2, null, null]);
  assert.deepEqual(r.w, [true, false]);
  assert.deepEqual(r.b, [['MU', null], ['', null], ['', { MU: -4, CH: -4 }], ['', null]]);
  assert.deepEqual(r.e, ['Eis', 'Erz', 'Humus', 'Wasser']);
  assert.deepEqual(r.a, [[['Athletik', 5], ['Akrobatik', 5], ['Körperbeherrschung', 10]], 10, 0, 5]);
  assert.deepEqual(r.fehlt, []);
  assert.deepEqual(r.r, [true, '', true, '', '1W6', '2W6', '2W6+2']);
  assert.deepEqual(r.k, ['b']);
});

test('1.165: Einlesen – Abgleich zeigt Unbekanntes, Abweichungen und fehlende Angaben', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, o = {};
    const xl = H.impTabellen([{ name: 'Held', zeilen: [
      ['Name', 'Alrike'], ['Rasse', 'Mittelländer'], ['Kultur', 'Mittelreichischer Unfug'], ['Sozialstatus', 7], ['Alter', 23], ['Größe', 178], ['AuP', 33], ['Gottheit', 'Praios'], [],
      ['MU', 'KL', 'IN', 'CH', 'FF', 'GE', 'KO'], [13, 12, 11, 12, 10, 12, 13], [],
      ['Talent', 'Probe', 'TaW'], ['Klettern', 'MU/GE/KK', 5], ['Bierkrugwerfen', 'MU/GE/KK', 8], ['Kletern', '', 4], ['Summe', '', 17], [],
      ['Vorteile'], ['Flink'], ['Herrlich Schief, Eisern'], [], ['Sonderfertigkeiten', 'Finte, Kulturkunde (Orks), Bierzapfen III'], [], ['Liturgien'], ['Heilungssegen'], ['Segen der Kaffeekanne'],
    ] }]);
    o.nicht = xl.nicht.map((x) => [x.art, x.text, x.wert]); o.so = [xl.so, xl.alter, xl.groesse, xl.aup]; o.uns = xl.unsicher;
    const h = H.heldAusImport(xl), a = H.importAbgleich(h);
    o.h = [h.so, h.groesse, h.liturgiekenntnis.gottheit, Object.keys(h.liturgien), h.sf.Kulturkunde?.ziel, !!h.sf.Finte, Object.keys(h.vn).sort(), H.berechneWerte(h).aupMax];
    o.fehlt = a.fehlt.map((x) => x[0]); o.werte = a.werte; o.n = H.abgleichOffen(a) > 5; o.notiz = /Bierkrugwerfen 8/.test(h.notizen);
    // abgehakt fällt weg
    h.ers.imp.nicht[0].ok = true; o.nach = H.importAbgleich(h).nicht.length;
    const t = H.impText('Name: Boron\nVorteile: Flink, Zauberhaarspray\nBierkrugwerfen MU/GE/KK 8\nKlettern MU/GE/KK 5\nSozialstatus 9', 'PDF'); o.t = [t.nicht.map((x) => x.text), Object.keys(t.vn), t.so, t.tal.Klettern];
    const x = H.impXml('<helden><held name="X"><basis><rasse name="Mittelländer"><groesse value="180" gewicht="80"/><aussehen alter="21" haarfarbe="braun"/></rasse><abenteuerpunkte value="1000"/><freieabenteuerpunkte value="120"/></basis><eigenschaften><eigenschaft name="Mut" value="13" mod="0"/><eigenschaft name="Sozialstatus" value="8" mod="0"/></eigenschaften><vt><vorteil name="Quatschvorteil"/></vt><sf><sonderfertigkeit name="Repräsentation: Magier"/><sonderfertigkeit name="Merkmalskenntnis: Hellsicht"/><sonderfertigkeit name="Liturgie: Heilungssegen"/></sf><talentliste><talent name="Klettern" value="4"/><talent name="Teppichknüpfen" value="6"/></talentliste><zauberliste/><gegenstände><gegenstand anzahl="3" name="Wolldecke"/></gegenstände><geldboerse><muenze anzahl="5" name="Dukat" waehrung="Mittelreich"/></geldboerse></held></helden>');
    const hx = H.heldAusImport(x); o.x = [x.nicht.map((y) => y.text), hx.so, hx.groesse, hx.alter, hx.ap.gesamt - hx.ap.ausgegeben, hx.magie.reps, hx.sf.Merkmalskenntnis?.ziel, Object.keys(hx.liturgien), hx.verw.inventar.map((y) => [y.name, y.anzahl]), hx.verw.geld.D];
    return o;
  });
  assert.deepEqual(r.nicht, [['tal', 'Bierkrugwerfen', '8'], ['vn', 'Herrlich Schief', ''], ['sf', 'Bierzapfen III', ''], ['lit', 'Segen der Kaffeekanne', '']]);
  assert.deepEqual(r.so, [7, '23', '1,78', 33]);
  assert.deepEqual(r.uns.map((x) => x.genommen), ['Klettern']);
  assert.deepEqual(r.h.slice(0, 4), ['7', '1,78', 'Praios', ['Heilungssegen']]);
  assert.deepEqual(r.h.slice(4, 6), ['Orks', true]); assert.deepEqual(r.h[6], ['Eisern', 'Flink']); assert.equal(r.h[7], 33);
  for (const w of ['Kultur: „Mittelreichischer Unfug“ kennt die App nicht', 'Profession', 'Eigenschaft KK (steht auf dem Startwert)', 'Muttersprache', 'Waffen', 'Abenteuerpunkte', 'Geld']) assert.ok(r.fehlt.includes(w), `${w} in ${r.fehlt.join(' | ')}`);
  assert.deepEqual(r.werte, []); assert.equal(r.n, true); assert.equal(r.notiz, true); assert.equal(r.nach, 3);
  assert.deepEqual(r.t, [['Zauberhaarspray', 'Bierkrugwerfen'], ['Flink'], 9, 5]);
  assert.deepEqual(r.x, [['Quatschvorteil', 'Teppichknüpfen'].reverse(), '8', '1,80', '21', 120, ['Mag'], 'Hellsicht', ['Heilungssegen'], [['Wolldecke', 3]], 5]);
});

test('1.165: Tiere erziehen und ausbilden (ZBA S. 17–20)', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, b = { name: 'Rex', wesen: 'Hund', lo: 7, lep: 20, lepMax: 22, pa: 6, ini: '8+1W6', gs: '12', at: [{ n: 'Biss', at: 9, tp: '1W6+2' }], notiz: '' };
    return { mod: [H.loMod(7), H.loMod(0), H.loMod(-5)], f: [H.loFolge(b, { ok: true }), H.loFolge(b, { ok: false, fehlt: 4 }), H.loFolge(b, { ok: false, fehlt: 11 }), H.loFolge(b, { ok: false, patzer: true, wurf: 3 })].map((x) => [x.lo, x.malus]), max: H.loFolge({ wesen: 'Wolf', lo: 14 }, { ok: true }).lo,
      k: H.ausbildungAnwenden(b, 'Kampftier'), w: H.ausbildungenFuer({ wesen: 'Wolf' }).filter((x) => x[1]).map((x) => x[0]), lo: H.begleiterAusWesen ? null : 0 };
  });
  assert.deepEqual(r.mod, [4, 1, 5]); assert.deepEqual(r.f, [[8, 0], [7, 5], [6, 5], [3, 5]]); assert.equal(r.max, 14);
  assert.deepEqual([r.k.lepMax, r.k.pa, r.k.ini, r.k.gs, r.k.at[0].at, r.k.at[0].tp, r.k.ausb], [29, 8, '9+1W6', '12', 12, '1W6+3', ['Kampftier']]);
  assert.deepEqual(r.w.sort(), ['Jagdtier', 'Kampftier', 'Suchtier', 'Tragetier', 'Wachtier'].sort());
});

test('1.166: Einlesen – ausgefülltes Heldendokument (PDF-Formular) und eigener Excel-Bogen', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, o = {}, f = [];
    for (const [k, v] of Object.entries({ Mut: 13, Klugheit: 12, Intuition: 14, Charisma: 12, Fingerfertigkeit: 13, Gewandtheit: 13, Konstitution: 12, 'Körperkraft': 13 })) f.push([k, String(v)]);
    f.push(['Name', 'Testa'], ['Rasse', 'Mittelländer'], ['Profession', 'Jäger, Kundschafter'], ['Grösse', '90 Finger (181 cm)'], ['Lebensenergie', '30'], ['Karmaenergie', '11'], ['Karmaenergie (Start)', '0'], ['Gesamt', '3000'], ['Guthaben', '50'],
      ['Vorteile & Nachteile 1', 'Begabung für [Talent] Bogen; Breitgefächerte Bildung; Angst vor Spinnen: 5'], ['Vorteile & Nachteile 2', 'Prinzipientreu: 6 (Ehre); Neugierig: 7; Quatschwort'], ['Sonderfertigkeiten (ausser Kampf) 1', 'Waldkundig; Kulturkunde (Nivesen)'],
      ['Fernkampf (Sonderfertigkeiten) 1', 'Talentspezialisierung Bogen (Langbogen); Waffenmeister (Langbogen)'], ['Ausweichen I', 'Yes'], ['Magische Sonderfertigkeiten.1', 'Eiserner Wille 2'],
      ['Körperliche Talente (TaW) 6.1', '6'], ['Körperliche Talente (TaW) 6.2', '9'], ['Wissenstalente (TaW) 1.1', '3'], ['Handwerkliche Talente 12', 'Heilkunde: Gift (MU•KL•IN)'], ['Handwerkliche Talente (TaW) 12.1', '3'],
      ['Kampftechniken 7', 'Bogen (Langbogen)'], ['Kampftechniken (TaW) 7.1', '12'], ['Kampftechniken (TaW) 1.1', '4'], ['Kampftechniken (AT) 1', '12'], ['Kampftechniken (PA) 1', '10'],
      ['Sprachen & Schriften 1', 'Garethi'], ['Sprachen und Schriften (TaW) 1.1', '8'], ['Sprachen & Schriften 2', 'Tulamydia (Sprache) / Tulamydia (Schrift)'], ['Sprachen und Schriften (TaW) 2.1', '6/4'],
      ['Zaubername 1.0', 'Exposami Lebenskraft'], ['ZfW 1a.0', '4'], ['ZfW 1b.0', '11'], ['Hauszauber 1.0', 'A'], ['Repräsentation 1.0', 'Mag'], ['Zaubername 2.1', 'Frigifaxius Eisstrahl'], ['ZfW 2a.1', '3'],
      ['Fernkampfwaffe 1', 'Langbogen (J)'], ['Fernkampfwaffe (TP) 1', '1W+6'], ['Rüstungsstück 1', 'Lederhelm'], ['Rüstungsstück (RS) 1', '1'], ['RS (Kopf)', '2'], ['RS (Oberkörper)', '5'], ['RS (Rücken)', '6'], ['RS (Unterleib)', '4'], ['BE', '3'], ['Dukaten 1', '12'], ['Kampfreflexe', 'Off']);
    const x = H.impLeer(); o.ok = H.impFormular(x, f); o.nein = H.impFormular(H.impLeer(), [['Titel', 'x']]);
    const h = H.heldAusImport(x);
    o.a = [h.profession, h.prof2.name, h.groesse, h.geweiht, h.ap.gesamt - h.ap.ausgegeben, x.nicht.map((y) => y.text), h.ers.mutter];
    o.vn = [h.vn['Begabung für [Talent]'].ziel, h.vn.Spinnenangst.stufe, h.vn.Prinzipientreue, h.vn.Neugier.stufe];
    o.sf = Object.keys(h.sf).filter((k) => /Eiserner|Gelände|Waffenmeister|Ausweichen|reflexe/.test(k)).sort(); o.wm = [h.kampf.wms.waffe, h.sf['Geländekunde'].ziel, h.kampf.fk[0].spez, h.kampf.fk[0].tp];
    o.tal = [h.talente.Selbstbeherrschung.taw, h.talente['Götter/Kulte'].taw, h.talente['Heilkunde Gift'].taw, h.talente['Sprachen kennen: Tulamidya'].taw, h.talente['Lesen/Schreiben: Tulamidya'].taw];
    o.kt = [h.kampf.talente.Bogen, h.kampf.talente.Dolche]; o.zau = [h.zauber['Exposami Lebenskraft'], h.zauber.Frigifaxius?.zfw, h.magie.reps]; o.rs = [h.kampf.ruestung[0].rs, h.kampf.ruestung[0].be, h.verw.geld.D];
    // Excel mit Tierblock, Zonen-RS, Geld als Spaltenkopf, Ausrüstungsliste, mehrzeiligen Listen
    const e = H.impTabellen([
      { name: 'Steigern', zeilen: [['Kosten', 'AP', 4000], [null, 'AP*', 120]] }, { name: 'NPC', zeilen: [['Profession', 'Wer weiß das']] },
      { name: 'Kampf', zeilen: [['MU', 'KL', 'IN', 'CH', 'FF', 'GE', 'KO', 'KK'], [13, 12, 14, 12, 13, 13, 12, 13], [],
        [null, null, null, 'Nahkampfwaffen', 'TYP/eBE', 'DK', 'TP', 'TP/KK', 'INI', 'WM'], ['AsP:', 40, null, 'Dolch', 'Do', 'H', '1W+1', '12/5', 0, '0/-1'], [],
        ['Kopf:', 2], ['Br/Rü:', '5/6'], ['Bauch:', 4], ['BE:', 3], [], ['Kampfsonderfertigkeiten:\nAusweichen 2: Ausweichen +6\nKampfreflexe: +4 INI'], [],
        ['Wolf Rex:'], [null, 'INI:', '9+1W6', 'PA:', 7, 'LeP:', 23], [null, 'RS:', 2, 'KO:', 11], ['Biss:', 'DK:', 'H', 'AT:', 10, 'TP:', '1W6+3'], [null, 'GS:', 12, 'AuP:', 100, 'MR:', 1]] },
      { name: 'Zauber', zeilen: [['Sonderfertigkeiten:\n-Eiserner Wille 1 (+3 MR bei Einfluss, Herrschaft)\n-Aurapanzer (Schutz = MR)'], ['Zaubername', 'ZfW', 'Rep', 'H'], ['Odem Arcanum', 5, 'Mag', 'A']] },
      { name: 'Talente', zeilen: [['Handwerk', 'TaW'], ['Heilkunde: Wunden', 7], ['Kräuter suchen', 5], [], ['Sprache (A)', 'TaW'], ['Zelemia', 2], [], ['Schrift (A)', 'TaW'], ['Kusliker Zeichen', 6]] },
      { name: 'Inventar', zeilen: [['Dukaten', 'Silbertaler', 'Heller'], [20, 5, 0], ['Ausrüstung', 'Anzahl'], ['Seil', 2], ['Heiltrank', 0], ['Erz', '2,5 Stein']] }]);
    const k = H.heldAusImport(e);
    o.e = [e.ap, e.apFrei, e.aup, e.asp, e.profession, e.waffen.map((w) => [w.n, w.tp]), e.ruestung[0].zonen, e.ruestung[0].be];
    o.sfE = Object.keys(k.sf).sort(); o.begl = k.begleiter.map((b) => [b.name, b.lep, b.at[0].n, b.at[0].at, b.gs]); o.zE = [k.zauber['Odem Arcanum'], k.magie.reps];
    o.tE = [k.talente['Heilkunde Wunden'].taw, k.talente['Sprachen kennen: Zelemja'].taw, k.talente['Lesen/Schreiben: Kusliker Zeichen'].taw]; o.geld = [k.verw.geld.D, k.verw.geld.S]; o.inv = k.verw.inventar.map((q) => [q.name, q.anzahl]); o.nE = e.nicht.map((q) => q.text);
    const s = H.neuerHeld(); o.kk = [H.sfAP(s, 'Kulturkunde')]; s.vn['Soziale Anpassungsfähigkeit'] = {}; o.kk.push(H.sfAP(s, 'Kulturkunde')); s.sf['Nandusgefälliges Wissen'] = {}; o.kk.push(H.sfAP(s, 'Kulturkunde'));
    return o;
  });
  assert.equal(r.ok, true); assert.equal(r.nein, false);
  assert.deepEqual(r.a, ['Jäger', 'Kundschafter', '1,81', false, 50, ['Quatschwort'], 'Garethi']);
  assert.deepEqual(r.vn, ['Bogen', 5, { stufe: 6, ziel: 'Ehre' }, 7]);
  assert.deepEqual(r.sf, ['Ausweichen I', 'Eiserner Wille I', 'Eiserner Wille II', 'Geländekunde', 'Waffenmeister']); assert.deepEqual(r.wm, ['Langbogen', 'Wald', true, '1W6+6']);
  assert.deepEqual(r.tal, [9, 3, 3, 6, 4]); assert.deepEqual(r.kt, [{ taw: 12, at: 12 }, { taw: 4, at: 4 }]);
  assert.deepEqual(r.zau, [{ zfw: 11, hauszauber: true }, 3, ['Mag']]); assert.deepEqual(r.rs, [[2, 5, 6, 4, 0, 0, 0, 0], 3, 12]);
  assert.deepEqual(r.e, [4000, 120, null, 40, '', [['Dolch', '1W6+1']], [2, 5, 6, 4, 0, 0, 0, 0], 3]);
  assert.deepEqual(r.sfE, ['Aurapanzer', 'Ausweichen I', 'Ausweichen II', 'Eiserner Wille I', 'Kampfreflexe']); assert.deepEqual(r.begl, [['Wolf Rex', 23, 'Biss', 10, '12']]);
  assert.deepEqual(r.zE, [{ zfw: 5, hauszauber: true }, ['Mag']]); assert.deepEqual(r.tE, [7, 2, 6]); assert.deepEqual(r.geld, [20, 5]); assert.deepEqual(r.inv, [['Seil', 2], ['Erz', 1]]); assert.deepEqual(r.nE, ['Blatt „NPC“ (Notizen)']);
  assert.deepEqual(r.kk, [150, 75, 40]);
});

test('1.168: Zustand nennt Auslöser und Ende; ausgeschaltete Regeln wirken nicht mehr', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, h = JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0], o = {};
    for (const k of Object.keys(h.eig)) h.eig[k].start = 13;
    h.vn = {}; h.sf = {}; h.wunden = h.wunden.map(() => 0); h.kampf.effekte = [];
    for (const k of Object.keys(h.opt)) h.opt[k] = true;
    h.energie.lep = null;
    const max = H.berechneWerte(h).lepMax;
    h.energie.lep = Math.ceil(max / 3);
    h.protokoll = [{ t: 0, art: 'Schaden', text: 'Biss: 9 SP' }];
    o.max = max; o.lep = H.zustandGrund(h, 'LeP-Abzug: Eig./AT/PA +1, Talente/Zauber +3');
    o.eff = H.effektGrund({ name: 'Armatrutz', mods: { rs: 3 }, rest: 1, einheit: 'KR', quelle: 'Effekt' });
    o.krank = H.effektGrund({ name: 'Zorgan', mods: {}, rest: 1, einheit: 'Tage', quelle: 'Krankheit' });
    h.kampf.reitet = 'fuss';
    o.reitet = [H.reitet(h), H.reitet({ ...h, opt: { ...h.opt, Pferd: false } })];
    const eins = () => 0, zwanzig = () => 0.999, g = { name: 'X', at: 10, pa: 10 }, a = { n: 'Biss', at: 10 };
    o.at = [H.gegnerAttacke(g, a, {}, eins), H.gegnerAttacke(g, a, { glueck: false }, eins), H.gegnerAttacke(g, a, {}, zwanzig), H.gegnerAttacke(g, a, { glueck: false }, zwanzig)].map((x) => [x.ok, x.krit, x.gluck, x.patzer]);
    return o;
  });
  assert.match(r.lep, /unter ½/); assert.match(r.lep, /Biss: 9 SP/); assert.ok(r.lep.includes(`Endet ab ${Math.ceil(r.max / 2)} LeP`));
  assert.equal(r.eff, 'Armatrutz: Zauber (RS +3). Hält noch 1 KR an.'); assert.equal(r.krank, 'Zorgan: Krankheit. Hält noch 1 Tag an.');
  assert.deepEqual(r.reitet, ['fuss', '']);
  assert.deepEqual(r.at, [[true, true, true, false], [true, false, false, false], [false, false, false, true], [false, false, false, false]]);
});

test('1.169: Prüfung vom 31.12. – Rausch, freie Aktionen, Reiten, Orientieren, Begleiter und Gegner nach den Regeln der Runde', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, o = {}, neu = () => {
      const h = JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0];
      for (const k of Object.keys(h.eig)) h.eig[k].start = 14;
      for (const k of Object.keys(h.opt)) h.opt[k] = true;
      h.vn = {}; h.sf = {}; h.wunden = h.wunden.map(() => 0); h.kampf.effekte = []; h.energie = { lep: null, aup: null, asp: null, kap: null }; h.erschoepfung = 0;
      h.kampf.talente = { Schwerter: { taw: 10, at: 12 } }; h.kampf.nk = [{ id: 'w', name: 'Langschwert', talent: 'Schwerter', tp: '1W6+4', tpkk: '11/4', ini: 0, wmAt: 0, wmPa: 0, dk: 'N', gewicht: 80 }]; h.kampf.waffe = 'w'; h.kampf.neben = 'keine';
      return h;
    }, sum = (e) => e.schritte.map((s) => `${s.text} ${s.wert}`).join(' | ');
    // Kampfrausch: +2 auf Manöver wirkt, Überanstrengung nicht
    let h = neu(), ziel = (x) => Number(x.schritte.find((s) => /Zielwert/.test(s.text))?.wert);
    const opt = { art: 'AT', waffeId: 'w', talent: 'Schwerter', mod: 0, man: 2, p: { x: 2 }, sf: {}, aw: { art: 1, fk: 0, nah: false } };
    const a = H.kampfProbe(h, opt, () => 0.5); h.kampf.kr.rausch = 'Kampfrausch'; const b = H.kampfProbe(h, opt, () => 0.5);
    o.rausch = [ziel(b) - ziel(a), /nicht zugeordnet/.test(sum(b))];
    h.erschoepfung = 30; o.ueber = H.berechneWerte(h).ueberanstrengung;
    // misslungene Ansage bleibt nach freiem Ausweichen
    h = neu(); h.kampf.ansageMalus = 4; h.kampf.kr.ini = 10; H.kampfProbe(h, { ...opt, art: 'AW', man: 0 }, () => 0.9).aenderung(h); o.malus = h.kampf.ansageMalus;
    // Reiten mit Schild +4, ohne Regel „Pferd“ nichts
    h = neu(); h.kampf.reitet = 'fuss'; const z = { z() {} }, ohne = H.Ii(h, 0, z); h.kampf.neben = 'Schild'; o.reiten = H.Ii(h, 0, z) - ohne;
    // Orientieren: Klingentänzer +12
    h = neu(); h.sf.Aufmerksamkeit = true; h.kampf.kr.ini = 5; const i1 = H.orientieren(h, () => 0.1); i1.aenderung(h); const n1 = h.kampf.kr.ini; h = neu(); h.sf.Aufmerksamkeit = true; h.sf.Klingentänzer = true; h.kampf.kr.ini = 5; H.orientieren(h, () => 0.1).aenderung(h); o.orient = h.kampf.kr.ini - n1;
    // Gegner ohne Wunden, wenn die Regel aus ist
    const g = { name: 'X', lep: 30, lepMax: 30, ws: 5, wr: 'held', rs: 0, pa: 10, wunden: 1 };
    H.gegnerWundenRegel(false); o.wAus = [H.trefferAuf(g, { tp: 12 }).wunden, H.wundAbzug(g)]; H.gegnerWundenRegel(true); o.wAn = [H.trefferAuf(g, { tp: 12 }).wunden > 0, H.wundAbzug(g)];
    o.hohe = [{ hohe: true }, {}].map((x) => Number(H.gegnerAbwehr({ ...g, wunden: 0, ini: 25 }, x, () => 0.5).schritte.find((s) => /Zielwert/.test(s.text)).wert));
    o.art = [{ mods: { gat: -4 } }, { mods: { at: -1 } }, { mods: { KK: 2, GE: -1 } }, { mods: {} }].map(H.effektArt);
    const n = H.partyNorm({ mitglieder: { a: { held: 'Alrik' }, b: { held: 'Alrik' } } }); o.namen = [n.mitglieder.a.held, n.mitglieder.b.held, H.partyNorm(n).mitglieder.b.held];
    o.prot = H.sitzungsEreignisse({ mitglieder: { a: { held: 'Alrik' } }, aktionen: { a: { 1: { art: 'angriff' } } } }, { mitglieder: { a: { held: 'Alrik' } }, aktionen: { a: { 1: { art: 'schaden', tp: 6 } } } });
    return o;
  });
  assert.deepEqual(r, { rausch: [3, false], ueber: 0, malus: 4, reiten: 4, orient: 6, wAus: [0, 0], wAn: [true, 2], hohe: [11, 10], art: ['gut', 'schlecht', 'misch', ''], namen: ['Alrik', 'Alrik (2)', 'Alrik (2)'], prot: ['Treffer an Alrik: 6 TP'] });
});

test('1.169.1: Nachtruhe – niedrige LeP erschweren die KO-Probe, mit ausgeschalteter Regel nicht', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, h = JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0];
    for (const k of Object.keys(h.eig)) h.eig[k].start = 13;
    h.vn = {}; h.sf = {}; h.wunden = h.wunden.map(() => 0); h.kampf.effekte = []; h.erschoepfung = 0; h.opt.NiedrigLE = true;
    const gegen = (lep, an = true) => { const x = structuredClone(h); x.opt.NiedrigLE = an; x.energie.lep = lep; return Number(H.nachtruhe(x, { umst: 0, stunden: 8 }, () => 0.5).erg.schritte.map((s) => s.text).join(' ').match(/KO-Probe \(\d+ gegen (\d+)/)[1]); };
    const max = H.berechneWerte(h).lepMax, ko = H.berechneWerte(h).probe.KO;
    return [gegen(max), gegen(Math.ceil(max / 2) - 1), gegen(Math.ceil(max / 3) - 1), gegen(Math.ceil(max / 4) - 1), gegen(Math.ceil(max / 4) - 1, false)].map((x) => x - ko);
  });
  assert.deepEqual(r, [0, -1, -2, -3, 0]);
});

test('1.170: Held ohne geführte Waffe, Katalogpreise ohne Zahl, Begleiter folgt den Regeln des Helden', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, h = JSON.parse(localStorage.getItem('dsa41.helden.v1'))[0];
    h.kampf.waffe = null; h.kampf.nk = []; h.kampf.fk = [];
    let absturz = ''; try { H.gefuehrteWaffe(h); } catch (e) { absturz = e.message; }
    return { absturz, preise: ['uvk.', 'uvk. / 40 K', 'var.', 'ca. 3', '0,5', '45 S / 25 K', '150+', ''].map(H.katalogZahl), ini: H.gegnerEffektiv({ at: 10, pa: 8, ini: 12, wunden: 1, lep: 20, lepMax: 20 }).ini, hohe: H.partyRegel('HoheINI'), le: H.partyRegel('NiedrigLE') };
  });
  assert.deepEqual(r, { absturz: '', preise: [0, 0, 0, 3, 0.5, 45, 150, 0], ini: 10, hohe: false, le: true });
});

test('1.171: Geld tauscht sich selbst in die größten Münzen um, Abzüge gehen nicht verloren', async () => {
  const r = await page.evaluate(() => {
    const H = globalThis.__herdfeuer, g = () => { const x = H.aktHeld.value.verw.geld; return [x.D, x.S, x.H, x.K]; }, o = [], alt = structuredClone(H.aktHeld.value.verw.geld);
    H.heldAendern((h) => { h.verw.geld = { D: 0, S: 25, H: 13, K: 4 }; }); o.push(g());
    H.belohnen({ items: [], se: [], geld: { S: -7 } }); o.push(g());
    H.belohnen({ items: [], se: [], geld: { D: -9 } }); o.push(g());
    H.heldAendern((h) => { h.verw.geld = alt; });
    return o;
  });
  assert.deepEqual(r, [[2, 6, 3, 4], [1, 9, 3, 4], [0, 0, 0, 0]]);
});
