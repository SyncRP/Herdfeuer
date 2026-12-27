// Herdfeuer – Rechenkern: magie (seit 1.93.3 aus app.js ausgelagert)
import { anz } from './text.js';
import { EFFEKT_KATALOG } from '../daten/effektkatalog.js';
import { P, Xt, rn, runden, zauberDaten } from './werte.js';
import { RechenSchritte, Y, mitVorzeichen } from './proben.js';
import { bundAnteil, kostenBasisRep, kostenEndeRep, sperreRep, spontanRep } from './repraesentation.js';

var wa = [
    {
      id: 1,
      name: `Zauberdauer halbieren`,
      erschw: 5,
      zfp: 5,
      akt: 0,
    },
    {
      id: 2,
      name: `Zauberdauer verdoppeln`,
      erschw: -3,
      zfp: 0,
      akt: 0,
      einmal: !0,
    },
    {
      id: 3,
      name: `Kosten −10 %`,
      erschw: 3,
      zfp: 3,
      akt: 1,
    },
    {
      id: 4,
      name: `Reichweite +1 Stufe`,
      erschw: 5,
      zfp: 5,
      akt: 1,
    },
    {
      id: 5,
      name: `Reichweite −1 Stufe`,
      erschw: 3,
      zfp: 3,
      akt: 1,
    },
    {
      id: 6,
      name: `Wirkungsdauer verdoppeln`,
      erschw: 7,
      zfp: 7,
      akt: 1,
    },
    {
      id: 7,
      name: `Wirkungsdauer halbieren`,
      erschw: 3,
      zfp: 3,
      akt: 1,
      hinweis: `Kosten auf ⅔`,
    },
    {
      id: 8,
      name: `(A) auf feste Dauer`,
      erschw: 7,
      zfp: 7,
      akt: 1,
    },
    {
      id: 9,
      name: `Veränderte Technik (je Komponente)`,
      erschw: 7,
      zfp: 7,
      akt: 3,
    },
    {
      id: 10,
      name: `Zentrale Komponente weglassen`,
      erschw: 12,
      zfp: 12,
      akt: 3,
    },
    {
      id: 12,
      name: `Freiwilliges → unfreiwilliges Ziel`,
      erschw: 5,
      zfp: 5,
      akt: 1,
      hinweis: `Ziel hat volle MR`,
    },
    {
      id: 13,
      name: `Unfreiwilliges → freiwilliges Ziel`,
      erschw: 2,
      zfp: 2,
      akt: 1,
    },
    {
      id: 14,
      name: `Mehrere freiwillige Ziele`,
      erschw: 3,
      zfp: 3,
      akt: 1,
      zahl: `Personen`,
      hinweis: `+3, je Person +1`,
    },
    {
      id: 15,
      name: `Mehrere Gegner`,
      erschw: 0,
      zfp: 0,
      // WdZ S. 24: jede Änderung des Zielobjekts kostet eine Aktion
      akt: 1,
      zahl: `Gegner`,
      hinweis: `+ Anzahl; MR = höchste MR`,
    },
  ],
  Ta = () => ({
    anzahl: {},
    zahl: {},
    erzwingen: 0,
  });
