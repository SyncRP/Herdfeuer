// Herdfeuer – Rechenkern: kampf (seit 1.93.3 aus app.js ausgelagert)
import { anz } from './text.js';
import { rauschSperre, reiterSperre, reiterZone, reitet, zweihaendig } from './reiter.js';
import { Mn, P, _n, berechneWerte, jn, kn, regelAn, sfDaten, vnWirkungS, effektiveBE, runden } from './werte.js';
import { RechenSchritte, Y, mitVorzeichen } from './proben.js';
import { ARSENAL_DATEN } from '../daten/arsenal.js';
import { aktionBuchen, aktionenLeeren, freieAktionen, handlungBuchen, langBeginnen, langWeiter, nAktionen, aktionNehmen } from './aktionen.js';
import { ZONEN_WAHL, ZONEN_ZUSCHLAG, aufspalten, falscheHand, schildHindert, manoeverSperre, umwandelnFrei, zonenAbwehr } from './manoever.js';

var Wr = (e, t) =>
    P(e, `Waffenmeister`) &&
    !!e.kampf.wms.waffe.trim() &&
    [e.kampf.wms.waffe, ...(e.kampf.wms.waffen ?? [])].some((w) => w && t.toLowerCase().includes(w.trim().toLowerCase())),
  Gr = [`Dolche`, `Kettenstäbe`, `Kettenwaffen`, `Peitsche`, `Zweihandflegel`],
  Kr = (e, t) => regelAn(e, `PersWaffe`) && !!t.pers && !Gr.includes(t.talent),
  qr = (e) => 5 * [e.pers?.at, e.pers?.pa, e.pers?.ini].filter(Boolean).length,
  Jr = (e) => (e === null ? 0 : e > 40 ? 3 : e > 30 ? 2 : +(e > 20)),
  Yr = [`Diskus`, `Wurfbeile`, `Wurfmesser`, `Wurfspeere`];
