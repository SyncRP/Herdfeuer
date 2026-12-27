// Herdfeuer – alles, was genau einmal zählen darf: Post vom Meister, Einträge bei Gegnern, Gerätewechsel (seit 1.154)
import { aktHeld, heldAendern, jsx, alleHelden, partyDaten, partyEigenenHeldSenden, partyServer, partySitzung, signal, useEffect, useState, zeigeMeldung } from '../app.js';
import { avTagIndex, meineUid } from './party.js';
import { tageVergehen } from './held.js';

const meister = () => partySitzung.value?.rolle === `meister`,
  gleich = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

// --- Senden ohne Netz: Angriffe, Abwehr und Schaden gehen nach, sobald die Verbindung wieder da ist ---
const offenZaehler = signal(0);
/** `abgelehnt` springt ein, wenn der Server den Eintrag nicht erlaubt */
function sicherSenden(pfad, wert, abgelehnt = null, versuch = 0) {
  let code = partySitzung.value?.code;
  return partyServer.value.setzen(code, pfad, wert).then(
    () => (versuch && offenZaehler.value--, !0),
    (e) => {
      if (!e.netz) return (versuch && offenZaehler.value--, abgelehnt ? abgelehnt() : (zeigeMeldung(e.message, !1), !1));
      versuch || (offenZaehler.value++, zeigeMeldung(`Keine Verbindung. Wird gesendet, sobald das Netz wieder da ist.`, !1));
      if (versuch > 100 || partySitzung.value?.code !== code) return (offenZaehler.value--, !1);
      return new Promise((ok) => setTimeout(ok, 3000)).then(() => sicherSenden(pfad, wert, abgelehnt, versuch + 1));
    },
  );
}

// --- Post vom Meister: die Kennung steht im Helden, damit nichts doppelt zählt, auch ohne Netz ---
const istErledigt = (h, id) => !!h?.verw?.erledigt?.includes(id),
  /** im veränderten Helden vermerken; „Rückgängig“ nimmt den Vermerk mit zurück */
  erledigen = (h, id) => (h.verw.erledigt = [id, ...(h.verw.erledigt ?? []).filter((x) => x !== id)].slice(0, 120));
/** Räumt Erledigtes auf dem Server weg, sobald wieder eine Verbindung besteht */
function ErledigtWache() {
  let s = partySitzung.value,
    d = partyDaten.value,
    h = s?.rolle === `spieler` ? alleHelden.value.find((x) => x.id === s.heldId) : null,
    rest = h
      ? [
          ...Object.keys(d?.aktionen?.[h.id] ?? {}).filter((id) => istErledigt(h, id)).map((id) => [`aktionen/${h.id}/${id}`, null]),
          ...Object.keys(d?.belohnungen?.[h.id] ?? {}).filter((id) => istErledigt(h, id)).map((id) => [`belohnungen/${h.id}/${id}`, id]),
        ]
      : [];
  useEffect(() => {
    if (!rest.length) return;
    let tun = () =>
        rest.forEach(([p, bel]) =>
          partyServer.value
            .setzen(s.code, p, null)
            .then(() => bel && partyServer.value.ergaenzen(s.code, `verlauf/${bel}`, { angenommen: Date.now() }))
            .catch(() => {}),
        ),
      erst = setTimeout(tun, 1500),
      uhr = setInterval(tun, 8000);
    return () => (clearTimeout(erst), clearInterval(uhr));
  }, [rest.map(([p]) => p).join()]);
  return offenZaehler.value > 0 ? jsx(`div`, { class: `angriff-post warte`, role: `status`, children: `Keine Verbindung: ${offenZaehler.value === 1 ? `eine Meldung wartet` : `${offenZaehler.value} Meldungen warten`} auf das Netz.` }) : null;
}

