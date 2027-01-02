import { effektRahmen } from '../kern/zustand.js';
import { anz } from '../kern/text.js';
import { kulturGewaehlt, professionName } from '../kern/werte.js';
import { kulturVon, kulturOffen, istWanderer } from '../kern/werte.js';
import { partyDaten } from '../app.js';
import { zeitVergeht } from '../kern/kampf.js';
import { kachel, mz } from '../zeichen.js';
import { traegtMetall } from '../kern/repraesentation.js';
import { berufVon } from '../daten/handwerker.js';
// Herdfeuer – Oberfläche: held (seit 1.93.4 aus app.js ausgelagert)
import {
  $s,
  Ao,
  As,
  Bo,
  ENERGIE_N,
  Fragment,
  Fs,
  GOETTER,
  Hs,
  Icon,
  KATALOG_GRUPPEN,
  Oo,
  PORTRAIT_DA,
  Ps,
  Rs,
  Ss,
  TRAENKE,
  TRANK_QUAL,
  TRANK_ZIELE,
  Us,
  Vo,
  Ws,
  Xo,
  aktHeld,
  as,
  cs,
  ds,
  fc,
  fs,
  gegenstandKatalog,
  gs,
  heldAendern,
  heldWerte,
  jsx,
  ko,
  ks,
  letzterWurf,
  mc,
  ms,
  nachtAuftrag,
  os,
  partyServer,
  pc,
  ps,
  sheetSchliessen,
  spielerGebunden,
  ss,
  us,
  useEffect,
  useState,
  ws,
  zo,
  eigGPMax,
  nachteilGPMax,
  schlechtGPMax,
} from '../app.js';
import {
  ZONEN_KOORD,
} from '../daten/figuren.js';
import {
  J,
  _i,
} from '../kern/kampf.js';
import {
  Xi,
  Yi,
  ca,
} from '../kern/liturgie.js';
import {
  Aa,
} from '../kern/magie.js';
import {
  RechenSchritte,
  Y,
  da,
  eigeneReps,
  fremdRep,
  leitEig,
  mitVorzeichen,
  sfBoni,
} from '../kern/proben.js';
import {
  Bn,
  EIGENSCHAFTEN,
  Gn,
  Hn,
  Js,
  Kn,
  Ks,
  P,
  Un,
  Vn,
  Vs,
  Wn,
  ZONEN,
  _n,
  berechneWerte,
  hn,
  prof2Werte,
  professionDaten,
  zauberKaufStand,
  istZeichenSF,
  zauberKaufVon,
  leitAufschlag,
  leitSF,
  leitStatus,
  sfBezahlt,
  sfErsPreis,
  leitWahl,
  weltsicht,
  qs,
  rassenDaten,
  regelAn,
  rn,
  runden,
  sfDaten,
  talentDaten,
  vnDaten,
  vnWirkung,
  vnWirkungS,
  zauberDaten,
  sfAP,
  professionGP,
  berufVoraussetzung,
  handwerkWahl,
} from '../kern/werte.js';
import {
  G,
  Klappkarte,
  SchalterFeld,
  Sheet,
  WurfErgebnis,
  Zaehler,
  probe3W20,
  talentProbe,
  EffektWerte,
  InfoI,
} from './bausteine.js';
import {
  Wl,
} from './kampf.js';

function Do({ t: e, s: t, children: n }) {
  return jsx(`div`, {
    class: `row`,
    style: `margin-top:12px`,
    children: [
      jsx(`div`, {
        class: `grow`,
        children: [
          jsx(`div`, {
            children: e,
          }),
          t &&
            jsx(`div`, {
              class: `small muted`,
              children: t,
            }),
        ],
      }),
      n,
    ],
  });
}

function jo(e, t) {
  let n = Ao(e);
  return n < 0
    ? -1
    : t <= 0
      ? rn.aktivierung[n]
      : t >= 31
        ? rn.ab31[n]
        : rn.stufen[t - 1][n];
}

function Mo(e, t) {
  let n = Ao(e);
  if (n < 0)
    return {
      sp: ``,
      gekappt: !1,
    };
  let r = n + t,
    i = !1;
  return (
    r < 0 && (r = 0),
    r > rn.spalten.length - 1 && ((r = rn.spalten.length - 1), (i = !0)),
    {
      sp: rn.spalten[r],
      gekappt: i,
    }
  );
}

function No(e, t, n) {
  let r = ``,
    i = ``;
  if (t === `tal`) r = (talentDaten.get(n)?.gruppe ?? ``).toLowerCase();
  else if (t === `kt`) r = _n.get(n)?.art === `FK` ? `fernkampf` : `nahkampf`;
  else if (t === `zau`) i = (zauberDaten.get(n)?.merkmale ?? ``).toLowerCase();
  else
    return {
      v: 0,
      text: ``,
      unf: !1,
      beg: !1,
    };
  let a = n.toLowerCase(),
    o = ``,
    s = ``;
  for (let [n, c] of Object.entries(e.vn)) {
    let e = vnDaten.get(n)?.wirkung;
    if (e !== `BEGABUNG` && e !== `UNFAEHIG`) continue;
    let l = (c.ziel ?? ``).trim().toLowerCase();
    if (!l) continue;
    let u = l === a || l.split(/\s*[,;]\s*/).includes(a);
    (!u && t === `zau`
      ? (u = !!i && i.includes(l))
      : !u &&
        r &&
        ((u = l.includes(r)),
        t === `kt` &&
          (l === `kampf` ||
            l.startsWith(`kampf/`) ||
            l.startsWith(`kampftalente`)) &&
          (u = !0),
        r === `schriften` && l.includes(`sprachen`) && (u = !0)),
      u &&
        (e === `BEGABUNG`
          ? (o = `${n} (${c.ziel})`)
          : (s = `${n} (${c.ziel})`)));
  }
  return o && s
    ? {
        v: 0,
        text: `Begabung und Unfähigkeit heben sich auf: ${o} / ${s}`,
        unf: !0,
        beg: !1,
      }
    : o
      ? {
          v: -1,
          text: `Vorschlag −1 wegen ${o} (nicht zusammen mit anderen Vorteilen, SF oder Professionsboni; Spezielle Erfahrung kommt dazu)`,
          unf: !1,
          beg: !0,
        }
      : s
        ? {
            v: 1,
            text: `Vorschlag +1 wegen ${s}`,
            unf: !0,
            beg: !1,
          }
        : {
            v: 0,
            text: ``,
            unf: !1,
            beg: !1,
          };
}

function Po(e, t, n, r) {
  let i = [],
    a = ``,
    o = null,
    s = 0,
    c = 0,
    l = 0,
    u = r,
    d = !1,
    f = !1,
    p = (e, n) => Math.max(...e.map((e) => t.eig[e] ?? 0)) + (n ? 5 : 3),
    mn = (e) => Math.min(...e.filter((e) => t.eig[e] != null).map((e) => t.eig[e]));
  if (n === `eig`) {
    let n = r;
    ((a = `H`),
      (o = t.startwert[n] + e.eig[n].gest),
      (s = t.max[n]),
      (u = `Eigenschaft ${n}`),
      (c = e.verw.se.eig[n] ?? 0));
  } else if (n === `basis`) {
    let n = r;
    ((a = Oo[n]),
      (o = e.zukauf[n]),
      (u = `${ko[n]} zukaufen`),
      // 1.133: Höchstwerte für den Zukauf (WdS S. 165, 172)
      n === `mr` && (s = runden(t.eig.MU / 2)),
      n === `lep` && (s = runden(t.eig.KO / 2)),
      n === `aup` && (s = t.eig.KO),
      n === `asp` && (s = t.eig.CH));
  } else {
    let t = No(e, n, r);
    if (((l = t.v), (d = t.unf), (f = t.beg), n === `tal`)) {
      let t = talentDaten.get(r);
      ((a = t.spalte),
        (o = e.talente[r]?.taw ?? null),
        (c = e.talente[r]?.se ?? 0),
        (u = `Talent ${r}`),
        (s = p(t.probe, f)));
      let n = t.gruppe.toLowerCase();
      (n === `wissen` || n === `handwerk`) &&
        e.ers.fertig &&
        vnWirkungS(e, `Unstet`) &&
        Ao(Mo(a, l).sp) < Ao(`C`) &&
        ((l = Ao(`C`) - Ao(a)),
        i.push(
          `Nachteil Unstet: Wissens- und Handwerkstalente mindestens in Spalte C.`,
        ));
    } else if (n === `zau`) {
      let t = zauberDaten.get(r);
      ((a = t.spalte),
        (o = e.zauber[r]?.zfw ?? null),
        (c = e.zauber[r]?.se ?? 0),
        (u = `Zauber ${r}`),
        (s = p(t.probe, f)));
      let _fr = fremdRep(e, e.zauber[r]);
      _fr > 0 &&
        ((l += _fr),
        (s = mn(t.probe)),
        i.push(
          `Fremde Repräsentation (${e.zauber[r].rep}): +${_fr} Spalte${_fr > 1 ? `n` : ``}; Maximum = niedrigste Probe-Eigenschaft (WdZ S. 73).`,
        ));
      // 1.102: Merkmal steht beim Helden in „Ziel“ der SF; Hauszauber der Akademie eine Spalte billiger (WdZ)
      let hz = e.zauber[r]?.hauszauber || e.magie?.hauszauber?.includes(r);
      for (let n of Object.keys(e.sf)) {
        let d = sfDaten.get(n),
          z = String(e.sf[n]?.ziel ?? ``).trim(),
          zt = z ? `Merkmal:${z}` : String(d?.ziel ?? ``);
        if (d?.typ === `Spalte -1` && zt.trim().length > 8 && da(zt, r, ``, t.merkmale)) {
          ((l -= 1), (hz = !1),
            i.unshift(`Vorschlag −1 wegen SF „${n}“ (Merkmal passt).`));
          break;
        }
      }
      hz && ((l -= 1), i.unshift(`Vorschlag −1: Hauszauber.`));
    } else if (n === `kt`)
      ((a = _n.get(r).spalte),
        (o = e.kampf.talente[r]?.taw ?? null),
        (c = e.kampf.talente[r]?.se ?? 0),
        (u = `Kampftalent ${r}`),
        // Höchstwert: GE oder KK +3, im Fernkampf auch FF (WdS S. 18)
        (s = p(_n.get(r).art === `FK` ? [`FF`, `GE`, `KK`] : [`GE`, `KK`], f)));
    else if (n === `rk`) {
      let t = e.magie.rk.find((e) => e.id === r);
      ((a = t.spalte), (o = t.rkw), (c = t.se ?? 0), (u = t.name));
      if (eigeneReps(e).length) {
        let t = leitEig(e);
        ((s = mn([t]) + 3), i.push(`Maximum der Ritualkenntnis: Leiteigenschaft ${t} + 3 (WdZ S. 73).`));
      }
    } else
      ((a = `F`),
        (o = e.liturgiekenntnis.taw),
        (c = e.liturgiekenntnis.se ?? 0),
        (u = `Liturgiekenntnis`),
        (s = p(e.liturgiekenntnis.probe, !1)));
    t.text && i.push(t.text);
    // 1.160: Elfische Weltsicht (WdH S. 76, 262)
    if (weltsicht(e) && [`tal`, `kt`, `zau`].includes(n)) {
      let wort = n === `zau` ? `Leitzauber` : `Leittalent`,
        auf = leitAufschlag(e, n, r);
      ((l += auf), i.push(auf ? `Elfische Weltsicht: +1 Spalte, weil kein ${wort}.` : `${wort}: kein Aufschlag durch die Elfische Weltsicht.`));
    }
  }
  return {
    art: n,
    name: r,
    titel: u,
    spalte: a,
    wert: o,
    max: s,
    se: c,
    vorschlag: l,
    // 1.160: Aufschlag der Elfischen Weltsicht und die Stufen, für die er bezahlt wurde
    auf: leitAufschlag(e, n, r),
    wl: (n === `tal` ? e.talente[r] : n === `zau` ? e.zauber[r] : n === `kt` ? e.kampf.talente[r] : null)?.wl ?? [],
    hinweise: i,
    unfaehig: d,
    begabung: f,
  };
}

function Fo(e, t, n, r) {
  let i = {
      kosten: 0,
      neu: n.wert ?? 0,
      detail: [],
      warn: [],
      fehler: ``,
      text: ``,
      seEinsatz: 0,
      lehrgeld: 0,
      ze: 0,
    },
    a = Math.max(1, Math.round(r.stufen));
  if (Ao(n.spalte) < 0)
    return (
      (i.fehler = `Bitte zuerst eine gültige Steigerungsspalte (A* bis H) eintragen.`),
      i
    );
  if (n.art === `eig`) {
    let e = n.wert;
    if (e >= n.max) return ((i.fehler = `Maximum (${n.max}) erreicht.`), i);
    if (e + a > n.max)
      return (
        (i.fehler = `Höchstens ${anz(n.max - e, `Stufe`, `Stufen`)} möglich (Maximum ${n.max}).`),
        i
      );
    // 1.156: Spezielle Erfahrung auf Eigenschaften: eine Stufe in Spalte G (WdS S. 163)
    i.seEinsatz = Math.max(0, Math.min(r.seEinsatz, n.se, 1));
    for (let t = 1; t <= a; t++) {
      let sp = t <= i.seEinsatz ? Mo(n.spalte, -1).sp : n.spalte,
        r = jo(sp, e + t) * (miserabel(aktHeld.value, n.name) ? 2 : 1);
      ((i.kosten += r), i.detail.push(`${e + t - 1} → ${e + t}${t <= i.seEinsatz ? ` (Spalte ${sp}, SE)` : ``}: ${r} AP`));
    }
    return (
      (i.neu = e + a),
      (i.text = `${n.name} ${e} → ${i.neu} (Spalte ${n.spalte})`),
      i
    );
  }
  if (n.art === `basis`) {
    let e = n.name,
      r = n.wert;
    if (e === `asp` && !t.magiebegabt)
      return ((i.fehler = `Held ist nicht als magiebegabt markiert.`), i);
    if (e === `kap` && !t.geweiht)
      return ((i.fehler = `Held ist nicht als geweiht markiert.`), i);
    n.max > 0 &&
      r + a > n.max &&
      i.warn.push(
        `Zukauf über dem Höchstwert ${n.max} (${{ mr: `halber MU`, lep: `halbe KO`, aup: `KO`, asp: `CH` }[e]}).`,
      );
    for (let e = 1; e <= a; e++) {
      let t = jo(n.spalte, r + e);
      ((i.kosten += t), i.detail.push(`Punkt ${r + e}: ${t} AP`));
    }
    return (
      (i.neu = r + a),
      (i.text = `${ko[e]} zukaufen: ${anz(a, `Punkt`, `Punkte`)}, ${r} → ${i.neu} (Spalte ${n.spalte})`),
      i
    );
  }
  let o = n.spalte;
  if (r.verschiebung) {
    let e = Mo(o, r.verschiebung);
    ((o = e.sp),
      e.gekappt &&
        i.warn.push(
          `Spalte liegt rechts von H – es wird mit Spalte H gerechnet.`,
        ));
  }
  let s = regelAn(e, `Lernen`) && e.ers.fertig ? r.lern : 0;
  if (s === 1 && r.lehren < 7)
    return (
      (i.fehler = `Ein Lehrmeister braucht mindestens TaW 7 in Lehren (WdS S. 167).`),
      i
    );
  // 1.157.1: Begabung schließt nur andere Vorteile, SF und Professionsboni aus, Spezielle Erfahrung zählt dazu (WdH S. 249f.)
  i.seEinsatz = Math.max(0, Math.min(r.seEinsatz, n.se, a));
  let c = n.wert ?? 0,
    l = n.wert === null;
  for (let e = 1; e <= a; e++) {
    let t = s === 1 ? -1 : s === 3 ? (!l && c + 1 > 10 ? 2 : 1) : 0;
    e <= i.seEinsatz && --t;
    let n = t ? Mo(o, t).sp : o,
      r;
    (l
      ? ((r = jo(n, 0)),
        i.detail.push(`Aktivierung (Spalte ${n}): ${r} AP`),
        (l = !1),
        (c = 0))
      : ((r = jo(n, c + 1)),
        i.detail.push(
          `${c} → ${c + 1} (Spalte ${n}${e <= i.seEinsatz ? `, SE` : ``}${s === 1 ? `, Lehrmeister` : s === 3 ? `, Selbststudium` : ``}): ${r} AP`,
        ),
        c++),
      (i.kosten += r));
  }
  return (
    (i.neu = c),
    n.max > 0 &&
      c > n.max &&
      i.warn.push(
        `${c} liegt über dem Maximum ${n.max} (${n.hinweise.some((e) => /Maximum/.test(e)) ? `siehe Hinweis` : `höchste Probe-Eigenschaft ${n.begabung ? `+ 5 mit Begabung` : `+ 3`}`}) – nur mit Meisterentscheid zulässig.`,
      ),
    n.unfaehig &&
      !e.ers.fertig &&
      i.warn.push(`Unfähigkeit: bei der Erschaffung nicht steigerbar (WdH).`),
    s > 0 &&
      ((i.ze = i.kosten),
      i.detail.push(`Zeitaufwand: ${i.ze} Zeiteinheiten (1 ZE je AP)`),
      s === 1 &&
        ((i.lehrgeld = i.kosten * r.lehren),
        i.detail.push(
          `Lehrgeld (Faustformel): ${i.lehrgeld} Heller${r.lehren >= 15 ? ` – mindestens das Doppelte; zusätzlich 1 SE im Talent` : ``}`,
        ))),
    (i.text = `${n.titel}: ${n.wert === null ? `nicht aktiviert` : n.wert} → ${c}${i.seEinsatz ? ` (${i.seEinsatz} SE)` : ``}`),
    i
  );
}

function Io(e, t, n, r, i = 0) {
  e.ap.ausgegeben += n.kosten;
  let a = t.name,
    wl = t.auf ? { wl: [...new Set([...(t.wl ?? []), ...Array.from({ length: n.neu - (t.wert ?? -1) }, (_, k) => (t.wert ?? -1) + 1 + k)])] } : t.wl?.length ? { wl: t.wl.filter((x) => x <= (t.wert ?? -1)) } : {},
    o = Math.max(0, t.se - n.seEinsatz) + 0,
    s = regelAn(e, `Lernen`) && e.ers.fertig && r.lern === 1 && r.lehren >= 15;
  switch (
    (e.ers.fertig ||
      t.wert !== null ||
      (t.art !== `tal` && t.art !== `kt`) ||
      e.ers.neuAkt++,
    t.art)
  ) {
    case `eig`:
      e.eig[a].gest += n.neu - t.wert;
      n.seEinsatz && (e.verw.se.eig[a] = o);
      break;
    case `basis`:
      e.zukauf[a] = n.neu;
      break;
    case `tal`:
      e.talente[a] = {
        ...(e.talente[a] ?? {}),
        taw: n.neu,
        ...wl,
        se: s ? 1 : o,
      };
      break;
    case `zau`:
      e.zauber[a] = {
        ...(e.zauber[a] ?? {}),
        zfw: n.neu,
        ...wl,
        se: s ? 1 : o,
      };
      break;
    case `kt`: {
      let t = e.kampf.talente[a],
        r =
          (t?.at ?? 0) +
          (_n.get(a)?.art === `NK`
            ? Math.max(0, Math.min(i, n.neu - (t?.taw ?? 0)))
            : 0);
      e.kampf.talente[a] = {
        ...(t ?? {}),
        taw: n.neu,
        at: r,
        ...wl,
        se: s ? 1 : o,
      };
      break;
    }
    case `rk`: {
      let t = e.magie.rk.find((e) => e.id === a);
      ((t.rkw = n.neu), (t.se = o));
      break;
    }
    case `lk`:
      ((e.liturgiekenntnis.taw = n.neu), (e.liturgiekenntnis.se = o));
  }
}

/** 1.160: Leittalent oder Leitzauber selbst festlegen (Elfen) */
function LeitSchalter({ art, name, onChange }) {
  let h = aktHeld.value;
  if (![`tal`, `kt`, `zau`].includes(art) || (art === `zau` && !h.zauber?.[name])) return null;
  if (art === `zau` && (h.zauber[name].rep ?? `Elf`) !== `Elf`) return jsx(`div`, { class: `small muted`, style: `margin-top:10px`, children: `Kein Leitzauber möglich: Er ist nicht in elfischer Repräsentation gelernt.` });
  let st = leitStatus(h, art, name),
    wort = art === `zau` ? `Leitzauber` : `Leittalent`;
  return jsx(`label`, { class: `row`, style: `margin-top:10px;gap:10px;align-items:center`, children: [
    jsx(`input`, { type: `checkbox`, checked: !!st, disabled: st === `fest`, onChange: () => {
      let vorher = leitAufschlag(h, art, name),
        nachher = 0;
      heldAendern((x) => {
        if (art === `zau`) { let z = x.zauber[name]; st ? (delete z.leit, delete z.kaufLeit, delete z.kaufKLeit) : (z.leit = !0); }
        else { x.leit = { ...(x.leit ?? {}) }; st ? delete x.leit[name] : (x.leit[name] = !0); }
        nachher = leitAufschlag(x, art, name);
      });
      onChange?.(nachher - vorher);
    } }),
    jsx(`span`, { class: `grow`, children: [wort, st === `fest` ? ` (fest)` : ``] }),
    jsx(InfoI, { text: `Mit Elfischer Weltsicht steigt alles andere eine Spalte teurer. Fest sind Talente der elfischen Natur, der Kultur und der Profession sowie Zauber mit Verbreitung 5 bei Elfen und Hauszauber. Dazu kommen die Talente und je drei Zauber, die du für Kultur und Profession wählst (WdH S. 76).` }),
  ] });
}
/** Miserable Eigenschaft: steigt nur zu doppelten Kosten (WdH S. 266); welche, steht unter „Gilt für“ */
const miserabel = (h, eig) => RegExp(`\\b${eig}\\b`, `i`).test(h?.vn?.[`Miserable Eigenschaft`]?.ziel ?? ``);
/** Spalte, die beim Steigern gilt (Begabung, Unfähigkeit, Hauszauber …), damit Senken den bezahlten Preis erstattet */
const spalteBezahlt = (t) => { let v = t.vorschlag - (t.auf || 0) + (t.wl?.includes(t.wert) ? 1 : 0); return v ? Mo(t.spalte, v).sp : t.spalte; };
function Lo(e, t) {
  if (t.art === `eig`) {
    if (e.eig[t.name].gest <= 0)
      return {
        kosten: 0,
        neu: null,
        text: ``,
        fehler: `Es gibt keine Steigerung zum Zurücknehmen ('Gesteigert' = 0).`,
      };
    let n = jo(t.spalte, t.wert) * (miserabel(e, t.name) ? 2 : 1);
    return {
      kosten: n,
      neu: t.wert - 1,
      text: `${t.name} ${t.wert} → ${t.wert - 1} senken, ${n} AP erstatten`,
      fehler: ``,
    };
  }
  if (t.art === `basis`) {
    let e = t.wert;
    if (e <= 0)
      return {
        kosten: 0,
        neu: null,
        text: ``,
        fehler: `Keine zugekauften Punkte vorhanden.`,
      };
    let n = jo(t.spalte, e);
    return {
      kosten: n,
      neu: e - 1,
      text: `${ko[t.name]}: zugekauften Punkt ${e} zurücknehmen, ${n} AP erstatten`,
      fehler: ``,
    };
  }
  if (t.wert === null)
    return {
      kosten: 0,
      neu: null,
      text: ``,
      fehler: `${t.name} ist nicht aktiviert.`,
    };
  if (t.wert === 0) {
    let e = jo(spalteBezahlt(t), 0);
    return {
      kosten: e,
      neu: null,
      text: `${t.titel} deaktivieren und ${e} AP Aktivierungskosten erstatten (bei Basistalenten nicht – die sind kostenlos aktiv)`,
      fehler: ``,
    };
  }
  let n = jo(spalteBezahlt(t), t.wert);
  return {
    kosten: n,
    neu: t.wert - 1,
    text: `${t.titel} ${t.wert} → ${t.wert - 1} senken, ${n} AP erstatten`,
    fehler: ``,
  };
}

function Ro(e, t, n, r = !1) {
  ((e.ap.ausgegeben -= n.kosten),
    !e.ers.fertig &&
      n.neu === null &&
      (t.art === `tal` || t.art === `kt`) &&
      e.ers.neuAkt > 0 &&
      e.ers.neuAkt--);
  let i = t.name,
    ding = t.art === `tal` ? e.talente[i] : t.art === `zau` ? e.zauber[i] : t.art === `kt` ? e.kampf.talente[i] : null;
  ding?.wl && (ding.wl = ding.wl.filter((x) => x !== t.wert));
  switch (t.art) {
    case `eig`:
      e.eig[i].gest--;
      break;
    case `basis`:
      e.zukauf[i] = n.neu ?? 0;
      break;
    case `tal`:
      n.neu === null ? delete e.talente[i] : (e.talente[i].taw = n.neu);
      break;
    case `zau`:
      n.neu === null ? delete e.zauber[i] : (e.zauber[i].zfw = n.neu);
      break;
    case `kt`:
      n.neu === null
        ? delete e.kampf.talente[i]
        : ((e.kampf.talente[i].taw = n.neu), r && e.kampf.talente[i].at--, (e.kampf.talente[i].at = Math.max(0, Math.min(n.neu, e.kampf.talente[i].at ?? 0))));
      break;
    case `rk`: {
      let t = e.magie.rk.find((e) => e.id === i);
      t.rkw = n.neu;
      break;
    }
    case `lk`:
      e.liturgiekenntnis.taw = n.neu;
  }
}

function Ho(e) {
  let t = Math.floor(e / 1e3);
  e -= t * 1e3;
  let n = Math.floor(e / 100);
  e -= n * 100;
  let r = Math.floor(e / 10);
  return (
    (e -= r * 10),
    {
      D: t,
      S: n,
      H: r,
      K: e,
    }
  );
}

function Uo(e, t, n) {
  let r = n * zo[t],
    i = Vo(e);
  return r > i
    ? {
        ok: !1,
        neu: e,
        text: `Nicht genug Geld! Vorhanden: ${(i / 100).toFixed(2).replace(`.`, `,`)} Silbertaler.`,
      }
    : e[t] >= n
      ? {
          ok: !0,
          neu: {
            ...e,
            [t]: e[t] - n,
          },
          text: ``,
        }
      : {
          ok: !0,
          neu: Ho(i - r),
          text: `Mit anderen Münzen bezahlt, Wechselgeld neu verteilt.`,
        };
}

function Wo(e) {
  let t = e.verw.vers;
  return t.wasser === `weniger als die Hälfte` ||
    t.wasser === `kein Wasser` ||
    (t.nahrung === `keine Nahrung` && t.tageHalb >= 3)
    ? -99
    : Math.min(
        t.wasser === `etwas zu wenig` ? -2 : 0,
        t.tageHalb >= 3 ? -2 : t.tageKnapp >= 3 ? -1 : 0,
      );
}

function Go(e) {
  let t = e.verw.vers;
  return t.wasser === `weniger als die Hälfte` ||
    t.wasser === `kein Wasser` ||
    t.tageHalb >= 3
    ? 0
    : t.wasser === `etwas zu wenig` || t.tageKnapp >= 3
      ? 0.5
      : 1;
}

