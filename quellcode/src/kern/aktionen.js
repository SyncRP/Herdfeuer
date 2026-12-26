// Herdfeuer – Rechenkern: Aktionen je Kampfrunde (seit 1.149, WdS S. 53f., 71f.)
import { reitet } from './reiter.js';
import { J } from './kampf.js';
import { P, _n, berechneWerte, regelAn } from './werte.js';

const ZWEIHAND = [`Anderthalbhänder`, `Infanteriewaffen`, `Speere`, `Stäbe`, `Zweihandflegel`, `Zweihand-Hiebwaffen`, `Zweihandschwerter/-säbel`],
  NAME = { at: `Angriff`, pa: `Abwehr` };

/** Zusatzaktion durch Sonderfertigkeiten; es gibt höchstens eine (maximal drei Aktionen je Kampfrunde). */
function zusatzAktion(h, talent) {
  let k = h.kampf;
  if (reitet(h)) return null;
  // mit Schild und Parierwaffe nur bis BE 4
  if ([`Schild`, `Parierwaffe`].includes(k.neben) && berechneWerte(h).beEff > 4) return null;
  if (k.neben === `Schild`) return P(h, `Schildkampf II`) && !/turmschild/i.test(k.nebenName ?? ``) ? { k: `plus`, n: `Schildparade`, fuer: [`pa`], sf: `Schildkampf II` } : null;
  if (k.neben === `Parierwaffe`)
    return P(h, `Tod von Links`)
      ? { k: `plus`, n: `Parierwaffe`, fuer: [`at`, `pa`], sf: `Tod von Links` }
      : P(h, `Parierwaffen II`)
        ? { k: `plus`, n: `Parierwaffe`, fuer: [`pa`], sf: `Parierwaffen II` }
        : null;
  return P(h, `Beidhändiger Kampf II`) && talent && _n.get(talent)?.art === `NK` && !ZWEIHAND.includes(talent) && k.nk.filter((w) => !ZWEIHAND.includes(w.talent)).length >= 2
    ? { k: `plus`, n: `Zweitwaffe`, fuer: [`at`, `pa`], sf: `Beidhändiger Kampf II` }
    : null;
}

/** Aktionen, die dem Helden in dieser Kampfrunde zustehen. */
export function aktionenSoll(h, talent = ``) {
  let r = h.kampf.kr;
  if (regelAn(h, `Schmerz`) && r.amBoden > 0) return { plaetze: [], grund: `am Boden: keine Aktion möglich` };
  // mit Doppelangriff, Klingensturm, Klingenwand und Hammerschlag gibt es keine Zusatzaktion
  let plus = r.ohnePlus ? null : zusatzAktion(h, talent),
    ohneAt = (r.ini !== null && r.ini < 0) || !!r.reitFehl;
  return {
    plaetze: [...(ohneAt ? [] : [{ k: `at`, n: NAME.at }]), { k: `pa`, n: NAME.pa }, ...(plus ? [plus] : [])],
    grund: r.reitFehl ? `Reiten-Probe misslungen: in dieser Kampfrunde keine Angriffsaktion (WdS S. 101)` : ohneAt ? `INI unter 0: keine Angriffsaktion (WdS S. 55)` : plus ? `Zusatzaktion durch ${plus.sf}${plus.sf === `Beidhändiger Kampf II` ? ` (nur mit einer Waffe in jeder Hand)` : ``}` : ``,
  };
}

// Welche Plätze eine Aktion nacheinander belegt; die zweite Attacke oder Parade ist umgewandelt
const FOLGE = { at: [`at`, `plus`, `pa`], pa: [`pa`, `plus`, `at`], plus: [`plus`, `pa`, `at`], aw: [`pa`, `at`], opfer: [`pa`], x: [`at`, `pa`], l: [`at`, `pa`], bew: [`at`, `pa`] };

/** Verbrauchte Aktionen auf die zustehenden verteilen: { plaetze: [{ n, weg, i }], soll, offen, zuviel } */
export function aktionenStand(h, talent = ``) {
  let { plaetze, grund } = aktionenSoll(h, talent),
    r = h.kampf.kr,
    // Stände aus älteren Versionen kennen nur die Anzahl
    liste = [...(r.liste ?? [])],
    p = plaetze.map((x) => ({ ...x, weg: !1, i: -1 })),
    zuviel = 0;
  while (liste.length < (r.akt || 0)) liste.push(`x`);
  liste.forEach((a, i) => {
    let ziel = (FOLGE[a] ?? FOLGE.x).map((k) => p.find((q) => q.k === k && !q.weg && (k !== `plus` || a === `plus` || q.fuer.includes(a)))).find(Boolean);
    ziel ? ((ziel.weg = !0), (ziel.i = i)) : zuviel++;
  });
  return { plaetze: p, soll: p.length, offen: p.filter((x) => !x.weg).length, zuviel, grund };
}

