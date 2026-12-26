// Herdfeuer – Meister im Kampf (seit 1.142): Kampf eröffnen, Gegner angreifen lassen, Abwehr, Zauber, Fähigkeiten
import { kachel } from '../zeichen.js';
import { Fragment, aktHeld, jsx, letzterWurf, partyDaten, partyServer, partySitzung, signal, useEffect, useState, zeigeMeldung } from '../app.js';
import { elementFolge, gegnerEig, gegnerProbe, gegnerAbwehr, gegnerAngriffe, gegnerEffekt, gegnerRS, gegnerRunde, trefferAuf, gegnerAttacke, gegnerEigenschaften, gegnerFaehigkeiten, gegnerSchaden, gegnerWesen, gegnerZauber, wundAbzug, zauberFinden } from '../kern/gegner.js';
import { RechenSchritte } from '../kern/proben.js';
import { EIGENSCHAFTEN, ZONEN, zauberDaten } from '../kern/werte.js';
import { G, ModWahl, SchalterFeld, Sheet, SymbolBild, schadenSymbol, WurfErgebnis, probe3W20 } from './bausteine.js';
import { Q } from './held.js';
import { gegnerAendern, istErledigt } from './einmal.js';
import { fensterAngriff } from './heldangriff.js';
import { KampfProbe, KampfRuf, Wl, gefuehrteWaffe } from './kampf.js';
import { begleiterGegner, beglKampfId, beglOffen, beglTeilen } from './begleiterkampf.js';
import { ZugBanner, ProbeAnfordern, SchadenSenden, kampfReihe, kampfSetzen, trefferNehmen, warGilt, warNeu, zugBeenden, zugNaechster } from './party.js';

const neueId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
  meldeFehler = (e) => zeigeMeldung(e.message, !1),
  LAGEN = [[``, `normal`], [`Überraschung`, `überrascht`], [`Hinterhalt`, `im Hinterhalt`], [`nicht`, `nicht dabei`]],
  SICHT = [`klar`, `Mondlicht`, `Sternenlicht`, `Dunkelheit`],
  WASSER = [`trocken`, `knietief`, `hüfttief`, `schultertief`, `unter Wasser`];

/** Kurztext der Bedingungen für die Kampfkarte */
function lageText(l) {
  if (!l) return ``;
  return [l.gegner && `Gegner überrascht`, l.sicht && l.sicht !== `klar` && l.sicht, l.wasser && l.wasser !== `trocken` && `Wasser: ${l.wasser}`, l.ueberzahl > 0 ? `Helden in Überzahl (+${l.ueberzahl})` : l.ueberzahl < 0 ? `Gegner in Überzahl (+${-l.ueberzahl})` : ``].filter(Boolean).join(` · `);
}
/** Welche Helden ihre Initiative für diesen Kampf noch schulden */
function iniFehlt(mit, k) {
  return Object.keys(mit ?? {}).filter((id) => k?.lage?.helden?.[id] !== `nicht` && !(typeof mit[id]?.ini == `number` && (mit[id].kampfT === void 0 || mit[id].kampfT === k?.lage?.t)));
}

/** Begleiter der Helden, die mitkämpfen können: { „held~begleiter“: { held: Name, mr, begl } } */
function beglListe(mit, k) {
  return Object.fromEntries(Object.entries(mit ?? {}).flatMap(([h, m]) => Object.values(m?.begleiter ?? {}).filter((b) => b && !b.nk && b.lep > 0 && k?.lage?.helden?.[h] !== `nicht`).map((b) => [beglKampfId(h, b.id), { held: b.n, mr: b.mr ?? null, begl: !0, von: m.held }])));
}

function KampfStart({ mit, k, fertig }) {
  let alt = k?.aktiv ? (k.lage ?? {}) : {},
    ids = Object.keys(mit ?? {}).sort((a, b) => (mit[a].held || ``).localeCompare(mit[b].held || ``)),
    begl = beglListe(mit),
    [helden, setHelden] = useState(alt.helden ?? {}),
    [gegner, setGegner] = useState(!!alt.gegner),
    [sicht, setSicht] = useState(alt.sicht ?? `klar`),
    [wasser, setWasser] = useState(alt.wasser ?? `trocken`),
    [ueberzahl, setUeberzahl] = useState(alt.ueberzahl ?? 0),
    gleich = ids.every((i) => (helden[i] ?? ``) === (helden[ids[0]] ?? ``)) ? (helden[ids[0]] ?? ``) : null,
    wahl = (wert, l, set, name) => jsx(`select`, { class: `f`, value: wert, "aria-label": name, onChange: (e) => set(e.target.value), children: l.map((x) => (Array.isArray(x) ? jsx(`option`, { value: x[0], children: x[1] }, x[0]) : jsx(`option`, { value: x, children: x }, x))) }),
    sende = () => {
      let t = Date.now(),
        h = Object.fromEntries([...ids, ...Object.keys(begl)].filter((i) => helden[i]).map((i) => [i, helden[i]])),
        lage = { t: k?.aktiv ? (alt.t ?? t) : t, v: t, helden: h, gegner, sicht, wasser, ueberzahl },
        // zuerst würfeln alle ihre Initiative, dann beginnt Kampfrunde 1
        neu = k?.aktiv ? { ...k, lage } : { ...(k ?? {}), war: null, aktiv: !0, kr: 1, dran: ids.some((i) => h[i] !== `nicht`) ? `ini` : (kampfReihe({}, k)[0]?.id ?? `ini`), lage };
      kampfSetzen(`kampf`, neu).then(fertig).catch(meldeFehler);
    };
  return jsx(Fragment, { children: [
    jsx(`h3`, { children: k?.aktiv ? `Kampfbedingungen` : `Kampf starten` }),
    jsx(`div`, { class: `small muted`, children: k?.aktiv ? `Gilt sofort für alle Helden.` : `Danach werden alle Spieler aufgefordert, ihre Initiative zu würfeln.` }),
    ids.length > 0 && jsx(`label`, { class: `fl`, children: `Die Helden sind` }),
    ids.length > 1 && jsx(`div`, { class: `chips`, style: `margin-bottom:6px`, children: LAGEN.slice(0, 3).map(([w, n]) => jsx(`button`, { type: `button`, class: `chip` + (gleich === w ? ` on` : ``), "aria-pressed": gleich === w, onClick: () => setHelden({ ...helden, ...Object.fromEntries(ids.map((i) => [i, w])) }), children: `alle ${n}` }, n)) }),
    ids.map((i) => jsx(Fragment, { children: [
      jsx(`div`, { class: `row lage-zeile`, children: [jsx(`span`, { class: `grow`, children: mit[i].held || `?` }), wahl(helden[i] ?? ``, LAGEN, (v) => setHelden({ ...helden, [i]: v }), `Lage von ${mit[i].held}`)] }),
      helden[i] !== `nicht` && Object.entries(begl).filter(([x]) => beglTeilen(x)[0] === i).map(([x, b]) => jsx(`div`, { class: `row lage-zeile begl`, children: [jsx(`span`, { class: `grow`, children: [b.held, jsx(`span`, { class: `small muted`, children: ` kämpft mit` })] }), jsx(SchalterFeld, { checked: helden[x] !== `nicht`, onChange: (v) => setHelden({ ...helden, [x]: v ? `` : `nicht` }), label: `${b.held} kämpft mit` })] }, x)),
    ] }, i)),
    jsx(Wl, { t: `Gegner sind überrascht`, s: `Attacken der Helden um 5 erleichtert (WdS S. 78)`, children: jsx(SchalterFeld, { checked: gegner, onChange: setGegner, label: `Gegner überrascht` }) }),
    jsx(`div`, { class: `lage-paar`, children: [
      jsx(`div`, { children: [jsx(`label`, { class: `fl`, children: `Sicht` }), wahl(sicht, SICHT, setSicht, `Sicht`)] }),
      jsx(`div`, { children: [jsx(`label`, { class: `fl`, children: `Wasser` }), wahl(wasser, WASSER, setWasser, `Wasser`)] }),
    ] }),
    jsx(Q, { l: `Überzahl (+ Helden, − Gegner)`, v: ueberzahl, set: setUeberzahl, min: -6, max: 6 }),
    jsx(`button`, { class: `btn block`, style: `margin-top:14px`, onClick: sende, children: k?.aktiv ? `Bedingungen übernehmen` : `Kampf starten` }),
  ] });
}