function Ko(e) {
  let t = e.verw.lager;
  if (!t.aktiv) return 0;
  let n = (e) => !!t.vorteile[e],
    r = e.verw.wetter.nieder;
  return (
    -+!n(`Ebener Untergrund`) -
    !n(`Trockener Untergrund`) -
    !n(`Windgeschützt`) -
    !n(`Keine Krabbeltiere`) -
    (!n(`Regengeschützt`) && /niesel/i.test(r) ? 1 : 0) -
    (!n(`Regengeschützt`) && /ergiebig|wolkenbruch/i.test(r) ? 2 : 0)
  );
}

function qo(e, t, n, r) {
  let i = e.erschoepfung,
    a = i,
    o = berechneWerte(e).eig.KO;
  if (i <= 0 || t <= 0) return ``;
  let s = Go(e);
  if (s <= 0)
    return (
      r.z(`Wasser-/Nahrungsmangel: kein Abbau von Erschöpfung`, ``),
      `, kein Abbau von Erschöpfung (Wasser-/Nahrungsmangel)`
    );
  if (
    s < 1 &&
    (r.z(
      `Wasser-/Nahrungsmangel: Abbau dauert doppelt so lange`,
      `${Math.floor(t * s)} von ${t} Std. wirksam`,
    ),
    (t = Math.floor(t * s)),
    t <= 0)
  )
    return ``;
  for (let e = 0; e < t; e++)
    if (
      (i > o ? ((i -= n ? 2 : 1), i < o && (i = o)) : (i -= n ? 4 : 2), i <= 0)
    ) {
      i = 0;
      break;
    }
  return (
    (e.erschoepfung = i),
    r.z(`Erschöpfung (${t} Std. ${n ? `Schlaf` : `Rast`})`, `${a} → ${i}`),
    `, Erschöpfung ${a} → ${i}`
  );
}

function Jo(e, t, n = Math.random) {
  let r = structuredClone(e),
    vorbei = zeitVergeht(r, { stunden: t.stunden ?? 8 }),
    i = berechneWerte(r),
    a = new RechenSchritte(),
    o = vnWirkung(r, `REG_LeP`),
    s = vnWirkung(r, `REG_AsP`),
    c = vnWirkungS(r, `Schlechte Regeneration`),
    l = Ko(r),
    u = Wo(r),
    d = r.verw.lager.aktiv && r.verw.lager.qual < 0,
    f = Y(6, n),
    // 1.125: Schlafräume und Meditationskammern der Akademien (Hallen arkaner Macht S. 14f.)
    schlafk = t.raum === `schlafkunde`,
    // Astrale Regeneration I–III +1/+2/+3, Astraler Block −2 (WdH S. 247, 260)
    arB = s < 0 ? -2 : Math.min(3, s || 0),
    // 1.136: Verwöhnt ohne Bett unter einem Dach (WdH S. 273), Sucht auf Entzug (WdH S. 271)
    verw = t.ohneBett ? Number(e.vn?.[`Verwöhnt`]?.stufe) || 0 : 0,
    entz = t.entzug ? Math.max(1, Math.round((Number(e.vn?.Sucht?.stufe) || 0) / 3)) : 0,
    // 1.156: unter sechs Stunden Schlaf keine Regeneration; Behandlung und Kälte
    kurz = Number(t.stunden) < 6,
    behandelt = Number(e.verw.behandlung) || 0,
    kalt = Number(t.kalt) || 0,
    heimweh = t.heimweh ? 1 : 0,
    inBonus = -verw + (schlafk ? 1 : t.raum === `meditation` ? 2 : 0) + arB;
  // Die luxuriöse Schlafstätte ersetzt Lagerplatz und einen eingegebenen Schlafplatz-Bonus
  schlafk && ((l = 0), (d = !1), (t = { ...t, umst: Math.min(0, t.umst || 0) }));
  // der Behandlungsbonus bleibt bis zur nächsten echten Regeneration
  kurz || t.krank || delete r.verw.behandlung;
  a.z(`LeP: 1W6`, f);
  // 1.64: alle gewürfelten Würfel anzeigen (LeP-W6, KO-W20, AsP-W6, IN-W20)
  let wl = [{ w: f, s: 6, lbl: `LeP 1W6` }];
  let p = Y(20, n),
    m = i.probe.KO + o - (c ? 2 : 0) - verw - i.maliLeP;
  wl.push({ w: p, eig: `KO`, lbl: `KO-Probe` });
  // 1.169.1: Entscheid der Runde – der Aufschlag für niedrige LeP gilt auch hier (WdS S. 57)
  i.maliLeP && a.z(`Niedrige LeP: KO-Probe erschwert`, mitVorzeichen(-i.maliLeP));
  (a.z(
    `KO-Probe (${p} gegen ${m}${o || c || verw ? `, mit Vor-/Nachteil` : ``})`,
    p <= m ? `+1` : `0`,
  ),
    p <= m ? f++ : verw && (a.z(`Verwöhnt, ohne Bett: Probe misslungen`, `−1`), f--),
    o && (a.z(`Schnelle Heilung`, mitVorzeichen(o)), (f += o)),
    c && (a.z(`Schlechte Regeneration`, `−1`), f--),
    t.umst && (a.z(`Umstände`, mitVorzeichen(t.umst)), (f += t.umst)),
    schlafk && (a.z(`Luxuriöse Schlafstätte (Schlafkunde)`, `+2`), (f += 2)),
    l && (a.z(`Lagerplatz`, mitVorzeichen(l)), (f += l)),
    u <= -99
      ? (a.z(`Wasser-/Nahrungsmangel: keine Regeneration`, `0`), (f = 0))
      : u && (a.z(`Wasser-/Nahrungsmangel`, mitVorzeichen(u)), (f += u)),
    f < 0 && (f = 0),
    d && (a.z(`Lagerplatz-Patzer: keine Regeneration`, `0`), (f = 0)),
    behandelt > 0 && f > 0 && (a.z(`Heilkunde Wunden`, `+${behandelt}`), (f += behandelt)),
    kalt && (a.z(`Kälte: Regeneration vermindert (WdS S. 146)`, mitVorzeichen(-kalt)), (f = Math.max(0, f - kalt))),
    kurz && (a.z(`Unter 6 Stunden Schlaf: keine Regeneration (WdS S. 158)`, `0`), (f = 0)),
    t.krank && (a.z(`Held ist erkrankt: keine LeP-Regeneration (WdS S. 160)`, `0`), (f = 0)),
    entz && (a.z(`Auf Entzug: keine Regeneration (WdH S. 271)`, `0`), (f = 0), (r.erschoepfung = (r.erschoepfung ?? 0) + entz), a.z(`Auf Entzug: Erschöpfung`, `+${entz}`)),
    a.z(`= LeP-Regeneration`, f),
    J(r, `lep`, f, !0));
  vorbei.length && a.z(`Über Nacht geendet: ${vorbei.join(`, `)}`, ``);
  let h = `LeP +${f}`;
  if (i.magiebegabt) {
    let _mr = P(r, `Meisterliche Regeneration`),
      _le = leitEig(r),
      e = _mr ? runden(i.eig[_le] / 3) : Y(6, n);
    (_mr || wl.push({ w: e, s: 6, lbl: `AsP 1W6` }),
      a.z(_mr ? `AsP: Meisterliche Regeneration (${_le}/3)` : `AsP: 1W6`, e),
      _mr && (a.z(`Meisterliche Regeneration: fester Bonus`, `+3`), (e += 3)),
      (p = Y(20, n)),
      wl.push({ w: p, eig: `IN`, lbl: `IN-Probe` }),
      arB && a.z(arB > 0 ? `Astrale Regeneration: IN-Probe erleichtert (WdH S. 247)` : `Astraler Block: IN-Probe erschwert`, mitVorzeichen(arB)),
      verw && a.z(`Verwöhnt, ohne Bett: IN-Probe erschwert`, mitVorzeichen(-verw)),
      inBonus - arB + verw && a.z(schlafk ? `Schlafkunde: IN-Probe erleichtert` : `Meditationskammer: IN-Probe erleichtert`, `+${inBonus - arB + verw}`),
      a.z(`IN-Probe (${p} gegen ${i.probe.IN + inBonus})`, p <= i.probe.IN + inBonus ? `+1` : `0`),
      p <= i.probe.IN + inBonus ? e++ : verw && (a.z(`Verwöhnt: Probe misslungen`, `−1`), e--),
      s && (a.z(s > 0 ? `Astrale Regeneration` : `Astrale Regeneration / Astraler Block`, mitVorzeichen(s)), (e += s)));
    let _best = null;
    for (let t of Object.keys(r.sf)) {
      let n = sfDaten.get(t);
      if (n?.typ === `AsP-Regeneration`) {
        let r = Number(n.wert) || 0;
        (!_best || r > _best[1]) && (_best = [t, r]);
      }
    }
    _best &&
      _best[1] &&
      (_mr
        ? a.z(`SF ${_best[0]}: ersetzt durch Meisterliche Regeneration`, `0`)
        : (a.z(`SF ` + _best[0], mitVorzeichen(_best[1])), (e += _best[1])));
    (t.umst && (a.z(`Umstände`, mitVorzeichen(t.umst)), (e += t.umst)),
      schlafk && (a.z(`Luxuriöse Schlafstätte (Schlafkunde)`, `+2`), (e += 2)),
      l && (a.z(`Lagerplatz`, mitVorzeichen(l)), (e += l)));
    let o = Aa(r);
    (o > 0 &&
      (r.magie.ort.typ === `in einem Nodix`
        ? (a.z(
            `Nodix (halbe Knotenstärke, WdZ S. 368)`,
            `+` + runden(o / 2),
          ),
          (e += runden(o / 2)))
        : (a.z(`Kraftlinie (halbe Linienstärke, WdZ S. 368)`, `+` + runden(o / 2)), (e += runden(o / 2)))),
      u <= -99
        ? (e = 0)
        : u && (a.z(`Wasser-/Nahrungsmangel`, mitVorzeichen(u)), (e += u)));
    let c = Yi(r);
    (c && (a.z(`Entrückung (WdG S. 244)`, mitVorzeichen(-c)), (e -= c)),
      e < 0 && (e = 0),
      d && (e = 0),
      heimweh && e > 0 && (a.z(`Heimwehkrank, fern der Heimat (WdH S. 264)`, `−1`), e--),
      kalt && e > 0 && (a.z(`Kälte`, mitVorzeichen(-kalt)), (e = Math.max(0, e - kalt))),
      kurz && (a.z(`Unter 6 Stunden Schlaf: keine Regeneration`, `0`), (e = 0)),
      t.krank && e > 1 && (a.z(`Held ist erkrankt: nur 1 AsP`, `1`), (e = 1)),
      // 1.135: länger als eine Stunde Metallrüstung getragen – keine AsP (WdZ S. 32)
      t.metall && e > 0 && (a.z(`Metallrüstung getragen: keine AsP-Regeneration (WdZ S. 32)`, `0`), (e = 0)),
      entz && e > 0 && (a.z(`Auf Entzug: keine Regeneration`, `0`), (e = 0)),
      a.z(`= AsP-Regeneration`, e),
      J(r, `asp`, e, !0),
      (h += `, AsP +${e}`));
  }
  return (
    i.geweiht &&
      regelAn(r, `KaPTag`) &&
      i.kapMax > 0 &&
      (a.z(`KaP: tägliche Regeneration (Experte, WdG S. 241)`, `+1`),
      J(r, `kap`, 1, !0),
      Xi(r, 1),
      (h += `, KaP +1`)),
    regelAn(r, `Entrueck`) &&
      r.karma.entrueckung > 0 &&
      a.z(
        `Entrückung: Schlaf (−1 je 2 Stunden)`,
        mitVorzeichen(-ca(r, t.stunden, !0)),
      ),
    (r.energie.aup = null),
    a.z(`AuP`, `auf Maximum`),
    (h += `, AuP voll` + qo(r, t.stunden, !0, a)),
    {
      erg: {
        titel: `Regeneration (Nachtruhe)`,
        ok: !0,
        text: `Nachtruhe: ${h}`,
        wuerfel: wl,
        symbole: zugewinn(i, r, [`lep`, `asp`, `kap`]),
        schritte: a.schritte,
      },
      h: r,
    }
  );
}

/** 1.145: Symbole für zurückgewonnene Energie; vorher = Werte, nachher = Held */
function zugewinn(vorher, held, arten) {
  let n = berechneWerte(held);
  return arten.map((k) => ({ art: k === `lep` ? `heil` : k, wert: n[k] - vorher[k], lbl: { lep: `LeP`, aup: `AuP`, asp: `AsP`, kap: `KaP` }[k] })).filter((x) => x.wert > 0);
}
function Yo(e, t = Math.random) {
  let n = structuredClone(e),
    r = berechneWerte(n),
    i = new RechenSchritte(),
    a = [Y(6, t), Y(6, t), Y(6, t)],
    o = a[0] + a[1] + a[2];
  i.z(`3W6 (${a.join(`+`)})`, o);
  let s = Y(20, t);
  return (
    i.z(`KO-Probe (${s} gegen ${r.probe.KO})`, s <= r.probe.KO ? `+6` : `0`),
    s <= r.probe.KO && (o += 6),
    J(n, `aup`, o, !0),
    {
      erg: {
        titel: `Verschnaufpause (AuP)`,
        ok: !0,
        text: `Verschnaufpause: AuP +${o}`,
        symbole: zugewinn(r, n, [`aup`]),
        wuerfel: a.map((e) => ({
          w: e,
          s: 6,
        })),
        schritte: i.schritte,
      },
      h: n,
    }
  );
}

function Zo(e, t, n, r = Math.random) {
  let i = structuredClone(e),
    a = berechneWerte(i);
  if (!a.geweiht) throw Error(`Nur für Geweihte.`);
  let o = i.liturgiekenntnis;
  if (o.taw === null) throw Error(`Liturgiekenntnis ist nicht aktiviert.`);
  let s = new RechenSchritte();
  (s.z(`Abstand zur letzten Regeneration`, mitVorzeichen(t)),
    n && s.z(`Weitere Modifikatoren`, mitVorzeichen(n)));
  let c = probe3W20(
      o.probe,
      o.probe.map((e) => a.probe[e]),
      o.taw,
      t + n + sfBoni(i, a, `TAL`, s),
      s,
      r, !0),
    l;
  return (
    c.ok
      ? (J(i, `kap`, c.tap, !0),
        Xi(i, c.tap),
        (l = `KaP-Regeneration: ${c.text.replace(`Punkte übrig`, `LkP*`)} → KaP +${c.tap}`))
      : (l = `KaP-Regeneration: ${c.text} → keine KaP`),
    c.einsen === 3 &&
      (l += ` – Dreifach-1: Der Meister kann eine inspirierte Liturgie gewähren (ohne AP, WdG S. 247).`),
    {
      erg: {
        titel: `KaP-Regeneration (Mirakelprobe, 4 Stunden)`,
        ok: c.ok,
        text: l,
        wuerfel: c.wu.map((e, t) => ({
          w: e,
          eig: o.probe[t],
        })),
        schritte: s.schritte,
      },
      h: i,
    }
  );
}

function Qo(e, t, n) {
  let r = structuredClone(e),
    i = new RechenSchritte();
  return {
    erg: {
      titel: `Erschöpfung abbauen`,
      ok: !0,
      text: `Erschöpfung abbauen` + (qo(r, t, n, i) || `: nichts abzubauen`),
      wuerfel: [],
      schritte: i.schritte,
    },
    h: r,
  };
}

function $o(e, t, n, r = Math.random) {
  let i = new RechenSchritte();
  if (t.wunden <= 0) throw Error(`Keine Wunden vorhanden.`);
  if (n >= 7)
    return (
      i.z(`Heilkunde: 7 TaP* oder mehr`, `Wunde geheilt`),
      {
        titel: `Wundheilung`,
        ok: !0,
        text: `Wunde durch Behandlung sofort geschlossen.`,
        wuerfel: [],
        schritte: i.schritte,
      }
    );
  let a = n > 0 ? -Math.floor(n / 2) : 3 * t.wunden;
  (i.z(
    n > 0
      ? `behandelt: KO-Probe erleichtert um TaP*/2`
      : `unbehandelt: KO-Probe +3 je offene Wunde`,
    mitVorzeichen(a),
  ),
    vnWirkungS(e, `Schlechte Regeneration`) &&
      ((a += 2), i.z(`Schlechte Regeneration`, `+2`)));
  let o = Y(20, r),
    s = t.eig.KO;
  i.z(`KO-Probe (Wurf ${o} gegen ${s - a})`, o, `KO`);
  let c = !(o > s - a || o === 20);
  return {
    titel: `Wundheilung`,
    ok: c,
    text: c
      ? `KO-Probe gelungen – eine Wunde heilt.`
      : `KO-Probe misslungen – die Wunde heilt heute nicht.`,
    wuerfel: [
      {
        w: o,
        eig: `KO`,
      },
    ],
    schritte: i.schritte,
  };
}

function es(e, t) {
  return `Heilkunde Wunden +${-2 * t} (doppelt so viel wie die LeP unter 0); die Probe dauert ${-2 * t} KR. Gelingt sie, ist die Todesgefahr gebannt und der Patient hat genau 1 LeP; misslingt sie, darf sie wiederholt werden, solange er lebt. Ohne Hilfe stirbt er nach 1W6 × ${vnWirkungS(e, `Zäher Hund`) ? `1,5 × ` : ``}KO Kampfrunden.`;
}

function ts(e) {
  let t = e.verw.reise;
  return (
    t.std *
    ((t.tempo.startsWith(`Eilm`) ? 2 : 1) +
      (t.wetter.startsWith(`widrig`) ? 1 : t.wetter.startsWith(`sehr`) ? 2 : 0))
  );
}

function ns(e, t, n, r, i) {
  n <= 0 ||
    ((e.eig[t].temp -= n),
    (e.verw.vers.verl[t] = (e.verw.vers.verl[t] ?? 0) + n),
    r.z(`${t} (Temp. Mod.)`, mitVorzeichen(-n)),
    i.push(`${t} −${n}`));
}

function rs(e, t = Math.random) {
  let n = structuredClone(e),
    r = n.verw.vers,
    i = new RechenSchritte(),
    a = [];
  if (
    (r.nahrung === `ausreichend`
      ? ((r.tageKnapp = 0), (r.tageHalb = 0), (r.tageOhne = 0))
      : (r.tageKnapp++,
        r.nahrung === `etwas zu wenig`
          ? ((r.tageHalb = 0), (r.tageOhne = 0))
          : (r.tageHalb++,
            (r.tageOhne = r.nahrung === `keine Nahrung` ? r.tageOhne + 1 : 0))),
    (r.tageWasser = r.wasser === `ausreichend` ? 0 : r.tageWasser + 1),
    r.wasser === `etwas zu wenig`)
  )
    ns(n, `KO`, 1, i, a);
  else if (r.wasser === `weniger als die Hälfte`)
    for (let e of [`FF`, `GE`, `KO`, `KK`]) ns(n, e, 2, i, a);
  else if (r.wasser === `kein Wasser`) {
    for (let e of [`FF`, `GE`, `KO`, `KK`]) ns(n, e, 3, i, a);
    let e = Y(6, t);
    (i.z(`Kein Wasser: 1W6 LeP und ebenso viel Erschöpfung`, mitVorzeichen(-e)),
      J(n, `lep`, -e, !0),
      (n.erschoepfung += e),
      a.push(`LeP −${e}`, `Erschöpfung +${e}`));
  }
  if (r.nahrung === `keine Nahrung` && r.tageHalb >= 3) {
    let e;
    if (berechneWerte(n).eig.KO <= 4) {
      for (let e of [`MU`, `KL`, `IN`, `CH`, `FF`, `GE`, `KK`])
        ns(n, e, Y(6, t), i, a);
      ((e = Y(6, t) + Y(6, t)),
        i.z(`Verhungern (KO 4 oder weniger): 2W6 SP(A)`, mitVorzeichen(-e)));
    } else
      (ns(n, `KO`, 1, i, a),
        (e = Y(6, t)),
        i.z(`Ohne Nahrung: 1W6 SP(A)`, mitVorzeichen(-e)));
    (J(n, `aup`, -e, !0),
      a.push(`AuP −${e}`),
      berechneWerte(n).eig.KO <= 0 && a.push(`KO 0: der Held verhungert!`));
  }
  // 1.157: in der Party zählt der Kalender des Meisters die Tage, sonst dieser Knopf
  let o = spielerGebunden(e) && partyDaten.value?.info?.kalender ? [] : tageVergehen(n, 1);
  let s = `Tag beendet: ${a.length ? a.join(`, `) : `keine Mangelfolgen`}${o.length ? ` | ` + o.join(`; `) : ``}`;
  return {
    erg: {
      titel: `Tag beenden`,
      ok: a.length === 0,
      text: s,
      wuerfel: [],
      schritte: i.schritte,
    },
    h: n,
    ende: o,
  };
}

/** Tage vergehen: Krankheiten, Zustände und Effekte mit Dauer laufen ab */
function tageVergehen(h, tage) {
  let o = zeitVergeht(h, { tage }).map((n) => `${n} endet`);
  for (let e of h.verw.zustaende)
    e.aktiv && e.rest !== null && e.rest !== undefined && ((e.rest -= tage), e.rest <= 0 && ((e.rest = 0), (e.aktiv = !1), o.push(`${e.name} (${e.art}) endet`)));
  return o;
}
function is(e) {
  let t = structuredClone(e),
    n = t.verw.vers;
  if (n.wasser !== `ausreichend` || n.nahrung !== `ausreichend`)
    throw Error(
      `Verluste durch Mangel bauen sich nur bei ausreichender Versorgung und völliger Ruhe ab (WdS S. 141f.).`,
    );
  let r = new RechenSchritte(),
    i = [];
  for (let e of [`FF`, `GE`, `KO`, `KK`, `MU`, `KL`, `IN`, `CH`]) {
    let a = n.verl[e] ?? 0;
    if (a > 0) {
      let o = Math.min(2, a);
      ((t.eig[e].temp += o),
        (n.verl[e] = a - o),
        r.z(`${e} erholt`, mitVorzeichen(o)),
        i.push(`${e} +${o}`));
    }
  }
  if (!i.length) throw Error(`Keine Verluste durch Mangel offen.`);
  return {
    erg: {
      titel: `Ruhetag`,
      ok: !0,
      text: `Ruhetag: ${i.join(`, `)}`,
      wuerfel: [],
      schritte: r.schritte,
    },
    h: t,
  };
}

function ls(e) {
  let t = e.verw.strecke,
    n = as.find((e) => e[0] === t.basis),
    r = os.find((e) => e[0] === t.gel),
    i = n && r && n[2] === 1 && r[2] === 1 ? 30 : (n?.[1] ?? 0),
    a = r?.[1] ?? 1,
    o = ss.find((e) => e[0] === t.wet)?.[1] ?? 1,
    s = cs.find((e) => e[0] === t.bod)?.[1] ?? 0,
    c = s > 0 ? Math.max(0.05, a * o - s) : a * o;
  return {
    grund: i,
    mod: Math.round(c * 1e3) / 1e3,
    meilen: Math.round(i * c),
    fuehren: !!(n && r && n[2] === 1 && r[2] === 1),
  };
}

function hs(e, t, n = Math.random) {
  let r = structuredClone(e),
    i = r.verw.wetter,
    a = new RechenSchritte(),
    o = !0,
    s = !0,
    c = !0,
    l = !0;
  if (t) {
    let e = Y(20, n),
      t;
    if (
      ((t =
        i.zeit === `Sommer` || i.zeit === `Winter`
          ? [
              ``,
              `W`,
              `T`,
              `N`,
              `BN`,
              `WT`,
              `WN`,
              `NT`,
              `TWN`,
              `BTN`,
              `BWN`,
              `BWTN`,
            ][e <= 9 ? 0 : e - 9]
          : e <= 4
            ? ``
            : e === 5
              ? `W`
              : e === 6
                ? `T`
                : e === 7
                  ? `N`
                  : e <= 9
                    ? `BN`
                    : e <= 11
                      ? `WT`
                      : e <= 13
                        ? `WN`
                        : e <= 15
                          ? `NT`
                          : e === 16
                            ? `TWN`
                            : e === 17
                              ? `BTN`
                              : e === 18
                                ? `BWN`
                                : `BWTN`),
      a.z(`Veränderung (W20 = ${e})`, t || `keine`),
      (o = t.includes(`B`)),
      (s = t.includes(`W`)),
      (c = t.includes(`T`)),
      (l = t.includes(`N`)),
      !t)
    )
      return {
        erg: {
          titel: `Wetter`,
          ok: !0,
          text: `Wetter am Folgetag: unverändert`,
          wuerfel: [
            {
              w: e,
            },
          ],
          schritte: a.schritte,
        },
        h: r,
        tsVorschlag: r.verw.strecke.wet,
      };
  }
  if (o) {
    let e = Y(20, n);
    ((i.wolken =
      fs[
        (i.wueste
          ? e <= 16
            ? 1
            : e <= 18
              ? 2
              : e === 19
                ? 3
                : 4
          : e <= 4
            ? 1
            : e <= 10
              ? 2
              : e <= 16
                ? 3
                : 4) - 1
      ]),
      a.z(`Bewölkung (W20 = ${e})`, i.wolken));
  }
  let u = ms(i.wolken, fs);
  if (s) {
    let e = Y(20, n) + i.windPlus;
    ((i.wind =
      ps[
        (i.zeit === `Herbst`
          ? e <= 3
            ? 1
            : e <= 5
              ? 2
              : e <= 7
                ? 3
                : e <= 10
                  ? 4
                  : e <= 14
                    ? 5
                    : e <= 18
                      ? 6
                      : 7
          : e <= 4
            ? 1
            : e <= 7
              ? 2
              : e <= 10
                ? 3
                : e <= 13
                  ? 4
                  : e <= 16
                    ? 5
                    : e <= 19
                      ? 6
                      : 7) - 1
      ]),
      a.z(`Wind (W20${i.windPlus ? `+` + i.windPlus : ``} = ${e})`, i.wind));
  }
  let d = ms(i.wind, ps),
    f;
  if (c || o || s) {
    f = (us.find((e) => e[0] === i.region) ?? us[6])[
      i.zeit === `Sommer` ? 1 : i.zeit === `Winter` ? 3 : 2
    ];
    let e = [4, 2, 0, 0, -2, -4, -6][d - 1],
      t = f - (Y(20, n) + 5) + [-10, -5, 0, 5][u - 1] + e;
    ((f = f + [10, 5, 0, -5][u - 1] + e),
      (i.temp = `${f} °C / ${t} °C`),
      a.z(`Temperatur Tag / Nacht`, i.temp));
  } else f = parseInt(i.temp) || 0;
  if (l || o) {
    let e = `kein Niederschlag`;
    if (Y(20, n) <= [0, 1, 4, 10][u - 1]) {
      let t = Y(20, n),
        [r, i] = [
          [12, 19],
          [9, 18],
          [7, 17],
          [5, 16],
          [3, 15],
          [2, 13],
          [1, 10],
        ][d - 1];
      e =
        t <= r
          ? f < 0
            ? `ein paar Flocken`
            : `Nieselregen`
          : t <= i
            ? f < 0
              ? `ergiebiger Schneefall`
              : `ergiebiger Regen`
            : f < 0
              ? `Dauerschnee / Hagel`
              : `Wolkenbruch`;
    }
    ((i.nieder = e), a.z(`Niederschlag`, e));
  }
  let p = i.nieder,
    m = `kein Einfluss`;
  return (
    d === 7 || /Wolkenbruch|Dauerschnee|ergiebig/.test(p)
      ? (m = `Dauerregen oder Sturm`)
      : (/Niesel|Flocken/.test(p) || d === 5 || f < 0) &&
        (m = `Nieselregen, Schwüle, Frost, leichter Nebel, steife Brise`),
    {
      erg: {
        titel: `Wetter`,
        ok: !0,
        text: `Wetter: ${i.wolken}, ${i.wind}, ${i.temp}, ${i.nieder}`,
        wuerfel: [],
        schritte: a.schritte,
      },
      h: r,
      tsVorschlag: m,
    }
  );
}

