// 1.127: Große Meditation (WdZ S. 10, 74), Magieanalyse (WdZ S. 51f., LC S. 22) und Blutgeister (WdZ S. 172f.)
import { Fragment, aktHeld, heldAendern, heldWerte, jsx, letzterWurf, useState } from '../app.js';
import { BLUTGEISTER } from '../daten/blutgeist.js';
import { RechenSchritte, Y, eigeneReps, eigenschaftsProbe, leitEig, mitVorzeichen } from '../kern/proben.js';
import { P, runden } from '../kern/werte.js';
import { J } from '../kern/kampf.js';
import { BLUTQUELLEN, blutRitual, blutVorrat, blutZahlen, hatOpferdolch } from '../kern/blutmagie.js';
import { G, InfoI, Sheet, WurfErgebnis, kraftfokus, probe3W20, talentProbe, va } from './bausteine.js';
import { Zeile, mitTalent, nurProbe, summe } from './fallen.js';
import { Q } from './held.js';

var KUSLIK = `Halle der Metamorphosen zu Kuslik`,
  DONNERBACH = `Seminar zu Donnerbach (Nodix)`;
var asp = (h, n) => n && J(h, `asp`, -n, !0);
function genugAsp(t, n) {
  if ((t.asp ?? 0) < n) throw Error(`Dafür sind ${n} AsP nötig, vorhanden: ${t.asp ?? 0}.`);
}

// ---------- Große Meditation ----------
/** Fertigkeit für die Zusatzprobe: beste Ritualkenntnis; Elfen halber Musizieren- oder Singen-Wert. */
function meditationWert(e) {
  let rk = (e.magie?.rk ?? []).filter((r) => r.rkw !== null && r.rkw !== undefined).sort((a, b) => b.rkw - a.rkw)[0];
  if (rk && eigeneReps(e)[0] !== `Elf`) return { name: `${rk.name} (RkW)`, wert: rk.rkw };
  let l = [`Musizieren`, `Singen`].filter((n) => e.talente?.[n]).sort((a, b) => e.talente[b].taw - e.talente[a].taw)[0];
  if (eigeneReps(e)[0] === `Elf` && l) return { name: `halber TaW ${l}`, wert: runden(e.talente[l].taw / 2) };
  return rk ? { name: `${rk.name} (RkW)`, wert: rk.rkw } : null;
}
function grosseMeditation(e, t, w, n = Math.random) {
  if (!t.magiebegabt || !P(e, `Große Meditation`)) throw Error(`Die Sonderfertigkeit Große Meditation fehlt.`);
  if (e.magie.aspPerm > 0) throw Error(`Zuerst müssen die ${e.magie.aspPerm} permanent verlorenen AsP zurückgekauft werden (WdZ S. 74).`);
  let frei = e.ap.gesamt - e.ap.ausgegeben;
  if (frei < 400) throw Error(`Nicht genug AP (400 nötig, frei ${frei}).`);
  let f = meditationWert(e);
  if (!f) throw Error(`Bitte zuerst die Ritualkenntnis eintragen (Elfen: Musizieren oder Singen).`);
  let a = new RechenSchritte(),
    leit = w.leit === `CH` && P(e, `Gefäß der Sterne`) ? `CH` : leitEig(e),
    grund = runden(t.eig[leit] / 3),
    mod = 0,
    dazu = (k, v) => (a.z(k, mitVorzeichen(v)), (mod += v));
  a.z(`Leiteigenschaft ${leit} ${t.eig[leit]} / 3`, `+${grund} AsP`);
  a.z(f.name, f.wert);
  w.unruhig && dazu(`Ohne Rückzug von einem Monat`, 3);
  w.ort === `donnerbach` && dazu(DONNERBACH, -2);
  w.ort === `kuslik` && dazu(KUSLIK, -3);
  w.sonst && dazu(`Modifikator (eingegeben)`, w.sonst);
  let eig = [`MU`, leit, `CH`],
    r = probe3W20(eig, eig.map((k) => t.probe[k]), f.wert, mod, a, n),
    plus = grund + (r.ok ? 1 : 0);
  a.z(`Zusatzpunkt bei gelungener Probe`, r.ok ? `+1` : `0`);
  a.z(`= dauerhafter Gewinn`, `+${plus} AsP`);
  return {
    erg: { titel: `Große Meditation (${eig.join(`/`)})`, ok: !0, text: `Große Meditation: AsP-Grundvorrat dauerhaft +${plus} (${leit}/3 = ${grund}${r.ok ? `, Probe gelungen +1` : `, Probe misslungen`}); 400 AP`, wuerfel: r.wu.map((x, i) => ({ w: x, eig: eig[i] })), schritte: a.schritte },
    plus,
    aenderung: (h) => {
      h.magie.grosseMed = (h.magie.grosseMed ?? 0) + plus;
      h.magie.grosseMedZahl = (h.magie.grosseMedZahl ?? 0) + 1;
      h.ap.ausgegeben += 400;
    },
  };
}
function GrosseMeditation({ open, onClose }) {
  let e = aktHeld.value, t = heldWerte.value,
    [w, setW] = useState({ leit: ``, unruhig: !1, ort: ``, sonst: 0 }),
    [erg, setErg] = useState(null), [msg, setMsg] = useState(``),
    s = (k) => (v) => setW({ ...w, [k]: v });
  if (!open) return null;
  let f = meditationWert(e), n = e.magie.grosseMedZahl ?? 0;
  return jsx(Sheet, { open: !0, onClose: () => (setErg(null), setMsg(``), onClose()), children: [
    jsx(`h3`, { children: [`Große Meditation`, jsx(InfoI, { text: `Hebt den AsP-Grundvorrat dauerhaft um Leiteigenschaft/3, bei gelungener Probe um 1 mehr. Kostet 400 AP. Zwischen zwei Meditationen liegen ein Jahr und ein Tag (WdZ S. 74).` })] }),
    n > 0 && jsx(`div`, { class: `small muted`, children: `Bisher ${n}-mal, zusammen +${e.magie.grosseMed} AsP. Nächste frühestens nach einem Jahr und einem Tag.` }),
    erg ? jsx(Fragment, { children: [jsx(WurfErgebnis, { e: erg }), jsx(`button`, { class: `btn block`, style: `margin-top:14px`, onClick: () => (setErg(null), onClose()), children: `Fertig` })] })
      : jsx(Fragment, { children: [
        jsx(`div`, { class: `small`, style: `margin-top:8px`, children: f ? `${f.name}: ${f.wert} · freie AP: ${e.ap.gesamt - e.ap.ausgegeben}` : `Ritualkenntnis fehlt.` }),
        P(e, `Gefäß der Sterne`) && jsx(Fragment, { children: [jsx(`label`, { class: `fl`, children: `Leiteigenschaft` }), jsx(G, { value: w.leit, options: [[``, leitEig(e)], [`CH`, `CH (Gefäß der Sterne)`]], onChange: s(`leit`) })] }),
        jsx(`label`, { class: `fl`, children: `Besonderer Ort` }),
        jsx(G, { value: w.ort, options: [[``, `keiner`], [`donnerbach`, `Donnerbach −2`], [`kuslik`, `Kuslik −3`]], onChange: s(`ort`) }),
        jsx(Zeile, { t: `Ohne Rückzug von einem Monat`, s: `Probe +3`, an: w.unruhig, set: s(`unruhig`) }),
        jsx(Q, { l: `Weiterer Modifikator`, v: w.sonst, set: s(`sonst`), min: -20, max: 20 }),
        msg && jsx(`div`, { class: `hinweis`, children: msg }),
        jsx(`button`, { class: `btn block`, style: `margin-top:14px`, onClick: () => {
          setMsg(``);
          try {
            let r = grosseMeditation(e, t, w);
            (setErg(r.erg), (letzterWurf.value = r.erg), heldAendern(r.aenderung, { art: `Steigerung`, text: r.erg.text }));
          } catch (x) { setMsg(x.message); }
        }, children: `Meditieren (400 AP)` }),
      ] }),
  ] });
}

