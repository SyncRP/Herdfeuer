// Herdfeuer – Held greift Gegner an (seit 1.143): Ziel wählen, Abwehr des Meisters abwarten, Schaden und Wirkung übergeben
import { Fragment, jsx, partyDaten, partyServer, partySitzung, signal, useEffect, useRef, zeigeMeldung } from '../app.js';
import { gegnerWesen } from '../kern/gegner.js';
import { wesenZahl } from '../kern/wesen.js';
import { meisterKampf } from './kampf.js';
import { sicherSenden } from './einmal.js';
import { zielSchritt } from './kartenwerk.js';

// kampfZiel: Kennung des Gegners, „-“ = bewusst ohne Ziel, leer = noch nicht gewählt
const kampfZiel = signal(``),
  // Angriff, dessen Wurffenster gerade offen ist; alle anderen zeigt die Abfrage oben auf der Seite
  fensterAngriff = signal(``),
  // 1.155: weitere Ziele beim Befreiungsschlag
  weitereZiele = signal([]),
  hilfsZiel = signal(``),
  neueId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

/** Gegner im laufenden Kampf, die der Held angreifen kann: [id, Gegner] */
function kampfGegner(h) {
  let k = h && meisterKampf(h);
  return k?.aktiv ? Object.entries(k.gegner ?? {}).filter(([, g]) => g && !g.aus) : [];
}
const zielGegner = (h, id = kampfZiel.value) => kampfGegner(h).find(([k]) => k === id)?.[1] ?? null;
/** Mehrere Gegner und noch keiner gewählt: erst fragen, sonst ginge der Angriff ins Leere. */
const zielOffen = (h) => !kampfZiel.value && kampfGegner(h).length > 1;
const gegnerMR = (g) => wesenZahl(gegnerWesen(g)?.mr);

function ZielWahl({ held, onWahl, onWeitere, noetig = !0, anzahl = 1 }) {
  // Heil- und Schutzzauber haben ein eigenes, zunächst leeres Ziel
  let sig = noetig ? kampfZiel : hilfsZiel;
  useEffect(() => {
    noetig || (hilfsZiel.value = ``);
  }, [noetig]);
  let l = kampfGegner(held),
    w = sig.value;
  // ein einziger Gegner ist schon gewählt; ein ausgeschalteter fällt weg
  useEffect(() => {
    let neu = w === `-` || l.some(([id]) => id === w) ? w : l.length === 1 && noetig ? l[0][0] : ``;
    neu !== w && (sig.value = neu);
    let g = l.find(([id]) => id === neu)?.[1];
    g && onWahl?.(g);
  }, [l.map(([id]) => id).join(), w, noetig]);
  let weitere = l.filter(([id]) => id !== w);
  useEffect(() => {
    weitereZiele.value = weitereZiele.value.filter((x) => weitere.some(([id]) => id === x)).slice(0, anzahl - 1);
  }, [w, anzahl, l.length]);
  useEffect(() => {
    onWeitere?.([w, ...weitereZiele.value].filter((x) => x && x !== `-`));
  }, [w, anzahl, weitereZiele.value.join()]);
  if (!l.length) return null;
  return jsx(Fragment, { children: [
    jsx(`label`, { class: `fl` + (w || !noetig ? `` : ` ziel-frage`), children: w ? `Ziel` : noetig ? `Wen greifst du an?` : `Ziel (falls nötig)` }),
    jsx(`div`, { class: `chips`, children: [
      ...l.map(([id, g]) => jsx(`button`, { type: `button`, class: `chip` + (w === id ? ` on` : ``), "aria-pressed": w === id, onClick: () => ((sig.value = id), onWahl?.(g)), children: [g.name, (() => { let n = zielSchritt(held, id); return n && jsx(`span`, { class: `muted`, children: ` · ${n} Schritt` }); })()] }, id)),
      jsx(`button`, { type: `button`, class: `chip` + (w === `-` ? ` on` : ``), "aria-pressed": w === `-`, onClick: () => ((sig.value = `-`), onWahl?.(null)), children: `ohne Ziel` }, `-`),
    ] }),
    anzahl > 1 && w && w !== `-` && weitere.length > 0 && jsx(Fragment, { children: [
      jsx(`label`, { class: `fl`, children: `Weitere Ziele (bis zu ${anzahl - 1})` }),
      jsx(`div`, { class: `chips`, children: weitere.map(([id, g]) => { let an = weitereZiele.value.includes(id); return jsx(`button`, { type: `button`, class: `chip` + (an ? ` on` : ``), "aria-pressed": an, disabled: !an && weitereZiele.value.length >= anzahl - 1, onClick: () => (weitereZiele.value = an ? weitereZiele.value.filter((x) => x !== id) : [...weitereZiele.value, id]), children: g.name }, id); }) }),
    ] }),
  ] });
}