function Ea(e, t, n) {
  return (
    t.eig[n] -
    12 +
    +!!P(e, `Matrixverständnis`) +
    +!!Da(e, `Modifikationsfokus`)
  );
}
function Da(e, t) {
  return e.magie.rituale.some((e) =>
    e.name.toLowerCase().includes(t.toLowerCase()),
  );
}
function Oa(e, t, n, r, i, opt = {}) {
  // 1.135: Regeln der Repräsentation (WdZ S. 19–22, 259ff.)
  let sr = opt.zauber ? spontanRep(e, opt.zauber) : { halbSumme: !1, halbEinzeln: !1, doppelBonus: 3, reichweite: 5 };
  let a = {
    erschw: 0,
    kostenStufen: 0,
    erzwAsP: 0,
    akt: 0,
    kostFaktor: 1,
    anz: 0,
    maxAnz: Ea(e, t, n),
    zfp: 0,
    text: ``,
    fehler: ``,
    schritte: [],
  };
  a.schritte.push([
    `Spontane Modifikationen: höchstens ${a.maxAnz} (${n} ${t.eig[n]})`,
    ``,
  ]);
  // 1.111: Stabzauber Modifikationsfokus – je Fokus eine zusätzliche Spontane Modifikation (WdZ S. 110)
  {
    let mf = (e.magie?.rituale ?? []).filter((x) => /^Modifikationsfokus/i.test(x.name ?? ``)).length;
    mf && ((a.maxAnz += mf), a.schritte.push([`Stabzauber Modifikationsfokus (WdZ S. 110)`, `+${mf} Modifikation${mf > 1 ? `en` : ``}`]));
  }
  let o = 0,
    s = !1,
    c = 0,
    posZfp = 0,
    sperre = ``;
  for (let e of wa) {
    let t = Math.max(0, i.anzahl[e.id] ?? 0);
    if (!t) continue;
    e.einmal &&
      t > 1 &&
      (a.fehler = `Die Zauberdauer kann nur einmal verdoppelt werden.`);
    let n = e.einmal ? 1 : t;
    for (let t = 0; t < n; t++) {
      let t = e.erschw,
        zf = e.zfp;
      e.id === 4 && ((t = sr.reichweite), (zf = sr.reichweite));
      e.id === 2 && (t = -sr.doppelBonus);
      sperreRep(e.id, sr) && (sperre = `${e.name} ist in dieser Repräsentation nicht möglich (WdZ S. 20f.).`);
      (e.id === 14 && (t = 3 + Math.max(2, i.zahl[14] ?? 2)),
        e.id === 15 && (t = Math.max(2, i.zahl[15] ?? 2) * (sr.schelm || MEHRERE[opt.zauber]?.doppelt ? 2 : 1)),
        sr.halbEinzeln && zf > 0 && (t -= zf - runden(zf / 2)),
        // Kristallomanten: ohne passenden Schliff doppelte Zuschläge (WdZ S. 325)
        opt.ohneSchliff && zf > 0 && (t += zf),
        e.id !== 2 && (posZfp += opt.ohneSchliff ? 2 * zf : zf),
        (a.erschw += t),
        (a.zfp += zf),
        (a.akt += e.akt),
        a.anz++,
        e.id === 1 && o++,
        e.id === 2 && (s = !0),
        e.id === 3 && a.kostenStufen++,
        e.id === 7 && c++,
        a.schritte.push([
          e.id === 14
            ? `Mehrere freiwillige Ziele (${i.zahl[14] ?? 2})`
            : e.id === 15
              ? `Mehrere Gegner (${i.zahl[15] ?? 2})`
              : e.name,
          mitVorzeichen(t),
        ]));
    }
  }
  if (sr.halbSumme && posZfp > 0) {
    let e = posZfp - runden(posZfp / 2);
    e && ((a.erschw -= e), a.schritte.push([`gildenmagisch: Zuschläge halbiert (WdZ S. 259)`, mitVorzeichen(-e)]));
  }
  if (i.erzwingen >= 1) {
    let e = Math.round(i.erzwingen);
    sr.nichtErzwingen && (sperre = `Erzwingen ist in schelmischer Repräsentation nicht möglich (WdZ S. 21).`);
    ((a.erschw -= e),
      (a.erzwAsP = sr.erzwHalb ? Math.max(1, runden(2 ** (e - 1) / 2)) : 2 ** (e - 1)),
      (a.akt += e),
      a.schritte.push([`Erzwingen (${a.erzwAsP} AsP)`, mitVorzeichen(-e)]));
  }
  // 1.133: Matrixverständnis – die Modifikationen verlängern die Zauberdauer nicht (WdZ S. 19)
  let ak = a.akt;
  a.akt && P(e, `Matrixverständnis`) && ((a.akt = Math.max(0, Math.round(i.erzwingen >= 1 ? i.erzwingen : 0))), ak !== a.akt && a.schritte.push([`Matrixverständnis: keine längere Zauberdauer`, ``]));
  // 1.133: Eine gewählte Variante zählt gegen die Höchstzahl (WdZ S. 19)
  let vz = opt.variante && a.anz > 0 ? 1 : 0;
  vz && a.schritte.push([`gewählte Variante zählt als eine Modifikation`, ``]);
  (sperre
    ? (a.fehler = sperre)
    : a.maxAnz < 1 && (a.anz > 0 || i.erzwingen > 0)
    ? (a.fehler = `Für spontane Modifikationen ist ${n} 13 nötig (derzeit ${t.eig[n]}).`)
    : opt.fremd && !P(e, `Matrixverständnis`)
      ? (a.fehler = `Zauber in fremder Repräsentation lassen sich nur mit der SF Matrixverständnis modifizieren (WdZ S. 19).`)
    : a.kostenStufen > 0 && a.erzwAsP > 0
      ? (a.fehler = `AsP sparen und Erzwingen lassen sich nicht zusammen einsetzen (WdZ S. 21).`)
    : a.kostenStufen > 5
      ? (a.fehler = `Höchstens die Hälfte der AsP lässt sich einsparen, also 5 Stufen (WdZ S. 21).`)
    : a.anz + vz > a.maxAnz
      ? (a.fehler = `Mehr als ${a.maxAnz} Modifikationen sind mit ${n} ${t.eig[n]} nicht möglich${vz ? ` (die Variante zählt mit)` : ``}.`)
      : a.zfp > r &&
        (a.fehler = `Für Modifikationen dürfen höchstens so viele ZfP eingesetzt werden, wie der ZfW beträgt (${r}).`),
    a.erschw < -r && (a.erschw = -r));
  for (let e = 0; e < c; e++) a.kostFaktor *= 2 / 3;
  return (
    (a.anz > 0 || a.erzwAsP > 0) &&
      (a.text = ` – Spontane Modifikationen: ${a.anz}, Erschwernis ${mitVorzeichen(a.erschw)}${a.akt > 0 ? `, Zauberdauer +${a.akt} Aktionen` : ``}${o > 0 ? `, Zauberdauer ${o}× halbiert` : ``}${s ? `, Zauberdauer verdoppelt` : ``}`),
    a
  );
}
function ka(e, t, n) {
  let r = /\d+/.exec(e),
    i = r ? Number(r[0]) : 0;
  return (
    n &&
      (n.kostenStufen > 0 &&
        // 1.133: je Stufe ein Zehntel, mindestens 1 AsP, höchstens die Hälfte (WdZ S. 21)
        i > 0 && (i = Math.max(1, Math.ceil(i / 2), i - Math.max(n.kostenStufen, runden((i * n.kostenStufen) / 10)))),
      n.kostFaktor > 0 &&
        n.kostFaktor < 1 &&
        (i = Math.ceil(i * n.kostFaktor - 1e-9)),
      (i += n.erzwAsP)),
    t ? i : Math.ceil(i / 2)
  );
}
/** 1.135: AsP-Kosten eines Zaubers einschließlich Repräsentation und Kraftkontrolle. */
function kostenRep(h, name, text, ok, spontan, opt = {}) {
  // 1.156: gewürfelte Kosten (1W20, 8W6) auch beim Misslingen würfeln
  let wu = /^\s*(\d*)W(\d+)(?:\s*\+\s*(\d+))?/.exec(String(text));
  wu && (text = Array.from({ length: Number(wu[1] || 1) }, () => 1 + Math.floor(Math.random() * Number(wu[2]))).reduce((a, b) => a + b, 0) + (Number(wu[3]) || 0));
  let r = /\d+/.exec(String(text)),
    basis = r ? (opt.festBasis ? Number(r[0]) : kostenBasisRep(h, name, Number(r[0]))) : 0;
  let voll = ka(String(basis), !0, spontan);
  return bundAnteil(kostenEndeRep(h, name, voll, ok, opt) + (opt.blut && !opt.blutBesch && !(h.magie?.otta > 0) ? Math.max(voll > 0 ? 2 : 0, runden(voll * 0.05)) : 0), opt);
}
function Aa(e) {
  let t = e.magie.ort;
  return t.typ === `normal` ? 0 : Math.max(0, t.staerke);
}
function ja(e, t, n = Math.random) {
  let r = Aa(e);
  if (r <= 0 || t <= 0)
    return {
      kosten: t,
      text: ``,
    };
  let i = 0,
    a = ``;
  P(e, `Kraftlinienmagie II`)
    ? ((i = runden(r / 2)), (a = ` – Kraftlinienmagie II: −${i} AsP`))
    : P(e, `Kraftlinienmagie I`) &&
      ((i = 1), (a = ` – Kraftlinienmagie I: −1 AsP`));
  let o = t - i;
  if (e.magie.ort.typ === `in einem Nodix` && r >= 4) {
    let e = 0;
    for (let t = 0; t < Math.floor(r / 4); t++) {
      let t = Y(6, n);
      e += t % 2 == 0 ? -t : t;
    }
    ((o += e),
      (a += ` – Nodix: ${Math.floor(r / 4)}W6 auf die Kosten (${mitVorzeichen(e)})`));
  }
  return (
    o < 1 && (o = 1),
    {
      kosten: o,
      text: a,
    }
  );
}
var Ma = [
  [25, `keine Nebenwirkungen`],
  [
    31,
    `Kopfschmerzen 1W6 Std. (KL, IN je −1), Verlust von 2W6 AuP und 1W6 Erschöpfung`,
  ],
  [
    35,
    `Astralenergie lässt sich nicht halten: 1W6 SR lang je SR 1W6 AsP Verlust`,
  ],
  [40, `der Zauber gilt als gepatzt`],
  [44, `der Zauber dreht seine Wirkung um (Reversalis)`],
  [
    50,
    `Erscheinen von Mindergeistern, Geist, Elementar, Kobold/Feenwesen, Niederem oder Gehörntem Dämon (1W20)`,
  ],
  [51, `Schlafkrankheit (WdS S. 157)`],
  [55, `astrales Trauma: 1W6 Monate magische Nachteile im Wert von 3W6 GP`],
  [60, `Spontanteleportation 1W20 × 1W20 Schritt, 1W6 SP`],
  [65, `der Schatten löst sich und wächst 1W20 Wochen nach`],
  [70, `Weltentor tut sich auf, schleudert 1W6 Stunden in die Fernwelt`],
  [75, `Sphärengefüge reißt: ein AUGE DES LIMBUS entsteht`],
  [80, `der Zaubernde altert oder verjüngt sich um 1W20 Jahre`],
  [
    999,
    `Überschreitung der Kritischen Essenz: Chaos, Kollaps des örtlichen Sphärengefüges`,
  ],
];
function Na(e, t, n = Math.random) {
  let r = Aa(e);
  if (r <= 0) return null;
  let i = P(e, `Kraftlinienmagie I`) || P(e, `Kraftlinienmagie II`),
    a = Y(20, n);
  if (a < (i ? 20 : 19)) return null;
  // 1.133: bei jeder weiteren 19/20 (mit SF nur 20) erneut nachwürfeln (WdZ S. 368)
  let wl = [a],
    lw = a;
  while (lw >= (i ? 20 : 19) && wl.length < 20) ((lw = Y(20, n)), wl.push(lw));
  let s = wl.reduce((e, t) => e + t, 0) + r + Math.floor(t / 10);
  P(e, `Kraftlinienmagie II`)
    ? (s -= 10)
    : P(e, `Kraftlinienmagie I`) && (s -= 5);
  let c = Ma.find(([e]) => s <= e)[1];
  return `Kritische Essenz (WdZ S. 368)! ${wl.join(`+`)}+${r}+${Math.floor(t / 10)}${i ? ` (SF)` : ``} = ${s}: ${c}`;
}
function Pa(e, t) {
  return e.magie.rk.find((e) => e.id === t.rk || e.name === t.rk);
}
function Ia(e) {
  return Math.max(0, ...e.magie.rk.map((e) => e.rkw ?? 0));
}
function La(e, t, n) {
  return Math.max(0, Math.min(t.aspMax - t.asp + +!n, t.lep - 1));
}
function za(e, t, n = Math.random) {
  if (e <= 0 && t > 0) {
    let e = Y(20, n);
    return e === 20
      ? {
          ok: !1,
          text: `Prüfwurf W20 = 20: Die Zaubermatrix ist beschädigt, das Artefakt ist irreparabel (WdA S. 86).`,
        }
      : {
          ok: !0,
          text: `Prüfwurf W20 = ${e}: Matrix unversehrt. Die Wirkenden Sprüche binnen eines Tages erneut einsprechen (für den Erschaffer je Probe +2; dreimal misslungen = Speicherplatz verloren).`,
        };
  }
  return {
    ok: !0,
    text: ``,
  };
}
var Ba = [
    {
      k: 1,
      name: `Spruchspeicher, einmalig`,
      m: 0,
      teiler: 20,
      info: `+0; pAsP 1/20`,
    },
    {
      k: 2,
      name: `Spruchspeicher, aufladbar`,
      m: 5,
      teiler: 15,
      info: `+5; pAsP 1/15`,
    },
    {
      k: 3,
      name: `Spruchspeicher, semipermanent`,
      m: 0,
      teiler: 10,
      info: `Intervall; pAsP 1/10`,
    },
    {
      k: 4,
      name: `Matrixgeber`,
      m: 0,
      teiler: 20,
      info: `Stabilität; pAsP 1/20`,
    },
    {
      k: 5,
      name: `Zaubertalisman`,
      m: 3,
      teiler: 20,
      info: `+3 und Stabilität; pAsP 1/20, Merkmal 1/15`,
    },
    {
      k: 6,
      name: `Kraftspeicher`,
      m: 7,
      teiler: 10,
      info: `+7; pAsP 1/10 + 1W3`,
    },
  ],
  Va = [
    [0, `Berührung durch ein Lebewesen / Einnahme`],
    [
      1,
      `nur intelligente Lebewesen, Gewalt gegen das Artefakt, Aura höchster Intensität`,
    ],
    [2, `sehr einfache, affine Geste`],
    [3, `Schlüsselwort oder komplexere Geste`],
    [4, `definierter Zeitpunkt, Träger wird Ziel eines bestimmten Zaubers`],
    [5, `bestimmter Umwelteinfluss, Aura höherer Intensität`],
    [7, `Aura niedriger Intensität, Emotion/Gedanke/Willensakt`],
  ],
  Ha = () => ({
    kat: 1,
    intervall: 3,
    proIntervall: 1,
    stabil: 1,
    merkmal: !1,
    n: 1,
    b: 1,
    de: 0,
    f: 0,
    ladungen: 1,
    stapel: 0,
    kraftZfP: 7,
    ausl: 2,
    variation: 0,
    material: 0,
  });