// ---------- Magieanalyse ----------
var ANALYSE_STUFEN = {
  artefakt: [[0, `Offensichtliches: bindender Spruch und seine Repräsentation, klar überwiegendes Merkmal`], [4, `Deutliches: alle Repräsentationen, Ladungen, Zahl der Zauber und pAsP (bis zur Höhe der ZfP*), Okkupation`], [8, `Detailliertes: alle Merkmale, genaue Zahl der Zauber und pAsP, Stapel und Ladungen`], [13, `Verborgenes: jeder Zauber einzeln, Stärke, Auslöser, Nebeneffekte`], [19, `Vollständig entschlüsselt: Kenntnisstand des Herstellers`]],
  zauber: [[1, `Merkmale und Repräsentation, Klasse eines Wesens`], [4, `Einzelheiten wie die Restdauer, genaue Art eines Wesens, getarnte Zauberer`], [7, `Verstecktes, Varianten, Fähigkeiten eines Wesens`], [8, `Signatur des Erschaffers (mit passender SF)`]],
  elixier: [[0, `Art des Mittels, wenn die Rezeptur bekannt ist`], [7, `auch die Qualität`]],
};
var stufen = (art, zfp) => ANALYSE_STUFEN[art].filter(([n]) => zfp >= n).map((x) => x[1]);
function analyseMods(e, w) {
  let z = [], d = (k, v) => v && z.push([k, v]),
    zfw = e.zauber?.[w.weg === `oculus` ? `Oculus Astralis` : `Analys Arcanstruktur`]?.zfw ?? 0;
  d(`Vorbereitung (${w.vor} ZfP*, je 2: −1)`, -Math.min(Math.max(0, zfw), Math.floor(w.vor / 2)));
  if (w.art === `artefakt`) {
    let mk = e.talente?.Magiekunde?.taw ?? 0;
    d(`Magiekunde ${mk} (je 3 über 7)`, -Math.floor(Math.max(0, mk - 7) / 3));
    d(`Permanente AsP im Artefakt`, w.pasp);
    d(`Erschwernis der Erschaffung (je 2)`, Math.floor(w.schaff / 2));
    d(`ARCANOVI-ZfP* (je 5)`, Math.floor(w.arc / 5));
    w.fremd && d(`Fremde Repräsentation`, 2);
    d(`Besondere Komplexität`, w.komplex);
    w.missl && d(`Artefakt misslungen`, 3);
  } else if (w.art === `elixier`) d(`Analyse-Schwierigkeit`, w.elix);
  else (d(`Fremde Repräsentation`, w.fremdZ), w.rest && d(`Nur noch Reststrahlung`, 7));
  d(`Tarnzauber (ZfP*)`, w.tarn);
  w.kuslik && d(KUSLIK, -3);
  d(`Modifikator (eingegeben)`, w.sonst);
  return z;
}
var halbeStd = (n) => (n === 1 ? `einer halben Stunde` : `${n} halben Stunden`);
function anhaengen(titel, a, r, text) {
  return { ...r, titel, schritte: [...a.schritte, ...r.schritte], text };
}
/** Eine Analyse-Probe. stand = laufende Analyse oder null; liefert {erg, stand, kosten}. */
function analyseSchritt(e, t, w, stand, n = Math.random) {
  let oc = w.weg === `oculus`, spruch = oc ? `Oculus Astralis` : `Analys Arcanstruktur`;
  if (!e.zauber?.[spruch]) throw Error(`${spruch} ist nicht gelernt.`);
  if (oc && !e.talente?.Magiekunde) throw Error(`Das Talent Magiekunde ist nicht aktiviert.`);
  let a = new RechenSchritte(), z = analyseMods(e, w), wu = [],
    preis = (g) => { let k = kraftfokus(e, { asp: g, zeilen: [] }); return k.asp; },
    std = stand ? stand.std + 1 : 0,
    kosten = stand ? (oc ? 18 : 3) : preis(oc ? 11 : 6), oz = stand?.oz ?? 0;
  genugAsp(t, kosten);
  if (stand) {
    let sb = talentProbe(e.talente.Selbstbeherrschung ? e : mitTalent(e, `Selbstbeherrschung`, 0), t, `Selbstbeherrschung`, { mod: std, sf: {} }, n);
    wu.push(...sb.wuerfel);
    a.z(`Selbstbeherrschung ${mitVorzeichen(std)} (halbe Stunden)`, sb.ok ? `gelungen` : `misslungen`);
    if (!sb.ok) return { erg: anhaengen(`Magieanalyse`, a, sb, `Konzentration verloren nach ${halbeStd(std)}: Die Analyse endet mit ${stand.zfp} ZfP*.`), stand: { ...stand, std, ende: !0 }, kosten };
  }
  let r, neu = 0;
  if (!oc || !stand) {
    for (let [k, v] of z) a.z(k, mitVorzeichen(v));
    r = nurProbe(va(e, t, spruch, { mod: summe(z) }, n));
    wu.push(...r.wuerfel);
    oc ? (oz = r.ok ? r.punkte : 0) : (neu = r.ok ? r.punkte : 0);
  }
  if (oc && (!r || r.ok)) {
    // OCULUS: Sinnenschärfe höchstens in Höhe der ZfP*, danach Magiekunde höchstens in Höhe dieser TaP*
    let s0 = e.talente.Sinnenschärfe?.taw ?? 0, s1 = Math.min(s0, oz);
    s1 < s0 && a.z(`Sinnenschärfe höchstens ZfP* des Oculus`, `${s0} → ${s1}`);
    let s = talentProbe(mitTalent(e, `Sinnenschärfe`, s1), t, `Sinnenschärfe`, { mod: 0, sf: {} }, n);
    a.z(`Sinnenschärfe`, s.ok ? `${s.punkte} TaP*` : `misslungen`);
    wu.push(...s.wuerfel);
    if (!s.ok) r = s;
    else {
      let m0 = e.talente.Magiekunde.taw, m1 = Math.min(m0, s.punkte);
      m1 < m0 && a.z(`Magiekunde höchstens TaP* der Sinnenschärfe`, `${m0} → ${m1}`);
      r = talentProbe(mitTalent(e, `Magiekunde`, m1), t, `Magiekunde`, { mod: 0, spez: /analyse/i.test(String(e.talente.Magiekunde.spez ?? ``)), sf: {} }, n);
      wu.push(...r.wuerfel);
      neu = r.ok ? r.punkte : 0;
    }
  }
  let zfp = (stand?.zfp ?? 0) + neu, ende = !r.ok;
  a.z(`Gesammelt`, `${zfp} ${oc ? `TaP*` : `ZfP*`}`);
  !stand && !r.ok && !oc && (kosten = Math.ceil(kosten / 2));
  a.z(`Kosten`, `${kosten} AsP`);
  let erg = anhaengen(`Magieanalyse${stand ? ` (halbe Stunde ${std})` : ``}`, a, r, `${r.ok ? `Gelungen: +${neu}, zusammen ${zfp}` : `Misslungen: Die Analyse endet mit ${zfp}`} ${oc ? `TaP*` : `ZfP*`}`);
  erg.wuerfel = wu;
  return { erg, stand: !stand && !r.ok ? { zfp: 0, std: 0, oz, ende: !0, nichts: !0 } : { zfp, std, oz, ende }, kosten };
}
var ANALYSE_NEU = { weg: `analys`, art: `artefakt`, vor: 0, pasp: 1, schaff: 0, arc: 7, fremd: !1, fremdZ: 0, komplex: 0, missl: !1, elix: 5, rest: !1, tarn: 0, kuslik: !1, sonst: 0, odem: 0 };
function MagieAnalyse({ open, onClose }) {
  let e = aktHeld.value, t = heldWerte.value, lauf = e?.magie?.analyse ?? null,
    [w, setW] = useState(() => ({ ...ANALYSE_NEU, ...(lauf?.w ?? {}) })),
    [erg, setErg] = useState(null), [msg, setMsg] = useState(``),
    s = (k) => (v) => setW({ ...w, [k]: v });
  if (!open) return null;
  let z = analyseMods(e, w), aktiv = lauf && !lauf.ende, einheit = w.weg === `oculus` ? `TaP*` : `ZfP*`,
    zeige = (x) => (setErg(x), (letzterWurf.value = x)),
    wuerfeln = () => {
      setMsg(``);
      try {
        let r = analyseSchritt(e, t, w, aktiv ? lauf : null);
        (zeige(r.erg), heldAendern((h) => { (asp(h, r.kosten), (h.magie.analyse = { ...r.stand, w })); }, { art: `Zauber`, text: `${r.erg.titel}: ${r.erg.text} · −${r.kosten} AsP` }));
      } catch (x) { setMsg(x.message); }
    };
  return jsx(Sheet, { open: !0, onClose: () => (setErg(null), setMsg(``), onClose()), children: [
    jsx(`h3`, { children: [`Magieanalyse`, jsx(InfoI, { text: `Erste Probe nach einer Spielrunde, danach je halbe Stunde Selbstbeherrschung und eine weitere Probe. Die Punkte werden gesammelt, bis eine Probe misslingt (WdZ S. 51f., LC S. 22).` })] }),
    aktiv || (lauf && erg)
      ? jsx(Fragment, { children: [
        erg && jsx(WurfErgebnis, { e: erg }),
        jsx(`div`, { class: `hinweis`, children: [jsx(`b`, { children: `${lauf.zfp} ${einheit} ${lauf.std ? `nach ${halbeStd(lauf.std)}` : `nach der ersten Spielrunde`}${lauf.ende ? `, beendet` : ``}` }), ...(lauf.nichts ? [] : stufen(w.art, lauf.zfp).map((x) => jsx(`div`, { style: `margin-top:4px`, children: x }, x)))] }),
        msg && jsx(`div`, { class: `hinweis`, children: msg }),
        aktiv && jsx(`button`, { class: `btn block`, style: `margin-top:12px`, onClick: wuerfeln, children: `Weitere halbe Stunde (${w.weg === `oculus` ? 18 : 3} AsP)` }),
        jsx(`button`, { class: `btn ton block`, style: `margin-top:8px`, onClick: () => {
          // eine frühere Analyse erleichtert die nächste (je 2 ZfP* −1)
          setW({ ...w, vor: Math.max(w.vor, lauf.zfp) }); setErg(null);
          heldAendern((h) => { h.magie.analyse = null; });
        }, children: aktiv ? `Analyse beenden` : `Neuer Versuch` }),
      ] })
      : jsx(Fragment, { children: [
        jsx(`label`, { class: `fl`, children: `Zauber` }),
        jsx(G, { value: w.weg, options: [[`analys`, `Analys ${e.zauber?.[`Analys Arcanstruktur`]?.zfw ?? `–`}`], [`oculus`, `Oculus ${e.zauber?.[`Oculus Astralis`]?.zfw ?? `–`}`]], onChange: s(`weg`) }),
        jsx(`label`, { class: `fl`, children: `Was wird untersucht?` }),
        jsx(G, { value: w.art, options: [[`artefakt`, `Artefakt`], [`zauber`, `Zauber / Wesen`], [`elixier`, `Elixier`]], onChange: s(`art`) }),
        jsx(Q, { l: `ZfP* aus Odem oder früherem Analys`, v: w.vor, set: s(`vor`), min: 0, max: 60 }),
        e.zauber?.[`Odem Arcanum`] && jsx(Fragment, { children: [
          jsx(Q, { l: `Erschwernis für den Odem`, v: w.odem, set: s(`odem`), min: -20, max: 30 }),
          jsx(`button`, { class: `btn ton block`, style: `margin-top:6px`, onClick: () => {
            setMsg(``);
            try {
              let k = kraftfokus(e, { asp: 4, zeilen: [] }).asp;
              genugAsp(t, k);
              let r = nurProbe(va(e, t, `Odem Arcanum`, { mod: w.odem }));
              r.ok || (k = Math.ceil(k / 2));
              r.ok && setW({ ...w, vor: w.vor + r.punkte });
              (letzterWurf.value = r);
              setMsg(`${r.text} · −${k} AsP`);
              heldAendern((h) => { asp(h, k); }, { art: `Zauber`, text: `${r.text} · −${k} AsP` });
            } catch (x) { setMsg(x.message); }
          }, children: `Vorbereitenden Odem wirken (4 AsP)` }),
        ] }),
        w.art === `artefakt` && jsx(Fragment, { children: [
          jsx(Q, { l: `Permanente AsP im Artefakt`, v: w.pasp, set: s(`pasp`), min: 0, max: 99 }),
          jsx(Q, { l: `Erschwernis der Erschaffung`, v: w.schaff, set: s(`schaff`), min: 0, max: 60 }),
          jsx(Q, { l: `Nötige ARCANOVI-ZfP*`, v: w.arc, set: s(`arc`), min: 0, max: 99 }),
          jsx(Q, { l: `Besondere Komplexität (bis 5)`, v: w.komplex, set: s(`komplex`), min: 0, max: 5 }),
          jsx(Zeile, { t: `Zauber meist in fremder Repräsentation`, s: `+2`, an: w.fremd, set: s(`fremd`) }),
          jsx(Zeile, { t: `Artefakt ist misslungen`, s: `+3`, an: w.missl, set: s(`missl`) }),
        ] }),
        w.art === `zauber` && jsx(Fragment, { children: [
          jsx(Q, { l: `Fremde Repräsentation (2 bis 7)`, v: w.fremdZ, set: s(`fremdZ`), min: 0, max: 7 }),
          jsx(Zeile, { t: `Zauber ist schon vorbei`, s: `Reststrahlung, mindestens +7`, an: w.rest, set: s(`rest`) }),
        ] }),
        w.art === `elixier` && jsx(Q, { l: `Analyse-Schwierigkeit`, v: w.elix, set: s(`elix`), min: 0, max: 40 }),
        jsx(Q, { l: `Tarnzauber (ZfP*)`, v: w.tarn, set: s(`tarn`), min: 0, max: 40 }),
        jsx(Zeile, { t: KUSLIK, s: `−3`, an: w.kuslik, set: s(`kuslik`) }),
        jsx(Q, { l: `Weiterer Modifikator`, v: w.sonst, set: s(`sonst`), min: -20, max: 30 }),
        jsx(`div`, { class: `small`, style: `margin-top:12px`, children: z.length ? [z.map(([k, v]) => `${k} ${mitVorzeichen(v)}`).join(` · `), ` · zusammen `, jsx(`b`, { children: mitVorzeichen(summe(z)) })] : `Keine Zuschläge.` }),
        msg && jsx(`div`, { class: `hinweis`, children: msg }),
        jsx(`button`, { class: `btn block`, style: `margin-top:12px`, onClick: wuerfeln, children: `Analyse beginnen (${w.weg === `oculus` ? 11 : 6} AsP)` }),
      ] }),
  ] });
}