/** Beginnt Kampfrunde 1, sobald alle beteiligten Helden gewürfelt haben (läuft auf jeder Meisterseite mit). */
function KampfStartWache() {
  let s = partySitzung.value,
    d = partyDaten.value,
    k = d?.kampf,
    bereit = s?.rolle === `meister` && k?.aktiv && k.dran === `ini` && k.lage && iniFehlt(d.mitglieder, k).length === 0,
    erster = bereit ? kampfReihe(d.mitglieder, k)[0]?.id : null;
  useEffect(() => {
    erster && partyServer.value.ergaenzen(s.code, `kampf`, { dran: erster }).catch(() => {});
  }, [erster]);
  // 1.143: Zauberwirkungen auf Gegnern laufen mit den Kampfrunden ab
  let kr = s?.rolle === `meister` && k?.aktiv ? k.kr || 1 : 0;
  useEffect(() => {
    if (kr) for (let [id, g] of Object.entries(k.gegner ?? {})) {
      let n = gegnerRunde(g, kr);
      n && partyServer.value.setzen(s.code, `kampf/gegner/${id}/effekte`, n.length ? n : null).catch(() => {});
    }
  }, [kr]);
  // 1.144: Zugende eines Begleiters – die Zugreihe stellt nur der Meister weiter
  let bitte = s?.rolle === `meister` && k?.aktiv ? Object.entries(d.aktionen ?? {}).find(([, x]) => x?.zugEnde) : null;
  useEffect(() => {
    if (!bitte) return;
    let [h, x] = bitte;
    (async () => {
      x.zugEnde.dran === k.dran && beglTeilen(k.dran)[0] === h && (await zugBeenden());
      await partyServer.value.setzen(s.code, `aktionen/${h}/zugEnde`, null);
    })().catch(() => {});
  }, [bitte?.[0], bitte?.[1].zugEnde.t]);
  // 1.151: mitschreiben, wer in dieser Runde schon dran war; ein ausgeschalteter Gegner gibt den Zug weiter
  let dran = kr && ![`ini`, `ende`].includes(k.dran) ? k.dran : ``,
    tot = !!dran && !!k.gegner?.[dran]?.aus;
  useEffect(() => {
    if (!dran) return;
    // die nächste Kampfrunde startet immer der Meister selbst, deshalb höchstens bis „ende“
    if (tot) return void partyServer.value.ergaenzen(s.code, `kampf`, { ...zugNaechster(d.mitglieder, k, !0), war: warNeu(d.mitglieder, k) }).catch(() => {});
    warGilt(k) && k.war.ids?.[dran] || partyServer.value.setzen(s.code, `kampf/war`, warNeu(d.mitglieder, k)).catch(() => {});
  }, [dran, kr, tot]);
  // 1.148.2: abgewehrte Angriffe mit dem nächsten Zug wegräumen, ebenso Reste aus einem früheren Kampf
  useEffect(() => {
    if (kr) for (let [h, x] of Object.entries(d.aktionen ?? {})) for (let [id, a] of Object.entries(x ?? {})) ((a?.art === `angriff` && (a.abwehr?.ok || angriffAlt(a, k))) || (a?.art === `heldAngriff` && a.abwehr?.ok)) && partyServer.value.setzen(s.code, `aktionen/${h}/${id}`, null).catch(() => {});
  }, [kr, k?.dran]);
  return null;
}
/** Kampf beenden: offene Angriffe und Zauberwirkungen verschwinden mit, damit keine Meldung stehen bleibt */
async function kampfBeenden(k) {
  await kampfSetzen(`kampf`, { ...k, aktiv: !1, lage: null, war: null, gegner: Object.fromEntries(Object.entries(k.gegner ?? {}).map(([id, g]) => [id, g && { ...g, effekte: null }])) });
  for (let [h, x] of Object.entries(partyDaten.value?.aktionen ?? {})) for (let [id, a] of Object.entries(x ?? {})) (!a?.art || [`angriff`, `heldAngriff`, `zugEnde`].includes(a.art)) && (await kampfSetzen(`aktionen/${h}/${id}`, null));
}

