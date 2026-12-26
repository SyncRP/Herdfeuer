// 1.125: Fallen entdecken, entschärfen und auslösen (Katakomben und Kavernen S. 62–65)
import { Fragment, aktHeld, fallenOffen, heldAendern, heldWerte, jsx, letzterWurf, sheetSchliessen, useState } from '../app.js';
import { FALLEN, FALLEN_LICHT } from '../daten/fallen.js';
import { RechenSchritte, Y, mitVorzeichen } from '../kern/proben.js';
import { regelAn, runden, vnWirkungS } from '../kern/werte.js';
import { J, _i } from '../kern/kampf.js';
import { G, InfoI, Lr, SchalterFeld, Sheet, WurfErgebnis, kraftfokus, talentProbe, va, yi } from './bausteine.js';
import { Q } from './held.js';
import { spezListe } from './talente.js';

var TECHNIK = [`Schlösser Knacken`, `Feinmechanik`, `Mechanik`];
/** Fertigkeitswert einer Gabe: aus den Talenten, sonst aus dem Vorteil. */
function gabeWert(e, n) {
  if (!e.vn?.[n] && !e.talente?.[n]) return null;
  return e.talente?.[n]?.taw ?? e.vn?.[n]?.stufe ?? 0;
}
function mitTalent(e, n, taw) {
  return { ...e, talente: { ...e.talente, [n]: { ...(e.talente[n] ?? {}), taw } } };
}
function fallenSpez(e) {
  return TECHNIK.find((t) => spezListe(e.talente?.[t]).some((s) => /falle/i.test(s.n))) ?? null;
}
/** Zuschlag durch schlechtes Licht (0–16) mit Nachtblind, Nachtsicht und Dämmerungssicht. */
function fallenLicht(e, hell) {
  let rest = Math.max(0, 16 - hell),
    z = [];
  if (!rest) return { mod: 0, zeilen: z };
  z.push([`Dunkelheit 16${hell ? ` − Licht ${hell}` : ``}`, rest]);
  let m = rest;
  if (vnWirkungS(e, `Nachtblind`)) ((m = Math.min(16, 2 * rest)), m !== rest && z.push([`Nachtblind: verdoppelt (höchstens 16)`, m - rest]));
  else if (hell > 0 && vnWirkungS(e, `Nachtsicht`)) ((m = rest >= 5 ? 5 : runden(rest / 4)), m !== rest && z.push([rest >= 5 ? `Nachtsicht: höchstens 5` : `Nachtsicht: geviertelt`, m - rest]));
  else if (hell > 0 && vnWirkungS(e, `Dämmerungssicht`)) ((m = runden(rest / 2)), m !== rest && z.push([`Dämmerungssicht: halbiert`, m - rest]));
  return { mod: m, zeilen: z };
}
function fallenSuchMods(e, w) {
  let z = [[`Tarnung der Falle`, w.tarn]];
  w.meister && z.push([`Meisterlicher Fallenbauer`, w.meister]);
  z.push(...fallenLicht(e, w.hell).zeilen);
  let sp = fallenSpez(e);
  sp && z.push([`Spezialisierung Fallen (${sp})`, -2]);
  w.hoehle && z.push([`Geländekunde Höhle in natürlicher Höhle`, -3]);
  w.plan && z.push([`Kenntnis der Falle`, -w.plan]);
  w.sinn && z.push([`Herausragender Sinn`, -5]);
  w.schwach && z.push([`Eingeschränkter Sinn`, 5]);
  if (w.angst) for (let a of [`Dunkelangst`, `Raumangst`]) e.vn?.[a]?.stufe && z.push([`${a} (halber Wert)`, runden(e.vn[a].stufe / 2)]);
  w.hilfe && z.push([`Hilfsmittel`, -w.hilfe]);
  w.sonst && z.push([`Modifikator (eingegeben)`, w.sonst]);
  return z;
}
var summe = (z) => z.reduce((s, x) => s + x[1], 0);
/** Zauberwurf ohne Kosten- und Wirkungsteil: die Kosten weisen die Fenster selbst aus. */
function nurProbe(r) {
  let i = r.schritte.findIndex((s) => /^(— Wirkung|Kosten)/.test(s.text));
  return { titel: r.titel, ok: r.ok, text: String(r.text).replace(/\s*–\s*Kosten:.*$/, ``), wuerfel: r.wuerfel, schritte: i < 0 ? r.schritte : r.schritte.slice(0, i), punkte: r.punkte, einsen: r.einsen, zwanziger: r.zwanziger, patzer: r.patzer };
}
function fertig(titel, a, r, text) {
  return { ...r, titel, schritte: [...a.schritte, ...r.schritte], text: text ?? r.text };
}