const pfad = (id) => `aktionen/${partySitzung.value.heldId}/${id}`;
/** Was der Meister vom Wurf wissen muss: Erschwernis der Abwehr, Wirkung auf RS und Wunden, Proben danach */
function meldeDaten(t) {
  let m = t?.meld;
  return m
    ? { finte: m.paPlus, ohneAbwehr: m.ohneAbwehr, treff: m.treff, folgen: m.folgen, iniWurf: m.iniWurf, hinweis: m.hinweis, ohneSchaden: m.ohneSchaden, wurfwaffe: m.wurfwaffe, man: m.name, ansage: m.ansage || 0, zonePA: m.zonePA || 0, tal: m.tal || `` }
    : {};
}
/** Lage des Ziels, die den eigenen Wurf ändert (WdS S. 58) */
function zielLage(held, art, id = kampfZiel.value) {
  let g = zielGegner(held, id),
    boden = Object.values(g?.effekte ?? {}).some((x) => x?.boden);
  return boden && (held.kampf?.ks?.gegner ?? `stehend`) === `stehend` ? [[`${g.name} liegt am Boden (WdS S. 58)`, art === `PA` ? 5 : 3]] : [];
}
/** Angriff beim Meister melden; gibt die Kennung zurück (null ohne Ziel). */
function angriffMelden(held, daten, id = kampfZiel.value) {
  let g = zielGegner(held, id);
  if (!g) return null;
  let a = neueId();
  sicherSenden(pfad(a), JSON.parse(JSON.stringify({ art: `heldAngriff`, ziel: id, zielName: g.name, von: held.name || `Held`, ...daten, t: Date.now() })));
  return a;
}
const angriffStand = (id) => (id ? (partyDaten.value?.aktionen?.[partySitzung.value?.heldId]?.[id] ?? null) : null);
/** Schaden an den Meister; false, wenn der Angriff schon abgeschlossen ist oder ein anderes Gerät schneller war. */
const schadenMelden = (id, s) => {
  let a = angriffStand(id);
  if (!a || a.schaden) return !1;
  sicherSenden(pfad(id) + `/schaden`, JSON.parse(JSON.stringify(s)));
  return !0;
};
/** „ohne Ziel“ gilt nur für einen Wurf, danach wird wieder gefragt. */
const zielFrisch = () => kampfZiel.value === `-` && (kampfZiel.value = ``);
const angriffLoeschen = (id) => partyServer.value.setzen(partySitzung.value.code, pfad(id), null).catch(() => {});

/** Zeile im Wurffenster: Was macht der Gegner? */
function AngriffStand({ id, name }) {
  let a = angriffStand(id),
    alt = useRef(null);
  a && (alt.current = a);
  let ab = (a ?? alt.current)?.abwehr;
  if ((a ?? alt.current)?.ohneAbwehr) return jsx(`div`, { class: `angriff-stand ok`, role: `status`, children: `${name} kann diesen Angriff nicht abwehren.` });
  if (!a && alt.current && !ab) return jsx(`div`, { class: `angriff-stand`, role: `status`, children: `Der Meister hat den Angriff abgeschlossen.` });
  return jsx(`div`, { class: `angriff-stand` + (ab ? (ab.ok ? ` bad` : ` ok`) : ``), role: `status`, children: ab
    ? (ab.ok ? `${name} ${ab.art === `AW` ? `weicht dem Angriff aus` : `pariert den Angriff`}.` : `${name} wehrt nicht ab – würfle den Schaden.`)
    : `Warte auf die Abwehr von ${name} …` });
}

export { zielFrisch, fensterAngriff, zielOffen, AngriffStand, ZielWahl, angriffLoeschen, angriffMelden, angriffStand, meldeDaten, weitereZiele, hilfsZiel, zielLage, gegnerMR, kampfGegner, kampfZiel, schadenMelden, zielGegner };
