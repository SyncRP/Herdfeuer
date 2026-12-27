// Herdfeuer – Rechenkern: proben (seit 1.93.3 aus app.js ausgelagert)
import { anz } from './text.js';
import { VN_PROBEN } from '../daten/vnproben.js';
import { EIGENSCHAFTEN, berechneWerte, effektZeilen, eigModListe, sfDaten, vnDaten, P, effektFlag, regelAn, talentDaten, vnEigMalus } from './werte.js';

var talGruppe = (n) => talentDaten.get(n)?.gruppe ?? ``,
  la = (e) => EIGENSCHAFTEN.includes(e),
  // 1.94: jeder W20/W6 geht an die Statistik (wuerfelHorcher)
  Y = (e, t = Math.random) => {
    let w = 1 + Math.floor(t() * e);
    (e === 20 || e === 6) && wuerfelHorcher.f?.(e, w);
    return w;
  },
  wuerfelHorcher = { f: null },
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
      ? (e.kampf?.kr?.rausch === `Blutrausch` && s(`Blutrausch (WdH S. 261)`, 7),
        s(`Niedrige LeP`, 3 * t.maliLeP),
        s(`Niedrige AuP`, 3 * t.maliAuP),
        n === `ZAU`
          ? (t.wunden > 0 && s(`${t.wunden === 1 ? `1 Wunde` : `${t.wunden} Wunden`} je +2`, 2 * t.wunden),
            a > 0 &&
              s(
                `${anz(a, `aufrechterhaltener`, `aufrechterhaltene`)} Zauber${o ? ` (Simultanzaubern)` : ``}`,
                (o ? 1 : 3) * a,
              ))
          : a > 0 && !o && s(`${anz(a, `aufrechterhaltener`, `aufrechterhaltene`)} Zauber`, 3 * a))
      : (n === `EIG` || n === `FK` || n === `AT`) &&
        [[`Niedrige LeP`, t.maliLeP], [`Niedrige AuP`, t.maliAuP], [`${anz(a, `aufrechterhaltener`, `aufrechterhaltene`)} Zauber`, a > 0 && !o ? a : 0]].forEach(([x, v]) => (n === `EIG` ? s(x, v) : v && (r?.z(x, mitVorzeichen(-v)), (i += v)))),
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
    // 1.135: weitere Vor- und Nachteile mit festen Zuschlägen (WdH S. 248–274)
    if (/^(Herausragende )?Balance$/.test(vn)) {
      let b = vn === `Balance` ? [3, 2] : [7, 5];
      tal && [`Körperbeherrschung`, `Tanzen`, `Athletik`, `Akrobatik`].includes(n) && a.push({ name: `VN Balance`, wert: b[0], abfrage: `fragen`, label: vn, text: `Gleichgewicht halten, Drehen in der Luft, schwankender Untergrund: Probe um ${b[0]} erleichtert (WdH S. 248).` });
      /^eigenschaftsprobe$/i.test(t) && n === `GE` && a.push({ name: `VN Balance`, wert: b[1], abfrage: `fragen`, label: vn, text: `Gleichgewicht: GE-Probe um ${b[1]} erleichtert (WdH S. 248).` });
    }
    vn === `Lahm` && tal && talGruppe(n) === `Körper` && a.push({ name: `VN Lahm`, wert: -3, abfrage: `fragen`, label: `Lahm`, text: `Beinarbeit nötig: Probe um 3 erschwert (WdH S. 266).` });
    [`Einarmig`, `Einhändig`].includes(vn) && tal && a.push({ name: `VN ${vn}`, wert: vn === `Einarmig` ? -10 : -5, abfrage: `fragen`, label: vn, text: `Die Handlung erfordert beide Hände (WdH S. 261f.).` });
    [`Einarmig`, `Einhändig`].includes(vn) && /^eigenschaftsprobe$/i.test(t) && a.push({ name: `VN ${vn}`, wert: vn === `Einarmig` ? -5 : -3, abfrage: `fragen`, label: vn, text: `Die Handlung erfordert beide Hände (WdH S. 261f.).` });
    // 1.136: Aussehen, Ruf der Aura, magische Nachteile
    let aus = { 'Gut Aussehend': [1, 1], 'Herausragendes Aussehen': [3, 2], Unansehnlich: [-2, 0], 'Widerwärtiges Aussehen': [-5, 0] }[vn];
    aus && tal && (talGruppe(n) === `Gesellschaft` || talentDaten.get(n)?.probe?.includes(`CH`)) && a.push({ name: `VN ${vn}`, wert: aus[0], abfrage: `fragen`, label: vn, text: `Das Aussehen spielt eine Rolle: Probe ${aus[0] > 0 ? `um ${aus[0]} erleichtert` : `um ${-aus[0]} erschwert`} (WdH S. 252–274).` });
    aus?.[1] && zau && /^(Bannbaladin|Satuarias Herrlichkeit|Seidenzunge)/.test(n) && a.push({ name: `VN ${vn}`, wert: aus[1], abfrage: `fragen`, label: vn, text: `Wenn die Gelegenheit passt (Meisterentscheid): um ${aus[1]} erleichtert (WdH S. 252f.).` });
    vn === `Albino` && tal && n === `Überreden` && a.push({ name: `VN Albino`, wert: 3, abfrage: `fragen`, label: `Einschüchtern (Albino)`, text: `Personen einschüchtern: um 3 erleichtert (WdH S. 260).` });
    vn === `Glück im Spiel` && /^eigenschaftsprobe$/i.test(t) && n === `IN` && a.push({ name: `VN Glück im Spiel`, wert: 7, abfrage: `fragen`, label: vn, text: `IN-Probe beim Glücksspiel um 7 erleichtert (WdH S. 251).` });
    vn === `Herausragender Sechster Sinn` && ((tal && n === `Magiegespür`) || (zau && /^(Odem Arcanum|Analys|Oculus Astralis)/.test(n)) || (/^liturgieprobe$/i.test(t) && /^(Sicht auf Madas Welt|Blick der Weberin)/.test(n))) && a.push({ name: `VN Sechster Sinn`, wert: 3, abfrage: ``, label: vn, text: `Magie erkennen um 3 erleichtert (WdH S. 252).` });
    vn === `Verhüllte Aura` && zau && /^Schleier/.test(n) && a.push({ name: `VN Verhüllte Aura`, wert: 3, abfrage: ``, label: vn, text: `SCHLEIER um 3 erleichtert (WdH S. 257).` });
    vn === `Artefaktgebunden` && zau && a.push({ name: `VN Artefaktgebunden`, wert: -7, abfrage: `fragen`, label: `Ohne Kontakt zum Traditionsartefakt`, text: `+7, Zauberdauer +3 Aktionen, keine Spontanen Modifikationen; unter ZfW 7 misslingt der Zauber (WdH S. 260).` });
    vn === `Thesisgebunden` && zau && (!x?.ziel || x.ziel.toLowerCase().includes(n.split(` `)[0].toLowerCase())) && a.push({ name: `VN Thesisgebunden`, wert: -7, abfrage: `fragen`, label: `Thesisgebunden: ohne Thesis vor Augen`, text: `+7, Zauberdauer +3 Aktionen, keine Spontanen Modifikationen; unter ZfW 7 misslingt der Zauber (WdH S. 271).` });
    vn === `Sucht` && w && tal && a.push({ name: `VN Sucht`, wert: -Math.max(1, Math.round(w / 3)), abfrage: `fragen`, label: `Auf Entzug${z}`, text: `Nach (15 − Stufe) Tagen ohne die Droge: ein Drittel der Stufe Erschwernis (WdH S. 271).` });
    vn === `Schwanzlos` && /^eigenschaftsprobe$/i.test(t) && n === `GE` && a.push({ name: `VN Schwanzlos`, wert: -1, abfrage: ``, label: vn, text: `GE-Proben um 1 erschwert (WdH S. 269).` });
    [`Guter Ruf`, `Schlechter Ruf`].includes(vn) && w && tal && talGruppe(n) === `Gesellschaft` && a.push({ name: `VN ${vn}`, wert: (vn === `Guter Ruf` ? 1 : -1) * Math.floor(w / 2), abfrage: `fragen`, label: vn, text: `Der Ruf ist dem Gegenüber bekannt: je 2 Punkte 1 Punkt (WdH S. 252, 269).` });
    vn === `Weltfremd` && w && /^(eigenschafts|talent)probe$/i.test(t) && a.push({ name: `VN Weltfremd`, wert: -w, abfrage: `fragen`, label: `Weltfremd${z}`, text: `Die Probe berührt diesen Bereich: erschwert um ${w} (WdH S. 273).` });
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
  // 1.139: alle übrigen Vor- und Nachteile aus der Tabelle, Schlechte Eigenschaften (WdH S. 268)
  a.push(...vnTabelle(e, t, n), ...schlechteWahl(e, t));
  /^talentprobe$/i.test(t) && a.push(...armFragen(e, talentDaten.get(n)?.probe ?? []));
  /^eigenschaftsprobe$/i.test(t) && a.push(...armFragen(e, [n]));
  P(e, `Signaturkenntnis`) && /^zauberprobe$/i.test(t) && /^(Odem Arcanum|Analys|Oculus Astralis)/.test(n) && a.push({ name: `Signaturkenntnis`, wert: 2, abfrage: `fragen`, label: `Signatur erkennen`, text: `SF Signaturkenntnis: um 2 erleichtert (WdH S. 290).` });
  return a;
}
// 1.136: Wunden an den Armen senken FF und KK um 2 je Wunde, wenn der Arm benutzt wird (WdS S. 108); Schwanzlos GE −1 bei Körpertalenten (WdH S. 269)
const ARME = [[3, `Schwertarm`], [4, `Schildarm`]];
function armFragen(e, eig) {
  if (!regelAn(e, `Wunden`) || effektFlag(e, `keineWundMali`) || !eig.some((k) => k === `FF` || k === `KK`)) return [];
  return ARME.filter(([i]) => e.wunden?.[i] > 0).map(([i, n]) => ({ name: `Armwunde ${n}`, wert: 0, abfrage: `fragen`, label: `Verletzten ${n} benutzen`, text: e.wunden[i] >= 3 ? `Dritte Wunde: Der Arm ist handlungsunfähig (WdS S. 108).` : `FF und KK −${2 * e.wunden[i]} (WdS S. 108).` }));
}
function armWerte(e, eig, werte, sf, s) {
  let m = 0;
  for (let q of armFragen(e, eig)) if (sf?.[q.name]) {
    let n = 2 * e.wunden[ARME.find((x) => q.name.endsWith(x[1]))[0]];
    (m += n), s.z(`Wunde ${q.name.slice(9)}: FF und KK`, mitVorzeichen(-n));
  }
  return m ? werte.map((w, i) => (eig[i] === `FF` || eig[i] === `KK` ? w - m : w)) : werte;
}
/** Talentproben um den Wert, Eigenschaftsproben um den halben Wert erschwert; Weltfremd hat eine eigene Abfrage. */
function schlechteWahl(e, t) {
  let tal = /^talentprobe$/i.test(t);
  if (!tal && !/^eigenschaftsprobe$/i.test(t)) return [];
  return Object.entries(e.vn ?? {})
    .filter(([n, x]) => vnDaten.get(n)?.typ === `S` && n !== `Weltfremd` && Number(x?.stufe) > 0)
    .map(([n, x]) => ({ name: `VN ${n}`, vn: n, label: `${n}${x.ziel ? ` (${x.ziel})` : ``} ${x.stufe}`, abfrage: `fragen`, text: `trifft in dieser Lage zu (WdH S. 268)`, wert: -(tal ? Number(x.stufe) : Math.round(Number(x.stufe) / 2)) }));
}
function vnTabelle(e, t, n) {
  let art = { talentprobe: `T`, eigenschaftsprobe: `E`, zauberprobe: `Z` }[t.toLowerCase()];
  if (!art) return [];
  let d = art === `T` ? talentDaten.get(n) : null, l = [], tal = art === `T`;
  VN_PROBEN.forEach(([vn, arten, passt, wert, text, zu], i) => {
    let x = e.vn?.[vn];
    if (!x || !arten.includes(art) || !passt(n, d?.gruppe ?? ``, d?.probe ?? [], String(x.ziel ?? ``))) return;
    l.push({ name: `VN ${vn} #${i}`, vn, wert, je: zu?.je, max: zu?.max, abfrage: `fragen`, label: `${vn}${x.ziel ? ` (${x.ziel})` : ``}${zu?.kurz ? `: ${zu.kurz}` : ``}`, text: text.replace(`(S.`, `(WdH S.`) });
  });
  // Magiegespür: ODEM und OCULUS um ein Fünftel des TaW leichter (WdH S. 255)
  let mg = art === `Z` && /^(Odem Arcanum|Oculus Astralis)/.test(n) ? Math.round((e.talente?.[`Magiegespür`]?.taw ?? 0) / 5) : 0;
  mg > 0 && l.push({ name: `VN Magiegespür`, vn: `Magiegespür`, wert: mg, abfrage: ``, label: `Magiegespür`, text: `` });
  let sa = art === `Z` && /^Schleier/.test(n) ? Number(e.vn?.[`Schwache Ausstrahlung`]?.stufe) || 0 : 0;
  sa > 0 && l.push({ name: `VN Schwache Ausstrahlung`, vn: `Schwache Ausstrahlung`, wert: sa, abfrage: ``, label: `Schwache Ausstrahlung`, text: `` });
  // Meisterhandwerk: je AsP TaW +2 für diese Probe, höchstens doppelter TaW (WdH S. 255)
  let mh = tal && e.vn?.Meisterhandwerk, taw = Number(e.talente?.[n]?.taw) || 0;
  mh && taw > 0 && String(mh.ziel ?? ``).toLowerCase().includes(n.toLowerCase()) && l.push({ name: MEISTERHAND, vn: `Meisterhandwerk`, wert: `?`, eigen: !0, max: Math.min(Math.ceil(taw / 2), berechneWerte(e).asp), abfrage: `fragen`, label: `Meisterhandwerk`, text: `AsP einsetzen: je AsP TaW +2 (WdH S. 255)` });
  return l;
}
const MEISTERHAND = `VN Meisterhandwerk`;
/** Vor- und Nachteile einer Probe: erst Vorteile (erleichtern), dann Nachteile. */
function vnTeilen(liste) {
  let vn = liste.filter((x) => x.name.startsWith(`VN `) && x.abfrage === `fragen`), gut = (x) => (String(x.wert).trim() === `?` ? (x.je ?? 1) > 0 : x.wert > 0), abc = (p, q) => p.label.localeCompare(q.label, `de`);
  return { rest: liste.filter((x) => !vn.includes(x)), vorteile: vn.filter(gut).sort(abc), nachteile: vn.filter((x) => !gut(x)).sort(abc) };
}
/** Name im Rechenweg: „Vorteil Wohlklang“, „Nachteil Höhenangst 5“, „SF …“ */
function postenName(i) {
  if (!i.name.startsWith(`VN `)) return i.label ?? `SF ` + i.name;
  let vn = i.vn ?? i.name.slice(3), typ = vnDaten.get(vn)?.typ ?? (Number(i.wert) > 0 ? `V` : `N`);
  return `${typ === `V` ? `Vorteil` : `Nachteil`} ${i.label ?? vn}`;
}
function pa(e, t, n) {
  let r = 0;
  for (let i of e) {
    let e = t[i.name];
    if (i.eigen) continue;
    if (!(i.abfrage !== `fragen` || (e !== void 0 && e !== !1))) continue;
    let a =
      String(i.wert).trim() === `?` ? Math.min(i.max ?? 99, Number(e) || 0) * (i.je ?? 1) : Number(i.wert) || 0;
    a && ((r += a), n.z(postenName(i), mitVorzeichen(-a)));
  }
  return r;
}
function wuerfle3W20(e, t, n, r, i = ``, toll = !1) {
  let a = Y(20, n);
  if (
    (t.z(`= Zielwert`, e), t.z(`Wurf (W20)`, a, i), toll && a === 19 && ((a = 20), t.z(`Nachteil Tollpatsch: 19 zählt wie 20 (WdH S. 271)`, `20`)), !r && (a === 1 || a === 20))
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
  a.z(`Eigenschaftswert ${n}`, t.eig[n] - _t - _ef.reduce((s, [, w]) => s + w, 0) + vnEigMalus(e, n));
  vnEigMalus(e, n) && a.z(e.vn?.Einbeinig ? `Nachteil Einbeinig` : `Nachteil Lahm`, mitVorzeichen(-vnEigMalus(e, n)));
  _t && a.z(`vorübergehende Änderung ${n}`, mitVorzeichen(_t));
  for (let [name, w] of _ef) a.z(`Effekt ${name}`, mitVorzeichen(w));
  for (let [t, r] of eigModListe(e, n)) a.z(t, mitVorzeichen(r));
  o !== t.eig[n] && a.z(`= ${n} für die Probe`, o);
  a.z(`Erschwernis (eingegeben)`, mitVorzeichen(r.mod));
  let s = pa(fa(e, `Eigenschaftsprobe`, n), r.sf ?? {}, a),
    c = sfBoni(e, t, `EIG`, a),
    l = wuerfle3W20(armWerte(e, [n], [o], r.sf, a)[0] - r.mod + s - c, a, i, !1, n, !!e.vn?.Tollpatsch);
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

export {
  MEISTERHAND,
  postenName,
  vnTeilen,
  armWerte,
  talGruppe,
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