// --- Gegner ändern: der Reihe nach und immer auf dem neuesten Stand ---
let schlange = Promise.resolve();
const eigene = {};
/** Neuester Stand eines Gegners samt eigener Änderung, die der Server noch nicht gemeldet hat */
function gegnerStand(id) {
  let da = partyDaten.value?.kampf?.gegner?.[id] ?? null,
    e = eigene[id];
  if (!e || e.code !== partySitzung.value?.code) return da;
  // der Server meldet noch einen Zwischenstand unserer eigenen Änderungen
  if (e.kette.some((x) => gleich(da, x))) return e.wert;
  delete eigene[id];
  return da;
}
/** `fn` bekommt den neuesten Gegner und gibt den veränderten zurück (null = nichts tun) */
function gegnerAendern(id, fn) {
  let code = partySitzung.value.code,
    lauf = schlange.then(async () => {
      let g = gegnerStand(id),
        n = g && fn(structuredClone(g));
      if (!n) return null;
      let vorher = partyDaten.value?.kampf?.gegner?.[id] ?? null;
      await partyServer.value.setzen(code, `kampf/gegner/${id}`, n);
      // 1.157.1: alle Stände merken, die noch eintreffen können – sonst ging bei schnellen Treffern einer verloren
      let alt = eigene[id]?.code === code ? eigene[id] : null,
        kette = [...(alt ? [...alt.kette, alt.wert] : []), vorher],
        jetzt = partyDaten.value?.kampf?.gegner?.[id];
      if (!gleich(jetzt, n) && kette.some((x) => gleich(jetzt, x))) eigene[id] = { code, kette, wert: n };
      else delete eigene[id];
      return n;
    });
  schlange = lauf.catch(() => {});
  return lauf;
}

// --- Neues Gerät: der Platz in der Party gehört noch der alten Kennung ---
const fremdesGeraet = signal(null);
async function geraetMelden(code, heldId, held) {
  if (fremdesGeraet.value?.code === code && fremdesGeraet.value.heldId === heldId) return;
  fremdesGeraet.value = { code, heldId };
  let uid = await meineUid();
  await partyServer.value
    .setzen(code, `wuerfe/geraet-${uid.slice(0, 12)}-${Date.now().toString(36)}`, { uid, t: Date.now(), art: `geraet`, heldId, name: held, text: `${held} meldet sich mit einem neuen Gerät an.` })
    .catch(() => {});
}
function GeraetWache() {
  let s = partySitzung.value,
    d = partyDaten.value,
    f = fremdesGeraet.value,
    wartet = !!f && f.code === s?.code && f.heldId === s?.heldId,
    frei = wartet && !!d && !d.mitglieder?.[f.heldId],
    anfragen = Object.entries(d?.geraete ?? {}),
    // 1.160: war die eigene Anfrage da und ist weg, hat der Meister abgelehnt
    meine = wartet && anfragen.some(([, a]) => a.heldId === f.heldId),
    [gesehen, setGesehen] = useState(!1),
    antwort = async ([id, a], ja) => {
      let v = partyServer.value;
      try {
        ja && (await v.setzen(s.code, `mitglieder/${a.heldId}`, null));
        for (let [x, b] of anfragen) (x === id || b.heldId === a.heldId) && (await v.setzen(s.code, `wuerfe/${x}`, null));
      } catch (e) {
        zeigeMeldung(e.message, !1);
      }
    };
  useEffect(() => {
    if (!frei) return;
    fremdesGeraet.value = null;
    partyEigenenHeldSenden();
  }, [frei]);
  useEffect(() => { meine && setGesehen(!0); wartet || setGesehen(!1); }, [meine, wartet]);
  if (wartet && d && !frei && gesehen && !meine)
    return jsx(`div`, { class: `angriff-post warte`, role: `alert`, children: [
      jsx(`b`, { children: `Der Meister hat dieses Gerät abgelehnt` }),
      jsx(`div`, { class: `small`, children: `Sprich ihn an, bevor du es noch einmal versuchst.` }),
      jsx(`div`, { class: `row angriff-knoepfe`, children: jsx(`button`, { class: `btn ton`, onClick: () => { let { code, heldId } = f; setGesehen(!1); fremdesGeraet.value = null; geraetMelden(code, heldId, aktHeld.value?.name ?? `Held`); }, children: `Erneut anfragen` }) }),
    ] });
  if (meister() && anfragen.length) {
    let a = anfragen[0];
    return jsx(`div`, { class: `angriff-post geraet-post`, role: `alert`, children: [
      jsx(`b`, { children: `${a[1].name} meldet sich mit einem neuen Gerät an` }),
      jsx(`div`, { class: `small`, children: `Lass es zu, wenn dein Spieler das Handy gewechselt oder sich neu angemeldet hat. Das alte Gerät kann dann nichts mehr senden.` }),
      jsx(`div`, { class: `row angriff-knoepfe`, children: [jsx(`button`, { class: `btn`, onClick: () => antwort(a, !0), children: `Zulassen` }), jsx(`button`, { class: `btn ton`, onClick: () => antwort(a, !1), children: `Ablehnen` })] }),
    ] });
  }
  return wartet && !frei
    ? jsx(`div`, { class: `angriff-post warte`, role: `status`, children: [jsx(`b`, { children: `Dieses Gerät ist in der Party noch nicht zugelassen` }), jsx(`div`, { class: `small`, children: `Der Meister sieht deine Anfrage und kann das Gerät zulassen. Bis dahin kommen deine Werte bei ihm nicht an.` })] })
    : null;
}

