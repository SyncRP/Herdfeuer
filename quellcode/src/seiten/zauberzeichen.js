// Herdfeuer – Zauberzeichen: erstellen, aktivieren, wieder aufladen (seit 1.159)
import { Fragment, aktHeld, heldAendern, heldWerte, jsx, letzterWurf, useState } from '../app.js';
import { ZEICHEN_DAUER, ZEICHEN_HANDWERK } from '../daten/zauberzeichen.js';
import { J } from '../kern/kampf.js';
import { Kn } from '../kern/werte.js';
import { ohneGrundSF, zeichenAsP, zeichenDauer, zeichenGelernt, zeichenKomplex, zeichenRK, zeichenText, zeichenVon } from '../kern/zauberzeichen.js';
import { mz } from '../zeichen.js';
import { Fa, InfoI, ModWahl, Sheet, WurfErgebnis, Zaehler, talentProbe } from './bausteine.js';

const kannZeichen = (h) => !!(h.sf?.Zauberzeichen || h.sf?.Runenkunde || zeichenGelernt(h).length || h.magie?.zeichen?.length);

/** Reiter „Zeichen“ auf der Magie-Seite */
function ZeichenSeite() {
  let h = aktHeld.value,
    [offen, setOffen] = useState(null),
    gelernt = zeichenGelernt(h).filter((z) => !z.zu),
    fertig = h.magie?.zeichen ?? [],
    runen = !!h.sf?.Runenkunde && !(h.magie?.rk ?? []).some((r) => /Runen/i.test(r.name));
  return jsx(Fragment, { children: [
    runen && jsx(`div`, { class: `hinweis`, children: [
      jsx(`div`, { children: `Mit der SF Runenkunde beginnt die Ritualkenntnis (Runenzauberei) auf RkW 3.` }),
      jsx(`button`, { class: `btn`, style: `margin-top:8px`, onClick: () => heldAendern((t) => { t.magie.rk = [...(t.magie.rk ?? []), { id: `runen`, name: `Runenzauberei`, spalte: `E`, rkw: 3 }]; }, { art: `Magie`, text: `Ritualkenntnis (Runenzauberei) mit RkW 3 eingetragen` }), children: `Eintragen` }),
    ] }),
    fertig.length > 0 && jsx(`h2`, { children: `Angebrachte Zeichen` }),
    fertig.map((x) => jsx(FertigesZeichen, { x, onLaden: () => setOffen({ n: x.n, alt: x }) }, x.id)),
    jsx(`h2`, { children: `Zeichen erstellen` }),
    !gelernt.length && jsx(`div`, { class: `leer`, children: `Noch kein Zeichen gelernt. Glyphen, Kreise und Runen lernst du einzeln bei den Sonderfertigkeiten (Gruppe „Zauberzeichen“).` }),
    jsx(`div`, { class: `list`, children: gelernt.map((z) => jsx(`button`, { class: `item`, onClick: () => setOffen({ n: z.n }), children: [
      jsx(`div`, { class: `grow`, children: [jsx(`div`, { class: `t`, children: z.n }), jsx(`div`, { class: `s`, children: `Komplexität ${z.kFrei ? `nach Meister` : z.k} · ${z.kFrei ? `–` : zeichenAsP(z.k)} AsP · ${z.s.replace(` `, ` S. `)}` })] }),
    ] }, z.n)) }),
    jsx(Sheet, { open: !!offen, onClose: () => setOffen(null), children: offen && jsx(ZeichenFenster, { ...offen, fertig: () => setOffen(null) }) }),
  ] });
}

