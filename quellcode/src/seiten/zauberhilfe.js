// Herdfeuer – Bausteine rund ums Zaubern und Beschwören (seit 1.137)
import { mz } from '../zeichen.js';
import { Fragment, aktHeld, heldAendern, heldWerte, jsx, letzterWurf, useState } from '../app.js';
import { P, Rn, runden, zauberDaten } from '../kern/werte.js';
import { gesenkt, istPatzer, schutzgeist } from '../kern/schutzgeist.js';
import { blutVorrat } from '../kern/blutmagie.js';
import { UNTOTE, beschwoerungZahlen, bindbar, bundsaenger, dienstKosten, druidenrache, istSkelettarius, nachtBindung, ottaBeginnen, racheZurueck, skelettKosten } from '../kern/beschwoerung.js';
import { G, InfoI, Sheet, WurfErgebnis, talentProbe } from './bausteine.js';
import { Zeile } from './fallen.js';
import { Q } from './held.js';

let klein = (x) => jsx(`div`, { class: `small muted`, style: `margin-top:4px`, children: x }),
  kasten = (kinder) => jsx(`div`, { class: `card`, style: `background:var(--surface2);box-shadow:none`, children: kinder });

function SelbstProbe({ titel, mod, folge }) {
  let e = aktHeld.value, [erg, setErg] = useState(null), [msg, setMsg] = useState(``);
  return jsx(Fragment, { children: [
    jsx(`button`, { class: `btn ton block`, style: `margin-top:8px`, onClick: () => {
      setMsg(``);
      if (!e.talente?.Selbstbeherrschung) return setMsg(`Das Talent Selbstbeherrschung ist nicht eingetragen.`);
      let r = talentProbe(e, heldWerte.value, `Selbstbeherrschung`, { mod, sf: {} });
      r = { ...r, titel, text: `${r.text} – ${folge[r.ok ? 0 : 1]}` };
      (setErg(r), (letzterWurf.value = r), heldAendern(() => {}, { art: `Talentprobe`, text: `${titel}: ${r.text}` }));
    }, children: `Selbstbeherrschung${mod ? ` +${mod}` : ``} würfeln` }),
    msg && jsx(`div`, { class: `hinweis`, children: msg }),
    erg && jsx(WurfErgebnis, { e: erg, kompakt: !0 }),
  ] });
}
/** Vorteil Schutzgeist: nach einer Talent- oder Eigenschaftsprobe (WdH S. 256) */
function SchutzgeistBlock({ stand, erg, onErg }) {
  let e = aktHeld.value, asp = heldWerte.value.asp, [an, setAn] = useState(!1), [msg, setMsg] = useState(``);
  if (!e.vn?.Schutzgeist || !stand || asp <= 0) return null;
  let tu = (weg, nr) => { try { let r = schutzgeist(e, stand, erg, weg, nr); (heldAendern((h) => { r.aenderung(h); }, { art: `Schutzgeist`, text: `${r.erg.text} · −${asp} AsP` }), (letzterWurf.value = r.erg), onErg(r.erg)); } catch (x) { setMsg(x.message); } },
    knopf = (text, weg, nr) => jsx(`button`, { type: `button`, class: `chip`, onClick: () => tu(weg, nr), children: text }, `${weg}${nr ?? ``}`);
  return kasten([
    jsx(Zeile, { t: `Schutzgeist`, s: `in Bedrängnis: alle ${asp} AsP einsetzen (Meisterentscheid)`, an, set: setAn }),
    an && jsx(`div`, { class: `chips`, style: `margin-top:8px`, children: [
      istPatzer(erg) && knopf(`Patzer abwenden`, `patzer`),
      !erg.ok && knopf(`Probe wiederholen`, `neu`),
      ...erg.wuerfel.map((x, i) => gesenkt(x.w, asp) < x.w && knopf(`${x.eig ?? stand.name}: ${x.w} → ${gesenkt(x.w, asp)}`, `wurf`, i)),
    ] }),
    msg && jsx(`div`, { class: `hinweis`, children: msg }),
  ]);
}
/** SF Zauber bereithalten: nach gelungenem Zauber (WdH S. 291) */
function ZauberHalten({ asp }) {
  let e = aktHeld.value, t = heldWerte.value, [an, setAn] = useState(!1);
  if (!P(e, `Zauber bereithalten`)) return null;
  return kasten([
    jsx(Zeile, { t: `Zauber bereithalten`, s: `bis zu ${t.eig.MU} Aktionen (MU)`, an, set: setAn }),
    an && klein(`Nur die Aktion Schritt ist frei. Für jede andere Aktion ist eine Probe nötig, erschwert um die halben AsP.`),
    an && jsx(SelbstProbe, { titel: `Zauber bereithalten`, mod: runden(asp / 2), folge: [`der Zauber bleibt bereit`, `der Zauber geht los und trifft das nächste gültige Ziel, zuerst den Zauberer`] }),
  ]);
}
/** SF Zauber unterbrechen: während der Zauberdauer (WdH S. 291) */
function ZauberUnterbrechen() {
  let [an, setAn] = useState(!1);
  if (!P(aktHeld.value, `Zauber unterbrechen`)) return null;
  return jsx(Fragment, { children: [
    jsx(Zeile, { t: `Zauber unterbrechen`, s: `während der Zauberdauer eine einzelne Aktion ausführen`, an, set: setAn }),
    an && jsx(SelbstProbe, { titel: `Zauber unterbrechen`, mod: 0, folge: [`weiterzaubern möglich`, `der Zauber kann nicht fortgesetzt werden`] }),
  ] });
}

