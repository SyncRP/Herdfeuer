// Herdfeuer – Angriffe des Reittiers: Niederreiten, Hufschlag, Trampeln (WdS S. 104, seit 1.164)
import { Fragment, aktHeld, heldAendern, heldWerte, jsx, letzterWurf, useState } from '../app.js';
import { kachel } from '../zeichen.js';
import { aktionNehmen, imKampf } from '../kern/aktionen.js';
import { AM_BODEN, Ii, _i } from '../kern/kampf.js';
import { RechenSchritte, Y, mitVorzeichen } from '../kern/proben.js';
import { P } from '../kern/werte.js';
import { wundAbzug } from '../kern/gegner.js';
import { niederreitTP, rossSperre } from '../kern/reiter.js';
import { Sheet, WurfErgebnis, schadenSymbol, talentProbe } from './bausteine.js';
import { ZielWahl, angriffMelden, zielFrisch, zielGegner, zielOffen } from './heldangriff.js';
import { Q } from './held.js';

const ROSS = {
  Niederreiten: `Reiten-Probe +6 statt einer Attacke, Anlauf mindestens so viele Schritt wie die GS. Das Ziel wird niedergeworfen; es kann ausweichen.`,
  Hufschlag: `Reiten-Probe +6, dann die Attacke des Pferdes. Einmal je Kampfrunde. Abwehr nur durch Ausweichen oder Schild; das Ziel wird auch bei gelungener Schildparade niedergeworfen.`,
  Trampeln: `Reiten-Probe +6, dann die Attacke des Pferdes gegen ein Ziel am Boden, doppelte TP. Das Ziel kann nur mit Ausweichen +8 entkommen.`,
};

function RossManoever() {
  let e = aktHeld.value,
    n = e.kampf.reittier,
    [art, setArt] = useState(``),
    [anlauf, setAnlauf] = useState(Number(n.gs) || 15),
    [erg, setErg] = useState(null),
    ziel = zielGegner(e),
    amBoden = Object.values(ziel?.effekte ?? {}).some((x) => x?.boden),
    sperre = art ? rossSperre(e, art) : ``,
    los = () => {
      let s = new RechenSchritte(),
        mod = Ii(e, 6, s),
        r = talentProbe(e, heldWerte.value, `Reiten`, { ohneBE: !0, mod }),
        schritte = [...s.schritte, ...r.schritte],
        wuerfel = r.wuerfel,
        ok = r.ok,
        krit = !1,
        halb = !1,
        teil = `Reiten-Probe ${r.ok ? `gelungen` : `misslungen`}`;
      if (ok && art !== `Niederreiten`) {
        let w = Y(20),
          at = (Number(n.at) || 11) - wundAbzug(n),
          w2 = w === 1 ? Y(20) : null;
        ok = w === 1 || (w !== 20 && w <= at);
        halb = w === 1;
        krit = w === 1 && w2 !== 20 && w2 <= at;
        wuerfel = [...wuerfel, { w }, ...(w2 != null ? [{ w: w2 }] : [])];
        schritte.push({ text: `AT des Pferdes${n.wunden ? ` (Wunden ${mitVorzeichen(-2 * n.wunden)})` : ``}`, wert: at }, { text: `Attacke (W20)`, wert: w });
        teil += `, Attacke ${w} gegen ${at}: ${ok ? `trifft` : `daneben`}`;
      }
      let tp = 0;
      if (ok) {
        let t = _i(art === `Niederreiten` ? niederreitTP(anlauf) : n.tp || `1W6+2`);
        tp = Math.max(0, t.summe) * (krit ? 2 : 1) * (art === `Trampeln` ? 2 : 1);
        schritte.push({ text: `Trefferpunkte (Würfel: ${t.txt})${art === `Trampeln` ? `, verdoppelt` : ``}${krit ? `, kritisch verdoppelt` : ``}`, wert: tp });
      }
      let x = { titel: n.name || `Reittier`, ok, treffer: ok, text: `${art}: ${teil}${ok ? ` – ${tp} TP` : ``}`, wuerfel, schritte, symbole: ok ? [schadenSymbol(tp, `TP`)] : void 0 };
      ok && ziel && angriffMelden(e, {
        n: `${art} (${n.name || `Reittier`})`, krit, halb, dk: `N`, schaden: { tp, t: Date.now() },
        ...(art === `Trampeln` ? { finte: 8 } : { folgen: [{ eig: `KK`, mod: 0, folge: AM_BODEN, sonst: `1W6` }] }),
        hinweis: art === `Hufschlag` ? `Nur ausweichen oder Schildparade. Auch nach gelungener Schildparade gilt es als Niederwerfen.` : art === `Trampeln` ? `Nur Ausweichen +8 möglich.` : `Nur ausweichen, oder den Angriff auflaufen lassen.`,
      });
      zielFrisch();
      setErg(x);
      letzterWurf.value = x;
      heldAendern((h) => imKampf(h) && aktionNehmen(h, `at`), { art: `Reiten`, text: x.text });
    };
  return jsx(Fragment, { children: [
    ...Object.keys(ROSS).map((x) => jsx(`button`, { class: `btn ton kachel`, onClick: () => (setErg(null), setArt(x)), children: kachel(x === `Niederreiten` ? `sturm` : x === `Hufschlag` ? `herzbruch` : `sturz`, x) }, x)),
    jsx(Sheet, { open: !!art, onClose: () => setArt(``), children: art && jsx(Fragment, { children: [
      jsx(`h3`, { children: art }),
      jsx(`div`, { class: `small muted`, children: `${ROSS[art]} (WdS S. 104)` }),
      sperre && jsx(`div`, { class: `hinweis`, children: sperre }),
      jsx(ZielWahl, { held: e }),
      art === `Trampeln` && ziel && !amBoden && jsx(`div`, { class: `small warn-text`, children: `${ziel.name} liegt nicht am Boden. Trampeln geht nur gegen Gestürzte.` }),
      art === `Niederreiten` && jsx(Q, { l: `Anlauf in Schritt (TP ${niederreitTP(anlauf)})`, v: anlauf, set: setAnlauf, min: 1, max: 99 }),
      art !== `Niederreiten` && jsx(`div`, { class: `small`, style: `margin-top:8px`, children: `Pferd: AT ${n.at || 11}, TP ${n.tp || `1W6+2`}. Ändern unter „Reittier“.` }),
      erg && jsx(WurfErgebnis, { e: erg }),
      jsx(`button`, { class: `btn block`, style: `margin-top:14px`, disabled: !!sperre || zielOffen(e) || (art === `Niederreiten` && anlauf < (Number(n.gs) || 0)), onClick: los, children: zielOffen(e) ? `Zuerst das Ziel wählen` : art === `Niederreiten` && anlauf < (Number(n.gs) || 0) ? `Anlauf zu kurz (mindestens ${n.gs} Schritt)` : erg ? `Noch einmal würfeln` : `Würfeln` }),
    ] }) }),
  ] });
}

export { RossManoever };