function _s(e, t, n = Math.random) {
  let r = structuredClone(e);
  if (!r.talente.Wildnisleben)
    throw Error(`Talent Wildnisleben ist nicht aktiviert.`);
  let i = berechneWerte(r),
    a = new RechenSchritte(),
    o = 0;
  (t.frueh && ((o -= 3), a.z(`frühe Suche`, `−3`)),
    t.gelaende && ((o -= 3), a.z(`Geländekunde`, `−3`)),
    t.helferGK &&
      ((o -= 2 * t.helferGK),
      a.z(`Helfer mit Geländekunde`, mitVorzeichen(-2 * t.helferGK))),
    t.helfer && ((o -= t.helfer), a.z(`Helfer`, mitVorzeichen(-t.helfer))),
    t.verfolgt && ((o += 5), a.z(`verfolgt`, `+5`)),
    t.dunkel && ((o += 5), a.z(`dunkel`, `+5`)),
    t.region && ((o += t.region), a.z(`Region`, mitVorzeichen(t.region))));
  let s = talentProbe(
      r,
      i,
      `Wildnisleben`,
      {
        mod: o,
      },
      n,
    ),
    c,
    l;
  return (
    (s.zwanziger ?? 0) >= 2
      ? ((c = -1),
        (l = `PATZER: ungeeigneter Ort – in dieser Nacht keine Erholung und Regeneration`))
      : s.ok
        ? ((c = Math.floor(((s.punkte ?? 0) + 1) / 2)),
          (l = `Qualität ${c}${(s.punkte ?? 0) >= 13 ? ` (das Beste, was die Umgebung bietet)` : ``} – bitte ${anz(c, `Vorteil`, `Vorteile`)} ankreuzen`))
        : ((c = 0), (l = `nur ein Notschlafplatz (Qualität 0)`)),
    (r.verw.lager = {
      aktiv: !0,
      qual: c,
      vorteile: {},
    }),
    {
      erg: {
        ...s,
        titel: `Lagerplatz suchen`,
        schritte: [...a.schritte, ...s.schritte],
        text: `Lagerplatz: ${s.text} – ${l}`,
      },
      h: r,
    }
  );
}

function vs(e) {
  let t = e.toLowerCase();
  return t.includes(`halbelf`)
    ? [40, 50, 60, 70, 80, 90, 10]
    : t.includes(`halbork`)
      ? [30, 40, 48, 54, 58, 60, 2]
      : t.includes(`zwerg`) || t.includes(`brobim`)
        ? [80, 130, 180, 220, 260, 290, 25]
        : t.includes(`ork`) || t.includes(`goblin`)
          ? [25, 35, 42, 47, 50, 52, 1]
          : t.includes(`achaz`)
            ? [35, 50, 65, 80, 100, 120, 30]
            : t.includes(`elf`)
              ? null
              : [35, 45, 55, 65, 75, 80, 5];
}

function ys(e, t) {
  let n = vs(e.rasse);
  if (!n) return 0;
  let r = vnWirkungS(e, `Schneller Alternd`) ? 2 / 3 : 1,
    i = 0;
  for (let e = 0; e < 6; e++) t >= n[e] * r && (i = e + 1);
  return (
    t >= n[5] * r && (i = 6 + Math.floor((t - n[5] * r) / (n[6] * r))),
    i
  );
}

function bs(e, t, n = Math.random) {
  let r = structuredClone(e);
  if (vnWirkungS(r, `Altersresistenz`))
    throw Error(
      `Altersresistenz: keine negativen Auswirkungen des Alters (WdS S. 192).`,
    );
  if (!vs(r.rasse))
    throw Error(`Elfen besitzen Altersresistenz – keine Alterung.`);
  let i = ys(r, t),
    a = r.verw.alter.stufe,
    o = r.alter;
  if (((r.alter = String(t)), i <= a))
    return {
      erg: {
        titel: `Alterung`,
        ok: !0,
        text: `Alter ${t}: keine neue Alterungsstufe (bisher Stufe ${a}).`,
        wuerfel: [],
        schritte: [],
      },
      h: r,
    };
  let s = new RechenSchritte(),
    c = [],
    l = (e) => {
      ((r.verw.alter.se = `${r.verw.alter.se} ${e}`.trim()),
        (r.verw.se.eig[e] = (r.verw.se.eig[e] ?? 0) + 1),
        s.z(`Spezielle Erfahrung`, e),
        c.push(`SE auf ${e}`));
    },
    u = (e, t) => {
      ((r.verw.alter.lep += e),
        (r.verw.alter.aup += t),
        s.z(`LE / AU (Basis)`, `−${e} / −${t}`),
        c.push(`LE −${e}, AU −${t}`));
    },
    d = (e, t) => {
      ((r.eig[e].gest -= t), s.z(e, `−` + t), c.push(`${e} −${t}`));
    };
  for (let e = a + 1; e <= i; e++) {
    switch (e) {
      case 1:
        (l(`MU`), u(1, 1));
        break;
      case 2:
        (l(`IN`), u(1, 2), d(`GE`, 1));
        break;
      case 3:
        (l(`CH`), u(1, 2), d(`KK`, 1));
        break;
      case 4:
        (l(`MU`), u(1, 2), d(`KO`, 1), d(`FF`, 1));
        break;
      case 5:
        (u(1, 2), d(`KK`, 1), d(`GE`, 1), d(`MU`, 1));
        break;
      case 6:
        u(1, Math.floor((Y(6, n) + 1) / 2));
        for (let e of EIGENSCHAFTEN) d(e, 1);
        break;
      default:
        u(Math.floor((Y(6, n) + 1) / 2), Y(6, n));
        for (let e of EIGENSCHAFTEN) d(e, 1);
    }
    s.z(`Alterungsstufe ${e}`, ``);
  }
  return (
    (r.verw.alter.stufe = i),
    {
      erg: {
        titel: `Alterung: ${o || `?`} → ${t} Jahre`,
        ok: !1,
        text: `Alterung auf ${t} Jahre (Stufe ${i}): ${c.join(`; `)}. Verlorene Punkte lassen sich mit AP zurückkaufen.`,
        wuerfel: [],
        schritte: s.schritte,
      },
      h: r,
    }
  );
}

function xs(e, t, n, r = Math.random) {
  let i = structuredClone(e),
    a = berechneWerte(i),
    o = new RechenSchritte(),
    s = Math.max(1, Math.round(t)),
    c = Array.from(
      {
        length: s,
      },
      () => Y(6, r) - 1,
    ).sort((e, t) => t - e),
    l = !1,
    u = 0,
    d = [];
  // das beste passende Talent (WdS S. 143)
  let bestes = [`Körperbeherrschung`, `Akrobatik`, `Athletik`].filter((x) => i.talente[x]).sort((x, y) => (i.talente[y].taw ?? 0) - (i.talente[x].taw ?? 0))[0];
  if (n !== 3 && bestes) {
    let e = talentProbe(
      i,
      a,
      bestes,
      {
        mod: Math.min(10, s),
      },
      r,
    );
    ((l = e.ok),
      (u = e.punkte ?? 0),
      d.push(...e.wuerfel),
      o.z(
        `${bestes} +${Math.min(10, s)}`,
        e.text.replace(`${bestes}: `, ``),
      ));
  }
  let f = 0,
    p = c.map((e, t) =>
      n === 1 && l && t < u ? `(${e})` : ((f += e), String(e)),
    );
  (o.z(`Schadenswürfe je Schritt (1W6−1; gestrichen in Klammern)`, p.join(` `)),
    o.z(`= Schaden (Rüstung schützt nicht)`, f));
  let m;
  return (
    n === 2 && l
      ? (J(i, `aup`, -f, !0),
        (m = `Gezielter Sprung aus ${s} Schritt gelungen: ${f} Punkte nur von der Ausdauer`))
      : (J(i, `lep`, -f),
        (m = `Sturz aus ${s} Schritt: ${f} SP. Wunden bei SP über der Wundschwelle sind Meisterentscheid.`)),
    {
      erg: {
        titel: `Sturz aus ${s} Schritt`,
        ok: f === 0,
        text: m,
        wuerfel: d,
        schritte: o.schritte,
      },
      h: i,
    }
  );
}

function Cs(e, t, n, r, i = Math.random) {
  let a = structuredClone(e),
    o = new RechenSchritte(),
    s = t === 1 ? Y(6, i) + 2 : Y(6, i) + Y(6, i);
  return (
    o.z(`Kälte-TP (${t === 1 ? `1W6+2` : `2W6`})`, s),
    r || vnWirkungS(a, `Kälteresistenz`)
      ? t < 3
        ? ((s = 0), o.z(`Kälteresistenz: erst ab Firunkälte Schaden`, `0`))
        : ((s -= 2), o.z(`Kälteresistenz`, `−2`))
      : vnWirkungS(a, `Kälteempfindlichkeit`) &&
        ((s += 2), o.z(`Kälteempfindlich`, `+2`)),
    n && ((s -= n), o.z(`Kälteschutz`, mitVorzeichen(-n))),
    (s = Math.max(0, s)),
    o.z(`= kTP(A): voll von AuP, halb von LeP`, s),
    J(a, `aup`, -s, !0),
    J(a, `lep`, -runden(s / 2)),
    {
      erg: {
        titel: `Kälteschaden`,
        ok: s === 0,
        text: `Kälte (${Ss[t - 1].replace(/ \(.*/, ``)}): ${s} kTP(A) – AuP −${s}, LeP −${runden(s / 2)}. Regeneration bei Kälte vermindert (WdS S. 146).`,
        wuerfel: [],
        schritte: o.schritte,
      },
      h: a,
    }
  );
}

function Ts(e, t, n, r = Math.random) {
  let i = structuredClone(e),
    a = new RechenSchritte(),
    // Hitzeempfindlich: eine Kategorie früher (WdS S. 146)
    empf = vnWirkungS(i, `Hitzeempfindlichkeit`) ? 1 : 0,
    o = [1, 1, 2, 3, 4, 5][Math.min(5, t - 1 + empf)],
    s = 0;
  empf && a.z(`Hitzeempfindlichkeit: eine Kategorie höher`, ``);
  for (let e = 0; e < o; e++) s += Y(6, r);
  return (
    a.z(`TP(A) (${o}W6)`, s),
    t === 1 &&
      (n || vnWirkungS(i, `Hitzeresistenz`)) &&
      ((s = Math.max(0, s - 2)),
      a.z(`Hitzeresistenz (nur bei Khömglut)`, `−2`)),
    a.z(`= TP(A): voll von AuP, die Hälfte als echter Schaden`, s),
    J(i, `aup`, -s, !0),
    J(i, `lep`, -runden(s / 2)),
    {
      erg: {
        titel: `Hitzeschaden`,
        ok: s === 0,
        text: `Hitze (${ws[t - 1].replace(/,.*/, ``)}): ${s} TP(A) – AuP −${s}, LeP −${runden(s / 2)}. Rüstung schützt nicht.`,
        wuerfel: [],
        schritte: a.schritte,
      },
      h: i,
    }
  );
}

function Es(e, t, n, r = Math.random) {
  let i = structuredClone(e),
    a = new RechenSchritte(),
    o = t ? Y(6, r) + Y(6, r) : Math.floor((Y(6, r) + 1) / 2);
  (a.z(t ? `2W6` : `1W3`, o),
    n && ((o -= n), a.z(`nasse Kleidung`, mitVorzeichen(-n))),
    (o = Math.max(0, o)),
    J(i, `lep`, -o));
  let s = berechneWerte(e).eig.KO;
  o > s / 2 && regelAn(i, `Wunden`) && (i.wunden[7] = Math.min(3, (i.wunden[7] ?? 0) + 1));
  return {
    erg: {
      titel: `Feuerschaden`,
      ok: o === 0,
      text: `Feuer: ${o} SP${o > s / 2 ? ` – mehr als KO/2: eine Wunde eingetragen` : ``}`,
      wuerfel: [],
      schritte: a.schritte,
    },
    h: i,
  };
}

function Ds(e, t, n, r = Math.random) {
  let i = new RechenSchritte(),
    a = n ? runden(t.aupMax / 2) : t.aupMax;
  if ((i.z(`Luft anhalten`, `${a} KR`), e.talente.Selbstbeherrschung)) {
    let n = talentProbe(
      e,
      t,
      `Selbstbeherrschung`,
      {
        mod: 0,
      },
      r,
    );
    n.ok &&
      ((a += runden((n.punkte ?? 0) / 2)),
      i.z(
        `Selbstbeherrschung: TaP*/2 zusätzlich`,
        `+` + runden((n.punkte ?? 0) / 2),
      ));
  }
  return (
    i.z(`= Kampfrunden ohne Schaden`, a),
    {
      titel: `Luft anhalten`,
      ok: !0,
      text: `Luft anhalten: ${a} Kampfrunden`,
      wuerfel: [],
      schritte: i.schritte,
      punkte: a,
    }
  );
}

function Os(e, t, n = Math.random) {
  let r = structuredClone(e),
    i = berechneWerte(r),
    a;
  if (i.aup > 0) {
    let e = Y(20, n);
    if (e <= i.eig.KO - t)
      (J(r, `aup`, -1, !0), (a = `KO-Probe +${t} gelungen (${e}): AuP −1`));
    else {
      let i = Y(6, n);
      (J(r, `aup`, -i, !0),
        (a = `KO-Probe +${t} misslungen (${e}): AuP −${i}`));
    }
    berechneWerte(r).aup <= 0 && (a += ` – BEWUSSTLOS`);
  } else {
    let e = Y(6, n);
    (J(r, `lep`, -e), (a = `bewusstlos: LeP −${e}`));
  }
  return {
    text: `Kampfrunde ${t + 1} ohne Luft: ${a}`,
    h: r,
  };
}

function js(e) {
  let t = /(\d+W\d+(?:[+-]\d+)?) SP/.exec(e);
  return t ? t[1] : ``;
}

function Ms(e, t) {
  let n = (t) => Object.keys(e.vn).some((e) => e.startsWith(t));
  return t
    ? n(`Immunität gegen Gift`)
      ? 2
      : +!!n(`Resistenz gegen Gift`)
    : n(`Immunität gegen Krankheiten`)
      ? 2
      : n(`Resistenz gegen Krankheiten`)
        ? 1
        : vnWirkungS(e, `Krankheitsanfällig`)
          ? 3
          : 0;
}

function Ns(e, t, n = Math.random) {
  let r = structuredClone(e),
    i = berechneWerte(r),
    a = new RechenSchritte(),
    o = 0,
    s = t.stufe,
    c = t.name;
  if (t.art === 4) {
    ((c = `Wundfieber`), (s = 0));
    let e = 1 - i.lep / Math.max(1, i.lepMax);
    (e > 0.5
      ? ((o = 2), a.z(`über 50 % LeP-Verlust`, `+2`))
      : e > 0.25 && ((o = 1), a.z(`über 25 % LeP-Verlust`, `+1`)),
      t.wfKrallen && ((o += 3), a.z(`Krallen/Zähne/verschmutzte Waffen`, `+3`)),
      t.wfUntot && ((o += 4), a.z(`Untote`, `+4`)));
  }
  let l = [0, -7, -15, 7][Math.max(0, Math.min(3, t.widerstand))],
    u = i.eig.KO - s - l - o;
  (a.z(`KO`, i.eig.KO),
    s && a.z(`Stufe ${c}`, mitVorzeichen(-s)),
    l &&
      a.z(
        l < 0 ? `Resistenz/Immunität` : `Krankheitsanfällig`,
        mitVorzeichen(-l),
      ));
  let d = Y(20, n);
  (a.z(`= Zielwert`, u), a.z(`Wurf (W20)`, d, `KO`));
  let f = d === 1 || (d !== 20 && d <= u),
    p;
  if (t.art === 2 || t.art === 4)
    (p = `${t.art === 4 ? `Wundfieber-Probe` : `Ansteckung (${c}, Stufe ${s})`}: KO-Probe ${f ? `gelungen – keine Ansteckung` : `misslungen – der Held erkrankt${t.art === 4 ? ` an Wundfieber (Stufe 6, Beginn nach 1 Tag)` : ``} (steht unter Zustände)`}`,
      // 1.156: die Krankheit gleich eintragen
      f || r.verw.zustaende.push({ id: Kn(), name: t.art === 4 ? `Wundfieber` : c, art: `Krankheit`, wirkung: ``, stufe: t.art === 4 ? `6` : String(s), beginn: t.art === 4 ? `nach 1 Tag` : ``, dauer: null, rest: null, aktiv: !1, notiz: `noch nicht ausgebrochen – beim Ausbruch aktiv setzen` }));
  else {
    let e = _i(t.schaden || `0`, n).summe;
    ((e = Math.max(0, e)),
      a.z(`Schaden (${t.schaden || `0`})`, e),
      f && d <= u - 10
        ? (a.z(`Probe um 10 oder mehr gelungen`, `kein Schaden`), (e = 0))
        : f &&
          ((e = runden(e / 2)), a.z(`Probe gelungen: halber Schaden`, e)),
      e > 0 && J(r, `lep`, -e),
      (p = `${c} (Stufe ${s}): KO-Probe ${f ? `gelungen` : `misslungen`} (${d} gegen ${u}) – ${e} SP`));
  }
  return {
    erg: {
      titel:
        t.art === 4 ? `Wundfieber-Probe` : t.art === 1 ? `Gift` : `Krankheit`,
      ok: f,
      text: p,
      wuerfel: [
        {
          w: d,
          eig: `KO`,
        },
      ],
      schritte: a.schritte,
    },
    h: r,
  };
}

function Is(e, t, n = Math.random) {
  let r = structuredClone(e),
    i = berechneWerte(r),
    a = t.kochen && t.need <= 2 ? `Kochen` : `Alchimie`;
  if (!r.talente[a]) throw Error(`Talent ${a} ist nicht aktiviert.`);
  let o = t.hat;
  if ((a === `Kochen` && o === 3 && (o = 2), o - t.need <= -2))
    throw Error(
      `Das Labor ist zwei Stufen schlechter als erforderlich: keine Probe möglich (WdA S. 16).`,
    );
  let s = new RechenSchritte();
  s.z(`Brau-Schwierigkeit`, mitVorzeichen(t.bs));
  let c = t.bs;
  (o - t.need === 2 && (s.z(`Labor zwei Stufen besser`, `−3`), (c -= 3)),
    o - t.need === -1 && (s.z(`Labor eine Stufe schlechter`, `+7`), (c += 7)),
    t.ausstattung === 1 && (s.z(`hochwertiges Labor`, `−3`), (c -= 3)),
    t.ausstattung === 2 &&
      (s.z(`außergewöhnlich hochwertiges Labor`, `−7`), (c -= 7)),
    t.ausstattung === 3 && (s.z(`fehlende/beschädigte Geräte`, `+3`), (c += 3)),
    t.subst && (s.z(`Substitution`, mitVorzeichen(t.subst)), (c += t.subst)),
    t.mod && (s.z(`weitere Modifikatoren`, mitVorzeichen(t.mod)), (c += t.mod)),
    t.chymisch && (s.z(`Chymische Hochzeit`, `−1`), --c));
  let l = r.talente[a].taw,
    u = Math.max(0, t.zurueck);
  (u > 0 && u < 2 && (u = 2),
    u > l - t.bs && (u = Math.max(0, l - t.bs)),
    u && (s.z(`zurückgehaltene Talentpunkte`, mitVorzeichen(u)), (c += u)));
  let d = 0;
  if (t.asp >= 1) {
    if (!(
      i.magiebegabt &&
      (r.talente.Magiekunde?.taw ?? 0) >= 7 &&
      (r.talente.Alchimie?.taw ?? 0) >= 7
    ))
      throw Error(
        `Astrales Aufladen: nur Zauberkundige mit Magiekunde und Alchimie je TaW 7+.`,
      );
    d = Math.floor(Math.log2(t.asp) + 1e-6) + 1;
    let e = t.chymisch ? Math.floor(t.asp / 2 + 0.5) : t.asp;
    if (i.asp < e) throw Error(`Nicht genug AsP.`);
    (J(r, `asp`, -e, !0),
      s.z(
        `Astrales Aufladen (${t.asp} AsP${t.chymisch ? `, bezahlt ${e}` : ``})`,
        `Qualität +${d}`,
      ));
  }
  let f = talentProbe(
      r,
      i,
      a,
      {
        mod: c,
      },
      n,
    ),
    p = `M`;
  if (f.ok) {
    let e = Y(6, n),
      r = Y(6, n),
      i = e + r + (f.punkte ?? 0) + 2 * u + d + (t.chymisch ? 2 : 0) + t.extra;
    (s.z(
      `Qualität: 2W6 (${e}+${r}) + TaP* ${f.punkte}${u ? ` + 2×${u}` : ``}${d ? ` + ${d}` : ``}${t.chymisch ? ` + 2` : ``}${t.extra ? ` + ${t.extra}` : ``}`,
      i,
    ),
      (p =
        i <= 6
          ? `A`
          : i <= 12
            ? `B`
            : i <= 18
              ? `C`
              : i <= 24
                ? `D`
                : i <= 30
                  ? `E`
                  : `F`));
  }
  s.z(`= Qualitätsstufe`, p);
  let m = t.name || `Elixier`;
  return {
    erg: {
      ...f,
      titel: `Elixier brauen: ${m}`,
      schritte: [...s.schritte, ...f.schritte],
      text: `${m}: ${a === `Kochen` ? `Kochen (Tränke)` : `Alchimie`}-Probe ${f.text.replace(`${a}: `, ``)} – Qualität ${p}${p === `M` ? ` (misslungen)` : ``} – Haltbarkeit und Wirkung laut Rezept`,
    },
    h: r,
    stufe: p,
  };
}

function Ls(e, t, n) {
  let r = sfAP(e, t),
    i = e.sf[t]?.bez ?? null,
    // 1.158: Merkmalskenntnis war früher kostenlos; erstattet wird nur, was gebucht wurde
    // 1.159: auch Zauberzeichen, ihr Preis hängt an Malen/Zeichnen
    // 1.160: ebenso SF der Elfen mit dem Aufschlag der Elfischen Weltsicht
    mk = /^(Merkmalskenntnis|Waffenspezialisierung)/.test(t) || istZeichenSF(t) || weltsicht(e) || e.sf[t]?.gez !== void 0,
    a = e.ers.fertig ? (n === `AP` ? r : 0) - (i === `AP` ? sfBezahlt(e, t) : 0) : 0,
    o = e.ap.gesamt - e.ap.ausgegeben - a,
    s =
      n === null
        ? `${t} entfernt`
        : i === null
          ? `${t} erworben (${n === `AP` ? `${r} AP` : n})`
          : `${t}: Bezahlart ${i} → ${n}`;
  return (
    a > 0 &&
      (s += ` – ${a} AP ausgegeben, frei bleiben ${o} AP${o < 0 ? ` (AP-Konto negativ!)` : ``}`),
    a < 0 && (s += ` – ${-a} AP erstattet, frei sind jetzt ${o} AP`),
    {
      text: s,
      delta: a,
      aenderung: (e) => {
        (n === null
          ? delete e.sf[t]
          : e.sf[t]
            ? (e.sf[t].bez = n)
            : (e.sf[t] = {
                bez: n,
              }),
          mk && e.sf[t] && (e.ers.fertig ? (e.sf[t].gez = n === `AP` ? r : 0) : delete e.sf[t].gez),
          (e.ap.ausgegeben += a));
      },
    }
  );
}
/** Merkmal, Gelände oder Waffe einer SF; bei der Merkmalskenntnis hängen die Kosten am Merkmal (WdZ S. 26) */
function sfZielSetzen(name, ziel) {
  let h = aktHeld.value,
    alt = sfAP(h, name),
    neu = sfAP({ ...h, sf: { ...h.sf, [name]: { ...h.sf[name], ziel } } }, name),
    e = h.sf[name],
    // beim schon früher erworbenen Merkmal bleibt das Konto, wie es ist
    d = (/^Merkmalskenntnis/.test(name) || /^Waffenspezialisierung/.test(name) || (weltsicht(h) && /^(Kulturkunde|Geländekunde|Repräsentation)$/.test(name))) && e.bez === `AP` && h.ers.fertig && e.gez !== void 0 ? neu - e.gez : 0;
  if (d > 0 && h.ap.gesamt - h.ap.ausgegeben < d && !confirm(`${name}: ${ziel} kostet ${neu} AP, frei sind ${h.ap.gesamt - h.ap.ausgegeben}. Trotzdem erwerben?`)) return !1;
  heldAendern((x) => {
    x.sf[name].ziel = ziel;
    // in der (wieder geöffneten) Erschaffung gilt der Preis des neuen Ziels
    !h.ers.fertig && neu !== alt && delete x.sf[name].gez;
    d && ((x.ap.ausgegeben += d), (x.sf[name].gez = neu));
  }, d ? { art: `Sonderfertigkeit`, text: `${name}: ${ziel}, ${d > 0 ? `${d} AP ausgegeben` : `${-d} AP erstattet`}` } : void 0);
}

function zs(e, t) {
  let n = e.vn[t],
    r = vnDaten.get(t);
  return !n || !r
    ? 0
    : r.typ === `S`
      ? r.gp * Math.max(0, (n.stufe || 0) - (n.ausRKP ? (n.rkpStufe ?? r.wertJeStufe) : 0)) // 1.95: nur Punkte über der Vorgabe bringen GP
      : n.ausRKP || n.ausDschinn
        ? 0
        : t === `Dschinngeboren` && (e.vn.Halbzauberer || e.vn.Vollzauberer)
          ? r.gp - 2 // 1.102: Halb-/Vollzauberer zahlen 2 GP weniger (EG S. 146)
        : r.stufig
          ? r.gp * (n.stufe || 0)
          : r.gp;
}

function Bs(e) {
  let t = 0,
    n = 0,
    r = 0;
  for (let i of Object.keys(e.vn)) {
    let a = vnDaten.get(i)?.typ,
      o = zs(e, i);
    a === `V` ? (t += o) : a === `N` ? (n += o) : a === `S` && (r += o);
  }
  return {
    V: t,
    N: n,
    S: r,
  };
}