function falleSuchen(e, t, w, n = Math.random) {
  let a = new RechenSchritte(),
    vor = [];
  // Neugier/Goldgier: erst Selbstbeherrschung, sonst stürmt der Held blindlings voran
  for (let s of [`Neugier`, `Goldgier`])
    if (w[s] && e.vn?.[s]?.stufe) {
      let m = runden(e.vn[s].stufe / 2),
        p = talentProbe(e, t, `Selbstbeherrschung`, { mod: m, sf: {} }, n);
      a.z(`${s}: Selbstbeherrschung ${mitVorzeichen(m)}`, p.ok ? `gelungen` : `misslungen`);
      vor.push(...p.wuerfel);
      if (!p.ok) return { titel: `Falle suchen`, ok: !1, text: `${s} siegt: Der Held stürmt voran, ohne nach Fallen zu suchen.`, wuerfel: p.wuerfel, schritte: [...a.schritte, ...p.schritte] };
    }
  let z = fallenSuchMods(e, w),
    gi = gabeWert(e, `Gefahreninstinkt`);
  if (gi !== null && w.instinkt) {
    let p = talentProbe(mitTalent(e, `Gefahreninstinkt`, gi), t, `Gefahreninstinkt`, { mod: 0, sf: {} }, n),
      b = p.ok ? runden(p.punkte / 2) : 0;
    vor.push(...p.wuerfel);
    a.z(`Gefahreninstinkt-Probe`, p.ok ? `${p.punkte} TaP*` : `misslungen`);
    b && z.push([`Gefahreninstinkt (TaP*/2)`, -b]);
  }
  for (let [k, v] of z) a.z(k, mitVorzeichen(v));
  let m = summe(z),
    zn = gabeWert(e, `Zwergennase`),
    h = e,
    tal = `Sinnenschärfe`;
  a.z(`= Gesamtzuschlag`, mitVorzeichen(m));
  if (zn !== null && w.nase === `probe`) ((tal = `Zwergennase`), (h = mitTalent(e, tal, zn)), (m = runden(m / 2)), a.z(`Zwergennase: halber Gesamtzuschlag`, mitVorzeichen(m)));
  else if (zn !== null && w.nase === `plus`) {
    let b = runden(zn / 2);
    h = mitTalent(e, tal, (e.talente[tal]?.taw ?? 0) + b);
    a.z(`halber TaW Zwergennase zur Sinnenschärfe`, `+${b}`);
  } else e.talente[tal] || (h = mitTalent(e, tal, 0));
  let r = talentProbe(h, t, tal, { mod: m, sf: {} }, n),
    f = fertig(`Falle suchen (${tal})`, a, r, r.ok ? `FALLE ENTDECKT – ${r.text}` : `Keine Falle bemerkt – ${r.text}`);
  f.wuerfel = [...vor, ...r.wuerfel];
  return f;
}

