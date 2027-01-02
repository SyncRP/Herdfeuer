// Herdfeuer – Begleiter im Kampf (seit 1.144): eigene Initiative, Angriff auf Gegner des Meisters, Abwehr und Treffer
import { elementHeld, gegnerWundenAn, lepAbzug, wundAbzug } from '../kern/gegner.js';
import { Fragment, aktHeld, heldAendern, jsx, letzterWurf, partyServer, partySitzung, signal, useEffect, useState } from '../app.js';
import { gegnerAbwehr, gegnerAttacke, gegnerSchaden, gegnerWesen, tpZerlegen, trefferAuf } from '../kern/gegner.js';
import { wesenZuGegner } from '../kern/wesen.js';
import { G, ModWahl, SchalterFeld, Sheet, WurfErgebnis, schadenSymbol } from './bausteine.js';
import { Q } from './held.js';
import { AngriffStand, ZielWahl, zielFrisch, fensterAngriff, zielOffen, angriffLoeschen, angriffMelden, angriffStand, schadenMelden, zielGegner } from './heldangriff.js';
import { regelAn } from '../kern/werte.js';
import { Wl, meisterKampf } from './kampf.js';
import { begleiterIniWert, begleiterMitEffekten } from './meister.js';

const beglKampfId = (h, b) => `${h}~${b}`,
  /** „held~begleiter“ → [held, begleiter]; bei Helden ist der zweite Teil leer */
  beglTeilen = (id) => String(id ?? ``).split(`~`),
  beglOffen = signal(null);

/** Begleiter, die mitkämpfen: nicht abgemeldet, für die Gruppe sichtbar, am Leben und vom Meister nicht ausgenommen */
function kampfBegleiter(h) {
  let aus = meisterKampf(h)?.lage?.helden ?? {};
  return (h?.begleiter ?? []).filter((b) => b.kampf !== !1 && !b.versteckt && b.lep > 0 && aus[beglKampfId(h.id, b.id)] !== `nicht`);
}
/** Kampfwerte eines Begleiters in der Form eines Gegners; Wundregel aus dem Bestiarium */
function begleiterGegner(b0) {
  let b = begleiterMitEffekten(b0),
    w = gegnerWesen({ wesen: b.wesen, name: b.name }),
    r = w ? wesenZuGegner(w) : { wr: `keine` };
  return { name: b.name, wesen: b.wesen, lep: b.lep, lepMax: b.lepMax, pa: Number(b.pa) || 0, rs: Number(b.rs) || 0, ko: r.ko, ws: r.ws, wr: r.wr, nieLE: r.nieLE, ini: b0.kini?.v, wunden: 0 };
}
/** Initiative für alle mitkämpfenden Begleiter ohne gültigen Wurf; ändert den übergebenen Helden */
function begleiterIniSetzen(h, t = meisterKampf(h)?.lage?.t ?? 0) {
  let l = kampfBegleiter(h).filter((b) => b.kini?.t !== t);
  for (let b of l) b.kini = { v: begleiterIniWert(begleiterMitEffekten(b)).summe, t };
  return l.map((b) => `${b.name} INI ${b.kini.v}`).join(`, `);
}
/** Treffer des Meisters auf einen Begleiter */
function begleiterTreffer(b, a) {
  let r = trefferAuf(begleiterGegner(b), { tp: a.tp, sp: !a.rs, tpA: !!a.tpA, krit: a.trArt === `krit`, keineWunde: !!a.keineWunde, erz: a.element === `Erz` });
  // 1.160: Nebenwirkungen des Elements als Hinweis (LC S. 123)
  let f = a.element ? elementHeld(a.element, a.tp, a.p ?? 0) : null,
    neben = f ? [f.ersch > 0 && `Erschöpfung +${f.ersch}`, ...f.proben.map((q) => `${q.eig}-Probe${q.mod ? ` +${q.mod}` : ``} gegen ${q.boden ? `Sturz` : `Wasser in der Lunge`}`), f.humus && `${f.humus.w} auf eine Eigenschaft`].filter(Boolean) : [];
  b.lep = r.lep;
  b.wunden = (b.wunden || 0) + r.wunden;
  return `${b.name}: ${r.sp} SP${r.wunden ? `, ${r.wunden === 1 ? `1 Wunde` : `${r.wunden} Wunden`}` : ``}, LeP ${r.lep}/${b.lepMax}${r.lep <= 0 ? ` – außer Gefecht` : ``}${neben.length ? ` – ${neben.join(`, `)}` : ``}`;
}