function Ua(e) {
  return Xt.find((e) => e.name.toLowerCase().startsWith(`arcanovi`));
}
function Wa(e, t, n) {
  let r = Ba.find((e) => e.k === n.kat),
    i = r.m,
    a = r.teiler,
    o = r.name,
    s = 1,
    c = 1,
    l = ``;
  if (n.kat === 3) {
    let e = Math.min(4, Math.max(1, n.intervall));
    ((i = [0, 3, 6, 9][e - 1]),
      (s = [1, 2, 3, 5][e - 1]),
      (o = `semipermanent (${[`Jahr`, `Monat`, `Woche`, `Tag`][e - 1]})`));
    let t = Math.max(1, n.proIntervall);
    ((i += t - 1), (s *= t));
  } else
    (n.kat === 4 || n.kat === 5) &&
      ((s = Math.min(4, Math.max(1, n.stabil))),
      n.kat === 4
        ? ((o = `Matrixgeber`), (i = [0, 2, 4, 6][s - 1]))
        : ((o = `Zaubertalisman`),
          (i = 3 + [0, 3, 6, 9][s - 1]),
          n.merkmal && ((i += 2), (a = 15), (o = `Merkmalstalisman`))));
  let u;
  if (n.kat !== 6) {
    let r = Math.max(1, n.n);
    (r > Math.floor(t / 2) &&
      (l = `Höchstens halber ZfW ARCANOVI an Zaubern (${Math.floor(t / 2)}).`),
      n.kat <= 2 && ((c = Math.max(1, n.ladungen)), (s = c)),
      n.stapel > 0 &&
        !P(e, `Stapeleffekt`) &&
        (l = `Stapeleffekt ist nicht als Sonderfertigkeit vorhanden.`),
      n.stapel > 3 &&
        !P(e, `Hypervehemenz`) &&
        (l = `Mehr als drei gestapelte Zauber nur mit SF Hypervehemenz.`),
      (u =
        (P(e, `Vielfache Ladung`) ? r - 1 : Math.floor(((r - 1) * r) / 2)) +
        (n.b + 2 * n.de + 3 * n.f) * s +
        (n.kat <= 2 ? (c - 1) * 3 : 0) +
        (n.stapel >= 2 ? 2 * n.stapel : 0)));
  } else u = n.kraftZfP;
  return (
    (i += n.ausl + n.variation + n.material),
    {
      m: i,
      noetig: u,
      teiler: a,
      katTxt: o,
      fehler: l,
    }
  );
}
function Ga(e, t, n, r = Math.random) {
  let i = Math.floor(e === 1 ? n / t : n / t + 0.5),
    a = 0;
  return (
    e === 6 && ((a = Math.floor((Y(6, r) + 1) / 2)), (i += a)),
    {
      pasp: Math.max(1, i),
      zusatz: a,
    }
  );
}
var Ka = [
    `Dämon`,
    `Elementar`,
    `Geist/Totengeist`,
    `Kreatur (Chimäre, Golem, Untoter)`,
  ],
  qa = () => ({
    typ: 2,
    bs: 4,
    wn: 0,
    ausr: 0,
    faeh: 0,
    zeit: 0,
    ort: 0,
    gesch: 0,
    mat: 0,
    eig: 0,
    sonst: 0,
  });