function Gs(e) {
  let t = Bs(e),
    n = Vs(e),
    r = {
      start: e.ers.startGP,
      rasse: rassenDaten.get(e.rasse)?.gp ?? 0,
      kultur: kulturVon(e)?.gp ?? 0,
      // Wanderer: 2 GP auf die Grundprofession (WdH S. 166)
      prof: professionGP(e.profession) + (istWanderer(e) ? 2 : 0),
      prof2: prof2Werte(e).gp,
      korr: e.ers.korrGP,
      eig: Ws(e),
      so: e.ers.soKauf,
      vorteile: t.V,
      sf: n.gp,
      nachteile: -t.N,
      schlecht: -t.S,
      rest: 0,
    };
  return (
    (r.rest =
      r.start -
      r.rasse -
      r.kultur -
      r.prof -
      r.prof2 -
      r.korr -
      r.eig -
      r.so -
      r.vorteile -
      r.sf +
      r.nachteile +
      r.schlecht),
    r
  );
}

function Ys(e) {
  let t = professionDaten.get(e.profession),
    n = kulturVon(e);
  return typeof t?.soMax == `number`
    ? t.soMax
    : typeof n?.soMax == `number`
      ? n.soMax
      : 13;
}

function Xs(e) {
  let t = Number(e.so) || 0;
  return (
    t * t * (vnWirkungS(e, `Adlige Abstammung`) ? 2 : 1) +
    20 * t * (e.vn.Ausrüstungsvorteil?.stufe ?? 0)
  );
}

function Zs(e, t) {
  // die Werte des Handwerksberufs stehen vorn und gehen vor (WdH S. 150)
  let n = [berufVoraussetzung(e), professionDaten.get(e.profession)?.voraussetzung ?? ``, istWanderer(e) && `MU 12`].filter(Boolean).join(`, `),
    r = [];
  for (let e of EIGENSCHAFTEN) {
    let i = n.indexOf(e + ` `);
    if (i < 0) continue;
    let a = parseInt(
      n
        .slice(i + 3, i + 5)
        .replace(/[,;)]/g, ``)
        .trim(),
    );
    a > 0 && t.startwert[e] < a && r.push(`${e} ${a} (hat ${t.startwert[e]})`);
  }
  berufVon(handwerkWahl(e)?.beruf)?.z && !/zwerg/i.test(e.rasse ?? ``) && r.push(`nur für Angroschim`);
  return {
    text: n,
    fehl: r,
  };
}

function Qs(e, t) {
  let n = [],
    r = Gs(e),
    i = Bs(e),
    a = eigGPMax(e),
    o = Us(e.ers.startGP),
    nm = nachteilGPMax(e),
    sm = schlechtGPMax(e);
  (n.push(
    r.eig > a
      ? {
          s: `fehler`,
          t: `Eigenschaften ${r.eig} GP – erlaubt sind höchstens ${a} GP`,
        }
      : {
          s: `ok`,
          t: `Eigenschaften ${r.eig} / ${a} GP`,
        },
  ),
    EIGENSCHAFTEN.some((t) => e.eig[t].start < 8 || e.eig[t].start > o) &&
      n.push({
        s: `fehler`,
        t: `Eigenschaft unter 8 oder über ${o}`,
      }),
    n.push(
      i.N + i.S < -nm
        ? {
            s: `fehler`,
            t: `Nachteile ${-(i.N + i.S)} GP – erlaubt sind höchstens ${nm} GP`,
          }
        : {
            s: `ok`,
            t: `Nachteile ${-(i.N + i.S)} / ${nm} GP`,
          },
    ),
    n.push(
      i.S < -sm
        ? {
            s: `fehler`,
            t: `Schlechte Eigenschaften ${-i.S} GP – erlaubt sind höchstens ${sm} GP`,
          }
        : {
            s: `ok`,
            t: `Schlechte Eigenschaften ${-i.S} / ${sm} GP`,
          },
    ),
    n.push(
      r.rest < 0
        ? {
            s: `fehler`,
            t: `GP-Konto um ${-r.rest} überzogen (mit Nachteilen ausgleichen)`,
          }
        : r.rest > 0
          ? {
              s: `offen`,
              t: `Noch ${r.rest} GP zu vergeben – am Ende muss das Konto 0 sein`,
            }
          : {
              s: `ok`,
              t: `GP-Konto ausgeglichen`,
            },
    ));
  let s = qs(e, t);
  n.push(
    s < 0
      ? {
          s: `fehler`,
          t: `Talent-AP um ${-s} überzogen`,
        }
      : {
          s: `ok`,
          t: `Talent-AP übrig: ${s}`,
        },
  );
  // 1.156: offene Paketzeilen, Mindest-Sozialstatus, fehlende Zauber
  let offenP = (e.ers.pakete ?? []).filter((x) => !x.gebucht && x.name?.trim()).length,
    // 1.159: mit Breitgefächerter Bildung gilt der höhere Mindestwert (WdH S. 248)
    soMin = Math.max(kulturVon(e)?.soMin ?? -1, professionDaten.get(e.profession)?.soMin ?? -1, e.prof2?.auto && e.prof2.art === `breit` ? (professionDaten.get(e.prof2.name)?.soMin ?? -1) : -1);
  offenP && n.push({ s: `offen`, t: `${offenP === 1 ? `Eine Paketzeile ist` : `${offenP} Paketzeilen sind`} noch nicht gebucht (Schritt „Pakete“)` });
  (Number(e.so) || 0) < soMin && n.push({ s: `fehler`, t: `Sozialstatus ${Number(e.so) || 0} liegt unter dem Mindestwert ${soMin} ${(kulturVon(e)?.soMin ?? -1) >= soMin ? `der Kultur` : `der Profession`}` });
  // 1.164: Voraussetzungen und Professionen der Kulturvarianten
  for (let v of kulturGewaehlt(e)) {
    v.brauchtVn && !v.brauchtVn.some((x) => e.vn?.[x]) && n.push({ s: `fehler`, t: `${v.n}: Vorteil ${v.brauchtVn.length > 2 ? `${v.brauchtVn.slice(0, -1).join(`, `)} oder ${v.brauchtVn.at(-1)}` : v.brauchtVn.join(` oder `)} fehlt` });
    let liste = /Professionen: ([^.]*)/.exec(v.t ?? ``)?.[1], prof = professionName(e);
    liste && prof && !liste.toLowerCase().split(/[,;]|\bund\b/).map((x) => x.replace(/\(.*?\)|je nach stamm auch|archaischer/g, ``).trim()).some((x) => x && (prof.toLowerCase().includes(x) || x.includes(prof.toLowerCase()))) && n.push({ s: `info`, t: `${v.n}: ${prof} ist dort nicht üblich (üblich: ${liste}). Dein Meister entscheidet.` });
  }
  kulturOffen(e).forEach((g) => n.push({ s: `offen`, t: `${g} noch nicht gewählt (Schritt „Herkunft“, Kultur)` }));
  (e.vn?.Vollzauberer || e.vn?.Halbzauberer) && !Object.keys(e.zauber ?? {}).length && n.push({ s: `offen`, t: `Noch keine Zauber gewählt${zauberKaufVon(e) ? `: im Schritt „Zauber/Liturgien“ nach Punkten wählen` : `: Zauber in der Magie-Ansicht aktivieren`}` });
  for (let topf of [`k`, `p`]) {
    let zk = zauberKaufVon(e, topf) && zauberKaufStand(e, topf);
    zk?.fehler.forEach((t) => n.push({ s: `fehler`, t }));
    topf === `k` && zk && !zk.l.length && n.push({ s: `offen`, t: `Noch keine Startzauber der Kultur gewählt (Schritt „Zauber/Liturgien“)` });
  }
  weltsicht(e) && leitWahl(e).forEach((g) => { let m = g.aus.filter((x) => e.leit?.[x]).length; m < g.n && n.push({ s: `offen`, t: `Leittalente (${g.quelle}): ${m} von ${g.n} gewählt (Schritt „Talente“)` }); });
  let c = Zs(e, t);
  (n.push(
    c.text
      ? c.fehl.length
        ? {
            s: `fehler`,
            t: `Voraussetzung fehlt: ${c.fehl.join(`, `)}`,
          }
        : {
            s: `ok`,
            t: `Eigenschafts-Voraussetzungen erfüllt`,
          }
      : {
          s: `info`,
          t: `keine Voraussetzungen hinterlegt`,
        },
  ),
    /nur Frauen/i.test(c.text) &&
      e.geschlecht === `männlich` &&
      n.push({
        s: `fehler`,
        t: `Profession nur für Frauen`,
      }),
    /nur Männer/i.test(c.text) &&
      e.geschlecht === `weiblich` &&
      n.push({
        s: `fehler`,
        t: `Profession nur für Männer`,
      }),
    n.push(
      e.ers.neuAkt > prof2Werte(e).akt
        ? {
            s: `fehler`,
            t: `${e.ers.neuAkt} Talente neu aktiviert (höchstens ${prof2Werte(e).akt})`,
          }
        : {
            s: `ok`,
            t: `neu aktivierte Talente ${e.ers.neuAkt} / ${prof2Werte(e).akt}`,
          },
    ));
  let l = c.text.indexOf(`Kultur`);
  l >= 0 &&
    (e.kultur
      ? c.text.slice(l, l + 200).includes(e.kultur.slice(0, 5)) ||
        n.push({
          s: `frage`,
          t: `Profession verlangt: ${c.text.slice(l, l + 80)}`,
        })
      : n.push({
          s: `frage`,
          t: `Kultur fehlt`,
        }));
  let u = [
      ...(Rs.ungeeignet[e.rasse] ?? []),
      ...(Rs.ungeeignet[e.kultur] ?? []),
    ],
    d = Object.keys(e.vn).filter((e) => u.includes(e));
  (d.length &&
    n.push({
      s: `frage`,
      t: `laut WdH ungeeignet: ${d.join(`, `)}`,
    }),
    e.haar &&
      Rs.haar[e.rasse] &&
      !Rs.haar[e.rasse].includes(e.haar) &&
      n.push({
        s: `frage`,
        t: `Haarfarbe „${e.haar}“ ist für ${e.rasse} nicht vorgesehen`,
      }),
    e.augen &&
      Rs.augen[e.rasse] &&
      !Rs.augen[e.rasse].includes(e.augen) &&
      n.push({
        s: `frage`,
        t: `Augenfarbe „${e.augen}“ ist für ${e.rasse} nicht vorgesehen`,
      }));
  let f = Number(e.so) || 0,
    p = Ys(e);
  return (
    f > p &&
      n.push({
        s: `fehler`,
        t: `Sozialstatus ${f} über dem Höchstwert ${p}`,
      }),
    (e.rasse && e.kultur && e.profession) ||
      n.push({
        s: `offen`,
        t: `Rasse, Kultur oder Profession fehlt`,
      }),
    n
  );
}

function ec(e, t) {
  let n = t.startwert.KL,
    r = [],
    i = [
      [e.ers.mutter, n - 2],
      [e.ers.zweit, n - 4],
    ];
  for (let [e, t] of i) e && r.push(`${e}: TaW mindestens ${Math.max(0, t)}`);
  let a = Object.entries(e.vn)
    .filter(
      ([e, t]) =>
        vnDaten.get(e)?.wirkung === `BEGABUNG` &&
        e.includes(`[Talent]`) &&
        (t.ziel ?? ``).trim(),
    )
    .map(([, e]) => e.ziel.trim());
  for (let e of a) r.push(`${e}: +1 TaW (Begabung)`);
  let o = Xs(e);
  return (
    o > 0 && r.push(`Startkapital: ${o} Silbertaler in die Geldbörse`),
    {
      zeilen: r,
      spr: i,
      beg: a,
      kap: o,
    }
  );
}

function tc(e) {
  let t = structuredClone(e),
    n = ec(t, berechneWerte(t)),
    r = [];
  for (let [e, i] of n.spr) {
    if (!e) continue;
    let n = $s(e);
    if (!n) {
      r.push(`${e} nicht gefunden`);
      continue;
    }
    let a = t.talente[n]?.taw;
    ((a === void 0 || a < i) &&
      (t.talente[n] = {
        ...(t.talente[n] ?? {}),
        taw: Math.max(0, i),
      }),
      r.push(`${e} ${t.talente[n].taw}`));
  }
  for (let e of n.beg)
    if (talentDaten.has(e))
      ((t.talente[e] = {
        ...(t.talente[e] ?? {}),
        taw: (t.talente[e]?.taw ?? 0) + 1,
      }),
        r.push(`${e} +1`));
    else if (_n.has(e)) {
      let n = t.kampf.talente[e] ?? {
        taw: 0,
        at: 0,
      };
      ((t.kampf.talente[e] = {
        ...n,
        taw: n.taw + 1,
        at: n.at + +(_n.get(e).art === `NK`),
      }),
        r.push(`${e} +1${_n.get(e).art === `NK` ? ` (AT)` : ``}`));
    } else r.push(`${e} nicht gefunden`);
  return (
    n.kap > 0 && ((t.verw.geld.S += n.kap), r.push(`Geld +${n.kap} S`)),
    (t.ers.startGebucht = new Date().toLocaleDateString(`de-DE`)),
    {
      h: t,
      text: r.join(`; `),
    }
  );
}

const SCHRIFT_ZU = { Garethi: `Kusliker Zeichen`, Bosparano: `Kusliker Zeichen`, Aureliani: `Imperiale Zeichen`, Zyklopäisch: `Kusliker Zeichen`, Thorwalsch: `Hjaldingsche Runen`, Hjaldingsch: `Hjaldingsche Runen`, Tulamidya: `Tulamidya`, 'Ur-Tulamidya': `Ur-Tulamidya`, Isdira: `Isdira`, Asdharia: `Asdharia`, Rogolan: `Rogolan`, Angram: `Angram`, Rssahh: `Chrmk`, Alaani: `Altes Alaani`, Kemi: `Altes Kemi`, Mahrisch: `Mahrische Glyphen` };
/** Sprache bzw. Schrift zur gewählten Muttersprache; leer, wenn keine zugeordnet ist */
function mutterVon(h, art) {
  let m = String(h?.ers?.mutter ?? ``).replace(/^Sprachen kennen: /, ``);
  return art === `Schrift` ? (SCHRIFT_ZU[m] ?? ``) : m;
}
function nc(e, h) {
  // 1.156: „Muttersprache“ meint die Sprache aus dem Schritt davor
  let mutter = /^(schrift der )?muttersprache$|meist die der muttersprache/i.test(e.name) ? mutterVon(h, e.art) : ``;
  if (mutter) e = { ...e, name: mutter };
  return e.art === `Sprache`
    ? talentDaten.has(e.name)
      ? e.name
      : `Sprachen kennen: ` + e.name.replace(/^Sprachen kennen: /, ``)
    : e.art === `Schrift`
      ? talentDaten.has(e.name)
        ? e.name
        : `Lesen/Schreiben: ` + e.name.replace(/^Lesen\/Schreiben: /, ``)
      : e.name;
}

function rc(e) {
  let t = structuredClone(e),
    n = 0,
    r = [];
  for (let e of t.ers.pakete) {
    if (e.gebucht || !e.name.trim()) continue;
    let i = nc(e, t).trim(),
      a = !1;
    if (e.art === `Talent` || e.art === `Sprache` || e.art === `Schrift`) {
      let n = [...talentDaten.keys()].find(
        (e) => e.toLowerCase() === i.toLowerCase(),
      );
      n &&
        ((t.talente[n] = {
          ...(t.talente[n] ?? {}),
          taw: (t.talente[n]?.taw ?? 0) + e.wert,
          pk: (t.talente[n]?.pk ?? 0) + e.wert,
        }),
        (a = !0));
    } else if (e.art === `Kampftalent`) {
      let n = [..._n.keys()].find((e) => e.toLowerCase() === i.toLowerCase());
      if (n) {
        let r = t.kampf.talente[n] ?? {
          taw: 0,
          at: 0,
        };
        ((t.kampf.talente[n] = {
          ...r,
          taw: r.taw + e.wert,
          pk: (r.pk ?? 0) + e.wert,
          at:
            r.at + (_n.get(n).art === `NK` ? Math.floor((e.wert + 1) / 2) : 0),
        }),
          (a = !0));
      }
    } else if (e.art === `Zauber`) {
      let n = [...zauberDaten.keys()].find(
        (e) => e.toLowerCase() === i.toLowerCase(),
      );
      n &&
        ((t.zauber[n] = {
          ...(t.zauber[n] ?? {}),
          zfw: (t.zauber[n]?.zfw ?? 0) + e.wert,
          pk: (t.zauber[n]?.pk ?? 0) + e.wert,
        }),
        (a = !0));
    } else if (e.art === `SF`) {
      let e = [...sfDaten.keys()].find(
        (e) => e.toLowerCase() === i.toLowerCase(),
      );
      e &&
        ((t.sf[e] = {
          bez: t.ers.fertig ? (t.sf[e]?.bez ?? `AP`) : `frei`,
        }),
        (a = !0));
    }
    a ? ((e.gebucht = !0), n++) : r.push(`${e.name} (${e.art})`);
  }
  // 1.132: Haupttalent des Handwerkers durch Pakete höchstens auf 8 (WdH S. 150)
  for (let e of t.ers.pakete) {
    let x = e.max && e.gebucht ? t.talente[e.name] : null, zuviel = x ? (x.pk ?? 0) - e.max : 0;
    zuviel > 0 && ((x.taw -= zuviel), (x.pk = e.max));
  }
  return {
    h: t,
    n,
    fehl: r,
  };
}

function ic(e) {
  return e === `Talent`
    ? [...talentDaten.values()]
        .filter((e) => e.gruppe !== `Sprachen` && e.gruppe !== `Schriften`)
        .map((e) => e.name)
    : e === `Sprache`
      ? [...talentDaten.values()]
          .filter((e) => e.gruppe === `Sprachen`)
          .map((e) => e.name)
      : e === `Schrift`
        ? [...talentDaten.values()]
            .filter((e) => e.gruppe === `Schriften`)
            .map((e) => e.name)
        : e === `Kampftalent`
          ? [..._n.keys()]
          : e === `Zauber`
            ? [...zauberDaten.keys()]
            : [...sfDaten.keys()];
}

function ac(e, t) {
  let n = structuredClone(e),
    r = 0;
  for (let e of t
    .replace(/;/g, `,`)
    // Kommas in Klammern trennen nicht
    .split(/,(?![^()]*\))/)
    .map((e) => e.trim())
    .filter(Boolean)) {
    // Handgeld geht in den Geldbeutel
    let g = /^Handgeld \((\d+) Silbertaler\)$/.exec(e);
    if (g) {
      n.verw.geld.S = (n.verw.geld.S || 0) + Number(g[1]);
      continue;
    }
    (n.verw.inventar.push({
      id: Kn(),
      name: e,
      anzahl: 1,
      gewicht: 0,
      wert: 0,
      ort: ``,
      notiz: `Startausrüstung – Gewicht/Wert bitte ergänzen`,
    }),
      r++);
  }
  return {
    h: n,
    n: r,
  };
}

function oc(e) {
  let t = structuredClone(e),
    n = Ks(berechneWerte(t), t),
    r = Vs(t).ap,
    preise = Object.fromEntries(Object.keys(t.sf).map((k) => [k, t.sf[k].bez === `AP` ? sfErsPreis(t, k) : 0]));
  return (
    // 1.154: schon gebuchte Erschaffungs-AP zählen beim zweiten Abschluss nicht noch einmal
    (t.ap.gesamt += n - (t.ers.gebucht?.n ?? 0)),
    (t.ap.ausgegeben += r - (t.ers.gebucht?.r ?? 0)),
    (t.ers.gebucht = { n, r }),
    // 1.158: was für die Merkmalskenntnis gebucht wurde, lässt sich später erstatten
    Object.keys(t.sf).forEach((k) => (/^(Merkmalskenntnis|Waffenspezialisierung)/.test(k) || istZeichenSF(k) || weltsicht(t)) && (t.sf[k].gez = preise[k])),
    (t.energie = { lep: null, aup: null, asp: null, kap: null }),
    (t.ers.fertig = !0),
    (t.ers.schritt = 2),
    {
      h: t,
      text: `Erschaffung abgeschlossen: ${n} Start-AP als erhalten gebucht${r ? `, ${r} AP für Sonderfertigkeiten als ausgegeben` : ``}; frei bleiben ${t.ap.gesamt - t.ap.ausgegeben} AP.`,
    }
  );
}

function cc(e, t) {
  return t !== 13 || e.magiebegabt || e.geweiht;
}

function lc({ t: e, s: t, children: n }) {
  return jsx(`div`, {
    class: `row`,
    style: `margin-top:12px`,
    children: [
      jsx(`div`, {
        class: `grow`,
        children: [
          jsx(`div`, {
            children: e,
          }),
          t &&
            jsx(`div`, {
              class: `small muted`,
              children: t,
            }),
        ],
      }),
      n,
    ],
  });
}

function Q({ l: e, v: t, set: n, min: r = -99, max: i = 9999 }) {
  return jsx(`div`, {
    class: `row`,
    style: `margin-top:10px`,
    children: [
      jsx(`span`, {
        class: `grow small`,
        children: e,
      }),
      jsx(Zaehler, {
        value: t,
        onChange: n,
        min: r,
        max: i,
      }),
    ],
  });
}

function uc({ l: e, v: t, set: n }) {
  return jsx(Fragment, {
    children: [
      jsx(`label`, {
        class: `fl`,
        children: e,
      }),
      jsx(`input`, {
        class: `f`,
        value: t,
        onInput: (e) => n(e.target.value),
      }),
    ],
  });
}

function dc({ l: e, v: t, opts: n, set: r }) {
  return jsx(Fragment, {
    children: [
      jsx(`label`, {
        class: `fl`,
        children: e,
      }),
      jsx(`select`, {
        class: `f`,
        value: t,
        onChange: (e) => r(e.target.value),
        children: n.map((e) =>
          jsx(
            `option`,
            {
              value: e,
              children: e,
            },
            e,
          ),
        ),
      }),
    ],
  });
}

function hc() {
  let e = pc.value,
    t = aktHeld.value,
    n = heldWerte.value,
    [r, i] = useState(`hoch`),
    [a, o] = useState({
      stufen: 1,
      verschiebung: 0,
      seEinsatz: 0,
      lern: 0,
      lehren: 10,
    }),
    [s, c] = useState(null),
    [l, u] = useState(!1),
    [d, f] = useState(``);
  if (
    (useEffect(() => {
      if (!e || !t || !n) return;
      let r = Po(t, n, e.art, e.name);
      (i(`hoch`),
        f(``),
        c(null),
        u(!1),
        o({
          stufen: 1,
          verschiebung: r.vorschlag,
          seEinsatz: 0,
          lern: 0,
          lehren: 10,
        }));
    }, [e?.art, e?.name]),
    !e || !t || !n)
  )
    return null;
  let p = Po(t, n, e.art, e.name),
    m = Fo(t, n, p, a),
    h = Lo(t, p),
    g = e.art === `kt` && _n.get(e.name)?.art === `NK`,
    _ = m.neu - (p.wert ?? 0),
    // Vorgabe: Attacke und Parade abwechselnd
    atJetzt = t.kampf.talente[e.name]?.at ?? 0,
    v = s ?? Math.max(0, Math.min(_, Math.ceil(m.neu / 2) - atJetzt)),
    unterschied = g && _ > 0 ? Math.abs(2 * (atJetzt + v) - m.neu) : 0,
    y = Js(t, n),
    b = m.kosten <= y;
  return jsx(Sheet, {
    open: !0,
    onClose: () => {
      pc.value = null;
    },
    children: [
      jsx(`h3`, {
        children: p.titel,
      }),
      jsx(`div`, {
        class: `muted small`,
        children: [
          p.wert === null ? `nicht aktiviert` : `Wert ${p.wert}`,
          ` · Spalte `,
          p.spalte,
          p.max ? ` · Maximum ${p.max}` : ``,
          ` · `,
          t.ers.fertig ? `AP frei` : `Talent-AP übrig`,
          ` `,
          y,
        ],
      }),
      jsx(`div`, {
        style: `margin-top:12px`,
        children: jsx(G, {
          value: r,
          options: [
            [`hoch`, `Steigern`],
            [`runter`, `Senken`],
          ],
          onChange: (e) => {
            (i(e), f(``));
          },
        }),
      }),
      r === `hoch`
        ? jsx(Fragment, {
            children: [
              jsx(Q, {
                l:
                  p.wert === null && e.art !== `eig` && e.art !== `basis`
                    ? `Stufen (1. Stufe = Aktivierung)`
                    : `Stufen`,
                v: a.stufen,
                set: (e) => {
                  (o({
                    ...a,
                    stufen: e,
                  }),
                    c(null));
                },
                min: 1,
                max: 30,
              }),
              e.art === `eig` && p.se > 0 && jsx(Q, { l: `Spezielle Erfahrung einsetzen (eine Stufe, eine Spalte günstiger)`, v: Math.min(1, a.seEinsatz), set: (n) => o({ ...a, seEinsatz: n }), min: 0, max: 1 }),
              e.art !== `eig` &&
                e.art !== `basis` &&
                jsx(Fragment, {
                  children: [
                    jsx(Q, {
                      l: `Spaltenverschiebung (−1 billiger, +1 teurer)`,
                      v: a.verschiebung,
                      set: (e) =>
                        o({
                          ...a,
                          verschiebung: e,
                        }),
                      min: -3,
                      max: 3,
                    }),
                    weltsicht(t) && jsx(LeitSchalter, { art: e.art, name: e.name, onChange: (d) => o({ ...a, verschiebung: Math.max(-3, Math.min(3, a.verschiebung + d)) }) }),
                    p.hinweise.map((e, t) =>
                      jsx(
                        `div`,
                        {
                          class: `small muted`,
                          style: `margin-top:4px`,
                          children: e,
                        },
                        t,
                      ),
                    ),
                    jsx(`div`, {
                      class: `small muted`,
                      style: `margin-top:4px`,
                      children: `−1 z. B. Begabung, Hauszauber, Merkmalskenntnis; +1 z. B. Unfähigkeit.`,
                    }),
                    jsx(Q, {
                      l: `Spezielle Erfahrungen vorhanden`,
                      v: p.se,
                      set: (t) =>
                        heldAendern((n) => {
                          let r = e.name;
                          if (e.art === `tal` && n.talente[r])
                            n.talente[r].se = t;
                          else if (e.art === `zau` && n.zauber[r])
                            n.zauber[r].se = t;
                          else if (e.art === `kt` && n.kampf.talente[r])
                            n.kampf.talente[r].se = t;
                          else if (e.art === `rk`) {
                            let e = n.magie.rk.find((e) => e.id === r);
                            e && (e.se = t);
                          } else
                            e.art === `lk`
                              ? (n.liturgiekenntnis.se = t)
                              : e.art === `eig` && (n.verw.se.eig[r] = t);
                        }),
                      min: 0,
                      max: 20,
                    }),
                    p.se > 0 &&
                      jsx(Q, {
                        l: `davon einsetzen (je Stufe eine Spalte günstiger)`,
                        v: a.seEinsatz,
                        set: (e) =>
                          o({
                            ...a,
                            seEinsatz: e,
                          }),
                        min: 0,
                        max: Math.min(p.se, a.stufen),
                      }),
                    regelAn(t, `Lernen`) &&
                      t.ers.fertig &&
                      jsx(Fragment, {
                        children: [
                          jsx(`label`, {
                            class: `fl`,
                            children: `Lernmethode (WdS S. 167f.)`,
                          }),
                          jsx(`div`, {
                            class: `chips`,
                            children: [
                              [0, `keine Angabe`],
                              [1, `Lehrmeister (−1)`],
                              [2, `gegenseitig`],
                              [3, `Selbststudium (+1)`],
                            ].map(([e, t]) =>
                              jsx(
                                `button`,
                                {
                                  class: `chip` + (a.lern === e ? ` on` : ``),
                                  onClick: () =>
                                    o({
                                      ...a,
                                      lern: e,
                                    }),
                                  children: t,
                                },
                                e,
                              ),
                            ),
                          }),
                          a.lern === 1 &&
                            jsx(Q, {
                              l: `TaW Lehren des Lehrmeisters`,
                              v: a.lehren,
                              set: (e) =>
                                o({
                                  ...a,
                                  lehren: e,
                                }),
                              min: 0,
                            }),
                        ],
                      }),
                  ],
                }),
              g &&
                _ > 0 &&
                jsx(Q, {
                  l: `Von ${_ === 1 ? `1 neuen Punkt` : `${_} neuen Punkten`} auf Attacke (Rest Parade)`,
                  v,
                  set: c,
                  min: 0,
                  max: _,
                }),
              unterschied > 5 && jsx(`div`, { class: `hinweis`, children: `Zwischen Attacke und Parade dürfen höchstens 5 Punkte Unterschied liegen (WdS S. 19), hier wären es ${unterschied}.` }),
              m.fehler
                ? jsx(`div`, {
                    class: `hinweis`,
                    children: m.fehler,
                  })
                : jsx(`div`, {
                    class: `schritte`,
                    style: `margin-top:12px`,
                    children: [
                      m.detail.map((e, t) =>
                        jsx(
                          `div`,
                          {
                            children: [
                              jsx(`span`, {
                                children: e,
                              }),
                              jsx(`span`, {}),
                            ],
                          },
                          t,
                        ),
                      ),
                      jsx(`div`, {
                        children: [
                          jsx(`span`, {
                            children: jsx(`b`, {
                              children: m.text,
                            }),
                          }),
                          jsx(`span`, {
                            children: [m.kosten, ` AP`],
                          }),
                        ],
                      }),
                    ],
                  }),
              m.warn.map((e, t) =>
                jsx(
                  `div`,
                  {
                    class: `hinweis`,
                    children: e,
                  },
                  t,
                ),
              ),
              !b &&
                !m.fehler &&
                jsx(`div`, {
                  class: `hinweis`,
                  children: [
                    `Nicht genug `,
                    t.ers.fertig ? `AP` : `Talent-AP`,
                    ` (`,
                    y,
                    `).`,
                  ],
                }),
              d &&
                jsx(`div`, {
                  class: `hinweis`,
                  style: `background:color-mix(in srgb, var(--ok) 15%, var(--surface))`,
                  children: d,
                }),
              jsx(`div`, {
                class: `row`,
                style: `margin-top:16px`,
                children: [
                  jsx(`button`, {
                    class: `btn ton grow`,
                    onClick: sheetSchliessen,
                    children: `Fertig`,
                  }),
                  jsx(`button`, {
                    class: `btn grow`,
                    disabled: !!m.fehler || !b || m.kosten < 0,
                    onClick: () => {
                      (heldAendern((e) => Io(e, p, m, a, v), {
                        art: `Steigerung`,
                        text: `${m.text}; −${m.kosten} AP${m.ze ? `; ${m.ze} ZE` : ``}${m.lehrgeld ? `; Lehrgeld ${m.lehrgeld} Heller` : ``}`,
                      }),
                        f(`${m.text} – ${m.kosten} AP ausgegeben.`));
                    },
                    children: [`Steigern (`, m.kosten, ` AP)`],
                  }),
                ],
              }),
            ],
          })
        : jsx(Fragment, {
            children: [
              h.fehler
                ? jsx(`div`, {
                    class: `hinweis`,
                    children: h.fehler,
                  })
                : jsx(`div`, {
                    style: `margin-top:12px`,
                    children: [h.text, `.`],
                  }),
              g &&
                !h.fehler &&
                h.neu !== null &&
                jsx(`div`, {
                  style: `margin-top:10px`,
                  children: jsx(G, {
                    value: l ? `at` : `pa`,
                    options: [
                      [`at`, `Punkt von AT`],
                      [`pa`, `Punkt von PA`],
                    ],
                    onChange: (e) => u(e === `at`),
                  }),
                }),
              d &&
                jsx(`div`, {
                  class: `hinweis`,
                  children: d,
                }),
              jsx(`div`, {
                class: `row`,
                style: `margin-top:16px`,
                children: [
                  jsx(`button`, {
                    class: `btn ton grow`,
                    onClick: sheetSchliessen,
                    children: `Fertig`,
                  }),
                  jsx(`button`, {
                    class: `btn grow`,
                    disabled: !!h.fehler,
                    onClick: () => {
                      (heldAendern((e) => Ro(e, p, h, l), {
                        art: `Senkung`,
                        text: `${h.text} (+${h.kosten} AP)`,
                      }),
                        f(`${h.text}.`));
                    },
                    children: [`Senken (+`, h.kosten, ` AP)`],
                  }),
                ],
              }),
            ],
          }),
    ],
  });
}