/** Ein laufender Angriff aus Sicht des Meisters: Abwehr abwarten, dann Schaden würfeln und senden. */
function OffenerAngriff({ h, id, a, mit }) {
  let name = a.beglName ?? mit?.[h]?.held ?? `?`,
    ab = a.abwehr,
    [tp, setTp] = useState(a.tp || ``),
    weg = () => kampfSetzen(`aktionen/${h}/${id}`, null).catch(meldeFehler),
    schaden = () => {
      try {
        let r = gegnerSchaden(tp, { krit: a.krit, plus: a.plus || 0 });
        kampfSetzen(`aktionen/${h}/${id}`, { art: `schaden`, ...(a.begl ? { begl: a.begl, beglName: a.beglName } : {}), tp: r.tp, tpA: !!a.tpA, rs: !a.sp, zone: -1, ...(a.krit ? { trArt: `krit` } : {}), text: [`${a.von}: ${a.n}`, a.zusatz, a.krit && `kritischer Treffer`].filter(Boolean).join(` · `), t: Date.now() })
          .then(() => zeigeMeldung(`${r.tp} ${a.tpA ? `TP(A)` : a.sp ? `SP` : `TP`} an ${name} gesendet – ${String(r.schritte[0].text).replace(`Trefferpunkte `, ``)}${a.krit ? ` ×2` : ``}`, !1))
          .catch(meldeFehler);
      } catch (e) {
        meldeFehler(e);
      }
    };
  return jsx(`div`, { class: `offener-angriff` + (ab ? (ab.ok ? ` ok` : ` bad`) : ``), children: [
    jsx(`b`, { children: `${a.von} → ${name}: ${a.n}` }),
    jsx(`div`, { class: `small`, role: `status`, children: ab ? (ab.ok ? `Abgewehrt – ${ab.text}` : `Nicht abgewehrt – ${ab.text}`) : `Attacke gelungen${a.krit ? ` (kritisch)` : ``} – warte auf die Abwehr von ${name}.` }),
    a.zusatz && jsx(`div`, { class: `small muted`, children: `Zusatz: ${a.zusatz}` }),
    !ab?.ok && jsx(`div`, { class: `row`, style: `gap:8px;margin-top:8px`, children: [
      jsx(`input`, { class: `f`, style: `width:110px;flex:none`, value: tp, placeholder: `1W6+4`, "aria-label": `Schaden des Angriffs`, onInput: (e) => setTp(e.target.value) }),
      jsx(`button`, { class: `btn grow`, disabled: !String(tp).trim(), onClick: schaden, children: `Schaden würfeln` }),
    ] }),
    jsx(`button`, { class: `btn txt`, onClick: weg, children: ab?.ok ? `Fertig` : `Ohne Schaden beenden` }),
  ] });
}
const vz = (n) => (n > 0 ? `+${n}` : `−${-n}`),
  EFF = [[`at`, `AT`], [`pa`, `PA`], [`fk`, `FK`], [`ini`, `INI`], [`rs`, `RS`]],
  effektKurz = (x) => [...EFF.filter(([k]) => x[k]).map(([k, l]) => `${l} ${vz(x[k])}`), x.ersch && `Erschöpfung +${x.ersch}`, x.eig?.w && `${x.eig.n} ${vz(x.eig.w)}`].filter(Boolean).join(`, `),
  restText = (n) => (n >= 900 ? `bis Kampfende` : `noch ${n} KR`);