function FertigesZeichen({ x, onLaden }) {
  let z = zeichenVon(x.n);
  if (!z) return null;
  return jsx(`div`, { class: `card`, children: [
    jsx(`div`, { class: `row`, style: `gap:8px`, children: [
      jsx(`div`, { class: `grow`, children: [jsx(`b`, { children: x.n }), x.ziel && ` auf ${x.ziel}`] }),
      jsx(`button`, { class: `icon-btn`, "aria-label": `${x.n} entfernen`, onClick: () => confirm(`${x.n} entfernen?`) && heldAendern((t) => { t.magie.zeichen = t.magie.zeichen.filter((q) => q.id !== x.id); t.kampf.effekte = (t.kampf.effekte ?? []).filter((q) => q.zeichen !== x.id); }, { art: `Magie`, text: `Zauberzeichen ${x.n} entfernt` }), children: mz(`✕`) }),
    ] }),
    jsx(`div`, { class: `small muted`, children: x.aktiv ? `Aktiv ${x.dauer}, RkP* ${x.p}` : `Ruht, nur du kannst es wieder aufladen` }),
    x.aktiv && jsx(`div`, { class: `small`, style: `margin-top:6px`, children: zeichenText(z, x.p, x.w) }),
    x.zusatz && jsx(`div`, { class: `small muted`, children: `mit ${x.zusatz}${x.zusatz === `Schutzsiegel` && x.aktiv ? `: ${zeichenText(zeichenVon(`Schutzsiegel`), x.p, x.w)}` : ``}` }),
    jsx(`div`, { class: `row`, style: `margin-top:8px;gap:8px`, children: [
      x.aktiv && jsx(`button`, { class: `btn ton`, onClick: () => heldAendern((t) => { t.magie.zeichen = t.magie.zeichen.map((q) => (q.id === x.id ? { ...q, aktiv: !1 } : q)); t.kampf.effekte = (t.kampf.effekte ?? []).filter((q) => q.zeichen !== x.id); }, { art: `Magie`, text: `${x.n} erloschen` }), children: `Ausgelöst oder abgelaufen` }),
      !x.aktiv && jsx(`button`, { class: `btn`, onClick: onLaden, children: `Wieder aufladen` }),
    ] }),
  ] });
}

