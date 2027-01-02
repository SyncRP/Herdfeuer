import { kostenMehrere, effektText, katalogDauer, katalogEffekt, kostenAuswerten, kostenOhneErfolg, wirkungAnzahlMax, wirkungAuswerten } from '../kern/magie.js';
import { EFFEKT_KATALOG } from '../daten/effektkatalog.js';
import { wirkungDauer } from './bausteine.js';
import { gegnerAupMax, gegnerWinzig, OHNE_SCHADEN_AM_ZIEL, schutzFaktor, zauberAufGegner } from '../kern/gegner.js';
import { gegnerSchritt } from './kartenwerk.js';
import { zauberAktionen } from '../kern/aktionen.js';
// Herdfeuer – Meister im Kampf (seit 1.142): Kampf eröffnen, Gegner angreifen lassen, Abwehr, Zauber, Fähigkeiten
import { heldAendern, heldWerte } from '../app.js';
import { aktionNehmen } from '../kern/aktionen.js';
import { reitAusweichen } from './kampf.js';
import { mz } from '../zeichen.js';
import { kachel } from '../zeichen.js';
import { Fragment, useRef, aktHeld, jsx, letzterWurf, partyDaten, partyServer, partySitzung, signal, useEffect, useState, zeigeMeldung } from '../app.js';
import { bindbar, furchtAbzug, gegnerAusweichen, gegnerElement, gegnerUmgebung, umgebungZaehlt, gegnerBinden, gegnerAktionen, gegnerFlieht, gegnerGroesse, gegnerSchutz, lepAbzug, elementFolge, gegnerEig, gegnerProbe, gegnerAbwehr, gegnerAngriffe, gegnerEffekt, gegnerRS, gegnerRunde, trefferAuf, gegnerAttacke, gegnerEigenschaften, gegnerFaehigkeiten, gegnerSchaden, gegnerWesen, gegnerZauber, wundAbzug, zauberFinden } from '../kern/gegner.js';
import { RechenSchritte, eigenschaftsProbe } from '../kern/proben.js';
import { EIGENSCHAFTEN, OPT_REGELN, ZONEN, regelAn, zauberDaten } from '../kern/werte.js';
import { G, ModWahl, SchalterFeld, Sheet, SymbolBild, schadenSymbol, WurfErgebnis, probe3W20 } from './bausteine.js';
import { Q } from './held.js';
import { gegnerAendern, istErledigt, sicherSenden } from './einmal.js';
import { fensterAngriff } from './heldangriff.js';
import { J, _i } from '../kern/kampf.js';
import { ZauberFertig, KampfProbe, KampfRuf, Wl, gefuehrteWaffe } from './kampf.js';
import { begleiterGegner, beglKampfId, beglOffen, beglTeilen } from './begleiterkampf.js';
import { ZugBanner, ProbeAnfordern, SchadenSenden, kampfReihe, kampfSetzen, trefferNehmen, warGilt, warNeu, zugBeenden, zugNaechster } from './party.js';

const neueId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
  meldeFehler = (e) => zeigeMeldung(e.message, !1),
  LAGEN = [[``, `normal`], [`Überraschung`, `überrascht`], [`Hinterhalt`, `im Hinterhalt`], [`nicht`, `nicht dabei`]],
  SICHT = [`klar`, `Mondlicht`, `Sternenlicht`, `Dunkelheit`],
  WASSER = [`trocken`, `knietief`, `hüfttief`, `schultertief`, `unter Wasser`];

/** Optionale Regel „Niedrige LeP“ der Party; ohne Vorgabe an */
/** Optionale Regel der Runde (Meister und Spieler rechnen gleich) */
export function partyRegel(k) {
  let o = partyDaten.value?.regeln?.opt?.[k];
  // ohne Vorgabe der Runde gilt derselbe Standard wie beim Helden (neuere Expertenregeln sind aus)
  return typeof o == `boolean` ? o : ((e) => e?.an ?? !e?.neu)(OPT_REGELN.find((e) => e.key === k));
}
const leRegel = () => partyDaten.value?.regeln?.opt?.NiedrigLE !== !1,
  liegt = (g) => Object.values(g?.effekte ?? {}).some((x) => x?.boden),
  /** Aktion verbuchen, die Erschwernis aus einer misslungenen Ansage gilt nur für die nächste Aktion (WdS S. 59) */
  aktionMerken = (id, art, malus = 0) => gegnerAendern(id, (g) => {
    let kr = partyDaten.value?.kampf?.kr || 1,
      a = { ...gegnerAktionen(g, kr) };
    a[art] = (a[art] || 0) + 1;
    // eine andere Handlung vor dem Ende bricht den Zauber ab (WdZ S. 14)
    let bricht = g.zaubert && kr < g.zaubert.kr;
    bricht && zeigeMeldung(`${g.name} bricht ${g.zaubert.n} ab`, !1);
    return { ...g, akt: a, malus, ...(bricht ? { zaubert: null } : {}) };
  }).catch(() => {});

/** Kurztext der Bedingungen für die Kampfkarte */
function lageText(l) {
  if (!l) return ``;
  return [l.gegner && `Gegner überrascht`, l.sicht && l.sicht !== `klar` && l.sicht, l.wasser && l.wasser !== `trocken` && `Wasser: ${l.wasser}`, l.ueberzahl > 0 ? `Helden in Überzahl (+${l.ueberzahl})` : l.ueberzahl < 0 ? `Gegner in Überzahl (+${-l.ueberzahl})` : ``, l.uz && Object.values(l.uz).some((x) => x) && `Überzahl je Held`].filter(Boolean).join(` · `);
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
    [uz, setUz] = useState(alt.uz ?? {}),
    [uzAuf, setUzAuf] = useState(!!alt.uz),
    [einzeln, setEinzeln] = useState(Object.values(alt.helden ?? {}).some(Boolean)),
    gleich = ids.every((i) => (helden[i] ?? ``) === (helden[ids[0]] ?? ``)) ? (helden[ids[0]] ?? ``) : null,
    wahl = (wert, l, set, name) => jsx(`select`, { class: `f`, value: wert, "aria-label": name, onChange: (e) => set(e.target.value), children: l.map((x) => (Array.isArray(x) ? jsx(`option`, { value: x[0], children: x[1] }, x[0]) : jsx(`option`, { value: x, children: x }, x))) }),
    sende = () => {
      let t = Date.now(),
        h = Object.fromEntries([...ids, ...Object.keys(begl)].filter((i) => helden[i]).map((i) => [i, helden[i]])),
        lage = { t: k?.aktiv ? (alt.t ?? t) : t, v: t, helden: h, gegner, sicht, wasser, ueberzahl, uz: uzAuf ? uz : null },
        // zuerst würfeln alle ihre Initiative, dann beginnt Kampfrunde 1
        neu = k?.aktiv ? { ...k, lage } : { ...(k ?? {}), war: null, aktiv: !0, kr: 1, dran: ids.some((i) => h[i] !== `nicht`) ? `ini` : (kampfReihe({}, k)[0]?.id ?? `ini`), lage };
      // 1.155: überraschte Gegner beginnen mit dem INI-Basiswert ohne Würfel (WdS S. 78)
      if (!k?.aktiv || gegner !== !!alt.gegner) neu.gegner = Object.fromEntries(Object.entries(neu.gegner ?? {}).filter(([, g]) => g).map(([i, g]) => [i, { ...g, akt: null, malus: 0, bind: null, ueberr: gegner ? { n: 0 } : null, ...(gegner ? { ini: g.iniBasis || 0 } : {}) }]));
      kampfSetzen(`kampf`, neu).then(fertig).catch(meldeFehler);
    };
  return jsx(Fragment, { children: [
    jsx(`h3`, { children: k?.aktiv ? `Kampfbedingungen` : `Kampf starten` }),
    jsx(`div`, { class: `small muted`, children: k?.aktiv ? `Gilt sofort für alle Helden.` : `Danach werden alle Spieler aufgefordert, ihre Initiative zu würfeln.` }),
    ids.length > 0 && jsx(`label`, { class: `fl`, children: `Die Helden sind` }),
    ids.length > 1 && jsx(`div`, { class: `chips`, style: `margin-bottom:6px`, children: (partyRegel(`Ueberr`) ? LAGEN.slice(0, 3) : []).map(([w, n]) => jsx(`button`, { type: `button`, class: `chip` + (gleich === w ? ` on` : ``), "aria-pressed": gleich === w, onClick: () => setHelden({ ...helden, ...Object.fromEntries(ids.map((i) => [i, w])) }), children: `alle ${n}` }, n)) }),
    // 1.163: ab fünf Helden zugeklappt, sonst liegt der Startknopf weit unten
    ids.length > 4 && jsx(`button`, { type: `button`, class: `btn txt`, "aria-expanded": einzeln, onClick: () => setEinzeln(!einzeln), children: einzeln ? `Einzelne Helden ausblenden` : `Einzelne Helden festlegen (${ids.filter((i) => helden[i]).length ? `${ids.filter((i) => helden[i]).length} abweichend` : `${ids.length}`})` }),
    (ids.length <= 4 || einzeln) && ids.map((i) => jsx(Fragment, { children: [
      jsx(`div`, { class: `row lage-zeile`, children: [jsx(`span`, { class: `grow`, children: mit[i].held || `?` }), wahl(helden[i] ?? ``, partyRegel(`Ueberr`) ? LAGEN : LAGEN.filter(([w]) => !w || w === `nicht`), (v) => setHelden({ ...helden, [i]: v }), `Lage von ${mit[i].held}`)] }),
      helden[i] !== `nicht` && Object.entries(begl).filter(([x]) => beglTeilen(x)[0] === i).map(([x, b]) => jsx(`div`, { class: `row lage-zeile begl`, children: [jsx(`span`, { class: `grow`, children: [b.held, jsx(`span`, { class: `small muted`, children: ` kämpft mit` })] }), jsx(SchalterFeld, { checked: helden[x] !== `nicht`, onChange: (v) => setHelden({ ...helden, [x]: v ? `` : `nicht` }), label: `${b.held} kämpft mit` })] }, x)),
    ] }, i)),
    partyRegel(`Ueberr`) && jsx(Wl, { t: `Gegner sind überrascht`, s: `Sie beginnen mit dem INI-Basiswert ohne Würfel, bis ihnen eine IN-Probe gelingt (WdS S. 78)`, children: jsx(SchalterFeld, { checked: gegner, onChange: setGegner, label: `Gegner überrascht` }) }),
    jsx(`div`, { class: `lage-paar`, children: [
      jsx(`div`, { children: [jsx(`label`, { class: `fl`, children: `Sicht` }), wahl(sicht, SICHT, setSicht, `Sicht`)] }),
      jsx(`div`, { children: [jsx(`label`, { class: `fl`, children: `Wasser` }), wahl(wasser, WASSER, setWasser, `Wasser`)] }),
    ] }),
    !uzAuf && jsx(Q, { l: `Überzahl (+ Helden, − Gegner)`, v: ueberzahl, set: setUeberzahl, min: -6, max: 6 }),
    ids.length > 1 && jsx(Wl, { t: `Überzahl je Held festlegen`, children: jsx(SchalterFeld, { checked: uzAuf, onChange: setUzAuf, label: `Überzahl je Held` }) }),
    uzAuf && ids.filter((i) => helden[i] !== `nicht`).map((i) => jsx(Q, { l: `Überzahl bei ${mit[i].held}`, v: uz[i] ?? ueberzahl, set: (n) => setUz({ ...uz, [i]: n }), min: -6, max: 6 }, i)),
    !k?.aktiv && !ids.some((i) => helden[i] !== `nicht`) && !Object.keys(k?.gegner ?? {}).length && jsx(`div`, { class: `hinweis`, children: `Es ist noch niemand dabei: Füge Gegner hinzu oder lade Spieler ein.` }),
    jsx(`button`, { class: `btn block sheet-fuss`, style: `margin-top:14px`, disabled: !k?.aktiv && !ids.some((i) => helden[i] !== `nicht`) && !Object.keys(k?.gegner ?? {}).length, onClick: sende, children: k?.aktiv ? `Bedingungen übernehmen` : `Kampf starten` }),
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
      let inWert = g?.ueberr && kr > 1 ? gegnerEig(g, `IN`) : 0;
      if (inWert) gegnerAendern(id, (x) => {
        if (!x.ueberr || x.ueberr.kr === kr) return null;
        let p = gegnerProbe(inWert, -2 * (x.ueberr.n || 0));
        return p.ok ? { ...x, ueberr: null, ini: (x.ini || 0) + _i(x.iniWurf || `1W6`).summe } : { ...x, ueberr: { n: (x.ueberr.n || 0) + 1, kr } };
      }).catch(() => {});
    }
  }, [kr]);
  // 1.144: Zugende eines Begleiters – die Zugreihe stellt nur der Meister weiter
  let bitte = s?.rolle === `meister` && k?.aktiv ? Object.entries(d.aktionen ?? {}).find(([, x]) => x?.zugEnde && (x.zugEnde.art ?? `zugEnde`) === `zugEnde`) : null;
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
    // auch ein Held, der nicht mehr dabei oder bewusstlos ist, hält die Runde nicht auf
    tot = !!dran && !kampfReihe(d.mitglieder, k).some((x) => x.id === dran);
  useEffect(() => {
    if (!dran) return;
    // die nächste Kampfrunde startet immer der Meister selbst, deshalb höchstens bis „ende“
    if (tot) {
      let uhr = setTimeout(() => {
        let d = partyDaten.value, k = d?.kampf;
        k?.dran === dran && partyServer.value.ergaenzen(s.code, `kampf`, { ...zugNaechster(d.mitglieder, k, !0), war: warNeu(d.mitglieder, k) }).catch(() => {});
      }, k.gegner?.[dran]?.aus ? 0 : 2500);
      return () => clearTimeout(uhr);
    }
    warGilt(k) && k.war.ids?.[dran] || partyServer.value.setzen(s.code, `kampf/war`, warNeu(d.mitglieder, k)).catch(() => {});
  }, [dran, kr, tot]);
  // 1.148.2: abgewehrte Angriffe mit dem nächsten Zug wegräumen, ebenso Reste aus einem früheren Kampf
  useEffect(() => {
    if (kr) for (let [h, x] of Object.entries(d.aktionen ?? {})) for (let [id, a] of Object.entries(x ?? {})) ((a?.art === `angriff` && (a.abwehr?.ok || angriffAlt(a, k))) || (a?.art === `heldAngriff` && a.abwehr?.ok)) && partyServer.value.setzen(s.code, `aktionen/${h}/${id}`, null).catch(() => {});
  }, [kr, k?.dran]);
  // 1.155: Heilung für Mitspieler über das Gerät des Meisters, seit 1.158 nur noch mit alten Server-Regeln oder alter App
  let hilfe = s?.rolle === `meister` ? Object.entries(d?.aktionen ?? {}).flatMap(([h, x]) => Object.entries(x ?? {}).filter(([, a]) => a?.art === `hilfe` && a.an).map(([id, a]) => ({ h, id, a }))) : [];
  useEffect(() => {
    for (let { h, id, a } of hilfe) {
      if (weitergeleitet.has(id)) continue;
      weitergeleitet.add(id);
      let { an, ...rest } = a;
      partyServer.value.setzen(s.code, `aktionen/${an}/${id}`, { ...rest, art: `hilfeAn` }).then(() => partyServer.value.setzen(s.code, `aktionen/${h}/${id}`, null)).catch(() => weitergeleitet.delete(id));
    }
  }, [hilfe.map((x) => x.id).join()]);
  return null;
}
const weitergeleitet = new Set();
/** Kampf beenden: offene Angriffe und Zauberwirkungen verschwinden mit, damit keine Meldung stehen bleibt */
async function kampfBeenden(k) {
  await kampfSetzen(`kampf`, { ...k, aktiv: !1, lage: null, war: null, gegner: Object.fromEntries(Object.entries(k.gegner ?? {}).map(([id, g]) => [id, g && { ...g, effekte: null, bind: null, zaubert: null }])) });
  for (let [h, x] of Object.entries(partyDaten.value?.aktionen ?? {})) for (let [id, a] of Object.entries(x ?? {})) (!a?.art || [`verworfen`, `angriff`, `heldAngriff`, `zugEnde`, `schaden`].includes(a.art)) && (await kampfSetzen(`aktionen/${h}/${id}`, null));
}

