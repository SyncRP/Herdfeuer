// Herdfeuer – Tier erziehen und ausbilden: Abrichten-Proben mit Folgen für Loyalität und Werte (seit 1.165)
import { Fragment, aktHeld, heldAendern, heldWerte, jsx, letzterWurf, useState, zeigeMeldung } from '../app.js';
import { AUSBILDUNGEN, ausbildungAnwenden, ausbildungenFuer, loFolge, loMod, tierArt } from '../kern/tierausbildung.js';
import { Y } from '../kern/proben.js';
import { G, ModWahl, Sheet, WurfErgebnis, talentProbe } from './bausteine.js';

function TierAusbildung({ b, setze }) {
  let [auf, setAuf] = useState(!1),
    h = aktHeld.value,
    taw = h.talente.Abrichten?.taw,
    tier = h.talente.Tierkunde?.taw ?? 0,
    t = tierArt(b),
    lo = Number(b.lo) || 0,
    [was, setWas] = useState(b.schul ? `schul` : `lo`),
    [wahl, setWahl] = useState(b.schul?.n ?? ``),
    [mod, setMod] = useState(0),
    [erg, setErg] = useState(null),
    a = AUSBILDUNGEN[b.schul?.n ?? wahl],
    // wilde Tiere und das Neulernen: fehlende Punkte zu Tierkunde 7 erschweren (ZBA S. 18f.)
    teile = [
      was === `lo` ? [`Loyalität ${lo} auf ${lo + 1}`, loMod(lo)] : a && [`Ausbildung ${b.schul?.n ?? wahl}`, a.mod],
      b.abrMalus > 0 && [`nach misslungener Probe`, b.abrMalus],
      lo < 0 && tier < 7 && [`Tierkunde unter 7`, 7 - tier],
    ].filter(Boolean),
    summe = teile.reduce((s, [, v]) => s + v, 0) + mod,
    sperre = taw == null ? `Dafür braucht dein Held das Talent Abrichten.` : was === `lo` ? (lo >= t.max ? `Mehr als ${t.max} ist durch Erziehung nicht möglich.` : ``) : !a ? `Wähle eine Ausbildung.` : t.schul != null && lo < t.schul ? `Ausbilden geht erst ab Loyalität ${t.schul}.` : ``,
    wuerfeln = () => {
      let r = talentProbe(h, heldWerte.value, `Abrichten`, { mod: summe }),
        zw = r.wuerfel.filter((x) => x.w === 20).length >= 2,
        l = taw - summe,
        eig = r.wuerfel.map((x) => heldWerte.value.probe[x.eig] ?? 0),
        ueber = r.wuerfel.reduce((s, x, i) => s + Math.max(0, x.w - (eig[i] + Math.min(0, l))), 0),
        text;
      if (was === `lo`) {
        let f = loFolge(b, { ok: r.ok, patzer: zw, fehlt: ueber - Math.max(0, l), wurf: zw ? Y(6) : 0 });
        text = f.text;
        setze((x) => ({ ...x, lo: f.lo, abrMalus: f.malus }));
      } else {
        let n = b.schul?.n ?? wahl, p = (b.schul?.p ?? 0) + (r.ok ? r.punkte || 1 : 0), fertig = p >= a.tap;
        text = fertig ? `Ausbildung zum ${n} abgeschlossen, die Werte sind eingetragen` : r.ok ? `${p} von ${a.tap} TaP* gesammelt` : `kein Fortschritt (${p} von ${a.tap} TaP*)`;
        setze((x) => (fertig ? ausbildungAnwenden(x, n) : { ...x, schul: { n, p } }));
        fertig && zeigeMeldung(`${b.name} ist jetzt ${n}`, !1, `ok`);
        fertig && setWahl(``);
      }
      let x = { ...r, titel: `Abrichten: ${b.name}`, text: `${r.text.replace(/^[^:]*: /, ``)} – ${text}` };
      (setErg(x), (letzterWurf.value = x), heldAendern(() => {}, { art: `Begleiter`, text: `${b.name}: ${x.text}` }));
    };
  return jsx(Fragment, { children: [
    jsx(`button`, { class: `btn ton`, onClick: () => (setErg(null), setAuf(!0)), children: b.schul ? `Ausbilden (${b.schul.p}/${AUSBILDUNGEN[b.schul.n]?.tap})` : `Ausbilden` }),
    jsx(Sheet, { open: auf, onClose: () => setAuf(!1), children: auf && jsx(Fragment, { children: [
      jsx(`h3`, { children: `${b.name} ausbilden` }),
      jsx(`div`, { class: `small muted`, children: [`Loyalität ${lo}, höchstens ${t.max}`, t.schul != null && `Ausbildung ab ${t.schul}`, t.frei != null && `läuft frei ab ${t.frei}`, b.ausb?.length && `ausgebildet: ${b.ausb.join(`, `)}`].filter(Boolean).join(` · `) }),
      jsx(`div`, { style: `margin-top:10px`, children: jsx(G, { value: was, options: [[`lo`, `Loyalität`], [`schul`, `Ausbildung`]], onChange: (v) => (setWas(v), setErg(null)) }) }),
      was === `schul` && !b.schul && jsx(`div`, { class: `chips`, style: `margin-top:10px`, children: ausbildungenFuer(b).map(([k, ok]) => jsx(`button`, { type: `button`, class: `chip` + (wahl === k ? ` on` : ``), "aria-pressed": wahl === k, title: ok ? void 0 : `laut Tabelle für diese Tierart nicht vorgesehen`, style: ok ? `` : `opacity:.55`, onClick: () => (setWahl(k), setErg(null)), children: k }, k)) }),
      was === `schul` && b.schul && jsx(`div`, { class: `row`, style: `margin-top:10px;align-items:center`, children: [jsx(`b`, { class: `grow`, children: `${b.schul.n}: ${b.schul.p} von ${a?.tap} TaP*` }), jsx(`button`, { class: `btn txt gefahr`, onClick: () => confirm(`Ausbildung zum ${b.schul.n} abbrechen? Die gesammelten ${b.schul.p} TaP* verfallen.`) && setze((x) => ({ ...x, schul: null })), children: `Abbrechen` })] }),
      was === `schul` && a && jsx(`div`, { class: `small`, style: `margin-top:8px`, children: `Danach: ${[a.at && `AT +${a.at}`, a.pa && `PA +${a.pa}`, a.tp && `TP +${a.tp}`, a.ini && `INI +${a.ini}`, a.gs && `GS +${a.gs}`, a.lep && `LeP +${a.lep}`, a.eig, a.kann && `kann ${a.kann}`].filter(Boolean).join(`, `)}` }),
      was === `schul` && wahl && !b.schul && !ausbildungenFuer(b).find(([k]) => k === wahl)?.[1] && jsx(`div`, { class: `small warn-text`, children: `Für diese Tierart laut Tabelle nicht vorgesehen. Der Meister entscheidet.` }),
      jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: teile.map(([n, v]) => `${n}: +${v}`).join(` · `) }),
      b.abrMalus > 0 && jsx(`button`, { class: `btn txt`, style: `padding-left:0`, onClick: () => setze((x) => ({ ...x, abrMalus: 0 })), children: `Wartezeit ist vorbei, Zuschlag streichen` }),
      jsx(ModWahl, { value: mod, onChange: setMod }),
      jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: `Eine Probe alle vier Wochen, bei mindestens zwei Einheiten am Tag jede Woche. Vertraute sind um 5 leichter abzurichten. Abenteuerpunkte kostet das nicht (ZBA S. 17–21).${t.pferd ? ` Pferde haben im Buch eigene Regeln (S. 32ff.), hier gelten die allgemeinen.` : ``}` }),
      sperre && jsx(`div`, { class: `hinweis`, style: `margin-top:8px`, children: sperre }),
      erg && jsx(WurfErgebnis, { e: erg }),
      jsx(`button`, { class: `btn block`, style: `margin-top:12px`, disabled: !!sperre, onClick: wuerfeln, children: `Abrichten würfeln (${summe >= 0 ? `+` : `−`}${Math.abs(summe)})` }),
    ] }) }),
  ] });
}

export { TierAusbildung };