function ZeichenFenster({ n, alt, fertig }) {
  let h = aktHeld.value,
    w = heldWerte.value,
    z = zeichenVon(n),
    talente = ZEICHEN_HANDWERK.filter((t) => h.talente?.[t] && (t !== `Tätowieren` || z.art === `Rune`)).sort((a, b) => (h.talente[b].taw ?? 0) - (h.talente[a].taw ?? 0)),
    rks = zeichenRK(h, z),
    [tal, setTal] = useState(talente[0] ?? ``),
    [rk, setRk] = useState(rks[0]?.id ?? ``),
    [ziel, setZiel] = useState(alt?.ziel ?? ``),
    [selbst, setSelbst] = useState(!!alt?.selbst),
    [opt, setOpt] = useState({ dauer: alt?.siegel ?? 0, namen: 0, ausloeser: alt?.ausloeser ?? 0, zusatz: ``, gruppe: !1, name: 0, grund: 0 }),
    [mod, setMod] = useState(0),
    [bau, setBau] = useState(null),
    [akt, setAkt] = useState(null),
    [msg, setMsg] = useState(``),
    ohne = ohneGrundSF(h, z),
    zusatz = zeichenGelernt(h).filter((q) => q.zu && (q.art === `Rune`) === (z.art === `Rune`)),
    k = alt?.k ?? zeichenKomplex(z, opt),
    asp = zeichenAsP(k),
    bonus = bau?.ok ? Math.floor((bau.punkte ?? 0) / 2) : 0,
    rkw = (h.magie.rk ?? []).find((r) => r.id === rk)?.rkw ?? 0,
    dauer = zeichenDauer(z, rkw, opt.dauer),
    staerke = alt?.staerke ?? (z.art === `Kreis` ? (opt.gruppe ? 3 : 0) + opt.name : 0),
    erstellen = () => {
      let e = talentProbe(h, w, tal, { mod: mod + k, sf: {} });
      (setMod(0), setBau({ ...e, titel: `${n}: anfertigen` }), (letzterWurf.value = e));
      heldAendern(() => {}, { art: `Talentprobe`, text: `${n} anfertigen – ${e.text}` });
    },
    aktivieren = () => {
      setMsg(``);
      try {
        let e = Fa(h, w, { name: `${n} (Aktivierung)`, probe: [`KL`, `IN`, `FF`], rk }, mod, void 0, { posten: [[`TaP* aus dem Anfertigen (je 2 einer, SRD S. 61)`, -bonus], [`ohne SF Zauberzeichen (WdZ S. 59)`, ohne ? 3 : 0], [`besonderer Auslöser (SRD S. 62)`, opt.ausloeser]] });
        if (w.asp < asp) return setMsg(`Dafür brauchst du ${asp} AsP, vorhanden sind ${w.asp}.`);
        (setAkt(e), (letzterWurf.value = e));
        // Kreise: +3 gegen eine einzelne Untergruppe, dazu die Qualität des Wahren Namens (SRD S. 67)
        let p = Math.max(1, e.punkte ?? 0) + staerke,
          verdorben = !e.ok && (e.zwanziger ?? 0) >= 2,
          id = alt?.id ?? Kn(),
          eff = e.ok && z.eff && selbst ? z.eff(p, rkw, w.ws) : null;
        heldAendern((t) => {
          // misslungene Aktivierung: halbe Kosten wie bei Ritualen
          J(t, `asp`, -(e.ok ? asp : Math.ceil(asp / 2)), !0);
          if (verdorben && alt) t.magie.zeichen = (t.magie.zeichen ?? []).filter((q) => q.id !== id);
          if (!e.ok) return;
          let neu = { id, n, ziel: selbst ? t.name || `dich selbst` : ziel.trim(), selbst, k, p, w: rkw, siegel: opt.dauer, ausloeser: opt.ausloeser, staerke, dauer: z.art === `Rune` || opt.dauer === 3 ? dauer.text : `für ${dauer.text}`, aktiv: !0, ...(opt.zusatz || alt?.zusatz ? { zusatz: opt.zusatz || alt.zusatz } : {}) };
          t.magie.zeichen = [...(t.magie.zeichen ?? []).filter((q) => q.id !== id), neu];
          t.kampf.effekte = (t.kampf.effekte ?? []).filter((q) => q.zeichen !== id);
          eff && t.kampf.effekte.push({ id: Kn(), name: n, zeichen: id, rest: dauer.tage ?? 999, einheit: `Tage`, mods: eff });
        }, { art: `Ritual`, text: `${e.text} – −${e.ok ? asp : Math.ceil(asp / 2)} AsP` });
      } catch (x) { setMsg(x.message); }
    };
  if (!rks.length) return jsx(Fragment, { children: [jsx(`h3`, { children: n }), jsx(`div`, { class: `hinweis`, children: z.art === `Rune` ? `Dafür brauchst du die Ritualkenntnis (Runenzauberei).` : `Dafür brauchst du die Ritualkenntnis Gildenmagie, Alchimie, Kristallomantie, Zibilja oder Geister binden.` })] });
  let zaehler = (l, key, max, info) => jsx(`div`, { class: `row`, style: `margin-top:10px;gap:8px;align-items:center`, children: [jsx(`span`, { class: `grow`, children: [l, info && jsx(InfoI, { text: info })] }), jsx(Zaehler, { value: opt[key], min: 0, max, onChange: (v) => setOpt({ ...opt, [key]: v }) })] });
  return jsx(Fragment, { children: [
    jsx(`h3`, { children: alt ? `${n} wieder aufladen` : n }),
    jsx(`div`, { class: `small muted`, children: `Komplexität ${k} · ${asp} AsP · ${alt ? Math.max(1, Math.round(k / 2)) : k} ZE · ${z.art === `Rune` ? `wirkt ` : `wirkt `}${dauer.text}` }),
    !akt && !bau && !alt && jsx(Fragment, { children: [
      z.art === `Rune` && jsx(`label`, { class: `row`, style: `gap:8px;margin-top:12px`, children: [jsx(`input`, { type: `checkbox`, checked: selbst, onChange: (e) => setSelbst(e.target.checked) }), `Auf mir selbst${z.eff ? ` (Werte rechnen mit)` : ``}`] }),
      !selbst && jsx(Fragment, { children: [jsx(`label`, { class: `fl`, children: `Worauf?` }), jsx(`input`, { class: `f`, value: ziel, placeholder: z.art === `Kreis` ? `z. B. Boden der Kammer` : `z. B. Truhe, Schwert, Tür`, onInput: (e) => setZiel(e.target.value) })] }),
      z.kFrei && zaehler(`Komplexität (legt der Meister fest)`, `grund`, 12, `Das Buch nennt für diesen Kreis nur die Lernkosten. Zum Vergleich: gegen Geisterwesen 5, Niedere Dämonen 6, Elementare 7, Gehörnte Dämonen 8.`),
      jsx(`label`, { class: `fl`, children: `Handwerk` }),
      talente.length ? jsx(`select`, { class: `f`, value: tal, onChange: (e) => setTal(e.target.value), children: talente.map((t) => jsx(`option`, { value: t, children: `${t} (${h.talente[t].taw})` }, t)) }) : jsx(`div`, { class: `small warn-text`, children: `Kein passendes Handwerkstalent aktiviert.` }),
      z.art !== `Rune` && !ohne && jsx(Fragment, { children: [jsx(`label`, { class: `fl`, children: `Satinavs Siegel (längere Wirkung)` }), jsx(`select`, { class: `f`, value: opt.dauer, onChange: (e) => setOpt({ ...opt, dauer: Number(e.target.value) }), children: ZEICHEN_DAUER.map(([v, t]) => jsx(`option`, { value: v, children: t }, v)) })] }),
      z.art === `Kreis` && !ohne && jsx(`label`, { class: `row`, style: `gap:8px;margin-top:10px`, children: [jsx(`input`, { type: `checkbox`, checked: opt.gruppe, onChange: (e) => setOpt({ ...opt, gruppe: e.target.checked }) }), `Nur gegen eine Untergruppe (Stärke +3)`] }),
      z.art === `Kreis` && !ohne && zaehler(`Qualität des Wahren Namens`, `name`, 7, `Ist der Wahre Name bekannt, steigt die Stärke des Kreises um seine Qualität (SRD S. 67).`),
      !ohne && z.art !== `Kreis` && zaehler(`Ausgenommene Personen`, `namen`, 9, `Je Namenssigille Komplexität +1 (SRD S. 62).`),
      !ohne && z.art !== `Kreis` && zaehler(`Zuschlag für besonderen Auslöser`, `ausloeser`, 12, `Berührung ist frei. Andere Auslöser erschweren die Aktivierung wie beim ARCANOVI, die Komplexität steigt um den halben Zuschlag (SRD S. 62).`),
      zusatz.map((q) => jsx(`label`, { class: `row`, style: `gap:8px;margin-top:10px`, children: [jsx(`input`, { type: `checkbox`, checked: opt.zusatz === q.n, onChange: (e) => setOpt({ ...opt, zusatz: e.target.checked ? q.n : `` }) }), `${q.n} (Komplexität +3)`] }, q.n)),
      jsx(ModWahl, { value: mod, onChange: setMod }),
      jsx(`button`, { class: `btn block`, style: `margin-top:14px`, disabled: !talente.length || k < 1, onClick: erstellen, children: `Anfertigen (${tal || `Handwerk`} +${k})` }),
    ] }),
    bau && !akt && jsx(Fragment, { children: [jsx(WurfErgebnis, { e: bau }), !bau.ok && jsx(Fragment, { children: [jsx(`div`, { class: `small`, style: `margin-top:8px`, children: `Das Zeichen ist unbrauchbar.${(bau.zwanziger ?? 0) >= 2 ? ` Beim Patzer merkst du es nicht (Meister).` : ``}` }), jsx(`button`, { class: `btn ton block`, style: `margin-top:12px`, onClick: () => setBau(null), children: `Neu beginnen` })] })] }),
    !akt && (alt || bau?.ok) && jsx(Fragment, { children: [
      rks.length > 1 && jsx(`select`, { class: `f`, style: `margin-top:12px`, "aria-label": `Ritualkenntnis`, value: rk, onChange: (e) => setRk(e.target.value), children: rks.map((r) => jsx(`option`, { value: r.id, children: `${r.name} (${r.rkw})` }, r.id)) }),
      bonus > 0 && jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: `${bonus * 2} TaP* erleichtern die Aktivierung um ${bonus}.` }),
      ohne && jsx(`div`, { class: `small muted`, style: `margin-top:8px`, children: `Ohne die SF Zauberzeichen um 3 erschwert.` }),
      jsx(`button`, { class: `btn block`, style: `margin-top:12px`, onClick: aktivieren, children: `Aktivieren (KL/IN/FF, −${asp} AsP)` }),
    ] }),
    akt && jsx(Fragment, { children: [
      jsx(WurfErgebnis, { e: akt }),
      akt.ok ? jsx(`div`, { class: `small`, style: `margin-top:8px`, children: zeichenText(z, Math.max(1, akt.punkte ?? 0) + staerke, rkw) }) : jsx(`div`, { class: `small`, style: `margin-top:8px`, children: (akt.zwanziger ?? 0) >= 2 ? `Patzer: Das Zeichen ist verdorben.` : `Die Aktivierung darfst du wiederholen.` }),
      jsx(`div`, { class: `row`, style: `margin-top:14px;gap:8px`, children: [
        !akt.ok && (akt.zwanziger ?? 0) < 2 && jsx(`button`, { class: `btn ton grow`, onClick: () => setAkt(null), children: `Noch einmal` }),
        jsx(`button`, { class: `btn grow`, onClick: fertig, children: `Fertig` }),
      ] }),
    ] }),
    msg && jsx(`div`, { class: `hinweis`, role: `alert`, children: msg }),
  ] });
}

export { ZeichenSeite, kannZeichen };