/** Falle gilt ab Schwierigkeit 10 als komplex: doppelte Schwierigkeit an TaP* ansammeln, eine Probe je SR. */
function falleZiel(w) {
  let s = w.schwer + w.meister;
  return w.tap ? w.tap : s >= 10 ? 2 * s : 0;
}
/** Mit genug Zeit (Schwierigkeit in SR) ohne Probe, wenn TaW über 10 und über der Schwierigkeit liegt. */
function falleOhneProbe(e, w) {
  let s = w.schwer + w.meister,
    taw = e.talente[w.talent]?.taw ?? 0;
  return !w.tap && s > 0 && taw > 10 && taw > s ? s : 0;
}
function falleEntschaerfen(e, t, w, n = Math.random) {
  let a = new RechenSchritte(),
    z = [],
    // Meisterentscheid: bei schwierigen Fallen zählt die Schwierigkeit auf jede Probe oder nur für die TaP*-Summe
    nurSumme = !w.tap && falleZiel(w) > 0 && !regelAn(e, `FallenZuschlag`);
  w.tap ? a.z(`Feste TaP*-Summe statt Aufschlag`, w.tap) : nurSumme ? a.z(`Schwierigkeit ${w.schwer + w.meister}: nur für die TaP*-Summe (Meisterentscheid)`, `±0`) : z.push([`Schwierigkeit der Falle`, w.schwer]);
  w.meister && !nurSumme && z.push([`Meisterlicher Fallenbauer`, w.meister]);
  z.push(...fallenLicht(e, w.hell).zeilen);
  w.werkzeug && z.push([{ '-7': `Außergewöhnlich gutes Werkzeug`, '-3': `Hochwertiges Werkzeug`, 3: `Unpassendes Werkzeug`, 7: `Fehlendes Werkzeug` }[w.werkzeug], w.werkzeug]);
  w.sonst && z.push([`Modifikator (eingegeben)`, w.sonst]);
  for (let [k, v] of z) a.z(k, mitVorzeichen(v));
  let r = talentProbe(e, t, w.talent, { mod: summe(z), spez: spezListe(e.talente[w.talent]).some((s) => /falle/i.test(s.n)), sf: {} }, n),
    ziel = falleZiel(w),
    sr = (w.stand?.sr ?? 0) + 1,
    tap = (w.stand?.tap ?? 0) + (r.ok ? r.punkte : 0),
    da = r.ok && (!ziel || tap >= ziel);
  ziel && a.z(`TaP* gesammelt (Spielrunde ${sr})`, `${tap} / ${ziel}`);
  let f = fertig(`Falle entschärfen (${w.talent})`, a, r, da ? `FALLE ENTSCHÄRFT – ${r.text}` : r.ok ? `${tap} von ${ziel} TaP* nach ${sr} SR – ${r.text}` : `Nicht entschärft, die Falle kann auslösen – ${r.text}`);
  return { ...f, entschaerft: da, stand: ziel && !da ? { tap, sr } : null };
}
/** FORAMEN hält den Mechanismus fest: Zauberprobe, erschwert um die halbe Schwierigkeit (Katakomben und Kavernen S. 64). */
function falleForamen(e, t, w, n = Math.random) {
  if (!e.zauber?.[`Foramen Foraminor`]) throw Error(`Foramen Foraminor ist nicht gelernt.`);
  let kosten = kraftfokus(e, { asp: Math.max(2, w.fAsp), zeilen: [] }).asp;
  if (t.asp < kosten) throw Error(`Dafür sind ${kosten} AsP nötig, vorhanden: ${t.asp}.`);
  let a = new RechenSchritte(),
    s = w.schwer + w.meister,
    z = [[`halbe Schwierigkeit der Falle (${s})`, runden(s / 2)]];
  w.sonst && z.push([`Modifikator (eingegeben)`, w.sonst]);
  for (let [k, v] of z) a.z(k, mitVorzeichen(v));
  let r = nurProbe(va(e, t, `Foramen Foraminor`, { mod: summe(z) }, n));
  r.ok || (kosten = Math.ceil(kosten / 2));
  a.z(`Kosten${r.ok ? `` : ` (misslungen: halb)`}`, `${kosten} AsP`);
  return { ...fertig(`Falle blockieren (Foramen)`, a, r, `${r.ok ? `FALLE BLOCKIERT` : `Nicht blockiert, die Falle kann auslösen`} – ${r.text} · −${kosten} AsP`), kosten };
}
/** Auslösung: IN-Probe nach den Überraschungsregeln, Sinnenschärfe statt Kriegskunst; danach Rettung um die halbe Schwierigkeit erschwert. */
function falleReaktion(e, t, w, n = Math.random) {
  let a = new RechenSchritte(),
    s = Math.floor((e.talente.Sinnenschärfe?.taw ?? 0) / 2),
    g = Math.floor((gabeWert(e, `Gefahreninstinkt`) ?? 0) / 2),
    ziel = t.eig.IN + s + g,
    c = Y(20, n);
  a.z(`Intuition (IN)`, t.eig.IN);
  s && a.z(`Sinnenschärfe (je 2 TaW 1 Punkt)`, `+${s}`);
  g && a.z(`Gefahreninstinkt (je 2 Punkte 1 Punkt)`, `+${g}`);
  (a.z(`= Zielwert`, ziel), a.z(`Wurf (W20)`, c, `IN`));
  let wu = [{ w: c, eig: `IN` }];
  if (c !== 1 && (c === 20 || c > ziel)) return { titel: `Falle löst aus`, ok: !1, text: `Überrascht (${c} gegen ${ziel}) – keine Reaktion möglich, die Falle trifft voll.`, wuerfel: wu, schritte: a.schritte };
  let m = runden((w.schwer + w.meister) / 2);
  if (w.rettung === `aw`) {
    let z = t.ausweichen - m,
      d = Y(20, n),
      ok = d === 1 || (d !== 20 && d <= z);
    (a.z(`Ausweichen`, t.ausweichen), m && a.z(`halbe Schwierigkeit der Falle`, mitVorzeichen(-m)), a.z(`= Zielwert`, z), a.z(`Wurf (W20)`, d, `AW`));
    return { titel: `Falle löst aus`, ok, text: ok ? `Rechtzeitig ausgewichen (${d} gegen ${z}).` : `Reagiert, aber nicht ausgewichen (${d} gegen ${z}).`, wuerfel: [...wu, { w: d, eig: `AW` }], schritte: a.schritte };
  }
  m && a.z(`halbe Schwierigkeit der Falle`, mitVorzeichen(m));
  let r = talentProbe(e.talente.Körperbeherrschung ? e : mitTalent(e, `Körperbeherrschung`, 0), t, `Körperbeherrschung`, { mod: m, sf: {} }, n),
    f = fertig(`Falle löst aus`, a, r, r.ok ? `In Sicherheit gebracht – ${r.text}` : `Reagiert, aber nicht entkommen – ${r.text}`);
  f.wuerfel = [...wu, ...r.wuerfel];
  return f;
}