/** 1.143: Ein Held greift einen Gegner an oder verzaubert ihn: Abwehr des Gegners, dann Treffer und Wirkung eintragen. */
function HeldAngriff({ h, id, a, k }) {
  let g = k?.gegner?.[a.ziel],
    ab = a.abwehr,
    [wert, setWert] = useState(null),
    [mod, setMod] = useState(a.finte || 0),
    [tpHand, setTpHand] = useState(null),
    [erg, setErg] = useState(null),
    [eff, setEff] = useState(a.eff ?? null),
    [effAn, setEffAn] = useState(!!a.eff && !!effektKurz(a.eff)),
    // 1.144: Proben gegen elementare Nebenwirkungen
    [eigen, setEigen] = useState({}),
    [proben, setProben] = useState({}),
    [alleW, setAlleW] = useState(!effAn),
    pfad = `aktionen/${h}/${id}`,
    weg = () => kampfSetzen(pfad, null).catch(meldeFehler),
    kopf = jsx(`b`, { children: `${a.von} → ${a.zielName}: ${a.n}` });
  if (!g) return jsx(`div`, { class: `offener-angriff`, children: [kopf, jsx(`div`, { class: `small`, children: `Der Gegner ist nicht mehr da.` }), jsx(`button`, { class: `btn txt`, onClick: weg, children: `Entfernen` })] });
  let pa = wert ?? Number(g.pa) ?? 0,
    abwehren = (art) => {
      let r = art === `keine` ? null : gegnerAbwehr({ ...g, pa }, { mod, halb: !!a.halb, art });
      setErg(r);
      kampfSetzen(`${pfad}/abwehr`, { art, ok: !!r?.ok, text: r ? r.text : `keine Abwehr`, t: Date.now() }).catch(meldeFehler);
    },
    tp = tpHand ?? a.schaden?.tp ?? 0,
    v = tp > 0 ? trefferAuf(g, { tp, sp: !!a.schaden?.sp, tpA: !!a.schaden?.tpA, krit: !!a.krit, fern: !!a.fern, erz: a.element === `Erz` }) : null,
    folge = a.element && tp > 0 ? elementFolge(a.element, tp, a.p || 0) : { proben: [] },
    zusatz = folge.proben.filter((q, i) => proben[i] && !proben[i].ok).map((q) => q.folge),
    [laeuft, setLaeuft] = useState(!1),
    schaden = { tp, sp: !!a.schaden?.sp, tpA: !!a.schaden?.tpA, krit: !!a.krit, fern: !!a.fern, erz: a.element === `Erz` },
    eintragen = () => {
      setLaeuft(!0);
      let erg = v;
      let neu = [...(effAn && eff ? [{ ...eff, name: a.n }] : []), ...zusatz].map((x) => ({ ...x, ab: k.kr || 1 }));
      // 1.154: auf dem neuesten Stand rechnen, auch wenn zwei Helden denselben Gegner treffen
      gegnerAendern(a.ziel, (jetzt) => {
        erg = tp > 0 ? trefferAuf(jetzt, schaden) : null;
        let n = erg ? erg.g : jetzt;
        neu.length && (n.effekte = [...Object.values(jetzt.effekte ?? {}).filter((x) => x && !neu.some((y) => y.name === x.name)), ...neu]);
        return n;
      })
        .then(() => kampfSetzen(pfad, null))
        .then(() => zeigeMeldung([erg && `${g.name}: ${erg.sp} SP, LeP ${erg.lep}`, erg?.wunden && `${erg.wunden === 1 ? `1 Wunde` : `${erg.wunden} Wunden`}`, effAn && `${a.n} wirkt`, ...zusatz.map((x) => x.name)].filter(Boolean).join(`, `), !1))
        .catch((e) => (setLaeuft(!1), meldeFehler(e)));
    };
  return jsx(`div`, { class: `offener-angriff held` + (ab ? (ab.ok ? ` ok` : ` bad`) : ``), children: [
    kopf,
    a.zauber
      ? jsx(`div`, { class: `small`, role: `status`, children: a.text || `Gelungen.` })
      : jsx(`div`, { class: `small`, role: `status`, children: ab ? (ab.ok ? `${g.name} hat abgewehrt – ${ab.text}` : a.schaden ? `Nicht abgewehrt – Schaden ist gewürfelt.` : `Nicht abgewehrt – ${a.von} würfelt den Schaden.`) : [a.krit ? `Kritischer Treffer.` : `Attacke gelungen.`, a.halb && `Abwehr nur mit halbem Wert.`, a.text].filter(Boolean).join(` `) }),
    !a.zauber && !ab && !a.schaden && jsx(Fragment, { children: [
      a.fern && jsx(`div`, { class: `small muted`, children: `Geschosse lassen sich nur mit einem Schild parieren (WdS S. 98).` }),
      jsx(Q, { l: `Abwehrwert (PA ${g.pa ?? `–`})`, v: pa, set: setWert, min: 0, max: 40 }),
      jsx(Q, { l: `Erschwernis`, v: mod, set: setMod, min: -20, max: 40 }),
      jsx(`div`, { class: `row angriff-knoepfe`, children: [
        jsx(`button`, { class: `btn`, onClick: () => abwehren(`PA`), children: a.fern ? `Schildparade` : `Parade` }),
        jsx(`button`, { class: `btn`, onClick: () => abwehren(`AW`), children: `Ausweichen` }),
        jsx(`button`, { class: `btn ton`, onClick: () => abwehren(`keine`), children: `Keine Abwehr` }),
      ] }),
    ] }),
    erg && ab && jsx(WurfErgebnis, { e: erg, kompakt: !0 }),
    (a.zauber || a.schaden || (ab && !ab.ok)) && jsx(Fragment, { children: [
      v && jsx(`div`, { class: `wuerfel`, children: [
        jsx(SymbolBild, schadenSymbol(v.sp, a.schaden?.tpA ? `SP(A)` : `SP`)),
        v.wunden > 0 && jsx(SymbolBild, { art: `wunde`, wert: v.wunden, lbl: v.wunden === 1 ? `Wunde` : `Wunden` }),
        jsx(SymbolBild, { art: `lep`, wert: v.lep, lbl: `LeP übrig` }),
      ] }),
      (!a.zauber || a.schaden) && jsx(Q, { l: a.schaden?.sp ? `Schaden (SP, ohne RS)` : a.schaden?.tpA ? `TP(A), RS ${gegnerRS(g)} wird abgezogen` : `TP, RS ${gegnerRS(g)} wird abgezogen`, v: tp, set: setTpHand, min: 0, max: 200 }),
      folge.proben.map((q, i) => {
        let w = eigen[q.eig] ?? gegnerEig(g, q.eig),
          e = proben[i];
        return jsx(`div`, { class: `element-probe`, children: [
          jsx(Q, { l: gegnerEig(g, q.eig) ? q.eig : `${q.eig} (nicht im Bestiarium, bitte festlegen)`, v: w, set: (n) => setEigen({ ...eigen, [q.eig]: n }), min: 0, max: 60 }),
          jsx(`button`, { class: `btn ton block`, disabled: !(w > 0), onClick: () => setProben({ ...proben, [i]: gegnerProbe(w, q.mod) }), children: `${q.eig}-Probe ${q.mod ? `+${q.mod} ` : ``}gegen „${q.folge.name}“` }),
          e && jsx(`div`, { class: `small`, role: `status`, children: e.ok ? `Wurf ${e.w}: gelungen, keine Folge.` : `Wurf ${e.w}: misslungen – ${q.folge.name}, ${[effektKurz(q.folge), restText(q.folge.rest)].filter(Boolean).join(`, `)}.` }),
        ] }, i);
      }),
      a.zauber && jsx(Wl, { t: `Wirkung auf ${g.name}`, s: effAn && eff ? [eff.ersch && `Erschöpfung +${eff.ersch}`, restText(eff.rest)].filter(Boolean).join(`, `) : `Abzüge für eine Dauer eintragen`, children: jsx(SchalterFeld, { checked: effAn, onChange: (x) => (setEffAn(x), eff || setEff({ at: 0, pa: 0, fk: 0, ini: 0, rs: 0, rest: 1 })), label: `Wirkung eintragen` }) }),
      a.zauber && effAn && eff && jsx(Fragment, { children: [
        eff.eig && jsx(Fragment, { children: [jsx(`label`, { class: `fl`, children: `Eigenschaft ${vz(eff.eig.w)} (deine Wahl)` }), jsx(`div`, { class: `chips`, children: EIGENSCHAFTEN.map((x) => jsx(`button`, { type: `button`, class: `chip` + (eff.eig.n === x ? ` on` : ``), "aria-pressed": eff.eig.n === x, onClick: () => setEff({ ...eff, eig: { ...eff.eig, n: x } }), children: x }, x)) })] }),
        ...EFF.filter(([x]) => alleW || eff[x] || a.eff?.[x]).map(([x, l]) => jsx(Q, { l, v: eff[x] ?? 0, set: (n) => setEff({ ...eff, [x]: n }), min: -40, max: 40 }, x)),
        !alleW && jsx(`button`, { class: `btn txt`, onClick: () => setAlleW(!0), children: `Weitere Werte ändern` }),
        jsx(Q, { l: `Dauer in Kampfrunden (999 = bis Kampfende)`, v: eff.rest, set: (n) => setEff({ ...eff, rest: n }), min: 1, max: 999 }),
      ] }),
      jsx(`button`, { class: `btn block`, style: `margin-top:10px`, disabled: laeuft || (!v && !effAn && !zusatz.length), onClick: eintragen, children: `Bei ${g.name} eintragen` }),
    ] }),
    jsx(`button`, { class: `btn txt`, onClick: weg, children: ab?.ok ? `Fertig` : a.zauber ? `Ohne Eintrag beenden` : `Ohne Schaden beenden` }),
  ] });
}
const offeneHeldAngriffe = () => Object.entries(partyDaten.value?.aktionen ?? {}).flatMap(([h, x]) => Object.entries(x ?? {}).filter(([, a]) => a?.art === `heldAngriff`).map(([id, a]) => ({ h, id, a }))).sort((x, y) => x.a.t - y.a.t),
  kampfKarteDa = signal(0);
/** Steht der Meister gerade nicht auf dem Kampf, ruft ihn ein Hinweis zum Angriff eines Helden. */
function HeldAngriffRuf() {
  let [auf, setAuf] = useState(!1),
    s = partySitzung.value,
    k = partyDaten.value?.kampf,
    l = s?.rolle === `meister` && k?.aktiv ? offeneHeldAngriffe() : [];
  useEffect(() => {
    l.length || setAuf(!1);
  }, [l.length]);
  if (!l.length || (kampfKarteDa.value && !auf)) return null;
  let a = l[0].a;
  return jsx(Fragment, { children: [
    jsx(`div`, { class: `angriff-post`, role: `alert`, children: jsx(`div`, { class: `row`, children: [
      jsx(`div`, { class: `grow`, children: [jsx(`b`, { children: a.zauber ? `${a.von} zaubert auf ${a.zielName}` : `${a.von} greift ${a.zielName} an` }), jsx(`div`, { class: `small`, children: l.length > 1 ? `${a.n} und ${l.length - 1} weitere` : a.n })] }),
      jsx(`button`, { class: `btn`, onClick: () => setAuf(!0), children: a.zauber ? `Ansehen` : `Abwehren` }),
    ] }) }),
    jsx(Sheet, { open: auf, onClose: () => setAuf(!1), children: auf && [jsx(`h3`, { children: `Angriffe der Helden` }), l.map((x) => jsx(HeldAngriff, { ...x, k }, x.id))] }),
  ] });
}

