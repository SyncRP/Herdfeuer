// Herdfeuer – Meister im Kampf (seit 1.142): Kampf eröffnen, Gegner angreifen lassen, Abwehr, Zauber, Fähigkeiten
import { Fragment, aktHeld, jsx, partyDaten, partyServer, partySitzung, useEffect, useState, zeigeMeldung } from '../app.js';
import { gegnerAbwehr, gegnerAngriffe, gegnerAttacke, gegnerEigenschaften, gegnerFaehigkeiten, gegnerSchaden, gegnerWesen, gegnerZauber, wundAbzug, zauberFinden } from '../kern/gegner.js';
import { RechenSchritte } from '../kern/proben.js';
import { EIGENSCHAFTEN, zauberDaten } from '../kern/werte.js';
import { G, ModWahl, SchalterFeld, Sheet, WurfErgebnis, probe3W20 } from './bausteine.js';
import { Q } from './held.js';
import { KampfProbe, Wl, gefuehrteWaffe } from './kampf.js';
import { ProbeAnfordern, SchadenSenden, kampfReihe, kampfSetzen } from './party.js';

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

function KampfStart({ mit, k, fertig }) {
  let alt = k?.aktiv ? (k.lage ?? {}) : {},
    ids = Object.keys(mit ?? {}).sort((a, b) => (mit[a].held || ``).localeCompare(mit[b].held || ``)),
    [helden, setHelden] = useState(alt.helden ?? {}),
    [gegner, setGegner] = useState(!!alt.gegner),
    [sicht, setSicht] = useState(alt.sicht ?? `klar`),
    [wasser, setWasser] = useState(alt.wasser ?? `trocken`),
    [ueberzahl, setUeberzahl] = useState(alt.ueberzahl ?? 0),
    gleich = ids.every((i) => (helden[i] ?? ``) === (helden[ids[0]] ?? ``)) ? (helden[ids[0]] ?? ``) : null,
    wahl = (wert, l, set, name) => jsx(`select`, { class: `f`, value: wert, "aria-label": name, onChange: (e) => set(e.target.value), children: l.map((x) => (Array.isArray(x) ? jsx(`option`, { value: x[0], children: x[1] }, x[0]) : jsx(`option`, { value: x, children: x }, x))) }),
    sende = () => {
      let t = Date.now(),
        h = Object.fromEntries(ids.filter((i) => helden[i]).map((i) => [i, helden[i]])),
        lage = { t: k?.aktiv ? (alt.t ?? t) : t, v: t, helden: h, gegner, sicht, wasser, ueberzahl },
        // zuerst würfeln alle ihre Initiative, dann beginnt Kampfrunde 1
        neu = k?.aktiv ? { ...k, lage } : { ...(k ?? {}), aktiv: !0, kr: 1, dran: ids.some((i) => h[i] !== `nicht`) ? `ini` : (kampfReihe({}, k)[0]?.id ?? `ini`), lage };
      kampfSetzen(`kampf`, neu).then(fertig).catch(meldeFehler);
    };
  return jsx(Fragment, { children: [
    jsx(`h3`, { children: k?.aktiv ? `Kampfbedingungen` : `Kampf starten` }),
    jsx(`div`, { class: `small muted`, children: k?.aktiv ? `Gilt sofort für alle Helden.` : `Danach werden alle Spieler aufgefordert, ihre Initiative zu würfeln.` }),
    ids.length > 0 && jsx(`label`, { class: `fl`, children: `Die Helden sind` }),
    ids.length > 1 && jsx(`div`, { class: `chips`, style: `margin-bottom:6px`, children: LAGEN.slice(0, 3).map(([w, n]) => jsx(`button`, { type: `button`, class: `chip` + (gleich === w ? ` on` : ``), "aria-pressed": gleich === w, onClick: () => setHelden(Object.fromEntries(ids.map((i) => [i, w]))), children: `alle ${n}` }, n)) }),
    ids.map((i) => jsx(`div`, { class: `row lage-zeile`, children: [jsx(`span`, { class: `grow`, children: mit[i].held || `?` }), wahl(helden[i] ?? ``, LAGEN, (v) => setHelden({ ...helden, [i]: v }), `Lage von ${mit[i].held}`)] }, i)),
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
  return null;
}

/** Ein laufender Angriff aus Sicht des Meisters: Abwehr abwarten, dann Schaden würfeln und senden. */
function OffenerAngriff({ h, id, a, mit }) {
  let name = mit?.[h]?.held ?? `?`,
    ab = a.abwehr,
    [tp, setTp] = useState(a.tp || ``),
    weg = () => kampfSetzen(`aktionen/${h}/${id}`, null).catch(meldeFehler),
    schaden = () => {
      try {
        let r = gegnerSchaden(tp, { krit: a.krit, plus: a.plus || 0 });
        kampfSetzen(`aktionen/${h}/${id}`, { art: `schaden`, tp: r.tp, tpA: !!a.tpA, rs: !a.sp, zone: -1, ...(a.krit ? { trArt: `krit` } : {}), text: [`${a.von}: ${a.n}`, a.zusatz, a.krit && `kritischer Treffer`].filter(Boolean).join(` · `), t: Date.now() })
          .then(() => zeigeMeldung(`${r.tp} TP an ${name} gesendet – ${String(r.schritte[0].text).replace(`Trefferpunkte `, ``)}${a.krit ? ` ×2` : ``}`, !1))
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
/** Alle offenen Angriffe der Runde */
function OffeneAngriffe({ mit }) {
  let l = Object.entries(partyDaten.value?.aktionen ?? {}).flatMap(([h, x]) => Object.entries(x ?? {}).filter(([, a]) => a?.art === `angriff`).map(([id, a]) => ({ h, id, a })));
  return l.length ? jsx(Fragment, { children: l.sort((x, y) => x.a.t - y.a.t).map((x) => jsx(OffenerAngriff, { ...x, mit }, x.id)) }) : null;
}

function GegnerAktion({ id, g, mit, k, onTreffer }) {
  let ids = Object.keys(mit ?? {}).filter((i) => k?.lage?.helden?.[i] !== `nicht`).sort((a, b) => (mit[a].held || ``).localeCompare(mit[b].held || ``)),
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
        kampfSetzen(`aktionen/${ziel}/${neueId()}`, { art: `angriff`, von: g.name, n: a.n, tp: a.tp || ``, tpA: a.tpA, sp: a.sp, zusatz: a.zusatz || ``, krit: r.krit, halb: r.gluck, finte: ansage === `Finte` ? x : 0, plus: ansage === `Wuchtschlag` ? x : 0, fern: !!a.fern, t: Date.now() }).catch(meldeFehler);
    };
  if (senden)
    return jsx(Fragment, { children: [
      jsx(`button`, { class: `btn txt`, style: `padding-left:0`, onClick: () => setSenden(null), children: `‹ ${g.name}` }),
      senden.art === `probe`
        ? jsx(ProbeAnfordern, { an: ziel ? [ziel] : ids, alle: !ziel, mit, fertig: () => (setSenden(null), zeigeMeldung(`Probe angefordert`, !1)) })
        : jsx(SchadenSenden, { an: ziel ? [ziel] : ids, mit, vor: senden, fertig: () => setSenden(null) }),
    ] });
  let sendeKnoepfe = (vor = {}) => jsx(`div`, { class: `aktionen`, style: `margin-top:12px`, children: [
    jsx(`button`, { class: `btn ton`, onClick: () => setSenden({ art: `schaden`, ...vor }), children: `Schaden / Zustand` }),
    jsx(`button`, { class: `btn ton`, onClick: () => setSenden({ art: `probe` }), children: `Probe anfordern` }),
  ] });
  return jsx(Fragment, { children: [
    jsx(`h3`, { children: g.name }),
    jsx(`div`, { class: `small muted`, children: [`LeP ${g.lep ?? g.lepMax}/${g.lepMax}`, `RS ${g.rs ?? 0}`, gegnerWesen(g)?.mr != null && `MR ${gegnerWesen(g).mr}`, g.wunden && `${g.wunden === 1 ? `1 Wunde` : `${g.wunden} Wunden`}: AT/PA −${wundAbzug(g)}`].filter(Boolean).join(` · `) }),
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

/** Beim Spieler: ein Gegner greift an – parieren, ausweichen oder hinnehmen. */
function AngriffPost() {
  let s = partySitzung.value,
    h = aktHeld.value,
    [offen, setOffen] = useState(null);
  if (!s || s.rolle === `meister` || !s.heldId || h?.id !== s.heldId) return null;
  let l = Object.entries(partyDaten.value?.aktionen?.[s.heldId] ?? {}).filter(([, a]) => a?.art === `angriff`).sort((x, y) => x[1].t - y[1].t),
    antwort = (id, w) => partyServer.value.setzen(s.code, `aktionen/${s.heldId}/${id}/abwehr`, { ...w, t: Date.now() }).catch(meldeFehler),
    probe = (id, a, art) =>
      setOffen({ id, anf: { art, wahl: art === `PA` ? gefuehrteWaffe(h) : null, angriff: { von: a.von, mod: a.finte || 0, halb: !!a.halb, fern: !!a.fern, fertig: (r) => antwort(id, { art, ok: !!r.ok, text: `${art === `PA` ? `Parade` : `Ausweichen`}: ${r.text}`.slice(0, 160) }) } } });
  return jsx(Fragment, { children: [
    l.map(([id, a]) => jsx(`div`, { class: `angriff-post`, role: `alert`, children: [
      jsx(`b`, { children: `${a.von} greift dich an: ${a.n}` }),
      jsx(`div`, { class: `small`, children: a.abwehr ? (a.abwehr.ok ? `Abgewehrt.` : `Nicht abgewehrt – der Meister würfelt den Schaden.`) : [a.halb ? `Glückliche Attacke: Abwehr nur mit halbem Wert.` : `Die Attacke sitzt. Wehrst du sie ab?`, a.finte > 0 && ` Finte: Abwehr +${a.finte}.`].filter(Boolean).join(``) }),
      !a.abwehr && jsx(`div`, { class: `row angriff-knoepfe`, children: [
        !(a.fern && h.kampf.neben !== `Schild`) && gefuehrteWaffe(h)?.typ !== `fk` && jsx(`button`, { class: `btn`, onClick: () => probe(id, a, `PA`), children: `Parade` }),
        jsx(`button`, { class: `btn`, onClick: () => probe(id, a, `AW`), children: `Ausweichen` }),
        jsx(`button`, { class: `btn ton`, onClick: () => antwort(id, { art: `keine`, ok: !1, text: `keine Abwehr` }), children: `Keine Abwehr` }),
      ] }),
    ] }, id)),
    offen && jsx(KampfProbe, { anf: offen.anf, onClose: () => setOffen(null) }, offen.id + offen.anf.art),
  ] });
}

export { AngriffPost, GegnerAktion, KampfStart, KampfStartWache, OffeneAngriffe, iniFehlt, lageText };