// ---------- Blutgeist ----------
var istBesessener = (e) => /Ferkina-Besessen/.test(`${e?.profession ?? ``} ${e?.prof2?.name ?? ``}`) || !!e?.magie?.blutgeist;
/** Tier aufnehmen: Begabungen (mit früher gesteigerten Werten) und Meisterhandwerk eintragen. */
function geistAufnehmen(h, tier, blut) {
  let g = BLUTGEISTER[tier];
  blut || asp(h, 7);
  h.magie.blutgeist = { tier, at: 0, pa: 0, mhAlt: h.vn.Meisterhandwerk ? { ...h.vn.Meisterhandwerk } : null };
  for (let z of g.zauber) h.zauber[z] || (h.zauber[z] = { zfw: h.magie.blutWerte?.[`${tier}|${z}`] ?? 0, blut: tier });
  h.vn.Meisterhandwerk = { ...(h.vn.Meisterhandwerk ?? { stufe: 0 }), ziel: `${g.eig}, ${g.tal.join(`, `)}` };
}
/** Geist verlässt den Helden; gesteigerte Begabungen bleiben für dieselbe Tierart gemerkt. */
function geistVerlassen(h) {
  let b = h.magie.blutgeist;
  if (!b) return;
  for (let [n, z] of Object.entries(h.zauber))
    if (z?.blut) ((h.magie.blutWerte = { ...(h.magie.blutWerte ?? {}), [`${z.blut}|${n}`]: z.zfw }), delete h.zauber[n]);
  b.mhAlt ? (h.vn.Meisterhandwerk = b.mhAlt) : delete h.vn.Meisterhandwerk;
  h.magie.blutLetzter = b.tier;
  h.magie.blutgeist = null;
}
function geistKontrolle(e, t, zurueck, n = Math.random) {
  let b = e.magie.blutgeist, g = BLUTGEISTER[b.tier], a = new RechenSchritte();
  zurueck && genugAsp(t, 7);
  a.z(`Kontrollwert ${b.tier}`, `+${g.kw}`);
  let r = talentProbe(e.talente.Selbstbeherrschung ? e : mitTalent(e, `Selbstbeherrschung`, 0), t, `Selbstbeherrschung`, { mod: g.kw, sf: {} }, n),
    ers = zurueck ? Y(6, n) : 1, stunden = 0, text;
  a.z(zurueck ? `Erschöpfung (1W6)` : `Erschöpfung`, `+${ers}`);
  if (zurueck) text = r.ok ? `Kontrolle zurückgewonnen` : `Das Tier behält die Kontrolle`;
  else if (!r.ok) {
    stunden = Y(6, n) + Y(6, n);
    let rausch = (r.zwanziger ?? 0) >= 2 || (r.fehl ?? 0) > 7;
    text = `${rausch ? `Blutrausch! ` : ``}Das Tier übernimmt für ${stunden} Stunden (2W6): ${g.merkmal}`;
    rausch && (text += `. Nach dem Rausch folgt wieder eine Kontrollprobe`);
  } else text = (r.punkte ?? 0) >= g.kw ? `Volle Kontrolle, keine Verwandlung` : `Knapp: einige Eigenarten des Tieres bleiben sichtbar (je mehr TaP*, desto weniger)`;
  return {
    erg: anhaengen(zurueck ? `Kontrolle zurückholen` : `Kontrollprobe`, a, r, `${text} – ${r.text}; Erschöpfung +${ers}`),
    aenderung: (h) => {
      h.erschoepfung += ers;
      zurueck && asp(h, 7);
      h.magie.blutgeist.stunden = zurueck ? (r.ok ? 0 : h.magie.blutgeist.stunden) : stunden;
    },
  };
}
/** Meisterhandwerk: 1 AsP je Punkt TaW für ein Talent, 2 AsP je Punkt für die Eigenschaft. */
function geistKraft(e, t, was, n, rnd = Math.random) {
  let g = BLUTGEISTER[e.magie.blutgeist.tier], a = new RechenSchritte();
  if (was !== g.eig) {
    genugAsp(t, n);
    if (!e.talente[was]) throw Error(`${was} ist nicht aktiviert.`);
    a.z(`Blutgeist: ${n} AsP`, `TaW +${n}`);
    let r = talentProbe(mitTalent(e, was, e.talente[was].taw + n), t, was, { mod: 0, sf: {} }, rnd);
    return { erg: anhaengen(`${was} mit Blutgeist`, a, r, r.text), kosten: n };
  }
  genugAsp(t, 2 * n);
  let kosten = 2 * n, b = n;
  if (n > 0) {
    let s = talentProbe(e.talente.Selbstbeherrschung ? e : mitTalent(e, `Selbstbeherrschung`, 0), t, `Selbstbeherrschung`, { mod: g.kw, sf: {} }, rnd);
    a.z(`Selbstbeherrschung ${mitVorzeichen(g.kw)}`, s.ok ? `gelungen` : `misslungen: alle AsP fließen in die Probe`);
    s.ok || ((kosten = t.asp), (b = runden(t.asp / 2)));
    a.z(`Blutgeist: ${kosten} AsP (je 2: 1 Punkt)`, `${was} +${b}`);
  }
  let r = eigenschaftsProbe(e, t, was, { mod: -b, sf: {} }, rnd);
  return { erg: anhaengen(`${was}-Probe mit Blutgeist`, a, r, `${r.text}${kosten ? ` · −${kosten} AsP` : ``}`), kosten };
}
// ---------- 1.136: Blutmagie (WdZ S. 33f.) ----------
function BlutmagieBlatt({ onClose }) {
  let e = aktHeld.value, t = heldWerte.value, [quelle, setQuelle] = useState(`eigen`), [lep, setLep] = useState(5), [n, setN] = useState(0), [erg, setErg] = useState(null), [msg, setMsg] = useState(``), b = blutVorrat(e),
    rk = (e.magie?.rk ?? []).some((r) => r.rkw !== null && r.rkw !== undefined);
  return jsx(Sheet, { open: !0, onClose, children: [
    jsx(`h3`, { children: [`Blutmagie`, jsx(InfoI, { text: `Nur für Rituale, Beschwörungen und borbaradianische Zauber (WdZ S. 33f.). Beim Ritual oder Zauber dann „Mit Blutmagie bezahlen“ einschalten.` })] }),
    jsx(`label`, { class: `fl`, children: `Quelle` }),
    jsx(`select`, { class: `f`, 'aria-label': `Quelle`, value: quelle, onChange: (x) => setQuelle(x.target.value), children: Object.entries(BLUTQUELLEN).filter(([k]) => k !== `dolch` || hatOpferdolch(e)).map(([k, v]) => jsx(`option`, { value: k, children: v.name }, k)) }),
    jsx(Q, { l: quelle === `eigen` ? `Eigene LeP (dazu 1W6 SP)` : `Lebensenergie des Opfers`, v: lep, set: setLep, min: 1, max: 200 }),
    jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: `Ergibt ${runden(lep * BLUTQUELLEN[quelle].anteil)} AsP. Probe: ${rk ? `MU/MU/KK mit Ritualkenntnis${quelle === `eigen` ? `, erschwert um ${lep}` : ``}` : `Selbstbeherrschung +7`}.` }),
    erg && jsx(WurfErgebnis, { e: erg }),
    msg && jsx(`div`, { class: `hinweis`, children: msg }),
    jsx(`button`, { class: `btn block`, style: `margin-top:12px`, onClick: () => { setMsg(``); try { let r = blutRitual(e, t, { quelle, lep }); (setErg(r.erg), (letzterWurf.value = r.erg), heldAendern((h) => r.aenderung(h), { art: `Ritual`, text: r.erg.text })); } catch (x) { setMsg(x.message); } }, children: `Blutmagie würfeln` }),
    b > 0 && jsx(Fragment, { children: [
      jsx(`h2`, { class: `sec`, children: `${b} AsP aus Blut` }),
      jsx(Q, { l: `Von Hand verbrauchen`, v: Math.min(n, b), set: setN, min: 0, max: b }),
      jsx(`div`, { class: `row`, style: `margin-top:8px`, children: [
        jsx(`button`, { class: `btn ton grow`, disabled: !n, onClick: () => (heldAendern((h) => { blutZahlen(h, Math.min(n, b), !0); }, { art: `AsP`, text: `Blutmagie: ${Math.min(n, b)} AsP verbraucht` }), setN(0)), children: `Verbrauchen` }),
        jsx(`button`, { class: `btn txt`, onClick: () => heldAendern((h) => { h.magie.blutAsP = 0; h.magie.otta = 0; }, { art: `AsP`, text: `Blutmagie: Rest verfallen` }), children: `Rest verfällt` }),
      ] }),
    ] }),
  ] });
}
function Blutgeist({ open, onClose }) {
  let e = aktHeld.value, t = heldWerte.value, b = e?.magie?.blutgeist ?? null,
    [tier, setTier] = useState(`Stier`), [blut, setBlut] = useState(!1), [was, setWas] = useState(``), [n, setN] = useState(1), [kampf, setKampf] = useState({ at: 0, pa: 0, dauer: `kampf` }),
    [erg, setErg] = useState(null), [msg, setMsg] = useState(``);
  if (!open) return null;
  let g = BLUTGEISTER[b?.tier ?? tier],
    tu = (fn, art) => { setMsg(``); try { let r = fn(); (setErg(r.erg), (letzterWurf.value = r.erg), heldAendern((h) => { r.aenderung ? r.aenderung(h) : asp(h, r.kosten); }, { art, text: r.erg.text })); } catch (x) { setMsg(x.message); } },
    klein = (x) => jsx(`div`, { class: `small muted`, style: `margin-top:4px`, children: x }),
    waffenlos = g.tal.find((x) => x === `Raufen` || x === `Ringen`),
    wahl = [g.eig, ...g.tal.filter((x) => x !== waffenlos)], jetzt = wahl.includes(was) ? was : wahl[1] ?? wahl[0],
    punkte = kampf.at + kampf.pa, dauer = waffenlos === `Raufen` ? kampf.dauer : `aktion`, preis = punkte * (dauer === `kampf` ? 3 : 1);
  return jsx(Sheet, { open: !0, onClose: () => (setErg(null), setMsg(``), onClose()), children: [
    jsx(`h3`, { children: [`Blutgeist`, jsx(InfoI, { text: `Das Ritual dauert etwa eine Stunde und braucht ein Tieropfer. Der Geist bleibt bis zum nächsten Neumond (WdZ S. 172f.).` })] }),
    !b && jsx(`label`, { class: `fl`, children: `Tier` }),
    !b && jsx(`select`, { class: `f`, 'aria-label': `Blutgeist-Tier`, value: tier, onChange: (x) => setTier(x.target.value), children: Object.entries(BLUTGEISTER).map(([k, v]) => jsx(`option`, { value: k, children: `${k} (Kontrollwert ${v.kw})` }, k)) }),
    b && jsx(`div`, { style: `margin-top:8px`, children: jsx(`b`, { children: `${b.tier} · Kontrollwert ${g.kw}` }) }),
    klein(`Meisterhandwerk: ${g.eig}, ${g.tal.join(`, `)}`),
    klein(`Begabungen: ${g.zauber.map((z) => `${z}${b ? ` ${e.zauber[z]?.zfw ?? 0}` : ``}`).join(`, `)}${g.hinweis ? ` · ${g.hinweis}` : ``}`),
    klein(`Körper bei Kontrollverlust: ${g.merkmal}`),
    erg && jsx(WurfErgebnis, { e: erg }),
    msg && jsx(`div`, { class: `hinweis`, children: msg }),
    !b
      ? jsx(Fragment, { children: [
        jsx(Zeile, { t: `Mit Blutmagie bezahlt`, s: `keine eigenen AsP; ein Fünftel der LeP des Tieres wird zu AsP, Blutmagie-Probe extra`, an: blut, set: setBlut }),
        jsx(`button`, { class: `btn block`, style: `margin-top:12px`, onClick: () => { setMsg(``); try { blut || genugAsp(t, 7); (setErg(null), heldAendern((h) => geistAufnehmen(h, tier, blut), { art: `Ritual`, text: `Blutgeist aufgenommen: ${tier}${blut ? ` (Blutmagie)` : `, −7 AsP`}` }), setMsg(`Jetzt sofort die Kontrollprobe ablegen.`)); } catch (x) { setMsg(x.message); } }, children: blut ? `Blutgeist aufnehmen` : `Blutgeist aufnehmen (7 AsP)` }),
      ] })
      : jsx(Fragment, { children: [
        b.stunden > 0 && jsx(`div`, { class: `hinweis`, children: [jsx(`b`, { children: `Das Tier hat die Kontrolle (${b.stunden} Stunden).` }),
          jsx(`button`, { class: `btn block`, style: `margin-top:8px`, onClick: () => tu(() => geistKontrolle(e, t, !0), `Talentprobe`), children: `Kontrolle zurückholen (7 AsP, 1W6 Erschöpfung)` }),
          jsx(`button`, { class: `btn txt block`, onClick: () => heldAendern((h) => { h.magie.blutgeist.stunden = 0; }), children: `Zeit ist um` })] }),
        jsx(`h2`, { class: `sec`, children: `Kontrolle behalten` }),
        klein(`Einmal am Tag, bei Kontakt mit warmem Blut und nach einem Blutrausch.`),
        jsx(`button`, { class: `btn block`, style: `margin-top:8px`, onClick: () => tu(() => geistKontrolle(e, t, !1), `Talentprobe`), children: `Selbstbeherrschung +${g.kw}` }),
        jsx(`button`, { class: `btn ton block`, style: `margin-top:8px`, onClick: () => { setMsg(``); try { genugAsp(t, 4); heldAendern((h) => { asp(h, 4); }, { art: `AsP`, text: `Blutgeist beherrscht: −4 AsP` }); setMsg(`Der Geist ist beherrscht, −4 AsP.`); } catch (x) { setMsg(x.message); } }, children: `Oder 4 AsP zahlen, ohne Probe` }),
        jsx(`h2`, { class: `sec`, children: `Kraft einsetzen` }),
        jsx(`div`, { class: `chips`, children: wahl.map((x) => jsx(`button`, { class: `chip` + (jetzt === x ? ` on` : ``), onClick: () => setWas(x), children: x }, x)) }),
        jsx(Q, { l: `Punkte (${jetzt === g.eig ? `je 2 AsP` : `je 1 AsP`})`, v: n, set: setN, min: 0, max: 30 }),
        jsx(`button`, { class: `btn block`, style: `margin-top:8px`, onClick: () => tu(() => geistKraft(e, t, jetzt, n), `Talentprobe`), children: `${jetzt} würfeln` }),
        waffenlos && jsx(Fragment, { children: [
          jsx(`h2`, { class: `sec`, children: waffenlos }),
          waffenlos === `Raufen` && jsx(G, { value: kampf.dauer, options: [[`kampf`, `ganzer Kampf`], [`aktion`, `eine Aktion`]], onChange: (v) => setKampf({ ...kampf, dauer: v }) }),
          jsx(Q, { l: `Punkte auf AT`, v: kampf.at, set: (v) => setKampf({ ...kampf, at: v }), min: 0, max: 20 }),
          jsx(Q, { l: `Punkte auf PA`, v: kampf.pa, set: (v) => setKampf({ ...kampf, pa: v }), min: 0, max: 20 }),
          b.at || b.pa ? jsx(`div`, { class: `hinweis`, children: [`Aktiv: AT +${b.at}, PA +${b.pa} (${b.einmal ? `nächste Aktion` : `bis Kampfende`}) `, jsx(`button`, { class: `btn txt`, onClick: () => heldAendern((h) => { Object.assign(h.magie.blutgeist, { at: 0, pa: 0, einmal: !1 }); }), children: `Beenden` })] }) : null,
          jsx(`button`, { class: `btn ton block`, style: `margin-top:8px`, disabled: !punkte, onClick: () => { setMsg(``); try { genugAsp(t, preis); heldAendern((h) => { (asp(h, preis), Object.assign(h.magie.blutgeist, { at: kampf.at, pa: kampf.pa, einmal: dauer === `aktion`, kampfTal: waffenlos })); }, { art: `AsP`, text: `Blutgeist: ${waffenlos} AT +${kampf.at}, PA +${kampf.pa}, −${preis} AsP` }); } catch (x) { setMsg(x.message); } }, children: `${waffenlos} verstärken (${preis} AsP)` }),
        ] }),
        jsx(`button`, { class: `btn txt block`, style: `margin-top:16px`, onClick: () => (setErg(null), heldAendern(geistVerlassen, { art: `Ritual`, text: `Neumond: Blutgeist ${b.tier} ist entwichen` })), children: `Neumond: Geist verlässt den Körper` }),
      ] }),
    !b && e.magie?.blutLetzter && klein(`Im Blutrausch verhält sich der Held wie das zuletzt aufgenommene Tier: ${e.magie.blutLetzter}.`),
  ] });
}
export { BlutmagieBlatt, Blutgeist, GrosseMeditation, MagieAnalyse, analyseMods, analyseSchritt, geistAufnehmen, geistKontrolle, geistKraft, geistVerlassen, grosseMeditation, istBesessener, stufen };