/** Ein laufender Angriff aus Sicht des Meisters: Abwehr abwarten, dann Schaden würfeln und senden. */
function OffenerAngriff({ h, id, a, mit }) {
  let name = a.beglName ?? mit?.[h]?.held ?? `?`,
    ab = a.ohneAbwehr ? { ok: !1, text: a.auto ? `trifft automatisch` : `keine Abwehr möglich` } : a.abwehr,
    [ohneW, setOhneW] = useState(!1),
    [tp, setTp] = useState(a.tp || ``),
    weg = () => kampfSetzen(`aktionen/${h}/${id}`, null).catch(meldeFehler),
    schaden = () => {
      try {
        let r = gegnerSchaden(tp, { krit: a.krit, plus: a.plus || 0, halbiert: ab?.gegen === `held` });
        kampfSetzen(`aktionen/${h}/${id}`, { art: `schaden`, ...(a.begl ? { begl: a.begl, beglName: a.beglName } : {}), tp: r.tp, tpA: !!a.tpA, rs: !a.sp, zone: -1, ...(a.keineWunde ? { keineWunde: !0 } : {}), ...(a.element ? { element: a.element, p: 0 } : {}), ...(a.iniWurf ? { iniWurf: a.iniWurf } : {}), ...(a.krit ? { trArt: `krit` } : {}), text: [`${a.von}: ${a.n}`, a.zusatz, a.krit && `kritischer Treffer`].filter(Boolean).join(` · `), t: Date.now() })
          .then(() => zeigeMeldung(`${r.tp} ${a.tpA ? `TP(A)` : a.sp ? `SP` : `TP`} an ${name} gesendet – ${String(r.schritte[0].text).replace(`Trefferpunkte `, ``)}${a.krit ? ` ×2` : ``}`, !1))
          .catch(meldeFehler);
      } catch (e) {
        meldeFehler(e);
      }
    };
  return jsx(`div`, { class: `offener-angriff` + (ab ? (ab.ok ? ` ok` : ` bad`) : ``), children: [
    jsx(`b`, { children: `${a.von} → ${name}: ${a.n}` }),
    jsx(`div`, { class: `small`, role: `status`, children: ab ? (ab.ok ? `Abgewehrt – ${ab.text}` : `Nicht abgewehrt – ${ab.text}${ab.gegen === `held` ? `. Gegenhalten war besser: halber Schaden` : ``}`) : `Attacke gelungen${a.krit ? ` (kritisch)` : ``} – warte auf die Abwehr von ${name}.` }),
    a.zusatz && jsx(`div`, { class: `small muted`, children: `Zusatz: ${a.zusatz}` }),
    !ab && !ohneW && jsx(`button`, { class: `btn txt`, onClick: () => setOhneW(!0), children: `Nicht warten, Schaden würfeln` }),
    (ab ? !ab.ok : ohneW) && jsx(`div`, { class: `row`, style: `gap:8px;margin-top:8px`, children: [
      jsx(`input`, { class: `f`, style: `width:110px;flex:none`, value: tp, placeholder: `1W6+4`, "aria-label": `Schaden des Angriffs`, onInput: (e) => setTp(e.target.value) }),
      jsx(`button`, { class: `btn grow`, disabled: !String(tp).trim(), onClick: schaden, children: `Schaden würfeln` }),
    ] }),
    jsx(`button`, { class: `btn txt`, onClick: weg, children: ab?.ok ? `Fertig` : `Ohne Schaden beenden` }),
  ] });
}
const vz = (n) => (n > 0 ? `+${n}` : `−${-n}`),
  EFF = [[`at`, `AT`], [`pa`, `PA`], [`fk`, `FK`], [`ini`, `INI`], [`rs`, `RS`]],
  effektKurz = (x) => [...EFF.filter(([k]) => x[k]).map(([k, l]) => `${l} ${vz(x[k])}`), x.ersch && `Erschöpfung +${x.ersch}`, x.eig?.w && `${x.eig.n} ${vz(x.eig.w)}`, ...Object.entries(x.eigs ?? {}).filter(([, v]) => v).map(([n, v]) => `${n} ${vz(v)}`), x.halb && `${x.halb} halbiert`].filter(Boolean).join(`, `),
  restText = (n) => (n >= 900 ? `bis Kampfende` : `noch ${n} KR`);