function Xr(e, t, n) {
  let r = Mn.find((t) => t[0] === e.kampf.fkm.pferd) ?? Mn[0],
    i = {
      z: 0,
      reiten: null,
      grund: ``,
      schritte: [],
    };
  if (!regelAn(e, `FKPferd`) || r[1] === 0) return i;
  let a = Yr.includes(t),
    o = P(e, `Berittener Schütze`);
  if (/langbogen|stabschleuder|arbalone/i.test(n))
    return (
      (i.grund = `Langbogen, Stabschleuder und Arbalone können nicht vom Pferderücken aus eingesetzt werden (WdS S. 98).`),
      i
    );
  if (r[1] === 99)
    return ((i.grund = `Schießen im Trab ist nicht möglich (WdS S. 98).`), i);
  if ((t === `Blasrohr` || t === `Diskus`) && r[0] !== `Reittier steht`)
    return (
      (i.grund = `Blasrohr und Diskus nur von einem stehenden Reittier aus (WdS S. 98).`),
      i
    );
  let s =
    r[0] === `Reittier steht` && (t === `Armbrust` || t === `Belagerungswaffen`)
      ? 0
      : r[1];
  if (
    (i.schritte.push([
      `Vom Pferderücken: ${r[0]}${s === 0 && r[1] ? ` (gilt nicht für Armbrüste)` : ``}`,
      mitVorzeichen(-s),
    ]),
    e.kampf.reittier.sattel ||
      ((s += 4), i.schritte.push([`ohne Sattel und Steigbügel`, `−4`])),
    a && s)
  ) {
    let e = Math.ceil(s / 2);
    (i.schritte.push([`Wurfwaffe: Zuschläge halbiert`, mitVorzeichen(s - e)]),
      (s = e));
  }
  if (o && s) {
    let e = Math.ceil(s / 2);
    (i.schritte.push([
      `SF Berittener Schütze: halbe Zuschläge`,
      mitVorzeichen(s - e),
    ]),
      (s = e));
  }
  return ((i.z = s), (i.reiten = o ? null : a ? 0 : 6), i);
}
// 1.133: eBE der Hauptwaffe geht zur Hälfte (aufgerundet) auch von der Schildparade ab (WdS S. 70)
function schildEBE(e, t, tal) {
  let n = tal ?? e.kampf.nk.find((n) => n.id === e.kampf.waffe)?.talent ?? e.kampf.nk[0]?.talent,
    r = _n.get(n);
  return Math.ceil((r && r.art === `NK` ? effektiveBE(r.be, t.beEff) : t.beEff) / 2);
}
// 1.133: AT- und INI-Modifikator von Schild oder Parierwaffe (WdS S. 70); alte Helden: aus dem Arsenal nachgeschlagen
function nebenMods(e) {
  let k = e.kampf;
  if (!k.neben || k.neben === `keine`) return { at: 0, ini: 0 };
  let n = ARSENAL_DATEN.schilde.find((n) => n.name === k.nebenName);
  let at = k.nebenAT ?? n?.wmAt ?? 0;
  // Parierwaffe: Ihr AT-Modifikator gilt nur für Angriffe mit ihr selbst
  return { at: k.neben === `Schild` ? at : 0, eigenAT: at, ini: k.nebenINI ?? n?.ini ?? 0 };
}
function ei(e, t, tal) {
  return (
    t.paBasis +
    e.kampf.nebenWM -
    schildEBE(e, t, tal) -
    t.wm.schild +
    (P(e, `Schildkampf II`)
      ? 5
      : P(e, `Schildkampf I`)
        ? 3
        : +!!P(e, `Linkhand`)) +
    (P(e, `Waffenmeister (Schild)`) ? 2 : 0) // 1.98.1: WdS S. 191
  );
}
function ti(e, t) {
  return P(e, `Linkhand`)
    ? t +
        e.kampf.nebenWM +
        (P(e, `Parierwaffen II`) ? 2 : P(e, `Parierwaffen I`) ? -1 : -4)
    : null;
}
var ni = (e, t) => Math.max(0, e.indexOf(t));
function ri(e) {
  return e.kampf.ks.hand === `falsche Hand` ? falscheHand(e) : 0;
}
function sichtNK(e, t, notiz) {
  let i = ni(kn.sicht, t.sicht),
    n = [0, 3, 5, 8, 6][i];
  if (i >= 1 && i <= 3) {
    if (vnWirkungS(e, `Nachtblind`)) {
      let m = Math.min(8, 2 * n);
      m !== n && notiz.push(`Nachtblind: Lichtabzug verdoppelt (${n} → ${m})`);
      n = m;
    } else if (vnWirkungS(e, `Nachtsicht`)) {
      let m = Math.min(2, n);
      m !== n && notiz.push(`Nachtsicht: Lichtabzug höchstens 2 (${n} → ${m})`);
      n = m;
    } else if (vnWirkungS(e, `Dämmerungssicht`)) {
      let m = Math.round(n / 2);
      notiz.push(`Dämmerungssicht: Lichtabzug halbiert (${n} → ${m})`);
      n = m;
    }
  }
  // 1.124: SF Blindkampf (WdS S. 73) – Sichtabzüge höchstens 2, auch gegen Unsichtbare; nicht in Distanzklasse P
  if (n > 2 && P(e, `Blindkampf`)) {
    notiz.push(`SF Blindkampf: Sichtabzug höchstens 2 (${n} → 2); gilt nicht in Distanzklasse P`);
    n = 2;
  }
  return n;
}
function wasserNK(e, t, arr, notiz, art) {
  let i = ni(kn.wasser, t.wasser),
    n = arr[i];
  if (n && i >= 1 && i <= 3 && P(e, `Kampf im Wasser`)) {
    let m = Math.round(n / 2);
    notiz.push(`SF Kampf im Wasser: ${art} Wasserabzug halbiert (${n} → ${m})`);
    n = m;
  }
  return n;
}
function ii(e) {
  let t = e.kampf.ks,
    notiz = [],
    n = sichtNK(e, t, notiz),
    wAt = wasserNK(e, t, [0, 0, 2, 4, 6], notiz, `AT`),
    wPa = wasserNK(e, t, [0, 2, 4, 6, 6], notiz, `PA`);
  return {
    notiz,
    at:
      n +
      wAt +
      [0, 6, 2, 2][ni(kn.enge, t.enge)] +
      [0, 1, 3][ni(kn.pos, t.pos)] +
      [0, -1, -3, 2][ni(kn.gegner, t.gegner)] +
      ri(e) +
      [0, -5, -8, -10][ni(kn.ueberr, t.ueberr)] -
      +(t.ueberzahl > 0),
    pa:
      n +
      wPa +
      [0, 2, 0, 2][ni(kn.enge, t.enge)] +
      [0, 1, 3][ni(kn.pos, t.pos)] +
      [0, -3, -5, 4][ni(kn.gegner, t.gegner)] +
      ri(e) +
      (t.ueberzahl < 0 ? Math.min(2, -t.ueberzahl) : 0),
    posPA: [0, 1, 3][ni(kn.pos, t.pos)],
  };
}
var q = class extends Error {};
function ai(e, t, n, r = !1, i = 0) {
  let a = e.kampf.ks;
  if (t === `AW` && a.pos === `liegend`)
    throw new q(
      `Aus liegender Position ist kein Ausweichen möglich (WdS S. 57).`,
    );
  let o = ii(e),
    s = t === `AT` ? o.at : o.pa;
  if ((t === `AW` && (s -= o.posPA), s !== 0)) {
    let e = [];
    for (let n of [
      `sicht`,
      `wasser`,
      `enge`,
      `pos`,
      `gegner`,
      `hand`,
      `ueberr`,
    ])
      [`klar`, `trocken`, `frei`, `stehend`, `Haupthand`, `nein`, ``].includes(
        a[n],
      ) ||
        (t === `AW` && n === `pos`) ||
        e.push(a[n]);
    (a.ueberzahl && e.push(`Überzahl ${mitVorzeichen(a.ueberzahl)}`),
      n.z(`Kampfsituation (${e.join(`, `)})`, mitVorzeichen(-s)));
    for (let t of o.notiz) n.z(t, `eingerechnet`);
  }
  if (
    (t === `AW` &&
      a.pos === `kniend` &&
      (n.z(`Ausweichen aus kniender Position`, `−4`), (s += 4)),
    t === `AW`)
  ) {
    let t = a.ueberzahl < 0 ? -a.ueberzahl : 0;
    if (t >= 3)
      throw new q(
        `Umstellt (4 oder mehr Gegner): Ausweichen ist nicht möglich (WdS S. 67).`,
      );
    if (t > 0) {
      let e = 2 * t - Math.min(2, t);
      ((s += e),
        n.z(
          `Ausweichen: ${anz(t, `zusätzlicher Gegner`, `zusätzliche Gegner`)} (je +2 statt Parade-Regel)`,
          mitVorzeichen(-e),
        ));
    }
    let o = a.dk.trim().charAt(0).toUpperCase();
    (!regelAn(e, `DK`) || i > 0 || a.dk.startsWith(`pas`)) && (o = ``);
    let c = o === `H` ? 4 : o === `N` ? 2 : +(o === `S`);
    (r && (c *= 2),
      c &&
        (n.z(
          `Distanzklasse ${o}${r ? ` (Gezieltes Ausweichen: doppelt)` : ``}`,
          mitVorzeichen(-c),
        ),
        (s += c)));
  }
  return s;
}
function oi(e, t, n, r) {
  if (!regelAn(e, `DK`) || !t) return 0;
  let i = e.kampf.ks.dk;
  if (i.startsWith(`pas`)) return 0;
  let a = `HNSP`.indexOf(i.charAt(0).toUpperCase()) + 1;
  if (a === 0) return 0;
  let o = 0,
    s = 0;
  for (let e = 1; e <= 4; e++)
    t.dk.toUpperCase().includes(`HNSP`[e - 1]) && ((o ||= e), (s = e));
  if (!o) return 0;
  let c = 0;
  if (
    (a > s
      ? (n === `AT` && (c = a - s === 1 ? 6 : 99),
        c === 6 &&
          r.z(
            `Distanzklasse ${i.charAt(0)}: Waffe (${t.dk}) eine Klasse zu kurz`,
            `−6`,
          ))
      : a < o &&
        ((c = o - a === 1 ? 6 : 99),
        c === 6 &&
          r.z(
            `Distanzklasse ${i.charAt(0)}: Waffe (${t.dk}) eine Klasse zu lang`,
            `−6`,
          )),
    c === 99)
  )
    throw new q(
      `In Distanzklasse ${i.charAt(0)} ist mit dieser Waffe (DK ${t.dk}) ${n === `AT` ? `keine Attacke` : `keine Parade`} möglich (WdS S. 59). Distanz ändern: Annähern bzw. Zurückweichen per Attacke (+4, zwei Klassen +8).`,
    );
  return c;
}
function fkSichtKl(e, t, notiz = []) {
  let lab = ({ [`Dunst / Nebel`]: `Dunst (+2)`, [`Dämmerung`]: `Dämmerung (+2)`, [`Mondlicht`]: `Mondlicht (+4)`, [`Sternenlicht`]: `Sternenlicht (+6)`, [`dunkel / unsichtbar`]: `Finsternis (+8)` })[t.sicht] ?? t.sicht,
    i = ni(jn.sicht, lab),
    c = [0, 1, 2, 1, 2, 3, 4, 4][i];
  if (i >= 3 && i <= 6 && c) {
    if (vnWirkungS(e, `Nachtblind`)) {
      let m = Math.min(4, 2 * c);
      m !== c && notiz.push(`Nachtblind: Lichtabzug verdoppelt (${2 * c} → ${2 * m})`);
      c = m;
    } else if (vnWirkungS(e, `Nachtsicht`) || vnWirkungS(e, `Dämmerungssicht`)) {
      let m = Math.min(2.5, c / 2);
      notiz.push(
        `${vnWirkungS(e, `Nachtsicht`) ? `Nachtsicht` : `Dämmerungssicht`}: Lichtabzug halbiert (${2 * c} → ${2 * m})`,
      );
      c = m;
    }
  }
  return c;
}
/** Bonus der Zielaktionen: je zwei +1, Scharf- und Meisterschützen je eine; höchstens 4 (WdS S. 94, 96) */
const zielBonus = (e) => Math.min(4, P(e, `Scharfschütze`) || P(e, `Meisterschütze`) ? e.kampf.fkm.zielen || 0 : Math.floor((e.kampf.fkm.zielen || 0) / 2));
function si(e, notiz = []) {
  let t = e.kampf.fkm,
    g = ni(jn.getuemmel, t.getuemmel ?? jn.getuemmel[0]),
    n =
      ni(jn.gr, t.gr) -
      ni(jn.deck, t.deck) +
      (g ? 0 : [2, 1, 0, -1, -2][ni(jn.bew, t.bew)]) -
      fkSichtKl(e, t, notiz),
    r = P(e, `Scharfschütze`),
    i = P(e, `Meisterschütze`),
    k = g ? (g === 1 ? 2 : 3) * Math.max(1, t.kaempfer ?? 1) : 0,
    w = ni(jn.wasser, t.wasser ?? jn.wasser[0]) ? 3 : 0;
  k && notiz.push(`Kampfgetümmel (${t.kaempfer ?? 1} Kämpfer, ${g === 1 ? `+2` : `+3`} je Kämpfer; kein Bewegungszuschlag): +${k}`);
  w && notiz.push(`Fernkampf unter Wasser: +3`);
  return (
    // 1.94: Schalter „immer günstigste Entfernung“ (Hausregel); 1.98.1: Stufe aus Schritt-Angabe
    [-2, 0, 4, 8, 12][fkEntfIndex(e, notiz)] +
    (n >= 5 ? -2 : 8 - 2 * n) +
    [0, 0, 4, 2][ni(jn.schuss, t.schuss)] +
    (t.schuss === `Schnellschuss` ? (i ? 0 : r ? 1 : 2) : 0) -
    zielBonus(e) +
    k +
    w +
    t.sonst
  );
}
function ci(e, t) {
  let n = /\(([^)]*)\)/.exec(e);
  if (!n) return 0;
  let r = n[1].split(`/`);
  if (t < 1 || t > r.length) return 0;
  let i = Number(
    r[t - 1]
      .toUpperCase()
      .replace(`TP`, ``)
      .replace(`+`, ``)
      .replace(`−`, `-`)
      .trim(),
  );
  return Number.isFinite(i) ? i : 0;
}
function li(e, t, n, r, i) {
  let a = Y(20, r),
    o = [a];
  (n.z(`= Zielwert`, t), n.z(`Wurf (W20)`, a));
  let s = regelAn(e, `Glueck`),
    toll = !i && vnWirkungS(e, `Tollpatsch`);
  if (
    (s &&
      (i || toll) &&
      a === 19 &&
      (n.z(
        toll ? `Nachteil Tollpatsch: Patzergefahr schon bei 19 (WdH S. 271)` : `improvisierte Waffe: Patzergefahr schon bei 19 (WdS S. 115)`,
        `wie 20`,
      ),
      (a = 20)),
    !s && (a === 1 || a === 20))
  )
    return {
      ok: a === 1,
      wu: o,
      typ: 0,
      best: 0,
      text:
        a === 1
          ? `GELUNGEN (eine 1 gelingt immer)`
          : `MISSLUNGEN (eine 20 misslingt immer)`,
    };
  if (a === 1) {
    let e = Y(20, r);
    return (
      o.push(e),
      n.z(`Bestätigungswurf (W20)`, e),
      {
        ok: !0,
        wu: o,
        best: e,
        typ: e <= t ? 2 : 1,
        text:
          e <= t
            ? `GLÜCKLICHER WURF (1, bestätigt mit ${e})`
            : `GELUNGEN (1, nicht bestätigt: ${e})`,
      }
    );
  }
  if (a === 20) {
    let e = Y(20, r);
    (o.push(e), n.z(`Bestätigungswurf (W20)`, e));
    let a = t;
    return (
      i && (n.z(`improvisierte Waffe: Prüfwurf`, `+5`), (a -= 5)),
      {
        ok: !1,
        wu: o,
        best: e,
        typ: e > a ? -1 : -2,
        text:
          e > a
            ? `PATZER! (20, bestätigt mit ${e})`
            : `MISSLUNGEN (20, kein Patzer: ${e})`,
      }
    );
  }
  return (
    n.z(`Rest (Zielwert − Wurf)`, t - a),
    {
      ok: a <= t,
      wu: o,
      typ: 0,
      best: 0,
      text: `${a <= t ? `GELUNGEN` : `MISSLUNGEN`} (Wurf ${a} gegen ${t}, Rest ${t - a})`,
    }
  );
}
function ui(e, t, n, held = null, nat = !1) {
  let r = Y(6, n),
    i = Y(6, n),
    a = r + i,
    o,
    roh = a;
  nat &&
    e !== `FK` &&
    (a === 2
      ? ((a = 12), t.z(`Natürliche Waffe: 2 zählt wie 12 (WdS S. 85)`, 12))
      : (a === 9 || a === 10) &&
        ((a = 4), t.z(`Natürliche Waffe: Waffe verloren zählt als Sturz (WdS S. 85)`, `Sturz`)));
  return (
    e === `FK`
      ? (o =
          a === 2
            ? `Waffe zerstört, INI −4, alle weiteren Aktionen der Runde verloren.`
            : a === 3
              ? `Waffe beschädigt (mind. 30 Aktionen Reparatur; Wurfwaffe zerbrochen), INI −3, alle weiteren Aktionen der Runde verloren.`
              : a <= 10
                ? `Fehlschuss: Geschoss verloren, 2 Aktionen bis schussbereit, INI −2.`
                : `Gefährte getroffen (nächster an der Flugbahn, TP nach Entfernung ohne Ansage; sonst eigene Verletzung), INI −3.`)
      : ((o =
          a === 2
            ? `Waffe zerstört (bei BF 0 oder weniger: wie Waffe verloren, BF +2), INI −4, nächste Runde neue Waffe ziehen.`
            : a <= 5
              ? `Sturz: am Boden; Aufstehen kostet eine Aktion und eine GE-Probe +BE, INI −2.`
              : a <= 8
                ? `Stolpern: INI −2.`
                : a <= 10
                  ? `Waffe verloren: nächste Runde Aktion Position + GE-Probe, um sie zu erreichen, INI −2.`
                  : a === 11
                    ? `An eigener Waffe verletzt: Waffen-TP ohne KK-Bonus und Ansagen selbst erleiden, INI −3.`
                    : `Schwerer Eigentreffer: Waffen-TP verdoppelt ohne KK-Bonus und Ansagen selbst erleiden, INI −4.`),
        (o += ` Außerdem alle weiteren Aktionen dieser Runde verloren.`)),
    e !== `FK` &&
      a >= 3 &&
      a <= 5 &&
      held &&
      (() => {
        let m = held.vn?.[`Herausragende Balance`]
          ? [`Herausragende Balance`, -4]
          : held.vn?.Balance
            ? [`Balance`, 0]
            : P(held, `Standfest (GE-Proben)`) || P(held, `Standfest (Talente)`)
              ? [`Standfest`, 2]
              : null;
        m &&
          (o += ` ${m[0]}: GE-Probe ${m[1] ? mitVorzeichen(m[1]) + ` ` : ``}+BE – gelingt sie, wird der Sturz zum Stolpern (nur INI −2).`);
      })(),
    t.z(`Patzertabelle ${e} (2W6: ${r}+${i}${roh !== a ? `, gewertet als ${a}` : ``})`, a),
    `PATZERTABELLE ${a}: ${o}`
  );
}
var di = [
    {
      id: 0,
      name: `keins`,
      params: [],
    },
    {
      id: 1,
      name: `Finte`,
      params: [
        {
          k: `x`,
          l: `Ansage`,
          def: 2,
        },
      ],
      hinweis: `+Ansage; Gegner-PA +Ansage (ohne SF die Hälfte); nur bis BE 4`,
    },
    {
      id: 2,
      name: `Wuchtschlag`,
      params: [
        {
          k: `x`,
          l: `Ansage`,
          def: 2,
        },
      ],
      hinweis: `+Ansage; TP +Ansage (ohne SF die Hälfte)`,
    },
    {
      id: 3,
      name: `Finte + Wuchtschlag`,
      params: [
        {
          k: `x`,
          l: `Ansage Finte`,
          def: 2,
        },
        {
          k: `y`,
          l: `Ansage Wuchtschlag`,
          def: 2,
        },
      ],
    },
    {
      id: 4,
      name: `Gezielter Stich`,
      sf: `Gezielter Stich`,
      params: [
        {
          k: `rs`,
          l: `RS des Gegners`,
          def: 0,
        },
        {
          k: `sw`,
          l: `PA-WM gegn. Schild`,
          def: 0,
        },
        {
          k: `x`,
          l: `Ansage`,
          def: 0,
        },
        { k: `zo`, l: `bestimmte Zone (halber Zuschlag)`, def: -1, opts: [[-1, `egal`], ...ZONEN_WAHL] },
        { k: `zr`, l: `RS der Zone (nur bei Zone)`, def: 0 },
      ],
      hinweis: `+4 + halber RS + Schild-WM + Ansage`,
    },
    {
      id: 5,
      name: `Hammerschlag`,
      sf: `Hammerschlag`,
      params: [
        {
          k: `x`,
          l: `Ansage (zusätzlich zu +8)`,
          def: 0,
        },
      ],
      hinweis: `+8 + Ansage; alle Aktionen der KR`,
    },
    {
      id: 6,
      name: `Niederwerfen`,
      sf: `Niederwerfen`,
      params: [
        {
          k: `x`,
          l: `Ansage`,
          def: 0,
        },
      ],
      hinweis: `+4 + Ansage`,
    },
    {
      id: 7,
      name: `Entwaffnen`,
      sf: `Entwaffnen`,
      params: [
        {
          k: `x`,
          l: `Ansage`,
          def: 0,
        },
      ],
      hinweis: `+8 + Ansage`,
    },
    {
      id: 8,
      name: `Schildspalter`,
      sf: `Schildspalter`,
      params: [
        {
          k: `sw`,
          l: `PA-WM gegn. Schild`,
          def: 3,
        },
        {
          k: `x`,
          l: `Ansage`,
          def: 0,
        },
      ],
      hinweis: `+8 − PA-WM des Schildes`,
    },
    {
      id: 9,
      name: `Stumpfer Schlag`,
      params: [
        {
          k: `st`,
          l: `Erschwernis je nach Waffe`,
          def: 1,
          opts: [
            [1, `+2`],
            [2, `+4`],
            [3, `+8`],
          ],
        },
      ],
      hinweis: `Schaden als TP(A)`,
    },
    {
      id: 10,
      name: `Sturmangriff`,
      sf: `Sturmangriff`,
      params: [
        {
          k: `x`,
          l: `Ansage`,
          def: 0,
        },
      ],
      hinweis: `+4 + Ansage; TP +4 + halbe GS`,
    },
    {
      id: 11,
      name: `Ausfall`,
      sf: `Ausfall`,
      params: [],
      hinweis: `erste Attacke +4`,
    },
    {
      id: 13,
      name: `Todesstoß`,
      sf: `Todesstoß`,
      params: [
        {
          k: `rs`,
          l: `RS des Gegners`,
          def: 0,
        },
        {
          k: `sw`,
          l: `PA-WM gegn. Schild`,
          def: 0,
        },
        {
          k: `x`,
          l: `Ansage`,
          def: 0,
        },
        { k: `zo`, l: `bestimmte Zone (halber Zuschlag)`, def: -1, opts: [[-1, `egal`], ...ZONEN_WAHL] },
        { k: `zr`, l: `RS der Zone (nur bei Zone)`, def: 0 },
      ],
      hinweis: `+8 + halber RS + Schild-WM + Ansage`,
    },
    {
      id: 14,
      name: `Passierschlag`,
      params: [],
      hinweis: `+4 − INI-Mod der Waffe; nicht parierbar`,
    },
    {
      id: 15,
      name: `Doppelangriff`,
      sf: `Doppelangriff`,
      params: [],
      hinweis: `beide Attacken +2`,
    },
    {
      id: 16,
      name: `Befreiungsschlag`,
      sf: `Befreiungsschlag`,
      params: [
        {
          k: `g`,
          l: `Gegner (1–3)`,
          def: 1,
        },
        {
          k: `x`,
          l: `Ansage`,
          def: 0,
        },
      ],
      hinweis: `+4 je Gegner + Ansage`,
    },
    {
      id: 17,
      name: `Betäubungsschlag`,
      sf: `Betäubungsschlag`,
      params: [
        {
          k: `st`,
          l: `Erschwernis je nach Waffe`,
          def: 1,
          opts: [
            [1, `+2 Kampfstab, Knüppel`],
            [2, `+4 stumpfe Seite`],
            [3, `+8 andere`],
          ],
        },
        {
          k: `x`,
          l: `Ansage`,
          def: 0,
        },
      ],
      hinweis: `TP(A)`,
    },
    {
      id: 18,
      name: `Umgewandelte Abwehraktion`,
      params: [],
      hinweis: `zweite Attacke bei INI−8, +4 (Optionalregel)`,
    },
    {
      id: 19,
      name: `Klingensturm`,
      sf: `Klingensturm`,
      params: [
        { k: `n`, l: `Gegner (3 nur Klingentänzer)`, def: 2, opts: [[2, `2`], [3, `3`]] },
        { k: `v`, l: `AT-Anteil frei wählen (nur Kampfgespür, 0 = gleich verteilt)`, def: 0 },
      ],
      hinweis: `AT aufspalten: je Gegner halber Wert +2, kein weiteres Manöver`,
    },
    {
      id: 20,
      name: `Festnageln`,
      sf: `Festnageln`,
      params: [{ k: `x`, l: `Ansage`, def: 0 }],
      hinweis: `+4 + Ansage; verbraucht auch die Abwehraktion`,
    },
    {
      id: 21,
      name: `Tod von Links`,
      sf: `Tod von Links`,
      params: [{ k: `x`, l: `Ansage (als Finte)`, def: 0 }],
      hinweis: `Zusatzangriff mit der Parierwaffe bei INI−8 (TaW Dolche)`,
    },
    {
      id: 22,
      name: `Umreißen`,
      sf: `Umreißen`,
      params: [{ k: `x`, l: `Ansage (als Finte)`, def: 0 }],
      hinweis: `+8 + Ansage; kein Schaden, Gegner kann stürzen`,
    },
    {
      id: 23,
      name: `Gezielter Schlag`,
      params: [
        { k: `zo`, l: `Trefferzone`, def: 0, opts: ZONEN_WAHL },
        { k: `x`, l: `dazu Finte, Ansage`, def: 0 },
        { k: `y`, l: `dazu Wuchtschlag, Ansage`, def: 0 },
      ],
      hinweis: `+2 + Zone; ohne SF Finte Zonenzuschlag doppelt`,
    },
    {
      id: 24,
      name: `Schildattacke`,
      sf: `Schildkampf I`,
      params: [{ k: `x`, l: `Ansage (Wuchtschlag)`, def: 0 }],
      hinweis: `Raufen-AT +3 und AT-WM des Schildes; 1W6+1 TP(A)`,
    },
    {
      id: 12,
      name: `Anderes Manöver`,
      params: [
        {
          k: `x`,
          l: `Erschwernis`,
          def: 0,
        },
      ],
    },
  ],
  fi = [
    {
      id: 0,
      name: `keins`,
      params: [],
    },
    {
      id: 1,
      name: `Meisterparade`,
      sf: `Meisterparade`,
      params: [
        {
          k: `x`,
          l: `Ansage`,
          def: 2,
        },
      ],
      hinweis: `nächste eigene AT um die Ansage erleichtert`,
    },
    {
      id: 2,
      name: `Binden`,
      sf: `Binden`,
      params: [
        {
          k: `y`,
          l: `eigene Ansage (SF Meisterparade)`,
          def: 0,
        },
        {
          k: `x`,
          l: `Ansage der gegn. AT`,
          def: 0,
        },
      ],
      hinweis: `+4 bzw. höhere gegnerische Ansage`,
    },
    {
      id: 3,
      name: `Gegenhalten`,
      sf: `Gegenhalten`,
      params: [],
      hinweis: `Attacke +4 als Abwehr`,
    },
    {
      id: 4,
      name: `Waffe zerbrechen`,
      sf: `Waffe zerbrechen`,
      params: [
        {
          k: `x`,
          l: `Ansage`,
          def: 0,
        },
      ],
      hinweis: `+8 + Ansage`,
    },
    {
      id: 5,
      name: `Entwaffnen`,
      sf: `Entwaffnen`,
      params: [
        {
          k: `x`,
          l: `Ansage`,
          def: 0,
        },
      ],
      hinweis: `+8 + Ansage`,
    },
    {
      id: 6,
      name: `Parade mit Bruchtest`,
      params: [],
      hinweis: `gegen kritischen Treffer, Wucht-/Hammerschlag, Niederwerfen, Befreiungsschlag, Sturmangriff (Ansage ab 10)`,
    },
    {
      id: 8,
      name: `Umgewandelte Angriffsaktion`,
      params: [],
      hinweis: `zweite Parade +4 (Optionalregel)`,
    },
    {
      id: 9,
      name: `Fernkampfangriff mit Schild abwehren`,
      params: [
        {
          k: `art`,
          l: `Art`,
          def: 2,
          opts: [
            [1, `Wurfwaffe (+4)`],
            [2, `Geschoss (+8)`],
          ],
        },
        {
          k: `nah`,
          l: `sehr nah (+2)`,
          def: 0,
          opts: [
            [0, `nein`],
            [1, `ja`],
          ],
        },
      ],
    },
    {
      id: 10,
      name: `Klingenwand`,
      sf: `Klingenwand`,
      params: [
        { k: `n`, l: `Gegner (3 nur Klingentänzer)`, def: 2, opts: [[2, `2`], [3, `3`]] },
        { k: `v`, l: `PA-Anteil frei wählen (nur Kampfgespür, 0 = gleich verteilt)`, def: 0 },
      ],
      hinweis: `PA aufspalten: je Gegner halber Wert +2, Überzahl-Abzug entfällt`,
    },
    {
      id: 11,
      name: `Windmühle`,
      sf: `Windmühle`,
      params: [{ k: `x`, l: `gesamte Erschwernis des Angreifers`, def: 8 }],
      hinweis: `+ Erschwernis des Angriffs, mindestens +8; nur gegen Wuchtschlag, Sturmangriff, Hammerschlag, Befreiungsschlag`,
    },
    {
      id: 12,
      name: `Formation`,
      sf: `Formation`,
      params: [{ k: `x`, l: `Ansage (SF Meisterparade)`, def: 0 }],
      hinweis: `auch für den Nachbarn parieren; verbraucht die Abwehraktion`,
    },
    {
      id: 13,
      name: `zweite Schild-/Parierwaffenparade`,
      params: [],
      hinweis: `zusätzliche Parade in der KR, zu Beginn ansagen; kein Manöver`,
    },
    {
      id: 7,
      name: `Anderes Manöver`,
      params: [
        {
          k: `x`,
          l: `Erschwernis`,
          def: 0,
        },
      ],
    },
  ],
  // Zuschläge auf Zweibeiner; Scharfschützen zwei Drittel, Meisterschützen die Hälfte (WdS S. 111)
  GEZIELT = [[`Rumpf`, 6], [`Bein`, 8], [`Arm`, 10], [`Kopf`, 10], [`Hand oder Fuß`, 16], [`Auge oder Herz`, 20]],
  pi = [
    {
      id: 0,
      name: `keins`,
      params: [],
    },
    {
      id: 1,
      name: `Angesagter Schuss`,
      params: [
        {
          k: `x`,
          l: `Ansage (höchstens TaW)`,
          def: 2,
        },
      ],
      hinweis: `TP + halbe Ansage (Scharf-/Meisterschütze: volle)`,
    },
    {
      id: 3,
      name: `Gezielter Schuss`,
      params: [{ k: `z`, l: `Zone (Zweibeiner)`, def: 1, opts: GEZIELT.map((x, i) => [i, `${x[0]} +${x[1]}`]) }],
      hinweis: `Alle Wunden liegen in der gewählten Zone; zusätzliches Zielen so viele Aktionen wie der Zuschlag (WdS S. 111)`,
    },
    {
      id: 2,
      name: `Anderes Manöver`,
      params: [
        {
          k: `x`,
          l: `Erschwernis`,
          def: 0,
        },
      ],
    },
  ];