/** Alle offenen Angriffe der Runde */
function OffeneAngriffe({ mit, helden }) {
  useEffect(() => {
    if (!helden) return;
    kampfKarteDa.value++;
    return () => { kampfKarteDa.value--; };
  }, []);
  let k = partyDaten.value?.kampf,
    hl = helden && k?.aktiv ? offeneHeldAngriffe() : [];
  return jsx(Fragment, { children: [hl.map((x) => jsx(HeldAngriff, { ...x, k }, x.id)), jsx(GegnerAngriffe, { mit })] });
}
function GegnerAngriffe({ mit }) {
  let l = Object.entries(partyDaten.value?.aktionen ?? {}).flatMap(([h, x]) => Object.entries(x ?? {}).filter(([, a]) => a?.art === `angriff`).map(([id, a]) => ({ h, id, a })));
  return l.length ? jsx(Fragment, { children: l.sort((x, y) => x.a.t - y.a.t).map((x) => jsx(OffenerAngriff, { ...x, mit }, x.id)) }) : null;
}

function GegnerAktion({ id, g, mit: helden, k, onTreffer }) {
  // 1.144: auch Begleiter sind Ziele
  let begl = Object.fromEntries(Object.entries(beglListe(helden, k)).filter(([x]) => k?.lage?.helden?.[x] !== `nicht`)),
    mit = { ...helden, ...begl },
    ids = Object.keys(mit).filter((i) => k?.lage?.helden?.[i] !== `nicht`).sort((a, b) => (mit[a].held || ``).localeCompare(mit[b].held || ``)),
    [reiter, setReiter] = useState(`at`),
    [ziel, setZiel] = useState(ids.length === 1 ? ids[0] : ``),
    [erg, setErg] = useState(null),
    angriffe = gegnerAngriffe(g),
    [nr, setNr] = useState(0),
    a0 = angriffe[Math.min(nr, angriffe.length - 1)],
    [atWert, setAtWert] = useState(null),
    a = atWert != null && !(a0.at > 0) ? { ...a0, at: atWert } : a0,
    [ansage, setAnsage] = useState(``),
    [x, setX] = useState(2),
    [ueberr, setUeberr] = useState(!1),
    [mod, setMod] = useState(0),
    [halb, setHalb] = useState(!1),
    [senden, setSenden] = useState(null),
    f = gegnerFaehigkeiten(g),
    name = mit?.[ziel]?.held,
    wechsel = (r) => (setReiter(r), setErg(null), setMod(0), setSenden(null)),
    zielwahl = jsx(Fragment, { children: [
      jsx(`label`, { class: `fl`, children: `Ziel` }),
      ids.length ? jsx(`div`, { class: `chips`, children: ids.map((i) => jsx(`button`, { type: `button`, class: `chip` + (ziel === i ? ` on` : ``), "aria-pressed": ziel === i, onClick: () => setZiel(i), children: mit[i].held || `?` }, i)) }) : jsx(`div`, { class: `small muted`, children: `Noch keine Helden in der Party.` }),
    ] }),
    angreifen = () => {
      let r = gegnerAttacke(g, a, { mod, ansage, x, ueberrascht: ueberr });
      setErg(r);
      r.ok &&
        kampfSetzen(`aktionen/${beglTeilen(ziel)[0]}/${neueId()}`, { art: `angriff`, ...(mit[ziel].begl ? { begl: beglTeilen(ziel)[1], beglName: name } : {}), von: g.name, n: a.n, tp: a.tp || ``, tpA: a.tpA, sp: a.sp, zusatz: a.zusatz || ``, krit: r.krit, halb: r.gluck, finte: ansage === `Finte` ? x : 0, plus: ansage === `Wuchtschlag` ? x : 0, fern: !!a.fern, t: Date.now() }).catch(meldeFehler);
    };
  if (senden)
    return jsx(Fragment, { children: [
      jsx(`button`, { class: `btn txt`, style: `padding-left:0`, onClick: () => setSenden(null), children: `‹ ${g.name}` }),
      senden.art === `probe`
        ? jsx(ProbeAnfordern, { an: ziel ? [beglTeilen(ziel)[0]] : Object.keys(helden ?? {}), alle: !ziel, mit, fertig: () => (setSenden(null), zeigeMeldung(`Probe angefordert`, !1)) })
        : jsx(SchadenSenden, { an: ziel ? [ziel] : ids.filter((i) => !mit[i].begl), mit, vor: senden, fertig: () => setSenden(null) }),
    ] });
  let sendeKnoepfe = (vor = {}) => jsx(`div`, { class: `aktionen`, style: `margin-top:12px`, children: [
    jsx(`button`, { class: `btn ton kachel`, onClick: () => setSenden({ art: `schaden`, ...vor }), children: kachel(`herzbruch`, `Schaden / Zustand`) }),
    jsx(`button`, { class: `btn ton kachel`, onClick: () => setSenden({ art: `probe` }), children: kachel(`🎲`, `Probe anfordern`) }),
  ] });
  return jsx(Fragment, { children: [
    jsx(`h3`, { children: g.name }),
    jsx(`div`, { class: `small muted`, children: [`LeP ${g.lep ?? g.lepMax}/${g.lepMax}`, `RS ${gegnerRS(g)}`, gegnerWesen(g)?.mr != null && `MR ${gegnerWesen(g).mr}`, g.wunden && `${g.wunden === 1 ? `1 Wunde` : `${g.wunden} Wunden`}: AT/PA −${wundAbzug(g)}`].filter(Boolean).join(` · `) }),
    jsx(`div`, { class: `seiten-reiter`, children: jsx(G, { value: reiter, options: [[`at`, `Angriff`], [`pa`, `Abwehr`], [`zau`, `Zauber`], [`eig`, `Fähigkeiten`]], onChange: wechsel }) }),
    reiter === `at` && jsx(Fragment, { children: [
      !erg && jsx(Fragment, { children: [
        jsx(`div`, { class: `chips angriff-wahl`, children: angriffe.map((q, i) => jsx(`button`, { type: `button`, class: `chip` + (i === nr ? ` on` : ``), "aria-pressed": i === nr, onClick: () => (setNr(i), setAtWert(null)), children: [jsx(`b`, { children: q.n }), jsx(`span`, { class: `small`, children: [q.auto ? `trifft automatisch` : `${q.fern ? `FK` : `AT`} ${q.at || `–`}`, q.tp && `TP ${q.tp}${q.tpA ? ` (A)` : ``}`, q.zusatz].filter(Boolean).join(` · `) })] }, i)) }),
        !(a0.at > 0) && !a0.auto && jsx(Q, { l: `AT-Wert (nicht im Bestiarium, bitte festlegen)`, v: atWert ?? 0, set: setAtWert, min: 0, max: 30 }),
        zielwahl,
        !a.fern && !a.auto && jsx(Fragment, { children: [
          jsx(`label`, { class: `fl`, children: `Ansage` }),
          jsx(G, { value: ansage, options: [[``, `keine`], [`Finte`, `Finte`], [`Wuchtschlag`, `Wuchtschlag`]], onChange: setAnsage }),
          ansage && jsx(Q, { l: ansage === `Finte` ? `Attacke und Abwehr erschwert um` : `Attacke erschwert, TP erhöht um`, v: x, set: setX, min: 1, max: 20 }),
        ] }),
        jsx(Wl, { t: `Ziel ist überrumpelt`, s: `Attacke um 5 erleichtert`, children: jsx(SchalterFeld, { checked: ueberr, onChange: setUeberr, label: `Ziel überrumpelt` }) }),
        jsx(ModWahl, { value: mod, onChange: setMod }),
        ((k?.lage?.sicht && k.lage.sicht !== `klar`) || (k?.lage?.wasser && k.lage.wasser !== `trocken`)) && jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: `${lageText({ sicht: k.lage.sicht, wasser: k.lage.wasser })}: Einen Abzug für den Gegner trägst du hier selbst ein, viele Wesen sehen im Dunkeln.` }),
        f.kampf.length > 0 && jsx(`div`, { class: `small muted`, style: `margin-top:10px`, children: `Kampfregeln: ${f.kampf.join(`, `)}` }),
        jsx(`button`, { class: `btn block`, style: `margin-top:14px`, disabled: !ziel || !(a.at > 0 || a.auto), onClick: angreifen, children: ziel ? `${a.n} gegen ${name} würfeln` : `Zuerst das Ziel wählen` }),
      ] }),
      erg && jsx(Fragment, { children: [
        jsx(WurfErgebnis, { e: erg }),
        jsx(OffeneAngriffe, { mit }),
        jsx(`button`, { class: `btn ton block`, style: `margin-top:12px`, onClick: () => setErg(null), children: `Weiterer Angriff` }),
      ] }),
    ] }),
    reiter === `pa` && jsx(Fragment, { children: [
      jsx(Wl, { t: `Glückliche Attacke des Helden`, s: `Abwehr nur mit halbem Wert`, children: jsx(SchalterFeld, { checked: halb, onChange: setHalb, label: `halber Wert` }) }),
      jsx(ModWahl, { value: mod, onChange: setMod }),
      jsx(`button`, { class: `btn block`, style: `margin-top:14px`, onClick: () => setErg(gegnerAbwehr(g, { mod, halb })), children: erg ? `Noch einmal (PA ${g.pa ?? 0})` : `Parade würfeln (PA ${g.pa ?? 0})` }),
      erg && jsx(WurfErgebnis, { e: erg }),
      erg && !erg.ok && jsx(`button`, { class: `btn block`, style: `margin-top:12px`, onClick: onTreffer, children: `Treffer eintragen` }),
    ] }),
    reiter === `zau` && jsx(GegnerZauberTeil, { id, g, mit, ziel, zielwahl, sendeKnoepfe }),
    reiter === `eig` && jsx(Fragment, { children: [
      !f.kampf.length && !f.eig.length && !f.hinweis && jsx(`div`, { class: `small muted`, style: `margin-top:10px`, children: g.notiz || `Zu diesem Gegner sind keine Fähigkeiten hinterlegt.` }),
      [[`Kampfregeln`, f.kampf], [`Besondere Eigenschaften`, f.eig]].map(([t, l]) => l.length > 0 && jsx(Fragment, { children: [jsx(`label`, { class: `fl`, children: t }), jsx(`ul`, { class: `faehigkeiten`, children: l.map((y) => jsx(`li`, { children: [jsx(`span`, { class: `grow`, children: y }), jsx(`button`, { class: `btn txt`, "aria-label": `${y} als Zustand an einen Helden senden`, onClick: () => setSenden({ art: `zustand`, name: y, text: g.name }), children: `Senden` })] }, y)) })] }, t)),
      f.hinweis && jsx(`div`, { class: `small`, style: `margin-top:10px`, children: f.hinweis }),
      f.quelle && jsx(`div`, { class: `small muted`, style: `margin-top:4px`, children: f.quelle }),
      zielwahl,
      sendeKnoepfe({ text: g.name }),
    ] }),
  ] });
}

