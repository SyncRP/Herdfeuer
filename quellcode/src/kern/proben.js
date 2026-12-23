// Herdfeuer – Rechenkern: proben (seit 1.93.3 aus app.js ausgelagert)
import { EIGENSCHAFTEN, berechneWerte, effektZeilen, eigModListe, sfDaten } from './werte.js';

var la = (e) => EIGENSCHAFTEN.includes(e),
  // 1.94: jeder W20/W6 geht an die Glücksstatistik (wuerfelHorcher)
  Y = (e, t = Math.random) => {
    let w = 1 + Math.floor(t() * e);
    (e === 20 || e === 6) && (wuerfelHorcher.f?.(e, w), wuerfelPuffer.push({ s: e, w, t: Date.now() }), wuerfelPuffer.length > 40 && wuerfelPuffer.shift());
    return w;
  },
  wuerfelHorcher = { f: null },
  // 1.111: zuletzt geworfene W20/W6 für den animierten Würfelteller
  wuerfelPuffer = [],
  mitVorzeichen = (e) => (e > 0 ? `+${e}` : `${e}`),
  RechenSchritte = class {
    schritte = [];
    z(e, t = ``, n) {
      this.schritte.push({
        text: e,
        wert: String(t),
        eig: n,
      });
    }
  };
function sfBoni(e, t, n, r) {
  let i = 0,
    a = Math.max(0, e.aufrecht),
    o = a > 0 && !!e.sf.Simultanzaubern,
    s = (e, t) => {
      t && (r?.z(e, mitVorzeichen(t)), (i += t));
    };
  return (
    n === `TAL` || n === `ZAU`
      ? (s(`Niedrige LeP`, 3 * t.maliLeP),
        s(`Niedrige AuP`, 3 * t.maliAuP),
        n === `ZAU`
          ? (t.wunden > 0 && s(`${t.wunden} Wunde(n) je +2`, 2 * t.wunden),
            a > 0 &&
              s(
                `${a} aufrechterhaltene(r) Zauber${o ? ` (Simultanzaubern)` : ``}`,
                (o ? 1 : 3) * a,
              ))
          : a > 0 && !o && s(`${a} aufrechterhaltene(r) Zauber`, 3 * a))
      : (n === `EIG` || n === `FK` || n === `AT`) &&
        (s(`Niedrige LeP`, t.maliLeP),
        s(`Niedrige AuP`, t.maliAuP),
        a > 0 && !o && s(`${a} aufrechterhaltene(r) Zauber`, a)),
    i
  );
}
function da(e, t, n = ``, r = ``) {
  if (((e = (e || ``).trim()), !e || e === `*`)) return !0;
  for (let i of e.split(`;`)) {
    i = i.trim();
    let e = i.toLowerCase();
    if (e.startsWith(`gruppe:`)) {
      if (n && i.slice(7).trim().toLowerCase() === n.trim().toLowerCase())
        return !0;
    } else if (e.startsWith(`merkmal:`)) {
      let e = i.slice(8).trim();
      if (e && r.toLowerCase().includes(e.toLowerCase())) return !0;
    } else if (i && e === t.trim().toLowerCase()) return !0;
  }
  return !1;
}
function fa(e, t, n, r = ``, i = ``) {
  let a = [];
  // 1.94: laufende Effekte mit Wert „alle Proben“ (positiv = erleichtert)
  if (/^(eigenschafts|talent|zauber|liturgie)probe$/i.test(t))
    for (let [name, w] of effektZeilen(e, `probe`)) a.push({ name, wert: w, abfrage: ``, label: `Effekt ${name}` });
  // 1.105: Effekte auf alle Talent- bzw. Zauberproben und auf einzelne Talente
  /^talentprobe$/i.test(t) && [...effektZeilen(e, `talent`), ...effektZeilen(e, `t:${n}`)].forEach(([name, w]) => a.push({ name, wert: w, abfrage: ``, label: `Effekt ${name}` }));
  /^zauberprobe$/i.test(t) && effektZeilen(e, `zauber`).forEach(([name, w]) => a.push({ name, wert: w, abfrage: ``, label: `Effekt ${name}` }));
  // 1.101: Vor- und Nachteile, die in passenden Proben abgefragt werden (WdH)
  for (let [vn, x] of Object.entries(e.vn ?? {})) {
    let w = x?.stufe ?? 0, z = x?.ziel ? ` (${x.ziel})` : ``, tal = /^talentprobe$/i.test(t), zau = /^zauberprobe$/i.test(t);
    vn === `Weltfremd` && w && /^(eigenschafts|talent)probe$/i.test(t) && a.push({ name: `VN Weltfremd`, wert: -w, abfrage: `fragen`, label: `Weltfremd${z}`, text: `Die Probe berührt diesen Bereich: erschwert um ${w} (WdH S. 273).` });
    vn === `Sensibler Geruchssinn` && w && tal && n === `Selbstbeherrschung` && a.push({ name: `VN Geruchssinn`, wert: -w, abfrage: `fragen`, label: `Sensibler Geruchssinn`, text: `Gegen Gestank: erschwert um ${w} (WdH S. 270).` });
    vn === `Herausragender Sinn` && tal && n === `Sinnenschärfe` && a.push({ name: `VN Sinn`, wert: 5 * Math.max(1, w), abfrage: `fragen`, label: `Herausragender Sinn${z}`, text: `Probe mit diesem Sinn: erleichtert um ${5 * Math.max(1, w)} (WdH S. 253).` });
    vn === `Eingeschränkter Sinn` && tal && n === `Sinnenschärfe` && a.push({ name: `VN Sinn eingeschränkt`, wert: -5, abfrage: `fragen`, label: `Eingeschränkter Sinn${z}`, text: `Probe mit diesem Sinn: erschwert um 5 (WdH S. 262).` });
    vn === `Fluch der Finsternis` && w && zau && a.push({ name: `VN Fluch der Finsternis`, wert: -w, abfrage: `fragen`, label: `Bei Tag (Fluch der Finsternis)`, text: `Zauber bei Tag: erschwert um ${w} (WdH S. 263).` });
    vn === `Madas Fluch` && zau && a.push({ name: `VN Madas Fluch`, wert: -Math.max(1, w), abfrage: `fragen`, label: `Vollmond ±3 Tage (Madas Fluch)`, text: `Drei Tage vor bis drei Tage nach Vollmond, Tag und Nacht: erschwert um ${Math.max(1, w)} (WdH S. 266).` });
    vn === `Wesen der Nacht` && w && zau && a.push({ name: `VN Wesen der Nacht`, wert: w, abfrage: `fragen`, label: `Bei Nacht (Wesen der Nacht)`, text: `Zauber bei Nacht: erleichtert um ${w} (WdH S. 258).` });
  }
  for (let o of Object.keys(e.sf)) {
    let e = sfDaten.get(o);
    e &&
      e.typ.toLowerCase() === t.toLowerCase() &&
      da(String(e.ziel ?? ``), n, r, i) &&
      a.push(e);
  }
  return a;
}
function pa(e, t, n) {
  let r = 0;
  for (let i of e) {
    let e = t[i.name];
    if (!(i.abfrage !== `fragen` || (e !== void 0 && e !== !1))) continue;
    let a =
      String(i.wert).trim() === `?` ? Number(e) || 0 : Number(i.wert) || 0;
    a && ((r += a), n.z(i.label ?? `SF ` + i.name, mitVorzeichen(-a)));
  }
  return r;
}
function wuerfle3W20(e, t, n, r, i = ``) {
  let a = Y(20, n);
  if (
    (t.z(`= Zielwert`, e), t.z(`Wurf (W20)`, a, i), !r && (a === 1 || a === 20))
  )
    return {
      ok: a === 1,
      wu: [a],
      text:
        a === 1
          ? `GELUNGEN (eine 1 gelingt immer)`
          : `MISSLUNGEN (eine 20 misslingt immer)`,
      kritisch: !1,
      patzer: !1,
    };
  if (a === 1) {
    let r = Y(20, n);
    return (
      t.z(`Bestätigungswurf (W20)`, r),
      {
        ok: !0,
        wu: [a, r],
        text:
          r <= e
            ? `GLÜCKLICHER WURF (1, bestätigt mit ${r})`
            : `GELUNGEN (1, nicht bestätigt: ${r})`,
        kritisch: r <= e,
        patzer: !1,
      }
    );
  }
  if (a === 20) {
    let r = Y(20, n);
    return (
      t.z(`Bestätigungswurf (W20)`, r),
      {
        ok: !1,
        wu: [a, r],
        text:
          r > e
            ? `PATZER! (20, bestätigt mit ${r})`
            : `MISSLUNGEN (20, kein Patzer: ${r})`,
        kritisch: !1,
        patzer: r > e,
      }
    );
  }
  t.z(`Rest (Zielwert − Wurf)`, e - a);
  let o = a <= e;
  return {
    ok: o,
    wu: [a],
    text: `${o ? `GELUNGEN` : `MISSLUNGEN`} (Wurf ${a} gegen ${e}, Rest ${e - a})`,
    kritisch: !1,
    patzer: !1,
  };
}
function eigenschaftsProbe(e, t, n, r, i = Math.random) {
  let a = new RechenSchritte(),
    o = t.probe[n] ?? t.eig[n],
    _t = e.eig[n]?.temp ?? 0,
    _ef = effektZeilen(e, n);
  a.z(`Eigenschaftswert ${n}`, t.eig[n] - _t - _ef.reduce((s, [, w]) => s + w, 0));
  _t && a.z(`vorübergehende Änderung ${n}`, mitVorzeichen(_t));
  for (let [name, w] of _ef) a.z(`Effekt ${name}`, mitVorzeichen(w));
  for (let [t, r] of eigModListe(e, n)) a.z(t, mitVorzeichen(r));
  o !== t.eig[n] && a.z(`= ${n} für die Probe`, o);
  a.z(`Erschwernis (eingegeben)`, mitVorzeichen(r.mod));
  let s = pa(fa(e, `Eigenschaftsprobe`, n), r.sf ?? {}, a),
    c = sfBoni(e, t, `EIG`, a),
    l = wuerfle3W20(o - r.mod + s - c, a, i, !1, n);
  return {
    titel: `Eigenschaftsprobe ${n}`,
    ok: l.ok,
    text: `${n}-Probe: ${l.text}`,
    wuerfel: l.wu.map((e) => ({
      w: e,
      eig: n,
    })),
    schritte: a.schritte,
  };
}
function ba(e, t, n = !1) {
  let r = [],
    i = !!e.vn[`Zäher Hund`] || !!e.vn.Eisern;
  return (
    t.lep <= 0
      ? r.push(`LeP ${t.lep}, lebensbedrohlich`)
      : t.lep <= 5 && !i && r.push(`LeP ${t.lep} (≤ 5)`),
    t.aup <= 0 &&
      t.aupMax > 0 &&
      r.push(`AuP 0` + (n ? `: Zaubern unmöglich` : ``)),
    r.join(`, `)
  );
}
var xa = [`Mag`, `Elf`, `Hex`, `Dru`, `Geo`, `Sch`, `Srl`, `Ach`, `Bor`, `Kri`],
  Sa = {
    Mag: `Gildenmagier`,
    Elf: `Elfen`,
    Hex: `Hexen`,
    Dru: `Druiden`,
    Geo: `Geoden`,
    Sch: `Schelme`,
    Srl: `Scharlatane`,
    Ach: `Achaz`,
    Bor: `Borbaradianer`,
    Kri: `Kristallomanten`,
  };
