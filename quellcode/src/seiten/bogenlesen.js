// Herdfeuer – Oberfläche: Bögen gezielt lesen (seit 1.166) – Namen auflösen, Formularfelder des offiziellen Heldendokuments, Tierblöcke in Tabellen
import { EIGENSCHAFTEN, _n, sfDaten, talentDaten, vnDaten } from '../kern/werte.js';
import { ritualVon } from '../daten/rituale.js';
import { STABZAUBER } from '../daten/stabzauber.js';
import { impAngabe, impFinde, impGenau, impKat, impLev, impLit, impNicht, impNorm, impProf2Vorteil, impSonderform, impTp, impWaffeMerken } from './meister.js';

/** Unsichere Zuordnung merken, damit der Abgleich sie zeigt */
function merkeUnsicher(r, gelesen, genommen) {
  r.unsicher.length < 40 && !r.unsicher.some((x) => x.genommen === genommen) && r.unsicher.push({ gelesen: String(gelesen).trim().slice(0, 60), genommen });
}
/** „Eiserner Wille 2“ → alle Stufen bis II; bei Rüstungsgewöhnung zählt nur die höchste */
function sfStufen(name) {
  let m = /^(.*?)\s*(I{1,3}|[1-3])$/.exec(String(name).trim());
  if (!m) return null;
  let n = /^\d$/.test(m[2]) ? Number(m[2]) : m[2].length,
    basis = [...sfDaten.keys()].find((k) => / I$/.test(k) && impNorm(k.slice(0, -2)) === impNorm(m[1]))?.slice(0, -2);
  if (!basis || !sfDaten.has(`${basis} ${`I`.repeat(n)}`)) return null;
  return (basis === `Rüstungsgewöhnung` ? [n] : Array.from({ length: n }, (_, i) => i + 1)).map((x) => `${basis} ${`I`.repeat(x)}`);
}
/** Geländekunde steht auf Bögen oft als „Waldkundig“ oder „Eiskundig“ */
const GELAENDE_WORT = { eis: `Eis`, gebirgs: `Gebirge`, hoehlen: `Höhle`, maraskan: `Maraskan`, meeres: `Meer`, sumpf: `Sumpf`, steppen: `Steppe`, wald: `Wald`, wuesten: `Wüste`, dschungel: `Dschungel`, regenwald: `Regenwald` };
/** Ein Vor-/Nachteil, eine Sonderfertigkeit oder ein Ritual, wie es auf dem Bogen steht; false, wenn nichts passt */
function impEintrag(r, roh) {
  let t = String(roh ?? ``).replace(/^[-–•\s]+/, ``).replace(/[;,.\s]+$/, ``).trim();
  if (!t) return !0;
  if (impProf2Vorteil(r, t) || impSonderform(r, t)) return !0;
  // „Neugierig: 10“, „Prinzipientreu: 6 (Dämonen)“, „Eitelkeit 7“
  let m = /^(.+?)\s*:?\s*(-?\d{1,2})\s*(?:\(([^)]*)\))?$/.exec(t),
    stufen = sfStufen(t.replace(/\s*\(.*$/, ``)) ?? sfStufen(t.split(`:`)[0]);
  if (stufen) return stufen.forEach((k) => (r.sf[k] = !0)), !0;
  let gel = /^(.+?)s?kundig$/.exec(impNorm(t)), g = gel && (GELAENDE_WORT[gel[1]] ?? GELAENDE_WORT[gel[1] + `s`]);
  if (g) return (r.sf.Geländekunde = !0), (r.sfZiel.Geländekunde = [r.sfZiel.Geländekunde, g].filter(Boolean).join(`, `)), !0;
  // „Begabung für [Merkmal] Elementar (Eis)“, auch ohne die Klammer
  let b = /^(Begabung|Unfähigkeit) für\s*(?:\[(\w+)\])?\s*(.*)$/i.exec(t);
  if (b) {
    let ziel = b[3].trim(), f = ziel && impFinde(ziel, [`tal`, `kt`, `zau`]),
      kl = b[2] ?? (f ? (f[0] === `zau` ? `Zauber` : `Talent`) : `Merkmal`),
      name = [`${b[1][0].toUpperCase()}${b[1].slice(1).toLowerCase()} für [${kl[0].toUpperCase()}${kl.slice(1).toLowerCase()}]`].flatMap((n) => [n, `${n} (2.)`]).find((n) => vnDaten.has(n) && !r.vn[n]);
    return name ? ((r.vn[name] = ziel ? { ziel: f && !b[3].includes(`(`) ? f[1] : ziel } : !0), !0) : !1;
  }
  let suche = (x) => {
      let n = impNorm(x),
        d = [...vnDaten.keys()].find((k) => impNorm(k) === n);
      return d ? [`vn`, d] : impFinde(x, [`vn`, `sf`]);
    },
    f = suche(m ? m[1] : t) ?? (m ? suche(t) : null),
    ziel = m?.[3] ?? /\(([^()\d+][^()]{2,40})\)/.exec(t)?.[1];
  // Name am Anfang, der Rest ist das Ziel: „Dschinngeboren Elementar (Eis)“
  if (!f) {
    let w = t.split(/\s+/);
    for (let n = Math.min(4, w.length - 1); n >= 1 && !f; n--) {
      let q = impNorm(w.slice(0, n).join(` `)), k = q.length > 5 && [...vnDaten.keys(), ...sfDaten.keys()].find((x) => impNorm(x) === q);
      k && ((f = [vnDaten.has(k) ? `vn` : `sf`, k]), (ziel = w.slice(n).join(` `)));
    }
  }
  if (!f) {
    let rit = ritualVon(t.replace(/\s*\(.*$/, ``))?.n ?? Object.keys(STABZAUBER).find((k) => impNorm(k) === impNorm(t.replace(/\s*\(.*$/, ``)));
    return rit ? (r.rituale.includes(rit) || r.rituale.push(rit), !0) : !1;
  }
  let st = m ? Number(m[2]) : null;
  if (f[0] === `vn`) r.vn[f[1]] = st > 0 || ziel ? { ...(st > 0 && st <= 20 ? { stufe: st } : {}), ...(ziel ? { ziel } : {}) } : !0;
  else {
    r.sf[f[1]] = !0;
    ziel && !/\(/.test(f[1]) && (r.sfZiel[f[1]] = ziel);
    /^(Schnellladen|Talentschub)/.test(f[1]) && sfDaten.has(`${f[1]} (${ziel})`) && (delete r.sf[f[1]], delete r.sfZiel[f[1]], (r.sf[`${f[1]} (${ziel})`] = !0));
    f[1] === `Waffenmeister` && ziel && (r.wmWaffe = ziel);
  }
  impNorm(f[1]) === impNorm(m ? m[1] : t) || impGenau(m ? m[1] : t) || ziel || merkeUnsicher(r, t, f[1]);
  return !0;
}
/** Mehrzeilige Zelle: je Zeile ein Eintrag, dahinter oft eine Erklärung */
function zeilenLesen(r, art, text) {
  for (let z of String(text).split(/\r?\n/).map((x) => x.replace(/^[-–•\s]+/, ``).trim()).filter(Boolean)) {
    let kurz = z.replace(/\s*\((?=[^)]*[+=]|[^)]{30,}).*$/, ``);
    /:\s*\S{0,3}\s*\S.{8,}/.test(kurz) && !/^[^:]+:\s*\d{1,2}\b/.test(kurz) && (kurz = kurz.split(`:`)[0]);
    /^[^:]+:\s*[+−-]\s*\d/.test(kurz) && (kurz = kurz.split(`:`)[0]);
    if (art === `lit`) {
      let l = impLit(kurz);
      l ? (r.lit[l] = !0) : impNicht(r, `lit`, kurz);
    } else impEintrag(r, kurz) || impNicht(r, art, kurz);
  }
}
/** Sprache oder Schrift, auch bei abweichender Schreibweise („Tulamydia“) */
function impSprache(r, art, text, wert) {
  let vor = art === `schrift` ? `Lesen/Schreiben: ` : `Sprachen kennen: `,
    t = String(text ?? ``).replace(/\(.*?\)/g, ``).trim(),
    k = impNorm(t),
    best = null, bd = 9;
  if (k.length < 3) return !1;
  for (let n of talentDaten.keys()) {
    if (!n.startsWith(vor)) continue;
    let q = impNorm(n.slice(vor.length)), d = q === k ? 0 : impLev(k, q);
    d < bd && ((bd = d), (best = n));
  }
  if (!best || bd > Math.min(3, Math.ceil(k.length / 3))) return impNicht(r, `tal`, `${vor}${t}`, wert ?? ``), !1;
  r.tal[best] = wert ?? 0;
  bd > 0 && merkeUnsicher(r, t, best);
  return best;
}
/** Ritualkenntnis mit Wert */
const impRk = (r, name, w) => { let n = String(name).replace(/\s*\([A-H]\*?\)\s*$/, ``).trim(); n && !r.rk.some((x) => x.n === n) && r.rk.push({ n, w }); };

/** Tierblock in einer Tabelle (INI, LeP, RS, GS … eng beieinander); die Zellen werden geleert, damit sie nicht als Heldenwerte gelten */
function tierBloecke(r, z) {
  let kopf = /^(INI|LeP|LE|RS|GS|GW|AuP|AU|MR|KO|PA|AT|TP|DK)\s*:?$/i;
  for (let i = 0; i < z.length; i++)
    for (let c = 0; c < (z[i]?.length ?? 0); c++) {
      if (!/^INI\s*:?$/i.test(String(z[i][c] ?? ``).trim())) continue;
      let c0 = Math.max(0, c - 2), c1 = c + 14, werte = {}, ort = {};
      for (let q = Math.max(0, i - 1); q <= i + 7; q++)
        for (let d = c0; d <= c1; d++) {
          let m = kopf.exec(String(z[q]?.[d] ?? ``).trim());
          if (!m) continue;
          let v = null;
          for (let e = d + 1; e <= d + 4 && v == null; e++) v = z[q][e] === null || z[q][e] === `` || z[q][e] === void 0 ? null : z[q][e];
          let k = m[1].toUpperCase();
          werte[k] ??= v; ort[k] ??= [q, d];
        }
      if (!/\dW/i.test(String(werte.INI ?? ``)) || ![`GS`, `RS`].every((k) => werte[k] != null) || (werte.LEP ?? werte.LE) == null || Object.keys(werte).length < 6) continue;
      let name = ``;
      for (let q = i - 1; q >= Math.max(0, i - 2) && !name; q--) for (let d = c0; d <= c + 2 && !name; d++) typeof z[q]?.[d] == `string` && z[q][d].trim() && !kopf.test(z[q][d].trim()) && (name = z[q][d].split(/\r?\n/)[0].replace(/:\s*$/, ``).trim());
      let zahl = (x) => Number(/-?\d+/.exec(String(x ?? ``))?.[0] ?? 0),
        ang = ort.DK ? String(z[ort.DK[0]]?.slice(Math.max(0, ort.DK[1] - 3), ort.DK[1]).findLast((x) => typeof x == `string` && x.trim()) ?? `Angriff`).replace(/:\s*$/, ``).trim() : `Angriff`,
        extra = [];
      // Kampfregeln, Größe und Gewicht darunter kommen in die Notiz
      for (let q = Math.max(0, i - 1); q <= i + 12; q++)
        for (let d = c0; d <= c1; d++) {
          let x = z[q]?.[d];
          if (q > i + 4 && typeof x == `string` && x.trim() && !kopf.test(x.trim()) && !extra.includes(x.trim())) extra.push(x.trim());
          z[q] && d < z[q].length && (z[q][d] = null);
        }
      name = name || `Begleiter`;
      let kat = [`Wolf`, `Hund`, `Pferd`, `Katze`, `Falke`, `Rabe`, `Eule`].find((k) => name.toLowerCase().includes(k.toLowerCase())),
        lep = zahl(werte.LEP ?? werte.LE);
      r.tiere.push({ name, wesen: kat ?? ``, art: `tier`, lepMax: lep, lep, aspMax: 0, asp: 0, ini: String(werte.INI), pa: zahl(werte.PA), rs: zahl(werte.RS), mr: werte.MR != null ? String(werte.MR) : ``, gs: String(werte.GS), at: [{ n: ang, dk: String(werte.DK ?? `H`), at: zahl(werte.AT), tp: String(werte.TP ?? ``) }], notiz: [werte.KO != null && `KO ${werte.KO}`, (werte.AUP ?? werte.AU) != null && `AuP ${werte.AUP ?? werte.AU}`, werte.GW != null && `GW ${werte.GW}`, ...extra.join(` · `).replace(/: · /g, `: `).split(` · `)].filter(Boolean).join(` · `), q: `` });
    }
}

// --- Offizielles Heldendokument (Ulisses 2007) als ausgefülltes PDF-Formular ---
// Vorgedruckte Talente ohne eigenes Namensfeld, in der Reihenfolge des Bogens
const VORDRUCK = {
  Kampftechniken: [`Dolche`, `Hiebwaffen`, `Raufen`, `Ringen`, `Säbel`, `Wurfmesser`],
  'Körperliche Talente': [`Athletik`, `Klettern`, `Körperbeherrschung`, `Schleichen`, `Schwimmen`, `Selbstbeherrschung`, `Sich Verstecken`, `Singen`, `Sinnenschärfe`, `Tanzen`, `Zechen`],
  'Gesellschaftliche Talente': [`Menschenkenntnis`, `Überreden`],
  'Natur-Talente': [`Fährtensuchen`, `Orientierung`, `Wildnisleben`],
  Wissenstalente: [`Götter/Kulte`, `Rechnen`, `Sagen/Legenden`],
  'Handwerkliche Talente': [`Heilkunde Wunden`, `Holzbearbeitung`, `Kochen`, `Lederarbeiten`, `Malen/Zeichnen`, `Schneidern`],
};
/** felder: [[Name, Wert], …] der Formularfelder; true, wenn es ein Heldenbogen mit bekannten Feldern ist */
function impFormular(r, felder) {
  let f = new Map();
  for (let [n, v] of felder) {
    let k = String(n).replace(/\s+/g, ` `).trim(), w = v == null || v === `Off` ? `` : String(Array.isArray(v) ? v[0] : v).trim();
    w && !f.has(k) && f.set(k, w);
  }
  let g = (...n) => n.map((k) => f.get(k)).find(Boolean) ?? ``,
    zahl = (x) => { let m = /-?\d+/.exec(String(x ?? ``)); return m ? Number(m[0]) : null; },
    eigF = { MU: `Mut`, KL: `Klugheit`, IN: `Intuition`, CH: `Charisma`, FF: `Fingerfertigkeit`, GE: `Gewandtheit`, KO: `Konstitution`, KK: `Körperkraft` };
  if (EIGENSCHAFTEN.filter((k) => zahl(g(eigF[k], k)) != null).length < 6) return !1;
  for (let k of EIGENSCHAFTEN) { let v = zahl(g(eigF[k], k)); v != null && (r.eig[k] = v); }
  r.name = g(`Name`, `Heldenname`, `Name des Helden`);
  r.rasse = g(`Rasse`); r.kultur = g(`Kultur`); r.profession = g(`Profession`); r.geschlecht = g(`Geschlecht`);
  r.titel = g(`Titel`); r.stand = g(`Stand`);
  for (let [n, ...k] of [[`Alter`, `Alter`], [`Haarfarbe`, `Haarfarbe`], [`Augenfarbe`, `Augenfarbe`], [`Gewicht`, `Gewicht`], [`Sozialstatus`, `Sozialstatus`]]) impAngabe(r, n, g(...k));
  // „90 Finger (181 cm)“: Zentimeter gehen vor, sonst 1 Halbfinger = 1 cm, 1 Finger = 2 cm
  let gr = g(`Grösse`, `Größe`), cm = /(\d{2,3})\s*cm/i.exec(gr)?.[1] ?? (/finger/i.test(gr) && !/halbfinger/i.test(gr) ? String(zahl(gr) * 2) : gr);
  cm && impAngabe(r, `Größe`, cm);
  let reihe = (n) => { let l = []; for (let i = 1; i <= 12; i++) for (let k of [`${n} ${i}`, `${n}.${i}`]) f.get(k) && l.push(f.get(k)); return l.length ? l.reduce((a, b) => a + (!a || /[;,(–-]\s*$/.test(a) || /^[a-zäöü(]/.test(b) || a.split(`(`).length > a.split(`)`).length ? ` ` : `; `) + b, ``).trim() : g(n); },
    liste = (art, text) => String(text).split(/[;\n]\s*|,\s*(?![^()]*\))/).map((x) => x.trim()).filter(Boolean).forEach((x) => impEintrag(r, x) || impNicht(r, art, x));
  liste(`vn`, reihe(`Vorteile & Nachteile`)); liste(`vn`, reihe(`Magische Vor- / Nachteile`));
  liste(`sf`, reihe(`Sonderfertigkeiten (ausser Kampf)`)); liste(`sf`, reihe(`Magische Sonderfertigkeiten`));
  for (let n of [`Nahkampf (Sonderfertigkeiten)`, `Fernkampf (Sonderfertigkeiten)`, `Waffenloser Kampf (Sonderfertigkeiten)`, `Sonderfertigkeiten / Manöver`]) liste(`sf`, reihe(n));
  [`Ausweichen I`, `Ausweichen II`, `Ausweichen III`, `Kampfreflexe`, `Kampfgespür`, `Linkhand`, `Schildkampf I`, `Schildkampf II`, `Parierwaffen I`, `Parierwaffen II`, `Rüstungsgewöhnung I`, `Rüstungsgewöhnung II`, `Rüstungsgewöhnung III`].forEach((n) => f.get(n) && sfDaten.has(n) && !/^(nein|no|0)$/i.test(f.get(n)) && (r.sf[n] = !0));
  let hint = reihe(`Familie/Herkunft/Hintergrund`);
  hint && r.hinweise.push(`Hintergrund: ${hint}`);
  // Energien
  r.lep = zahl(g(`Lebensenergie`, `Lebensenergie (max.)`)); r.aup = zahl(g(`Ausdauer`, `Ausdauer (max.)`));
  r.asp = zahl(g(`Astralenergie`, `Astralenergie (max.)`)); r.kap = zahl(g(`Karmaenergie`, `Karmaenergie (max.)`)); r.mr = zahl(g(`Magieresistenz`));
  // Der Vordruck rechnet auch ohne Weihe eine Karmaenergie aus
  !g(`Liturgie 1`) && !(zahl(g(`Karmaenergie (Start)`)) > 0) && (r.kap = null);
  r.ap = zahl(g(`Gesamt`)); r.apFrei = zahl(g(`Guthaben`));
  // Talente: das rechte Kästchen ist der neuere Wert
  let taw = (n, i) => { for (let s = 6; s >= 1; s--) for (let k of [`${n} (TaW) ${i}.${s}`, `${n.replace(`&`, `und`)} (TaW) ${i}.${s}`]) if (f.has(k)) return f.get(k); return f.get(`${n} (TaW) ${i}`) ?? null; };
  for (let [n, vor] of Object.entries(VORDRUCK))
    for (let i = 1; i <= 24; i++) {
      let name = (f.get(`${n} ${i}`) ?? vor[i - 1] ?? ``).trim(), v = zahl(taw(n, i));
      if (!name) continue;
      if (v == null) { f.get(`${n} ${i}`) && impNicht(r, `tal`, name); continue; }
      let ohne = name.replace(/\s*\([^()]*[•·/*][^()]*\)\s*/g, ` `).trim(), t = impFinde(ohne, n === `Kampftechniken` ? [`kt`] : [`tal`, `kt`]);
      if (!t) { impNicht(r, `tal`, ohne, v); continue; }
      impGenau(ohne) || merkeUnsicher(r, ohne, t[1]);
      if (t[0] === `tal`) r.tal[t[1]] = v;
      else {
        r.kt[t[1]] = { taw: v, at: zahl(f.get(`${n} (AT) ${i}`)), pa: zahl(f.get(`${n} (PA) ${i}`)) };
        let sp = /\(([^()]{4,})\)/.exec(name)?.[1];
        sp && r.waffenSpez.push(sp);
      }
    }
  for (let i = 1; i <= 24; i++) {
    let name = f.get(`Sprachen & Schriften ${i}`);
    if (!name) continue;
    let teile = name.split(/\s*\/\s*/), v = String(taw(`Sprachen & Schriften`, i) ?? ``).split(`/`);
    teile.forEach((t, k) => {
      let schrift = /schrift/i.test(t) || /zeichen|glyphen|runen/i.test(t), n = t.replace(/\(.*?\)/g, ``).trim() || teile[0].replace(/\(.*?\)/g, ``).trim(),
        ok = impSprache(r, schrift ? `schrift` : `sprache`, n, zahl(v[k] ?? v[0]) ?? 0);
      i === 1 && k === 0 && ok && !schrift && (r.mutter = ok.replace(`Sprachen kennen: `, ``));
    });
  }
  // Zauber: Seiten 1.x und 2.x, neuester ZfW steht rechts
  for (let [k, name] of f) {
    let m = /^Zaubername (\d+)\.(\d+)$/.exec(k);
    if (!m) continue;
    let v = [`d`, `c`, `b`, `a`].map((s) => zahl(f.get(`ZfW ${m[1]}${s}.${m[2]}`))).find((x) => x != null) ?? null,
      z = impFinde(name, [`zau`]);
    if (!z) { impNicht(r, `zau`, name, v ?? ``); continue; }
    r.zau[z[1]] = v ?? 0;
    impGenau(name) || merkeUnsicher(r, name, z[1]);
    f.get(`Hauszauber ${m[1]}.${m[2]}`) && (r.haus = [...(r.haus ?? []), z[1]]);
    let rep = f.get(`Repräsentation ${m[1]}.${m[2]}`);
    rep && impSonderform(r, `Repräsentation: ${rep}`);
  }
  g(`Repräsentationen`).split(/[,;/]\s*/).filter(Boolean).forEach((x) => impSonderform(r, `Repräsentation: ${x}`));
  g(`Merkmale`).split(/[,;]\s*(?![^()]*\))/).filter(Boolean).forEach((x) => Object.keys(r.sf).some((k) => /^Merkmalskenntnis/.test(k) && r.sfZiel[k] === x.trim()) || impSonderform(r, `Merkmalskenntnis ${x}`));
  for (let i = 1; i <= 30; i++) { let l = f.get(`Liturgie ${i}`), rt = f.get(`Ritualname ${i}`) ?? f.get(`Ritualname.${i}`); l && (impLit(l) ? (r.lit[impLit(l)] = !0) : impNicht(r, `lit`, l)); rt && (impEintrag(r, rt) || impNicht(r, `sf`, rt)); }
  for (let i = 1; i <= 3; i++) { let k = f.get(`Ritualkenntnis ${i}`); k && impRk(r, k, zahl(f.get(`Ritualkenntnis (Wert) ${i}`)) ?? 0); }
  // Waffen und Rüstung
  let wm = (x) => /(-?\d)\s*\/\s*(-?\d)/.exec(x ?? ``);
  for (let i = 1; i <= 10; i++) {
    let nk = f.get(`Nahkampfwaffe ${i}`), fk = f.get(`Fernkampfwaffe ${i}`), m = wm(f.get(`Nahkampfwaffe (WM) ${i}`)), tk = /(\d{1,2})\s*\/\s*(\d)/.exec(f.get(`Nahkampfwaffe (TP/KK) ${i}`) ?? ``),
      ini = zahl(f.get(`Nahkampfwaffe (INI) ${i}`)), bf = zahl(f.get(`Nahkampfwaffe (Bruchfaktor) ${i}.1`)), tp = impTp(f.get(`Nahkampfwaffe (TP) ${i}`)), tpF = impTp(f.get(`Fernkampfwaffe (TP) ${i}`));
    nk && impWaffeMerken(r, nk, impKat(nk, [`nk`], !0), { art: `nk`, ...(tp ? { tp } : {}), ...(tk ? { tpkk: `${tk[1]}/${tk[2]}` } : {}), ...(ini != null ? { ini } : {}), ...(m ? { wmAt: Number(m[1]), wmPa: Number(m[2]) } : {}), ...(bf != null ? { bf } : {}) });
    fk && impWaffeMerken(r, fk, impKat(fk, [`fk`], !0), { art: `fk`, ...(tpF ? { tp: tpF } : {}) });
  }
  let zonen = [`Kopf`, `Oberkörper`, `Rücken`, `Unterleib`, `linker Arm`, `rechter Arm`, `linkes Bein`, `rechtes Bein`].map((k) => zahl(f.get(`RS (${k})`))),
    stuecke = [];
  for (let i = 1; i <= 10; i++) f.get(`Rüstungsstück ${i}`) && stuecke.push([f.get(`Rüstungsstück ${i}`), zahl(f.get(`Rüstungsstück (RS) ${i}`)), zahl(f.get(`Rüstungsstück (BE) ${i}`))]);
  if (zonen.filter((x) => x != null).length >= 4) r.ruestung.push({ n: `Rüstung laut Bogen`, zonen: zonen.map((x) => x ?? 0), be: zahl(g(`BE`)) ?? 0, teile: stuecke.map(([n, rs, be]) => `${n} (RS ${rs ?? `–`}, BE ${be ?? `–`})`).join(`, `) });
  else for (let [n, rs, be] of stuecke) impWaffeMerken(r, n, impKat(n, [`rue`], !0) ?? [`rue`, null]), r.ruestung.at(-1) && !r.ruestung.at(-1).kat && ((r.ruestung.at(-1).rs = rs), (r.ruestung.at(-1).be = be));
  // Geld und Ausrüstung
  for (let n of [`Dukaten`, `Silbertaler`, `Heller`, `Kreuzer`]) for (let i = 9; i >= 0; i--) { let v = f.get(i ? `${n} ${i}` : n); if (v) { impAngabe(r, n, v); break; } }
  for (let [k, v] of f) {
    let m = /^(Ausrüstung|Kleidung|Proviant ?\/ ?Tränke|Artefakte ?\/ ?Tränke|Edelsteine u\.ä\.|Sonstiger Besitz)[ .]*(\d+)?(?:\.\d+)?$/.exec(k);
    m && r.inv.push({ n: v, anz: 1, notiz: m[1] });
  }
  return !0;
}

export { impEintrag, zeilenLesen, impSprache, impRk, tierBloecke, impFormular, merkeUnsicher };