function Ya(e, t, n, r) {
  let i = e.eig,
    a;
  return (
    (a =
      t === 1
        ? (i.MU + i.MU + i.KL + i.CH + n) / 5
        : t === 2 || t === 3
          ? (i.MU + i.IN + i.CH + i.CH + n) / 5
          : r.gefolgschaft
            ? (i.MU + i.MU + i.KL + i.CH + n) / 5
            : r.lo),
    Math.floor(a + 0.5)
  );
}
function Xa(e, t, n, r, i, a = Math.random) {
  let o = e.zauber[n]?.zfw ?? 0,
    s = new RechenSchritte(),
    c = Ya(t, r.typ, o, i),
    l = Math.min(7, Math.floor(i.zfpEinsatz / 3));
  (s.z(`Kontrollwert`, c),
    s.z(`Kontrollschwierigkeit`, mitVorzeichen(-i.schwierigkeit)));
  let u = r.wn > 0 ? Math.floor(r.wn / 3) : 0;
  (u && s.z(`Wahrer Name (⅓)`, mitVorzeichen(u)),
    r.ausr + r.faeh &&
      s.z(
        `Ausrüstung und Fähigkeiten (wie bei der Anrufung)`,
        mitVorzeichen(-(r.ausr + r.faeh)),
      ));
  let d = Math.trunc((r.zeit + r.ort) / 3);
  d && s.z(`Zeit und Ort (ein Drittel)`, mitVorzeichen(-d));
  let f = Math.max(-2, Math.min(0, i.gk));
  (f && s.z(`Geschenke`, mitVorzeichen(-f)),
    i.blut && s.z(`Blutmagie`, mitVorzeichen(-i.blut)),
    i.gesin && s.z(`Gesinnung des Befehls`, mitVorzeichen(-i.gesin)),
    i.dauer && s.z(`Dauer`, mitVorzeichen(-i.dauer)),
    i.verst && s.z(`Verständnis`, mitVorzeichen(-i.verst)));
  // 1.136: treuere Geschöpfe (WdZ S. 193, 195)
  let lo = r.typ === 4 && !i.gefolgschaft ? (/^Chimaeroform/i.test(n) && P(e, `Chimärenmeister`) ? [`Chimärenmeister`, 3] : /^(Skelettarius|Totes handle)/i.test(n) && P(e, `Nekromant`) ? [`Nekromant`, 2] : null) : null;
  lo && (s.z(`SF ${lo[0]}: Loyalität`, `+${lo[1]}`), (l += lo[1]));
  let p = Math.min(3, i.bez);
  (p && s.z(`AsP-Bezahlung`, `+` + p),
    l && s.z(`ZfP* aus der Anrufung`, `+` + l),
    r.typ === 2 &&
      P(e, `Elementarist`) &&
      (s.z(`SF Elementarist: Kontrollprobe`, `+3`), (l += 3)));
  // 1.101: Affinität erleichtert die Probe, das Wesen zum Dienst zu bewegen, um 3 (WdH S. 246)
  let aff = { 1: `Affinität zu Dämonen`, 2: `Affinität zu Elementaren`, 3: `Affinität zu Geistern` }[r.typ];
  aff && e.vn?.[aff] && (s.z(`VN ${aff} (WdH S. 246)`, `+3`), (l += 3));
  let m =
      c -
      i.schwierigkeit +
      u -
      (r.ausr + r.faeh) -
      d -
      f -
      i.blut -
      i.gesin -
      i.dauer -
      i.verst +
      p +
      l,
    h = Y(20, a);
  (s.z(`= Zielwert`, m), s.z(`Wurf (W20)`, h));
  let g = h !== 20 && h <= m,
    _ =
      `Kontrollprobe ${n}: ${g ? `GELUNGEN` : `MISSLUNGEN`} (Wurf ${h} gegen ${m})${h === 20 ? ` – 20: Patzer (Kontrollwurf wie bei einem Attackepatzer, WdZ S. 178)` : ``}` +
      (g
        ? ` – der Dienst wird ausgeführt; danach bezahlen (AsP)`
        : ` – Dienst wird nicht ausgeführt; negative Folgen möglich (Angriff, Loyalität sinkt)`);
  return {
    titel: `Kontrollprobe: ${n}`,
    ok: g,
    text: _,
    wuerfel: [
      {
        w: h,
      },
    ],
    schritte: s.schritte,
  };
}
var Za = [
  {
    id: 1,
    name: `Veränderte Technik (je Komponente +4, Verzicht +8)`,
    je: () => 4,
    weg: !0,
  },
  {
    id: 2,
    name: `Verfeinerte Technik (je +8)`,
    je: () => 8,
  },
  {
    id: 3,
    name: `Verlängerte Zauberdauer (je +AF)`,
    je: (e) => e,
  },
  {
    id: 4,
    name: `Verkürzte Zauberdauer (je AF+4)`,
    je: (e) => e + 4,
  },
  {
    id: 5,
    name: `Zauberwirkung erzwingen (je Bonuspunkt +6, +8 pauschal)`,
    je: () => 6,
  },
  {
    id: 6,
    name: `Astralenergie einsparen (je 10 %: AF+6)`,
    je: (e) => e + 6,
  },
  {
    id: 7,
    name: `Zauber in Selbstanwendung (+8)`,
    fix: 8,
    je: () => 0,
  },
  {
    id: 8,
    name: `Zauber auf freiwillige Einzelperson (+12)`,
    fix: 12,
    je: () => 0,
  },
  {
    id: 9,
    name: `Reichweite vergrößern (je +8)`,
    je: () => 8,
  },
  {
    id: 10,
    name: `Reichweite verkleinern (je +4)`,
    je: () => 4,
  },
  {
    id: 11,
    name: `Wirkungsdauer verdoppeln (je +10)`,
    je: () => 10,
  },
  {
    id: 12,
    name: `Feste Wirkungsdauer (+14)`,
    fix: 14,
    je: () => 0,
  },
  {
    id: 13,
    name: `Wirkungsdauer verringern (je +6)`,
    je: () => 6,
  },
];
function Qa(e) {
  let t = rn.spalten.indexOf(e.trim().toUpperCase()) + 1;
  return t <= 1 ? 1 : ([1, 1, 2, 3, 4, 5, 8, 10, 20][t - 1] ?? 1);
}
var $a = (e = ``) => ({
  zauber: e,
  gross: !1,
  grossZuschlag: 15,
  klein: 1,
  anzahl: 1,
  weglassen: !1,
  spontan: !0,
  metamagie: !1,
  spezZW: !1,
  merkmale: 1,
  hauszauber: !1,
  begabung: !1,
  bedingungen: 0,
});
function eo(e, t) {
  let n = Qa(zauberDaten.get(t.zauber)?.spalte ?? ``),
    r = [],
    i = ``,
    a,
    o;
  if (t.gross)
    (P(e, `Matrixverständnis`) ||
      (i = `Große Modifikationen erfordern die SF Matrixverständnis.`),
      (a = t.grossZuschlag),
      (o = `Große Modifikation`));
  else {
    let e = Za.find((e) => e.id === t.klein),
      r = Math.max(1, t.anzahl);
    ((a = e.fix
      ? e.fix
      : e.id === 1
        ? 4 + (t.weglassen ? 8 : 4) * r
        : e.id === 5
          ? 8 + 6 * r
          : 4 + e.je(n) * r),
      t.spontan || (a += 8),
      (o = `Kleine Modifikation: ${e.name.replace(/ \(.*\)$/, ``)}${t.spontan ? `` : ` (nicht spontan durchführbar +8)`}`));
  }
  (r.push([o, mitVorzeichen(a)]),
    P(e, `Matrixverständnis`) &&
      (r.push([`Matrixverständnis`, `−2`]), (a -= 2)),
    t.metamagie && (r.push([`Merkmalskenntnis Metamagie`, `−1`]), --a),
    t.spezZW && (r.push([`Spezialisierung Zauberwerkstatt`, `−2`]), (a -= 2)),
    t.merkmale > 1 &&
      (r.push([
        `weitere Merkmalskenntnisse`,
        mitVorzeichen(-2 * (t.merkmale - 1)),
      ]),
      (a -= 2 * (t.merkmale - 1))),
    t.hauszauber && (r.push([`Hauszauber`, `−2`]), (a -= 2)),
    t.begabung && (r.push([`Begabung`, `−2`]), (a -= 2)),
    t.bedingungen &&
      (r.push([`Bedingungen`, mitVorzeichen(t.bedingungen)]),
      (a += t.bedingungen)),
    P(e, `Matrixkontrolle`) &&
      ((a = runden(a / 2)),
      r.push([`Matrixkontrolle: halbiert`, String(a)])),
    a < 1 && (a = 1));
  let s = t.gross
      ? Math.max(2, runden(a / 2))
      : Math.max(1, runden(a / 4)),
    c = n * (t.gross ? 40 : 20);
  return (
    r.push(
      [`= Gesamtzuschlag`, String(a)],
      [`Schritte`, String(s)],
      [
        `Proben je Monat: je 2 auf Magiekunde und ${t.zauber}`,
        `+` + runden(a / 2),
      ],
      [`AP für den neuen Zauber`, String(c)],
    ),
    {
      w: {
        zauber: t.zauber,
        art: t.gross ? `groß` : `klein`,
        zuschlag: a,
        schritte: s,
        schritt: 0,
        tap: 0,
        zfp: 0,
        monate: 0,
        kosten: 0,
        ap: c,
      },
      schritte: r,
      fehler: i,
    }
  );
}
var no = (e) => e.replace(`Punkte übrig`, `TaP*`);
function io(e, t) {
  let n = [Math.max(0, e), ...t.map((e) => Math.max(0, Math.round(e)))].sort(
      (e, t) => t - e,
    ),
    r = new RechenSchritte(),
    i = 0;
  return (
    n.forEach((e, t) => {
      if (e > 0) {
        let n = Math.floor(e / (t + 1));
        (r.z(t === 0 ? `Vorarbeiter` : `${t}. Mitarbeiter (1/${t + 1})`, n),
          (i += n));
      }
    }),
    r.z(`= TaP* gesamt`, i),
    {
      summe: i,
      schritte: r.schritte,
    }
  );
}
function co(e, t) {
  let n = e.talente[t]?.taw ?? 0;
  if (n < 10)
    throw Error(`Sich Zeit lassen ist erst ab TaW 10 möglich (WdS S. 16).`);
  let r = Math.max(1, n - 10);
  return {
    titel: `${t} – Sich Zeit lassen`,
    ok: !0,
    punkte: r,
    wuerfel: [],
    schritte: [
      {
        text: `TaW`,
        wert: String(n),
      },
      {
        text: `= TaP* (TaW − 10, mindestens 1)`,
        wert: String(r),
      },
    ],
    text: `${t} – Sich Zeit lassen (doppelte Zeit): gelungen mit ${r} TaP*, ohne Wurf`,
  };
}