/** Würfelt fehlende Initiative nach (z. B. später dazugekommen) und räumt sie nach dem Kampf weg. */
function BegleiterIniWache() {
  let h = aktHeld.value,
    k = h && meisterKampf(h),
    t = k?.lage?.t ?? 0,
    an = !!h && h.kampf?.kr?.ini != null && (!k || k.aktiv),
    fehlt = an ? kampfBegleiter(h).filter((b) => b.kini?.t !== t).map((b) => b.id).join() : ``,
    alt = !!h && h.kampf?.kr?.ini == null && (h.begleiter ?? []).some((b) => b.kini);
  useEffect(() => {
    if (fehlt) {
      let text = ``;
      heldAendern((x) => { text = begleiterIniSetzen(x, t); }, { art: `Initiative`, text: `Begleiter würfeln Initiative` });
    } else alt && heldAendern((x) => (x.begleiter ?? []).forEach((b) => delete b.kini));
  }, [fehlt, alt, t, h?.id]);
  return null;
}

/** Wurffenster: Angriff oder Parade eines Begleiters */
function BegleiterWurf() {
  let o = beglOffen.value;
  return o && jsx(BegleiterWurfFenster, { o }, `${o.id}-${o.nr}-${o.wieder?.id ?? ``}`);
}
function BegleiterWurfFenster({ o }) {
  let h = aktHeld.value,
    b0 = (h?.begleiter ?? []).find((x) => x.id === o.id),
    b = b0 && begleiterMitEffekten(b0),
    a0 = b?.at?.[o.nr],
    a = a0 && { n: a0.n, at: Number(a0.at) || 0, ...(a0.auto ? { auto: !0 } : {}), ...tpZerlegen(a0.tp) },
    [mod, setMod] = useState(0),
    w = o.wieder,
    [ansage, setAnsage] = useState(w?.plus ? `Wuchtschlag` : ``),
    [x, setX] = useState(w?.plus || 2),
    [ueberr, setUeberr] = useState(!1),
    [halb, setHalb] = useState(!1),
    [erg, setErg] = useState(w?.erg ?? null),
    [hid, setHid] = useState(w?.id ?? null),
    [zielName, setZielName] = useState(w?.name ?? ``),
    [ohne, setOhne] = useState(!!w),
    [tp, setTp] = useState(a?.tp ?? ``),
    [sch, setSch] = useState(null),
    [fehler, setFehler] = useState(``),
    [gesendet, setGesendet] = useState(!1),
    zu = () => (beglOffen.value = null);
  useEffect(() => {
    if (!hid) return;
    fensterAngriff.value = hid;
    return () => (fensterAngriff.value = ``);
  }, [hid]);
  if (!b) return null;
  let wuerfeln = () => {
      let r = a ? gegnerAttacke({ name: b.name, lep: b.lep, lepMax: b.lepMax, nieLE: begleiterGegner(b0).nieLE }, a, { le: regelAn(h, `NiedrigLE`), mod, ansage, x, ueberrascht: ueberr, glueck: regelAn(h, `Glueck`) }) : gegnerAbwehr(begleiterGegner(b0), { mod, halb, le: regelAn(h, `NiedrigLE`), hohe: regelAn(h, `HoheINI`), glueck: regelAn(h, `Glueck`) });
      r.text = `${b.name}: ${r.text}`;
      (setErg(r), (letzterWurf.value = r));
      setTimeout(zielFrisch);
      // Aktionen je Kampfrunde mitzählen
      heldAendern((x) => { let z = (x.begleiter ?? []).find((y) => y.id === o.id), kr = x.kampf.kr?.nr || 0; z && ((z.akt?.kr === kr) || (z.akt = { kr, at: 0, pa: 0 }), z.akt[a ? `at` : `pa`]++); });
      let z = a && r.ok ? zielGegner(h) : null;
      z && (setZielName(z.name), setHid(angriffMelden(h, { von: b.name, n: a.n, krit: !!r.krit, halb: !!r.gluck, ...(ueberr || a.auto ? { ohneAbwehr: !0 } : {}), finte: ansage === `Finte` ? x : 0, text: a.zusatz ? `Zusatz: ${a.zusatz}` : ``, wurf: { begl: o.id, nr: o.nr, plus: ansage === `Wuchtschlag` ? x : 0, erg: { titel: r.titel, ok: !0, text: r.text, wuerfel: r.wuerfel, krit: !!r.krit } } })));
    },
    schaden = () => {
      try {
        let r = gegnerSchaden(tp, { krit: erg.krit, plus: ansage === `Wuchtschlag` ? x : 0 }),
          art = a.tpA ? `TP(A)` : a.sp ? `SP` : `TP`,
          e = { titel: `${b.name}: Schaden`, ok: !0, text: `${a.n}: ${r.tp} ${art}`, wuerfel: r.wuerfel.map((w) => (typeof w == `object` ? w : { w, s: 6 })), symbole: [schadenSymbol(r.tp, art)], schritte: r.schritte };
        (setSch(e), (letzterWurf.value = e), setFehler(``));
        hid && setGesendet(schadenMelden(hid, { tp: r.tp, tpA: !!a.tpA, sp: !!a.sp, ...(/gift/i.test(`${a.zusatz} ${a.n}`) && a.sp ? { keineWunde: !0 } : {}), t: Date.now() }));
      } catch (e) {
        setFehler(e.message);
      }
    },
    stand = angriffStand(hid);
  return jsx(Sheet, { open: !0, onClose: zu, children: [
    jsx(`h3`, { children: `${b.name} – ${a ? a.n : `Parade`}` }),
    jsx(`div`, { class: `small muted`, children: a ? [`AT ${a.at}`, a0.tp && `TP ${a0.tp}`].filter(Boolean).join(` · `) : `PA ${b.pa}` }),
    !erg && jsx(Fragment, { children: [
      a && jsx(ZielWahl, { held: h }),
      a && jsx(Fragment, { children: [
        jsx(`label`, { class: `fl`, children: `Ansage` }),
        jsx(G, { value: ansage, options: [[``, `keine`], [`Finte`, `Finte`], [`Wuchtschlag`, `Wuchtschlag`]], onChange: setAnsage }),
        ansage && jsx(Q, { l: ansage === `Finte` ? `Attacke und Abwehr erschwert um` : `Attacke erschwert, TP erhöht um`, v: x, set: setX, min: 1, max: 20 }),
        jsx(Wl, { t: `Ziel ist überrumpelt`, s: `Attacke um 5 erleichtert, keine Abwehr (WdS S. 58)`, children: jsx(SchalterFeld, { checked: ueberr, onChange: setUeberr, label: `Ziel überrumpelt` }) }),
      ] }),
      !a && jsx(Wl, { t: `Glückliche Attacke des Gegners`, s: `Abwehr nur mit halbem Wert`, children: jsx(SchalterFeld, { checked: halb, onChange: setHalb, label: `halber Wert` }) }),
      b0.akt && b0.akt.kr === (h.kampf.kr?.nr || 0) && b0.akt[a ? `at` : `pa`] > 0 && jsx(`div`, { class: `small warn-text`, role: `status`, style: `margin-top:8px`, children: `${b.name} hat in dieser Kampfrunde schon ${a ? `angegriffen` : `pariert`}.` }),
      jsx(ModWahl, { value: mod, onChange: setMod }),
      jsx(`button`, { class: `btn block`, style: `margin-top:14px`, disabled: !!a && zielOffen(h), onClick: wuerfeln, children: a && zielOffen(h) ? `Zuerst das Ziel wählen` : `Würfeln` }),
    ] }),
    erg && jsx(Fragment, { children: [
      jsx(WurfErgebnis, { e: erg }),
      hid && jsx(AngriffStand, { id: hid, name: zielName }),
      hid && stand && !stand.abwehr && !stand.ohneAbwehr && !ohne && !sch && jsx(`button`, { class: `btn txt`, onClick: () => setOhne(!0), children: `Nicht warten, Schaden würfeln` }),
      a && erg.ok && !sch && (!hid || ohne || stand?.ohneAbwehr || stand?.abwehr?.ok === !1) && jsx(`div`, { class: `row`, style: `gap:8px;margin-top:12px`, children: [
        jsx(`input`, { class: `f`, style: `width:120px;flex:none`, value: tp, placeholder: `1W6+4`, "aria-label": `Schaden des Angriffs`, onInput: (e) => setTp(e.target.value) }),
        jsx(`button`, { class: `btn grow`, disabled: !String(tp).trim(), onClick: schaden, children: `Schaden auswürfeln` }),
      ] }),
      fehler && jsx(`div`, { class: `hinweis`, role: `alert`, children: fehler }),
      sch && jsx(`div`, { class: `card`, style: `margin-top:12px`, children: [jsx(WurfErgebnis, { e: sch, kompakt: !0 }), hid && jsx(`div`, { class: `small muted`, children: gesendet ? `An den Meister geschickt – er trägt den Schaden bei ${zielName} ein.` : `Der Meister hat diesen Angriff schon abgeschlossen. Sag ihm den Schaden, falls er noch zählt.` })] }),
      jsx(`div`, { class: `row`, style: `margin-top:14px;gap:10px`, children: [
        !(w && sch) && jsx(`button`, { class: `btn ton grow`, onClick: () => w ? zu() : (hid && !stand?.schaden && angriffLoeschen(hid), setHid(null), setErg(null), setSch(null), setOhne(!1)), children: w ? `Später` : `Nochmal` }),
        jsx(`button`, { class: `btn grow`, onClick: zu, children: `Fertig` }),
      ] }),
    ] }),
  ] });
}

