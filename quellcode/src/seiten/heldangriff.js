// Herdfeuer – Held greift Gegner an (seit 1.143): Ziel wählen, Abwehr des Meisters abwarten, Schaden und Wirkung übergeben
import { Fragment, jsx, partyDaten, partyServer, partySitzung, signal, useEffect, useRef, zeigeMeldung } from '../app.js';
import { gegnerWesen } from '../kern/gegner.js';
import { wesenZahl } from '../kern/wesen.js';
import { SymbolBild } from './bausteine.js';
import { meisterKampf } from './kampf.js';

const kampfZiel = signal(``),
  neueId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

/** Gegner im laufenden Kampf, die der Held angreifen kann: [id, Gegner] */
function kampfGegner(h) {
  let k = h && meisterKampf(h);
  return k?.aktiv ? Object.entries(k.gegner ?? {}).filter(([, g]) => g && !g.aus) : [];
}
const zielGegner = (h, id = kampfZiel.value) => kampfGegner(h).find(([k]) => k === id)?.[1] ?? null;
const gegnerMR = (g) => wesenZahl(gegnerWesen(g)?.mr);

function ZielWahl({ held, onWahl }) {
  let l = kampfGegner(held),
    w = kampfZiel.value;
  // ein einziger Gegner ist schon gewählt; ein ausgeschalteter fällt weg
  useEffect(() => {
    let neu = l.some(([id]) => id === w) ? w : l.length === 1 ? l[0][0] : ``;
    neu !== w && (kampfZiel.value = neu);
    neu && onWahl?.(l.find(([id]) => id === neu)[1]);
  }, [l.map(([id]) => id).join()]);
  if (!l.length) return null;
  return jsx(Fragment, { children: [
    jsx(`label`, { class: `fl`, children: `Ziel` }),
    jsx(`div`, { class: `chips`, children: [
      ...l.map(([id, g]) => jsx(`button`, { type: `button`, class: `chip` + (w === id ? ` on` : ``), "aria-pressed": w === id, onClick: () => ((kampfZiel.value = id), onWahl?.(g)), children: g.name }, id)),
      jsx(`button`, { type: `button`, class: `chip` + (w ? `` : ` on`), "aria-pressed": !w, onClick: () => ((kampfZiel.value = ``), onWahl?.(null)), children: `ohne Ziel` }, `-`),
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
const schadenMelden = (id, s) => angriffStand(id) && partyServer.value.setzen(partySitzung.value.code, pfad(id) + `/schaden`, s).catch(fehler);
const angriffLoeschen = (id) => partyServer.value.setzen(partySitzung.value.code, pfad(id), null).catch(() => {});

/** Zeile im Wurffenster: Was macht der Gegner? */
function AngriffStand({ id, name }) {
  let a = angriffStand(id),
    alt = useRef(null);
  a && (alt.current = a);
  let ab = (a ?? alt.current)?.abwehr;
  if (!a && alt.current && !ab) return jsx(`div`, { class: `angriff-stand`, role: `status`, children: `Der Meister hat den Angriff abgeschlossen.` });
  return jsx(`div`, { class: `angriff-stand` + (ab ? (ab.ok ? ` bad` : ` ok`) : ``), role: `status`, children: ab
    ? [jsx(SymbolBild, { art: ab.art === `AW` ? `aw` : `pa`, lbl: ab.art === `keine` ? `keine Abwehr` : ab.ok ? (ab.art === `AW` ? `Ausgewichen` : `Pariert`) : `Nicht abgewehrt` }), jsx(`div`, { class: `grow`, children: ab.ok ? `${name} wehrt deinen Angriff ab.` : `${name} wehrt nicht ab – würfle deinen Schaden.` })]
    : `Warte auf die Abwehr von ${name} …` });
}

export { AngriffStand, ZielWahl, angriffLoeschen, angriffMelden, angriffStand, gegnerMR, kampfGegner, kampfZiel, schadenMelden, zielGegner };