function Ca(e) {
  let t = (e || ``).toLowerCase();
  return /mag|dru|bor|srl|scharl|geo|alch/.test(t)
    ? `KL`
    : /elf|hex|sch|kri|ach|sum/.test(t)
      ? `IN`
      : null;
}
// --- 1.34: eigene Repräsentation (WdZ S. 18, 73) ---
function eigeneReps(e) {
  return Array.isArray(e.magie?.reps) ? e.magie.reps : [];
}
function leitEig(e) {
  let r = eigeneReps(e).map(Ca).filter(Boolean)[0];
  if (r) return r;
  let t = berechneWerte(e).eig;
  return (t.IN ?? 0) > (t.KL ?? 0) ? `IN` : `KL`;
}
function repAbstand(a, b) {
  if (a === b) return 0;
  let p = [a, b].sort().join(`-`);
  if ([`Mag-Srl`, `Bor-Mag`].includes(p)) return 1;
  if ((a === `Sch` || b === `Sch`) && p !== `Sch-Srl`) return 3;
  return 2;
}
function fremdRep(e, z) {
  let r = eigeneReps(e),
    t = z?.rep;
  if (!t || !r.length || r.includes(t)) return 0;
  return Math.min(...r.map((e) => repAbstand(e, t)));
}

export { wuerfelPuffer };
export {
  wuerfelHorcher,
  la,
  Y,
  mitVorzeichen,
  RechenSchritte,
  sfBoni,
  da,
  fa,
  pa,
  wuerfle3W20,
  eigenschaftsProbe,
  ba,
  xa,
  Sa,
  Ca,
  eigeneReps,
  leitEig,
  repAbstand,
  fremdRep,
};