function GegnerZauberTeil({ id, g, mit, ziel, zielwahl, sendeKnoepfe }) {
  let liste = gegnerZauber(g),
    [name, setName] = useState(liste[0]?.kat ?? ``),
    [zfw, setZfw] = useState(liste[0]?.zfw ?? 7),
    bekannt = gegnerEigenschaften(g),
    [eig, setEig] = useState(bekannt),
    [mod, setMod] = useState(0),
    [mr, setMr] = useState(!0),
    [kosten, setKosten] = useState(0),
    [erg, setErg] = useState(null),
    z = zauberDaten.get(name),
    probe = z?.probe ?? [],
    fehlt = probe.filter((p) => !(eig[p] > 0)),
    zielMr = mit?.[ziel]?.mr ?? null,
    asp = g.asp ?? (Number.parseInt(gegnerWesen(g)?.asp) || 0),
    waehle = (n, w) => (setName(n), w != null && setZfw(w), setErg(null), setKosten(Number.parseInt(String(zauberDaten.get(n)?.kosten ?? ``).match(/\d+/)?.[0]) || 0)),
    wuerfeln = () => {
      let s = new RechenSchritte(),
        m = mod + (mr && zielMr ? Math.max(0, zielMr) : 0);
      s.z(`Zauberfertigkeitswert (ZfW)`, zfw);
      mr && zielMr > 0 && s.z(`Magieresistenz ${mit[ziel].held}`, `+${zielMr}`);
      mod && s.z(mod > 0 ? `Erschwernis` : `Erleichterung`, mod > 0 ? `+${mod}` : mod);
      let r = probe3W20(probe, probe.map((p) => eig[p]), zfw, m, s, Math.random);
      setErg({ titel: `${g.name}: ${name}`, ok: r.ok, text: r.text, wuerfel: r.wu.map((w, i) => ({ w, eig: probe[i] })), schritte: s.schritte, punkte: r.tap });
      kosten > 0 && kampfSetzen(`kampf/gegner/${id}/asp`, Math.max(0, asp - (r.ok ? kosten : Math.round(kosten / 2)))).catch(meldeFehler);
    };
  return jsx(Fragment, { children: [
    liste.length > 0 && jsx(`div`, { class: `chips`, style: `margin-top:10px`, children: liste.map((q) => jsx(`button`, { type: `button`, class: `chip` + (q.kat && q.kat === name ? ` on` : ``), disabled: !q.kat, onClick: () => waehle(q.kat, q.zfw), children: `${q.n} ${q.zfw}` }, q.n)) }),
    jsx(`label`, { class: `fl`, children: liste.length ? `Anderer Zauber` : `Zauber` }),
    jsx(`input`, { class: `f`, list: `gegner-zauber`, value: name, placeholder: `z. B. Ignifaxius`, onInput: (e) => setName(e.target.value), onChange: (e) => { let q = zauberFinden(e.target.value); q && waehle(q.name); } }),
    jsx(`datalist`, { id: `gegner-zauber`, children: [...zauberDaten.keys()].map((n) => jsx(`option`, { value: n }, n)) }),
    !liste.length && jsx(`div`, { class: `small muted`, style: `margin-top:4px`, children: `Zu diesem Wesen nennt das Bestiarium keine einzelnen Zauber mit Wert.` }),
    z && !erg && jsx(Fragment, { children: [
      jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: [`Probe ${probe.join(`/`)}`, `Kosten ${z.kosten} AsP`, z.wirkung].filter(Boolean).join(` · `) }),
      jsx(Q, { l: `ZfW`, v: zfw, set: setZfw, min: 0, max: 30 }),
      [...new Set(probe)].filter((p) => EIGENSCHAFTEN.includes(p)).map((p) => jsx(Q, { l: bekannt[p] ? p : `${p} (nicht im Bestiarium, bitte festlegen)`, v: eig[p] ?? 0, set: (v) => setEig({ ...eig, [p]: v }), min: 0, max: 40 }, p)),
      zielwahl,
      ziel && zielMr != null && jsx(Wl, { t: `Magieresistenz abziehen`, s: `MR ${zielMr} von ${mit[ziel].held}`, children: jsx(SchalterFeld, { checked: mr, onChange: setMr, label: `MR abziehen` }) }),
      asp > 0 && jsx(Q, { l: `AsP-Kosten (vorhanden ${asp})`, v: kosten, set: setKosten, min: 0, max: 200 }),
      jsx(ModWahl, { value: mod, onChange: setMod }),
      jsx(`button`, { class: `btn block`, style: `margin-top:14px`, disabled: fehlt.length > 0, onClick: wuerfeln, children: fehlt.length ? `Erst ${[...new Set(fehlt)].join(`, `)} festlegen` : `Zauberprobe würfeln` }),
    ] }),
    erg && jsx(Fragment, { children: [
      jsx(WurfErgebnis, { e: erg }),
      erg.ok && z?.wirkung && jsx(`div`, { class: `small`, style: `margin-top:8px`, children: z.wirkung }),
      erg.ok && jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: `Wirkung an ${mit?.[ziel]?.held ?? `alle Helden`} senden:` }),
      erg.ok && sendeKnoepfe({ name, text: `${g.name}: ${name}` }),
      jsx(`button`, { class: `btn ton block`, style: `margin-top:12px`, onClick: () => setErg(null), children: `Weiterer Zauber` }),
    ] }),
  ] });
}