function mi(e, t, n, w, tal, be = 0) {
  // 1.157.1: Gezielter Schuss geht nicht mit diesen Waffen (WdS S. 111)
  if (t === `FK` && n.id === 3 && /efferdbart|fledermaus|granatapfel|lasso|stabschleuder|wurfnetz|improvisiert|stein, flasche/i.test(`${w?.name ?? ``} ${w?.fuehrung ?? ``}`)) return `nicht mit ${w.name}`;
  let sp = (n.id && t !== `FK` && (rauschSperre(e, n.name) || reiterSperre(e, n.name))) || (n.id ? manoeverSperre(e, t, n.id, w, tal, be) : ``);
  // 1.156: improvisierte Waffe – nur Wuchtschlag und Bruchtest-Parade (WdS S. 74, 115)
  if (!sp && n.id && t !== `FK` && w?.fuehrung === `improvisiert` && regelAn(e, `Waffen`) && !P(e, `Improvisierte Waffen`) && !(t === `AT` ? n.id === 2 : n.id === 6)) sp = `nicht mit improvisierten Waffen`;
  if (sp && t !== `FK`) return sp;
  if (t === `PA` && n.id === 9 && e.kampf.neben !== `Schild`) return `kein Schild`;
  return n.sf && !P(e, n.sf)
    ? `SF ${n.sf} fehlt`
    : (t === `AT` && n.id === 18 && !regelAn(e, `Umwandeln`)) ||
        (t === `PA` && n.id === 8 && !regelAn(e, `Umwandeln`)) ||
        (t === `PA` && n.id === 9 && !regelAn(e, `FKOpt`)) ||
        (t === `FK` && n.id === 1 && !regelAn(e, `FKOpt`)) ||
        (n.name === `Passierschlag` && !regelAn(e, `Bodenplan`))
        || (n.name === `Parade mit Bruchtest` && !regelAn(e, `BF`)) || (n.name === `Gezielter Schlag` && !regelAn(e, `Zonen`))
      ? `Optionalregel aus`
      : ``;
}
function hi(e, t, n, r, i, a, o) {
  let s = {
      erschw: 0,
      effekt: ``,
      name: ``,
      wuchtTP: 0,
      tpFaktor: 1,
      tpA: !1,
      schwierig: !1,
      bruch: !1,
      fkTP: 0,
      mp: 0,
      gegenhalten: !1,
    },
    c = Math.max(0, Math.round(i.x ?? 0)),
    l = (t, n) => (P(e, n) ? t : Math.floor((t + 1) / 2)),
    u = (t) => (P(e, t) ? ` (SF)` : ` (ohne SF)`),
    tl = a.talent || (a.waffe?.talent ?? ``),
    d = () => {
      if (a.improv) throw new q(`Mit improvisierten Waffen ist kein Umwandeln von Aktionen möglich (WdS S. 81).`);
    };
  if (n === `AT`) {
    let f = di.find((e) => e.id === r),
      p = mi(e, n, f, a.waffe, a.talent, t.beEff);
    if (p) throw new q(`${f.name} ist nicht verfügbar: ${p}.`);
    if (a.improv && r !== 0 && r !== 2)
      throw new q(
        `Mit improvisierten Waffen ist außer dem Wuchtschlag kein Manöver möglich (BRW S. 156).`,
      );
    if ((r === 1 || r === 3) && t.beEff > 4)
      throw new q(
        `Eine Finte ist nur mit einer BE von höchstens 4 möglich (WdS S. 63).`,
      );
    if (r === 1 || r === 3) {
      let _t = a.waffe?.talent ?? ``;
      if ([`Kettenwaffen`, `Peitsche`, `Zweihandflegel`, `Zweihand-Hiebwaffen`].includes(_t))
        throw new q(`Mit ${_t} ist keine Finte möglich (WdS S. 63).`);
      let _w = e.kampf.talente[_t]?.taw;
      if (_w != null && c > _w)
        throw new q(`Die Ansage einer Finte darf nicht höher sein als der TaW ${_t} (${_w}) (WdS S. 63).`);
    }
    switch (r) {
      case 1:
      case 3:
        if (
          ((s.erschw = c),
          o.z(`Finte${u(`Finte`)}, Ansage`, mitVorzeichen(-c)),
          e.kampf.ks.mantelFinte && o.z(`Mantel vorschnellen lassen`, `wie Finte`),
          schildHindert(e) && ((s.erschw += 2), (s.ohne = 2), o.z(`Finte mit Schild (WdS S. 62)`, `−2`)),
          (s.effekt = ` – Finte${e.kampf.ks.mantelFinte ? ` mit dem Mantel` : ``}: gegnerische PA +${l(c, `Finte`)}`),
          (s.name = `Finte`),
          r === 3)
        ) {
          let e = Math.max(0, Math.round(i.y ?? 0));
          ((s.erschw += e),
            (s.wuchtTP = l(e, `Wuchtschlag`)),
            (s.schwierig = !0),
            o.z(`Wuchtschlag${u(`Wuchtschlag`)}, Ansage`, mitVorzeichen(-e)),
            (s.effekt += ` – Wuchtschlag: TP +${s.wuchtTP}`),
            (s.name = `Finte + Wuchtschlag`));
        }
        break;
      case 2:
        ((s.erschw = c),
          (s.wuchtTP = a.improv
            ? Math.floor((c + 1) / 2)
            : l(c, `Wuchtschlag`)),
          (s.schwierig = !0),
          (s.name = `Wuchtschlag`),
          o.z(`Wuchtschlag${u(`Wuchtschlag`)}, Ansage`, mitVorzeichen(-c)),
          (s.effekt = ` – Wuchtschlag: TP +${s.wuchtTP}${P(e, `Wuchtschlag`) ? `` : ` (ohne SF: aufgerundete halbe Ansage)`}`));
        break;
      case 4:
      case 13: {
        let mn = r === 4 ? `Gezielter Stich` : `Todesstoß`,
          t = r === 4 ? 4 : 8,
          n = i.rs ?? 0,
          a = i.sw ?? 0;
        let zo = i.zo ?? -1,
          zz = zo >= 0 ? runden((ZONEN_ZUSCHLAG[zo] ?? 0) / 2) + runden((i.zr ?? 0) / 2) : 0,
          sm = schildHindert(e) ? 2 : 0;
        // Als Ansage zählt nur die Grunderschwernis plus freiwillige Ansage (WdS S. 62)
        s.ansage = t + c;
        s.treff = { rsF: 0, ws: -2, wPlus: r === 4 ? 1 : 2, natuerlich: r === 13 };
        s.hinweis = r === 13 ? `Natürlicher RS zählt weiter.` : ``;
        zz && ((s.zone = zo), o.z(`auf bestimmte Zone (halber Zuschlag, halber Zonen-RS)`, mitVorzeichen(-zz)));
        sm && o.z(`mit Schild (WdS S. 70)`, `−2`);
        ((s.erschw = t + (zz ? 0 : Math.floor(n / 2 + 0.5)) + zz + sm + a + c),
          (s.name = mn),
          o.z(`${mn}: Grunderschwernis`, mitVorzeichen(-t)),
          zz || o.z(
            `halber RS des Gegners (${n})`,
            mitVorzeichen(-Math.floor(n / 2 + 0.5)),
          ),
          a && o.z(`PA-WM des Schildes`, mitVorzeichen(-a)),
          c && o.z(`Ansage`, mitVorzeichen(-c)),
          (s.effekt =
            r === 4
              ? ` – Gezielter Stich: Gegner-PA${c ? ` +` + c : ``}; trifft er: Rüstung ignoriert (TP = SP), Wundschwelle −2, eine Wunde zusätzlich`
              : ` – Todesstoß (Abwehraktion aufgegeben): Gegner-PA${c ? ` +` + c : ``}; trifft er: Rüstung (nicht natürlicher RS) ignoriert, Wundschwelle −2, zwei Wunden zusätzlich`));
        break;
      }
      case 5:
        ((s.erschw = 8 + c),
          (s.wuchtTP = c),
          (s.schwierig = !0),
          (s.name = `Hammerschlag`),
          (s.hinweis = c >= 2 ? `Nur unmodifizierte Parade, danach Bruchtest.` : `Nur unmodifizierte Parade.`),
          (s.tpFaktor = 3),
          o.z(`Hammerschlag: Grunderschwernis`, `−8`),
          c && o.z(`Ansage (wie Wuchtschlag: TP +Ansage)`, mitVorzeichen(-c)),
          (s.effekt = ` – Hammerschlag (alle anderen Aktionen der KR aufgegeben): Gegner braucht eine unmodifizierte Parade${c >= 2 ? ` und einen Bruchtest` : ``}; misslingt sie, werden TP und Ansage verdreifacht`));
        break;
      case 6:
        ((s.erschw = 4 + c),
          (s.schwierig = !0),
          (s.name = `Niederwerfen`),
          (s.folgen = [{ eig: `KK`, mod: c, folge: AM_BODEN, sonst: `1W6`, ini: `2W6` }]),
          o.z(`Niederwerfen: Grunderschwernis`, `−4`),
          c && o.z(`Ansage`, mitVorzeichen(-c)),
          (s.effekt = ` – Niederwerfen: normaler Schaden; Gegner KK-Probe${c ? ` +` + c : ``} (Standfest −1, Balance −2, Herausragende Balance −4): gelingt sie, INI −1W6, sonst stürzt er und verliert 2W6 INI (WdS S. 63)`));
        break;
      case 7:
        ((s.erschw = 8 + c),
          (s.ohneSchaden = !0),
          (s.folgen = [{ eig: `KK`, mod: c + (P(e, `Meisterliches Entwaffnen`) ? 10 : 8), folge: { name: `entwaffnet`, rest: 999 } }]),
          (s.name = `Entwaffnen`),
          o.z(`Entwaffnen: Grunderschwernis`, `−8`),
          c && o.z(`Ansage`, mitVorzeichen(-c)),
          e.kampf.ks.mantelGriff && ((s.erschw -= 2), o.z(`Klinge mit dem Mantel gegriffen`, `+2`)),
          (s.effekt = ` – Entwaffnen: kein Schaden; Gegner KK-Probe +${c + (P(e, `Meisterliches Entwaffnen`) ? 10 : 8)}, um die Waffe zu halten (WdS S. 61)`));
        break;
      case 8: {
        let e = i.sw ?? 0;
        ((s.erschw = 8 - e + c),
          (s.schwierig = !0),
          (s.name = `Schildspalter`),
          (s.ohneSchaden = !0),
          (s.hinweis = `Bruchtest für den Schild des Gegners.`),
          o.z(`Schildspalter: Grunderschwernis`, `−8`),
          o.z(`PA-WM des Schildes (großer Schild leichter)`, mitVorzeichen(e)),
          c && o.z(`Ansage`, mitVorzeichen(-c)),
          (s.effekt = ` – Schildspalter: gelingt er, muss der Verteidiger einen Bruchtest für den Schild ablegen`));
        break;
      }
      case 9:
        ((s.erschw = [2, 4, 8][Math.min(3, Math.max(1, i.st ?? 1)) - 1]),
          (s.tpA = !0),
          (s.name = `Stumpfer Schlag`),
          o.z(`Stumpfer Schlag`, mitVorzeichen(-s.erschw)),
          P(e, `Betäubungsschlag`) && (o.z(`SF Betäubungsschlag: halbe Erschwernis (WdS S. 64)`, mitVorzeichen(s.erschw / 2)), (s.erschw /= 2)),
          (s.effekt = ` – Stumpfer Schlag: Schaden als TP(A)`));
        break;
      case 10: {
        let e = runden(t.gs / 2);
        ((s.erschw = 4 + c),
          (s.wuchtTP = c + 4 + e),
          (s.schwierig = !0),
          (s.name = `Sturmangriff`),
          o.z(`Sturmangriff: Grunderschwernis`, `−4`),
          c && o.z(`Ansage`, mitVorzeichen(-c)),
          (s.effekt = ` – Sturmangriff (Abwehraktion aufgegeben): TP +4 + halbe GS (${e})${c ? ` + Ansage ` + c : ``}`));
        break;
      }
      case 11:
        ((s.erschw = 4),
          (s.schwierig = !0),
          (s.name = `Ausfall`),
          o.z(`Ausfall: erste Attacke`, `−4`),
          schildHindert(e) && ((s.erschw += 2), (s.ohne = 2), o.z(`Ausfall mit Schild (WdS S. 60)`, `−2`)),
          (s.effekt = ` – Ausfall eingeleitet (Gegner kann nur noch abwehren)`));
        break;
      case 14: {
        let e = a.waffe?.ini ?? 0;
        ((s.erschw = 4 - e),
          (s.name = `Passierschlag`),
          (s.ohneAbwehr = !0),
          (s.iniWurf = `1W6`),
          o.z(`Passierschlag: Grunderschwernis`, `−4`),
          e && o.z(`INI-Modifikator der Waffe`, mitVorzeichen(e)),
          (s.effekt = ` – Passierschlag (freie Aktion, nur Hauptwaffe): darf nicht pariert werden; trifft er, verliert der Gegner 1W6 INI`));
        break;
      }
      case 15:
        ((s.erschw = 2),
          (s.schwierig = !0),
          (s.name = `Doppelangriff`),
          (s.teile = 2),
          o.z(`Doppelangriff: jede der beiden Attacken`, `−2`),
          (s.effekt = ` – Doppelangriff: zweite Attacke (+2) einzeln würfeln; der Gegner braucht zwei Paraden. Patzt eine Attacke, misslingt auch die andere`));
        break;
      case 16: {
        let e = Math.round(i.g ?? 1);
        if (e < 1 || e > 3)
          throw new q(
            `Ein Befreiungsschlag trifft 1 bis 3 Gegner (WdS S. 61).`,
          );
        ((s.erschw = 4 * e + c),
          (s.wuchtTP = l(c, `Wuchtschlag`)),
          (s.schwierig = !0),
          (s.name = `Befreiungsschlag`),
          (s.ziele = e),
          (s.iniWurf = `1W6`),
          (s.hinweis = `Eine Distanzklasse zurückgetrieben; kann er nicht zurückweichen: 1W6 Schaden zusätzlich.`),
          (s.folgen = [{ eig: `KK`, mod: c, folge: AM_BODEN, sonst: `` }]),
          o.z(`Befreiungsschlag: ${e} Gegner × 4`, mitVorzeichen(-4 * e)),
          c && o.z(`Ansage`, mitVorzeichen(-c)),
          (s.effekt = ` – Befreiungsschlag (Abwehraktion aufgegeben): jeder getroffene Gegner wird eine DK zurückgetrieben, verliert 1W6 INI und muss wie beim Niederwerfen eine KK-Probe ablegen; kann er nicht zurückweichen, 1W6 TP zusätzlich`));
        break;
      }
      case 17: {
        let e = [2, 4, 8][Math.min(3, Math.max(1, i.st ?? 1)) - 1];
        ((s.erschw = e + c),
          (s.wuchtTP = l(c, `Wuchtschlag`)),
          (s.tpA = !0),
          (s.schwierig = !0),
          (s.name = `Betäubungsschlag`),
          o.z(`Betäubungsschlag`, mitVorzeichen(-e)),
          c && o.z(`Ansage`, mitVorzeichen(-c)),
          (s.effekt = ` – Betäubungsschlag: Schaden als TP(A)`));
        break;
      }
      case 18:
        (d(),
          (s.erschw = umwandelnFrei(e, tl) ? 0 : 4),
          (s.name = `umgewandelte Abwehraktion`),
          o.z(`Umgewandelte Abwehraktion (zweite Attacke, WdS S. 81)`, mitVorzeichen(-s.erschw)),
          (s.effekt = ` – umgewandelte Aktion (zu Beginn der KR angesagt; Ausführung bei INI−8, in dieser KR keine Parade mehr)`));
        break;
      case 19: {
        let n = Number(i.n ?? 2);
        if (n === 3 && !P(e, `Klingentänzer`)) throw new q(`Auf drei Gegner aufspalten kann nur ein Klingentänzer (WdS S. 63).`);
        let v = Math.max(0, Math.round(i.v ?? 0));
        if (v && !P(e, `Kampfgespür`)) throw new q(`Die AT frei aufteilen kann nur, wer Kampfgespür beherrscht (WdS S. 63).`);
        let w = aufspalten(a.wert, n, v, !0);
        s.erschw = a.wert - w;
        s.name = `Klingensturm`;
        s.teile = n;
        o.z(`Klingensturm: AT ${a.wert} auf ${n} Gegner`, mitVorzeichen(-s.erschw));
        s.effekt = v ? ` – Klingensturm: dieser Angriff mit AT ${w}, für den zweiten Gegner bleiben ${a.wert + 4 - w}` : ` – Klingensturm: jeden Angriff einzeln mit AT ${w} würfeln`;
        break;
      }
      case 20:
        s.erschw = 4 + c;
        s.schwierig = !0;
        s.name = `Festnageln`;
        s.hinweis = `Vergleichende GE-Probe, dann vergleichende KK-Probe. Gewinnt der Angreifer beide, liegt der Gegner am Boden.`;
        s.folgen = [{ hand: !0, folge: { ...AM_BODEN, name: `festgenagelt`, rest: 999 } }];
        o.z(`Festnageln: Grunderschwernis`, `−4`);
        c && o.z(`Ansage`, mitVorzeichen(-c));
        s.effekt = ` – Festnageln (Abwehraktion aufgegeben): normaler Schaden, dann vergleichende GE-Probe (steckt die Waffe?) und KK-Probe (Gegner zu Boden); Punktevorrat ${2 * c} für die eigenen Proben`;
        break;
      case 21:
        s.erschw = c;
        s.name = `Tod von Links`;
        c && o.z(`Finte${u(`Finte`)}, Ansage`, mitVorzeichen(-c));
        s.effekt = ` – Tod von Links (Zusatzangriff bei INI−8)${c ? `: gegnerische PA +${l(c, `Finte`)}` : ``}`;
        break;
      case 22:
        s.erschw = 8 + c;
        s.name = `Umreißen`;
        s.nurProbe = !0;
        s.hinweis = `Abwehr nur mit Gezieltem Ausweichen, Waffenparade +8 oder Beinarbeit.`;
        s.paPlus = 8;
        s.folgen = [{ eig: `GE`, mod: 0, plusTP: !0, folge: AM_BODEN, ini: `2W6` }];
        o.z(`Umreißen: Grunderschwernis`, `−8`);
        c && o.z(`Ansage`, mitVorzeichen(-c));
        s.effekt = ` – Umreißen: Gegner wehrt mit Gezieltem Ausweichen, Waffenparade +${8 + l(c, `Finte`)} oder Beinarbeit ab; sonst GE-Probe + erwürfelte TP (Standfest −2, Balance −4, Herausragende Balance −8), misslungen: am Boden, INI −2W6. Kein Schaden`;
        break;
      case 23: {
        let zo = Number(i.zo ?? 0),
          y = Math.max(0, Math.round(i.y ?? 0)),
          dop = !P(e, `Finte`) || [`Peitsche`, `Zweihand-Hiebwaffen`].includes(tl) ? 2 : 1,
          rz = reiterZone(e, zo),
          z = ZONEN_ZUSCHLAG[zo] * dop + (rz ?? 0),
          sm = c && schildHindert(e) ? 2 : 0;
        if (rz === null) throw new q(`Vom Pferd aus sind die Beine eines Fußkämpfers nicht zu treffen (WdS S. 110).`);
        s.erschw = 2 + z + c + y + sm;
        s.ohne = sm;
        s.wuchtTP = l(y, `Wuchtschlag`);
        s.zone = zo;
        s.name = `Gezielter Schlag`;
        s.paPlus = (zo === 0 ? -4 : zo === 1 || zo === 2 ? -2 : 0) - (reitet(e) === `fuss` ? 2 : 0);
        o.z(`Gezielter Schlag: Grunderschwernis`, `−2`);
        o.z(`Zone${dop > 1 ? ` (doppelt: SF Finte fehlt oder Waffe nicht fintefähig)` : ``}`, mitVorzeichen((rz ?? 0) - z));
        rz && o.z(`vom Pferd gegen Fußkämpfer (WdS S. 110)`, mitVorzeichen(-rz));
        c && o.z(`Finte${u(`Finte`)}, Ansage`, mitVorzeichen(-c));
        sm && o.z(`Finte mit Schild (WdS S. 62)`, `−2`);
        y && o.z(`Wuchtschlag${u(`Wuchtschlag`)}, Ansage`, mitVorzeichen(-y));
        s.effekt = ` – Gezielter Schlag: ${ZONEN_WAHL.find((e) => e[0] === zo)[1].replace(/ \+.*/, ``)}${zonenAbwehr(zo)}${reitet(e) === `fuss` ? `, vom Pferd: Parade um weitere 2 erleichtert` : ``}${c ? `, Finte: PA +${l(c, `Finte`)}` : ``}${s.wuchtTP ? `, TP +${s.wuchtTP}` : ``}`;
        break;
      }
      case 24:
        s.erschw = c;
        s.wuchtTP = l(c, `Wuchtschlag`);
        s.tpA = !0;
        s.name = `Schildattacke`;
        s.hinweis = `Nicht mit Dolchen, Fecht- und Kettenwaffen parierbar.`;
        c && o.z(`Wuchtschlag${u(`Wuchtschlag`)}, Ansage`, mitVorzeichen(-c));
        s.effekt = ` – Schildattacke: 1W6+1 TP(A), nicht mit Dolchen, Fecht- und Kettenwaffen parierbar`;
        break;
      case 12:
        ((s.erschw = Math.round(i.x ?? 0)),
          (s.name = `Manöver`),
          o.z(`Manöver`, mitVorzeichen(-s.erschw)),
          (s.effekt = ` – Manöver`));
    }
  } else if (n === `PA`) {
    let beE = t.beEff;
    t = fi.find((e) => e.id === r);
    let l = mi(e, n, t, a.waffe, a.talent, beE);
    if (l) throw new q(`${t.name} ist nicht verfügbar: ${l}.`);
    if (a.improv && r !== 0 && r !== 6)
      throw new q(
        `Mit improvisierten Waffen sind keine Parade-Manöver möglich (BRW S. 156).`,
      );
    switch (r) {
      case 1:
        ((s.erschw = c),
          (s.mp = c),
          (s.name = `Meisterparade`),
          o.z(`Meisterparade, Ansage`, mitVorzeichen(-c)),
          (s.effekt = ` – Meisterparade: nächste Angriffs- oder Abwehraktion +${c} erleichtert`));
        break;
      case 2:
        if (!(P(e, `Parierwaffen I`) || P(e, `Meisterparade`)))
          throw new q(
            `Binden erfordert zusätzlich Parierwaffen I oder Meisterparade (WdS S. 68).`,
          );
        ((s.erschw = c > 4 ? c : 4),
          (s.name = `Binden`),
          o.z(
            `Binden: Parade +4 bzw. gegnerische Ansage, wenn höher`,
            mitVorzeichen(-s.erschw),
          ),
          (() => {
            // 1.133: Gesamt-Ansage erleichtert die nächste eigene Attacke und erschwert die Reaktion des Gegners (WdS S. 67)
            let y = Math.max(0, Math.round(i.y ?? 0)),
              pw = e.kampf.neben === `Parierwaffe` && P(e, `Parierwaffen I`);
            if (y && !P(e, `Meisterparade`)) throw new q(`Eine eigene Ansage beim Binden erfordert die SF Meisterparade (WdS S. 67).`);
            y && ((s.erschw += y), o.z(`eigene Ansage`, mitVorzeichen(-y)));
            s.mpAT = y + (pw ? s.erschw - y : 0);
            s.effekt = s.mpAT ? ` – Binden: nächste eigene AT +${s.mpAT} erleichtert, darauf folgende Reaktion des Gegners +${s.mpAT} erschwert` : ` – Binden ohne Ansage: kein Bonus`;
          })());
        break;
      case 3:
        ((s.erschw = 4),
          (s.name = `Gegenhalten`),
          (s.gegenhalten = !0),
          o.z(`Gegenhalten (Attacke)`, `−4`),
          (s.effekt = ` – Gegenhalten: beide würfeln gleichzeitig eine Attacke (WdS S. 68)`));
        break;
      case 4:
      case 5:
        ((s.erschw = 8 + c),
          (s.name = r === 4 ? `Waffe zerbrechen` : `Entwaffnen`),
          o.z(`${s.name}: Grunderschwernis`, `−8`),
          c && o.z(`Ansage`, mitVorzeichen(-c)),
          r === 5 && e.kampf.ks.mantelGriff && ((s.erschw -= 2), o.z(`Klinge mit dem Mantel gegriffen`, `+2`)),
          (s.effekt =
            r === 4
              ? ` – Waffe zerbrechen: danach KK-Probe (erleichtert um den BF der gegnerischen Waffe); der Gegner kann die Waffe fallen lassen`
              : ` – Entwaffnen: Angreifer KK-Probe +8, um die Waffe zu halten`));
        break;
      case 6:
        ((s.name = `Parade (Bruchtest)`),
          regelAn(e, `BF`) &&
            ((s.bruch = !0),
            o.z(`Bruchtest nach gelungener Parade`, `vorgemerkt`)));
        break;
      case 8: {
        d();
        let t = umwandelnFrei(e, tl),
          n =
            P(e, `Defensiver Kampfstil`) || e.kampf.neben === `Schild` || t
              ? 0
              : 4;
        ((s.erschw = n),
          (s.name = `umgewandelte Angriffsaktion`),
          o.z(
            `Umgewandelte Angriffsaktion (zweite Parade, BRW S. 144)`,
            mitVorzeichen(-n),
          ),
          (s.effekt = ` – umgewandelte Aktion (zu Beginn der KR angesagt; in dieser KR keine Attacke mehr)`));
        break;
      }
      case 10: {
        let n = Number(i.n ?? 2);
        if (n === 3 && !P(e, `Klingentänzer`)) throw new q(`Auf drei Gegner aufspalten kann nur ein Klingentänzer (WdS S. 69).`);
        let v = Math.max(0, Math.round(i.v ?? 0));
        if (v && !P(e, `Kampfgespür`)) throw new q(`Die PA frei aufteilen kann nur, wer Kampfgespür beherrscht (WdS S. 69).`);
        let w = aufspalten(a.wert, n, v, !0),
          // der PA-Abzug durch Überzahl gilt unabhängig von der optionalen INI-Regel
          uz = Math.min(2, Math.max(0, -(e.kampf.ks.ueberzahl ?? 0)));
        s.erschw = a.wert - w - uz;
        s.name = `Klingenwand`;
        s.teile = n;
        o.z(`Klingenwand: PA ${a.wert} auf ${n} Gegner`, mitVorzeichen(-(a.wert - w)));
        uz && o.z(`Überzahl-Abzug entfällt`, mitVorzeichen(uz));
        s.effekt = v ? ` – Klingenwand: diese Parade mit PA ${w}, für den zweiten Gegner bleiben ${a.wert + 4 - w}` : ` – Klingenwand: jede Parade einzeln mit PA ${w} würfeln`;
        break;
      }
      case 11:
        s.erschw = Math.max(8, c);
        s.schwierig = !0;
        s.name = `Windmühle`;
        s.treffer = !0;
        s.wuchtTP = s.erschw;
        o.z(`Windmühle: Erschwernis des Angreifers, mindestens 8`, mitVorzeichen(-s.erschw));
        s.effekt = ` – Windmühle: gilt zugleich als Wuchtschlag +${s.erschw} gegen den Angreifer; dessen Parade ist um seine eigene Ansage erschwert`;
        break;
      case 12:
        if (c && !P(e, `Meisterparade`)) throw new q(`Eine Ansage in der Formation erfordert die SF Meisterparade (WdS S. 68).`);
        s.erschw = c;
        s.mp = c;
        s.name = `Formation`;
        c && o.z(`Formation, Ansage`, mitVorzeichen(-c));
        s.effekt = ` – Formation: gilt auch für den Kämpfer links oder rechts${c ? `; +${c} nutzbar für die Formation` : ``}`;
        break;
      case 13:
        s.name = `zweite ${e.kampf.neben === `Schild` ? `Schildparade` : `Parierwaffenparade`}`;
        s.effekt = ` – zusätzliche Abwehraktion dieser KR`;
        break;
      case 9:
        ((s.erschw = ((i.art ?? 2) === 1 ? 4 : 8) + ((i.nah ?? 0) ? 2 : 0)),
          (s.name = `Schild gegen Fernkampf`),
          o.z(
            `Fernkampfangriff mit dem Schild abwehren`,
            mitVorzeichen(-s.erschw),
          ),
          P(e, `Waffenmeister (Schild)`) && ((s.erschw = Math.max(0, s.erschw - 2)), o.z(`Waffenmeister (Schild), WdS S. 191`, `+2`)),
          (s.effekt = ` – Fernkampfangriff mit dem Schild abgewehrt (nur wer nicht im Nahkampf gebunden ist)`));
        break;
      case 7:
        ((s.erschw = Math.round(i.x ?? 0)),
          (s.name = `Manöver`),
          o.z(`Manöver`, mitVorzeichen(-s.erschw)),
          (s.effekt = ` – Manöver`));
    }
    a.improv &&
      regelAn(e, `BF`) &&
      ((s.bruch = !0),
      o.z(`improvisierte Waffe: Bruchtest nach der Parade`, `vorgemerkt`));
  } else if (r === 1) {
    if (!regelAn(e, `FKOpt`))
      throw new q(
        `Angesagter Schuss: Optionalregel Fernkampf ist ausgeschaltet.`,
      );
    let t = c,
      // 1.133: Meisterschützen bis zum vollen FK-Wert (WdS S. 97)
      mx = P(e, `Meisterschütze`) ? Math.max(a.ktTaW, a.fkWert ?? 0) : a.ktTaW;
    (t > mx && (t = mx),
      (s.erschw = t),
      (s.name = `Angesagter Schuss`),
      (s.fkTP =
        P(e, `Scharfschütze`) || P(e, `Meisterschütze`)
          ? t
          : runden(t / 2)),
      o.z(`Angesagter Schuss, Ansage`, mitVorzeichen(-t)),
      (s.effekt = ` – TP +${s.fkTP}${s.fkTP < t ? ` (halbe Ansage)` : ``}${t < c ? ` (Ansage auf ${P(e, `Meisterschütze`) ? `FK-Wert` : `TaW`} ${mx} begrenzt)` : ``}`));
  } else if (r === 3) {
    let [zn, zu0] = GEZIELT[Number(i.z ?? 1)] ?? GEZIELT[0],
      // Schleuder: alle Aufschläge verdoppelt (WdS S. 111)
      schl = /^schleuder/i.test(fkAktuelleWaffe(e)?.talent ?? fkAktuelleWaffe(e)?.name ?? ``),
      zu = schl ? 2 * zu0 : zu0,
      v = P(e, `Meisterschütze`) ? runden(zu / 2) : P(e, `Scharfschütze`) ? runden((zu * 2) / 3) : zu,
      wm = Wr(e, fkAktuelleWaffe(e)?.name ?? ``) && e.kampf.wms?.gezielt ? 1 : 0,
      zeit = P(e, `Meisterschütze`) ? 1 : P(e, `Scharfschütze`) ? Math.ceil(v / 2) : v;
    s.erschw = Math.max(0, v - wm);
    s.name = `Gezielter Schuss`;
    s.hinweis = `Zone: ${zn}`;
    o.z(`Gezielter Schuss: ${zn}${schl ? ` (Schleuder: doppelt)` : ``}`, mitVorzeichen(-v));
    wm && o.z(`Waffenmeister: Gezielter Schuss`, `+1`);
    s.effekt = ` – Gezielter Schuss: ${zn}; vorher ${zeit === 1 ? `eine Aktion` : `${zeit} Aktionen`} länger zielen`;
  } else
    r === 2 &&
      ((s.erschw = Math.round(i.x ?? 0)),
      o.z(`Manöver`, mitVorzeichen(-s.erschw)),
      (s.effekt = ` – Manöver`));
  // 1.134: Entwaffnen – leichter mit Stab bzw. mit Bock, Hakendolch, Linkhand, Drachenklaue (WdS S. 61, 68)
  if (s.name === `Entwaffnen`) {
    let b =
      n === `AT`
        ? tl === `Kettenstäbe` || /zweililien/i.test(a.waffe?.name ?? ``) ? 4 : tl === `Stäbe` && /stab/i.test(a.waffe?.name ?? ``) ? 2 : 0
        : e.kampf.neben === `Parierwaffe` && P(e, `Parierwaffen I`) && /^(bock|hakendolch|linkhand|drachenklaue)/i.test(e.kampf.nebenName ?? ``) ? 2 : 0;
    b && ((s.erschw -= b), (s.ohne = -b), o.z(n === `AT` ? `Entwaffnen mit ${a.waffe.name}` : `Entwaffnen mit ${e.kampf.nebenName}`, `+${b}`));
    P(e, `Meisterliches Entwaffnen`) && (s.effekt = s.effekt.replace(`KK-Probe +8`, `KK-Probe +10`));
  }
  // 1.134: gesamte Ansage höchstens TaW und höchstens AT-/PA-Wert (WdS S. 59)
  if (n !== `FK` && a.taw != null && s.name && !ohneAnsage.includes(s.name) && ![`Klingensturm`, `Klingenwand`, `Manöver`].includes(s.name) && !/^zweite /.test(s.name)) {
    let an = s.ansage ?? s.erschw - (s.ohne ?? 0),
      mx = Math.min(a.taw, a.wert);
    if (an > mx) throw new q(`${s.name}: Die gesamte Ansage (${an}) darf nicht höher sein als der TaW (${a.taw}) und der ${n}-Wert (${a.wert}) (WdS S. 59).`);
  }
  if (s.name && s.erschw > 0 && a.waffe && Wr(e, a.waffe.name))
    for (let t of e.kampf.wms.man.replace(/,/g, `;`).split(`;`)) {
      let [n, r] = t.split(`:`);
      if (
        r !== void 0 &&
        n.trim() &&
        s.name.toLowerCase().includes(n.trim().toLowerCase())
      ) {
        let t = Math.min(s.erschw, Number(r) || 0);
        t > 0 &&
          (o.z(`Waffenmeister (${e.kampf.wms.waffe})`, `+` + t),
          (s.erschw -= t));
        break;
      }
    }
  return s;
}
function _i(e, t = Math.random) {
  let n = String(e ?? ``)
      .replace(/\s/g, ``)
      .toUpperCase()
      // 1.155: „1W6+3(A)“, „1W6+4*“ und „1W6+1/+3“ aus dem Arsenal
      .replace(/TP|\(A\)|\*/g, ``)
      .replace(/\/.*$/, ``)
      .replace(/D/g, `W`)
      .replace(`−`, `-`),
    r = /^(\d*)W(\d+)([+-]\d+)?$/.exec(n);
  if (!r) {
    let e = n === `` ? NaN : Number(n);
    return {
      summe: Number.isFinite(e) ? e : 0,
      txt: String(Number.isFinite(e) ? e : 0),
      ok: Number.isFinite(e),
    };
  }
  let i = Number(r[1] || 1),
    a = Number(r[2]) || 6,
    o = Number(r[3] || 0),
    s = [];
  for (let e = 0; e < i; e++) s.push(Y(a, t));
  return {
    summe: s.reduce((e, t) => e + t, 0) + o,
    txt: s.join(`+`) + (o ? mitVorzeichen(o) : ``),
    // 1.130: einzelne Würfel für die Anzeige
    wuerfel: s.map((w) => ({ w, s: a })),
    ok: !0,
  };
}
function J(e, t, n, r = !1) {
  let i = berechneWerte(e),
    a =
      t === `lep`
        ? i.lepMax
        : t === `aup`
          ? i.aupMax
          : t === `asp`
            ? i.aspMax
            : i.kapMax,
    o = i[t],
    s = Math.min(a, o + n);
  if (t !== `lep` && s < 0) {
    if (!r)
      return `Nicht genug ${t === `aup` ? `AuP` : t === `asp` ? `AsP` : `KaP`} (${o} vorhanden).`;
    s = 0;
  }
  (t === `lep` && r && s < 0 && (s = 0), (e.energie[t] = s === a ? null : s));
  let c = ``;
  if (t === `aup` && a > 0 && regelAn(e, `NiedrigAU`)) {
    if (o >= a / 3 && s < a / 3 && s > 0)
      (e.erschoepfung++, (c = `AuP unter ein Drittel: Erschöpfung +1`));
    else if (o > 0 && s <= 0) {
      let t = Y(6);
      ((e.erschoepfung += t), (c = `AuP auf 0: Erschöpfung +${t} (1W6)`));
    }
  }
  return (
    t === `lep` &&
      regelAn(e, `LePPerm`) &&
      o >= -i.ws &&
      s < -i.ws &&
      (e.kampf.lepPerm++,
      (c = `Die LeP sind unter −${i.ws} gefallen: dauerhaft 1 LeP verloren (LE-Grundwert −1, WdS S. 57).`)),
    c
  );
}
function bi(e, t, n, r, i) {
  let a = Math.max(0, Math.floor((e.talente.Kriegskunst?.taw ?? 0) / 2)),
    o = Math.floor((e.vn.Gefahreninstinkt?.stufe ?? 0) / 2);
  (r.z(`Intuition (IN)`, t.probe.IN),
    n && r.z(`Erschwernis / Erleichterung`, mitVorzeichen(-n)),
    a && r.z(`Kriegskunst (je 2 TaW 1 Punkt)`, mitVorzeichen(a)),
    o && r.z(`Gefahreninstinkt (je 2 Punkte 1 Punkt)`, mitVorzeichen(o)));
  // 1.133: Sonderfertigkeiten erleichtern die Probe (WdS S. 78)
  let sf = 0;
  for (let [n, w] of [[`Aufmerksamkeit`, 4], [`Kampfgespür`, 4], [`Blindkampf`, 2]]) P(e, n) && ((sf += w), r.z(`SF ${n}`, mitVorzeichen(w)));
  let s = t.probe.IN - n + a + o + sf,
    c = Y(20, i);
  (r.z(`= Zielwert`, s), r.z(`Wurf (W20)`, c, `IN`));
  let l = c === 1 || (c !== 20 && c <= s);
  return {
    ok: l,
    w: c,
    text: `IN-Probe ${l ? `gelungen` : `misslungen`} (Wurf ${c} gegen ${s})`,
  };
}
// 1.142: Bedingungen, die der Meister beim Kampfbeginn für alle festlegt
const FK_SICHT = { klar: `klar`, Mondlicht: `Mondlicht (+4)`, Sternenlicht: `Sternenlicht (+6)`, Dunkelheit: `Finsternis (+8)` };
function lageFelder(h, l) {
  let k = h.kampf;
  Object.assign(k.ks, { sicht: l?.sicht ?? `klar`, wasser: l?.wasser ?? `trocken`, ueberzahl: l?.uz?.[h.id] ?? l?.ueberzahl ?? 0, ueberr: kn.ueberr[0] });
  Object.assign(k.fkm, { sicht: FK_SICHT[l?.sicht] ?? `klar`, wasser: l?.wasser === `unter Wasser` ? `unter Wasser (+3)` : `an Land` });
}
function lageUebernehmen(e, l, neu) {
  let u = l.helden?.[e.id],
    ueberr = u === `Überraschung` || u === `Hinterhalt` ? u : ``;
  return {
    aenderung: (h) => {
      neu && (fkRuhe(h), (h.kampf.kr = wi()), (h.kampf.mpBonus = 0), (h.kampf.ansageMalus = 0));
      lageFelder(h, l);
      let vorher = h.kampf.lage?.u ?? ``;
      (neu || vorher !== ueberr) && ((h.kampf.kr.ueberr = ueberr), (h.kampf.kr.ueberrN = 0), (h.kampf.kr.ueberrPA = +(ueberr === `Hinterhalt`)));
      h.kampf.lage = { t: l.t, v: l.v, u: ueberr, ...(l.code ? { code: l.code } : {}) };
    },
  };
}
/** Nach dem Kampf gelten wieder normale Bedingungen. */
function lageLoesen(h) {
  h.kampf.lage && (lageFelder(h, null), delete h.kampf.lage);
}
/** 1.141: Kampfrunde des Helden der Runde des Meisters angleichen; null = nichts zu tun. */
function rundeFolgen(e, soll, t = Math.random) {
  let r = e.kampf.kr;
  if (r.ini === null || !(soll > 0) || r.nr === soll) return null;
  // neu dabei oder neuer Kampf: nur die Zahl übernehmen, sonst Runde für Runde weiterzählen
  if (!r.nr || soll < r.nr)
    return {
      text: `Kampfrunde ${soll}`,
      aenderung: (h) => {
        let rf = !h.kampf.kr.nr && !!h.kampf.kr.reitFehl;
        ((h.kampf.kr.nr = soll), aktionenLeeren(h), (h.kampf.kr.reitFehl = rf), (h.kampf.kr.lang = null), delete h.kampf.kr.wirkt, (h.kampf.kr.aup = 0));
      },
    };
  return neueKampfrunde(e, t);
}
function neueKampfrunde(e, t = Math.random) {
  let n = berechneWerte(e),
    r = e.kampf.kr,
    i = `Kampfrunde ${r.nr + 1}`,
    a = () => {};
  if (
    (r.ini !== null &&
      r.ini < 0 &&
      (i += ` – INI unter 0: In dieser Runde entfällt die Angriffsaktion (WdS S. 80).`),
    regelAn(e, `Schmerz`) &&
      r.amBoden > 0 &&
      (i +=
        r.amBoden > 1
          ? ` – noch ${r.amBoden - 1} KR am Boden`
          : ` – wieder auf den Beinen`),
    regelAn(e, `Abwarten`) &&
      r.abwarten &&
      (i += ` – die verzögerte Aktion wird übertragen, alle anderen Aktionen der letzten KR verfallen`),
    regelAn(e, `Ueberr`) && r.ueberr && r.ini !== null)
  ) {
    let o = new RechenSchritte(),
      s = bi(e, n, -2 * r.ueberrN, o, t);
    if (s.ok) {
      let e = Y(6, t);
      ((i += ` – Überraschung überwunden: ${s.text}; INI +${e} = ${r.ini + e}`),
        (a = (t) => {
          ((t.kampf.kr.ini = (t.kampf.kr.ini ?? 0) + e),
            (t.kampf.kr.ueberr = ``),
            (t.kampf.kr.ueberrN = 0));
        }));
    } else
      ((i += ` – Weiter überrascht: ${s.text}; nächste KR um ${2 * (r.ueberrN + 1)} erleichtert`),
        (a = (e) => {
          e.kampf.kr.ueberrN++;
        }));
  }
  // 1.158: Laden und lange Zauber laufen weiter
  if (r.lang) {
    let x = structuredClone(e);
    (aktionenLeeren(x), x.kampf.kr.amBoden > 0 && x.kampf.kr.amBoden--, langWeiter(x));
    i += ` – ${r.lang.name}: ${r.lang.rest < 1 ? `fertig` : x.kampf.kr.lang?.rest > 0 ? `läuft weiter, danach noch ${nAktionen(x.kampf.kr.lang.rest)}` : (x.kampf.kr.liste ?? []).length ? `in dieser Kampfrunde fertig (${nAktionen(x.kampf.kr.liste.length)})` : `am Boden abgebrochen`}`;
  }
  let _endet = (e.kampf.effekte ?? []).filter((x) => x.einheit === `KR` && x.rest <= 1).map((x) => x.name);
  (e.kampf.effekte ?? []).some((x) => x.einheit === `KR`) && (i += _endet.length ? ` – endet: ${_endet.join(`, `)}` : ` – Effekte laufen weiter`);
  return {
    text: i,
    aenderung: (e) => {
      ((e.kampf.effekte = (e.kampf.effekte ?? []).map((x) => (x.einheit === `KR` && x.rest < 999 ? { ...x, rest: x.rest - 1 } : x)).filter((x) => x.rest > 0)),
        (e.begleiter ?? []).forEach((b) => b.effekte?.length && (b.effekte = b.effekte.map((x) => (x.einheit === `KR` && x.rest < 999 ? { ...x, rest: x.rest - 1 } : x)).filter((x) => x.rest > 0))),
        e.kampf.kr.nr++,
        aktionenLeeren(e),
        (e.kampf.kr.aup = 0),
        e.kampf.kr.amBoden > 0 && e.kampf.kr.amBoden--,
        langWeiter(e),
        a(e));
    },
  };
}
/** Außerhalb des Kampfes ist geladen und nichts anvisiert */
const fkRuhe = (h) => ((h.kampf.fkm.zielen = 0), h.kampf.fk.forEach((w) => (delete w.leer, delete w.teil)));
function Ci(e, t = Math.random) {
  let n = (e.kampf.wundIgn ?? []).some((e) => e > 0),
    r = n ? Y(6, t) : 0;
  return {
    text:
      `Kampf beendet` +
      (n
        ? ` – die ignorierten Wunden sind wieder zu spüren: Erschöpfung +${r} (1W6)`
        : ``),
    aenderung: (e) => {
      ((e.kampf.kr = wi()),
        fkRuhe(e),
        (e.kampf.mpBonus = 0),
        (e.kampf.mpNurAT = !1),
        (e.kampf.ansageMalus = 0),
        (e.kampf.wundIgn = [0, 0, 0, 0, 0, 0, 0, 0]),
        r && (e.erschoepfung += r));
    },
  };
}
// 1.133: Welche Manöver zählen als Ansage (WdS S. 59)? Misslingen sie, ist die nächste Aktion erschwert.
// 1.155: Folge eines gestürzten Gegners (WdS S. 57)
var AM_BODEN = { name: `am Boden`, boden: !0, at: -3, pa: -3, rest: 1 };
var ohneAnsage = [`Angesagter Schuss`, `Gezielter Schuss`, `umgewandelte Abwehraktion`, `umgewandelte Angriffsaktion`, `Passierschlag`, `Schild gegen Fernkampf`, `Parade (Bruchtest)`];
function ansageMalus(e, y) {
  if (!y.name || ohneAnsage.includes(y.name) || /^Klingen/.test(y.name) || !(y.erschw > 0)) return 0;
  let a = y.ansage ?? y.erschw - Math.max(0, y.ohne ?? 0);
  return P(e, `Klingentänzer`) ? runden(a / 2) : a;
}
var wi = () => ({
  nr: 0,
  akt: 0,
  aup: 0,
  ini: null,
  ueberr: ``,
  ueberrN: 0,
  ueberrPA: 0,
  abwarten: !1,
  amBoden: 0,
  taktik: !1,
});
function Di(e, t) {
  if (!regelAn(e, `Stilwechsel`))
    throw new q(`Optionalregel Wechsel des Kampfstils ist ausgeschaltet.`);
  let n = e.kampf.nk.find((e) => e.id === t);
  if (!n || !n.talent2)
    throw new q(
      `Für diese Waffe ist kein zweites Kampftalent eingetragen (Waffe bearbeiten).`,
    );
  if ([`Raufen`, `Ringen`].includes(n.talent2))
    throw new q(
      `Für waffenlose Kampftechniken gelten eigene Regeln (WdS S. 89).`,
    );
  return {
    text: `Aktion Position: ${n.name} wird jetzt mit ${n.talent2} statt ${n.talent} geführt`,
    aenderung: (e) => {
      let n = e.kampf.nk.find((e) => e.id === t);
      (([n.talent, n.talent2] = [n.talent2, n.talent]), aktionNehmen(e, `x`));
    },
  };
}
function atemHolen(e) {
  let t = berechneWerte(e);
  return {
    text: `Atem holen (zwei Aktionen, gleichzeitig Orientieren möglich): AuP +${t.eig.KO}, Erschöpfung +1`,
    aenderung: (e) => {
      let frei = e.kampf.kr.ruhe === `orientieren`;
      if (!frei && freieAktionen(e) === 1) return langBeginnen(e, { art: `atem`, name: `Atem holen` }, 2);
      (J(e, `aup`, t.eig.KO, !0), e.erschoepfung++, frei || handlungBuchen(e, 2), (e.kampf.kr.ruhe = frei ? `` : `atem`));
    },
  };
}
/** Aktion Orientieren: INI wie mit gewürfelter 6 (WdS S. 55); Aufmerksamkeit: eine Aktion, keine Probe */
function orientieren(h, rnd = Math.random, iniWaffe = null, reit = null, klinge = P(h, `Klingentänzer`)) {
  if ((h.kampf.effekte ?? []).some((x) => x.name === AM_BODEN.name && x.rest > 0) || h.kampf.ks?.pos === `liegend`) throw new q(`Am Boden kannst du dich nicht orientieren (WdS S. 55).`);
  if (h.kampf.kr.rausch === `Blutrausch`) throw new q(`Im Blutrausch ist Orientieren nicht möglich (WdH S. 261).`);
  let w = berechneWerte(h), mali = w.maliLeP + w.maliAuP, pf = reitet(h) ? 1 : 0, a = P(h, `Aufmerksamkeit`), s = new RechenSchritte();
  if (h.kampf.kr.ini == null) throw new q(`Orientieren geht erst nach der Initiative.`);
  // 1.158: zu Pferd zählt die bessere Reiten-Probe, durch Kopfwunden verlorene INI bleibt verloren (WdS S. 55, 103)
  let reitPlus = reitet(h) ? Math.max(h.kampf.kr.reitPlus || 0, reit?.ok ? runden((reit.punkte ?? 0) / 2) : 0) : 0;
  let voll = (iniWaffe ?? w.iniEff ?? w.ini) + (klinge ? 12 : 6) - (h.kampf.kr.iniWund || 0) + reitPlus, k = Math.floor((h.talente?.Kriegskunst?.taw ?? 0) / 2), z = w.probe.IN + k - mali + pf, p = a ? 0 : Y(20, rnd), ok = a || p === 1 || (p !== 20 && p <= z),
    neu = ok ? Math.max(h.kampf.kr.ini, voll) : h.kampf.kr.ini;
  a ? s.z(`SF Aufmerksamkeit: eine Aktion, keine IN-Probe`, ``) : (s.z(`IN`, w.probe.IN), k && s.z(`Kriegskunst (halber TaW)`, `+${k}`), mali && s.z(`niedrige LeP/AuP`, `−${mali}`), pf && s.z(`zu Pferd: bessere Übersicht (WdS S. 103)`, `+1`), s.z(`Wurf (W20)`, p));
  reitPlus && s.z(`Reiten: halbe TaP*, bessere Probe (WdS S. 103)`, `+${reitPlus}`);
  h.kampf.kr.iniWund && s.z(`durch Kopfwunden verloren (WdS S. 55)`, `−${h.kampf.kr.iniWund}`);
  klinge && s.z(`Klingentänzer: INI-Basis +12 statt +6 (WdS S. 73)`, ``);
  s.z(`INI höchstens`, voll);
  return { titel: `Orientieren`, ok, wuerfel: a ? [] : [{ w: p, eig: `IN` }], schritte: s.schritte, text: `Orientieren (${a ? `eine Aktion` : `zwei Aktionen`}): ${ok ? (neu > h.kampf.kr.ini ? `INI steigt auf ${neu}` : `INI bleibt ${neu}`) : `IN-Probe misslungen, INI bleibt ${neu}`}${!a && h.kampf.kr.ruhe !== `atem` && freieAktionen(h) === 1 ? ` (nur eine Aktion frei: wirkt in der nächsten Kampfrunde, wenn nichts dazwischenkommt)` : ``}`,
    aenderung: (x) => {
      reitPlus && ok && (x.kampf.kr.reitPlus = reitPlus);
      // 1.158: gleichzeitig mit dem Atem holen möglich; sonst zwei Aktionen, notfalls bis in die nächste Kampfrunde (WdS S. 54f.)
      let frei = !a && x.kampf.kr.ruhe === `atem`;
      if (!a && !frei && freieAktionen(x) === 1) return langBeginnen(x, { art: `orientieren`, name: `Orientieren`, ini: neu }, 2);
      x.kampf.kr.ini = neu;
      // wer sich neu orientiert, hebt die Folge einer misslungenen Ansage auf (WdS S. 59)
      x.kampf.ansageMalus = 0;
      a ? aktionNehmen(x, `x`) : frei ? (x.kampf.kr.ruhe = ``) : (handlungBuchen(x, 2), (x.kampf.kr.ruhe = `orientieren`));
    } };
}
/** Blutrausch: jede Attacke kostet 2 AuP, ohne Ausdauer endet er (WdH S. 261); true = zu Ende */
function rauschAusdauer(h) {
  if (h.kampf.kr.rausch !== `Blutrausch`) return !1;
  J(h, `aup`, -2, !0);
  return berechneWerte(h).aup > 0 ? !1 : (delete h.kampf.kr.rausch, !0);
}
/** Folgen eines Patzers, die sich rechnen lassen: INI-Verlust und verlorene Aktionen */
function patzerFolge(text) {
  let m = /INI −(\d+)/.exec(text ?? ``);
  return m ? { ini: Number(m[1]), aktionen: /weiteren Aktionen/.test(text), boden: /Sturz: am Boden/.test(text) } : null;
}
function patzerAnwenden(h, f) {
  h.kampf.kr.ini != null && (h.kampf.kr.ini -= f.ini);
  f.boden && (h.kampf.ks.pos = `liegend`);
  f.aktionen && handlungBuchen(h, 2);
}
function bruchTest(e, t, n = Math.random) {
  let r = Y(6, n),
    i = Y(6, n),
    a = r + i,
    o =
      a <= e
        ? `${t} ZERBRICHT (${a} ≤ BF ${e}).`
        : a === 12
          ? `${t} hält; bei 12 bleibt der BF unverändert (${e}).`
          : `${t} hält; BF steigt auf ${e + 1}.`;
  return (
    a > e &&
      (o += ` Hält Waffe/Schild des Verteidigers, muss auch der Angreifer einen Bruchtest ablegen.`),
    {
      ok: a > e,
      wu: [r, i],
      text: o,
      neuBF: a > e && a !== 12 ? e + 1 : e,
    }
  );
}
var Ai = [
    `Gerade|R|AT|0|W|1W6|Ansage erhöht die TP(A); ohne Auspendeln Parade +4`,
    `Schwinger|R|AT|0|P|1W6|Ansage erschwert die gegnerische PA; ohne Auspendeln Parade +4`,
    `Tritt|R|AT|0|W|1W6|Ansage erhöht die TP(A); ohne Beinarbeit Parade +4`,
    `Hoher Tritt|R|AT|0|W|1W6|auch in DK Nahkampf; nur Auspendeln/Kreuzblock/Ausweichen/Waffenparade, sonst PA +4`,
    `Knie|R|AT|0|W|1W6+2|bei Frauen/Achaz 1W6; über Wundschwelle: 1W3 KR kampfunfähig, INI −2W6`,
    `Kopfstoß|R|AT|0|W|1W6|gegen bewaffnete Parade volle Waffen-TP für den Angreifer`,
    `Biss|R|AT|0|W|1W6|gegen bewaffnete Parade volle Waffen-TP für den Angreifer`,
    `Handkante|R|AT|0|W|1W6|über halbe KO: echte Wunde`,
    `Schmetterschlag|R|AT|0|W|1W6|SP(A) über Wundschwelle: KO-Probe oder 1W6 SR bewusstlos`,
    `Doppelschlag|R|AT|4|-|1W6|zwei Paraden nötig; jeder Hieb richtet TP(A) an`,
    `Fußfeger|R|AT|0|S|0|kein Schaden; Gegner GE-Probe, sonst am Boden; ohne Beinarbeit PA +4`,
    `Sprungtritt|R|AT|4|W|1W6+2|nur Ausweichen/Kreuzblock/Schild, Waffenparade +4; misslingt: GE-Probe`,
    `Knaufschlag|R|AT|0|W|1W6+2|auch in DK Nahkampf`,
    `Schmutzige Tricks|R|AT|0|-|0|1W6 AU- oder INI-Verlust; Rüstung hilft nicht`,
    `Schwanzschlag|R|AT|0|P|1W6|nur mit Schwanz`,
    `Schwanzfeger|R|AT|0|S|0|nur mit Schwanz; wie Fußfeger`,
    `Versteckte Klinge|R|AT|0|-|0|Waffe der DK Handgemenge mit Raufen-Werten (TP der Waffe)`,
    `Griff|G|AT|0|S|0|Gegner hat Erschwernis in Höhe der halben Ansage, solange der Griff hält`,
    `Klammer|G|AT|0|-|0|Ansage verstärkt die Klammer; Befreien per Ringen-PA oder KK-Probe`,
    `Niederringen|G|AT|0|S|0|Angreifer geht mit zu Boden; Ansage auf gegn. PA und folgende AT`,
    `Schwitzkasten|G|AT|0|-|0|unpariert: im Schwitzkasten; folgende AT +1,+2...: 1W6+1, +2 ... TP(A)`,
    `Wurf|G|AT|4|W|1W6|Gegner zu Boden; vorher Halten oder Griff nötig`,
    `Würgegriff|G|AT|0|-|1W6+2|folgende KR automatisch 1W6+2 TP(A); Befreien Ringen-AT um halbe KK erschwert`,
    `Halten|G|AT|0|P|0|Ansage erschwert die nächste gegnerische Aktion`,
    `Auspendeln|R|PA|0|-|0|ohne Auspendeln sind Paraden gegen Gerade, Hoher Tritt, Schmetterschlag, Schwinger +4`,
    `Beinarbeit|R|PA|0|-|0|ohne Beinarbeit sind Paraden gegen Fußfeger, Knie, Tritt +4`,
    `Block|R|PA|0|P|0|gelungen: Ansage erschwert die nächste gegnerische PA`,
    `Kreuzblock|R|PA|0|P|0|Ansage auf eigene Raufen-AT und gegnerische PA verteilt`,
    `Eisenarm|R|PA|0|-|0|Waffen parieren, nur TP(A) statt TP; Binden/Entwaffnen +4`,
    `Sprung|R|PA|0|-|0|Ausweichen nach oben, auch gegen Waffen; DK-Zuschläge`,
    `Halten (Parade)|G|PA|0|P|0|Ansage erschwert die nächste gegnerische Aktion`,
  ].map((e) => {
    let t = e.split(`|`);
    return {
      name: t[0],
      tal: t[1] === `R` ? `Raufen` : `Ringen`,
      art: t[2],
      erschw: Number(t[3]),
      ansage: t[4],
      tp: t[5],
      text: t[6],
    };
  }),
  ji = [
    [
      `Bornländisch`,
      `Auspendeln,Biss,Block,Fußfeger,Griff,Halten,Klammer,Knie,Kopfstoß,Niederringen,Schmutzige Tricks,Schwitzkasten,Tritt,Wurf,Würgegriff`,
    ],
    [
      `Gladiatorenstil`,
      `Auspendeln,Beinarbeit,Block,Doppelschlag,Eisenarm,Fußfeger,Gerade,Griff,Halten,Hoher Tritt,Klammer,Kopfstoß,Kreuzblock,Niederringen,Schwinger,Schwitzkasten,Sprung,Sprungtritt,Tritt,Wurf`,
    ],
    [
      `Hammerfaust`,
      `Auspendeln,Block,Doppelschlag,Eisenarm,Gerade,Handkante,Kreuzblock,Schmetterschlag,Schwinger`,
    ],
    [
      `Hruruzat`,
      `Auspendeln,Beinarbeit,Block,Doppelschlag,Eisenarm,Fußfeger,Gerade,Griff,Handkante,Hoher Tritt,Knie,Kopfstoß,Kreuzblock,Schwinger,Sprung,Sprungtritt,Tritt,Wurf`,
    ],
    [
      `Mercenario`,
      `Auspendeln,Beinarbeit,Block,Eisenarm,Fußfeger,Griff,Halten,Klammer,Knaufschlag,Knie,Kopfstoß,Niederringen,Schmutzige Tricks,Schwinger,Schwitzkasten,Sprung,Tritt,Versteckte Klinge,Wurf`,
    ],
    [
      `Unauer Schule`,
      `Auspendeln,Beinarbeit,Eisenarm,Fußfeger,Griff,Halten,Niederringen,Klammer,Schwitzkasten,Wurf`,
    ],
  ];