function Zeile({ t, s, an, set }) {
  return jsx(`div`, { class: `row`, style: `margin-top:12px`, children: [jsx(`div`, { class: `grow`, children: [jsx(`div`, { children: t }), s && jsx(`div`, { class: `small muted`, children: s })] }), jsx(SchalterFeld, { checked: an, onChange: set, label: t })] });
}
var mitte = (r) => (r ? Math.round((3 * r[0] + r[1]) / 4) : 0);

function FallenFenster() {
  let e = aktHeld.value,
    t = heldWerte.value,
    [teil, setTeil] = useState(fallenOffen.value === `ent` ? `ent` : `such`),
    [name, setName] = useState(e.falle?.name ?? ``),
    [w, setW] = useState(() => ({ tarn: 5, schwer: 5, tap: 0, meister: 0, licht: `fackel`, hell: 10, plan: 0, hilfe: 0, sonst: 0, angst: !0, instinkt: !0, nase: `plus`, hoehle: !1, sinn: !1, schwach: !1, werkzeug: 0, talent: [`Schlösser Knacken`, `Feinmechanik`].sort((x, y) => (e.talente[y]?.taw ?? -9) - (e.talente[x]?.taw ?? -9))[0], rettung: `kb`, tp: `1W6`, rs: !0, tpA: !1, fAsp: 2 })),
    [erg, setErg] = useState(null),
    [folgen, setFolgen] = useState([]),
    [fMsg, setFMsg] = useState(``),
    setze = (k) => (v) => (setW({ ...w, [k]: v }), k !== `rettung` && setErg(null)),
    // der Fortschritt gehört zur gewählten Falle
    stand = e.falle && (e.falle.name ?? ``) === name ? e.falle : null,
    f = FALLEN.find((x) => x.n === name),
    waehle = (n) => {
      let x = FALLEN.find((y) => y.n === n);
      (setName(n), setErg(null));
      x && setW({ ...w, tarn: mitte(x.t), schwer: mitte(x.s), tap: x.tap ?? 0, tp: x.tp ?? ``, rs: !x.sp, tpA: !!x.tpA });
    },
    zeige = (r, art = `Talentprobe`) => (setFolgen([]), setErg(r), (letzterWurf.value = r), heldAendern(() => {}, { art, text: r.text })),
    vn = (n) => !!e.vn?.[n]?.stufe,
    ziel = falleZiel(w),
    ohne = teil === `ent` ? falleOhneProbe(e, w) : 0,
    kann = (e.talente[w.talent]?.taw ?? null) !== null;
  let licht = jsx(Fragment, {
    children: [
      jsx(`label`, { class: `fl`, children: `Licht` }),
      jsx(`div`, { class: `chips`, children: FALLEN_LICHT.map(([k, l, h]) => jsx(`button`, { class: `chip` + (w.licht === k ? ` on` : ``), onClick: () => (setW({ ...w, licht: k, hell: h }), setErg(null)), children: l }, k)) }),
      (() => {
        let [, , , a, b] = FALLEN_LICHT.find((x) => x[0] === w.licht);
        return a !== b && jsx(Q, { l: w.licht === `magie` ? `Helligkeit (ZfP* bzw. RkW)` : `Helligkeit (${a} bis ${b})`, v: w.hell, set: setze(`hell`), min: a, max: b });
      })(),
    ],
  });
  return jsx(Sheet, {
    open: !0,
    onClose: () => (fallenOffen.value = null),
    children: [
      jsx(`h3`, { children: [`Fallen`, jsx(InfoI, { text: `Tarnung und Schwierigkeit nennt der Meister. Die Vorlagen füllen durchschnittliche Werte ein (Katakomben und Kavernen S. 62–74).` })] }),
      jsx(G, { value: teil, options: [[`such`, `Suchen`], [`ent`, `Entschärfen`], [`aus`, `Löst aus`]], onChange: (v) => (setTeil(v), setErg(null)) }),
      jsx(Lr, { label: `Vorlage`, value: name, optionen: FALLEN.map((x) => ({ name: x.n, info: `Tarnung ${x.t.join(`–`)} · Schwierigkeit ${x.s ? (x.tap ? `${x.tap} TaP*` : x.zfp ? `2 × ZfP*` : x.s.join(`–`)) : `–`}` })), onChange: waehle, leerText: `ohne Vorlage` }),
      f && jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: `${f.a} · Schaden: ${f.schaden} · ${f.hilfe} (S. ${f.seite})` }),
      teil === `such` &&
        jsx(Fragment, {
          children: [
            jsx(Q, { l: `Tarnung (1 bis 15)`, v: w.tarn, set: setze(`tarn`), min: 0, max: 15 }),
            jsx(Q, { l: `Meister-Fallenbauer (bis 7)`, v: w.meister, set: setze(`meister`), min: 0, max: 7 }),
            licht,
            jsx(Q, { l: `Kenntnis der Falle (bis 5)`, v: w.plan, set: setze(`plan`), min: 0, max: 5 }),
            jsx(Q, { l: `Hilfsmittel (bis 3)`, v: w.hilfe, set: setze(`hilfe`), min: 0, max: 3 }),
            Object.keys(e.sf).some((k) => /^Geländekunde/.test(k)) && jsx(Zeile, { t: `Geländekunde Höhle`, s: `−3 in einer natürlichen Höhle`, an: w.hoehle, set: setze(`hoehle`) }),
            e.vn?.[`Herausragender Sinn`] && jsx(Zeile, { t: `Herausragender Sinn passt`, s: `−5`, an: w.sinn, set: setze(`sinn`) }),
            e.vn?.[`Eingeschränkter Sinn`] && jsx(Zeile, { t: `Eingeschränkter Sinn stört`, s: `+5`, an: w.schwach, set: setze(`schwach`) }),
            gabeWert(e, `Gefahreninstinkt`) !== null && jsx(Zeile, { t: `Gefahreninstinkt`, s: `eigene Probe vorab, senkt den Zuschlag um TaP*/2`, an: w.instinkt, set: setze(`instinkt`) }),
            (vn(`Dunkelangst`) || vn(`Raumangst`)) && jsx(Zeile, { t: `Dunkelangst / Raumangst wirkt`, s: `halber Wert als Zuschlag`, an: w.angst, set: setze(`angst`) }),
            [`Neugier`, `Goldgier`].map((s) => vn(s) && jsx(Zeile, { t: `${s} angesprochen`, s: `erst Selbstbeherrschung, erschwert um den halben Wert`, an: !!w[s], set: setze(s) }, s)),
            gabeWert(e, `Zwergennase`) !== null &&
              jsx(Fragment, { children: [jsx(`label`, { class: `fl`, children: `Zwergennase` }), jsx(G, { value: w.nase, options: [[`plus`, `½ TaW addieren`], [`probe`, `eigene Probe`], [``, `nicht`]], onChange: setze(`nase`) })] }),
            jsx(Q, { l: `Weiterer Modifikator`, v: w.sonst, set: setze(`sonst`), min: -20, max: 20 }),
            jsx(`div`, { class: `small`, style: `margin-top:12px`, children: [`Gesamtzuschlag `, jsx(`b`, { children: mitVorzeichen(summe(fallenSuchMods(e, w))) })] }),
            jsx(`button`, { class: `btn block`, style: `margin-top:10px`, onClick: () => zeige(falleSuchen(e, t, w)), children: `Nach Fallen suchen` }),
          ],
        }),
      teil === `ent` &&
        jsx(Fragment, {
          children: [
            f && !f.s && jsx(`div`, { class: `hinweis`, children: `Diese Falle lässt sich in der Regel nicht entschärfen. Erlaubt der Meister es trotzdem, trage zuerst eine Schwierigkeit ein.` }),
            jsx(`label`, { class: `fl`, children: `Talent` }),
            jsx(G, { value: w.talent, options: [`Schlösser Knacken`, `Feinmechanik`].map((n) => [n, `${n} ${e.talente[n]?.taw ?? `–`}`]), onChange: setze(`talent`) }),
            !w.tap && jsx(Q, { l: `Schwierigkeit (1 bis 18)`, v: w.schwer, set: setze(`schwer`), min: 0, max: 30 }),
            jsx(Q, { l: `Meister-Fallenbauer (bis 7)`, v: w.meister, set: setze(`meister`), min: 0, max: 7 }),
            licht,
            jsx(`label`, { class: `fl`, children: `Werkzeug` }),
            jsx(`div`, { class: `chips`, children: [[-7, `außergewöhnlich −7`], [-3, `hochwertig −3`], [0, `normal`], [3, `unpassend +3`], [7, `fehlt +7`]].map(([v, l]) => jsx(`button`, { class: `chip` + (w.werkzeug === v ? ` on` : ``), onClick: () => setze(`werkzeug`)(v), children: l }, v)) }),
            jsx(Q, { l: `Weiterer Modifikator`, v: w.sonst, set: setze(`sonst`), min: -20, max: 20 }),
            ziel > 0 &&
              jsx(`div`, {
                class: `hinweis`,
                children: [
                  `Zeitaufwändig: ${ziel} TaP* sammeln, eine Probe je Spielrunde.`,
                  !w.tap && jsx(`div`, { class: `small muted`, children: `Meisterentscheid: ${regelAn(e, `FallenZuschlag`) ? `Jede Probe ist um die Schwierigkeit erschwert.` : `Die Schwierigkeit zählt nur für die Summe.`} (Optionale Regeln)` }),
                  stand && jsx(`div`, { children: [jsx(`b`, { children: `Bisher ${stand.tap} TaP* in ${stand.sr} SR` }), ` `, jsx(`button`, { class: `btn txt`, onClick: () => heldAendern((h) => { delete h.falle; }), children: `Neu beginnen` })] }),
                ],
              }),
            !kann && jsx(`div`, { class: `hinweis`, children: `${w.talent} ist nicht aktiviert.` }),
            jsx(`button`, {
              class: `btn block`,
              style: `margin-top:12px`,
              disabled: !kann || (f && !f.s && !(w.schwer > 0)),
              onClick: () => {
                let r = falleEntschaerfen(e, t, { ...w, stand: ziel ? stand : null });
                zeige(r);
                heldAendern((h) => { r.stand ? (h.falle = { ...r.stand, name }) : delete h.falle; });
              },
              children: ziel ? `Eine Spielrunde arbeiten` : `Entschärfen`,
            }),
            ohne > 0 &&
              jsx(`button`, {
                class: `btn ton block`,
                style: `margin-top:8px`,
                onClick: () => (zeige({ titel: `Falle entschärfen`, ok: !0, text: `FALLE ENTSCHÄRFT ohne Probe: ${ohne} Spielrunden Zeit genommen (TaW ${e.talente[w.talent].taw} über 10 und über der Schwierigkeit ${ohne}).`, wuerfel: [], schritte: [] }), heldAendern((h) => { delete h.falle; })),
                children: `Zeit nehmen: ${ohne} SR, ohne Probe`,
              }),
            e.zauber?.[`Foramen Foraminor`] &&
              jsx(Fragment, {
                children: [
                  jsx(`h2`, { class: `sec`, children: `Mit Foramen blockieren` }),
                  w.tap > 0 && jsx(Q, { l: `Schwierigkeit (Meister)`, v: w.schwer, set: setze(`schwer`), min: 0, max: 30 }),
                  jsx(Q, { l: `Kosten in AsP (2 bis 12)`, v: w.fAsp, set: setze(`fAsp`), min: 2, max: 12 }),
                  fMsg && jsx(`div`, { class: `hinweis`, children: fMsg }),
                  jsx(`button`, {
                    class: `btn ton block`,
                    style: `margin-top:8px`,
                    onClick: () => {
                      setFMsg(``);
                      try {
                        let r = falleForamen(e, t, w);
                        zeige(r, `Zauber`);
                        heldAendern((h) => { J(h, `asp`, -r.kosten, !0); });
                      } catch (x) { setFMsg(x.message); }
                    },
                    children: `Foramen wirken (Probe +${runden((w.schwer + w.meister) / 2)})`,
                  }),
                ],
              }),
          ],
        }),
      teil === `aus` &&
        jsx(Fragment, {
          children: [
            jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: `IN-Probe gegen Überraschung mit Sinnenschärfe, dann Rettung um die halbe Schwierigkeit erschwert.` }),
            jsx(Q, { l: `Schwierigkeit`, v: w.schwer, set: setze(`schwer`), min: 0, max: 30 }),
            jsx(`label`, { class: `fl`, children: `Rettung` }),
            jsx(G, { value: w.rettung, options: [[`kb`, `Körperbeherrschung`], [`aw`, `Ausweichen ${t.ausweichen}`]], onChange: setze(`rettung`) }),
            jsx(`button`, { class: `btn block`, style: `margin-top:12px`, onClick: () => zeige(falleReaktion(e, t, w)), children: `Reagieren` }),
            jsx(`label`, { class: `fl`, children: `Schaden der Falle` }),
            jsx(`input`, { class: `f`, value: w.tp, placeholder: `z. B. 2W6+4`, "aria-label": `Schaden der Falle`, onInput: (x) => setW({ ...w, tp: x.target.value }) }),
            jsx(Zeile, { t: `Rüstungsschutz abziehen`, an: w.rs, set: (v) => setW({ ...w, rs: v }) }),
            jsx(Zeile, { t: `Ausdauerschaden TP(A)`, an: w.tpA, set: (v) => setW({ ...w, tpA: v }) }),
            jsx(`button`, {
              class: `btn ton block`,
              style: `margin-top:12px`,
              disabled: !/\d/.test(w.tp ?? ``),
              onClick: () => {
                let wurf = _i(String(w.tp).replace(/\s/g, ``).replace(/−/g, `-`).replace(/w/g, `W`)),
                  s = Math.max(0, wurf.summe),
                  r = yi(e, { tp: s, tpA: w.tpA, zone: regelAn(e, `Zonen`) ? null : 7, rsAbziehen: w.rs, ignorieren: !1 }),
                  n = [];
                wurf.wuerfel?.length && (r.wuerfel = wurf.wuerfel);
                r.titel = `Schaden durch Falle (${w.tp} = ${s})`;
                heldAendern((h) => { n = r.aenderung(h); }, { art: `Schaden`, text: r.text });
                (setFolgen(n), setErg(r), (letzterWurf.value = r));
              },
              children: `Schaden würfeln und eintragen`,
            }),
          ],
        }),
      erg && jsx(`div`, { style: `margin-top:14px`, children: jsx(WurfErgebnis, { e: erg }) }),
      folgen.length > 0 && jsx(`div`, { class: `hinweis`, children: folgen.map((x) => jsx(`div`, { children: x })) }),
      erg && jsx(`button`, { class: `btn txt block`, onClick: sheetSchliessen, children: `Fertig` }),
    ],
  });
}
function FallenGlobal() {
  return fallenOffen.value ? jsx(FallenFenster, {}) : null;
}
export { Zeile, nurProbe, mitTalent, summe, falleForamen, FallenGlobal, falleEntschaerfen, falleOhneProbe, falleReaktion, falleSuchen, falleZiel, fallenLicht, fallenSuchMods };