/** Stammt der Angriff aus einem früheren Kampf? */
const angriffAlt = (a, k) => !!k?.lage?.t && a.t < k.lage.t,
  ABGEWEHRT_MS = 4000,
  // Beim Spieler ausgeblendete, schon beantwortete Angriffe (überlebt den Seitenwechsel)
  ausgeblendet = signal({}),
  ausblenden = (id) => (ausgeblendet.value = { ...ausgeblendet.value, [id]: !0 });

/** Eine Abfrage im Kampf: Frage, kurze Erklärung, Antworten. Oben auf jeder Seite steht immer nur die nächste. */
function Abfrage({ art = ``, titel, text, children }) {
  return jsx(`div`, { class: `angriff-post` + (art ? ` ${art}` : ``), role: art === `warte` || art === `ok` ? `status` : `alert`, children: [jsx(`b`, { children: titel }), text && jsx(`div`, { class: `small`, children: text }), children] });
}

/** Beim Spieler: Angriffe der Gegner, Treffer und eigene Angriffe, die noch auf etwas warten. */
function KampfAbfragen() {
  let s = partySitzung.value,
    h = aktHeld.value,
    [offen, setOffen] = useState(null),
    [wehr, setWehr] = useState(null),
    k = partyDaten.value?.kampf,
    // nur im laufenden Kampf, sonst bliebe die Meldung nach dem Ende stehen
    spieler = !!s && s.rolle !== `meister` && !!s.heldId && !!k?.aktiv,
    richtig = h?.id === s?.heldId,
    alle = Object.entries((spieler && partyDaten.value?.aktionen?.[s.heldId]) || {}).filter(([id, a]) => !ausgeblendet.value[id] && !istErledigt(h, id) && ((a?.art === `angriff` && !angriffAlt(a, k)) || a?.art === `schaden` || (a?.art === `heldAngriff` && !a.zauber && !a.schaden && id !== fensterAngriff.value))).sort((x, y) => x[1].t - y[1].t),
    abgewehrt = alle.filter(([, a]) => a.abwehr?.ok);
  // 1.148.2: „Abgewehrt“ verschwindet nach ein paar Sekunden von selbst; die Zeit läuft ab der Anzeige, denn die Uhren der Geräte gehen verschieden
  useEffect(() => {
    let uhren = abgewehrt.map(([id, a]) => setTimeout(() => ausblenden(id), a.art === `angriff` ? Math.min(ABGEWEHRT_MS, Math.max(0, a.abwehr.t + ABGEWEHRT_MS - Date.now())) : ABGEWEHRT_MS));
    return () => uhren.forEach(clearTimeout);
  }, [abgewehrt.map(([id]) => id).join()]);
  // offene Fenster gehören zu diesem Kampf und schließen sich mit ihm
  useEffect(() => () => (setOffen(null), setWehr(null), beglOffen.value?.wieder && (beglOffen.value = null)), [spieler, k?.lage?.t]);
  if (!spieler) return null;
  let pfad = (id) => `aktionen/${s.heldId}/${id}`,
    antwort = (id, w) => partyServer.value.setzen(s.code, `${pfad(id)}/abwehr`, { ...w, t: Date.now() }).catch(meldeFehler),
    weg = (id) => partyServer.value.setzen(s.code, pfad(id), null).catch(meldeFehler),
    probe = (id, a, art) =>
      setOffen({ id, anf: { art, wahl: art === `PA` ? gefuehrteWaffe(h) : null, angriff: { von: a.von, mod: a.finte || 0, halb: !!a.halb, fern: !!a.fern, fertig: (r) => antwort(id, { art, ok: !!r.ok, text: `${art === `PA` ? `Parade` : `Ausweichen`}: ${r.text}`.slice(0, 160) }) } } }),
    beglWehr = (id, a) => {
      let b = (h.begleiter ?? []).find((x) => x.id === a.begl),
        r = b && gegnerAbwehr(begleiterGegner(b), { mod: a.finte || 0, halb: !!a.halb });
      if (!r) return antwort(id, { art: `keine`, ok: !1, text: `keine Abwehr` });
      (setWehr(r), (letzterWurf.value = r), antwort(id, { art: `PA`, ok: !!r.ok, text: `Parade: ${r.text}`.slice(0, 160) }));
    },
    schaden = (id, a) => {
      let w = a.wurf,
        erg = { ...w.erg, wuerfel: w.erg.wuerfel ?? [], schritte: [] };
      if (w.begl) return void (beglOffen.value = { id: w.begl, nr: w.nr ?? 0, wieder: { id, name: a.zielName, plus: w.plus || 0, erg } });
      setOffen({ id, anf: { art: w.art, wahl: w.wahl ?? null, wieder: { id, name: a.zielName, erg } } });
    },
    // Was gerade eine Antwort braucht: erst die Abwehr, dann der eigene Schaden, dann das Würfeln des Schadens
    frage = [...alle.filter(([, a]) => a.art === `angriff` && !a.abwehr), ...alle.filter(([, a]) => a.art === `schaden`), ...alle.filter(([, a]) => a.art === `heldAngriff` && a.wurf && a.abwehr && !a.abwehr.ok)],
    [id, a] = frage[0] ?? [],
    mehr = frage.length > 1 ? `Danach ${frage.length === 2 ? `noch eine weitere Abfrage` : `noch ${frage.length - 1} weitere Abfragen`}.` : ``,
    stand = alle.filter(([x, q]) => q.abwehr?.ok || (q.art === `angriff` && q.abwehr) || (q.art === `heldAngriff` && !q.abwehr)),
    knopf = (text, onClick, ton) => jsx(`button`, { type: `button`, class: `btn` + (ton ? ` ton` : ``), onClick, children: text });
  return jsx(Fragment, { children: [
    jsx(Sheet, { open: !!wehr, onClose: () => setWehr(null), children: wehr && [jsx(`h3`, { children: wehr.titel }), jsx(WurfErgebnis, { e: wehr }), jsx(`button`, { class: `btn block`, style: `margin-top:12px`, onClick: () => setWehr(null), children: `Fertig` })] }),
    // Fenster liegen außerhalb des Stapels, sonst verdeckt sie die Navigation
    jsx(`div`, { class: `kampf-abfragen`, children: [
    a?.art === `angriff` && jsx(Abfrage, {
      titel: `${a.von} greift ${a.beglName ?? `dich`} an: ${a.n}`,
      text: [a.halb ? `Glückliche Attacke: Abwehr nur mit halbem Wert.` : a.begl ? `Die Attacke sitzt.` : `Die Attacke sitzt. Wehrst du sie ab?`, a.finte > 0 && `Finte: Abwehr +${a.finte}.`, !richtig && `Wechsle zu deinem Party-Helden, um zu antworten.`, mehr].filter(Boolean).join(` `),
      children: richtig && jsx(`div`, { class: `row angriff-knoepfe`, children: [
        a.begl && !a.fern && (h.begleiter ?? []).some((x) => x.id === a.begl && Number(x.pa) > 0) && knopf(`Parade`, () => beglWehr(id, a)),
        !a.begl && !(a.fern && h.kampf.neben !== `Schild`) && gefuehrteWaffe(h)?.typ !== `fk` && knopf(`Parade`, () => probe(id, a, `PA`)),
        !a.begl && knopf(`Ausweichen`, () => probe(id, a, `AW`)),
        knopf(`Keine Abwehr`, () => antwort(id, { art: `keine`, ok: !1, text: `keine Abwehr` }), !0),
      ] }),
    }, id),
    a?.art === `schaden` && jsx(Abfrage, {
      art: `meister-post`,
      titel: `${a.beglName ? `${a.beglName}: ` : ``}Treffer: ${a.tp} ${a.tpA ? `TP(A)` : `TP`}${a.zone >= 0 ? ` · ${ZONEN[a.zone]}` : ``}`,
      text: [a.text, a.rs ? `Dein Rüstungsschutz wird abgezogen.` : `Ohne Rüstungsschutz.`, !richtig && `Wechsle zu deinem Party-Helden, um zu antworten.`, mehr].filter(Boolean).join(` · `),
      children: richtig && jsx(`div`, { class: `row angriff-knoepfe`, children: [
        knopf(`Übernehmen`, () => { try { trefferNehmen(h, a, id); weg(id); } catch (e) { meldeFehler(e); } }),
        knopf(`Verwerfen`, () => weg(id), !0),
      ] }),
    }, id),
    a?.art === `heldAngriff` && jsx(Abfrage, {
      art: `treffer`,
      titel: `${a.wurf.begl ? a.von : `Du`} ${a.wurf.begl ? `trifft` : `triffst`} ${a.zielName}`,
      text: [`Die Attacke mit ${a.n} wurde nicht abgewehrt. Würfle den Schaden.`, !richtig && `Wechsle zu deinem Party-Helden, um zu antworten.`, mehr].filter(Boolean).join(` `),
      children: richtig && jsx(`div`, { class: `row angriff-knoepfe`, children: [knopf(`Schaden würfeln`, () => schaden(id, a)), knopf(`Kein Schaden`, () => weg(id), !0)] }),
    }, id),
    stand.map(([x, q]) => q.art === `angriff`
      ? jsx(Abfrage, { art: q.abwehr.ok ? `ok` : `warte`, titel: `${q.von} greift ${q.beglName ?? `dich`} an: ${q.n}`, text: q.abwehr.ok ? `Abgewehrt.` : `Nicht abgewehrt – der Meister würfelt den Schaden.`, children: !q.abwehr.ok && jsx(`button`, { class: `btn txt`, style: `padding-left:0`, onClick: () => ausblenden(x), children: `Ausblenden` }) }, x)
      : jsx(Abfrage, { art: q.abwehr ? `` : `warte`, titel: `${q.von} greift ${q.zielName} an: ${q.n}`, text: q.abwehr ? `${q.zielName} wehrt den Angriff ab.` : `Warte auf die Abwehr von ${q.zielName}.`, children: !q.abwehr && jsx(`button`, { class: `btn txt`, style: `padding-left:0`, onClick: () => weg(x), children: `Angriff zurückziehen` }) }, x)),
    // solange eine Antwort fehlt, wartet auch das Zugende
    !frage.length && jsx(KampfRuf, {}),
    !frage.length && jsx(ZugBanner, {}),
    ] }),
    offen && jsx(KampfProbe, { anf: offen.anf, onClose: () => setOffen(null) }, offen.id + offen.anf.art + !!offen.anf.wieder),
  ] });
}

export { KampfAbfragen, GegnerAktion, HeldAngriffRuf, effektKurz, gegnerEffekt, kampfBeenden, restText, KampfStart, KampfStartWache, OffeneAngriffe, iniFehlt, lageText };