function Mi(e, t) {
  if (((t = t.replace(` (Parade)`, ``)), P(e, t))) return `SF ` + t;
  for (let [n, r] of ji) if (P(e, n) && `,${r},`.includes(`,${t},`)) return n;
  let n = e.rasse.toLowerCase();
  return (t === `Biss` && (n.includes(`ork`) || n.includes(`goblin`))) ||
    ((t === `Schwanzschlag` || t === `Schwanzfeger`) && n.includes(`achaz`))
    ? `Rasse`
    : ``;
}
/** Wirkung eines waffenlosen Manövers beim Gegner (WdS S. 87–93) */
function waffenlosFolge(name, ansage = 0) {
  let boden = [`Fußfeger`, `Schwanzfeger`].includes(name) ? [{ eig: `GE`, mod: 0, folge: AM_BODEN }] : [`Niederringen`, `Wurf`].includes(name) ? [{ hand: !0, an: !0, folge: AM_BODEN }] : [],
    halt = { Griff: [`im Griff`, Math.floor(ansage / 2)], Halten: [`gehalten`, ansage], Klammer: [`geklammert`, 0], Schwitzkasten: [`im Schwitzkasten`, 0], Würgegriff: [`im Würgegriff`, 0] }[name];
  return {
    folgen: [...boden, ...(halt ? [{ hand: !0, an: !0, folge: { name: halt[0], at: -halt[1], pa: -halt[1], rest: name === `Halten` ? 1 : 999 } }] : [])],
    finte: name === `Schwinger` || name === `Schwanzschlag` || name === `Niederringen` ? ansage : 0,
    iniWurf: name === `Schmutzige Tricks` ? `1W6` : ``,
  };
}
function Pi(e, t, n, r, i = Math.random, { krit = !1, klinge = `` } = {}) {
  // Versteckte Klinge: Schaden der geführten Waffe (WdS S. 93)
  if (n === `Versteckte Klinge`) {
    let l = _i(klinge || `1W6`, i), o = new RechenSchritte(), c = l.summe * (krit ? 2 : 1);
    return (o.z(`Trefferpunkte der Klinge ${klinge || `1W6`} (Würfel: ${l.txt})`, l.summe), krit && o.z(`Kritischer Treffer`, `×2`), { titel: `Versteckte Klinge`, ok: !0, punkte: c, tpA: !1, wuerfel: l.wuerfel ?? [], schritte: o.schritte, text: `${c} TP` });
  }
  let a = berechneWerte(e),
    o = new RechenSchritte(),
    s = Y(6, i),
    c = s,
    wu = [{ w: s, s: 6 }];
  o.z(`1W6`, s);
  let l = /\+(\d+)/.exec(t);
  if (
    (l && ((c += Number(l[1])), o.z(`Zuschlag`, mitVorzeichen(Number(l[1])))),
    P(e, `Hruruzat`) && /tritt/i.test(n))
  ) {
    let e = Y(6, i);
    ((c += e), wu.push({ w: e, s: 6 }), o.z(`Hruruzat: Tritte 2W6`, `+` + e));
  }
  // 1.134: Zat – bei Pasch im Trittschaden weiterwürfeln (WdS S. 90)
  for (let k = 0; k < 20 && P(e, `Hruruzat`) && /tritt/i.test(n) && wu.length >= 2 && wu.at(-1).w === wu.at(-2).w; k++) {
    let x = Y(6, i),
      y = Y(6, i);
    ((c += x + y), wu.push({ w: x, s: 6 }, { w: y, s: 6 }), o.z(`Zat (Pasch): zusätzlich 2W6`, `+${x + y}`));
  }
  // Biss von Orks und Goblins: echte TP, TP/KK 13/5 (WdS S. 87)
  let ra = (e.rasse ?? ``).toLowerCase(),
    bissEcht = n === `Biss` && (ra.includes(`ork`) || ra.includes(`goblin`));
  bissEcht && ra.includes(`ork`) && !/\+1/.test(t) && ((c += 1), o.z(`Biss (Ork): 1W6+1`, `+1`));
  krit && ((c *= 2), o.z(`Kritischer Treffer: Würfel und Zuschlag verdoppelt`, `×2`));
  if (regelAn(e, `TPKK`)) {
    let [k0, ks] = bissEcht ? [13, 5] : [10, 3],
      e = Math.trunc((a.eig.KK - k0) / ks);
    e && ((c += e), o.z(`TP/KK ${k0}/${ks} (KK ${a.eig.KK})`, mitVorzeichen(e)));
  }
  c = Math.max(0, c);
  let u = Ai.find((e) => e.name === n);
  return (
    r > 0 &&
      u &&
      (u.text.includes(`erhöht die TP`) || u.name === `Knaufschlag`) &&
      ((c += r), o.z(`Ansage`, mitVorzeichen(r))),
    o.z(
      bissEcht ? `= TP (echte Trefferpunkte)` : `= TP(A) (minus RS des Gegners, voll von AU, halb von LE; Wundschwelle +2)`,
      c,
    ),
    {
      titel: `Waffenloser Schaden`,
      ok: !0,
      punkte: c,
      tpA: !bissEcht,
      wuerfel: wu,
      schritte: o.schritte,
      text: bissEcht ? `${c} TP – RS abziehen` : `${c} TP(A) – RS abziehen, voll von der AU, halb von der LE; Wundschwelle des Gegners +2`,
    }
  );
}
/** Schild oder Zweihandwaffe zu Pferd: alle Reiten-Proben +4 (WdS S. 103) */
function reitLast(e) {
  let w = e.kampf.nk.find((x) => x.id === e.kampf.waffe);
  return reitet(e) && (e.kampf.neben === `Schild` || zweihaendig(w)) ? 4 : 0;
}
function Fi(e) {
  let t = berechneWerte(e),
    n = e.kampf.reittier;
  return (
    {
      ungearbeitet: 6,
      unerfahren: 3,
      erprobt: 0,
      geschult: 0, // Bonus erst nach dem Halbieren (WdS S. 101)
    }[n.ausb] +
    (n.sattel ? 0 : 6) +
    3 * Math.max(0, n.gegner - 1) +
    Math.max(0, t.beEff - 2) +
    3 * t.wunden +
    3 * n.wunden +
    n.gelaende +
    reitLast(e)
  );
}
function Ii(e, t, n) {
  let r = Fi(e) + t;
  if (
    (n.z(
      `Zuschläge (Reittier, Sattel, Gegner, BE, Wunden, Gelände${reitLast(e) ? `, Schild/Zweihandwaffe +4` : ``})`,
      mitVorzeichen(Fi(e)),
    ),
    t && n.z(`weitere Zuschläge`, mitVorzeichen(t)),
    r > 0)
  ) {
    if (P(e, `Kriegsreiterei`)) {
      let e = Math.floor(r / 4 + 0.5);
      (n.z(`Kriegsreiterei: Zuschläge geviertelt`, mitVorzeichen(-(r - e))),
        (r = e));
    } else if (P(e, `Reiterkampf`)) {
      let e = Math.floor(r / 2 + 0.5);
      (n.z(`Reiterkampf: Zuschläge halbiert`, mitVorzeichen(-(r - e))),
        (r = e));
    }
  }
  e.kampf.reittier.ausb === `geschult` && ((r -= 3), n.z(`geschultes Pferd`, `−3`));
  return r;
}
function Li(e, t, n = Math.random) {
  let r = t <= 5 ? 1 : t <= 15 ? 2 : 3,
    i = Y(6, n);
  return (
    r >= 2 && (i += Y(6, n)),
    r === 3 && (i += Y(6, n)),
    e === 1
      ? {
          tp: i + 4,
          a: !0,
        }
      : e === 3
        ? {
            tp: i + 5,
            a: !1,
          }
        : {
            tp: i + [6, 8, 10][r - 1],
            a: !1,
          }
  );
}
var Ri = [
  [`Reiter im Gestech / Kriegslanze`, 5],
  [`Reittier von vorn`, 3],
  [`Fußkämpfer mittelgroß`, 4],
  [`Fußkämpfer: Rumpf`, 6],
  [`Fußkämpfer: Arm/Kopf`, 8],
  [`Fußkämpfer: Bein`, 10],
  [`großes Ziel`, 2],
  [`sehr großes Ziel`, 0],
  [`kleines Ziel`, 6],
  [`Turnier`, 5],
  [`sehr kleines Ziel`, 9],
  [`winziges Ziel`, 12],
];