/** Aktionsfeld auf der Kampf-Seite für einen Begleiter */
function BegleiterAktionen({ b: b0 }) {
  let b = begleiterMitEffekten(b0),
    le = lepAbzug({ lep: b.lep, lepMax: b.lepMax, nieLE: begleiterGegner(b0).nieLE }, regelAn(aktHeld.value, `NiedrigLE`));
  return jsx(Fragment, { children: [
    jsx(`div`, { class: `small muted`, style: `margin:10px 0 8px`, children: [`LeP ${b.lep}/${b.lepMax}`, b0.kini && `INI ${b0.kini.v - wundAbzug(b0)}`, `RS ${b.rs || 0}`, b0.wunden > 0 && gegnerWundenAn() && `${b0.wunden === 1 ? `1 Wunde` : `${b0.wunden} Wunden`}`, le > 0 && `niedrige LeP: AT/PA −${le}`].filter(Boolean).join(` · `) }),
    jsx(`div`, { class: `aktionen`, children: [
      ...(b.at ?? []).map((a, nr) => jsx(`button`, { class: `akt`, onClick: () => (beglOffen.value = { id: b.id, nr }), children: [jsx(`span`, { children: a.n }), jsx(`b`, { children: a.at })] }, nr)),
      Number(b.pa) > 0 && jsx(`button`, { class: `akt`, onClick: () => (beglOffen.value = { id: b.id, nr: -1 }), children: [jsx(`span`, { children: `Parade` }), jsx(`b`, { children: b.pa })] }),
    ] }),
  ] });
}

/** Zugende eines Begleiters: Die Zugreihe darf nur der Meister weiterstellen, sein Gerät erledigt die Bitte. */
function beglZugEnde(dran) {
  let s = partySitzung.value;
  return partyServer.value.setzen(s.code, `aktionen/${s.heldId}/zugEnde`, { art: `zugEnde`, dran, t: Date.now() });
}

export { BegleiterAktionen, BegleiterIniWache, BegleiterWurf, begleiterGegner, begleiterIniSetzen, begleiterTreffer, beglKampfId, beglOffen, beglTeilen, beglZugEnde, kampfBegleiter };