// 1.97: Wirkung nach gelungener Probe – rechnet ZfP*/LkP*-Angaben aus und würfelt Schaden oder Heilung (LC, WdG)
var ELEMENT_NEBEN = {
  // LC S. 123: elementare Sekundärschäden je angerichteter TP
  Feuer: (tp) => `Feuer: RS des Opfers sinkt um ${Math.floor(tp / 10)} (je 10 TP 1, BE bleibt); Brennbares kann entflammen.`,
  Eis: (tp) => `Eis: ${anz(Math.floor(tp / 10), `Punkt`, `Punkte`)} Erschöpfung (je 10 TP 1); BF hölzerner Waffen/Schilde +10, metallener +2 für ${tp} KR.`,
  Erz: (tp) => `Erz: Angriff zum Niederwerfen (KK-Probe +${Math.floor(tp / 5)}); mehr SP als KO/2−2 = 1 Wunde, mehr als KO−2 = 2 Wunden.`,
  Luft: (tp) => `Luft: Niederwerfen (KK-Probe +${Math.floor(tp / 10)}; misslungen: ${Math.floor(tp / 10)} Schritt weggeschleudert); ${Math.floor(tp / 10)} Erschöpfung.`,
  Wasser: (tp) => `Wasser: Niederwerfen (KK-Probe +${Math.floor(tp / 10)}) und KO-Probe +${Math.floor(tp / 10)}: misslungen ZfP* KR kampfunfähig, ebenso viele AuP wie LeP verloren.`,
  Humus: (tp) => `Humus: je 10 TP 1 Eigenschaftspunkt (Meisterentscheid) für ZfP* SR – hier ${Math.floor(tp / 10)}.`,
};
var FAXIUS = { 'Ignifaxius Flammenstrahl': `Feuer`, Frigifaxius: `Eis`, Archofaxius: `Erz`, Orcanofaxius: `Luft`, Aquafaxius: `Wasser`, Humofaxius: `Humus` },
  SPHAERO = { 'Ignisphaero Feuerball': `Feuer`, Frigosphaero: `Eis`, Archosphaero: `Erz`, Orkanosphaero: `Luft`, Aquasphaero: `Wasser`, Humosphaero: `Humus` };