/** 1.143: Ein Held greift einen Gegner an oder verzaubert ihn: Abwehr des Gegners, dann Treffer und Wirkung eintragen. */
function HeldAngriff({ h, id, a, k }) {
  let g = k?.gegner?.[a.ziel],
    ab = a.abwehr,
    [laeuft, setLaeuft] = useState(!1),
    [wert, setWert] = useState(null),
    [awWert, setAwWert] = useState(null),
    // Geschosse +8, Wurfwaffen +4 (WdS S. 98)
    [mod, setMod] = useState((a.finte || 0) + (a.fern ? (a.wurfwaffe ? 4 : 8) : 0)),
    // 1.164: Resistenz, Immunität und Verwundbarkeit laut Bestiarium sind voreingestellt
    fVor = g ? schutzFaktor(g, { waffe: a.waffe || ``, element: a.element || ``, zauber: !!a.zauber }) : null,
    [fHand, setFaktor] = useState(null),
    faktor = fHand ?? fVor ?? 1,
    [folgeAn, setFolgeAn] = useState({}),
    [tpHand, setTpHand] = useState(null),
    [erg, setErg] = useState(null),
    // 1.158: der Gegner bindet die Waffe des Helden
    [bind, setBind] = useState(null),
    [eff, setEff] = useState(a.eff ?? null),
    [effAn, setEffAn] = useState(!!a.eff && !!effektKurz(a.eff)),
    // 1.144: Proben gegen elementare Nebenwirkungen
    [eigen, setEigen] = useState({}),
    [proben, setProben] = useState({}),
    [alleW, setAlleW] = useState(!effAn),
    pfad = `aktionen/${h}/${id}`,
    weg = () => kampfSetzen(pfad, null).catch(meldeFehler),
    kopf = jsx(`b`, { children: `${a.von} → ${a.zielName}: ${a.n}` });
  if (!g) return jsx(`div`, { class: `offener-angriff`, children: [kopf, jsx(`div`, { class: `small`, children: `Der Gegner ist nicht mehr da.` }), jsx(`button`, { class: `btn txt gefahr`, onClick: weg, children: `Entfernen` })] });
  let akt = gegnerAktionen(g, k.kr || 1),
    ueberz = Math.min(2, Math.max(0, k.lage?.uz?.[h] ?? k.lage?.ueberzahl ?? 0)),
    groesse = gegnerGroesse(g),
    schutz = gegnerSchutz(g);
  let pa = wert ?? Number(g.pa) ?? 0,
    // 1.164: eigener Ausweichen-Wert; +2 je weiterem Angreifer, ab vier ist er umstellt (WdS S. 66)
    aw0 = gegnerAusweichen(g),
    aw = awWert ?? (aw0.aus === `PA als Näherung` ? pa : aw0.wert),
    weitere = Math.max(0, k.lage?.uz?.[h] ?? k.lage?.ueberzahl ?? 0),
    boden = liegt(g),
    // Zuschlag nach Distanzklasse (WdS S. 66), nur auf einen echten Ausweichen-Wert
    dkAw = a.fern || (aw0.aus === `PA als Näherung` && awWert == null) ? 0 : ({ H: 4, N: 2, S: 1 }[a.dk] ?? 0),
    umgebung = gegnerUmgebung(g, k.lage, `pa`),
    lageFuer = (art) => [...(art === `AW` ? [...(weitere ? [[`Weitere Angreifer (WdS S. 66)`, -2 * weitere]] : []), ...(dkAw ? [[`Distanzklasse ${a.dk} (WdS S. 66)`, -dkAw]] : [])] : ueberz ? [[`Helden in Überzahl`, -ueberz]] : []), ...umgebung],
    // Endwert auf dem Knopf: das, was der Wurf höchstens zeigen darf
    endwert = (art) => (a.halb ? Math.round((art === `AW` ? aw : pa) / 2) : art === `AW` ? aw : pa) - wundAbzug(g) + gegnerEffekt(g, `pa`) - (leRegel() ? lepAbzug(g) : 0) - (g.malus || 0) + lageFuer(art).reduce((z, [, v]) => z + v, 0) - (bind && art === `PA` ? mod - (a.finte || 0) + (a.zonePA || 0) + gegnerBinden(Math.max(a.ansage || 0, a.finte || 0), bind).mod : mod),
    abwehren = (art) => {
      let b = bind && art === `PA` ? gegnerBinden(Math.max(a.ansage || 0, a.finte || 0), bind) : null,
        r = art === `keine` ? null : gegnerAbwehr({ ...g, pa: art === `AW` ? aw : pa }, { mod: b ? mod - (a.finte || 0) + (a.zonePA || 0) + b.mod : mod, halb: !!a.halb, art, hohe: partyRegel(`HoheINI`), le: leRegel(), glueck: partyRegel(`Glueck`), lage: lageFuer(art) });
      setErg(r);
      art === `keine` || aktionMerken(a.ziel, `pa`);
      b && r.ok && b.gesamt > 0 && (gegnerAendern(a.ziel, (x) => ({ ...x, bind: { h, n: b.gesamt } })).catch(meldeFehler), zeigeMeldung(`Waffe gebunden: die nächste Attacke von ${g.name} auf ${a.von} ist um ${b.gesamt} erleichtert, die Abwehr dagegen um ${b.gesamt} erschwert`, !1));
      kampfSetzen(`${pfad}/abwehr`, { art, ok: !!r?.ok, text: r ? r.text : `keine Abwehr`, t: Date.now() }).catch(meldeFehler);
    },
    tp = tpHand ?? a.schaden?.tp ?? 0,
    v = tp > 0 ? trefferAuf(g, { tp, sp: !!a.schaden?.sp, tpA: !!a.schaden?.tpA, krit: !!a.krit, fern: !!a.fern, erz: a.element === `Erz`, faktor, keineWunde: !!a.schaden?.keineWunde, ...(a.treff ?? {}) }) : null,
    // Feuer der Ewigen Flamme, weitere Geschosse beim Eisenhagel: jeder zählt als eigener Treffer
    extra = a.schaden?.extra ? Object.values(Array.isArray(a.schaden.extra) || !a.schaden.extra.tp ? a.schaden.extra : [a.schaden.extra]) : null,
    // 1.155: Proben und Folgen des Manövers (Niederwerfen, Entwaffnen, Umreißen …)
    folgen = Object.values(a.folgen ?? {}).filter(Boolean),
    aupWie = () => folge.proben.some((q, i) => q.folge.aupWieLep && proben[i] && !proben[i].ok),
    folge = { proben: [...(a.element && tp > 0 ? elementFolge(a.element, tp, a.p || 0).proben : []), ...folgen.filter((q) => q.eig).map((q) => ({ ...q, mod: (q.mod || 0) + (q.plusTP ? a.schaden?.probe || 0 : 0) }))] },
    handFolgen = folgen.filter((q) => q.hand),
    zusatz = [...folge.proben.filter((q, i) => proben[i] && !proben[i].ok).map((q) => q.folge), ...handFolgen.filter((q, i) => folgeAn[i] ?? q.an).map((q) => q.folge)],
    iniMinus = [a.iniWurf, ...folge.proben.flatMap((q, i) => (proben[i] ? [proben[i].ok ? q.sonst : q.ini] : []))].filter(Boolean),
    schaden = { tp, sp: !!a.schaden?.sp, tpA: !!a.schaden?.tpA, krit: !!a.krit, fern: !!a.fern, erz: a.element === `Erz`, faktor, keineWunde: !!a.schaden?.keineWunde, ...(a.treff ?? {}) },
    eintragen = () => {
      setLaeuft(!0);
      let erg = v, iniV = 0;
      let vorher = null;
      let neu = [...(effAn && eff ? [{ ...eff, name: a.n }] : []), ...zusatz].map((x) => ({ ...x, ab: k.kr || 1 }));
      // 1.154: auf dem neuesten Stand rechnen, auch wenn zwei Helden denselben Gegner treffen
      gegnerAendern(a.ziel, (jetzt) => {
        vorher = jetzt;
        erg = tp > 0 ? trefferAuf(jetzt, schaden) : null;
        let n = erg ? erg.g : jetzt;
        // Zusatzschaden wie Feuer zählt als eigener Treffer
        for (let q of extra ?? []) {
          let e2 = trefferAuf(n, { tp: q.tp, fern: !!a.fern && !!q.wie, ...(q.wie ? (a.treff ?? {}) : {}) });
          n = e2.g;
          erg = { ...(erg ?? e2), sp: (erg?.sp ?? 0) + e2.sp, wunden: (erg?.wunden ?? 0) + e2.wunden, lep: e2.lep };
        }
        // Wasser in der Lunge: ebenso viele AuP wie LeP verloren (LC S. 123)
        aupWie() && erg?.sp > 0 && gegnerAupMax(n) && ((n.aup = Math.max(0, (n.aup ?? gegnerAupMax(n)) - erg.sp)), n.aup === 0 && (n.aus = !0));
        iniV = iniMinus.reduce((z, w) => z + _i(w).summe, 0);
        iniV && typeof n.ini == `number` && (n.ini -= iniV);
        neu.length && (n.effekte = [...Object.values(jetzt.effekte ?? {}).filter((x) => x && !neu.some((y) => y.name === x.name)), ...neu]);
        return n;
      })
        .then(() => kampfSetzen(pfad, null))
        .then(() => zeigeMeldung([erg ? `${g.name}: ${erg.sp} SP, LeP ${erg.lep}` : g.name, erg?.wunden && `${erg.wunden === 1 ? `1 Wunde` : `${erg.wunden} Wunden`}`, effAn && `${a.n} wirkt`, iniV && `INI −${iniV}`, ...zusatz.map((x) => x.name)].filter(Boolean).join(`, `), () => gegnerAendern(a.ziel, (x) => ({ ...x, ...Object.fromEntries([`lep`, `aup`, `wunden`, `aus`, `ini`, `effekte`].map((f) => [f, vorher?.[f] ?? null])) })).then(() => zeigeMeldung(`${g.name}: Treffer zurückgenommen`, !1)).catch(meldeFehler)))
        .catch((e) => (setLaeuft(!1), meldeFehler(e)));
    };
  return jsx(`div`, { class: `offener-angriff held` + (ab ? (ab.ok ? ` ok` : ` bad`) : ``), children: [
    kopf,
    a.zauber
      ? jsx(`div`, { class: `small`, role: `status`, children: a.text || `Gelungen.` })
      : a.ohneAbwehr || g.aus ? jsx(`div`, { class: `small`, role: `status`, children: [g.aus ? `${g.name} ist außer Gefecht und kann nicht abwehren.` : `Dagegen ist keine Abwehr möglich.`, a.ohneSchaden || a.schaden ? `` : `${a.von} würfelt den Schaden.`].filter(Boolean).join(` `) })
      : jsx(`div`, { class: `small`, role: `status`, children: ab ? (ab.ok ? `${g.name} hat abgewehrt – ${ab.text}` : a.schaden ? `Nicht abgewehrt – Schaden ist gewürfelt.` : `Nicht abgewehrt – ${a.von} würfelt den Schaden.`) : [a.krit ? `Kritischer Treffer.` : `Attacke gelungen.`, a.halb && `Abwehr nur mit halbem Wert.`, a.text].filter(Boolean).join(` `) }),
    a.man && a.man !== a.n && jsx(`div`, { class: `small`, children: `Manöver: ${a.man}` }),
    a.variante && jsx(`div`, { class: `small`, children: `Variante: ${a.variante}` }),
    a.hinweis && jsx(`div`, { class: `small muted`, children: a.hinweis }),
    schutz.length > 0 && jsx(`div`, { class: `small`, children: `${g.name}: ${schutz.join(`, `)}` }),
    !a.zauber && !ab && !a.ohneAbwehr && !g.aus && jsx(Fragment, { children: [
      a.schaden && jsx(`div`, { class: `small muted`, children: `Der Schaden ist schon gewürfelt. Er zählt nur, wenn die Abwehr misslingt.` }),
      a.fern && jsx(`div`, { class: `small muted`, children: `Geschosse lassen sich nur mit einem Schild parieren: ${a.wurfwaffe ? `Wurfwaffe +4` : `Geschoss +8`}, sehr nah +2 (WdS S. 98).` }),
      akt.pa > 0 && jsx(`div`, { class: `small warn-text`, role: `status`, children: `${g.name} hat in dieser Kampfrunde schon ${akt.pa === 1 ? `eine Abwehr` : `${akt.pa} Abwehraktionen`} verbraucht.` }),
      jsx(Q, { l: `Abwehrwert (PA ${g.pa ?? `–`})`, v: pa, set: setWert, min: 0, max: 40 }),
      jsx(Q, { l: `Ausweichen (${aw0.aus})`, v: aw, set: setAwWert, min: 0, max: 40 }),
      jsx(Q, { l: `Erschwernis`, v: mod, set: setMod, min: -20, max: 40 }),
      jsx(`div`, { class: `small muted`, children: [
        a.finte > 0 && `Finte: −${a.finte}`,
        a.fern && (a.wurfwaffe ? `Wurfwaffe: −4` : `Geschoss: −8`),
        ueberz > 0 && `Überzahl der Helden: Parade −${ueberz}`,
        ...umgebung.map(([t, v]) => `${t}: ${vz(v)}`),
        weitere > 0 && `weitere Angreifer: Ausweichen −${2 * weitere}${weitere >= 3 ? ` (umstellt, eigentlich unmöglich)` : ``}`,
        dkAw > 0 && `Distanzklasse ${a.dk}: Ausweichen −${dkAw}`,
        wundAbzug(g) > 0 && `Wunden: −${wundAbzug(g)}`,
        leRegel() && lepAbzug(g) > 0 && `niedrige LeP: −${lepAbzug(g)}`,
        gegnerEffekt(g, `pa`) !== 0 && `Zauberwirkung: ${vz(gegnerEffekt(g, `pa`))}`,
        g.malus > 0 && `misslungene Ansage: −${g.malus}`,
      ].filter(Boolean).join(` · `) }),
      boden && jsx(`div`, { class: `small warn-text`, children: `${g.name} liegt am Boden und kann nicht ausweichen.` }),
      !a.fern && a.tal && bindbar(a.tal) && jsx(Wl, { t: `Waffe binden`, s: bind ? `Parade um ${gegnerBinden(Math.max(a.ansage || 0, a.finte || 0), bind).mod} erschwert, danach ${gegnerBinden(Math.max(a.ansage || 0, a.finte || 0), bind).gesamt} Punkte Vorteil` : `nur mit der SF Binden (WdS S. 67)`, children: jsx(SchalterFeld, { checked: !!bind, onChange: (x) => setBind(x ? { parierwaffe: !0, ansage: 0 } : null), label: `Waffe binden` }) }),
      bind && jsx(Wl, { t: `mit Parierwaffe`, s: `die Erschwernis zählt als Ansage`, children: jsx(SchalterFeld, { checked: bind.parierwaffe, onChange: (x) => setBind({ ...bind, parierwaffe: x }), label: `mit Parierwaffe` }) }),
      bind && jsx(Q, { l: `Eigene Ansage (nur mit Meisterparade)`, v: bind.ansage, set: (n) => setBind({ ...bind, ansage: n }), min: 0, max: 20 }),
      jsx(`div`, { class: `row angriff-knoepfe`, children: [
        jsx(`button`, { class: `btn`, onClick: () => abwehren(`PA`), children: `${a.fern ? `Schildparade` : bind ? `Binden` : `Parade`} (${endwert(`PA`)})` }),
        jsx(`button`, { class: `btn ton`, disabled: boden, onClick: () => abwehren(`AW`), children: `Ausweichen (${endwert(`AW`)})` }),
        jsx(`button`, { class: `btn txt`, onClick: () => abwehren(`keine`), children: `Keine Abwehr` }),
      ] }),
    ] }),
    erg && ab && jsx(WurfErgebnis, { e: erg, kompakt: !0 }),
    (a.zauber || a.ohneAbwehr || g.aus || (ab && !ab.ok)) && jsx(Fragment, { children: [
      v && jsx(`div`, { class: `wuerfel`, children: [
        jsx(SymbolBild, schadenSymbol(v.sp, a.schaden?.tpA ? `SP(A)` : `SP`)),
        v.wunden > 0 && jsx(SymbolBild, { art: `wunde`, wert: v.wunden, lbl: v.wunden === 1 ? `Wunde` : `Wunden` }),
        jsx(SymbolBild, { art: `lep`, wert: v.lep, lbl: `LeP übrig` }),
      ] }),
      v?.aup != null && jsx(`div`, { class: `small`, children: `Ausdauer: noch ${v.aup}${v.aup === 0 ? `, ${g.name} ist kampfunfähig` : ``}` }),
      extra && jsx(`div`, { class: `small`, children: `Dazu ${extra.map((q) => `${q.tp} TP ${q.n}`).join(`, `)}: eigene Treffer mit eigenem RS-Abzug.` }),
      a.schaden && fVor != null && fHand == null && jsx(`div`, { class: `small muted`, children: `Laut Bestiarium ${fVor === 0 ? `kein Schaden` : fVor < 1 ? `halber Schaden` : `doppelter Schaden`} ${a.element ? `durch ${a.element}` : a.waffe ? `durch ${a.waffe}e Waffen` : `durch profane Waffen`}.` }),
      a.schaden && schutz.length > 0 && jsx(G, { value: String(faktor), options: [[`1`, `voller Schaden`], [`0.5`, `halb`], [`0`, `keiner`], [`2`, `doppelt`]], onChange: (x) => setFaktor(Number(x)) }),
      a.iniWurf && jsx(`div`, { class: `small`, children: `${g.name} verliert ${a.iniWurf} INI (wird beim Eintragen gewürfelt).` }),
      handFolgen.map((q, i) => jsx(Wl, { t: `${g.name} ist ${q.folge.name}`, s: effektKurz(q.folge), children: jsx(SchalterFeld, { checked: folgeAn[i] ?? !!q.an, onChange: (x) => setFolgeAn({ ...folgeAn, [i]: x }), label: q.folge.name }) }, i)),
      (a.zauber ? a.schaden : !a.ohneSchaden && a.schaden?.probe == null) && jsx(Q, { l: a.schaden?.sp ? `Schaden (SP, ohne RS)` : a.schaden?.tpA ? `TP(A), RS ${v?.rs ?? gegnerRS(g)} wird abgezogen` : `TP, RS ${v?.rs ?? gegnerRS(g)} wird abgezogen`, v: tp, set: setTpHand, min: 0, max: 200 }),
      folge.proben.map((q, i) => {
        let w = eigen[q.eig] ?? gegnerEig(g, q.eig),
          e = proben[i];
        return jsx(`div`, { class: `element-probe`, children: [
          jsx(Q, { l: gegnerEig(g, q.eig) ? q.eig : `${q.eig} (nicht im Bestiarium, bitte festlegen)`, v: w, set: (n) => setEigen({ ...eigen, [q.eig]: n }), min: 0, max: 60 }),
          jsx(`button`, { class: `btn ton block`, disabled: !(w > 0), onClick: () => setProben({ ...proben, [i]: gegnerProbe(w, q.mod) }), children: `${q.eig}-Probe ${q.mod ? `+${q.mod} ` : ``}gegen „${q.folge.name}“` }),
          e && jsx(`div`, { class: `small`, role: `status`, children: e.ok ? `Wurf ${e.w}: gelungen, ${q.sonst ? `nur ${q.sonst} INI Verlust` : `keine Folge`}.` : `Wurf ${e.w}: misslungen – ${q.folge.name}${q.folge.aupWieLep ? `, ebenso viele AuP wie LeP verloren` : ``}, ${[effektKurz(q.folge), restText(q.folge.rest)].filter(Boolean).join(`, `)}.` }),
        ] }, i);
      }),
      a.zauber && jsx(Wl, { t: `Wirkung auf ${g.name}`, s: effAn && eff ? [eff.ersch && `Erschöpfung +${eff.ersch}`, restText(eff.rest)].filter(Boolean).join(`, `) : `Abzüge für eine Dauer eintragen`, children: jsx(SchalterFeld, { checked: effAn, onChange: (x) => (setEffAn(x), eff || setEff({ at: 0, pa: 0, fk: 0, ini: 0, rs: 0, rest: 1 })), label: `Wirkung eintragen` }) }),
      a.zauber && effAn && eff && jsx(Fragment, { children: [
        eff.eig && jsx(Fragment, { children: [jsx(`label`, { class: `fl`, children: `Eigenschaft ${vz(eff.eig.w)} (deine Wahl)` }), jsx(`div`, { class: `chips`, children: EIGENSCHAFTEN.map((x) => jsx(`button`, { type: `button`, class: `chip` + (eff.eig.n === x ? ` on` : ``), "aria-pressed": eff.eig.n === x, onClick: () => setEff({ ...eff, eig: { ...eff.eig, n: x } }), children: x }, x)) })] }),
        ...EFF.filter(([x]) => alleW || eff[x] || a.eff?.[x]).map(([x, l]) => jsx(Q, { l, v: eff[x] ?? 0, set: (n) => setEff({ ...eff, [x]: n }), min: -40, max: 40 }, x)),
        !alleW && jsx(`button`, { class: `btn txt`, onClick: () => setAlleW(!0), children: `Weitere Werte ändern` }),
        jsx(Q, { l: `Dauer in Kampfrunden (999 = bis Kampfende)`, v: eff.rest, set: (n) => setEff({ ...eff, rest: n }), min: 1, max: 999 }),
      ] }),
      jsx(`button`, { class: `btn block`, style: `margin-top:10px`, disabled: laeuft || (!v && !effAn && !zusatz.length && !extra && !iniMinus.length), onClick: eintragen, children: `Bei ${g.name} eintragen` }),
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
  // 1.155: ein Spieler hat einen Treffer verworfen
  let vw = Object.entries(partyDaten.value?.aktionen ?? {}).flatMap(([h, x]) => Object.entries(x ?? {}).filter(([, a]) => a?.art === `verworfen`).map(([id, a]) => ({ h, id, a })));
  if (vw.length) return jsx(Fragment, { children: [vw.map(({ h, id, a }) => jsx(`div`, { class: `offener-angriff`, children: [jsx(`b`, { children: `${a.von} hat einen Treffer verworfen` }), jsx(`div`, { class: `small`, children: a.text }), jsx(`button`, { class: `btn txt`, onClick: () => kampfSetzen(`aktionen/${h}/${id}`, null).catch(meldeFehler), children: `Verstanden` })] }, id)), l.map((x) => jsx(OffenerAngriff, { ...x, mit }, x.id))] });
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
    akt = gegnerAktionen(g, k?.kr || 1),
    // 1.155: ohne die Sonderfertigkeit wirkt nur die halbe Ansage (WdS S. 63, 65)
    kannAnsage = !ansage || !f.kampf.length ? !0 : f.kampf.some((y) => y.includes(ansage)),
    [sfAn, setSfAn] = useState(null),
    // 1.164: körperliche Angriffe von Elementaren haben die Nebenwirkung ihres Elements (WdZ S. 384)
    elem = gegnerElement(g),
    [neben, setNeben] = useState(!0),
    wirksam = sfAn ?? kannAnsage ? x : Math.floor((x + 1) / 2),
    uzZiel = k?.lage?.uz?.[beglTeilen(ziel || `x`)[0]] ?? k?.lage?.ueberzahl ?? 0,
    bindN = !a?.fern && g.bind?.n > 0 && g.bind.h === ziel ? g.bind.n : 0,
    zielLage = [
      ...(bindN ? [[`Waffe von ${name} gebunden (WdS S. 67)`, bindN]] : []),
      ...(mit?.[ziel]?.reitet && !/speer|spieß|hellebarde|pike|partisane|stange|stab\b/i.test(`${a?.n ?? ``}`) ? [[`${name} sitzt zu Pferd (WdS S. 103)`, -3]] : []),
      ...(mit?.[ziel]?.pos === `liegend` ? [[`${name} liegt am Boden`, 3]] : mit?.[ziel]?.pos === `kniend` ? [[`${name} kniet`, 1]] : []),
      ...(uzZiel < 0 && !a?.fern ? [[`Gegner in Überzahl`, 1]] : []),
      ...gegnerUmgebung(g, k?.lage, a?.fern ? `fk` : `at`),
      ...(mit?.[ziel]?.schutz?.[a?.fern ? `fk` : `at`] ? [[mit[ziel].schutz.n || `Schutz von ${name}`, mit[ziel].schutz[a.fern ? `fk` : `at`]]] : []),
    ],
    lageWehr = (art) => ((n) => [...(n > 0 ? [art === `AW` ? [`Weitere Angreifer (WdS S. 66)`, -2 * n] : [`Helden in Überzahl`, -Math.min(2, n)]] : []), ...gegnerUmgebung(g, k?.lage, `pa`)])(k?.lage?.ueberzahl ?? 0),
    wechsel = (r) => (setReiter(r), setErg(null), setMod(0), setSenden(null)),
    zielwahl = jsx(Fragment, { children: [
      jsx(`label`, { class: `fl`, children: `Ziel` }),
      ids.length ? jsx(`div`, { class: `chips`, children: ids.map((i) => jsx(`button`, { type: `button`, class: `chip` + (ziel === i ? ` on` : ``), "aria-pressed": ziel === i, onClick: () => setZiel(i), children: mit[i].held || `?` }, i)) }) : jsx(`div`, { class: `small muted`, children: `Noch keine Helden in der Party.` }),
    ] }),
    angreifen = () => {
      let r = gegnerAttacke(g, a, { mod, ansage, x, ueberrascht: ueberr, le: leRegel(), glueck: partyRegel(`Glueck`), lage: zielLage });
      setErg(r);
      g.bind && !a.fern && gegnerAendern(id, (x) => ({ ...x, bind: null })).catch(meldeFehler);
      a.auto || ansage === `Passierschlag` || aktionMerken(id, `at`, !r.ok && ansage ? x : 0);
      r.ok &&
        kampfSetzen(`aktionen/${beglTeilen(ziel)[0]}/${neueId()}`, { art: `angriff`, ...(mit[ziel].begl ? { begl: beglTeilen(ziel)[1], beglName: name } : {}), von: g.name, gid: id, gross: gegnerWinzig(g) ? -1 : gegnerGroesse(g), rest: r.rest ?? 0, ini: (g.ini ?? 0) - wundAbzug(g), ...(ueberr || a.auto || ansage === `Passierschlag` ? { ohneAbwehr: !0, auto: !!a.auto } : {}), ...(ansage === `Passierschlag` ? { iniWurf: `1W6` } : {}), ...(/gift/i.test(`${a.zusatz} ${a.n}`) && a.sp ? { keineWunde: !0 } : {}), n: a.n, tp: a.tp || ``, tpA: a.tpA, sp: a.sp, zusatz: a.zusatz || ``, krit: r.krit, halb: r.gluck, ...(elem && neben && !a.fern ? { element: elem } : {}), finte: (ansage === `Finte` ? wirksam : 0) + bindN, ...(bindN ? { bind: bindN } : {}), plus: ansage === `Wuchtschlag` ? wirksam : 0, fern: !!a.fern, t: Date.now() }).catch(meldeFehler);
    };
  if (senden)
    return jsx(Fragment, { children: [
      jsx(`button`, { class: `btn txt`, style: `padding-left:0`, onClick: () => setSenden(null), children: [mz(`‹`), ` ${g.name}`] }),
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
    jsx(`div`, { class: `small muted`, children: [`LeP ${g.lep ?? g.lepMax}/${g.lepMax}`, `RS ${gegnerRS(g)}`, gegnerWesen(g)?.mr != null && `MR ${gegnerWesen(g).mr}`, g.wunden && wundAbzug(g) > 0 && `${g.wunden === 1 ? `1 Wunde` : `${g.wunden} Wunden`}: AT/PA −${wundAbzug(g)}`, leRegel() && lepAbzug(g) && `niedrige LeP: AT/PA −${lepAbzug(g)}`].filter(Boolean).join(` · `) }),
    g.zaubert && (k?.kr || 1) < g.zaubert.kr && jsx(`div`, { class: `hinweis`, children: `Zaubert ${g.zaubert.n} bis KR ${g.zaubert.kr}. Angriff oder Abwehr bricht den Zauber ab.` }),
    gegnerFlieht(g) && jsx(`div`, { class: `hinweis`, children: `So schwer verletzt flieht ein Tier üblicherweise (WdS S. 112).` }),
    g.ueberr && jsx(`div`, { class: `hinweis`, children: [`Überrascht: noch ohne INI-Würfel. `, jsx(`button`, { class: `btn txt`, onClick: () => gegnerAendern(id, (x) => ({ ...x, ueberr: null, ini: (x.ini || 0) + _i(x.iniWurf || `1W6`).summe })).catch(meldeFehler), children: `Überraschung überwunden (+${g.iniWurf || `1W6`})` })] }),
    jsx(`div`, { class: `seiten-reiter`, children: jsx(G, { value: reiter, options: [[`at`, `Angriff`], [`pa`, `Abwehr`], [`zau`, `Zauber`], [`eig`, `Fähigkeiten`]], onChange: wechsel }) }),
    reiter === `at` && jsx(Fragment, { children: [
      !erg && jsx(Fragment, { children: [
        jsx(`div`, { class: `chips angriff-wahl`, children: angriffe.map((q, i) => jsx(`button`, { type: `button`, class: `chip` + (i === nr ? ` on` : ``), "aria-pressed": i === nr, onClick: () => (setNr(i), setAtWert(null)), children: [jsx(`b`, { children: q.n }), jsx(`span`, { class: `small`, children: [q.auto ? `trifft automatisch` : `${q.fern ? `FK` : `AT`} ${q.at || `–`}`, q.tp && `TP ${q.tp}${q.tpA ? ` (A)` : ``}`, q.zusatz].filter(Boolean).join(` · `) })] }, i)) }),
        !(a0.at > 0) && !a0.auto && jsx(Q, { l: `AT-Wert (nicht im Bestiarium, bitte festlegen)`, v: atWert ?? 0, set: setAtWert, min: 0, max: 30 }),
        zielwahl,
        !a.fern && !a.auto && jsx(Fragment, { children: [
          jsx(`label`, { class: `fl`, children: `Ansage` }),
          jsx(G, { value: ansage, options: [[``, `keine`], [`Finte`, `Finte`], [`Wuchtschlag`, `Wuchtschlag`], ...(partyRegel(`Bodenplan`) ? [[`Passierschlag`, `Passierschlag`]] : [])], onChange: setAnsage }),
          ansage === `Passierschlag` && jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: `Attacke +4, keine Abwehr möglich. Trifft er, verliert der Held 1W6 INI. Kostet keine Aktion.` }),
          ansage && ansage !== `Passierschlag` && jsx(Q, { l: ansage === `Finte` ? `Attacke und Abwehr erschwert um` : `Attacke erschwert, TP erhöht um`, v: x, set: setX, min: 1, max: 20 }),
          ansage && ansage !== `Passierschlag` && jsx(Wl, { t: `${g.name} beherrscht ${ansage}`, s: `sonst wirkt nur die halbe Ansage`, children: jsx(SchalterFeld, { checked: sfAn ?? kannAnsage, onChange: setSfAn, label: ansage }) }),
        ] }),
        jsx(Wl, { t: `Ziel ist überrumpelt`, s: `Attacke um 5 erleichtert, keine Abwehr (WdS S. 58)`, children: jsx(SchalterFeld, { checked: ueberr, onChange: setUeberr, label: `Ziel überrumpelt` }) }),
        elem && !a?.fern && jsx(Wl, { t: `Nebenwirkung von ${elem}`, s: `gilt für körperliche Angriffe von Elementaren (WdZ S. 384)`, children: jsx(SchalterFeld, { checked: neben, onChange: setNeben, label: `Nebenwirkung von ${elem}` }) }),
        Object.values(g.effekte ?? {}).some((y) => y?.halb === `MU`) && !(gegnerEig(g, `MU`) >= 8) && jsx(`div`, { class: `small warn-text`, children: gegnerEig(g, `MU`) > 0 ? `Böser Blick: Mit MU ${gegnerEig(g, `MU`)} greift ${g.name} den Zaubernden nicht an.` : `Böser Blick: Der Mut ist halbiert. Unter MU 8 greift ${g.name} den Zaubernden nicht an (MU steht nicht im Bestiarium).` }),
        gegnerEffekt(g, a?.fern ? `fk` : `at`) !== 0 && jsx(`div`, { class: `small muted`, children: `Zauberwirkung (${Object.values(g.effekte ?? {}).filter((y) => y?.[a?.fern ? `fk` : `at`]).map((y) => y.name).join(`, `)}): AT ${vz(gegnerEffekt(g, a?.fern ? `fk` : `at`))}` }),
        zielLage.map(([t, v]) => jsx(`div`, { class: `small muted`, children: `${t}: AT ${v > 0 ? `+` : `−`}${Math.abs(v)}` }, t)),
        akt.at > 0 && jsx(`div`, { class: `small warn-text`, role: `status`, style: `margin-top:8px`, children: `${g.name} hat in dieser Kampfrunde schon ${akt.at === 1 ? `eine Attacke` : `${akt.at} Attacken`} verbraucht.` }),
        ziel && !a.fern && gegnerSchritt(beglTeilen(ziel)[0], id) > 4 && jsx(`div`, { class: `small warn-text`, role: `status`, children: `Laut Karte ist ${name} ${gegnerSchritt(beglTeilen(ziel)[0], id)} Schritt entfernt. Für einen Nahkampfangriff muss ${g.name} erst heran.` }),
        ziel && a.fern && gegnerSchritt(beglTeilen(ziel)[0], id) && jsx(`div`, { class: `small muted`, children: `Entfernung laut Karte: ${gegnerSchritt(beglTeilen(ziel)[0], id)} Schritt` }),
        jsx(ModWahl, { value: mod, onChange: setMod }),
        ((k?.lage?.sicht && k.lage.sicht !== `klar`) || (k?.lage?.wasser && k.lage.wasser !== `trocken`)) && jsx(Wl, { t: `${lageText({ sicht: k.lage.sicht, wasser: k.lage.wasser })} erschwert ${g.name}`, s: `Voreingestellt bei Menschenähnlichen. Tiere und andere Wesen kämpfen in gewohnter Umgebung (WdS S. 107).`, children: jsx(SchalterFeld, { checked: umgebungZaehlt(g), onChange: (v) => gegnerAendern(id, (x) => ({ ...x, umg: v })).catch(meldeFehler), label: `Sicht und Wasser zählen` }) }),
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
      partyRegel(`Glueck`) && jsx(Wl, { t: `Glückliche Attacke des Helden`, s: `Abwehr nur mit halbem Wert`, children: jsx(SchalterFeld, { checked: halb, onChange: setHalb, label: `halber Wert` }) }),
      jsx(ModWahl, { value: mod, onChange: setMod }),
      [...(gegnerEffekt(g, `pa`) ? [[`Zauberwirkung`, gegnerEffekt(g, `pa`)]] : []), ...lageWehr(`PA`), ...(liegt(g) ? [[`liegt am Boden, kein Ausweichen möglich`, null]] : [])].map(([t, v]) => jsx(`div`, { class: `small muted`, children: v == null ? t : `${t}: ${vz(v)}` }, t)),
      jsx(`div`, { class: `row angriff-knoepfe`, style: `margin-top:14px`, children: [
        jsx(`button`, { class: `btn`, onClick: () => (aktionMerken(id, `pa`), setErg(gegnerAbwehr(g, { mod, halb, hohe: partyRegel(`HoheINI`), le: leRegel(), glueck: partyRegel(`Glueck`), lage: lageWehr(`PA`) }))), children: erg ? `Noch einmal (PA ${g.pa ?? 0})` : `Parade würfeln (PA ${g.pa ?? 0})` }),
        jsx(`button`, { class: `btn ton`, disabled: liegt(g), onClick: () => (aktionMerken(id, `pa`), setErg(gegnerAbwehr({ ...g, pa: gegnerAusweichen(g).wert }, { mod, halb, art: `AW`, hohe: partyRegel(`HoheINI`), le: leRegel(), glueck: partyRegel(`Glueck`), lage: lageWehr(`AW`) }))), children: `Ausweichen (${gegnerAusweichen(g).wert})` }),
      ] }),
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

/** 1.159: Wirkung eines gelungenen Gegnerzaubers auf Werte und Schaden umrechnen */
function gegnerZauberWirkung(name, p, zfw, anzahl = null) {
  let z = zauberDaten.get(name),
    wk = { ...wirkungAuswerten(z?.wirkung ?? ``, { k: `ZfP*`, p, w: zfw, name, anzahl }), name, wd: katalogDauer(name, { p, w: zfw }) ?? z?.wd },
    s = OHNE_SCHADEN_AM_ZIEL.test(name) ? null : wk.schaden.find((q) => /^(TP|SP)/.test(q.art)),
    kat = EFFEKT_KATALOG[name] ? katalogEffekt(name, { p, w: zfw }) : null,
    furcht = name === `Horriphobus Schreckgestalt` ? furchtAbzug(p) : null,
    mehr = Object.fromEntries([`x2`, `halb`, `flags`, `rsSetzen`].filter((k) => (Array.isArray(kat?.[k]) ? kat[k].length : kat?.[k])).map((k) => [k, kat[k]]));
  return {
    name, p, w: zfw, mehr, dauer: wirkungDauer(wk), element: wk.sonder?.element ?? ``, roh: furcht ? { ...furcht } : (wk.mods ?? {}), neben: furcht ? (p >= 4 ? `Nur, wenn dem Ziel eine MU-Probe +${p} misslingt (LC S. 121). Fordere sie zuerst an.` : `Das Ziel hält Abstand; Attacken auf den Zaubernden nur nach einer MU-Probe +${p}.`) : String(wk.neben ?? ``),
    schaden: s ? { tp: s.wert, tpA: /\(A\)/.test(s.art), rs: /^TP/.test(s.art) } : null,
    abstand: wk.abstand ?? null,
    selbst: kat?.ziel === `selbst` || /^Bonus:/.test(z?.wirkung ?? ``),
    kosten: kostenAuswerten(z?.kosten, wk),
  };
}
/** Werte für ein Ziel; Nebenwirkungen richten sich nach dessen Schaden */
function gegnerZauberWerte(wk, tp = wk.schaden?.tp ?? 0) {
  let g = zauberAufGegner(wk.name, { p: wk.p, w: wk.w, tp, element: wk.element, mods: wk.roh ?? {}, dauer: wk.dauer }),
    ausG = Object.fromEntries([`at`, `pa`, `fk`, `ini`, `rs`].filter((k) => g[k]).map((k) => [k, g[k]])),
    da = Object.keys(ausG).length > 0;
  // der Katalog kennt mehr Eigenschaften und die genaue Dauer, die Werte für den Gegnerbogen mehr Flüche
  return { mods: Object.fromEntries(Object.entries({ ...(wk.roh ?? {}), ...ausG }).filter(([, v]) => typeof v === `number` && v)), eff: da && wk.element ? { rest: g.rest, einheit: `KR` } : wk.dauer, gegner: g };
}
/** Angebotene Wirkung an Helden oder auf den Zaubernden selbst */
function GegnerZauberFolge({ id, g, name, wk: wk0, mit, ziel, laufend = !1 }) {
  let zorn = name === `Zorn der Elemente`,
    [elWahl, setElWahl] = useState(``),
    wk = zorn && elWahl ? { ...wk0, element: elWahl } : wk0;
  // bei langen Zaubern steht am Gegner, was schon gesendet ist: auch nach dem Schließen und auf einem zweiten Gerät
  let [hier, setWeg] = useState([]),
    weg = laufend ? [...hier, ...Object.values(g.zaubert?.weg ?? {})] : hier,
    helden = Object.keys(mit ?? {}),
    // Flächenzauber treffen meist mehrere, sonst zählt das gewählte Ziel
    nurHelden = helden.filter((i) => !mit[i].begl),
    [auf, setAuf] = useState(ziel ? [ziel] : wk.abstand || nurHelden.length === 1 ? nurHelden : []),
    [schritt, setSchritt] = useState({}),
    gesendet = useRef(new Set()),
    basis = gegnerZauberWerte(wk),
    text = effektText({ mods: basis.mods, ...wk.mehr }),
    hatMods = !!text,
    fertig = (k) => (setWeg((l) => [...l, k]), laufend && gegnerAendern(id, (x) => (x.zaubert ? { ...x, zaubert: { ...x.zaubert, weg: [...Object.values(x.zaubert.weg ?? {}), k] } } : x)).catch(() => {})),
    tpFuer = (i) => (wk.abstand ? (wk.abstand[(schritt[i] ?? 1) - 1]?.tp ?? 0) : wk.schaden.tp),
    schicken = async (bau, was) => {
      try {
        // was schon ankam, wird bei einem neuen Versuch nicht wiederholt
        for (let i of auf) {
          if (gesendet.current.has(`${was}.${i}`)) continue;
          let [hid, bid] = beglTeilen(i), d = bau(i);
          d && (await kampfSetzen(`aktionen/${hid}/${neueId()}`, { ...d, text: `${g.name}: ${name}`, t: Date.now(), ...(bid ? { begl: bid, beglName: mit[i]?.held ?? `Begleiter` } : {}) }));
          gesendet.current.add(`${was}.${i}`);
        }
        (fertig(was), zeigeMeldung(`${name} gesendet`, !1));
      } catch (e) { meldeFehler(e); }
    };
  if (!wk.schaden && !hatMods) return null;
  let selbstKnopf = (ton) => jsx(`button`, { class: `btn` + (ton ? ` ton` : ``), disabled: weg.includes(`g`), onClick: () => gegnerAendern(id, (x) => ({ ...x, effekte: [...Object.values(x.effekte ?? {}).filter((y) => y && y.name !== name), { ...basis.gegner, name }] })).then(() => fertig(`g`)).catch(meldeFehler), children: weg.includes(`g`) ? mz(`${g.name} ✓`) : `Auf ${g.name} selbst` });
  return jsx(`div`, { class: `card`, style: `margin-top:10px;background:var(--surface2);box-shadow:none`, children: [
    jsx(`div`, { children: [wk.schaden && `${wk.schaden.tp} ${wk.schaden.rs ? `TP` : `SP`}${wk.schaden.tpA ? `(A)` : ``}`, hatMods && `${text}, ${basis.eff.rest >= 999 ? `bis zum Beenden` : `${basis.eff.rest} ${basis.eff.einheit}`}`].filter(Boolean).join(` · `) }),
    wk.neben && jsx(`div`, { class: `small muted`, children: wk.neben }),
    zorn && jsx(Fragment, { children: [jsx(`label`, { class: `fl`, children: `Element` }), jsx(`div`, { class: `chips`, children: [`Feuer`, `Wasser`, `Luft`, `Erz`, `Eis`, `Humus`].map((e) => jsx(`button`, { type: `button`, class: `chip` + (elWahl === e ? ` on` : ``), "aria-pressed": elWahl === e, onClick: () => setElWahl(e), children: e }, e)) })] }),
    helden.length > 0 && jsx(`div`, { class: `chips`, style: `margin-top:8px`, children: helden.map((i) => jsx(`button`, { type: `button`, class: `chip` + (auf.includes(i) ? ` on` : ``), "aria-pressed": auf.includes(i), onClick: () => setAuf(auf.includes(i) ? auf.filter((x) => x !== i) : [...auf, i]), children: mit[i].held || `?` }, i)) }),
    wk.abstand && auf.map((i) => jsx(`label`, { class: `row`, style: `gap:8px;align-items:center;margin-top:8px`, children: [
      jsx(`span`, { class: `grow`, children: `${mit[i]?.held}: Abstand vom Zentrum` }),
      jsx(`select`, { class: `f`, style: `width:auto`, value: schritt[i] ?? 1, onChange: (e) => { let n = Number(e.target.value); setSchritt((x) => ({ ...x, [i]: n })); }, children: wk.abstand.filter((x) => x.tp > 0).map((x) => jsx(`option`, { value: x.schritt, children: `${x.schritt} Schritt: ${x.tp} TP` }, x.schritt)) }),
    ] }, i)),
    jsx(`div`, { class: `row`, style: `margin-top:10px;gap:8px;flex-wrap:wrap`, children: [
      wk.schaden && jsx(`button`, { class: `btn`, disabled: !auf.length || weg.includes(`s`), onClick: () => schicken((i) => (tpFuer(i) > 0 ? { art: `schaden`, tp: tpFuer(i), tpA: wk.schaden.tpA, rs: wk.schaden.rs, zone: -1, ...(/^Fulminictus/.test(name) ? { keineWunde: !0 } : {}), ...(wk.element ? { element: wk.element, p: wk.p } : {}) } : null), `s`), children: weg.includes(`s`) ? mz(`Schaden ✓`) : `Schaden senden` }),
      hatMods && wk.selbst && selbstKnopf(!1),
      hatMods && jsx(`button`, { class: `btn` + (wk.schaden || wk.selbst ? ` ton` : ``), disabled: !auf.length || weg.includes(`e`), onClick: () => schicken((i) => { let w = gegnerZauberWerte(wk, wk.schaden ? tpFuer(i) : 0); return Object.keys(w.mods).length || Object.keys(wk.mehr).length ? { art: `zustand`, name, zart: `Sonstiges`, eff: { mods: w.mods, ...wk.mehr, ...w.eff } } : null; }, `e`), children: weg.includes(`e`) ? mz(`Wirkung ✓`) : `Wirkung senden` }),
      hatMods && !wk.schaden && !wk.selbst && selbstKnopf(!0),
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
    gegenMr = (n) => /\+MR/i.test(zauberDaten.get(n)?.notiz ?? ``),
    // Kosten, die erst mit dem Schaden feststehen, rechnet die App nach dem Wurf
    offenKosten = (n) => kostenOhneErfolg(n, 1) != null,
    aspVon = (n) => (kostenMehrere(n, 1)?.asp ?? 0) || (offenKosten(n) ? 0 : Number.parseInt(String(zauberDaten.get(n)?.kosten ?? ``).match(/\d+/)?.[0]) || 0),
    [mr, setMr] = useState(gegenMr(liste[0]?.kat)),
    [kosten, setKosten] = useState(aspVon(liste[0]?.kat)),
    [erg, setErg] = useState(null),
    z = zauberDaten.get(name),
    probe = z?.probe ?? [],
    fehlt = probe.filter((p) => !(eig[p] > 0)),
    zielMr = mit?.[ziel]?.mr ?? null,
    asp = g.asp ?? (Number.parseInt(gegnerWesen(g)?.asp) || 0),
    anzMax = wirkungAnzahlMax(name, zfw),
    [anzW, setAnz] = useState(null),
    // Faxius: im Schnitt 3,5 AsP je Würfel, mehr als vorhanden geht nicht
    anz = anzMax ? Math.min(anzMax, anzW ?? (asp > 0 ? Math.max(1, Math.floor(asp / 3.5)) : anzMax)) : null,
    kr = partyDaten.value?.kampf?.kr || 1,
    akt = Math.max(1, zauberAktionen(z?.zd)),
    ende = kr + Math.ceil(akt / 2) - 1,
    laeuft = g.zaubert,
    waehle = (n, w) => (setAnz(null), setName(n), w != null && setZfw(w), setErg(null), setMr(gegenMr(n)), setKosten(aspVon(n))),
    wuerfeln = () => {
      let s = new RechenSchritte(),
        m = mod + (mr && zielMr ? Math.max(0, zielMr) : 0);
      s.z(`Zauberfertigkeitswert (ZfW)`, zfw);
      mr && zielMr > 0 && s.z(`Magieresistenz ${mit[ziel].held}`, `+${zielMr}`);
      mod && s.z(mod > 0 ? `Erschwernis` : `Erleichterung`, mod > 0 ? `+${mod}` : mod);
      let r = probe3W20(probe, probe.map((p) => eig[p]), zfw, m, s, Math.random);
      let wk = r.ok ? gegnerZauberWirkung(name, r.tap, zfw, anz) : null,
        voll = offenKosten(name) ? (r.ok ? wk.kosten?.asp : kostenOhneErfolg(name, zfw, anz)) ?? 0 : kosten,
        weg = r.ok ? voll : Math.round(voll / 2),
        lang = r.ok && ende > kr;
      weg > 0 && s.z(`AsP-Kosten${r.ok ? `` : ` (misslungen: die Hälfte)`}`, `−${weg}`);
      r.ok && wk.kosten?.lep && s.z(`LeP-Kosten`, `−${wk.kosten.lep}`);
      setErg({ titel: `${g.name}: ${name}`, ok: r.ok, text: `${r.text}${weg > 0 ? ` – ${weg} AsP` : ``}${lang ? ` – wirkt am Ende von KR ${ende}` : ``}`, wuerfel: r.wu.map((w, i) => ({ w, eig: probe[i] })), schritte: s.schritte, punkte: r.tap, wk, lang });
      // Aktionen, AsP und ein laufender Zauber in einem Schritt, sonst überschreibt einer den anderen
      gegnerAendern(id, (x) => {
        let a = { ...gegnerAktionen(x, kr) };
        a.at = (a.at || 0) + 1;
        (r.ok ? akt : Math.ceil(akt / 2)) > 1 && (a.pa = (a.pa || 0) + 1);
        return JSON.parse(JSON.stringify({ ...x, akt: a, asp: asp > 0 ? Math.max(0, asp - weg) : x.asp, ...(r.ok && wk.kosten?.lep ? { lep: (x.lep ?? x.lepMax ?? 0) - wk.kosten.lep } : {}), zaubert: lang ? { n: name, akt, kr: ende, wk, ziel: ziel ?? null } : null }));
      }).catch(meldeFehler);
    };
  if (laeuft && !erg)
    return jsx(Fragment, { children: [
      jsx(`div`, { class: `hinweis`, style: `margin-top:10px`, children: kr >= laeuft.kr ? `${laeuft.n} ist fertig und wirkt am Ende dieser Kampfrunde.` : `${g.name} zaubert ${laeuft.n} und ist in KR ${laeuft.kr} fertig (jetzt KR ${kr}). Ein Treffer kann ihn stören: Selbstbeherrschung (WdZ S. 14).` }),
      kr >= laeuft.kr && jsx(GegnerZauberFolge, { laufend: !0, id, g, name: laeuft.n, wk: { mehr: {}, roh: {}, ...laeuft.wk }, mit, ziel: mit?.[laeuft.ziel] ? laeuft.ziel : null }),
      kr >= laeuft.kr && sendeKnoepfe({ name: laeuft.n, text: `${g.name}: ${laeuft.n}` }),
      jsx(`button`, { class: `btn ton`, style: `margin-top:12px`, onClick: () => gegnerAendern(id, (x) => ({ ...x, zaubert: null })).catch(meldeFehler), children: kr >= laeuft.kr ? `Erledigt` : `Zauber abbrechen` }),
    ] });
  return jsx(Fragment, { children: [
    liste.length > 0 && jsx(`div`, { class: `chips`, style: `margin-top:10px`, children: liste.map((q) => jsx(`button`, { type: `button`, class: `chip` + (q.kat && q.kat === name ? ` on` : ``), disabled: !q.kat, onClick: () => waehle(q.kat, q.zfw), children: `${q.n} ${q.zfw}` }, q.n)) }),
    jsx(`label`, { class: `fl`, children: liste.length ? `Anderer Zauber` : `Zauber` }),
    jsx(`input`, { class: `f`, list: `gegner-zauber`, value: name, placeholder: `z. B. Ignifaxius`, onInput: (e) => setName(e.target.value), onChange: (e) => { let q = zauberFinden(e.target.value); q && waehle(q.name); } }),
    jsx(`datalist`, { id: `gegner-zauber`, children: [...zauberDaten.keys()].map((n) => jsx(`option`, { value: n }, n)) }),
    !liste.length && jsx(`div`, { class: `small muted`, style: `margin-top:4px`, children: `Zu diesem Wesen nennt das Bestiarium keine einzelnen Zauber mit Wert.` }),
    z && !erg && jsx(Fragment, { children: [
      jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: [`Probe ${probe.join(`/`)}`, `Kosten ${z.kosten}${/AsP/.test(z.kosten) ? `` : ` AsP`}`, z.wirkung].filter(Boolean).join(` · `) }),
      jsx(Q, { l: `ZfW`, v: zfw, set: setZfw, min: 0, max: 30 }),
      [...new Set(probe)].filter((p) => EIGENSCHAFTEN.includes(p)).map((p) => jsx(Q, { l: bekannt[p] ? p : `${p} (nicht im Bestiarium, bitte festlegen)`, v: eig[p] ?? 0, set: (v) => setEig({ ...eig, [p]: v }), min: 0, max: 40 }, p)),
      zielwahl,
      ziel && zielMr != null && jsx(Wl, { t: `Magieresistenz abziehen`, s: `MR ${zielMr} von ${mit[ziel].held}`, children: jsx(SchalterFeld, { checked: mr, onChange: setMr, label: `MR abziehen` }) }),
      anzMax > 0 && jsx(Q, { l: /faxius/i.test(name) ? `Schadenswürfel (W6)` : `Eingesetzte AsP`, v: anz, set: setAnz, min: 1, max: anzMax }),
      offenKosten(name) && jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: `Die AsP-Kosten stehen erst mit dem Schaden fest und werden dann abgezogen${asp > 0 ? ` (vorhanden ${asp})` : ``}.` }),
      ende > kr && jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: `Zauberdauer ${akt} Aktionen: wirkt am Ende von KR ${ende}.` }),
      asp > 0 && !offenKosten(name) && jsx(Q, { l: `AsP-Kosten (vorhanden ${asp})`, v: kosten, set: setKosten, min: 0, max: 200 }),
      jsx(ModWahl, { value: mod, onChange: setMod }),
      jsx(`button`, { class: `btn block`, style: `margin-top:14px`, disabled: fehlt.length > 0, onClick: wuerfeln, children: fehlt.length ? `Erst ${[...new Set(fehlt)].join(`, `)} festlegen` : `Zauberprobe würfeln` }),
    ] }),
    erg && jsx(Fragment, { children: [
      jsx(WurfErgebnis, { e: erg }),
      erg.ok && z?.wirkung && jsx(`div`, { class: `small`, style: `margin-top:8px`, children: z.wirkung }),
      erg.ok && erg.wk && !erg.lang && jsx(GegnerZauberFolge, { id, g, name, wk: erg.wk, mit, ziel }),
      erg.ok && !erg.lang && jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: `Von Hand an ${mit?.[ziel]?.held ?? `alle Helden`} senden:` }),
      erg.ok && !erg.lang && sendeKnoepfe({ name, text: `${g.name}: ${name}` }),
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

/** 1.160: Proben nach einem elementaren Gegnerzauber (LC S. 123) */
function ElementProben({ h }) {
  let x = h?.kampf?.kr?.elem?.[0],
    [eig, setEig] = useState(`KK`);
  if (!x) return null;
  let q = x.proben[0],
    weiter = (e, erledigt) => {
      let l = e.kampf.kr.elem ?? [], y = l[0];
      if (!y) return;
      erledigt === `humus` ? delete y.humus : (y.proben = y.proben.slice(1));
      y.proben.length || y.humus || (e.kampf.kr.elem = l.slice(1));
    },
    // die längere Dauer gilt; mehrere Humus-Treffer stehen nebeneinander
    effekt = (e, neu) => { let alt = (e.kampf.effekte ?? []).find((z) => z.name === neu.name && neu.kampfunf); e.kampf.effekte = [...(e.kampf.effekte ?? []).filter((z) => z !== alt), { id: neueId(), ...neu, rest: Math.max(neu.rest, alt?.rest ?? 0) }]; },
    wuerfeln = () => {
      let erg = eigenschaftsProbe(h, heldWerte.value, q.eig, { mod: q.mod, sf: {} }),
        folge = erg.ok ? `` : q.boden ? `am Boden${q.schritt ? `, ${q.schritt} Schritt weggeschleudert` : ``}` : `${q.rest} KR kampfunfähig, AuP −${x.sp}`;
      letzterWurf.value = erg;
      heldAendern((e) => {
        if (!erg.ok && q.boden) e.kampf.ks.pos = `liegend`;
        else if (!erg.ok) (effekt(e, { name: `Wasser in der Lunge`, rest: q.rest, einheit: `KR`, mods: {}, kampfunf: !0 }), x.sp > 0 && J(e, `aup`, -x.sp, !0));
        weiter(e, `probe`);
      }, { art: `Kampf`, text: `${x.n}: ${q.eig}-Probe ${q.mod ? `+${q.mod} ` : ``}${erg.ok ? `gelungen` : `misslungen – ${folge}`}` });
      zeigeMeldung(`${q.eig}-Probe ${erg.ok ? `gelungen: keine Folge` : `misslungen: ${folge}`}`, !1);
    };
  return jsx(Abfrage, {
    art: `treffer`,
    titel: q ? `${q.eig}-Probe${q.mod ? ` +${q.mod}` : ``}` : `Eigenschaft geschwächt`,
    text: q ? `${x.n}: ${q.boden ? `Misslingt sie, liegst du am Boden${q.schritt ? ` und wirst ${q.schritt} Schritt weggeschleudert` : ``}. Aufstehen kostet eine Aktion.` : `Misslingt sie, hast du Wasser in der Lunge: ${q.rest} KR kampfunfähig und ${x.sp} AuP weniger.`}` : `${x.n}: ${x.humus.w} auf eine körperliche Eigenschaft für ${x.humus.sr} SR. Welche, entscheidet der Meister.`,
    children: q
      ? jsx(`div`, { class: `row angriff-knoepfe`, children: [
          jsx(`button`, { type: `button`, class: `btn`, onClick: wuerfeln, children: `Würfeln` }),
          jsx(`button`, { type: `button`, class: `btn ton`, onClick: () => heldAendern((e) => weiter(e, `probe`), { art: `Kampf`, text: `${x.n}: ${q.eig}-Probe entfällt` }), children: `Entfällt` }),
        ] })
      : jsx(Fragment, { children: [
          jsx(`div`, { class: `chips`, style: `margin:8px 0`, children: [`GE`, `FF`, `KO`, `KK`].map((e) => jsx(`button`, { type: `button`, class: `chip` + (eig === e ? ` on` : ``), "aria-pressed": eig === e, onClick: () => setEig(e), children: e }, e)) }),
          jsx(`button`, { type: `button`, class: `btn`, onClick: () => heldAendern((e) => (effekt(e, { name: `${x.n} (Humus)`, rest: x.humus.sr, einheit: `SR`, mods: { [eig]: x.humus.w } }), weiter(e, `humus`)), { art: `Kampf`, text: `${x.n}: ${eig} ${x.humus.w} für ${x.humus.sr} SR` }), children: `Übernehmen` }),
        ] }),
  });
}
/** Beim Spieler: Angriffe der Gegner, Treffer und eigene Angriffe, die noch auf etwas warten. */
function KampfAbfragen() {
  let s = partySitzung.value,
    h = aktHeld.value,
    [offen, setOffen] = useState(null),
    [wehr, setWehr] = useState(null),
    [lokal, setLokal] = useState({}),
    k = partyDaten.value?.kampf,
    // nur im laufenden Kampf, sonst bliebe die Meldung nach dem Ende stehen
    spieler = !!s && s.rolle !== `meister` && !!s.heldId && !!k?.aktiv,
    richtig = h?.id === s?.heldId,
    // eine ohne Netz gewürfelte Abwehr gilt sofort und wird nachgereicht
    alle = Object.entries((spieler && partyDaten.value?.aktionen?.[s.heldId]) || {}).filter(([id, a]) => !ausgeblendet.value[id] && !istErledigt(h, id) && ((a?.art === `angriff` && !angriffAlt(a, k)) || a?.art === `schaden` || (a?.art === `heldAngriff` && !a.zauber && !a.schaden && id !== fensterAngriff.value))).sort((x, y) => x[1].t - y[1].t).map(([id, a]) => [id, a.abwehr || !lokal[id] ? a : { ...a, abwehr: lokal[id] }]),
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
    antwort = (id, w) => {
      let x = { ...w, t: Date.now() };
      setLokal((l) => ({ ...l, [id]: x }));
      partyDaten.value?.aktionen?.[s.heldId]?.[id]?.art === `angriff` && sicherSenden(`${pfad(id)}/abwehr`, x);
    },
    weg = (id) => partyServer.value.setzen(s.code, pfad(id), null).catch(meldeFehler),
    probe = (id, a, art) => {
      // 1.157.1: zu Pferd weicht das Reittier aus (Reiten-Probe), die Antwort geht wie sonst an den Meister
      if (art === `AW` && h.kampf.reitet && regelAn(h, `Pferd`)) {
        if (!h.talente.Reiten) return zeigeMeldung(`Talent Reiten ist nicht eingetragen.`, !1);
        let x = reitAusweichen(h, heldWerte.value, 4);
        return ((letzterWurf.value = x), heldAendern((t) => aktionNehmen(t, `pa`), { art: `Reiten`, text: `Ausweichen zu Pferd: ${x.text}` }), antwort(id, { art: `AW`, ok: !!x.ok, text: `Ausweichen zu Pferd: ${x.text}`.slice(0, 160) }));
      }
      setOffen({ id, anf: { art, wahl: art === `PA` ? gefuehrteWaffe(h) : null, angriff: { von: a.von, mod: a.finte || 0, halb: !!a.halb, fern: !!a.fern, wurfwaffe: !!a.wurfwaffe, gid: a.gid, rest: a.rest, ini: a.ini, plus: a.plus || 0, fertig: (r, _a, gegen) => antwort(id, { art, ok: !!r.ok && !r.meld?.gegenhalten, ...(gegen ? { gegen } : {}), text: `${r.text}`.slice(0, 160) }) } } });
    },
    beglWehr = (id, a) => {
      let b = (h.begleiter ?? []).find((x) => x.id === a.begl),
        r = b && gegnerAbwehr(begleiterGegner(b), { mod: a.finte || 0, halb: !!a.halb, le: leRegel(), hohe: partyRegel(`HoheINI`), glueck: partyRegel(`Glueck`) });
      if (!r) return antwort(id, { art: `keine`, ok: !1, text: `keine Abwehr` });
      (setWehr(r), (letzterWurf.value = r), antwort(id, { art: `PA`, ok: !!r.ok, text: `Parade: ${r.text}`.slice(0, 160) }));
    },
    schaden = (id, a) => {
      let w = a.wurf,
        erg = { ...w.erg, wuerfel: w.erg.wuerfel ?? [], schritte: [] };
      if (w.begl) return void (beglOffen.value = { id: w.begl, nr: w.nr ?? 0, wieder: { id, name: a.zielName, plus: w.plus || 0, erg } });
      setOffen({ id, anf: { art: w.art, wahl: w.wahl ?? null, wieder: { id, name: a.zielName, erg, halbiert: !!w.halbiert } } });
    },
    // Was gerade eine Antwort braucht: erst die Abwehr, dann der eigene Schaden, dann das Würfeln des Schadens
    frage = [...alle.filter(([, a]) => a.art === `angriff` && !a.abwehr && !a.ohneAbwehr && a.von), ...alle.filter(([, a]) => a.art === `schaden`), ...alle.filter(([, a]) => a.art === `heldAngriff` && a.wurf?.erg?.schaden && !a.schaden && (a.ohneAbwehr || (a.abwehr && !a.abwehr.ok))), ...alle.filter(([, a]) => a.art === `heldAngriff` && a.wurf?.begl && !a.schaden && a.abwehr && !a.abwehr.ok)],
    [id, a] = frage[0] ?? [],
    mehr = frage.length > 1 ? `Danach ${frage.length === 2 ? `noch eine weitere Abfrage` : `noch ${frage.length - 1} weitere Abfragen`}.` : ``,
    stand = alle.filter(([x, q]) => q.abwehr?.ok || (q.art === `angriff` && (q.abwehr || q.ohneAbwehr)) || (q.art === `heldAngriff` && !q.abwehr && !q.ohneAbwehr)),
    // 1.155: Größe und Geschosse schränken die Parade ein (WdS S. 98, 111)
    schild = h?.kampf?.neben === `Schild`,
    gegenSf = !!h?.sf?.Gegenhalten,
    paWarum = a?.gross === -1 ? `Winziger Gegner: nur Ausweichen möglich.` : a?.fern ? (schild ? `` : `Geschosse wehrt nur ein Schild ab.`) : a?.gross === 2 ? (gegenSf ? `` : `Sehr großer Gegner: keine Parade möglich.`) : a?.gross === 1 ? (schild || gegenSf ? `` : `Großer Gegner: nur Schild oder Ausweichen.`) : ``,
    knopf = (text, onClick, ton) => jsx(`button`, { type: `button`, class: `btn` + (ton ? ` ton` : ``), onClick, children: text });
  return jsx(Fragment, { children: [
    jsx(Sheet, { open: !!wehr, onClose: () => setWehr(null), children: wehr && [jsx(`h3`, { children: wehr.titel }), jsx(WurfErgebnis, { e: wehr }), jsx(`button`, { class: `btn block`, style: `margin-top:12px`, onClick: () => setWehr(null), children: `Fertig` })] }),
    // Fenster liegen außerhalb des Stapels, sonst verdeckt sie die Navigation
    jsx(`div`, { class: `kampf-abfragen`, children: [
    richtig && jsx(ZauberFertig, { h }),
    richtig && jsx(ElementProben, { h }),
    a?.art === `angriff` && jsx(Abfrage, {
      titel: `${a.von} greift ${a.beglName ?? `dich`} an: ${a.n}`,
      text: [a.halb ? `${a.krit ? `Kritischer Treffer` : `Glückliche Attacke`}: Abwehr nur mit halbem Wert.` : a.begl ? `Die Attacke sitzt.` : `Die Attacke sitzt. Wehrst du sie ab?`, a.finte > 0 && `${a.bind ? (a.finte > a.bind ? `Waffe gebunden und Finte` : `Deine Waffe ist gebunden`) : `Finte`}: Abwehr +${a.finte}.`, !a.begl && paWarum, !richtig && `Wechsle zu deinem Party-Helden, um zu antworten.`, mehr].filter(Boolean).join(` `),
      children: richtig && jsx(`div`, { class: `row angriff-knoepfe`, children: [
        a.begl && !a.fern && (h.begleiter ?? []).some((x) => x.id === a.begl && Number(x.pa) > 0) && knopf(`Parade`, () => beglWehr(id, a)),
        !a.begl && !paWarum && (gefuehrteWaffe(h)?.typ !== `fk` || schild) && knopf(`Parade`, () => probe(id, a, `PA`)),
        !a.begl && knopf(`Ausweichen`, () => probe(id, a, `AW`), !paWarum && (gefuehrteWaffe(h)?.typ !== `fk` || schild)),
        jsx(`button`, { type: `button`, class: `btn txt`, onClick: () => antwort(id, { art: `keine`, ok: !1, text: `keine Abwehr` }), children: `Keine Abwehr` }),
      ] }),
    }, id),
    a?.art === `schaden` && jsx(Abfrage, {
      art: `meister-post`,
      titel: `${a.beglName ? `${a.beglName}: ` : ``}Treffer: ${a.tp} ${a.tpA ? `TP(A)` : `TP`}${a.zone >= 0 ? ` · ${ZONEN[a.zone]}` : ``}`,
      text: [a.text, a.rs ? `Dein Rüstungsschutz wird abgezogen.` : `Ohne Rüstungsschutz.`, !richtig && `Wechsle zu deinem Party-Helden, um zu antworten.`, mehr].filter(Boolean).join(` · `),
      children: richtig && jsx(`div`, { class: `row angriff-knoepfe`, children: [
        knopf(`Übernehmen`, () => { try { trefferNehmen(h, a, id); weg(id); } catch (e) { meldeFehler(e); } }),
        knopf(`Verwerfen`, () => confirm(`Treffer verwerfen? Der Meister erfährt davon.`) && sicherSenden(pfad(id), { art: `verworfen`, von: h.name, text: `${a.tp} ${a.tpA ? `TP(A)` : `TP`}: ${a.text || `Treffer`}`, t: Date.now() }), !0),
      ] }),
    }, id),
    a?.art === `heldAngriff` && jsx(Abfrage, {
      art: `treffer`,
      titel: `${a.wurf.begl ? a.von : `Du`} ${a.wurf.begl ? `trifft` : `triffst`} ${a.zielName}`,
      text: [`Die Attacke mit ${a.n} wurde nicht abgewehrt. Würfle den Schaden.`, !richtig && `Wechsle zu deinem Party-Helden, um zu antworten.`, mehr].filter(Boolean).join(` `),
      children: richtig && jsx(`div`, { class: `row angriff-knoepfe`, children: [knopf(`Schaden würfeln`, () => schaden(id, a)), knopf(`Kein Schaden`, () => weg(id), !0)] }),
    }, id),
    stand.map(([x, q]) => q.art === `angriff`
      ? jsx(Abfrage, { art: q.abwehr?.ok ? `ok` : `warte`, titel: `${q.von} greift ${q.beglName ?? `dich`} an: ${q.n}`, text: q.ohneAbwehr ? `${q.auto ? `Trifft automatisch` : q.iniWurf ? `Passierschlag` : `Du bist überrumpelt`}: keine Abwehr möglich. Der Meister würfelt den Schaden.` : q.abwehr.ok ? `Abgewehrt.` : `Nicht abgewehrt – der Meister würfelt den Schaden.`, children: !q.abwehr?.ok && jsx(`button`, { class: `btn txt`, style: `padding-left:0`, onClick: () => ausblenden(x), children: `Ausblenden` }) }, x)
      : jsx(Abfrage, { art: q.abwehr ? `` : `warte`, titel: `${q.von} greift ${q.zielName} an: ${q.n}`, text: q.abwehr ? `${q.zielName} wehrt den Angriff ab.` : `Warte auf die Abwehr von ${q.zielName}.`, children: !q.abwehr && jsx(`button`, { class: `btn txt`, style: `padding-left:0`, onClick: () => weg(x), children: `Angriff zurückziehen` }) }, x)),
    // solange eine Antwort fehlt, wartet auch das Zugende
    !frage.length && jsx(KampfRuf, {}),
    !frage.length && jsx(ZugBanner, {}),
    ] }),
    offen && jsx(KampfProbe, { anf: offen.anf, onClose: () => setOffen(null) }, offen.id + offen.anf.art + !!offen.anf.wieder),
  ] });
}

export { gegnerZauberWirkung, gegnerZauberWerte, KampfAbfragen, GegnerAktion, HeldAngriffRuf, effektKurz, gegnerEffekt, kampfBeenden, restText, KampfStart, KampfStartWache, OffeneAngriffe, iniFehlt, lageText };
