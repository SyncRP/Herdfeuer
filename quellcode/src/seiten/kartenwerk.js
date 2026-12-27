// Herdfeuer – Karte: Schreiben mit sofortiger Anzeige, Rückgängig, Nebel und gespeicherte Karten (seit 1.153)
import { aktHeld, kontoSpeicher, partyDaten, partyServer, partySitzung, signal, useEffect, zeigeMeldung } from '../app.js';
import { kartenFk } from '../kern/kampf.js';
import { hexAbstand } from './karte.js';
import { kampfGegner, kampfZiel } from './heldangriff.js';

const teile = (p) => p.split(`/`).filter(Boolean),
  liesPfad = (d, p) => teile(p).reduce((x, k) => x?.[k], d) ?? null,
  setzePfad = (d, [k, ...rest], w) => {
    let n = Array.isArray(d) ? [...d] : { ...(d ?? {}) },
      v = rest.length ? setzePfad(n[k], rest, w) : w;
    v === null || v === void 0 ? delete n[k] : (n[k] = v);
    return n;
  },
  // vergleichbar machen: Reihenfolge egal, Leeres zählt wie nicht vorhanden (so speichert es auch der Server)
  norm = (w) => {
    if (w === null || w === void 0) return null;
    if (typeof w != `object`) return w;
    let l = Object.keys(w).sort().map((k) => [k, norm(w[k])]).filter(([, v]) => v !== null);
    return l.length ? l : null;
  },
  gleich = (a, b) => JSON.stringify(norm(a)) === JSON.stringify(norm(b));

// --- Schreiben: der Reihe nach, die Anzeige wartet nicht auf den Server ---
const offen = signal([]);
let schlange = Promise.resolve(),
  nr = 0;
/** Partydaten samt eigener Änderungen, die noch unterwegs sind */
const karteDaten = () => offen.value.filter((o) => o.code === partySitzung.value?.code).reduce((d, o) => setzePfad(d, teile(o.p), o.w), partyDaten.value),
  frist = (p, ms) => Promise.race([p, new Promise((_, nein) => setTimeout(() => nein(Error(`Der Server antwortet nicht. Die letzte Änderung an der Karte ist vielleicht nicht angekommen.`)), ms))]);

/** Schreibt und zeigt die Änderung sofort; gibt zurück, ob der Server sie angenommen hat */
function karteSchreiben(pfad, wert) {
  let s = partySitzung.value,
    server = partyServer.value,
    id = ++nr,
    ping = pfad.startsWith(`kartepings/`),
    weg = () => (offen.value = offen.value.filter((o) => o.id !== id)),
    // alles läuft der Reihe nach: Ist diese Änderung angekommen, sind es die älteren auch
    bestaetigt = () => (offen.value = offen.value.filter((o) => (ping ? o.id !== id : o.id > id)));
  if (!s) return Promise.resolve(!1);
  offen.value = [...offen.value, { id, code: s.code, p: pfad, w: wert }];
  let senden = async () => {
      let vorher = liesPfad(partyDaten.value, pfad);
      try {
        await frist(server.setzen(s.code, pfad, wert), 1e4);
      } catch (t) {
        weg();
        zeigeMeldung(
          /401|Berechtigung/.test(String(t?.message))
            ? `Die Karte ist auf dem Server noch nicht erlaubt. Der Meister muss die Firebase-Regeln erneuern (neu seit 1.41: „karte“, „kartemarker“, „kartepings“).`
            : t.message,
          !1,
        );
        return !1;
      }
      // Vorschau erst wegnehmen, wenn der Server den neuen Stand gemeldet hat
      let t0 = Date.now(),
        schau = () => {
          let jetzt = liesPfad(partyDaten.value, pfad),
            um = Date.now() - t0;
          partySitzung.value?.code !== s.code || um > 15e3 || gleich(jetzt, wert) || (um > 1500 && !gleich(jetzt, vorher)) ? bestaetigt() : setTimeout(schau, 150);
        };
      schau();
      return !0;
    };
  // Pings warten nicht auf andere Änderungen
  return ping ? senden() : (schlange = schlange.then(senden));
}