var WIRKUNG_SONDER = {
  // LC S. 122: Würfelanzahl vor der Probe ansagen (höchstens ZfW), TP = Summe, Kosten = TP in AsP
  ...Object.fromEntries(Object.entries(FAXIUS).map(([n, el]) => [n, { anzahl: !0, element: el, kosten: { asp: `TP` }, text: (k) => `Schaden ${k}W6 TP (Rüstungsschutz zählt).` }])),
  // LC S. 124: 5W6+ZfP*/2 TP bis 1 Schritt vom Zentrum, je weiterem Schritt −1 und der niedrigste Würfel
  ...Object.fromEntries(Object.entries(SPHAERO).map(([n, el]) => [n, { sphaero: !0, element: el, kosten: { asp: 21, lep: `1W6`, ersch: 1 }, text: () => `Schaden 5W6+ZfP*/2 TP für alle bis 1 Schritt vom Zentrum; RS wird abgezogen.` }])),
  // LC S. 296: 2W6+ZfP* TP, Kosten = angerichtete TP
  'Zorn der Elemente': { kosten: { asp: `TP` }, text: () => `Schaden 2W6+ZfP* TP (Rüstungsschutz zählt). Ausweichen und Schildparade +12, dazu die Nebenwirkung des gewählten Elements.` },
  // LC S. 91: 1 AsP je SP
  'Fulminictus Donnerkeil': { kosten: { asp: `SP` } },
  // LC S. 149: 1W20+5 SP (+ RS metallischer Rüstungsteile), Kosten W20 AsP (eigener Wurf)
  'Kulminatio Kugelblitz': { kosten: { asp: `1W20` }, text: () => `Holt der Kugelblitz das Opfer ein: Schaden 1W20+5 SP, dazu so viele SP wie der RS seiner Metallrüstung.` },
  // LC S. 113: je eingesetztem AsP 1 SP, höchstens ZfW AsP; Treffer per Fernkampfangriff (W20 auf FK-Basis +10, erschwert um RS)
  Hexengalle: { anzahl: !0, einsatz: (zfw) => `Eingesetzte AsP (höchstens ZfW ${zfw}):`, knopf: `Übernehmen`, kosten: { asp: `SP` },
    schadenFix: (k) => ({ wert: k, art: `SP`, ausdruck: `${k} AsP` }),
    text: (k) => `Trifft die Spucke (Fernkampfangriff auf FK-Basis +10, um RS erschwert; Ausweichen um ZfP* erschwert): Schaden ${k} SP. Das Opfer legt eine KO-Probe +${k} ab, misslungen: 5 KR Würgen und Erbrechen.` },
  // LC S. 134: 13 AsP (Bor: 1W20 AsP bzw. 1W20/2 LeP); Schadenswürfel bei jeder Berührung neu
  'Iribaars Hand': { text: () => `Je Berührung (waffenlose AT, ZfP* KR lang): Opfer verliert 1W20 AP (bei 20 sinkt ein zufälliger TaW um 1). Gelingt ihm eine Selbstbeherrschungs-Probe +ZfP*, verliert es stattdessen ebenso viele AuP – mehr als KO AuP = 1 Wunde. Bei jeder Berührung neu würfeln.` },
  // LC S. 232: 3 AsP je Stunde (vorher festlegen), je Stunde ZfP*/2 LeP
  'Schwarz und Rot': { anzahl: !0, start: 1, max: () => 99, einsatz: () => `Wirkungsdauer in Stunden (vorher festgelegt, 3 AsP je Stunde):`, knopf: `Übernehmen`, kosten: { asp: (wk) => 3 * wk.anzahl },
    text: (k) => `Das Opfer verliert ${anz(k, `Stunde`, `Stunden`)} lang je Stunde ZfP*/2 LeP und insgesamt ZfP*/2 Punkte auf KO, KK, GE, FF (stündlich in dieser Reihenfolge verteilt); danach 1 SR bewusstlos. Fällt eine Eigenschaft auf 0, sinkt sie dauerhaft um 1.` },
  // LC S. 258: 11 AsP (Bor: 1W20 AsP bzw. 1W20/2 LeP)
  'Tlalucs Odem Pestgestank': { text: () => `Alle in der Wolke (Kegel bis 7 Schritt): ZfP* SP(A), misslungene KO-Probe: 1W6 SR bewusstlos. Der Beschwörer selbst: 1W6 SP(A) und CH −2 für eine Stunde.` },
};
/** 1.159: Dauer aus dem Katalog mit eingesetzten Werten; null, wenn sie erst gewählt wird */
const katalogDauer = (name, { p = 0, w = 0 } = {}) => { let d = EFFEKT_KATALOG[name]?.dauer; return d && !/\bx\b/.test(d.split(` `)[0]) ? katalogEffekt(name, { p, w }).dauer : null; };
/** Höchstzahl der Würfel oder eingesetzten AsP; 0 = nicht wählbar */
const wirkungAnzahlMax = (name, w) => { let s = WIRKUNG_SONDER[name]; return s?.anzahl && !s.max ? Math.max(1, w) : 0; };
/** Kosten, die erst mit dem Schaden feststehen, für misslungene Proben: gewürfelt wie bei 0 ZfP* */
function kostenOhneErfolg(name, w, anzahl = null, rnd = Math.random) {
  if (!WIRKUNG_SONDER[name]?.kosten) return null;
  let wk = wirkungAuswerten(zauberDaten.get(name)?.wirkung ?? ``, { k: `ZfP*`, p: 0, w, anzahl, name }, rnd);
  wk.name = name;
  return kostenAuswerten(zauberDaten.get(name)?.kosten, wk, rnd)?.asp ?? null;
}
/** 1.160: Kosten, wenn der Zauber mehrere Opfer trifft (Liber Cantiones, Variante „mehrere Personen“): `fix` + `je` Opfer; `doppelt`: Erschwernis doppelte Anzahl */
const MEHRERE = {
  Alpgestalt: { je: 5 }, 'Band und Fessel': { je: 7 }, Bannbaladin: { je: 6, doppelt: !0 }, 'Blitz dich find': { je: 3 }, 'Böser Blick': { je: 6 },
  'Corpofesso Gliederschmerz': { je: 6 }, 'Corpofrigo Kälteschock': { je: 7 }, 'Hilfreiche Tatze, rettende Schwinge': { je: 6, plus: `GW aller Tiere zusammen`, plusText: `GW`, wort: `Tiere`, eins: { fix: 3 }, }, 'Horriphobus Schreckgestalt': { je: 6 }, 'Juckreiz, dämlicher!': { je: 3, doppelt: !0 },
  Koboldgeschenk: { je: 3, doppelt: !0 }, 'Krabbelnder Schrecken': { je: 12 }, Lachkrampf: { je: 4, doppelt: !0 }, 'Langer Lulatsch': { fix: 8, je: 2, doppelt: !0, mal: `Wirkungsdauer in SR`, text: `Spielrunden` },
  'Levthans Feuer': { fix: 3, je: 4 }, Nackedei: { je: 4, plus: `RS aller Opfer zusammen` }, 'Paralysis starr wie Stein': { je: 9 }, 'Plumbumbarum schwerer Arm': { fix: 4, je: 2, immer: !0, sch: { fix: 3, je: 1 } },
  Schabernack: { je: 3, doppelt: !0 }, 'Schelmenlaune': { fix: 6, je: 2, immer: !0, sch: { fix: 4, je: 1 } }, Schelmenrausch: { doppelt: !0 }, 'Schwarz und Rot': { je: 2, stunden: !0, text: `Stunden` },
  'Schwarzer Schrecken': { je: 8 }, 'Seidenzunge Elfenwort': { fix: 3, je: 3 }, 'Somnigravis tiefer Schlaf': { je: 6 }, 'Transversalis Teleport': { je: 7, jeZahl: 2, plus: `Entfernung in Meilen`, wort: `Personen`, eins: { fix: 10, jeZahl: 1 } }, 'Visibili Vanitar': { je: 4, mal: `Wirkungsdauer in SR`, text: `Spielrunden`, wort: `Personen` }, 'Zunge lähmen': { je: 5 }, Zwingtanz: { je: 6 },
};
/** Kosten für n Opfer oder null, wenn die Grundkosten gelten bzw. das Buch nichts nennt. `zahl`: Dauer oder RS-Summe, wo das Buch danach fragt; `sch`: schelmische Repräsentation mit eigenen Kosten (`fest`) */
function kostenMehrere(name, n, { stunden = 1, zahl = null, sch = !1 } = {}) {
  let m = MEHRERE[name];
  if (!m?.je || (n < 2 && !m.immer && !m.eins)) return null;
  if (m.eins && (n < 2 || m.jeZahl)) {
    // eine Person oder mehrere mit Entfernung: Preis hängt an `zahl` (Meilen, GW)
    let q = n < 2 ? m.eins : { fix: 7, jeZahl: 2 }, z = Math.max(0, zahl ?? 0), je = q.fix + (q.jeZahl ?? 1) * z, k = Math.max(1, n);
    return { asp: k * je, fest: !1, text: `${k > 1 ? `${k} × (` : ``}${q.fix} + ${q.jeZahl > 1 ? `${q.jeZahl} × ` : ``}${z}${k > 1 ? `)` : ``} AsP` };
  }
  let fest = sch && !!m.sch,
    q = fest ? { ...m, ...m.sch } : m,
    mal = q.stunden ? Math.max(1, stunden) : q.mal ? Math.max(1, zahl ?? 1) : 1,
    plus = q.plus ? Math.max(0, zahl ?? 0) : 0,
    k = Math.max(1, n);
  return { asp: (q.fix ?? 0) + k * q.je * mal + plus, fest, text: `${q.fix ? `${q.fix} + ` : ``}${k} × ${q.je}${mal > 1 || q.mal || q.stunden ? ` × ${mal} ${q.text}` : ``}${q.plus ? ` + ${plus} (${q.plusText ?? `RS`})` : ``} AsP` };
}
/** Wonach die Kosten bei mehreren Opfern noch fragen */
const mehrereWort = (name) => MEHRERE[name]?.wort ?? null, mehrereEins = (name) => !!MEHRERE[name]?.eins;
const mehrereFrage = (name) => MEHRERE[name]?.mal ?? MEHRERE[name]?.plus ?? null;
const festeKosten = (name) => { let a = WIRKUNG_SONDER[name]?.kosten?.asp; return typeof a === `number` ? a : null; };
// Kosten nach gelungener Probe: AsP (Zahl, Würfel oder gleich dem Schaden), LeP, Erschöpfung
function kostenAuswerten(text, wk, rnd = Math.random) {
  let s = WIRKUNG_SONDER[wk.name]?.kosten, roh = String(text ?? ``), schaden = wk.schaden.reduce((a, x) => a + x.wert, 0),
    wurf = (f) => { let r = wirkungAuswerten(f, {}, rnd).teile.find((x) => x.expr); return r ? { v: r.wert, w: r.wuerfel } : { v: Number(f) || 0, w: [] }; },
    erg = { asp: null, lep: 0, ersch: 0, zeilen: [] };
  if (!s) {
    if (/^\s*(TP|SP)\b/.test(roh)) s = { asp: `TP` };
    else {
      roh = roh.replace(/\([^)]*\)/g, ``);
      let m = roh.match(/^\s*(\d*W\d+(?:\+\d+)?|\d+)/), lep = roh.match(/(\d*W\d+(?:\+\d+)?|\d+)\s*LeP/), er = roh.match(/(\d+)\s*Erschöpfung/);
      m && (s = { asp: /W/.test(m[1]) ? m[1] : Number(m[1]), lep: lep?.[1], ersch: er ? Number(er[1]) : 0 });
    }
  }
  if (!s) return null;
  if (typeof s.asp === `function`) (erg.asp = s.asp(wk)), erg.zeilen.push(`${erg.asp} AsP`);
  else if (s.asp === `TP` || s.asp === `SP`) (erg.asp = schaden), erg.zeilen.push(`${schaden} AsP (1 AsP je ${s.asp})`);
  else if (typeof s.asp === `string`) { let r = wurf(s.asp); (erg.asp = r.v), erg.zeilen.push(`${r.v} AsP (${s.asp}: ${r.w.join(`+`) || r.v})`); }
  else (erg.asp = s.asp), erg.zeilen.push(`${s.asp} AsP`);
  if (s.lep) { let r = typeof s.lep === `string` ? wurf(s.lep) : { v: Number(s.lep), w: [] }; (erg.lep = r.v), erg.zeilen.push(`${r.v} LeP (${s.lep}${r.w.length ? `: ${r.w.join(`+`)}` : ``})`); }
  s.ersch && ((erg.ersch = s.ersch), erg.zeilen.push(`${s.ersch} Erschöpfung`));
  return erg;
}
var W_ATOM = String.raw`(?:\d+\s?[×x]\s?)?(?:\d*W\d+|ZfP\*|LkP\*|ZfW|LkW)(?:\s?[×x]\s?\d+)?(?:\/\d+)?`,
  W_AUSDRUCK = new RegExp(`${W_ATOM}(?:\\s?[+−-]\\s?(?:${W_ATOM}|\\d+(?![\\d,.]|\\s?(?:Schritt|KR|SR|Stunde|Tag|Woche|Meile))))*`, `g`),
  W_ZIEL = { MU: `MU`, KL: `KL`, IN: `IN`, CH: `CH`, FF: `FF`, GE: `GE`, KO: `KO`, KK: `KK`, AT: `at`, PA: `pa`, FK: `fk`, INI: `ini`, MR: `mr`, GS: `gs` };