/** Verbrauchte Aktionen eintragen (verändert den Helden). */
export function aktionBuchen(h, art, n = 1) {
  let r = h.kampf.kr,
    l = [...(r.liste ?? [])];
  while (l.length < (r.akt || 0)) l.push(`x`);
  for (let i = 0; i < n; i++) l.push(art);
  ((r.liste = l), (r.akt = l.length));
}
/** Einen Platz von Hand abhaken oder wieder freigeben. */
export function aktionUmschalten(h, platz, talent = ``) {
  if (!platz.weg) return aktionBuchen(h, platz.k);
  // die übrigen behalten ihren Platz, auch wenn sie umgewandelt waren
  let r = h.kampf.kr;
  let alt = r.liste ?? [];
  r.liste = aktionenStand(h, talent).plaetze.filter((p) => p.weg && p.k !== platz.k).map((p) => ([`l`, `bew`].includes(alt[p.i]) ? alt[p.i] : p.k));
  alt.includes(`bew`) && !r.liste.includes(`bew`) && ((r.schritt = 0), (r.sprint = !1));
  r.akt = r.liste.length;
}
/** Längere Handlung (Zaubern, Atem holen): belegt höchstens die offenen Grundaktionen, der Rest läuft in der nächsten Kampfrunde weiter. */
export function handlungBuchen(h, n = 2, name = ``) {
  h.kampf.kr.lang && langAbbrechen(h);
  let k = Math.max(1, Math.min(n, freieAktionen(h)));
  aktionBuchen(h, `x`, k);
  name && n > k && (h.kampf.kr.lang = { art: `zauber`, name, rest: n - k });
}
export const freieAktionen = (h) => aktionenStand(h).plaetze.filter((p) => p.k !== `plus` && !p.weg).length;
export const nAktionen = (n) => (n === 1 ? `1 Aktion` : `${n} Aktionen`);
// --- 1.158: Laden und lange Zauber zählen über Kampfrunden mit (WdS S. 54): kr.lang = { art, name, rest, w }
function langFertig(h, l) {
  let w = l.art === `laden` && h.kampf.fk.find((x) => x.id === l.w);
  w && (delete w.leer, delete w.teil);
  h.kampf.kr.lang = null;
  l.art === `orientieren` && h.kampf.kr.ini !== null && (h.kampf.kr.ini = Math.max(h.kampf.kr.ini, l.ini));
  l.art === `atem` && (J(h, `aup`, berechneWerte(h).eig.KO, !0), h.erschoepfung++);
}
export function langBeginnen(h, l, n) {
  h.kampf.kr.lang && langAbbrechen(h);
  let k = Math.min(n, freieAktionen(h));
  k && aktionBuchen(h, `l`, k);
  n > k ? (h.kampf.kr.lang = { ...l, rest: n - k }) : langFertig(h, l);
}
/** Unterbrochen: die Handlung verfällt, für diese Kampfrunde vorgemerkte Aktionen werden wieder frei. */
export function langAbbrechen(h) {
  let r = h.kampf.kr,
    l = r.lang;
  if (!l) return;
  // mit Winden gespannte Armbrüste bleiben teilgeladen (WdS S. 54)
  let w = l.art === `laden` && h.kampf.fk.find((x) => x.id === l.w);
  w && /winden/i.test(w.name ?? ``) && (w.teil = l.rest + (l.vor ? (r.liste ?? []).filter((x) => x === `l`).length : 0));
  l.vor && ((r.liste = (r.liste ?? []).filter((x) => x !== `l`)), (r.akt = r.liste.length));
  r.lang = null;
}
/** Aktion, die eine laufende Handlung unterbricht */
export function aktionNehmen(h, art, n = 1) {
  h.kampf.kr.lang && langAbbrechen(h);
  aktionBuchen(h, art, n);
}
/** Unterbricht diese Kampfprobe die laufende Handlung? Beim Zaubern tut es auch der Passierschlag (WdS S. 54). */
export const langUnterbricht = (h, art, man, name, frei = !1) => !!h.kampf.kr.lang && (probenAktion(art, man, name) ? !frei : h.kampf.kr.lang.art === `zauber`);
/** Zu Beginn der Kampfrunde weiterführen (nach aktionenLeeren). Fertig ist die Handlung erst, wenn keine Unterbrechung mehr möglich ist. */
export function langWeiter(h) {
  let l = h.kampf.kr.lang;
  if (!l) return;
  if (l.rest < 1) return langFertig(h, l);
  let k = Math.min(l.rest, freieAktionen(h));
  if (!k) return langAbbrechen(h);
  aktionBuchen(h, `l`, k);
  l.rest - k > 0 || !freieAktionen(h) ? (h.kampf.kr.lang = { ...l, rest: l.rest - k, vor: !0 }) : langFertig(h, l);
}
/** Kampfaktion als zweite Aktion nach einer längeren Handlung: umgewandelt, +4 (WdS S. 54) */
export const nachHandlung = (h) => imKampf(h) && (h.kampf.kr.liste ?? []).some((x) => x === `x` || x === `l`) && !h.kampf.kr.lang?.vor;
/** Bewegen: eine Aktion je Kampfrunde bis zur GS, darüber hinaus (Sprinten) zwei (WdS S. 53f.); der Knopf zählt keine Schritte */
export const KNOPF_SCHRITT = 0.001;
export function bewegenBuchen(h, schritt, gs) {
  let r = h.kampf.kr,
    alt = r.schritt || 0,
    n = (s) => (s > 0 ? (gs > 0 && s > gs + 0.01 ? 2 : 1) : 0),
    neu = alt + schritt;
  n(neu) > n(alt) && (r.lang && langAbbrechen(h), aktionBuchen(h, `bew`, n(neu) - n(alt)));
  r.schritt = neu;
  r.sprint = n(neu) === 2;
}
export function bewegenZurueck(h) {
  let r = h.kampf.kr;
  r.liste = (r.liste ?? []).filter((x) => x !== `bew`);
  r.akt = r.liste.length;
  r.schritt = 0;
  r.sprint = !1;
}
const OPFER = [`Sturmangriff`, `Todesstoß`, `Befreiungsschlag`, `Festnageln`, `Hammerschlag`];
/** Aktion einer Kampfprobe eintragen; frei = Glückliche Parade, teile = Zahl der Teilwürfe eines Manövers. */
export function probeBuchen(h, art, man, name = ``, { frei = !1, teile = 0 } = {}) {
  let r = h.kampf.kr,
    a = probenAktion(art, man, name);
  if (!a) return void (langUnterbricht(h, art, man, name) && langAbbrechen(h));
  if (teile > 1) {
    if (r.teil?.name === name && r.teil.rest > 0) return void (r.teil = { name, rest: r.teil.rest - 1 });
    ((r.teil = { name, rest: teile - 1 }), (r.ohnePlus = !0));
  } else r.teil = null;
  if (frei) return;
  r.lang && langAbbrechen(h);
  aktionBuchen(h, a);
  OPFER.includes(name) && aktionBuchen(h, `opfer`);
  name === `Hammerschlag` && (r.ohnePlus = !0);
}
/** Neue Kampfrunde: alles wieder offen. */
export function aktionenLeeren(h) {
  Object.assign(h.kampf.kr, { akt: 0, liste: [], teil: null, ohnePlus: !1, schritt: 0, sprint: !1, reitFehl: !1, ruhe: `` });
}

/** Welche Aktion eine Kampfprobe verbraucht; „“ = keine (Passierschlag ist eine Freie Aktion, WdS S. 83). */
export function probenAktion(art, man, name = ``) {
  if (name === `Passierschlag`) return ``;
  if (name === `umgewandelte Abwehraktion`) return `pa`;
  if (name === `umgewandelte Angriffsaktion`) return `at`;
  if ((art === `PA` && man === 13) || (art === `AT` && man === 21)) return `plus`;
  return { AT: `at`, FK: `at`, PA: `pa`, AW: `aw` }[art] ?? `x`;
}

/** Zauberdauer in Aktionen; ohne Angabe in Aktionen eine ganze Kampfrunde. */
export function zauberAktionen(zd, mod = null, anzahl = {}) {
  let m = /\d+/.exec(/Akt/.test(zd ?? ``) ? zd : ``);
  if (!m) return 2;
  let n = +m[0] * (anzahl[2] ? 2 : 1);
  for (let i = 0; i < (anzahl[1] ?? 0); i++) n = Math.ceil(n / 2);
  return Math.max(1, n + (mod?.akt ?? 0));
}
/** Läuft für den Helden gerade eine Kampfrunde? */
export const imKampf = (h) => h.kampf.kr.ini !== null;