// --- Rückgängig und Wiederholen (nur Meister) ---
// Der Verlauf gehört zu genau einer Karte einer Party; bei Wechsel gilt er nicht mehr.
const LEER = { zu: ``, zurueck: [], vor: [] },
  verlaufRoh = signal(LEER),
  karteKennung = () => `${partySitzung.value?.code}|${karteDaten()?.karte?.t}`,
  verlaufStand = () => (verlaufRoh.value.zu === karteKennung() ? verlaufRoh.value : LEER),
  verlaufSetzen = (v) => (verlaufRoh.value = { ...v, zu: karteKennung() }),
  verlaufLeeren = () => (verlaufRoh.value = LEER);
/** Änderungen [[Pfad, neuer Wert], …] schreiben und merken; gleiche `gruppe` wird zusammen zurückgenommen */
function karteTun(aenderungen, gruppe = null) {
  let d = karteDaten(),
    l = aenderungen.map(([p, w]) => [p, liesPfad(d, p), w ?? null]).filter(([, a, w]) => !gleich(a, w));
  if (!l.length) return;
  let z = verlaufStand().zurueck,
    letzt = z[z.length - 1];
  verlaufSetzen({ vor: [], zurueck: gruppe && letzt?.gruppe === gruppe ? [...z.slice(0, -1), { gruppe, l: [...letzt.l, ...l] }] : [...z, { gruppe, l }].slice(-60) });
  for (let [p, , w] of l) karteSchreiben(p, w);
}
/** Schritte [Pfad, erwartet, neu] ausführen; was inzwischen jemand anders geändert hat, bleibt stehen */
function zuruecknehmen(schritte) {
  let d = karteDaten(),
    fremd = 0;
  for (let [p, erwartet, neu] of schritte) {
    if (!gleich(liesPfad(d, p), erwartet)) {
      fremd++;
      continue;
    }
    d = setzePfad(d, teile(p), neu);
    karteSchreiben(p, neu);
  }
  fremd && zeigeMeldung(`Das wurde inzwischen anders geändert und bleibt so.`, !1, `info`);
}
function karteZurueck() {
  let { zurueck, vor } = verlaufStand(),
    x = zurueck[zurueck.length - 1];
  if (!x) return;
  verlaufSetzen({ zurueck: zurueck.slice(0, -1), vor: [...vor, x] });
  zuruecknehmen([...x.l].reverse().map(([p, alt, neu]) => [p, neu, alt]));
}
function karteVor() {
  let { zurueck, vor } = verlaufStand(),
    x = vor[vor.length - 1];
  if (!x) return;
  verlaufSetzen({ zurueck: [...zurueck, x], vor: vor.slice(0, -1) });
  zuruecknehmen(x.l);
}

// --- Nebel: „alles“ verdeckt mit aufgedeckten Feldern, oder einzelne verdeckte Felder ---
const nebelVerdeckt = (n, c, r) => (n ? (n.alles ? !n.auf?.[`${c},${r}`] : !!n.zu?.[`${c},${r}`]) : !1),
  nebelSetzen = (n, felder, zu) => {
    let feld = n?.alles ? `auf` : `zu`,
      drin = n?.alles ? !zu : zu,
      m = { ...(n?.[feld] ?? {}) };
    for (let f of felder) drin ? (m[f] = 1) : delete m[f];
    let neu = { ...(n?.alles ? { alles: !0 } : {}), ...(Object.keys(m).length ? { [feld]: m } : {}) };
    return Object.keys(neu).length ? neu : null;
  };

// --- 1.159: zusammenhängende Felder mit gleichem Gelände ---
/** Alle Felder, die vom Startfeld aus über gleiches Gelände erreichbar sind */
const fuellFelder = (felder, [c, r], spalten, zeilen) => {
    let art = felder?.[`${c},${r}`] ?? null,
      l = new Set([`${c},${r}`]),
      q = [[c, r]];
    while (q.length) {
      let [x, y] = q.pop(),
        v = y & 1 ? 1 : 0;
      for (let [a, b] of [[x - 1, y], [x + 1, y], [x - 1 + v, y - 1], [x + v, y - 1], [x - 1 + v, y + 1], [x + v, y + 1]]) {
        let f = `${a},${b}`;
        a < 0 || b < 0 || a >= spalten || b >= zeilen || l.has(f) || (felder?.[f] ?? null) !== art || (l.add(f), q.push([a, b]));
      }
    }
    return [...l];
  },
  /** Zauberfläche noch wirksam? bis = letzte Kampfrunde, leer = bis zum Entfernen */
  flaecheAktiv = (f, kampf) => !!f && (!f.bis || (!!kampf?.aktiv && (f.kt ?? 0) === (kampf.lage?.t ?? 0) && (kampf.kr || 1) <= f.bis));