// --- Doppeltipp: derselbe Knopf reagiert erst nach einem Augenblick wieder ---
let letzter = { el: null, t: 0 };
let tipp = { t: 0, ort: [0, 0], fenster: 0 };
globalThis.addEventListener?.(
  `click`,
  (e) => {
    let el = e.target?.closest?.(`button.btn`),
      jetzt = Date.now();
    // 1.157.1: der zweite Tipp eines Doppeltipps auf „Fertig“ trifft nicht die Seite unter dem Fenster
    let ort = [e.clientX, e.clientY], fenster = document.querySelectorAll(`.sheet`).length;
    if (e.isTrusted && jetzt - tipp.t < 450 && fenster < tipp.fenster && Math.hypot(ort[0] - tipp.ort[0], ort[1] - tipp.ort[1]) < 30) return (e.stopPropagation(), e.preventDefault());
    e.isTrusted && (tipp = { t: jetzt, ort, fenster });
    if (!el) return;
    if (el === letzter.el && jetzt - letzter.t < 400 && e.isTrusted) return (e.stopPropagation(), e.preventDefault());
    letzter = { el, t: jetzt };
  },
  !0,
);

/** 1.157: stellt der Meister den Kalender weiter, laufen beim Helden Effekte und Zustände mit Tagen ab */
function KalenderWache() {
  let s = partySitzung.value,
    k = partyDaten.value?.info?.kalender,
    h = s?.rolle === `spieler` && aktHeld.value?.id === s.heldId ? aktHeld.value : null,
    tag = k ? avTagIndex(k.j, k.m, k.t) : null;
  useEffect(() => {
    if (!h || tag == null) return;
    let alt = h.verw.kalTag;
    // zurückgestellte Tage zählen beim erneuten Vorstellen nicht noch einmal
    if (alt?.code === s.code && alt.tag >= tag) return;
    let tage = alt?.code === s.code ? Math.min(400, tag - alt.tag) : 0,
      ende = tage > 0 ? tageVergehen(structuredClone(h), tage) : [];
    heldAendern((x) => { x.verw.kalTag = { code: s.code, tag }; tage > 0 && tageVergehen(x, tage); }, ende.length ? { art: `Kalender`, text: `${tage === 1 ? `Ein Tag vergeht` : `${tage} Tage vergehen`}: ${ende.join(`, `)}` } : void 0, !ende.length);
  }, [h?.id, tag, s?.code]);
  return null;
}
export { KalenderWache, ErledigtWache, GeraetWache, erledigen, sicherSenden, offenZaehler, fremdesGeraet, gegnerAendern, gegnerStand, geraetMelden, istErledigt };

/** 1.164: Text kopieren; verweigert der Browser es, sagt die App das statt still zu scheitern */
export const kopieren = (text) => (navigator.clipboard?.writeText(text) ?? Promise.reject()).catch(() => (zeigeMeldung(`Der Browser erlaubt das Kopieren hier nicht. Bitte den Text von Hand markieren.`, !1), new Promise(() => {})));