// 1.98: Waffenmeister nach WdS S. 190f. – 15 Punkte Boni, Grundkosten, Voraussetzungen
var WM_PUNKTE = 15;
function wmManoeverListe() {
  // nur Manöver mit automatischem Zuschlag dürfen erleichtert werden (WdS S. 190)
  return [...new Set([...[...di, ...fi].filter((m) => m.id && (/^\+\s?\d/.test(m.hinweis ?? ``) || m.params?.some((p) => p.opts))).map((m) => m.name), `Ausfall`, `Doppelangriff`, `Gegenhalten`])].filter((n) => [...di, ...fi].some((m) => m.name === n));
}
function wmWaffeInfo(h) {
  let w = h.kampf.wms, n = (w.waffe ?? ``).trim().toLowerCase(),
    nk = h.kampf.nk.find((x) => x.name?.toLowerCase() === n) ?? h.kampf.nk.find((x) => n && x.name?.toLowerCase().includes(n)),
    fk = h.kampf.fk.find((x) => x.name?.toLowerCase() === n) ?? h.kampf.fk.find((x) => n && x.name?.toLowerCase().includes(n)),
    waffe = nk ?? fk ?? null,
    talent = waffe?.talent ?? ``,
    kt = _n.get(talent);
  return { waffe, talent, spalte: kt?.spalte ?? ``, fern: !!fk || kt?.art === `FK`, nk: !!nk };
}
function wmPunkte(h) {
  let w = h.kampf.wms, i = wmWaffeInfo(h), z = [], grenze = [];
  i.spalte === `C` && z.push([`Grundkosten: Talent ${i.talent} (Spalte C)`, 4]);
  i.spalte === `D` && z.push([`Grundkosten: Talent ${i.talent} (Spalte D)`, 2]);
  (i.fern || /Peitsche|Lanzenreiten/.test(i.talent)) && z.push([`Grundkosten: reine Angriffswaffe`, 4]);
  (w.waffen ?? []).filter(Boolean).length && z.push([`Grundkosten: mehrere ähnliche Waffen`, 2]);
  w.ini && z.push([`INI +${w.ini} (je 3)`, 3 * w.ini]);
  w.at && z.push([`${i.fern ? `FK` : `AT`} +${w.at} (je 5)`, 5 * w.at]);
  w.pa && z.push([`PA +${w.pa} (je 5)`, 5 * w.pa]);
  w.tpkk && z.push([`TP/KK −${w.tpkk}/−${w.tpkk} (je 2)`, 2 * w.tpkk]);
  let mm = Object.entries(w.manL ?? {}).filter(([, v]) => v > 0);
  for (let [m, v] of mm) z.push([`${m} erleichtert um ${v}`, v]);
  w.zusatz && z.push([`zusätzlich erlaubtes Manöver: ${w.zusatz}`, 5]);
  w.reich && z.push([`Reichweite +${w.reich * 10} %`, w.reich]);
  w.gezielt && z.push([`Zuschlag Gezielter Schuss −1`, 2]);
  w.ladezeit && z.push([`Ladezeit halbiert`, 5]);
  for (let x of w.sonder ?? []) x?.t && z.push([x.t, Math.max(2, Math.min(5, x.p || 2))]);
  // Grenzen
  (w.ini ?? 0) > 2 && grenze.push(`INI-Bonus höchstens 2`);
  ((w.at ?? 0) > 2 || (w.pa ?? 0) > 2) && grenze.push(`AT-/PA-Bonus höchstens je 2`);
  (w.tpkk ?? 0) > 2 && grenze.push(`TP/KK höchstens −2/−2`);
  w.tpkk && ![`Dolche`, `Fechtwaffen`].includes(i.talent) && grenze.push(`TP/KK-Verbesserung nur bei Dolchen und Fechtwaffen`);
  mm.filter(([, v]) => v > 2).length > 1 && grenze.push(`Nur ein Manöver darf um mehr als 2 (höchstens 4) erleichtert werden`);
  mm.some(([, v]) => v > 4) && grenze.push(`Manöver höchstens um 4 erleichtert`);
  (w.reich ?? 0) > 2 && grenze.push(`Reichweite höchstens +20 %`);
  w.ladezeit && !/Armbrust/.test(i.talent) && grenze.push(`Ladezeit halbieren nur bei Armbrüsten`);
  (w.waffen ?? []).filter(Boolean).length > 2 && grenze.push(`Höchstens drei ähnliche Waffen`);
  let summe = z.reduce((a, [, p]) => a + p, 0);
  summe > WM_PUNKTE && grenze.push(`${summe} von ${WM_PUNKTE} Punkten – zu viel`);
  return { zeilen: z, summe, frei: WM_PUNKTE - summe, grenze, info: i };
}
function wmVoraussetzungen(h, werte) {
  let w = h.kampf.wms, i = wmWaffeInfo(h),
    kampfAP = Object.keys(h.sf).reduce((a, n) => a + (sfDaten.get(n)?.bereich === `Kampf` ? sfDaten.get(n)?.ap ?? 0 : 0), 0),
    taw = h.kampf.talente?.[i.talent]?.taw ?? null,
    eig = (w.eig ?? []).filter(([e, v]) => e && v),
    summe = eig.reduce((a, [, v]) => a + Number(v), 0),
    l = [
      [`2.500 AP in Kampf-Sonderfertigkeiten (hat ${kampfAP})`, kampfAP >= 2500],
      [`TaW ${i.talent || `der Waffe`} mindestens 18${taw !== null ? ` (hat ${taw})` : ``}`, (taw ?? 0) >= 18],
      [`Spezialisierung auf die Waffe`, !!i.waffe?.spez],
      [`Eigenschaften: zwei aus MU, IN, FF, GE, KK mit zusammen mindestens 32${eig.length ? ` (${eig.map(([e, v]) => `${e} ${v}`).join(`, `)})` : ` – bitte festlegen`}`, eig.length === 2 && summe >= 32],
    ];
  eig.some(([e]) => e === `GE`) && l.push([`GE-Anforderung mindestens 13`, eig.find(([e]) => e === `GE`)[1] >= 13]);
  for (let [e, v] of eig) l.push([`${e} ${v} (hat ${werte?.eig?.[e] ?? `?`})`, (werte?.eig?.[e] ?? 0) >= v]);
  return l;
}
// Manöver-Erleichterungen als Text für die Berechnung („Finte:2; Todesstoß:3“)
function wmManText(w) {
  return Object.entries(w.manL ?? {}).filter(([, v]) => v > 0).map(([m, v]) => `${m}:${v}`).join(`; `);
}