// --- Entfernung Held → gewähltes Ziel ---
/** Schritt zwischen dem Marker des Helden und der Figur eines Gegners; null, wenn einer fehlt oder im Nebel steht */
function zielSchritt(h, ziel) {
  let s = partySitzung.value,
    d = partyDaten.value,
    k = d?.karte;
  if (!h || !s || s.rolle === `meister` || s.heldId !== h.id || !k?.aktiv || k.verdeckt) return null;
  let m = d.kartemarker?.[h.id],
    g = Object.values(k.gegner ?? {}).find((x) => x?.k && x.k === ziel);
  return !m || !g || nebelVerdeckt(k.nebel, g.c, g.r) ? null : Math.max(1, hexAbstand([m.c, m.r], [g.c, g.r]));
}
/** 1.164: dasselbe aus Sicht des Meisters */
function gegnerSchritt(heldId, ziel) {
  let d = partyDaten.value,
    k = d?.karte,
    m = d?.kartemarker?.[heldId],
    g = Object.values(k?.gegner ?? {}).find((x) => x?.k && x.k === ziel);
  return !k?.aktiv || !m || !g ? null : Math.max(1, hexAbstand([m.c, m.r], [g.c, g.r]));
}
// 1.153: gilt nur auf diesem Gerät und steht nicht im Helden; `hand` = Entfernung, bei der von Hand etwas anderes eingetragen wurde
const kartenStand = signal(null),
  entfernungVonHand = () => kartenStand.value && (kartenStand.value = { ...kartenStand.value, hand: kartenStand.value.n }),
  entfernungKarte = (h) => { let k = kartenStand.value; return !!k && k.held === h?.id && k.n !== k.hand; };
kartenFk.lies = () => kartenStand.value;
function KartenEntfernung() {
  let h = aktHeld.value,
    l = kampfGegner(h),
    ziel = kampfZiel.value || (l.length === 1 ? l[0][0] : ``),
    n = l.some(([id]) => id === ziel) ? zielSchritt(h, ziel) : null;
  useEffect(() => {
    kartenStand.value = n === null ? null : { held: h.id, ziel, n, hand: null };
  }, [n, ziel, h?.id]);
  return null;
}

