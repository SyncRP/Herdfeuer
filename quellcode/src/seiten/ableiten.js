// Herdfeuer – Talent ableiten: Probe auf ein Talent, das der Held nicht beherrscht (seit 1.164)
import { Fragment, aktHeld, heldAendern, heldWerte, jsx, letzterWurf, useState } from '../app.js';
import { ABLEITEN_EIG, ersatzFuer } from '../kern/ableiten.js';
import { eigenschaftsProbe } from '../kern/proben.js';
import { talentDaten } from '../kern/werte.js';
import { ModWahl, WurfErgebnis, talentProbe } from './bausteine.js';

function AbleitenTeil({ name }) {
  let h = aktHeld.value,
    d = talentDaten.get(name),
    l = ersatzFuer(h, name),
    [nr, setNr] = useState(0),
    [eig, setEig] = useState(d.probe[0]),
    [mod, setMod] = useState(0),
    [erg, setErg] = useState(null),
    w = l[Math.min(nr, l.length - 1)],
    wuerfeln = () => {
      let r = w ? talentProbe(h, heldWerte.value, w.n, { mod: w.z + mod }) : eigenschaftsProbe(h, heldWerte.value, eig, { mod: ABLEITEN_EIG + mod }),
        t = w ? `${name}, abgeleitet von ${w.n}` : `${name} ohne Kenntnis (${eig}-Probe)`,
        x = { ...r, titel: t, text: `${t}: ${r.text.replace(/^[^:]*: /, ``)}${!w && r.ok ? ` – zählt als 1 TaP*` : ``}`, schritte: w ? [{ text: `Zuschlag fürs Ableiten${w.sf ? ` (SF ${w.sf}: halbiert)` : ``}, steckt in der Erschwernis`, wert: `+${w.z}` }, ...r.schritte] : r.schritte };
      (setErg(x), (letzterWurf.value = x), heldAendern(() => {}, { art: `Talentprobe`, text: x.text }));
    };
  return jsx(Fragment, { children: [
    jsx(`h4`, { style: `margin:16px 0 4px`, children: `Ohne das Talent versuchen` }),
    l.length > 0
      ? jsx(`div`, { class: `chips`, children: l.map((x, i) => jsx(`button`, { type: `button`, class: `chip` + (x === w ? ` on` : ``), "aria-pressed": x === w, onClick: () => (setNr(i), setErg(null)), children: `${x.n} ${h.talente[x.n].taw} − ${x.z}` }, x.n)) })
      : jsx(`div`, { class: `chips`, children: [...new Set(d.probe)].map((x) => jsx(`button`, { type: `button`, class: `chip` + (x === eig ? ` on` : ``), "aria-pressed": x === eig, onClick: () => (setEig(x), setErg(null)), children: x }, x)) }),
    jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: w ? [`Probe auf ${w.n}, um ${w.z} erschwert`, w.hinweis, w.sf && `halbiert durch ${w.sf}`].filter(Boolean).join(` · `) : `Kein verwandtes Talent bekannt: Eigenschaftsprobe, mindestens +${ABLEITEN_EIG}. Der Meister entscheidet, ob es überhaupt geht (WdS S. 14).` }),
    jsx(ModWahl, { value: mod, onChange: setMod }),
    erg && jsx(WurfErgebnis, { e: erg }),
    jsx(`button`, { class: `btn ton block`, style: `margin-top:10px`, onClick: wuerfeln, children: erg ? `Noch einmal würfeln` : `Würfeln` }),
  ] });
}

export { AbleitenTeil };
