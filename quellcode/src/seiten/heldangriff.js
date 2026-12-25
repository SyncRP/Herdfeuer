// Herdfeuer – Held greift Gegner an (seit 1.143): Ziel wählen, Abwehr des Meisters abwarten, Schaden und Wirkung übergeben
import { Fragment, jsx, partyDaten, partyServer, partySitzung, signal, useEffect, useRef, zeigeMeldung } from '../app.js';
import { gegnerWesen } from '../kern/gegner.js';
import { wesenZahl } from '../kern/wesen.js';
import { meisterKampf } from './kampf.js';
import { zielSchritt } from './kartenwerk.js';

// kampfZiel: Kennung des Gegners, „-“ = bewusst ohne Ziel, leer = noch nicht gewählt
const kampfZiel = signal(``),
  // Angriff, dessen Wurffenster gerade offen ist; alle anderen zeigt die Abfrage oben auf der Seite
  fensterAngriff = signal(``),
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

function ZielWahl({ held, onWahl, noetig = !0 }) {
  let l = kampfGegner(held),
    w = kampfZiel.value;
  // ein einziger Gegner ist schon gewählt; ein ausgeschalteter fällt weg
  useEffect(() => {
    let neu = w === `-` || l.some(([id]) => id === w) ? w : l.length === 1 ? l[0][0] : ``;
    neu !== w && (kampfZiel.value = neu);
    let g = l.find(([id]) => id === neu)?.[1];
    g && onWahl?.(g);
  }, [l.map(([id]) => id).join(), w]);
  if (!l.length) return null;
  return jsx(Fragment, { children: [
    jsx(`label`, { class: `fl` + (w || !noetig ? `` : ` ziel-frage`), children: w ? `Ziel` : noetig ? `Wen greifst du an?` : `Ziel (falls nötig)` }),
    jsx(`div`, { class: `chips`, children: [
      ...l.map(([id, g]) => jsx(`button`, { type: `button`, class: `chip` + (w === id ? ` on` : ``), "aria-pressed": w === id, onClick: () => ((kampfZiel.value = id), onWahl?.(g)), children: [g.name, (() => { let n = zielSchritt(held, id); return n && jsx(`span`, { class: `muted`, children: ` · ${n} Schritt` }); })()] }, id)),
      jsx(`button`, { type: `button`, class: `chip` + (w === `-` ? ` on` : ``), "aria-pressed": w === `-`, onClick: () => ((kampfZiel.value = `-`), onWahl?.(null)), children: `ohne Ziel` }, `-`),
    ] }),
  ] });
}

const pfad = (id) => `aktionen/${partySitzung.value.heldId}/${id}`,
  fehler = (e) => zeigeMeldung(e.message, !1);
/** Angriff beim Meister melden; gibt die Kennung zurück (null ohne Ziel). */
function angriffMelden(held, daten) {
  let id = kampfZiel.value,
    g = zielGegner(held, id);
  if (!g) return null;
  let a = neueId();
  partyServer.value.setzen(partySitzung.value.code, pfad(a), { art: `heldAngriff`, ziel: id, zielName: g.name, von: held.name || `Held`, ...daten, t: Date.now() }).catch(fehler);
  return a;
}
const angriffStand = (id) => (id ? (partyDaten.value?.aktionen?.[partySitzung.value?.heldId]?.[id] ?? null) : null);
/** Schaden an den Meister; false, wenn der Angriff schon abgeschlossen ist oder ein anderes Gerät schneller war. */
const schadenMelden = (id, s) => {
  let a = angriffStand(id);
  if (!a || a.schaden) return !1;
  partyServer.value.setzen(partySitzung.value.code, pfad(id) + `/schaden`, s).catch(fehler);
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
  if (!a && alt.current && !ab) return jsx(`div`, { class: `angriff-stand`, role: `status`, children: `Der Meister hat den Angriff abgeschlossen.` });
  return jsx(`div`, { class: `angriff-stand` + (ab ? (ab.ok ? ` bad` : ` ok`) : ``), role: `status`, children: ab
    ? (ab.ok ? `${name} ${ab.art === `AW` ? `weicht dem Angriff aus` : `pariert den Angriff`}.` : `${name} wehrt nicht ab – würfle den Schaden.`)
    : `Warte auf die Abwehr von ${name} …` });
}

export { zielFrisch, fensterAngriff, zielOffen, AngriffStand, ZielWahl, angriffLoeschen, angriffMelden, angriffStand, gegnerMR, kampfGegner, kampfZiel, schadenMelden, zielGegner };