/** Zahlung im Beschwörungsfenster */
function BeschwKosten({ titel, vor, blut, setBlut, hinweis, text, nach }) {
  let e = aktHeld.value, t = heldWerte.value, [n, setN] = useState(null), [fertig, setFertig] = useState(!1), [msg, setMsg] = useState(``), b = blutVorrat(e), w = n ?? vor;
  return kasten([
    jsx(`b`, { children: titel }),
    hinweis && klein(hinweis),
    b > 0 && !fertig && jsx(Zeile, { t: `Mit Blutmagie bezahlen`, s: `${b} AsP aus Blut, der Rest aus eigenen AsP`, an: blut, set: setBlut }),
    jsx(Q, { l: `AsP (vorhanden ${t.asp})`, v: w, set: setN, min: 0 }),
    msg && jsx(`div`, { class: `hinweis`, children: msg }),
    jsx(`button`, { class: `btn block`, style: `margin-top:8px`, disabled: fertig || w <= 0, onClick: () => {
      setMsg(``);
      try {
        beschwoerungZahlen(structuredClone(e), w, blut);
        heldAendern((h) => beschwoerungZahlen(h, w, blut), { art: `AsP`, text: `${text}: −${w} AsP${blut ? ` (zuerst aus Blut)` : ``}` });
        (setFertig(!0), nach?.());
      } catch (x) { setMsg(x.message); }
    }, children: fertig ? `Abgezogen` : `Abziehen` }),
  ]);
}
/** Kosten der Anrufung */
function AnrufungKosten({ zauber, ok, blut, setBlut, untote }) {
  let e = aktHeld.value, sk = istSkelettarius(zauber) ? skelettKosten(e, untote.art, untote.n) : null, txt = String(zauberDaten.get(zauber)?.kosten ?? ``),
    voll = sk ? sk.asp : /^\d+$/.test(txt.trim()) ? Number(txt) : 0;
  return jsx(BeschwKosten, { titel: `Anrufung bezahlen`, vor: voll, blut, setBlut, text: zauber,
    hinweis: [sk ? `${untote.n} × ${UNTOTE[untote.art].name}; Kontrolle ${sk.kontrolle} AsP je ${sk.sr > 1 ? `${sk.sr} Spielrunden` : `Spielrunde`}` : voll ? null : `Kosten laut Zauber: ${txt || `bitte nachschlagen`}`, ok ? null : `Misslungen: Betrag nach Zauberbeschreibung anpassen.`].filter(Boolean).join(` · `) });
}
/** Dienst bezahlen, Dämon binden */
function DienstKosten({ zauber, typ, bez, zfp, blut, setBlut, untote }) {
  let e = aktHeld.value, sk = istSkelettarius(zauber) ? skelettKosten(e, untote.art, untote.n) : null, [n, setN] = useState(sk ? sk.kontrolle : typ === 4 ? 0 : 7), [rab, setRab] = useState(0), [name, setName] = useState(``), [geb, setGeb] = useState(!1),
    hoch = typ === 1 && P(e, `Höhere Dämonenbindung`), k = sk ? n : dienstKosten(e, typ, n, { bez, zfp: rab });
  return jsx(Fragment, { children: [
    kasten([
      jsx(`b`, { children: sk ? `Kontrolle der Untoten` : `Dienst` }),
      jsx(Q, { l: sk ? `Kosten je ${sk.sr > 1 ? `${sk.sr} Spielrunden` : `Spielrunde`}` : `Normalkosten des Dienstes`, v: n, set: setN, min: 0 }),
      !sk && !hoch && zfp > 2 && jsx(Q, { l: `ZfP* für Rabatt (je 3: −10 %, höchstens 50 %)`, v: rab, set: setRab, min: 0, max: Math.min(15, zfp) }),
      !sk && hoch && klein(`SF Höhere Dämonenbindung: zwei Drittel der Kosten`),
      !sk && bez > 0 && klein(`Bezahlung über Normalkosten: +${20 * bez} %`),
    ]),
    jsx(BeschwKosten, { titel: sk ? `Kontrolle bezahlen` : `Dienst bezahlen`, vor: k, blut, setBlut, text: `${zauber}, ${sk ? `Kontrolle` : `Dienst`}` }, k),
    typ === 1 && bindbar(e, zauber) && kasten([
      jsx(`b`, { children: [`Dauerhaft binden`, jsx(InfoI, { text: `Dienst Bindung: 7 AsP, danach jede Nacht 1W6 AsP oder LeP (WdZ S. 181).` })] }),
      jsx(`input`, { class: `f`, style: `margin-top:8px`, placeholder: `Name des Dämons`, 'aria-label': `Name des Dämons`, value: name, onInput: (x) => setName(x.target.value) }),
      jsx(`button`, { class: `btn ton block`, style: `margin-top:8px`, disabled: geb, onClick: () => { (heldAendern((h) => { (h.magie.gebunden ??= []).push({ id: Rn(), name: name.trim() || (/maior/i.test(zauber) ? `Gehörnter Dämon` : `Niederer Dämon`) }); }, { art: `Magie`, text: `Dämon gebunden: ${name.trim() || zauber}` }), setGeb(!0)); }, children: geb ? `Gebunden – siehe Rituale` : `Als gebunden eintragen` }),
    ]),
  ] });
}
/** Karte auf der Ritualseite: gebundene Dämonen und Druidenrache */
function BindungsKarte() {
  let e = aktHeld.value, g = e.magie.gebunden ?? [], [q, setQ] = useState(`asp`), [msg, setMsg] = useState(``), b = blutVorrat(e);
  return jsx(Fragment, { children: [
    e.magie.rache && jsx(`div`, { class: `hinweis`, children: [
      jsx(`b`, { children: `Druidenrache wirkt` }), klein(`+${e.magie.rache.asp} AsP, alle ZfW verdreifacht. Der Held stirbt spätestens nach einer Stunde.`),
      jsx(`button`, { class: `btn txt`, onClick: () => heldAendern(racheZurueck, { art: `Magie`, text: `Druidenrache zurückgenommen` }), children: `Rückgängig machen` }),
    ] }),
    g.length > 0 && jsx(`div`, { class: `card`, children: [
      jsx(`h2`, { children: `Gebundene Dämonen` }),
      klein(`Jede Nacht 1W6 je Dämon (WdZ S. 181).`),
      jsx(G, { value: q, options: [[`asp`, `AsP`], [`lep`, `LeP`], ...(b ? [[`blut`, `Blut (${b})`]] : [])], onChange: setQ }),
      ...g.map((d) => jsx(`div`, { class: `row`, style: `margin-top:10px;align-items:center`, children: [
        jsx(`span`, { class: `grow`, children: d.name }),
        jsx(`button`, { class: `btn ton`, onClick: () => { let r, w = Math.random(); r = nachtBindung(structuredClone(e), d.id, q, () => w); r.ok && heldAendern((h) => { nachtBindung(h, d.id, q, () => w); }, { art: `AsP`, text: r.text }); setMsg(r.text); }, children: `Nacht bezahlen` }),
        jsx(`button`, { class: `btn txt`, 'aria-label': `${d.name} entlassen`, onClick: () => heldAendern((h) => { h.magie.gebunden = h.magie.gebunden.filter((x) => x.id !== d.id); }, { art: `Magie`, text: `${d.name}: Bindung beendet` }), children: mz(`✕`) }),
      ] }, d.id)),
      msg && jsx(`div`, { class: `hinweis`, children: msg }),
    ] }),
  ] });
}
function RacheKnopf() {
  let e = aktHeld.value, t = heldWerte.value;
  if (e.magie.rache) return klein(`Umgewandelt. Zurücknehmen lässt es sich auf der Seite Rituale.`);
  return jsx(`button`, { class: `btn block`, style: `margin-top:12px`, onClick: () => heldAendern((h) => { druidenrache(h); }, { art: `Ritual`, text: `Druidenrache: LeP, AuP, KO, CH und MU in AsP umgewandelt` }), children: `+${t.lep + t.aup + t.eig.KO + t.eig.CH + t.eig.MU} AsP umwandeln` });
}
/** Ottagaldr (SRD S. 72) */
function OttaBlatt({ onClose }) {
  let e = aktHeld.value, t = heldWerte.value, [rolle, setRolle] = useState(t.magiebegabt ? `nutz` : `sing`), [lep, setLep] = useState(5), [rune, setRune] = useState(5), [hilfe, setHilfe] = useState(0), [erg, setErg] = useState(null), [msg, setMsg] = useState(``);
  return jsx(Sheet, { open: !0, onClose, children: [
    jsx(`h3`, { children: [`Ottagaldr`, jsx(InfoI, { text: `Alle brauchen die gleiche Ottarune und stehen auf dem Runenschiff. Beginn 1 Spielrunde, danach eine halbe Stunde (Stäbe, Ringe, Dschinnenlampen S. 72).` })] }),
    jsx(G, { value: rolle, options: [[`sing`, `Bundsänger`], [`nutz`, `Zauberkundiger`]], onChange: (v) => (setRolle(v), setErg(null), setMsg(``)) }),
    jsx(Q, { l: `RkP* der eigenen Ottarune`, v: rune, set: setRune, min: 0, max: 40 }),
    jsx(Q, { l: rolle === `sing` ? `LeP spenden` : `Gespendete LeP der Mannschaft`, v: lep, set: setLep, min: 1, max: rolle === `sing` ? 40 : 999 }),
    rolle === `sing` && jsx(Q, { l: `Hilfe durch den Skalden`, v: hilfe, set: setHilfe, min: 0, max: 40 }),
    klein(rolle === `sing` ? `Selbstbeherrschung +7. AuP in gleicher Höhe und 1 Erschöpfung gehen immer verloren.` : `Reicht für höchstens ${rune} Zauber. Jeder Zauber: Probe +2, 1W6 AsP mehr, 2 Erschöpfung.`),
    e.magie.otta > 0 && jsx(`div`, { class: `hinweis`, children: `Aktiv: ${blutVorrat(e)} AsP der Mannschaft, noch ${e.magie.otta} Zauber.` }),
    msg && jsx(`div`, { class: `hinweis`, children: msg }),
    erg && jsx(WurfErgebnis, { e: erg }),
    jsx(`button`, { class: `btn block`, style: `margin-top:12px`, onClick: () => {
      setMsg(``);
      try {
        if (rolle === `sing`) { let r = bundsaenger(e, t, { lep, rune, hilfe }); (setErg(r.erg), (letzterWurf.value = r.erg), heldAendern(r.aenderung, { art: `Talentprobe`, text: r.erg.text })); }
        else (ottaBeginnen(structuredClone(e), lep, rune), heldAendern((h) => ottaBeginnen(h, lep, rune), { art: `Ritual`, text: `Ottagaldr: ${lep} AsP der Mannschaft für höchstens ${rune} Zauber` }), setMsg(`Im Zauber- oder Ritualfenster jetzt „Mit Ottagaldr bezahlen“ einschalten.`));
      } catch (x) { setMsg(x.message); }
    }, children: rolle === `sing` ? `Würfeln` : `Kraft aufnehmen` }),
    e.magie.otta > 0 && jsx(`button`, { class: `btn txt block`, onClick: () => heldAendern((h) => { h.magie.otta = 0; h.magie.blutAsP = 0; }, { art: `Ritual`, text: `Ottagaldr beendet` }), children: `Ottagaldr beenden` }),
  ] });
}

export { SchutzgeistBlock, AnrufungKosten, BindungsKarte, DienstKosten, OttaBlatt, RacheKnopf, ZauberHalten, ZauberUnterbrechen };