// --- Gespeicherte Karten (auf diesem Gerät, seit 1.164 mit Konto auch online) ---
let db = null;
const karten = signal(null),
  dbOeffnen = () =>
    (db ??= new Promise((ok, nein) => {
      let r = indexedDB.open(`herdfeuer-karten`, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(`karten`, { keyPath: `id` });
      r.onsuccess = () => ok(r.result);
      r.onerror = () => ((db = null), nein(r.error));
    })),
  dbTun = async (art, f) => {
    let t = (await dbOeffnen()).transaction(`karten`, art),
      r = f(t.objectStore(`karten`));
    return new Promise((ok, nein) => ((t.oncomplete = () => ok(r.result)), (t.onerror = t.onabort = () => nein(t.error))));
  };
async function kartenLaden() {
  try {
    karten.value = ((await dbTun(`readonly`, (s) => s.getAll())) ?? []).sort((a, b) => b.t - a.t);
  } catch {
    karten.value = [];
  }
}
/** Je Karte gilt der neuere Stand; ein Löschvermerk ({ weg: Zeit }) schlägt ältere Stände. Karten eines anderen Kontos bleiben hier, solche ohne Konto nur, wenn das Gerät schon einem anderen gehörte (ohne = !1). */
function kartenAbgleich(lokal, fern, uid, ohne = !0) {
  let holen = [], senden = [], weg = [], l = new Map(lokal.map((x) => [x.id, x]));
  for (let [id, x] of Object.entries(fern ?? {})) {
    let h = l.get(id);
    if (!x) continue;
    if (x.weg) h && (h.t <= x.weg ? weg.push(id) : senden.push(h));
    else !h || h.t < x.t ? holen.push({ ...x, id, konto: uid }) : h.t > x.t && senden.push(h);
  }
  for (let x of lokal) (fern ?? {})[x.id] || (x.konto ? x.konto !== uid : !ohne) || senden.push(x);
  return { holen, senden, weg };
}
const GERAET_KONTO = `dsa41.karten.konto`,
  WEG_OFFEN = `dsa41.karten.weg.`,
  wegOffen = (uid, neu) => {
    try {
      if (neu) return localStorage.setItem(WEG_OFFEN + uid, JSON.stringify(neu)), neu;
      return JSON.parse(localStorage.getItem(WEG_OFFEN + uid) || `{}`) ?? {};
    } catch {
      return {};
    }
  };
let kartenLauf = null,
  kartenNoch = !1;
/** Karten mit dem Konto abgleichen; ohne Konto oder Netz bleibt alles, wie es ist. Online liegt eine kleine Liste (kartenliste) neben den Karten selbst, geladen wird nur, was fehlt. */
function kartenOnline() {
  if (kartenLauf) return (kartenNoch = !0), kartenLauf;
  return (kartenLauf = (async () => {
    let k = kontoSpeicher();
    if (!k) return !1;
    let gilt = () => kontoSpeicher()?.uid === k.uid,
      // Löschungen ohne Netz nachholen
      offen = wegOffen(k.uid);
    for (let [id, t] of Object.entries(offen)) {
      await k.db.setzen(`${k.pfad}kartenliste/${id}`, { weg: t });
      await k.db.setzen(`${k.pfad}karten/${id}`, null);
      let { [id]: _, ...rest } = wegOffen(k.uid);
      wegOffen(k.uid, rest);
    }
    let gehoert = null;
    try { gehoert = localStorage.getItem(GERAET_KONTO); gehoert || localStorage.setItem(GERAET_KONTO, k.uid); } catch {}
    let a = kartenAbgleich((await dbTun(`readonly`, (s) => s.getAll())) ?? [], (await k.db.lesen(`${k.pfad}kartenliste`)) ?? {}, k.uid, !gehoert || gehoert === k.uid),
      gut = !0;
    // eine Karte, die nicht durchgeht, hält die anderen nicht auf
    let je = async (l, f) => { for (let x of l) { if (!gilt()) return; try { await f(x); } catch { gut = !1; } } };
    await je(a.holen, async (x) => { let karte = await k.db.lesen(`${k.pfad}karten/${x.id}`); karte && gilt() && (await dbTun(`readwrite`, (s) => s.put({ ...x, karte }))); });
    await je(a.weg, (id) => dbTun(`readwrite`, (s) => s.delete(id)));
    await je(a.senden, async (x) => {
      await k.db.setzen(`${k.pfad}karten/${x.id}`, JSON.parse(JSON.stringify(x.karte)));
      await k.db.setzen(`${k.pfad}kartenliste/${x.id}`, { titel: x.titel, t: x.t });
      let jetzt = await dbTun(`readonly`, (s) => s.get(x.id));
      jetzt && (await dbTun(`readwrite`, (s) => s.put({ ...jetzt, konto: k.uid })));
    });
    await kartenLaden();
    return gut;
  })().catch(() => !1).finally(() => { kartenLauf = null; kartenNoch && ((kartenNoch = !1), kartenOnline()); }));
}
/** Aktuelle Karte speichern; dieselbe Karte überschreibt ihren früheren Stand */
async function karteMerken() {
  await schlange;
  let k = karteDaten()?.karte;
  if (!k) return;
  let id = k.sid ?? Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  let konto = (await dbTun(`readonly`, (s) => s.get(id)))?.konto ?? kontoSpeicher()?.uid;
  await dbTun(`readwrite`, (s) => s.put({ id, titel: k.titel || `Karte`, t: Date.now(), karte: { ...k, sid: id }, ...(konto ? { konto } : {}) }));
  k.sid || (await karteSchreiben(`karte/sid`, id));
  await kartenLaden();
  kartenOnline();
}
async function karteVergessen(id) {
  let konto = (await dbTun(`readonly`, (s) => s.get(id)))?.konto ?? kontoSpeicher()?.uid;
  await dbTun(`readwrite`, (s) => s.delete(id));
  await kartenLaden();
  // der Vermerk bleibt liegen, bis er im Konto angekommen ist
  konto && (wegOffen(konto, { ...wegOffen(konto), [id]: Date.now() }), await kartenOnline());
}

export { gegnerSchritt, fuellFelder, flaecheAktiv, KartenEntfernung, entfernungKarte, entfernungVonHand, karteDaten, karteMerken, karteSchreiben, karteTun, karteVergessen, karteVor, karteZurueck, karten, kartenAbgleich, kartenLaden, kartenOnline, liesPfad, nebelSetzen, nebelVerdeckt, setzePfad, verlaufLeeren, verlaufStand, zielSchritt };