function gc() {
  let e = aktHeld.value,
    t = heldWerte.value;
  return jsx(Klappkarte, {
    id: `held.steigern`,
    titel: `Steigern mit AP`,
    info: `${t.apFrei} AP frei`,
    children: [
      jsx(`div`, {
        class: `small muted`,
        children: [`frei `, t.apFrei, ` AP`],
      }),
      jsx(`div`, {
        class: `chips`,
        style: `margin-top:10px`,
        children: EIGENSCHAFTEN.map((e) =>
          jsx(
            `button`,
            {
              class: `chip`,
              onClick: () => mc(`eig`, e),
              children: [e, ` `, t.eig[e]],
            },
            e,
          ),
        ),
      }),
      jsx(`div`, {
        class: `chips`,
        style: `margin-top:8px`,
        children: [`lep`, `aup`, `asp`, `kap`, `mr`]
          .filter((e) =>
            e === `asp` ? t.magiebegabt : e !== `kap` || t.geweiht,
          )
          .map((t) =>
            jsx(
              `button`,
              {
                class: `chip`,
                onClick: () => mc(`basis`, t),
                children: [
                  t === `mr` ? `MR` : { lep: `LeP`, aup: `AuP`, asp: `AsP`, kap: `KaP` }[t] ?? t,
                  ` `,
                  mitVorzeichen(e.zukauf[t]),
                ],
              },
              t,
            ),
          ),
      }),
      jsx(`div`, {
        class: `small muted`,
        style: `margin-top:8px`,
        children: `Talente, Zauber, Kampftalente und Ritualkenntnisse steigerst du in ihrem Bearbeiten-Fenster.`,
      }),
    ],
  });
}

function katalogZahl(v) {
  // „uvk.“ und „var.“ haben keinen Preis, „ca. 3“ ist 3
  if (/uvk|unverk|var\./i.test(String(v ?? ``))) return 0;
  let m = String(v ?? ``).replace(`,`, `.`).match(/\d+(\.\d+)?/);
  return m ? Number(m[0]) : 0;
}

function katalogSuchen(t, max = 8) {
  let q = (t || ``).trim().toLowerCase();
  if (q.length < 2) return [];
  let a = gegenstandKatalog(),
    start = a.filter((e) => e.name.toLowerCase().startsWith(q)),
    mitte = a.filter((e) => !e.name.toLowerCase().startsWith(q) && e.name.toLowerCase().includes(q));
  return [...start, ...mitte].slice(0, max);
}

function silberText(s) {
  return s >= 10 && s % 10 === 0 ? `${s / 10} D` : s >= 1 ? `${s.toLocaleString(`de-DE`)} S` : `${Math.round(s * 10)} H`;
}

function GegenstandSuche({ label = `Gegenstand`, value: v, onText, onWahl, placeholder = `Name eingeben, z. B. Langbogen oder Heiltrank` }) {
  let [fokus, setFokus] = useState(!1),
    treffer = fokus ? katalogSuchen(v) : [],
    exakt = treffer.some((e) => e.name.toLowerCase() === (v || ``).trim().toLowerCase());
  return jsx(`div`, {
    class: `gs-wrap`,
    children: [
      label && jsx(`label`, { class: `fl`, children: label }),
      jsx(`input`, {
        class: `f`,
        value: v,
        placeholder,
        autoComplete: `off`,
        role: `combobox`,
        "aria-expanded": treffer.length > 0,
        onInput: (e) => onText(e.target.value),
        onFocus: () => setFokus(!0),
        onBlur: () => setTimeout(() => setFokus(!1), 150),
      }),
      treffer.length > 0 &&
        !exakt &&
        jsx(`div`, {
          class: `gs-liste`,
          role: `listbox`,
          children: treffer.map((e) =>
            jsx(`button`, {
              type: `button`,
              role: `option`,
              class: `gs-treffer`,
              onMouseDown: (x) => x.preventDefault(),
              onClick: () => (onWahl(e), setFokus(!1)),
              children: [
                jsx(`span`, { class: `grow`, children: [jsx(`b`, { children: e.name }), jsx(`span`, { class: `small muted`, children: e.kat })] }),
                jsx(`span`, { class: `small`, style: `text-align:right;white-space:nowrap`, children: [e.wert ? silberText(e.wert) : ``, e.gewicht ? jsx(`span`, { class: `muted`, style: `display:block`, children: `${e.gewicht.toLocaleString(`de-DE`)} Unzen` }) : ``] }),
              ],
            }, e.name),
          ),
        }),
    ],
  });
}

function KatalogWahl({ onWahl, titel = `Aus dem Regelwerk wählen` }) {
  let [auf, setAuf] = useState(!1),
    [gr, setGr] = useState(``),
    [q, setQ] = useState(``),
    liste = auf ? gegenstandKatalog().filter((e) => (!gr || e.kat === gr) && (!q.trim() || e.name.toLowerCase().includes(q.trim().toLowerCase()))) : [];
  return jsx(`div`, {
    class: `kw`,
    children: [
      jsx(`button`, { type: `button`, class: `kw-knopf` + (auf ? ` an` : ``), "aria-expanded": auf, onClick: () => setAuf(!auf), children: [jsx(`span`, { class: `grow`, children: titel }), jsx(`span`, { class: `pf` + (auf ? ` auf` : ``), "aria-hidden": `true`, children: Icon.pfeil })] }),
      auf &&
        jsx(`div`, {
          class: `kw-panel`,
          children: [
            jsx(`input`, { class: `f`, value: q, placeholder: `Suchen …`, "aria-label": `Im Regelwerk suchen`, onInput: (e) => setQ(e.target.value) }),
            jsx(`div`, { class: `kw-gruppen`, children: KATALOG_GRUPPEN.map(([k, l]) => jsx(`button`, { type: `button`, class: `chip` + (gr === k ? ` on` : ``), onClick: () => setGr(k), children: l }, l)) }),
            jsx(`div`, {
              class: `kw-liste`,
              role: `listbox`,
              children: liste.length
                ? liste.map((e) =>
                    jsx(`button`, {
                      type: `button`,
                      role: `option`,
                      class: `gs-treffer`,
                      onClick: () => (onWahl(e), setAuf(!1), setQ(``)),
                      children: [
                        jsx(`span`, { class: `grow`, children: [jsx(`b`, { children: e.name }), jsx(`span`, { class: `small muted`, children: e.kat })] }),
                        jsx(`span`, { class: `small`, style: `text-align:right;white-space:nowrap`, children: [e.wert ? silberText(e.wert) : `–`, jsx(`span`, { class: `muted`, style: `display:block`, children: e.gewicht ? `${e.gewicht.toLocaleString(`de-DE`)} Unzen` : `` })] }),
                      ],
                    }, e.name),
                  )
                : jsx(`div`, { class: `small muted`, style: `padding:12px`, children: `Nichts gefunden.` }),
            }),
            jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: `Werte aus Aventurisches Arsenal und Wege der Alchimie (Qualität C). Gewicht und Preis werden übernommen.` }),
          ],
        }),
    ],
  });
}

function inventarAufnehmen(held, ding, menge) {
  let inv = (held.verw.inventar ??= []),
    alt = inv.find((e) => (e.name || ``).toLowerCase() === ding.name.toLowerCase());
  alt
    ? (alt.anzahl = (alt.anzahl || 0) + menge)
    : inv.push({ id: Kn(), name: ding.name, anzahl: menge, gewicht: ding.gewicht || 0, wert: ding.wert || 0, ort: ``, notiz: ding.kat ? `${ding.kat}${ding.quelle ? ` (${ding.quelle})` : ``}` : `` });
}

