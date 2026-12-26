// Herdfeuer – Wirkung von Artefakten und Ritualen auf einen Gegner: Schaden würfeln und an den Meister schicken (seit 1.155)
import { Fragment, aktHeld, jsx, letzterWurf, useState } from '../app.js';
import { EFFEKT_KATALOG } from '../daten/effektkatalog.js';
import { zauberAufGegner } from '../kern/gegner.js';
import { wirkungAuswerten } from '../kern/magie.js';
import { WurfErgebnis, schadenSymbol, wirkungDauer } from './bausteine.js';
import { ZielWahl, angriffMelden, hilfsZiel, kampfGegner, zielGegner } from './heldangriff.js';

/** wirkung: Text aus dem Buchkatalog, z. B. „ZfP*+2W6 TP“ */
function ZielSenden({ name, wirkung = ``, wd = ``, p = 0, w = 0, k = `ZfP*` }) {
  let h = aktHeld.value,
    gegner = kampfGegner(h).length > 0,
    schadet = wirkungAuswerten(wirkung, { k, p, w, name }, () => 0.5).schaden.some((q) => /^(TP|SP)/.test(q.art)),
    [erg, setErg] = useState(null),
    ziel = zielGegner(h, hilfsZiel.value);
  if (!schadet && !gegner) return null;
  let los = () => {
    let wk = { ...wirkungAuswerten(wirkung, { k, p, w, name }), name, wd: EFFEKT_KATALOG[name]?.dauer ?? wd },
      s = wk.schaden.find((q) => /^(TP|SP)/.test(q.art)),
      e = { titel: name, ok: !0, text: s ? `${name}: ${s.wert} ${s.art}` : `${name} wirkt`, wuerfel: wk.teile.flatMap((t) => t.wuerfel ?? []).map((x) => (typeof x == `object` ? x : { w: x, s: 6 })), symbole: s ? [schadenSymbol(s.wert, s.art)] : [], schritte: [] };
    ziel && angriffMelden(h, { n: name, zauber: !0, ...(s ? { schaden: { tp: s.wert, tpA: /\(A\)/.test(s.art), sp: /^SP/.test(s.art) } } : {}), eff: zauberAufGegner(name, { p, tp: s?.wert ?? 0, element: wk.element ?? ``, mods: wk.mods ?? {}, dauer: wirkungDauer(wk) }), text: wirkung.slice(0, 300) }, hilfsZiel.value);
    (setErg({ ...e, an: ziel?.name }), (letzterWurf.value = e));
  };
  return jsx(`div`, { class: `wirkung-block`, style: `margin-top:10px`, children: erg
    ? jsx(Fragment, { children: [jsx(WurfErgebnis, { e: erg, kompakt: !0 }), erg.an && jsx(`div`, { class: `small muted`, children: `An den Meister geschickt, er trägt es bei ${erg.an} ein.` })] })
    : [jsx(ZielWahl, { held: h, noetig: !1 }), jsx(`button`, { class: `btn ton`, style: `margin-top:8px`, disabled: !schadet && !ziel, onClick: los, children: ziel ? `${schadet ? `Schaden würfeln und` : `Wirkung`} an den Meister schicken` : `Schaden würfeln` })] });
}

export { ZielSenden };