// 1.98.1: Reichweiten (Schritt) der Fernwaffe; Waffenmeister +10 % je Punkt (WdS S. 190)
function fkAktuelleWaffe(h) {
  return h.kampf.fk.find((x) => x.id === h.kampf.waffe) ?? h.kampf.fk[0] ?? null;
}
// 1.105.1: Regeln der Pfeil- und Bolzentypen (Arsenal S. 46–48), soweit sie sich rechnen lassen
const GESCHOSS_WERTE = {
  'Gehärteter Kriegspfeil / -bolzen': { rs: `RS des Ziels halbiert`, rsF: 0.5 },
  'Kettenbrecher': { rs: `RS aus Kette/Stoff 0, aus Misch-/Lederrüstung halbiert` },
  'Stumpfer Pfeil / Bolzen': { reichHalb: true, tpA: true },
  'Sehnen- / Seilschneider': { reichHalb: true, tpW: `1W6`, rs: `RS des Ziels verdoppelt`, rsF: 2 },
  'Brandpfeil / Brandbolzen': { reichHalb: true, probe: 4, tpA: true },
};
// 1.108: Köcher – Anzahl je Pfeil- bzw. Bolzentyp (w.koecher = { Typ: Anzahl }); ohne Köcher gilt der alte Zähler w.munition
const GESCHOSS_STANDARD = `Jagdpfeil / Jagdbolzen`;
function geschossName(w) {
  return w?.geschoss && !/^Jagd/.test(w.geschoss) ? w.geschoss : GESCHOSS_STANDARD;
}
function munitionVorrat(w) {
  if (!w) return null;
  if (w.koecher && [`Bogen`, `Armbrust`].includes(w.talent)) {
    let v = w.koecher[geschossName(w)];
    return v == null ? null : v;
  }
  return w.munition ?? null;
}
function munitionAbziehen(w, anzahl = 1) {
  if (!w) return;
  if (w.koecher && [`Bogen`, `Armbrust`].includes(w.talent)) {
    let k = geschossName(w);
    w.koecher[k] != null && (w.koecher[k] = Math.max(0, w.koecher[k] - anzahl));
  } else w.munition != null && (w.munition = Math.max(0, w.munition - anzahl));
}
function koecherText(w) {
  if (!w?.koecher) return w?.munition == null ? `` : `Munition ${w.munition}`;
  return Object.entries(w.koecher).filter(([, n]) => n != null).map(([k, n]) => `${k.split(` /`)[0].replace(/pfeil$|bolzen$/i, (x) => x)} ${n}`).join(`, `);
}
function geschossRegel(w) {
  if (!w?.geschoss || ![`Bogen`, `Armbrust`].includes(w.talent)) return null;
  let m = ARSENAL_DATEN.munition.find((x) => x.name === w.geschoss);
  return m ? { name: m.name, seite: m.seite, text: m.regel, ...(GESCHOSS_WERTE[m.name] ?? {}) } : null;
}
function fkReichweiten(h, w = fkAktuelleWaffe(h)) {
  let z = String(w?.reichweiten ?? ``).split(`(`)[0].match(/\d+/g)?.map(Number) ?? [];
  if (z.length < 5) return null;
  let f = w && Wr(h, w.name) && h.kampf.wms.reich ? 1 + 0.1 * Math.min(2, h.kampf.wms.reich) : 1;
  geschossRegel(w)?.reichHalb && (f /= 2);
  return z.slice(0, 5).map((x) => Math.round(x * f));
}
// 1.153: Entfernung von der Karte (setzt die Oberfläche ein), sonst die eingetragene
const kartenFk = { lies: () => null };
function fkSchritt(h) {
  let k = kartenFk.lies();
  return k && k.held === h.id && k.n > 0 && k.n !== k.hand ? k.n : Number(h.kampf.fkm.schritt) || 0;
}
/** Schritt über der größten Reichweite der Waffe? */
function fkAusserReichweite(h) {
  let s = fkSchritt(h), rw = !h.kampf.fkm.maxEntf && s > 0 ? fkReichweiten(h) : null;
  return !!rw && s > rw[rw.length - 1];
}
function fkEntfIndex(h, notiz) {
  let t = h.kampf.fkm;
  if (t.maxEntf) return 0;
  let s = fkSchritt(h), rw = s > 0 ? fkReichweiten(h) : null;
  if (!rw) return ni(jn.entf, t.entf);
  let i = rw.findIndex((x) => s <= x), aus = i < 0;
  i < 0 && (i = 4);
  notiz?.push?.(`Entfernung ${s} Schritt → ${jn.entf[i]} (Reichweiten ${rw.join(`/`)} Schritt${rw.join() !== String(fkReichweiten({ ...h, kampf: { ...h.kampf, wms: { ...h.kampf.wms, reich: 0 } } })) ? `, Waffenmeister` : ``})${aus ? ` – außer Reichweite!` : ``}`);
  return i;
}
// Ladezeit in Aktionen; Waffenmeister bei Armbrüsten halbiert (WdS S. 190)
// 1.105.2: Schnellladen (Bogen) −1 Aktion, mind. 1; Schnellladen (Armbrust) ¾ der Ladezeit; nur bis BE 4 (WdS S. 76)
function fkLadezeit(h, w) {
  let n = parseInt(String(w?.ladezeit ?? ``)) || 0,
    roh = n,
    posten = [],
    halb = !!(n && w && Wr(h, w.name) && h.kampf.wms.ladezeit && /Armbrust/.test(w.talent ?? ``));
  halb && ((n = Math.ceil(n / 2)), posten.push([`Waffenmeister: halbiert (WdS S. 190)`, n]));
  n && w?.talent === `Belagerungswaffen` && P(h, `Geschützmeister`) && ((n = Math.ceil((n * 3) / 4)), posten.push([`SF Geschützmeister: drei Viertel, aufgerundet (WdH S. 279)`, n]));
  let art = /Armbrust/.test(w?.talent ?? ``) ? `Armbrust` : /Bogen/.test(w?.talent ?? ``) ? `Bogen` : null,
    sf = art && [`Schnellladen (${art})`, `Schnellladen`].find((k) => h.sf?.[k]);
  if (n && sf) {
    let be = berechneWerte(h).beEff,
      quelle = h.sf[sf].ausEffekt ? ` aus ${h.kampf?.effekte?.find((x) => x.id === h.sf[sf].ausEffekt)?.name ?? `Effekt`}` : ``;
    if (be > 4) posten.push([`SF ${sf}${quelle}: wirkt nicht (BE ${be} > 4)`, n]);
    else
      art === `Bogen`
        ? ((n = Math.max(1, n - 1)), posten.push([`SF ${sf}${quelle}: −1 Aktion (mind. 1)`, n]))
        : ((n = Math.ceil((n * 3) / 4)), posten.push([`SF ${sf}${quelle}: drei Viertel, aufgerundet`, n]));
    // LC: Wer Schnellladen schon beherrscht, lädt unter einem Effekt, der es verleiht (Axxeleratus), eine weitere Aktion schneller
    let zus = !h.sf[sf].ausEffekt && be <= 4 && (h.kampf?.effekte ?? []).find((x) => x.rest > 0 && x.sf?.some((k) => k.startsWith(`Schnellladen`)));
    zus && ((n = Math.max(1, n - 1)), posten.push([`${zus.name}: SF schon beherrscht, −1 Aktion (mind. 1; FF-Probe)`, n]));
  }
  n && reitet(h) && !P(h, `Berittener Schütze`) && ((n = Math.ceil(n * 1.5)), posten.push([`zu Pferd: anderthalbfach (WdS S. 103)`, n]));
  return { n, roh, halb, posten, text: [`${roh}`, ...posten.map(([t, v]) => `${t} → ${v}`)].join(`; `) };
}