// 1.105: Wirkung eines Zaubers/einer Liturgie auf Werte aus dem Katalog berechnen
function effektFormel(f, { p = 0, w = 0, x = 0, y = 0 } = {}) {
  let t = String(f).replace(/\bp\b/g, `(${p})`).replace(/\bw\b/g, `(${w})`).replace(/\bx\b/g, `(${x})`).replace(/\by\b/g, `(${y})`);
  // 1.106: ab(…) = abrunden, auf(…) = aufrunden
  let roh = t.replace(/\bab\(/g, `(`).replace(/\bauf\(/g, `(`);
  if (!/^[\d\s()+\-*/.]+$/.test(roh)) return 0;
  let v = Function(`return (${t.replace(/\bab\(/g, `Math.floor(`).replace(/\bauf\(/g, `Math.ceil(`)})`)();
  return Math.round(v + 1e-9 * Math.sign(v));
}
function katalogEffekt(name, { p = 0, w = 0, x = 0, y = 0, eig = ``, tal = ``, taw = 0 } = {}) {
  let k = EFFEKT_KATALOG[name];
  if (!k) return null;
  let mods = {};
  for (let [key, f] of Object.entries(k.mods ?? {})) {
    let kk = key === `@eig` ? eig : key;
    if (!kk) continue;
    let v = effektFormel(f, { p, w, x, y });
    if (/@tal$/.test(key)) {
      if (!tal) continue;
      // höchstens Verdopplung des Talentwerts
      k.deckel && (v = Math.min(v, Math.max(0, taw)));
      let vor = key.slice(0, -4), ziele = tal === `beide` ? k.talWahl.filter((n) => n !== `beide`) : [tal];
      tal === `beide` && (v = Math.floor(v / 2));
      v && ziele.forEach((n) => (mods[vor + n] = v));
      continue;
    }
    v && (mods[kk] = (mods[kk] ?? 0) + v);
  }
  return {
    name: name + (k.nameZusatz ?? ``),
    mods,
    x2: k.x2 ?? [],
    halb: k.halb ?? [],
    heil: k.heil ?? null,
    begleiter: k.begleiter ?? null,
    sf: k.sf ?? [],
    flags: k.flags ?? [],
    rsSetzen: k.rsSetzen ?? 0,
    hinweis: k.hinweis ?? ``,
    ziel: k.ziel ?? `selbst`,
    dauer: k.dauer ? Math.max(1, effektFormel(k.dauer.split(` `)[0], { p, w, x })) + ` ` + k.dauer.split(` `).slice(1).join(` `) : null,
    wahl: k.wahl ?? null,
    zahl2: k.zahl2 ?? null,
    talWahl: k.talWahl ?? null,
    ersetzt: !!k.ersetzt,
    maxWahl: k.wahl?.max ? Math.max(0, Math.floor(effektFormel(k.wahl.max.replace(`/`, `/`), { p, w, x: 0 }) + 0)) : null,
    kostenText: k.kostenText ?? ``,
  };
}
function effektText(x) {
  let t = [], namen = { bfH: `BF Holz`, bfM: `BF Metall`, at: `AT`, pa: `PA`, fk: `FK`, ini: `INI`, mr: `MR`, gs: `GS`, aw: `Ausweichen`, tp: `Nahkampf-TP`, rs: `RS`, ws: `Wundschwelle`, be: `BE`, probe: `alle Proben`, talent: `Talentproben`, zauber: `Zauberproben`, aup: `AuP`, gat: `Gegner-AT`, gfk: `Gegner-FK` };
  for (let [k, v] of Object.entries(x.mods ?? {})) t.push(`${k.startsWith(`t:`) ? k.slice(2) : k.startsWith(`taw:`) ? `TaW ${k.slice(4)}` : (namen[k] ?? k)} ${v > 0 ? `+` : `−`}${Math.abs(v)}`);
  x.x2?.includes(`gs`) && t.push(`GS ×2`);
  x.halb?.includes(`gs`) && t.push(`GS halbiert`);
  x.halb?.includes(`MU`) && t.push(`MU halbiert`);
  x.x2?.includes(`ini`) && t.push(`INI-Basis ×2`);
  x.rsSetzen && t.push(`RS ${x.rsSetzen}, BE 0`);
  x.sf?.length && t.push(`SF ${x.sf.join(`, `)}`);
  x.flags?.includes(`keineLePMali`) && t.push(`keine Abzüge durch niedrige LeP`);
  x.flags?.includes(`keineWundMali`) && t.push(`keine Wundabzüge`);
  return t.join(`, `);
}
function wirkungAuswerten(text, { k = `ZfP*`, p = 0, w = 0, anzahl = null, name = `` } = {}, rnd = Math.random) {
  let sonder = WIRKUNG_SONDER[name];
  let anz = sonder?.anzahl ? Math.max(1, Math.min(sonder.max ? sonder.max(w) : w || 1, anzahl ?? sonder.start ?? w ?? 1)) : null;
  sonder?.anzahl ? (text = sonder.text(anz)) : sonder?.text && (text = sonder.text());
  let teile = [],
    schaden = [],
    schritte = [],
    pos = 0,
    wert1 = (a) => {
      let m = a.replace(/\s/g, ``).match(/^(?:(\d+)[×x])?(\d*W\d+|ZfP\*|LkP\*|ZfW|LkW)(?:[×x](\d+))?(?:\/(\d+))?$/);
      if (!m) return { v: Number(a) || 0, w: [] };
      let f = Number(m[1] || 1) * Number(m[3] || 1), d = Number(m[4] || 1), basis, wu = [];
      if (/W/.test(m[2]) && !/^(ZfW|LkW)$/.test(m[2])) {
        let [n, s] = m[2].split(`W`).map((x, i) => (x === `` ? (i ? 6 : 1) : Number(x)));
        for (let i = 0; i < n; i++) wu.push(Y(s, rnd));
        basis = wu.reduce((x, y) => x + y, 0);
      } else basis = /P\*/.test(m[2]) ? p : w;
      return { v: runden((basis * f) / d), w: wu };
    };
  for (let m of String(text ?? ``).matchAll(W_AUSDRUCK)) {
    let ausdruck = m[0].trim();
    if (!/W\d|P\*|ZfW|LkW/.test(ausdruck)) continue;
    m.index > pos && teile.push({ t: text.slice(pos, m.index) });
    let summe = 0, detail = [], alleW = [];
    for (let [, vz, atom] of ausdruck.replace(/−/g, `-`).matchAll(/([+-]?)\s?([^+-]+)/g)) {
      let r = wert1(atom.trim());
      summe += vz === `-` ? -r.v : r.v;
      alleW.push(...r.w);
      detail.push(`${vz === `-` ? `−` : detail.length ? `+` : ``}${r.w.length ? `(${r.w.join(`+`)})` : r.v}`);
    }
    let nach = text.slice(m.index + m[0].length, m.index + m[0].length + 14),
      vor = text.slice(Math.max(0, m.index - 12), m.index),
      art = (nach.match(/^\s*(TP\(A\)|SP\(A\)|TP|SP|LeP|AuP|AsP|KaP)/) ?? [])[1] ?? (/Schaden\s*$/.test(vor) ? `SP` : void 0);
    art && schaden.push({ wert: summe, art, ausdruck });
    schritte.push([`${ausdruck}${alleW.length ? ` (Würfel: ${alleW.join(`, `)})` : ``}`, `${detail.join(` `)} = ${summe}`]);
    teile.push({ expr: ausdruck, wert: summe, wuerfel: alleW, art });
    pos = m.index + m[0].length;
  }
  pos < String(text ?? ``).length && teile.push({ t: String(text).slice(pos) });
  // Boni auf eigene Werte (nur bei „Bonus:“) – für „Als Effekt starten“
  let mods = {};
  if (/^Bonus:/.test(text ?? ``)) {
    let roh = teile.map((x) => (x.t ?? ` ${x.wert}`)).join(``);
    for (let [, ziel, vz, zahl] of roh.matchAll(/\b(MU|KL|IN|CH|FF|GE|KO|KK|AT|PA|FK|INI|MR|GS)(?:-Basis)?\s*([+−-])\s*(\d+)/g))
      W_ZIEL[ziel] && (mods[W_ZIEL[ziel]] = (vz === `+` ? 1 : -1) * Number(zahl));
  }
  sonder?.schadenFix && (schaden = [sonder.schadenFix(anz)]);
  // 1.105: Katalog-Wirkung ersetzt die aus dem Text gelesenen Boni
  EFFEKT_KATALOG[name] && (mods = katalogEffekt(name, { p, w }).mods);
  let erg = { teile, schaden, schritte, mods, k, p, wert: w, sonder: sonder ?? null, name, anzahl: anz, katalog: !!EFFEKT_KATALOG[name] };
  // Kugeln: Schaden nach Abstand vom Zentrum (je Schritt über 1: −1 und der niedrigste Würfel)
  if (sonder?.sphaero) {
    let t = teile.find((x) => x.wuerfel?.length), wue = [...(t?.wuerfel ?? [])].sort((a, b) => a - b), rest = (t?.wert ?? 0) - wue.reduce((a, b) => a + b, 0);
    erg.abstand = [0, 1, 2, 3, 4].map((k) => ({ schritt: k + 1, tp: Math.max(0, wue.slice(k).reduce((a, b) => a + b, 0) + rest - k) }));
  }
  sonder?.element && erg.schaden.length && (erg.neben = ELEMENT_NEBEN[sonder.element](erg.schaden[0].wert));
  return erg;
}

export {
  kostenRep,
  katalogEffekt,
  effektText,
  katalogDauer,
  wirkungAnzahlMax,
  kostenOhneErfolg,
  festeKosten,
  kostenMehrere,
  mehrereFrage, mehrereWort, mehrereEins,
  effektFormel,
  kostenAuswerten,
  ELEMENT_NEBEN,
  WIRKUNG_SONDER,
  wirkungAuswerten,
  wa,
  Ta,
  Ea,
  Da,
  Oa,
  ka,
  Aa,
  ja,
  Ma,
  Na,
  Pa,
  Ia,
  La,
  za,
  Ba,
  Va,
  Ha,
  Ua,
  Wa,
  Ga,
  Ka,
  qa,
  Ya,
  Xa,
  Za,
  Qa,
  $a,
  eo,
  no,
  io,
  co,
};