function _c() {
  let e = aktHeld.value,
    t = heldWerte.value,
    n = e.verw,
    [r, i] = useState(null),
    [a, o] = useState(``),
    [s, c] = useState(`S`),
    [l, u] = useState(1),
    [d, f] = useState(``),
    [p, m] = useState(``),
    [kauf, setKauf] = useState(null),
    [menge, setMenge] = useState(1),
    [insInv, setInsInv] = useState(!0),
    [entwurf, setEntwurf] = useState(null),
    _kaufWahl = (e) => {
      setKauf(e);
      f(e.name);
      let p = e.wert * menge;
      p >= 10 && Math.abs(p / 10 - Math.round(p / 10)) < 1e-9 ? (c(`D`), u(Math.round(p / 10))) : p >= 1 && Math.abs(p - Math.round(p)) < 1e-9 ? (c(`S`), u(Math.round(p))) : (c(`H`), u(Math.max(1, Math.round(p * 10))));
    },
    h = r === `__neu` ? entwurf : n.inventar.find((e) => e.id === r),
    g = (e) =>
      r === `__neu`
        ? setEntwurf((t) => {
            let n = { ...t };
            return (e(n), n);
          })
        : heldAendern((t) => e(t.verw.inventar.find((e) => e.id === r))),
    _ = n.inventar.reduce((e, t) => e + (Number(t.anzahl) || 0) * (Number(t.gewicht) || 0), 0),
    v = n.inventar.reduce((e, t) => e + t.anzahl * t.wert, 0),
    y = Vo(n.geld),
    b = () => {
      if (!(l <= 0)) {
        if (a === `ein`)
          (heldAendern(
            (e) => {
              e.verw.geld[s] += l;
            },
            {
              art: `Geld`,
              text: `${d || `Einnahme`}: +${l} ${s}`,
            },
          ),
            m(`+${l} ${Bo[s]}`));
        else {
          let e = Uo(n.geld, s, l);
          if (!e.ok) {
            m(e.text);
            return;
          }
          let dingName = (kauf?.name || ``).trim() || (insInv && d.trim() ? d.trim() : ``),
            ding = dingName ? { ...(kauf && kauf.name === dingName ? kauf : { name: dingName, gewicht: 0, wert: Math.round(((l * zo[s]) / 100 / Math.max(1, menge)) * 100) / 100 }) } : null;
          (heldAendern(
            (t) => {
              ((t.verw.geld = e.neu), ding && insInv && inventarAufnehmen(t, ding, menge));
            },
            {
              art: `Geld`,
              text: `${d || `Ausgabe`}: −${l} ${s}${e.text ? ` (` + e.text + `)` : ``}${ding && insInv ? ` · ${menge}× ${ding.name} ins Inventar` : ``}`,
            },
          ),
            m(`−${l} ${Bo[s]}${e.text ? `. ` + e.text : ``}${ding && insInv ? ` · ${menge}× ${ding.name} liegt jetzt im Inventar.` : ``}`),
            setKauf(null));
        }
      }
    },
    x = (e) =>
      e.toLocaleString(`de-DE`, {
        maximumFractionDigits: 2,
      });
  return jsx(Fragment, {
    children: [
      jsx(`div`, {
        class: `card`,
        children: [
          jsx(`h2`, {
            children: `Geldbörse`,
          }),
          jsx(`div`, {
            class: `row`,
            style: `justify-content:space-between;text-align:center`,
            children: [`D`, `S`, `H`, `K`].map((e) =>
              jsx(
                `div`,
                {
                  children: [
                    jsx(`div`, {
                      class: `small muted`,
                      children: Bo[e],
                    }),
                    jsx(`div`, {
                      class: `wert`,
                      style: `text-align:center;font-size:var(--fs-titel)`,
                      children: n.geld[e],
                    }),
                  ],
                },
                e,
              ),
            ),
          }),
          jsx(`div`, {
            class: `small muted`,
            style: `margin-top:6px`,
            children: [
              `Gesamt `,
              x(y / 100),
              ` Silbertaler · 1 D = 10 S = 100 H = 1000 K`,
            ],
          }),
          jsx(`div`, {
            class: `aktionen`,
            style: `margin-top:10px`,
            children: [
              jsx(`button`, {
                class: `btn ton kachel`,
                onClick: () => {
                  (o(`ein`), m(``), u(1), f(``));
                },
                children: kachel(`einnehmen`, `Einnehmen`),
              }),
              jsx(`button`, {
                class: `btn ton kachel`,
                onClick: () => {
                  (o(`aus`), m(``), u(1), f(``), setKauf(null), setMenge(1), setInsInv(!0));
                },
                children: kachel(`ausgeben`, `Ausgeben`),
              }),
              jsx(`button`, {
                class: `btn ton kachel`,
                onClick: () =>
                  heldAendern(
                    (e) => {
                      e.verw.geld = Ho(Vo(e.verw.geld));
                    },
                    {
                      art: `Geld`,
                      text: `Gewechselt (${x(y / 100)} S gesamt)`,
                    },
                  ),
                children: kachel(`⇄`, `Wechseln`),
              }),
            ],
          }),
        ],
      }),
      jsx(`div`, {
        class: `card`,
        children: [
          jsx(`h2`, {
            children: `Traglast`,
          }),
          jsx(`table`, {
            class: `werte`,
            children: jsx(`tbody`, {
              children: [
                jsx(`tr`, {
                  children: [
                    jsx(`td`, {
                      children: `Inventar`,
                    }),
                    jsx(`td`, {
                      class: `n`,
                      children: [x(_ / 40), ` Stein`],
                    }),
                  ],
                }),
                jsx(`tr`, {
                  children: [
                    jsx(`td`, {
                      children: `Last (ohne Lager/Pferd/Haus, mit Waffen und halber Rüstung)`,
                    }),
                    jsx(`td`, {
                      class: `n`,
                      children: [x(t.last), ` Stein`],
                    }),
                  ],
                }),
                regelAn(e, `Last`) && jsx(`tr`, {
                  children: [
                    jsx(`td`, {
                      children: `Tragkraft (KK)`,
                    }),
                    jsx(`td`, {
                      class: `n`,
                      children: [t.tragkraft, ` Stein`],
                    }),
                  ],
                }),
                regelAn(e, `Last`) && jsx(`tr`, {
                  children: [
                    jsx(`td`, {
                      children: `BE durch Last`,
                    }),
                    jsx(`td`, {
                      class: `n`,
                      children: t.beLast,
                    }),
                  ],
                }),
                jsx(`tr`, {
                  children: [
                    jsx(`td`, {
                      children: `Inventarwert`,
                    }),
                    jsx(`td`, {
                      class: `n`,
                      children: [x(v), ` S`],
                    }),
                  ],
                }),
              ],
            }),
          }),
        ],
      }),
      jsx(`h2`, {
        class: `sec`,
        children: `Inventar`,
      }),
      jsx(`div`, {
        class: `list`,
        children: [
          n.inventar.map((e) =>
            jsx(
              `div`,
              {
                class: `item`,
                children: [
                  jsx(`button`, {
                    class: `grow`,
                    style: `background:none;border:0;text-align:left;padding:0`,
                    onClick: () => i(e.id),
                    children: [
                      jsx(`div`, {
                        class: `t`,
                        children: e.name || `Unbenannt`,
                      }),
                      jsx(`div`, {
                        class: `s`,
                        children: [
                          e.gewicht ? `${x(e.anzahl * e.gewicht)} Unzen` : ``,
                          e.wert ? `${x(e.anzahl * e.wert)} S` : ``,
                          e.ort,
                        ]
                          .filter(Boolean)
                          .join(` · `),
                      }),
                    ],
                  }),
                  jsx(Zaehler, {
                    value: e.anzahl,
                    min: 0,
                    eingabe: !1,
                    onChange: (t) =>
                      heldAendern(
                        (n) => {
                          n.verw.inventar.find((t) => t.id === e.id).anzahl = t;
                        },
                        {
                          art: `Inventar`,
                          text: `${e.name}: ${e.anzahl} → ${t}`,
                        },
                      ),
                  }),
                ],
              },
              e.id,
            ),
          ),
          jsx(`button`, {
            class: `item`,
            onClick: () => {
              (setEntwurf({ id: Kn(), name: ``, anzahl: 1, gewicht: 0, wert: 0, ort: ``, notiz: `` }), i(`__neu`));
            },
            children: jsx(`span`, {
              class: `grow t`,
              style: `color:var(--text);font-weight:600`,
              children: `+ Gegenstand`,
            }),
          }),
        ],
      }),
      jsx(Sheet, {
        open: !!h,
        onClose: () => i(null),
        children:
          h &&
          jsx(Fragment, {
            children: [
              jsx(`h3`, {
                children: h.name || `Neuer Gegenstand`,
              }),
              jsx(GegenstandSuche, {
                label: `Gegenstand`,
                value: h.name,
                onText: (e) =>
                  g((t) => {
                    t.name = e;
                  }),
                onWahl: (e) =>
                  g((t) => {
                    ((t.name = e.name), (t.gewicht = e.gewicht), (t.wert = e.wert), t.notiz || (t.notiz = `${e.kat} (${e.quelle})`));
                  }),
              }),
              jsx(KatalogWahl, {
                onWahl: (e) =>
                  g((t) => {
                    ((t.name = e.name), (t.gewicht = e.gewicht), (t.wert = e.wert), t.notiz || (t.notiz = `${e.kat} (${e.quelle})`));
                  }),
              }),
              jsx(Q, {
                l: `Anzahl`,
                v: h.anzahl,
                set: (e) =>
                  g((t) => {
                    t.anzahl = e;
                  }),
                min: 0,
              }),
              jsx(`div`, {
                class: `row`,
                children: [
                  jsx(`div`, {
                    class: `grow`,
                    children: [
                      jsx(`label`, {
                        class: `fl`,
                        children: `Gewicht je Stück (Unzen; 40 = 1 Stein)`,
                      }),
                      jsx(`input`, {
                        class: `f`,
                        inputMode: `decimal`,
                        value: String(h.gewicht).replace(`.`, `,`),
                        onInput: (e) => {
                          let t = Number(e.target.value.replace(`,`, `.`));
                          Number.isFinite(t) &&
                            g((e) => {
                              e.gewicht = t;
                            });
                        },
                      }),
                    ],
                  }),
                  jsx(`div`, {
                    class: `grow`,
                    children: [
                      jsx(`label`, {
                        class: `fl`,
                        children: `Wert je Stück (Silbertaler)`,
                      }),
                      jsx(`input`, {
                        class: `f`,
                        inputMode: `decimal`,
                        value: String(h.wert).replace(`.`, `,`),
                        onInput: (e) => {
                          let t = Number(e.target.value.replace(`,`, `.`));
                          Number.isFinite(t) &&
                            g((e) => {
                              e.wert = t;
                            });
                        },
                      }),
                    ],
                  }),
                ],
              }),
              jsx(uc, {
                l: `Aufbewahrung (Lager, Pferd oder Haus zählt nicht zur Last)`,
                v: h.ort,
                set: (e) =>
                  g((t) => {
                    t.ort = e;
                  }),
              }),
              jsx(`div`, {
                class: `chips`,
                style: `margin-top:6px`,
                children: [
                  `am Körper`,
                  `Rucksack`,
                  `Pferd`,
                  `Lager`,
                  `Haus`,
                ].map((e) =>
                  jsx(
                    `button`,
                    {
                      class: `chip` + (h.ort === e ? ` on` : ``),
                      onClick: () =>
                        g((t) => {
                          t.ort = e;
                        }),
                      children: e,
                    },
                    e,
                  ),
                ),
              }),
              jsx(uc, {
                l: `Notiz`,
                v: h.notiz,
                set: (e) =>
                  g((t) => {
                    t.notiz = e;
                  }),
              }),
              // 1.109: magischer Gegenstand mit Wirkung auf Werte (z. B. Ring der Stärke KK +1)
              jsx(`div`, { style: `margin-top:12px`, children: [
                jsx(`div`, { class: `row`, style: `align-items:center`, children: [
                  jsx(`span`, { class: `grow`, children: [`Magischer Gegenstand`, jsx(InfoI, { text: `Wirkt auf Werte, Proben und Rechenwege, solange „angelegt“ an ist. Im Rechenweg steht der Gegenstand mit Namen.` })] }),
                  jsx(SchalterFeld, { checked: !!h.magisch, label: `Magischer Gegenstand`, onChange: (v) => g((t) => { t.magisch = v; v && t.angelegt == null && (t.angelegt = !0); }) }),
                ] }),
                h.magisch && jsx(Fragment, { children: [
                  jsx(`div`, { class: `row`, style: `align-items:center;margin-top:6px`, children: [
                    jsx(`span`, { class: `grow small`, children: `Angelegt bzw. getragen (wirkt)` }),
                    jsx(SchalterFeld, { checked: h.angelegt !== !1, label: `Angelegt`, onChange: (v) => g((t) => { t.angelegt = v; }) }),
                  ] }),
                  jsx(EffektWerte, { mods: h.mods ?? {}, onChange: (m) => g((t) => { t.mods = m; }) }),
                ] }),
              ] }),
              jsx(`div`, {
                class: `row`,
                style: `margin-top:16px`,
                children: [
                  jsx(`button`, {
                    class: `btn ton grow`,
                    onClick: () => {
                      (r !== `__neu` &&
                        heldAendern(
                          (e) => {
                            e.verw.inventar = e.verw.inventar.filter(
                              (e) => e.id !== h.id,
                            );
                          },
                          {
                            art: `Inventar`,
                            text: `${h.name} entfernt`,
                          },
                        ),
                        sheetSchliessen());
                    },
                    children: r === `__neu` ? `Abbrechen` : `Löschen`,
                  }),
                  jsx(`button`, {
                    class: `btn grow`,
                    disabled: r === `__neu` && !(h.name || ``).trim(),
                    onClick: () => {
                      r === `__neu` &&
                        heldAendern(
                          (e) => {
                            e.verw.inventar.push({ ...h, name: h.name.trim() });
                          },
                          { art: `Inventar`, text: `${h.name.trim()} hinzugefügt` },
                        );
                      sheetSchliessen();
                    },
                    children: r === `__neu` ? `Hinzufügen` : `Fertig`,
                  }),
                ],
              }),
            ],
          }),
      }),
      jsx(Sheet, {
        open: !!a,
        onClose: () => o(``),
        children: [
          jsx(`h3`, {
            children: [`Geld `, a === `ein` ? `einnehmen` : `ausgeben`],
          }),
          a === `aus` &&
            jsx(`div`, {
              class: `kauf-box`,
              children: [
                jsx(GegenstandSuche, {
                  label: `Was hast du gekauft? (optional)`,
                  value: kauf?.name ?? d,
                  onText: (t) => (setKauf(null), f(t)),
                  onWahl: _kaufWahl,
                }),
                jsx(KatalogWahl, { onWahl: _kaufWahl }),
                (kauf || d.trim()) &&
                  jsx(Fragment, {
                    children: [
                      jsx(`div`, {
                        class: `row`,
                        style: `align-items:center;gap:10px;margin-top:8px`,
                        children: [
                          jsx(`span`, { class: `fl grow`, style: `margin:0`, children: `Stück` }),
                          jsx(Zaehler, {
                            value: menge,
                            min: 1,
                            onChange: (x) => {
                              setMenge(x);
                              if (kauf?.wert) {
                                let p = kauf.wert * x;
                                p >= 10 && Math.abs(p / 10 - Math.round(p / 10)) < 1e-9 ? (c(`D`), u(Math.round(p / 10))) : p >= 1 && Math.abs(p - Math.round(p)) < 1e-9 ? (c(`S`), u(Math.round(p))) : (c(`H`), u(Math.max(1, Math.round(p * 10))));
                              }
                            },
                          }),
                        ],
                      }),
                      jsx(`label`, {
                        class: `row`,
                        style: `align-items:center;gap:10px;margin-top:8px`,
                        children: [jsx(`span`, { class: `grow small`, children: kauf ? `Ins Inventar legen (${kauf.gewicht ? kauf.gewicht.toLocaleString(`de-DE`) + ` Unzen, ` : ``}${silberText(kauf.wert)} je Stück)` : `Ins Inventar legen` }), jsx(SchalterFeld, { checked: insInv, onChange: setInsInv, label: `Ins Inventar legen` })],
                      }),
                      kauf && jsx(`div`, { class: `small muted`, style: `margin-top:4px`, children: `Listenpreis eingetragen – den tatsächlich gezahlten Betrag kannst du unten anpassen.` }),
                    ],
                  }),
              ],
            }),
          jsx(`label`, {
            class: `fl`,
            children: `Münze`,
          }),
          jsx(G, {
            value: s,
            options: [
              [`D`, `Dukaten`],
              [`S`, `Silber`],
              [`H`, `Heller`],
              [`K`, `Kreuzer`],
            ],
            onChange: c,
          }),
          jsx(Q, {
            l: `Anzahl`,
            v: l,
            set: u,
            min: 1,
          }),
          a === `ein` &&
            jsx(uc, {
              l: `Wofür? (optional)`,
              v: d,
              set: f,
            }),
          p &&
            jsx(`div`, {
              class: `hinweis`,
              children: p,
            }),
          jsx(`div`, {
            class: `row`,
            style: `margin-top:16px`,
            children: [
              jsx(`button`, {
                class: `btn ton grow`,
                onClick: sheetSchliessen,
                children: `Fertig`,
              }),
              jsx(`button`, {
                class: `btn grow`,
                onClick: b,
                children: [`Buchen (`, String((l * zo[s]) / 100).replace(`.`, `,`), ` S)`],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

function wuerfelFormel(e) {
  let t = String(e ?? ``)
    .replace(/\s+/g, ``)
    .replace(/[dD]/g, `W`)
    .toUpperCase()
    .match(/^(\d*)W(\d+)([+-]\d+)?$|^([+-]?\d+)$/);
  return t
    ? t[4] != null
      ? { n: 0, s: 0, mod: Number(t[4]) }
      : { n: Number(t[1] || 1), s: Number(t[2]), mod: Number(t[3] || 0) }
    : null;
}

function trankAusName(e) {
  let t = String(e ?? ``),
    n = t.match(/(\d*\s*[WwDd]\s*\d+\s*(?:[+-]\s*\d+)?)/),
    r = /heil/i.test(t) ? TRAENKE[0] : /zauber|astral/i.test(t) ? TRAENKE[1] : null,
    i = t.match(/(?:Stufe|Qualit[aä]t|Qual\.?)\s*([A-FM])\b/i) || t.match(/\b([A-FM])\s*$/),
    a = i ? i[1].toUpperCase() : null,
    s = /LeP|HP|Leben/i.test(t) ? `lep` : /AsP|Mana|Astral/i.test(t) ? `asp` : /AuP|Ausdauer/i.test(t) ? `aup` : /KaP|Karma/i.test(t) ? `kap` : null;
  return !r && !n
    ? null
    : r && a
      ? { typ: r.id, qual: a, ziel: r.ziel, formel: r.q[a].f ?? null }
      : { typ: null, qual: null, ziel: s || r?.ziel || `lep`, formel: n ? n[1].replace(/\s+/g, ``) : null };
}

function wuerfeln(e, t, n, r) {
  let i = wuerfelFormel(e);
  if (!i || (i.n > 0 && (i.s < 2 || i.n > 20)))
    throw Error(`Wirkung „${e ?? ``}“ nicht lesbar – z. B. 2W6+4.`);
  let a = [];
  for (let e = 0; e < i.n; e++) a.push(Y(i.s, n));
  let o = a.reduce((e, t) => e + t, 0);
  return (
    i.n && r.z(`${t}: ${i.n}W${i.s} (${a.join(`+`)})`, o),
    i.mod && (r.z(i.n ? `Zuschlag` : t, mitVorzeichen(i.mod)), (o += i.mod)),
    { summe: o, wuerfel: a }
  );
}

function trankTrinken(e, t, n = Math.random) {
  let r = structuredClone(e),
    i = new RechenSchritte(),
    a = t.typ ? TRAENKE.find((e) => e.id === t.typ) : null,
    o = a ? a.q[t.qual] : { f: t.formel },
    s = a ? a.ziel : t.ziel,
    c = ENERGIE_N[s],
    l = berechneWerte(r),
    u = l[s],
    d = s === `lep` ? l.lepMax : s === `asp` ? l.aspMax : s === `aup` ? l.aupMax : l.kapMax,
    f = [],
    p = ``;
  if (!o) throw Error(`Unbekannte Qualität.`);
  a && i.z(`${a.n}, Qualität ${t.qual} (${a.quelle})`, ``);
  if (o.schaden) {
    let e = wuerfeln(o.schaden, `Schaden`, n, i);
    f = e.wuerfel;
    J(r, `lep`, -e.summe, !0);
    i.z(`= Schadenspunkte`, -e.summe);
    p = `${e.summe} SP`;
  } else if (o.verlust) {
    let e = wuerfeln(o.verlust, `Verlust`, n, i);
    f = e.wuerfel;
    let t = u - e.summe;
    t < 0
      ? ((r.energie[s] = 0), J(r, `lep`, t, !0), i.z(`AsP auf 0, Rest von den LeP`, t))
      : (r.energie[s] = t);
    i.z(`= ${c}`, -e.summe);
    p = `${c} −${e.summe}`;
  } else {
    let e = 0;
    if (o.alle) ((e = Math.max(0, d - u)), i.z(`Alle ${c} zurück`, `+` + e));
    else {
      let a = wuerfeln(o.f, t.name ?? `Trank`, n, i);
      ((f = a.wuerfel), (e = a.summe < 0 ? 0 : a.summe));
    }
    if (o.ueber) {
      r.energie[s] = u + e;
      i.z(`auch über das Maximum (${d})`, ``);
      if (o.lepAbzug && u + e > d) {
        let t = u + e - Math.max(u, d);
        (J(r, `lep`, -t, !0), i.z(`Überschuss von den LeP abgezogen`, -t));
      }
    } else J(r, s, e, !0);
    let l = berechneWerte(r)[s] - u;
    i.z(`= ${c}`, mitVorzeichen(e));
    l !== e && i.z(`gutgeschrieben (Maximum erreicht)`, mitVorzeichen(l));
    p = `${c} ${mitVorzeichen(l)}`;
    if (s === `lep` && t.typ === `heil` && l >= 7) {
      let e = Math.floor(l / 7), t = 0;
      for (let n = 0; n < e; n++) {
        let e = r.wunden.reduce((e, t, n, r) => (t > r[e] ? n : e), 0);
        if (!(r.wunden[e] > 0)) break;
        (r.wunden[e]--, t++);
      }
      t && (i.z(`Je 7 LeP eine Wunde geheilt`, `−${t} Wunde${t > 1 ? `n` : ``}`), (p += `, ${t} Wunde${t > 1 ? `n` : ``} geheilt`));
    }
  }
  o.hinweis && i.z(o.hinweis, ``);
  // 1.105: Nebenwirkungen als laufender Effekt (Werte wirken sofort)
  if (o.eff) {
    let dauer = /W/.test(o.eff.dauer) ? wuerfeln(o.eff.dauer, `Dauer`, n, i).summe : Number(o.eff.dauer);
    r.kampf.effekte = [...(r.kampf.effekte ?? []), { id: Kn(), name: `${a?.n ?? `Trank`} (${t.qual})`, rest: dauer, einheit: o.eff.einheit, mods: o.eff.mods }];
    i.z(`Nebenwirkung als laufender Effekt: ${dauer} ${o.eff.einheit}`, ``);
  }
  if (t.invId) {
    let e = r.verw.inventar.find((e) => e.id === t.invId);
    e && e.anzahl > 0 && (e.anzahl--, (p += ` · noch ${e.anzahl}× im Inventar`));
  }
  return {
    erg: {
      titel: t.name ?? (a ? `${a.n} (${t.qual})` : `Trank`),
      ok: t.qual !== `M`,
      text: `${t.name ?? (a ? `${a.n} (${t.qual})` : `Trank`)}: ${p}`,
      wuerfel: f.map((e) => ({ w: e, s: 6 })),
      symbole: zugewinn(l, r, [`lep`, `aup`, `asp`, `kap`]),
      schritte: i.schritte,
    },
    h: r,
  };
}

function trankBeschreibung(e, t) {
  return e.schaden
    ? `${e.schaden} SP (Fehlschlag)`
    : e.verlust
      ? `−${e.verlust} ${t} (Fehlschlag)`
      : e.alle
        ? `alle ${t}`
        : `${e.f} ${t}${e.ueber ? `, auch über das Maximum` : ``}${e.lepAbzug ? ` (Überschuss kostet LeP)` : ``}`;
}

function TrankBereich(p) {
  let { held: n, w, C, te } = p,
    inv = (n.verw.inventar || [])
      .filter((e) => (e.anzahl ?? 1) > 0)
      .map((e) => ({ item: e, t: trankAusName(e.name) }))
      .filter((e) => e.t),
    gewInv = inv.find((e) => e.item.id === p.tInv),
    frei = !gewInv && p.tTyp === `frei`,
    typId = gewInv ? gewInv.t.typ : frei ? null : p.tTyp,
    qual = gewInv ? gewInv.t.qual : p.tQual,
    typ = typId ? TRAENKE.find((e) => e.id === typId) : null,
    wirk = typ ? typ.q[qual] : null,
    formel = typ ? null : gewInv ? gewInv.t.formel : p.tFrei,
    ziel = typ ? typ.ziel : gewInv ? gewInv.t.ziel : p.tZiel,
    kurz = (e) => e.replace(/\s*\(.*?\)\s*/g, ` `).trim(),
    name = gewInv ? kurz(gewInv.item.name) : typ ? `${typ.n} (${qual})` : `Trank`,
    bereit = typ ? !!wirk : !!formel;
  return jsx(Fragment, {
    children: [
      inv.length > 0 &&
        jsx(Fragment, {
          children: [
            jsx(`label`, { class: `fl`, children: `Aus dem Inventar` }),
            jsx(`div`, {
              class: `chips`,
              children: inv.map(({ item: e }) =>
                jsx(
                  `button`,
                  {
                    class: `chip` + (p.tInv === e.id ? ` on` : ``),
                    onClick: () => (p.setTInv(p.tInv === e.id ? null : e.id), C(null), te(``)),
                    children: [kurz(e.name), ` ×`, e.anzahl ?? 1],
                  },
                  e.id,
                ),
              ),
            }),
          ],
        }),
      !gewInv &&
        jsx(Fragment, {
          children: [
            jsx(`label`, { class: `fl`, children: `Trank` }),
            jsx(G, {
              value: p.tTyp,
              options: [...TRAENKE.map((e) => [e.id, e.n]), [`frei`, `Frei`]],
              onChange: (e) => (p.setTTyp(e), C(null), te(``)),
            }),
            !frei &&
              jsx(Fragment, {
                children: [
                  jsx(`label`, { class: `fl`, children: `Qualität` }),
                  jsx(`div`, {
                    class: `chips`,
                    children: TRANK_QUAL.map((e) =>
                      jsx(
                        `button`,
                        {
                          class: `chip` + (p.tQual === e ? ` on` : ``) + (e === `M` ? ` warn` : ``),
                          onClick: () => (p.setTQual(e), C(null), te(``)),
                          children: e,
                        },
                        e,
                      ),
                    ),
                  }),
                ],
              }),
            frei &&
              jsx(Fragment, {
                children: [
                  jsx(`label`, { class: `fl`, children: `Wirkung (z. B. 2W6+4)` }),
                  jsx(`input`, {
                    class: `f`,
                    value: p.tFrei,
                    placeholder: `2W6+4`,
                    onInput: (e) => p.setTFrei(e.currentTarget.value),
                  }),
                  jsx(`div`, {
                    style: `margin-top:8px`,
                    children: jsx(G, { value: p.tZiel, options: TRANK_ZIELE, onChange: p.setTZiel }),
                  }),
                ],
              }),
          ],
        }),
      jsx(`div`, {
        class: `small muted`,
        style: `margin-top:8px`,
        children: bereit
          ? [
              `Wirkung: `,
              jsx(`b`, { children: typ ? trankBeschreibung(wirk, ENERGIE_N[ziel]) : `${formel} ${ENERGIE_N[ziel]}` }),
              typ ? ` · ${typ.quelle}` : ``,
              wirk?.hinweis ? jsx(`div`, { children: wirk.hinweis }) : ``,
              typ?.id === `heil` && !wirk?.schaden ? jsx(`div`, { children: `Je 7 gewonnene LeP heilt eine Wunde.` }) : ``,
              gewInv ? jsx(`div`, { children: `Danach 1× weniger im Inventar.` }) : ``,
            ]
          : gewInv
            ? `Qualität unbekannt – im Inventar z. B. „Heiltrank Stufe C“ eintragen.`
            : `Bitte eine Wirkung eintragen, z. B. 2W6+4.`,
      }),
      jsx(`button`, {
        class: `btn block`,
        style: `margin-top:14px`,
        disabled: !bereit,
        onClick: () =>
          w(() => {
            let e = trankTrinken(n, { typ: typId, qual, formel, ziel, name, invId: gewInv?.item.id });
            (C(e.erg), fc(e.erg, `Trank`, e.h), gewInv && (gewInv.item.anzahl ?? 1) <= 1 && (p.setTInv(null), p.setTTyp(`frei`)));
          }),
        children: `Trinken & würfeln`,
      }),
    ],
  });
}

// 1.125: besondere Räume für die Nachtruhe
var SCHLAFRAUM = [
  [``, `keiner`, ``],
  [`schlafkunde`, `Schlafkunde`, `Schlafraum nach der Schlafkunde: +2 LeP, +2 AsP, IN-Probe um 1 erleichtert`],
  [`meditation`, `Meditationskammer`, `Meditationskammer: IN-Probe für den zusätzlichen AsP um 2 erleichtert`],
];
function SchlafRaum({ value, onChange }) {
  return jsx(Fragment, {
    children: [
      jsx(G, { value, options: SCHLAFRAUM.map((x) => [x[0], x[1]]), onChange }),
      value && jsx(`div`, { class: `small muted`, style: `margin-top:4px`, children: SCHLAFRAUM.find((x) => x[0] === value)?.[2] }),
    ],
  });
}

function ErholungSheet({ open: e, onClose: t, start: _start }) {
  let n = aktHeld.value,
    r = heldWerte.value,
    [i, a] = useState(`nacht`),
    [o, s] = useState(0),
    [c, l] = useState(8),
    [u, d] = useState(!0),
    [f, p] = useState(12),
    [m, h] = useState(0),
    [g, _] = useState(0),
    [v, y] = useState(null),
    [b, x] = useState(0),
    [S, C] = useState(null),
    [ee, te] = useState(``),
    [tTyp, setTTyp] = useState(`heil`),
    [krank, setKrank] = useState(!1),
    [metall, setMetall] = useState(null),
    [ohneBett, setOhneBett] = useState(!1),
    [entzug, setEntzug] = useState(!1),
    [kalt, setKalt] = useState(0),
    [heimweh, setHeimweh] = useState(!1),
    [raum, setRaum] = useState(``),
    [tQual, setTQual] = useState(`C`),
    [tInv, setTInv] = useState(null),
    [tFrei, setTFrei] = useState(``),
    [tZiel, setTZiel] = useState(`lep`);
  let auftrag = nachtAuftrag.value && n && nachtAuftrag.value.heldId === n.id ? nachtAuftrag.value : null,
    nachtErlaubt = !spielerGebunden(n) || !!auftrag;
  useEffect(() => {
    auftrag && (s(auftrag.umst), l(auftrag.stunden), setRaum(auftrag.raum ?? ``));
  }, [auftrag?.id]);
  useEffect(() => {
    if (!e) return;
    let t = _start || `nacht`;
    (C(null), te(``), setTInv(null));
    // jede Nacht beginnt mit frischen Angaben; Krankheit kommt aus den Zuständen
    auftrag || (s(0), l(8), setRaum(``));
    (setKrank((n?.verw?.zustaende ?? []).some((z) => z.aktiv && z.art === `Krankheit`)), setMetall(null), setOhneBett(!1), setEntzug(!1), setKalt(0), setHeimweh(!1), x(Math.min(0, r?.lep ?? 0)), _(0), h(0));
    t === `trank-asp`
      ? (a(`trank`), setTTyp(`zauber`), setTZiel(`asp`))
      : t === `trank` || t === `trank-lep`
        ? (a(`trank`), setTTyp(`heil`), setTZiel(`lep`))
        : a(t);
  }, [e, _start]);
  if (!e) return null;
  let w = (e) => {
      te(``);
      try {
        e();
      } catch (e) {
        te(e.message);
      }
    },
    T = n.wunden.map((e, t) => [t, e]).filter(([, e]) => e > 0);
  return jsx(Sheet, {
    open: !0,
    onClose: () => {
      (C(null), t());
    },
    children: [
      jsx(`h3`, {
        children: `Erholung`,
      }),
      jsx(`div`, {
        class: `chips`,
        style: `margin-top:8px`,
        children: [
          [`trank`, `Trank trinken`],
          ...(nachtErlaubt ? [[`nacht`, `Nachtruhe`]] : []),
          [`pause`, `Verschnaufpause`],
          [`rast`, `Erschöpfung abbauen`],
          ...(r.geweiht ? [[`kap`, `Karmaenergie`]] : []),
          [`wunde`, `Wunde heilen`],
          [`leben`, `Lebensbedrohlich`],
        ].map(([e, t]) =>
          jsx(
            `button`,
            {
              class: `chip` + (i === e ? ` on` : ``),
              onClick: () => {
                (a(e), C(null), te(``));
              },
              children: t,
            },
            e,
          ),
        ),
      }),
      i === `trank` && jsx(TrankBereich, {
        held: n, w, C, te,
        tTyp, setTTyp, tQual, setTQual, tInv, setTInv, tFrei, setTFrei, tZiel, setTZiel,
      }),
      i === `nacht` &&
        !nachtErlaubt &&
        jsx(`div`, { class: `hinweis`, style: `margin-top:10px`, children: S ? mz(`🌙 Nachtruhe gewürfelt.`) : mz(`🌙 Die Nachtruhe setzt der Meister für die Party an. Sobald er sie ausruft, würfelst du hier.`) }),
      i === `nacht` &&
        nachtErlaubt &&
        jsx(Fragment, {
          children: [
            auftrag && jsx(`div`, { class: `hinweis`, style: `margin-top:10px`, children: [mz(`🌙 Der Meister hat die Nachtruhe angesetzt`), auftrag.umst ? ` (Umstände ${mitVorzeichen(auftrag.umst)})` : ``, `, ${auftrag.stunden} Stunden Schlaf.`] }),
            jsx(`div`, {
              class: `nacht-wuerfe`,
              children: [
                jsx(`div`, { children: [jsx(`b`, { children: `LeP` }), ` 1W6, +1 bei gelungener KO-Probe (niedrige LeP erschweren sie)`] }),
                r.magiebegabt
                  ? jsx(`div`, { children: [jsx(`b`, { children: `AsP` }), P(n, `Meisterliche Regeneration`) ? ` Leiteigenschaft/3 +3 (Meisterliche Regeneration), +1 bei gelungener IN-Probe` : ` 1W6, +1 bei gelungener IN-Probe, dazu SF/Vorteile`] })
                  : null,
                r.geweiht
                  ? jsx(`div`, { children: [jsx(`b`, { children: `KaP` }), regelAn(n, `KaPTag`) ? ` +1 (tägliche Regeneration, WdG S. 241)` : ` keine – Karmaenergie kehrt nicht durch Schlaf zurück (Expertenregel „KaP täglich“ ist aus)`] })
                  : null,
                jsx(`div`, { children: [jsx(`b`, { children: `AuP` }), ` voll, Erschöpfung wird abgebaut`] }),
              ],
            }),
            jsx(`div`, {
              class: `small muted`,
              style: `margin-top:8px`,
              children: [
                `Versorgung `,
                Wo(n) <= -99
                  ? `(keine Regeneration)`
                  : Wo(n)
                    ? mitVorzeichen(Wo(n))
                    : `normal`,
                `, Lager `,
                n.verw.lager.aktiv ? mitVorzeichen(Ko(n)) : `nicht in Gebrauch`,
                `.`,
              ],
            }),
            !auftrag &&
              jsx(Q, {
                l: `Schlafplatz, Wetter, Wache (−8 bis +2)`,
                v: o,
                set: s,
                min: -8,
                max: 2,
              }),
            !auftrag &&
              jsx(Q, {
                l: `Stunden Schlaf`,
                v: c,
                set: l,
                min: 0,
                max: 24,
              }),
            !auftrag && jsx(`label`, { class: `fl`, children: `Besonderer Raum` }),
            !auftrag && jsx(SchlafRaum, { value: raum, onChange: setRaum }),
            auftrag && raum && jsx(`div`, { class: `small`, style: `margin-top:8px`, children: SCHLAFRAUM.find((x) => x[0] === raum)?.[2] }),
            jsx(Wl, {
              t: `Held ist erkrankt`,
              s: `keine LeP, höchstens 1 AsP (WdS S. 160)`,
              children: jsx(SchalterFeld, { checked: krank, onChange: setKrank, label: `Held ist erkrankt` }),
            }),
            !!n.vn?.[`Verwöhnt`]?.stufe &&
              jsx(Wl, {
                t: `Kein Bett unter einem Dach`,
                s: `Verwöhnt: KO- und IN-Probe +${n.vn[`Verwöhnt`].stufe}, bei Misslingen 1 Punkt weniger (WdH S. 273)`,
                children: jsx(SchalterFeld, { checked: ohneBett, onChange: setOhneBett, label: `Kein Bett unter einem Dach` }),
              }),
            jsx(Q, { l: `Kälte (Punkte weniger LeP und AsP)`, v: kalt, set: setKalt, min: 0, max: 8 }),
            !!n.vn?.Heimwehkrank && r.magiebegabt && jsx(Wl, { t: `Fern der Heimat`, s: `Heimwehkrank: 1 AsP weniger (WdH S. 264)`, children: jsx(SchalterFeld, { checked: heimweh, onChange: setHeimweh, label: `Fern der Heimat` }) }),
            Number(n.verw.behandlung) > 0 && jsx(`div`, { class: `small`, style: `margin-top:8px`, children: `Heilkunde Wunden: +${n.verw.behandlung} LeP bei der nächsten LeP-Regeneration (nicht, solange der Held krank ist).` }),
            !!n.vn?.Sucht &&
              jsx(Wl, {
                t: `Auf Entzug`,
                s: `Sucht: keine Regeneration, dazu Erschöpfung (WdH S. 271)`,
                children: jsx(SchalterFeld, { checked: entzug, onChange: setEntzug, label: `Auf Entzug` }),
              }),
            r.magiebegabt &&
              jsx(Wl, {
                t: `Metallrüstung getragen (über 1 Stunde)`,
                s: `keine AsP – so viele Nächte, wie die BE der Metallteile beträgt (WdZ S. 32)`,
                children: jsx(SchalterFeld, { checked: metall ?? traegtMetall(n), onChange: setMetall, label: `Metallrüstung getragen` }),
              }),
            jsx(`button`, {
              class: `btn block`,
              style: `margin-top:14px`,
              onClick: () =>
                w(() => {
                  let e = Jo(n, {
                    umst: o,
                    stunden: c,
                    krank,
                    ohneBett,
                    entzug,
                    kalt,
                    heimweh,
                    raum,
                    metall: r.magiebegabt && (metall ?? traegtMetall(n)),
                  });
                  (C(e.erg), fc(e.erg, `Regeneration`, e.h));
                  if (auftrag) {
                    partyServer.value?.setzen(auftrag.code, `aktionen/${auftrag.heldId}/${auftrag.id}`, null).catch(() => {});
                    nachtAuftrag.value = null;
                  }
                }),
              children: `Nachtruhe würfeln`,
            }),
          ],
        }),
      i === `pause` &&
        jsx(Fragment, {
          children: [
            jsx(`div`, {
              class: `small muted`,
              style: `margin-top:8px`,
              children: `3W6 AuP, gelungene KO-Probe +6 (mind. 5 Minuten).`,
            }),
            jsx(`button`, {
              class: `btn block`,
              style: `margin-top:14px`,
              onClick: () => {
                let e = Yo(n);
                (C(e.erg), fc(e.erg, `Regeneration`, e.h));
              },
              children: `Verschnaufpause würfeln`,
            }),
          ],
        }),
      i === `rast` &&
        jsx(Fragment, {
          children: [
            jsx(`div`, {
              class: `small muted`,
              style: `margin-top:8px`,
              children: [
                `Erschöpfung `,
                n.erschoepfung,
                ` (KO `,
                r.eig.KO,
                `)`,
                Go(n) < 1 ? ` – Versorgungsmangel bremst den Abbau` : ``,
              ],
            }),
            jsx(`div`, {
              style: `margin-top:8px`,
              children: jsx(G, {
                value: u ? `s` : `r`,
                options: [
                  [`r`, `Rast (2 je Std.)`],
                  [`s`, `Schlaf (4 je Std.)`],
                ],
                onChange: (e) => d(e === `s`),
              }),
            }),
            jsx(Q, {
              l: `Stunden`,
              v: c,
              set: l,
              min: 1,
              max: 24,
            }),
            jsx(`button`, {
              class: `btn block`,
              style: `margin-top:14px`,
              onClick: () => {
                let e = Qo(n, c, u);
                (C(e.erg), fc(e.erg, `Erschöpfung`, e.h));
              },
              children: `Abbauen`,
            }),
          ],
        }),
      i === `kap` &&
        jsx(Fragment, {
          children: [
            jsx(`div`, {
              class: `small muted`,
              style: `margin-top:8px`,
              children: `Mirakelprobe auf die Liturgiekenntnis (4 Stunden); Erfolg = LkP* KaP.`,
            }),
            jsx(`label`, {
              class: `fl`,
              children: `Abstand zur letzten Regeneration`,
            }),
            jsx(`div`, {
              class: `chips`,
              children: Xo.map(([e, t]) =>
                jsx(
                  `button`,
                  {
                    class: `chip` + (f === t ? ` on` : ``),
                    onClick: () => p(t),
                    children: [e, ` (+`, t, `)`],
                  },
                  e,
                ),
              ),
            }),
            jsx(Q, {
              l: `Weitere Modifikatoren (Ort, Zeit, Seelenlage)`,
              v: m,
              set: h,
            }),
            jsx(`button`, {
              class: `btn block`,
              style: `margin-top:14px`,
              onClick: () =>
                w(() => {
                  let e = Zo(n, f, m);
                  (C(e.erg), fc(e.erg, `Regeneration`, e.h));
                }),
              children: `Mirakelprobe würfeln`,
            }),
          ],
        }),
      i === `wunde` &&
        jsx(Fragment, {
          children: [
            jsx(`div`, {
              class: `small muted`,
              style: `margin-top:8px`,
              children: `Tägliche KO-Probe, höchstens eine Wunde pro Tag; ab 7 TaP* Heilkunde Wunden heilt sie sofort.`,
            }),
            T.length === 0
              ? jsx(`div`, {
                  class: `hinweis`,
                  children: `Keine Wunden vorhanden.`,
                })
              : jsx(Fragment, {
                  children: [
                    jsx(Q, {
                      l: `TaP* Heilkunde Wunden (0 = unbehandelt)`,
                      v: g,
                      set: _,
                      min: 0,
                    }),
                    jsx(`label`, {
                      class: `fl`,
                      children: `Welche Wunde heilt?`,
                    }),
                    jsx(`div`, {
                      class: `chips`,
                      children: T.map(([e, t]) =>
                        jsx(
                          `button`,
                          {
                            class: `chip` + (v === e ? ` on` : ``),
                            onClick: () => y(e),
                            children: [ZONEN[e], ` (`, t, `)`],
                          },
                          e,
                        ),
                      ),
                    }),
                    jsx(`button`, {
                      class: `btn block`,
                      style: `margin-top:14px`,
                      disabled: v === null || !!S,
                      onClick: () =>
                        w(() => {
                          let e = $o(n, r, g);
                          (C(e),
                            (letzterWurf.value = e),
                            heldAendern(
                              (t) => {
                                e.ok &&
                                  v !== null &&
                                  (t.wunden[v] = Math.max(0, t.wunden[v] - 1));
                              },
                              {
                                art: `Heilung`,
                                text: `${e.text}${e.ok && v !== null ? ` (${ZONEN[v]})` : ``}`,
                              },
                            ));
                        }),
                      children: `Heilen`,
                    }),
                  ],
                }),
          ],
        }),
      i === `leben` &&
        jsx(Fragment, {
          children: [
            jsx(Q, {
              l: `LeP des Patienten (0 oder negativ)`,
              v: b,
              set: x,
              max: 0,
            }),
            jsx(`div`, {
              class: `hinweis`,
              children: es(n, b),
            }),
          ],
        }),
      ee &&
        jsx(`div`, {
          class: `hinweis`,
          children: ee,
        }),
      S &&
        jsx(WurfErgebnis, {
          e: S,
        }),
      jsx(`div`, {
        class: `row`,
        style: `margin-top:14px`,
        children: [
          // 1.64: „Alles auffüllen“ nicht für Spieler in einer Party – das entscheidet der Meister
          !spielerGebunden(n) &&
          jsx(`button`, {
            class: `btn ton grow`,
            onClick: () => {
              (heldAendern(
                (e) => {
                  ((e.energie = {
                    lep: null,
                    aup: null,
                    asp: null,
                    kap: null,
                  }),
                    (e.wunden = [0, 0, 0, 0, 0, 0, 0, 0]));
                },
                {
                  art: `Tracker`,
                  text: `Alles aufgefüllt, Wunden entfernt`,
                },
              ),
                C({
                  titel: `Alles auffüllen`,
                  ok: !0,
                  text: `LeP, AuP, AsP und KaP auf Maximum, Wunden entfernt.`,
                  wuerfel: [],
                  schritte: [],
                }));
            },
            children: `Alles auffüllen`,
          }),
          jsx(`button`, {
            class: `btn ton grow`,
            onClick: sheetSchliessen,
            children: `Fertig`,
          }),
        ],
      }),
    ],
  });
}

function yc({ titel: e, info: t, children: n }) {
  let [r, i] = useState(!1);
  return jsx(`div`, {
    class: `card`,
    children: [
      jsx(`button`, {
        class: `klapp`,
        onClick: () => i(!r),
        children: [
          jsx(`h2`, {
            style: `margin:0`,
            children: e,
          }),
          jsx(`span`, {
            class: `grow small muted`,
            style: `text-align:right`,
            children: t,
          }),
          jsx(`span`, {
            class: `pf` + (r ? ` auf` : ``),
            children: Icon.pfeil,
          }),
        ],
      }),
      r &&
        jsx(`div`, {
          style: `margin-top:10px`,
          children: n,
        }),
    ],
  });
}

function bc({ zeige: e }) {
  let t = aktHeld.value,
    n = heldWerte.value,
    r = t.verw.vers,
    i = t.verw.reise,
    [a, o] = useState(``),
    s = Object.entries(r.verl).filter(([, e]) => (e ?? 0) > 0);
  return jsx(yc, {
    titel: `Versorgung & Reisetag`,
    info: `Wasser ${r.wasser}, Nahrung ${r.nahrung}`,
    children: [
      jsx(dc, {
        l: `Wasser heute`,
        v: r.wasser,
        opts: Vn,
        set: (e) =>
          heldAendern((t) => {
            t.verw.vers.wasser = e;
          }),
      }),
      jsx(dc, {
        l: `Nahrung heute`,
        v: r.nahrung,
        opts: Hn,
        set: (e) =>
          heldAendern((t) => {
            t.verw.vers.nahrung = e;
          }),
      }),
      jsx(`div`, {
        class: `small muted`,
        style: `margin-top:6px`,
        children: [
          `Tage mit zu wenig Nahrung `,
          r.tageKnapp,
          ` (halbe Rationen `,
          r.tageHalb,
          `, ohne `,
          r.tageOhne,
          `) · Tage mit Wassermangel `,
          r.tageWasser,
        ],
      }),
      jsx(`div`, {
        class: `small muted`,
        children: [
          `Regeneration: `,
          Wo(t) <= -99
            ? `fällt aus`
            : Wo(t)
              ? `${mitVorzeichen(Wo(t))} Punkte`
              : `normal`,
          ` · Erschöpfungsabbau: `,
          Go(t) === 0
            ? `fällt aus`
            : Go(t) < 1
              ? `dauert doppelt so lange`
              : `normal`,
        ],
      }),
      s.length > 0 &&
        jsx(`div`, {
          class: `small`,
          style: `margin-top:6px`,
          children: [
            `Verluste durch Mangel: `,
            s.map(([e, t]) => `${e} −${t}`).join(`, `),
          ],
        }),
      jsx(`h2`, {
        class: `sec`,
        style: `margin-left:0`,
        children: `Reisetag (WdS S. 139)`,
      }),
      jsx(Q, {
        l: `Marschstunden`,
        v: i.std,
        set: (e) =>
          heldAendern((t) => {
            t.verw.reise.std = e;
          }),
        min: 0,
        max: 24,
      }),
      jsx(dc, {
        l: `Tempo`,
        v: i.tempo,
        opts: Un,
        set: (e) =>
          heldAendern((t) => {
            t.verw.reise.tempo = e;
          }),
      }),
      jsx(dc, {
        l: `Wetter`,
        v: i.wetter,
        opts: Wn,
        set: (e) =>
          heldAendern((t) => {
            t.verw.reise.wetter = e;
          }),
      }),
      jsx(`div`, {
        class: `small muted`,
        style: `margin-top:6px`,
        children: [
          `Erschöpfung durch den Tag: +`,
          ts(t),
          ` · jetzt `,
          t.erschoepfung,
          ` / KO `,
          n.eig.KO,
        ],
      }),
      a &&
        jsx(`div`, {
          class: `hinweis`,
          children: a,
        }),
      jsx(`div`, {
        class: `aktionen`,
        style: `margin-top:12px`,
        children: [
          jsx(`button`, {
            class: `btn kachel`,
            onClick: () => {
              let r = ts(t);
              r <= 0
                ? o(`Bitte Marschstunden eintragen.`)
                : (o(``),
                  heldAendern(
                    (e) => {
                      e.erschoepfung += r;
                    },
                    {
                      art: `Reise`,
                      text: `Reisetag: Erschöpfung +${r} (jetzt ${t.erschoepfung + r})`,
                    },
                  ),
                  e({
                    titel: `Reisetag`,
                    ok: !0,
                    text: `Reisetag: ${i.std} Stunden, ${i.tempo}, ${i.wetter} – Erschöpfung +${r} (jetzt ${t.erschoepfung + r}, KO ${n.eig.KO})`,
                    wuerfel: [],
                    schritte: [],
                  }));
            },
            children: kachel(`sonne`, `Reisetag buchen`),
          }),
          jsx(`button`, {
            class: `btn ton kachel`,
            onClick: () => {
              let n = rs(t);
              (e(n.erg), fc(n.erg, `Zustände`, n.h));
            },
            children: kachel(`🌙`, `Tag beenden`),
          }),
          jsx(`button`, {
            class: `btn ton kachel`,
            onClick: () => {
              try {
                let n = is(t);
                (o(``), e(n.erg), fc(n.erg, `Zustände`, n.h));
              } catch (e) {
                o(e.message);
              }
            },
            children: kachel(`bett`, `Ruhetag`),
          }),
        ],
      }),
      jsx(`div`, {
        class: `small muted`,
        style: `margin-top:8px`,
        children: `„Tag beenden“ bucht Mangelfolgen als temporäre Modifikatoren und zählt Krankheiten, Gifte und Tränke einen Tag herunter. „Ruhetag“ baut je Eigenschaft 2 Punkte Mangelverlust ab.`,
      }),
    ],
  });
}

function xc() {
  let e = aktHeld.value,
    t = e.verw.strecke,
    n = ls(e),
    r = (e) => (t) =>
      heldAendern((n) => {
        n.verw.strecke[e] = t;
      });
  return jsx(yc, {
    titel: `Tagesstrecke`,
    info: `${n.meilen} Meilen`,
    children: [
      jsx(dc, {
        l: `Fortbewegung`,
        v: t.basis,
        opts: as.map((e) => e[0]),
        set: r(`basis`),
      }),
      jsx(dc, {
        l: `Gelände / Weg`,
        v: t.gel,
        opts: os.map((e) => e[0]),
        set: r(`gel`),
      }),
      jsx(dc, {
        l: `Wetter`,
        v: t.wet,
        opts: ss.map((e) => e[0]),
        set: r(`wet`),
      }),
      jsx(dc, {
        l: `Boden`,
        v: t.bod,
        opts: cs.map((e) => e[0]),
        set: r(`bod`),
      }),
      jsx(`table`, {
        class: `werte`,
        style: `margin-top:10px`,
        children: jsx(`tbody`, {
          children: [
            jsx(`tr`, {
              children: [
                jsx(`td`, {
                  children: [
                    `Grundleistung (Meilen/Tag)`,
                    n.fuehren ? ` – Reittiere müssen geführt werden` : ``,
                  ],
                }),
                jsx(`td`, {
                  class: `n`,
                  children: n.grund,
                }),
              ],
            }),
            jsx(`tr`, {
              children: [
                jsx(`td`, {
                  children: `Gesamt-Modifikator`,
                }),
                jsx(`td`, {
                  class: `n`,
                  children: String(n.mod).replace(`.`, `,`),
                }),
              ],
            }),
            jsx(`tr`, {
              children: [
                jsx(`td`, {
                  children: `Tagesstrecke`,
                }),
                jsx(`td`, {
                  class: `n`,
                  children: [n.meilen, ` Meilen`],
                }),
              ],
            }),
          ],
        }),
      }),
    ],
  });
}

function Sc({ zeige: e }) {
  let t = aktHeld.value,
    n = t.verw.wetter,
    [r, i] = useState(``),
    a = (n) => {
      let r = hs(t, n);
      (e(r.erg),
        fc(r.erg, `Wetter`, r.h),
        i(r.tsVorschlag === t.verw.strecke.wet ? `` : r.tsVorschlag));
    };
  return jsx(yc, {
    titel: `Wetter`,
    info: n.wolken === `–` ? `noch nicht gewürfelt` : `${n.temp}, ${n.nieder}`,
    children: [
      jsx(dc, {
        l: `Region`,
        v: n.region,
        opts: us.map((e) => e[0]),
        set: (e) =>
          heldAendern((t) => {
            t.verw.wetter.region = e;
          }),
      }),
      jsx(`label`, {
        class: `fl`,
        children: `Jahreszeit`,
      }),
      jsx(G, {
        value: n.zeit,
        options: ds.map((e) => [e, e]),
        onChange: (e) =>
          heldAendern((t) => {
            t.verw.wetter.zeit = e;
          }),
      }),
      jsx(lc, {
        t: `Wüste`,
        children: jsx(SchalterFeld, {
          checked: n.wueste,
          onChange: (e) =>
            heldAendern((t) => {
              t.verw.wetter.wueste = e;
            }),
        }),
      }),
      jsx(Q, {
        l: `Wind-Zuschlag (Küste, Gipfel: 1 oder 2)`,
        v: n.windPlus,
        set: (e) =>
          heldAendern((t) => {
            t.verw.wetter.windPlus = e;
          }),
        min: 0,
        max: 2,
      }),
      jsx(`table`, {
        class: `werte`,
        style: `margin-top:10px`,
        children: jsx(`tbody`, {
          children: [
            jsx(`tr`, {
              children: [
                jsx(`td`, {
                  children: `Bewölkung`,
                }),
                jsx(`td`, {
                  class: `n`,
                  children: n.wolken,
                }),
              ],
            }),
            jsx(`tr`, {
              children: [
                jsx(`td`, {
                  children: `Wind`,
                }),
                jsx(`td`, {
                  class: `n`,
                  children: n.wind,
                }),
              ],
            }),
            jsx(`tr`, {
              children: [
                jsx(`td`, {
                  children: `Temperatur Tag / Nacht`,
                }),
                jsx(`td`, {
                  class: `n`,
                  children: n.temp,
                }),
              ],
            }),
            jsx(`tr`, {
              children: [
                jsx(`td`, {
                  children: `Niederschlag`,
                }),
                jsx(`td`, {
                  class: `n`,
                  children: n.nieder,
                }),
              ],
            }),
          ],
        }),
      }),
      jsx(`div`, {
        class: `aktionen`,
        style: `margin-top:12px`,
        children: [
          jsx(`button`, {
            class: `btn kachel`,
            onClick: () => a(!1),
            children: kachel(`🎲`, `Neuen Tag würfeln`),
          }),
          jsx(`button`, {
            class: `btn ton kachel`,
            disabled: n.wolken === `–`,
            onClick: () => a(!0),
            children: kachel(`📅`, `Folgetag`),
          }),
        ],
      }),
      r &&
        jsx(`div`, {
          class: `hinweis`,
          children: [
            `Wetter für die Tagesstrecke auf „`,
            r,
            `“ setzen? `,
            jsx(`button`, {
              class: `btn txt`,
              onClick: () => {
                (heldAendern((e) => {
                  e.verw.strecke.wet = r;
                }),
                  i(``));
              },
              children: `Übernehmen`,
            }),
          ],
        }),
    ],
  });
}

function Cc({ zeige: e }) {
  let t = aktHeld.value,
    n = t.verw.lager,
    [r, i] = useState({
      frueh: !1,
      gelaende: !1,
      helferGK: 0,
      helfer: 0,
      verfolgt: !1,
      dunkel: !1,
      region: 0,
    }),
    [a, o] = useState(``),
    s = Object.values(n.vorteile).filter(Boolean).length;
  return jsx(yc, {
    titel: `Lagerplatz`,
    info: n.aktiv
      ? `Qualität ${n.qual} · Regeneration ${mitVorzeichen(Ko(t))}`
      : `nicht in Gebrauch`,
    children: [
      jsx(lc, {
        t: `Frühe Suche (−3)`,
        children: jsx(SchalterFeld, {
          checked: r.frueh,
          onChange: (e) =>
            i({
              ...r,
              frueh: e,
            }),
        }),
      }),
      jsx(lc, {
        t: `Passende Geländekunde (−3)`,
        children: jsx(SchalterFeld, {
          checked: r.gelaende,
          onChange: (e) =>
            i({
              ...r,
              gelaende: e,
            }),
        }),
      }),
      jsx(Q, {
        l: `Helfer mit Geländekunde (je −2)`,
        v: r.helferGK,
        set: (e) =>
          i({
            ...r,
            helferGK: e,
          }),
        min: 0,
      }),
      jsx(Q, {
        l: `Helfer ohne Geländekunde (je −1)`,
        v: r.helfer,
        set: (e) =>
          i({
            ...r,
            helfer: e,
          }),
        min: 0,
      }),
      jsx(lc, {
        t: `Verfolgt / verbergen (+5)`,
        children: jsx(SchalterFeld, {
          checked: r.verfolgt,
          onChange: (e) =>
            i({
              ...r,
              verfolgt: e,
            }),
        }),
      }),
      jsx(lc, {
        t: `Bereits dunkel (+5)`,
        children: jsx(SchalterFeld, {
          checked: r.dunkel,
          onChange: (e) =>
            i({
              ...r,
              dunkel: e,
            }),
        }),
      }),
      jsx(`label`, {
        class: `fl`,
        children: `Region`,
      }),
      jsx(`select`, {
        class: `f`,
        value: r.region,
        onChange: (e) =>
          i({
            ...r,
            region: Number(e.target.value),
          }),
        children: gs.map(([e, t]) =>
          jsx(
            `option`,
            {
              value: e,
              children: [t, ` (+`, e, `)`],
            },
            e,
          ),
        ),
      }),
      a &&
        jsx(`div`, {
          class: `hinweis`,
          children: a,
        }),
      jsx(`button`, {
        class: `btn block`,
        style: `margin-top:12px`,
        onClick: () => {
          try {
            let n = _s(t, r);
            (o(``), e(n.erg), fc(n.erg, `Reise`, n.h));
          } catch (e) {
            o(e.message);
          }
        },
        children: `Lagerplatz suchen (Wildnisleben)`,
      }),
      n.aktiv &&
        jsx(Fragment, {
          children: [
            jsx(`div`, {
              class: `small`,
              style: `margin-top:12px`,
              children: [
                `Qualität `,
                n.qual,
                `: `,
                n.qual > 0
                  ? `${anz(n.qual, `Vorteil`, `Vorteile`)} ankreuzen (${s} gewählt)`
                  : n.qual < 0
                    ? `Patzer – keine Regeneration`
                    : `Notschlafplatz`,
              ],
            }),
            Gn.map((e) =>
              jsx(
                lc,
                {
                  t: e,
                  children: jsx(SchalterFeld, {
                    disabled: !n.vorteile[e] && s >= Math.max(0, n.qual),
                    checked: !!n.vorteile[e],
                    onChange: (t) =>
                      heldAendern((n) => {
                        n.verw.lager.vorteile[e] = t;
                      }),
                  }),
                },
                e,
              ),
            ),
            jsx(`div`, {
              class: `small muted`,
              style: `margin-top:8px`,
              children: `Fehlt ebener/trockener Boden oder Windschutz oder sind Krabbeltiere da: Regeneration je −1; Regen ohne Schutz −1/−2.`,
            }),
            jsx(`button`, {
              class: `btn txt`,
              style: `padding-left:0`,
              onClick: () =>
                heldAendern((e) => {
                  e.verw.lager.aktiv = !1;
                }),
              children: `Lager abbrechen`,
            }),
          ],
        }),
    ],
  });
}

function wc() {
  let e = aktHeld.value,
    [t, n] = useState(null),
    r = e.verw.zustaende.find((e) => e.id === t),
    kalt = e.kampf.effekte?.find((x) => x.name === `Kältestarre`),
    i = (e) => heldAendern((n) => e(n.verw.zustaende.find((e) => e.id === t)));
  return jsx(Fragment, {
    children: [
      jsx(`h2`, {
        class: `sec`,
        children: `Krankheiten, Gifte, Tränke`,
      }),
      jsx(`div`, {
        class: `list`,
        children: [
          e.verw.zustaende.map((e) =>
            jsx(
              `div`,
              {
                class: `item` + (e.aktiv ? effektRahmen(e) : ` off`),
                children: [
                  jsx(`button`, {
                    class: `grow`,
                    style: `background:none;border:0;text-align:left;padding:0`,
                    onClick: () => n(e.id),
                    children: [
                      jsx(`div`, {
                        class: `t`,
                        children: e.name || `Unbenannt`,
                      }),
                      jsx(`div`, {
                        class: `s`,
                        children: [
                          e.art,
                          e.stufe && `Stufe ${e.stufe}`,
                          e.rest !== null && `noch ${e.rest === 1 ? `1 Tag` : `${e.rest} Tage`}`,
                          e.wirkung,
                        ]
                          .filter(Boolean)
                          .join(` · `),
                      }),
                    ],
                  }),
                  jsx(SchalterFeld, {
                    checked: e.aktiv,
                    onChange: (t) =>
                      heldAendern((n) => {
                        n.verw.zustaende.find((t) => t.id === e.id).aktiv = t;
                      }),
                  }),
                ],
              },
              e.id,
            ),
          ),
          // 1.156: Kältestarre rechnet mit (WdH S. 265)
          e.vn?.Kältestarre && jsx(`div`, { class: `item`, children: [
            jsx(`div`, { class: `grow`, children: [jsx(`div`, { class: `t`, children: `Kältestarre` }), jsx(`div`, { class: `small muted`, children: `Unter 10 °C: KK, FF und GE −2 bis −5` })] }),
            jsx(G, { value: String(kalt?.mods.KK ?? 0), options: [[`0`, `warm`], [`-2`, `−2`], [`-3`, `−3`], [`-4`, `−4`], [`-5`, `−5`]], onChange: (v) => heldAendern((h) => {
              h.kampf.effekte = (h.kampf.effekte ?? []).filter((x) => x.name !== `Kältestarre`);
              Number(v) && h.kampf.effekte.push({ id: Kn(), name: `Kältestarre`, rest: 999, einheit: `Tage`, mods: { KK: Number(v), FF: Number(v), GE: Number(v) } });
            }, { art: `Zustand`, text: Number(v) ? `Kältestarre: KK, FF, GE ${mitVorzeichen(Number(v))}` : `Kältestarre vorbei` }) }),
          ] }),
          jsx(`button`, {
            class: `item`,
            onClick: () => {
              let e = Kn();
              (heldAendern((t) => {
                t.verw.zustaende.push({
                  id: e,
                  name: ``,
                  art: `Krankheit`,
                  wirkung: ``,
                  stufe: ``,
                  beginn: ``,
                  dauer: null,
                  rest: null,
                  aktiv: !0,
                  notiz: ``,
                });
              }),
                n(e));
            },
            children: jsx(`span`, {
              class: `grow t`,
              style: `color:var(--text);font-weight:600`,
              children: `+ Eintrag`,
            }),
          }),
        ],
      }),
      jsx(Sheet, {
        open: !!r,
        onClose: () => {
          let z = aktHeld.value.verw.zustaende.find((x) => x.id === t);
          z && !z.name?.trim() && heldAendern((h) => (h.verw.zustaende = h.verw.zustaende.filter((x) => x.id !== t)));
          n(null);
        },
        children:
          r &&
          jsx(Fragment, {
            children: [
              jsx(`h3`, {
                children: r.name || `Neuer Eintrag`,
              }),
              jsx(uc, {
                l: `Krankheit / Gift / Trank / Zustand`,
                v: r.name,
                set: (e) =>
                  i((t) => {
                    t.name = e;
                  }),
              }),
              jsx(`div`, {
                class: `chips`,
                style: `margin-top:6px`,
                children: [...ks.map((e) => e.name), ...As.map((e) => e.name)]
                  .filter(
                    (e) =>
                      !r.name || e.toLowerCase().includes(r.name.toLowerCase()),
                  )
                  .slice(0, 8)
                  .map((e) =>
                    jsx(
                      `button`,
                      {
                        class: `chip`,
                        onClick: () =>
                          i((t) => {
                            let n = ks.find((t) => t.name === e),
                              r = As.find((t) => t.name === e);
                            ((t.name = e),
                              n &&
                                ((t.art = `Krankheit`),
                                (t.stufe = n.stufeTxt),
                                (t.wirkung = n.wirkung),
                                (t.beginn = n.beginn),
                                (t.notiz = `Gegenmittel: ${n.gegenmittel}`)),
                              r &&
                                ((t.art = `Gift`),
                                (t.stufe = String(r.stufe)),
                                (t.wirkung = r.wirkung),
                                (t.beginn = r.beginn),
                                (t.notiz = `Typ ${r.typ}`)));
                          }),
                        children: e,
                      },
                      e,
                    ),
                  ),
              }),
              jsx(`label`, {
                class: `fl`,
                children: `Art`,
              }),
              jsx(`div`, {
                class: `chips`,
                children: Bn.map((e) =>
                  jsx(
                    `button`,
                    {
                      class: `chip` + (r.art === e ? ` on` : ``),
                      onClick: () =>
                        i((t) => {
                          t.art = e;
                        }),
                      children: e,
                    },
                    e,
                  ),
                ),
              }),
              jsx(uc, {
                l: `Wirkung`,
                v: r.wirkung,
                set: (e) =>
                  i((t) => {
                    t.wirkung = e;
                  }),
              }),
              jsx(EffektWerte, { mods: r.mods ?? {}, onChange: (m) => i((t) => { t.mods = m; }) }),
              jsx(`div`, {
                class: `row`,
                children: [
                  jsx(`div`, {
                    class: `grow`,
                    children: jsx(uc, {
                      l: `Stufe`,
                      v: r.stufe,
                      set: (e) =>
                        i((t) => {
                          t.stufe = e;
                        }),
                    }),
                  }),
                  jsx(`div`, {
                    class: `grow`,
                    children: jsx(uc, {
                      l: `Beginn`,
                      v: r.beginn,
                      set: (e) =>
                        i((t) => {
                          t.beginn = e;
                        }),
                    }),
                  }),
                ],
              }),
              jsx(Q, {
                l: `Dauer (Tage)`,
                v: r.dauer ?? 0,
                set: (e) =>
                  i((t) => {
                    ((t.dauer = e || null),
                      (t.rest === null || t.rest > (e || 0)) &&
                        (t.rest = e || null));
                  }),
                min: 0,
              }),
              jsx(Q, {
                l: `verbleibend (Tage)`,
                v: r.rest ?? 0,
                set: (e) =>
                  i((t) => {
                    t.rest = e || null;
                  }),
                min: 0,
              }),
              jsx(lc, {
                t: `Aktiv`,
                children: jsx(SchalterFeld, {
                  checked: r.aktiv,
                  onChange: (e) =>
                    i((t) => {
                      t.aktiv = e;
                    }),
                }),
              }),
              jsx(uc, {
                l: `Notiz`,
                v: r.notiz,
                set: (e) =>
                  i((t) => {
                    t.notiz = e;
                  }),
              }),
              jsx(`div`, {
                class: `small muted`,
                style: `margin-top:8px`,
                children: `Wirkungen auf Eigenschaften bitte als temporären Modifikator auf der Seite „Held“ eintragen.`,
              }),
              jsx(`div`, {
                class: `row`,
                style: `margin-top:16px`,
                children: [
                  jsx(`button`, {
                    class: `btn ton grow gefahr`,
                    onClick: () => {
                      (heldAendern((e) => {
                        e.verw.zustaende = e.verw.zustaende.filter(
                          (e) => e.id !== r.id,
                        );
                      }),
                        sheetSchliessen());
                    },
                    children: `Löschen`,
                  }),
                  jsx(`button`, {
                    class: `btn grow`,
                    onClick: sheetSchliessen,
                    children: `Fertig`,
                  }),
                ],
              }),
            ],
          }),
      }),
    ],
  });
}

function Tc({ open: e, onClose: t }) {
  let n = aktHeld.value,
    r = heldWerte.value,
    [i, a] = useState(`sturz`),
    [o, s] = useState(3),
    [c, l] = useState(`1`),
    [u, d] = useState(1),
    [f, p] = useState(0),
    [m, h] = useState(!1),
    [g, _] = useState(!1),
    [v, y] = useState(!1),
    [b, x] = useState(0),
    [S, C] = useState(`1`),
    [ee, te] = useState(``),
    [w, T] = useState(3),
    [ne, re] = useState(null),
    [D, ie] = useState(`1W6`),
    [ae, oe] = useState(!1),
    [se, ce] = useState(!1),
    [le, ue] = useState(null),
    [O, de] = useState([]);
  if (!e) return null;
  let fe = (e, t) => {
      (ue(e.erg), fc(e.erg, `Gefahr`, e.h));
    },
    pe =
      S === `1`
        ? As.map((e) => ({
            name: e.name,
            stufe: e.stufe,
            info: `${e.typ}; ${e.wirkung}; Beginn ${e.beginn}`,
            wurf: js(e.wirkung),
          }))
        : ks.map((e) => ({
            name: e.name,
            stufe: e.stufe,
            info: `Stufe ${e.stufeTxt}; Beginn ${e.beginn}; ${e.wirkung}; Gegenmittel: ${e.gegenmittel}`,
            wurf: js(e.wirkung),
          })),
    me = pe.find((e) => e.name === ee),
    he = ne ?? Ms(n, S === `1`);
  return jsx(Sheet, {
    open: !0,
    onClose: () => {
      (ue(null), de([]), t());
    },
    children: [
      jsx(`h3`, {
        children: `Gefahren`,
      }),
      jsx(`div`, {
        class: `small muted`,
        children: `WdS S. 145–158`,
      }),
      jsx(`div`, {
        class: `chips`,
        style: `margin-top:8px`,
        children: [
          [`sturz`, `Sturz`],
          [`kaelte`, `Kälte`],
          [`hitze`, `Hitze`],
          [`feuer`, `Feuer`],
          [`luft`, `Ersticken`],
          [`gift`, `Gift / Krankheit`],
        ].map(([e, t]) =>
          jsx(
            `button`,
            {
              class: `chip` + (i === e ? ` on` : ``),
              onClick: () => {
                (a(e), ue(null), d(1));
              },
              children: t,
            },
            e,
          ),
        ),
      }),
      i === `sturz` &&
        jsx(Fragment, {
          children: [
            jsx(Q, {
              l: `Fallhöhe (Schritt)`,
              v: o,
              set: s,
              min: 1,
              max: 100,
            }),
            jsx(`div`, {
              style: `margin-top:8px`,
              children: jsx(G, {
                value: c,
                options: [
                  [`1`, `Sturz (KB streicht Würfel)`],
                  [`2`, `Gezielter Sprung`],
                  [`3`, `ohne Probe`],
                ],
                onChange: l,
              }),
            }),
            jsx(`button`, {
              class: `btn block`,
              style: `margin-top:12px`,
              onClick: () => fe(xs(n, o, Number(c)), `Sturz`),
              children: `Sturz würfeln`,
            }),
          ],
        }),
      i === `kaelte` &&
        jsx(Fragment, {
          children: [
            jsx(`label`, {
              class: `fl`,
              children: `Gefühlte Temperatur (Wind −1 Stufe, Sturm −2, nasse Kleidung −1)`,
            }),
            jsx(`select`, {
              class: `f`,
              value: u,
              onChange: (e) => d(Number(e.target.value)),
              children: Ss.map((e, t) =>
                jsx(
                  `option`,
                  {
                    value: t + 1,
                    children: e,
                  },
                  t,
                ),
              ),
            }),
            jsx(Q, {
              l: `Kälteschutz der Kleidung`,
              v: f,
              set: p,
              min: 0,
            }),
            jsx(lc, {
              t: `Akklimatisierung (Kälte) / Kälteresistenz`,
              children: jsx(SchalterFeld, {
                checked: m,
                onChange: h,
              }),
            }),
            jsx(`button`, {
              class: `btn block`,
              style: `margin-top:12px`,
              onClick: () => fe(Cs(n, u, f, m), `Kälte`),
              children: `Kälteschaden würfeln`,
            }),
          ],
        }),
      i === `hitze` &&
        jsx(Fragment, {
          children: [
            jsx(`label`, {
              class: `fl`,
              children: `Gefühlte Temperatur`,
            }),
            jsx(`select`, {
              class: `f`,
              value: u,
              onChange: (e) => d(Number(e.target.value)),
              children: ws.map((e, t) =>
                jsx(
                  `option`,
                  {
                    value: t + 1,
                    children: e,
                  },
                  t,
                ),
              ),
            }),
            jsx(lc, {
              t: `Akklimatisierung (Hitze) / Hitzeresistenz`,
              s: `nur bei Khömglut`,
              children: jsx(SchalterFeld, {
                checked: m,
                onChange: h,
              }),
            }),
            jsx(`button`, {
              class: `btn block`,
              style: `margin-top:12px`,
              onClick: () => fe(Ts(n, u, m), `Hitze`),
              children: `Hitzeschaden würfeln`,
            }),
          ],
        }),
      i === `feuer` &&
        jsx(Fragment, {
          children: [
            jsx(`div`, {
              style: `margin-top:8px`,
              children: jsx(G, {
                value: g ? `s` : `l`,
                options: [
                  [`l`, `Kleidung/Gras (1W3)`],
                  [`s`, `Labor/Scheiterhaufen (2W6)`],
                ],
                onChange: (e) => _(e === `s`),
              }),
            }),
            jsx(Q, {
              l: `Abzug durch nasse Kleidung/Decke (0–2)`,
              v: f,
              set: p,
              min: 0,
              max: 2,
            }),
            jsx(`button`, {
              class: `btn block`,
              style: `margin-top:12px`,
              onClick: () => fe(Es(n, g, f), `Feuer`),
              children: `Feuerschaden würfeln (je KR)`,
            }),
          ],
        }),
      i === `luft` &&
        jsx(Fragment, {
          children: [
            jsx(lc, {
              t: `Überrascht oder körperlich aktiv`,
              s: `dann AU/2 Kampfrunden (${Math.floor(r.aupMax / 2)}), sonst AU (${r.aupMax})`,
              children: jsx(SchalterFeld, {
                checked: v,
                onChange: y,
              }),
            }),
            jsx(`button`, {
              class: `btn block`,
              style: `margin-top:12px`,
              onClick: () => {
                let e = Ds(n, r, v);
                (ue(e), x(0), de([]), fc(e, `Gefahr`));
              },
              children: `Luft anhalten`,
            }),
            le &&
              jsx(`button`, {
                class: `btn block ton`,
                style: `margin-top:8px`,
                onClick: () => {
                  let e = Os(n, b);
                  (x(b + 1),
                    de([...O, e.text]),
                    heldAendern(
                      (t) => {
                        Object.assign(t, structuredClone(e.h));
                      },
                      {
                        art: `Gefahr`,
                        text: e.text,
                      },
                    ));
                },
                children: `Weitere Kampfrunde ohne Luft`,
              }),
            O.map((e, t) =>
              jsx(
                `div`,
                {
                  class: `small`,
                  style: `margin-top:4px`,
                  children: e,
                },
                t,
              ),
            ),
          ],
        }),
      i === `gift` &&
        jsx(Fragment, {
          children: [
            jsx(`div`, {
              style: `margin-top:8px`,
              children: jsx(G, {
                value: S,
                options: [
                  [`1`, `Gift`],
                  [`2`, `Ansteckung`],
                  [`3`, `Krankheit`],
                  [`4`, `Wundfieber`],
                ],
                onChange: (e) => {
                  (C(e), te(``), re(null));
                },
              }),
            }),
            S !== `4` &&
              jsx(Fragment, {
                children: [
                  jsx(`label`, {
                    class: `fl`,
                    children: [
                      S === `1` ? `Gift` : `Krankheit`,
                      ` (Meistertabellen S. 43)`,
                    ],
                  }),
                  jsx(`select`, {
                    class: `f`,
                    value: ee,
                    onChange: (e) => {
                      let t = e.target.value;
                      te(t);
                      let n = pe.find((e) => e.name === t);
                      n && (T(n.stufe), ie(n.wurf || `1W6`));
                    },
                    children: [
                      jsx(`option`, {
                        value: ``,
                        children: `eigene Angabe`,
                      }),
                      pe.map((e) =>
                        jsx(
                          `option`,
                          {
                            value: e.name,
                            children: [e.name, ` (Stufe `, e.stufe, `)`],
                          },
                          e.name,
                        ),
                      ),
                    ],
                  }),
                  me &&
                    jsx(`div`, {
                      class: `small muted`,
                      style: `margin-top:6px`,
                      children: me.info,
                    }),
                  jsx(Q, {
                    l: `Stufe`,
                    v: w,
                    set: T,
                    min: 0,
                    max: 30,
                  }),
                ],
              }),
            S === `4` &&
              jsx(Fragment, {
                children: [
                  jsx(`div`, {
                    class: `small muted`,
                    style: `margin-top:6px`,
                    children: `Abends nach 5 oder mehr SP durch offene Verletzungen an einem Tag (WdS S. 157).`,
                  }),
                  jsx(lc, {
                    t: `Krallen, Zähne oder verschmutzte Waffen (+3)`,
                    children: jsx(SchalterFeld, {
                      checked: ae,
                      onChange: oe,
                    }),
                  }),
                  jsx(lc, {
                    t: `Wunden von Untoten (+4)`,
                    children: jsx(SchalterFeld, {
                      checked: se,
                      onChange: ce,
                    }),
                  }),
                ],
              }),
            jsx(`label`, {
              class: `fl`,
              children: `Widerstand`,
            }),
            jsx(`div`, {
              class: `chips`,
              children: [
                [0, `normal`],
                [1, `Resistenz (+7)`],
                [2, `Immunität (+15)`],
                ...(S === `1` ? [] : [[3, `Krankheitsanfällig (−7)`]]),
              ].map(([e, t]) =>
                jsx(
                  `button`,
                  {
                    class: `chip` + (he === e ? ` on` : ``),
                    onClick: () => re(e),
                    children: t,
                  },
                  e,
                ),
              ),
            }),
            (S === `1` || S === `3`) &&
              jsx(uc, {
                l: `Schaden dieses Wurfs (z. B. 2W6, 1W6+2 oder Zahl)`,
                v: D,
                set: ie,
              }),
            jsx(`button`, {
              class: `btn block`,
              style: `margin-top:12px`,
              onClick: () =>
                fe(
                  Ns(n, {
                    art: Number(S),
                    name: ee || (S === `1` ? `Gift` : `Krankheit`),
                    stufe: w,
                    widerstand: he,
                    schaden: D,
                    wfKrallen: ae,
                    wfUntot: se,
                  }),
                  `Gift`,
                ),
              children: `KO-Probe würfeln`,
            }),
          ],
        }),
      le &&
        i !== `luft` &&
        jsx(WurfErgebnis, {
          e: le,
        }),
      le &&
        i === `luft` &&
        jsx(WurfErgebnis, {
          e: le,
          kompakt: !0,
        }),
      jsx(`button`, {
        class: `btn block ton`,
        style: `margin-top:14px`,
        onClick: sheetSchliessen,
        children: `Fertig`,
      }),
    ],
  });
}

function Ec({ open: e, onClose: t }) {
  let n = aktHeld.value,
    [r, i] = useState(Ps()),
    [a, o] = useState(null),
    [s, c] = useState(``),
    [l, u] = useState(``);
  if (!e) return null;
  let d = (e) => (t) =>
    i({
      ...r,
      [e]: t,
    });
  return jsx(Sheet, {
    open: !0,
    onClose: () => {
      (o(null), t());
    },
    children: [
      jsx(`h3`, {
        children: `Elixier brauen`,
      }),
      jsx(`div`, {
        class: `small muted`,
        children: `Wege der Alchimie S. 15–20`,
      }),
      a
        ? jsx(Fragment, {
            children: [
              jsx(WurfErgebnis, {
                e: a,
              }),
              jsx(`button`, {
                class: `btn block ton`,
                style: `margin-top:10px`,
                onClick: () => {
                  (heldAendern(
                    (e) => {
                      e.verw.inventar.push({
                        id: Kn(),
                        name: `${r.name || `Elixier`} (Qualität ${s})`,
                        anzahl: 1,
                        gewicht: 0,
                        wert: 0,
                        ort: ``,
                        notiz: `gebraut`,
                      });
                    },
                    {
                      art: `Inventar`,
                      text: `${r.name || `Elixier`} (Qualität ${s}) eingetragen`,
                    },
                  ),
                    sheetSchliessen());
                },
                children: `Ins Inventar eintragen`,
              }),
              jsx(`button`, {
                class: `btn block`,
                style: `margin-top:8px`,
                onClick: sheetSchliessen,
                children: `Fertig`,
              }),
            ],
          })
        : jsx(Fragment, {
            children: [
              jsx(uc, {
                l: `Name des Elixiers (laut Rezept)`,
                v: r.name,
                set: d(`name`),
              }),
              jsx(Q, {
                l: `Brau-Schwierigkeit laut Rezept`,
                v: r.bs,
                set: d(`bs`),
              }),
              jsx(`label`, {
                class: `fl`,
                children: `Laborstufe laut Rezept`,
              }),
              jsx(G, {
                value: String(r.need),
                options: Fs.map((e, t) => [
                  String(t + 1),
                  e.replace(`labor`, `.`).replace(`Labor`, ``),
                ]),
                onChange: (e) => d(`need`)(Number(e)),
              }),
              jsx(`label`, {
                class: `fl`,
                children: `Vorhandenes Labor`,
              }),
              jsx(G, {
                value: String(r.hat),
                options: Fs.map((e, t) => [
                  String(t + 1),
                  e.replace(`labor`, `.`).replace(`Labor`, ``),
                ]),
                onChange: (e) => d(`hat`)(Number(e)),
              }),
              r.need <= 2 &&
                jsx(lc, {
                  t: `Mit Kochen (Tränke) statt Alchimie`,
                  children: jsx(SchalterFeld, {
                    checked: r.kochen,
                    onChange: d(`kochen`),
                  }),
                }),
              jsx(`label`, {
                class: `fl`,
                children: `Ausstattung`,
              }),
              jsx(`div`, {
                class: `chips`,
                children: [
                  [0, `üblich`],
                  [1, `hochwertig (−3)`],
                  [2, `außergewöhnlich (−7)`],
                  [3, `Geräte fehlen (+3)`],
                ].map(([e, t]) =>
                  jsx(
                    `button`,
                    {
                      class: `chip` + (r.ausstattung === e ? ` on` : ``),
                      onClick: () => d(`ausstattung`)(e),
                      children: t,
                    },
                    e,
                  ),
                ),
              }),
              jsx(Q, {
                l: `Substitution (−3 optimierend, +3 sinnvoll, +6 möglich)`,
                v: r.subst,
                set: d(`subst`),
              }),
              jsx(Q, {
                l: `Weitere Modifikatoren (Mondphase, Umstände)`,
                v: r.mod,
                set: d(`mod`),
              }),
              jsx(lc, {
                t: `Chymische Hochzeit`,
                s: `Probe −1, Qualität +2, halbe AsP beim Aufladen`,
                children: jsx(SchalterFeld, {
                  checked: r.chymisch,
                  onChange: d(`chymisch`),
                }),
              }),
              jsx(Q, {
                l: `Talentpunkte zurückhalten (0 oder ab 2; je Punkt Qualität +2)`,
                v: r.zurueck,
                set: d(`zurueck`),
                min: 0,
              }),
              jsx(Q, {
                l: `Astral aufladen: AsP (1/2/4/8/16/32 = Qualität +1 bis +6)`,
                v: r.asp,
                set: d(`asp`),
                min: 0,
                max: 32,
              }),
              jsx(Q, {
                l: `Weitere Qualitätsboni`,
                v: r.extra,
                set: d(`extra`),
              }),
              l &&
                jsx(`div`, {
                  class: `hinweis`,
                  children: l,
                }),
              jsx(`button`, {
                class: `btn block`,
                style: `margin-top:14px`,
                onClick: () => {
                  try {
                    let e = Is(n, r);
                    (u(``), o(e.erg), c(e.stufe), fc(e.erg, `Alchimie`, e.h));
                  } catch (e) {
                    u(e.message);
                  }
                },
                children: `Brauen`,
              }),
            ],
          }),
    ],
  });
}

function Dc({ zeige: e }) {
  let t = aktHeld.value,
    [n, r] = useState((Number(t.alter) || 0) + 1),
    [i, a] = useState(``),
    o = t.verw.alter;
  return jsx(yc, {
    titel: `Alterung`,
    info: `Alter ${t.alter || `–`} · Stufe ${o.stufe}`,
    children: [
      jsx(`table`, {
        class: `werte`,
        children: jsx(`tbody`, {
          children: [
            jsx(`tr`, {
              children: [
                jsx(`td`, {
                  children: `Alter (Jahre)`,
                }),
                jsx(`td`, {
                  class: `n`,
                  children: t.alter || `–`,
                }),
              ],
            }),
            jsx(`tr`, {
              children: [
                jsx(`td`, {
                  children: `erreichte Alterungsstufe`,
                }),
                jsx(`td`, {
                  class: `n`,
                  children: o.stufe,
                }),
              ],
            }),
            jsx(`tr`, {
              children: [
                jsx(`td`, {
                  children: `LeP- / AuP-Verlust durch Alter`,
                }),
                jsx(`td`, {
                  class: `n`,
                  children: [o.lep, ` / `, o.aup],
                }),
              ],
            }),
            jsx(`tr`, {
              children: [
                jsx(`td`, {
                  children: `Spezielle Erfahrungen (Eigenschaften)`,
                }),
                jsx(`td`, {
                  class: `n`,
                  children: o.se || `–`,
                }),
              ],
            }),
          ],
        }),
      }),
      jsx(Q, {
        l: `Neues Alter`,
        v: n,
        set: r,
        min: 1,
        max: 999,
      }),
      jsx(`div`, {
        class: `small muted`,
        style: `margin-top:4px`,
        children: [
          `Damit erreichte Stufe: `,
          ys(t, n),
          `. Altersresistenz: keine Verluste; Schneller Alternd: Schwellen bei zwei Dritteln.`,
        ],
      }),
      i &&
        jsx(`div`, {
          class: `hinweis`,
          children: i,
        }),
      jsx(`button`, {
        class: `btn block`,
        style: `margin-top:12px`,
        onClick: () => {
          try {
            let r = bs(t, n);
            (a(``), e(r.erg), fc(r.erg, `Alterung`, r.h));
          } catch (e) {
            a(e.message);
          }
        },
        children: `Alter eintragen`,
      }),
    ],
  });
}

function Oc() {
  let e = aktHeld.value,
    [t, n] = useState(null),
    [r, i] = useState(``);
  return jsx(Fragment, {
    children: [
      jsx(`div`, {
        class: `aktionen`,
        children: [
          jsx(`button`, {
            class: `btn kachel`,
            onClick: () => i(`erh`),
            children: kachel(`bett`, `Erholung`),
          }),
          jsx(`button`, {
            class: `btn ton kachel`,
            onClick: () => i(`gef`),
            children: kachel(`⚠`, `Gefahren`),
          }),
          jsx(`button`, {
            class: `btn ton kachel`,
            onClick: () => i(`alch`),
            children: kachel(`flasche`, `Elixier brauen`),
          }),
        ],
      }),
      t &&
        jsx(`div`, {
          class: `card`,
          children: [
            jsx(`h2`, {
              children: `Ergebnis`,
            }),
            jsx(WurfErgebnis, {
              e: t,
              kompakt: !0,
            }),
          ],
        }),
      jsx(bc, {
        zeige: n,
      }),
      jsx(xc, {}),
      jsx(Sc, {
        zeige: n,
      }),
      jsx(Cc, {
        zeige: n,
      }),
      jsx(Dc, {
        zeige: n,
      }),
      jsx(wc, {}),
      regelAn(aktHeld.value, `Erschoepfung`) &&
        jsx(`div`, {
          class: `small muted`,
          style: `margin:12px 4px`,
          children: [`Erschöpfung `, e.erschoepfung],
        }),
      jsx(ErholungSheet, {
        open: r === `erh`,
        onClose: () => i(``),
      }),
      jsx(Tc, {
        open: r === `gef`,
        onClose: () => i(``),
      }),
      jsx(Ec, {
        open: r === `alch`,
        onClose: () => i(``),
      }),
    ],
  });
}

function heldKlasse(e, t) {
  // 1.36: Bild nur nach Profession (und Geschlecht) – nicht nach AsP/KaP
  let n = (e.profession || ``).toLowerCase(),
    r = (e) => e.test(n),
    pt = professionDaten.get(e.profession || ``)?.typ ?? ``;
  // 1.117: Ordenskrieger vor den Geweihten prüfen (auch „nicht geweiht“)
  if (r(/^golgarit|^bannstrahl/)) return `paladin`;
  if (r(/^draconiter/)) return `geweiht_hesinde`;
  if (r(/rahja-kavalier|tarisharim|al'drakorhim|beni uchak|beni dervez/)) return `krieger`;
  if (r(/^prediger vom bund/)) return `priester`;
  if (pt === `geweiht` || r(/geweiht|priester/)) {
    let t = (e.liturgiekenntnis?.gottheit || ``) + ` ` + (e.profession || ``);
    /angrosch/i.test(t) && (t += ` Ingerimm`);
    /ifirn/i.test(t) && (t += ` Firun`);
    let n = GOETTER.find((e) => new RegExp(e, `i`).test(t));
    return n ? `geweiht_` + n.toLowerCase() : `priester`;
  }
  if (
    r(
      /paladin|golgarit|bannstrahl|ritter des|ordensritter|rondrianer|sonnenlegion|hüter der wacht/,
    )
  )
    return `paladin`;
  let mag = () =>
    !r(/schlangenbeschw/) &&
    r(
      /dämon|beschwör|borbarad|pentagramm|brabak|erscheinung|zorgan|fasar|nekro|geister|schwarz/,
    )
      ? `daemonen`
      : `magier`;
  if (
    pt === `magie` &&
    r(/akademie|halle|schule|seminar|magier|zauber|hexe|druid|geode|herr der erde|scharlatan|schelm|kristallo|elementarist|zweig|sumu|derwisch|schamane/)
  )
    return mag();
  if (!1)
    return !r(/schlangenbeschw/) &&
      r(
        /dämon|beschwör|borbarad|pentagramm|brabak|erscheinung|zorgan|fasar|nekro|geister|schwarz/,
      )
      ? `daemonen`
      : `magier`;
  if (
    r(
      /stammes|ferkina|barbar|trollzack|gjalsk|tierkrieger|nivesen|norbard.*krieger|mammut/,
    )
  )
    return `barbar`;
  if (
    r(
      /streuner|dieb|einbrech|bettler|taschen|gauner|schmuggl|betrüger|pirat|räuber|spion|hehler|meuchl|attentät|strolch|halunke|falschspiel/,
    )
  )
    return `streuner`;
  if (
    r(
      /jäger|waldläufer|fallensteller|kundschaft|falkner|wildhüter|fährten|hundeführer|krokodill|wildnis|grenzer|späher/,
    )
  )
    return `jaeger`;
  if (
    r(
      /gaukler|barde|skald|musikus|schauspiel|tänzer|sharisad|erzähler|akrobat|schlangenbeschw|spielmann|sänger|narr|harfner|possenreißer/,
    )
  )
    return `gaukler`;
  if (
    r(
      /krieger|söldner|soldat|gladiator|schwert|leibwäch|garde|reiterei|stabsf|offizier|amazone|kämpfer|knappe|ritter|wache|büttel|kopfgeld/,
    )
  )
    return `krieger`;
  if (
    r(
      /händler|kauf|krämer|hausier|geldwechs|schmied|baumeister|bergmann|zimmer|schreiner|handwerk|tischler|gerber|weber|töpfer|steinmetz|bäcker|brauer|koch|wirt|schneider|kutscher|fischer|bauer|hirte|schäfer|schiffer|seefahr|holzfäll|kontor|schreiber|goldsuch|prospektor|salzgänger|kalligraph|diener|knecht|magd|bader|quacksalb|alchimist|gelehrt|rechtsgel|amtsschreib|höfling|pamphlet/,
    )
  )
    return `handwerker`;
  return pt === `magie` ? mag() : `handwerker`;
}

function portraitPfad(e, t) {
  if (!e) return ``;
  let n = PORTRAIT_DA.has(e)
    ? e
    : e.startsWith(`geweiht_`)
      ? `priester`
      : e === `daemonen`
        ? `magier`
        : `handwerker`;
  return `portraits/${n}_${t === `weiblich` ? `w` : `m`}.webp`;
}

function heldPortrait(e, t) {
  return e
    ? portraitPfad(heldKlasse(e, t ?? berechneWerte(e)), e.geschlecht)
    : ``;
}

function figurSchluessel(e, t) {
  let _k = heldKlasse(e, t) + `_` + (e.geschlecht === `weiblich` ? `w` : `m`);
  if (ZONEN_KOORD[_k]) return _k;
  let _g = e.geschlecht === `weiblich` ? `w` : `m`,
    _b = _k.startsWith(`geweiht_`) ? `priester` : _k.startsWith(`daemonen`) ? `magier` : `handwerker`;
  return ZONEN_KOORD[`${_b}_${_g}`] ? `${_b}_${_g}` : `handwerker_${_g}`;
}

export {
  tageVergehen,
  Do,
  jo,
  Mo,
  No,
  Po,
  Fo,
  Io,
  Lo,
  Ro,
  Ho,
  Uo,
  Wo,
  Go,
  Ko,
  qo,
  Jo,
  Yo,
  Zo,
  Qo,
  $o,
  es,
  ts,
  ns,
  rs,
  is,
  ls,
  hs,
  _s,
  vs,
  ys,
  bs,
  xs,
  Cs,
  Ts,
  Es,
  Ds,
  Os,
  js,
  Ms,
  Ns,
  Is,
  Ls,
  sfZielSetzen,
  zs,
  Bs,
  Gs,
  Ys,
  Xs,
  Zs,
  Qs,
  ec,
  tc,
  nc,
  rc,
  ic,
  ac,
  oc,
  cc,
  lc,
  Q,
  uc,
  dc,
  hc,
  gc,
  katalogZahl,
  katalogSuchen,
  silberText,
  GegenstandSuche,
  KatalogWahl,
  inventarAufnehmen,
  _c,
  wuerfelFormel,
  trankAusName,
  wuerfeln,
  trankTrinken,
  trankBeschreibung,
  TrankBereich,
  ErholungSheet,
  SchlafRaum,
  yc,
  bc,
  xc,
  Sc,
  Cc,
  wc,
  Tc,
  Ec,
  Dc,
  Oc,
  heldKlasse,
  portraitPfad,
  heldPortrait,
  figurSchluessel,
};