export { rauschAusdauer, orientieren, patzerFolge, patzerAnwenden, fkAusserReichweite, waffenlosFolge, AM_BODEN };
export {
  zeitVergeht,
  geschossName,
  munitionVorrat,
  munitionAbziehen,
  koecherText,
  GESCHOSS_STANDARD,
  geschossRegel,
  GESCHOSS_WERTE,
  fkAktuelleWaffe,
  fkEntfIndex,
  fkSchritt,
  kartenFk,
  fkLadezeit,
  fkReichweiten,
  WM_PUNKTE,
  wmManText,
  wmManoeverListe,
  wmPunkte,
  wmVoraussetzungen,
  wmWaffeInfo,
  Wr,
  Gr,
  Kr,
  qr,
  Jr,
  Yr,
  Xr,
  ei,
  schildEBE,
  ansageMalus,
  nebenMods,
  ti,
  ni,
  ri,
  sichtNK,
  wasserNK,
  ii,
  q,
  ai,
  oi,
  fkSichtKl,
  si,
  ci,
  li,
  ui,
  di,
  fi,
  pi,
  mi,
  hi,
  _i,
  J,
  bi,
  neueKampfrunde,
  zielBonus,
  rundeFolgen,
  lageUebernehmen,
  lageLoesen,
  Ci,
  wi,
  Di,
  atemHolen,
  bruchTest,
  Ai,
  ji,
  Mi,
  Pi,
  Fi,
  Ii,
  Li,
  Ri,
};

/** 1.157: Zeit außerhalb des Kampfes – laufende Effekte ablaufen lassen; gibt die beendeten Namen zurück */
function zeitVergeht(h, { stunden = 0, tage = 0 }) {
  let je = { Aktionen: 1 / 2400, KR: 1 / 1200, Minuten: 1 / 60, SR: 1 / 12, Stunden: 1 },
    std = stunden + Math.max(0, tage - 1) * 24,
    ende = [],
    weiter = (l) =>
      (l ?? []).flatMap((x) => {
        if (!(x.rest > 0) || x.rest >= 999) return [x];
        // kurze Wirkungen überdauern keinen Tageswechsel
        let rest = x.einheit === `Tage` ? x.rest - tage : tage > 0 && x.einheit !== `Stunden` && je[x.einheit] ? 0 : je[x.einheit] ? Math.ceil(x.rest - std / je[x.einheit] - 1e-9) : x.rest;
        return rest > 0 ? [rest === x.rest ? x : { ...x, rest }] : (ende.push(x.name), []);
      });
  h.kampf.effekte = weiter(h.kampf.effekte);
  for (let b of h.begleiter ?? []) b.effekte?.length && (b.effekte = weiter(b.effekte));
  return ende;
}
