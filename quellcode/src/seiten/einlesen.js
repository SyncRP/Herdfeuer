import { anz } from '../kern/text.js';
import { IMP_ARTEN, abgleichOffen, importAbgleich } from '../kern/importabgleich.js';
import { kulturVon } from '../kern/werte.js';
import { impEintrag, zeilenLesen, impSprache, impRk, tierBloecke, impFormular, merkeUnsicher } from './bogenlesen.js';
import { ritualVon, ritualWerte } from '../daten/rituale.js';
import { STABZAUBER } from '../daten/stabzauber.js';
// Herdfeuer – Oberfläche: einlesen (seit 1.93.4 aus app.js ausgelagert)
import {
  $l,
  El,
  Fragment,
  GOETTER,
  IMP_EIG,
  IMP_SCHRITTE,
  Rs,
  SPEZ_VORSCHLAEGE,
  aktHeld,
  eu,
  heldAendern,
  heldWerte,
  impIstBild,
  importNachfrage,
  importAbgleichAuf,
  jsx,
  startWahl,
  tu,
  useEffect,
  useState,
  zeigeMeldung,
  Tm,
  offeneSicht,
  Icon,
} from '../app.js';
import {
  Sa,
  eigeneReps,
  xa,
} from '../kern/proben.js';
import {
  EIGENSCHAFTEN,
  Kn,
  sfDaten,
  _n,
  zauberDaten,
  liturgieDaten,
  berechneWerte,
  hn,
  nn,
  professionDaten,
  rassenDaten,
  talentDaten,
  tr,
  vnDaten,
} from '../kern/werte.js';
import {
  Lr,
  Sheet,
} from './bausteine.js';
import {
  Prof2Wahl,
} from './erschaffung.js';
import {
  impAngabe,
  impGenau,
  impLit,
  impNicht,
  impSonderform,
  impFinde,
  impKat,
  impLeer,
  impNorm,
  impProf2Vorteil,
  impTp,
  impWaffeMerken,
  impZahl,
} from './meister.js';
import {
  Fl,
  Pl,
  Rl,
  spezListe,
} from './talente.js';

// 1.165: Listen von Vor-/Nachteilen, SF und Liturgien, auch mehrere Einträge in einer Zelle oder Zeile
const LISTEN_KOPF = /^(?:Magische|Allgemeine|Profane|Karmale|Kampf-?)?\s*(Vor-?\s*(?:und|\/|&)\s*Nachteile|Vorteile|Nachteile|Sonderfertigkeiten|Liturgien)\s*(?::|$)/i,
  listenArt = (t) => (/^lit/i.test(t) ? `lit` : /^sonder/i.test(t) ? `sf` : `vn`),
  // 1.166: Metatalente rechnet die App selbst aus; Blätter mit Notizen, NSC oder Nachschlagetabellen gehören nicht zum Heldenbogen
  META_ZEILE = /^(Kräuter ?such|Nahrung ?samm|Pflanzen ?such|Ansitzjagd|Pirschjagd|Hetzjagd|Wache ?halten|Speerfischen)/i,
  NEBENBLATT = /npc|nsc|kalender|verlauf|information|notiz|tagebuch|\||steiger|kosten|tabelle|legende|hilfe/i;
function listeLesen(r, art, text, stufe = null) {
  if (/\n/.test(String(text).trim())) return zeilenLesen(r, art, text);
  for (let t of String(text).split(/[,;•]\s*(?![^()]*\))/).map((x) => x.replace(/^[-–\s]+/, ``).trim()).filter(Boolean)) {
    if (/^(keine?|–|-)$/i.test(t)) continue;
    if (art === `lit`) {
      let l = impLit(t);
      l ? (r.lit[l] = !0) : impNicht(r, `lit`, t);
    } else impEintrag(r, stufe != null && !/\d/.test(t) ? `${t} ${stufe}` : t) || impNicht(r, art, t, stufe ?? ``);
  }
}
// Tabellen (Excel): Bezeichnungen suchen und Werte daneben bzw. darunter lesen
function impTabellen(blaetter) {
  let r = impLeer();
  r.quelle = `Excel`;
  for (let { name: bn, zeilen: z0 } of blaetter) {
    let z = z0.map((q) => [...(q ?? [])]);
    // Abenteuerpunkte stehen oft auf einem eigenen Steigerungsblatt
    for (let q of z.slice(0, 60)) for (let c = 0; c < q.length; c++) {
      let l = String(q[c] ?? ``).trim(), v = impZahl(q[c + 1]);
      v !== null && v >= 0 && (/^(AP|AP gesamt|Abenteuerpunkte|Gesamt-?AP)\s*:?$/i.test(l) && r.ap === null && v >= 100 ? (r.ap = v) : /^(AP\s?\*|AP frei|freie AP|AP übrig|Guthaben)\s*:?$/i.test(l) && r.apFrei === null && (r.apFrei = v));
    }
    if (blaetter.length > 1 && NEBENBLATT.test(bn ?? ``)) {
      /npc|nsc|verlauf|notiz|tagebuch/i.test(bn) && z.some((q) => q.some((x) => x != null && x !== ``)) && impNicht(r, `sonst`, `Blatt „${bn}“ (Notizen)`);
      continue;
    }
    tierBloecke(r, z);
    let sprache = {},
      inventar = {},
      letztes = null,
      zonen = {};
    let kopf = null,
      // 1.165: Wertspalten und Listen je Spalte, damit unbekannte Einträge auffallen
      spalten = {},
      listen = {};
    for (let i = 0; i < z.length; i++) {
      let row = z[i] ?? [];
      // 1.92: Waffen-/Rüstungstabellen über ihre Kopfzeile erkennen (TP, TP/KK, INI, WM, BF bzw. RS, BE)
      {
        let nz = row.map((c) => impNorm(c)),
          hat = (x) => nz.indexOf(x);
        if (hat(`tp`) >= 0 && (hat(`tpkk`) >= 0 || hat(`ini`) >= 0 || hat(`wm`) >= 0 || hat(`bf`) >= 0 || hat(`rw`) >= 0 || hat(`entfernung`) >= 0 || hat(`entfernungen`) >= 0 || hat(`reichweite`) >= 0 || hat(`reichweiten`) >= 0)) {
          kopf = { art: hat(`rw`) >= 0 || hat(`reichweite`) >= 0 || hat(`reichweiten`) >= 0 || hat(`entfernung`) >= 0 || hat(`entfernungen`) >= 0 ? `fk` : `nk`, name: row.findIndex((c, q) => q < hat(`tp`) && /waffe|^name|bezeichnung/i.test(String(c ?? ``))), gesch: nz.findIndex((x) => /^anzahlgeschosse|^geschosse|^pfeile/.test(x)), ende: nz.findLastIndex(Boolean), tp: hat(`tp`), tpkk: hat(`tpkk`), ini: hat(`ini`), wm: hat(`wm`), bf: hat(`bf`) };
          continue;
        }
        if (hat(`rs`) >= 0 && (hat(`be`) >= 0 || hat(`gbe`) >= 0)) {
          kopf = { art: `rue`, rs: hat(`rs`), be: hat(`gbe`) >= 0 ? hat(`gbe`) : hat(`be`) };
          continue;
        }
        if (kopf && row.every((c) => c === null || c === ``)) kopf = null;
        else if (kopf) {
          let grenze = kopf.art === `rue` ? kopf.rs : kopf.tp,
            nameC = row.findIndex((c, q) => q < grenze && q >= Math.max(0, kopf.name ?? 0) && typeof c == `string` && c.trim() && !/^\d/.test(c.trim()));
          // Geschosse stehen mit Anzahl rechts neben der Fernkampfwaffe
          if (kopf.gesch >= 0) for (let q = kopf.gesch; q < row.length; q++) if (typeof row[q] == `string` && /pfeil|bolzen|schneider/i.test(row[q])) { let v = row.slice(q + 1, q + 6).find((x) => x != null && x !== ``); impZahl(v) !== null && (r.geschosse[row[q].trim()] = impZahl(v)); row[q] = null; }
          if (nameC >= 0) {
            let nm = row[nameC].trim(),
              kat = impKat(nm, kopf.art === `rue` ? [`rue`] : [`nk`, `fk`], !0);
            let treffer = kopf.art === `rue` ? !!kat || impZahl(row[kopf.rs]) !== null : !!kat || !!impTp(row[kopf.tp]);
            // Zeile ohne Waffe/Rüstung beendet die Tabelle – dann normal weiterlesen (z. B. Talente)
            // Waffe ohne eingetragene Werte
            if (!treffer && kopf.name >= 0 && nameC === kopf.name && kopf.art !== `rue` && /^[A-ZÄÖÜ][^:\n]{3,40}$/.test(nm) && row.slice(nameC + 1, kopf.ende + 1).every((x) => x == null || x === ``)) impWaffeMerken(r, nm, null, { art: kopf.art }), (row[nameC] = null);
            else if (!treffer) kopf = null;
            else if (kopf.art === `rue`) {
              impWaffeMerken(r, nm, kat ?? [`rue`, null]);
              let ru = r.ruestung?.at(-1), be = kopf.be >= 0 ? impZahl(row[kopf.be]) : null;
              ru && !ru.kat && ((ru.rs = impZahl(row[kopf.rs])), (ru.be = be));
            }
            else {
              let tp = impTp(row[kopf.tp]),
                wm = kopf.wm >= 0 ? /(-?\d)\s*\/\s*(-?\d)/.exec(String(row[kopf.wm] ?? ``)) : null,
                tk = kopf.tpkk >= 0 ? /(\d{1,2})\s*\/\s*(\d)/.exec(String(row[kopf.tpkk] ?? ``)) : null;
              (kat || tp) &&
                impWaffeMerken(r, nm, kat, {
                  art: kopf.art,
                  ...(tp ? { tp } : {}),
                  ...(tk ? { tpkk: `${tk[1]}/${tk[2]}` } : {}),
                  ...(kopf.ini >= 0 && impZahl(row[kopf.ini]) !== null ? { ini: impZahl(row[kopf.ini]) } : {}),
                  ...(wm ? { wmAt: Number(wm[1]), wmPa: Number(wm[2]) } : {}),
                  ...(kopf.bf >= 0 && impZahl(row[kopf.bf]) !== null ? { bf: impZahl(row[kopf.bf]) } : {}),
                });
            }
            // links und rechts neben der Tabelle kann noch etwas anderes stehen
            if (treffer) for (let q = nameC; q < row.length; q++) row[q] = null;
          }
        }
      }
      // Eigenschaften: Zeile mit mindestens 6 Kürzeln
      let lab = row.map((c) => String(c ?? ``).trim().toUpperCase());
      if (EIGENSCHAFTEN.filter((e) => lab.includes(e)).length >= 6 && Object.keys(r.eig).length < 8)
        for (let e of EIGENSCHAFTEN) {
          let c = lab.indexOf(e);
          if (c < 0 || r.eig[e]) continue;
          for (let d = 1; d <= 3; d++) {
            let v = impZahl(z[i + d]?.[c]);
            if (v !== null && v >= 3 && v <= 30) {
              r.eig[e] = v;
              break;
            }
          }
        }
      // 1.166: Geld als Spaltenköpfe, Wert darunter
      {
        let m = row.map((c) => /^(Dukaten|Silbertaler|Heller|Kreuzer)$/i.test(String(c ?? ``).trim()));
        if (m.filter(Boolean).length >= 2) { m.forEach((x, c) => { x && impZahl(z[i + 1]?.[c]) !== null && impAngabe(r, String(row[c]), impZahl(z[i + 1][c])); x && (row[c] = null); }); }
      }
      // Ausrüstungslisten: „Ausrüstung | Anzahl“
      for (let c = 0; c < row.length; c++) {
        if (!/^(Ausrüstung|Bücher|Gegenst[aä]nde?|Inventar|Proviant|Kleidung|Tränke|Sonstiges)\s*:?$/i.test(String(row[c] ?? ``).trim())) continue;
        let a = row.findIndex((x, q) => q > c && q <= c + 7 && /^(Anzahl|Menge|Stück|Anz\.?)$/i.test(String(x ?? ``).trim()));
        a > 0 && ((inventar[c] = { a, art: String(row[c]).trim().replace(/:$/, ``) }), row.forEach((_, q) => q >= c && q <= a && (row[q] = null)));
      }
      for (let [c0, { a, art }] of Object.entries(inventar)) {
        let c = Number(c0), x = row[c];
        if (typeof x != `string` || !x.trim()) continue;
        let m = row[a], n = impZahl(m) ?? (typeof row[c - 1] == `string` ? impZahl(/^(\d+)\s*x$/i.exec(row[c - 1].trim())?.[1]) : null);
        row[c] = null;
        for (let q = c + 1; q <= a; q++) row[q] = null;
        if (n === 0) continue;
        r.inv.push((letztes = inventar[c0].letztes = { n: x.replace(/\s+/g, ` `).trim(), anz: n ?? 1, notiz: [impZahl(m) !== null || art !== `Bücher` ? art : ``, n === null && m != null && m !== `` ? `Menge: ${m}` : ``].filter(Boolean).join(` · `) }));
      }
      if (Object.keys(inventar).length) for (let c = 0; c < row.length; c++) {
        // Anmerkung rechts neben der Liste gehört zum letzten Eintrag dieser Liste
        if (typeof row[c] != `string` || !/^-\s*\S/.test(row[c])) continue;
        let k = Math.max(...Object.keys(inventar).map(Number).filter((q) => q < c)), l = inventar[k]?.letztes ?? letztes;
        l && ((l.notiz = [l.notiz, row[c].replace(/^-\s*/, ``).trim()].filter(Boolean).join(` · `)), (row[c] = null));
      }
      // Rüstung nach Trefferzonen: „Kopf: 2“, „Br/Rü: 5/6“, „Arme: 3“
      for (let c = 0; c < row.length; c++) {
        let zo = { kopf: [0], br: [1], brust: [1], ruecken: [2], rue: [2], brrue: [1, 2], brustruecken: [1, 2], bauch: [3], arme: [4, 5], larm: [4], linkerarm: [4], rarm: [5], rechterarm: [5], beine: [6, 7], lbein: [6], linkesbein: [6], rbein: [7], rechtesbein: [7] }[impNorm(row[c])], v = row[c + 1];
        if (!zo || typeof row[c] != `string` || v == null || v === ``) continue;
        let w = String(v).split(/\s*\/\s*/).map(impZahl);
        w.some((x) => x === null || x > 30) || zo.forEach((k, q) => (zonen[k] ??= w[q] ?? w[0]));
      }
      for (let c = 0; c < row.length; c++) {
        let t = row[c];
        if (typeof t != `string` || !t.trim()) continue;
        let s = t.trim(),
          rechts = () => {
            for (let d = 1; d <= 4; d++) {
              let v = impZahl(row[c + d]);
              if (v !== null) return v;
            }
            return null;
          };
        /^(LeP|Lebensenergie)\s*:?$/i.test(s) && r.lep === null && (r.lep = rechts());
        /^(AsP|Astralenergie)\s*:?$/i.test(s) && r.asp === null && (r.asp = rechts());
        /^(KaP|Karmaenergie)\s*:?$/i.test(s) && r.kap === null && (r.kap = rechts());
        /^(MR|Magieresistenz)\s*:?$/i.test(s) && r.mr === null && (r.mr = rechts());
        /^BE\s*:?$/i.test(s) && zonen.be === void 0 && rechts() !== null && (zonen.be = rechts());
        /^Name\s*:?$/i.test(s) && !r.name && typeof row[c + 1] == `string` && (r.name = row[c + 1].trim());
        // 1.93: Herkunft und zweite Profession aus beschrifteten Zellen (Text rechts daneben)
        {
          let txt = () => row.slice(c + 1, c + 4).find((x) => typeof x == `string` && x.trim())?.trim() ?? ``;
          /^Rasse\s*:?$/i.test(s) && !r.rasse && (r.rasse = txt());
          /^Kultur\s*:?$/i.test(s) && !r.kultur && (r.kultur = txt());
          /^(Profession|Ausbildung)\s*:?$/i.test(s) && !r.profession && (r.profession = txt());
          /^(2\.\s*Profession|Zweite Profession|Zweitprofession)\s*:?$/i.test(s) && txt() && ((r.profession2 = txt()), r.prof2Art || (r.prof2Art = `breit`));
        }
        if (impAngabe(r, s.replace(/\s*:$/, ``), row.slice(c + 1, c + 4).find((x) => x != null && String(x).trim()))) continue;
        // Sprachen und Schriften, Ritualkenntnis: eigene Blöcke mit TaW-Spalte
        if (/^(Sprachen?|Schrift(en)?)\b/i.test(s) && s.length < 30) {
          let wc = row.findIndex((x, q) => q > c && q <= c + 14 && /^(TaW|Wert)$/i.test(String(x ?? ``).trim()));
          if (wc >= 0) { sprache[c] = { wc, art: /^Schrift/i.test(s) ? `schrift` : `sprache` }; continue; }
        } else if (sprache[c]) {
          let neu = row.some((x, q) => q > c && q <= c + 14 && /^(TaW|ZfW|Wert)$/i.test(String(x ?? ``).trim()));
          if (neu) delete sprache[c];
          else { impSprache(r, sprache[c].art, s, impZahl(row[sprache[c].wc]) ?? 0); continue; }
        }
        if (/^Ritualkenntnis\s*[:(]/i.test(s)) {
          let v = null;
          for (let u = i - 1; u >= Math.max(0, i - 8) && v === null; u--) { let q = (z[u] ?? []).findIndex((x, q) => q > c && q <= c + 14 && /^(TaW|RkW|Wert)$/i.test(String(x ?? ``).trim())); q >= 0 && (v = impZahl(row[q])); }
          impRk(r, s.replace(/^Ritualkenntnis\s*[:(]\s*/i, ``).replace(/^([^()]*)\)$/, `$1`), v ?? 0);
          continue;
        }
        if (META_ZEILE.test(s)) continue;
        // Überschrift einer Liste ohne Werte: „Vorteile“, „Sonderfertigkeiten“, „Liturgien“
        let ue = LISTEN_KOPF.exec(s);
        if (ue) {
          listen[c] = { art: listenArt(ue[1]), i };
          let rest = s.slice(ue[0].length).trim();
          // Inhalt in der Zelle daneben, sofern dort nicht die nächste Überschrift steht
          if (!rest && typeof row[c + 1] == `string` && row[c + 1].trim() && !LISTEN_KOPF.test(row[c + 1].trim()) && !/^(TaW|ZfW|Wert|Stufe|AP|GP|Kosten|Seite|Wirkung|Notiz)$/i.test(row[c + 1].trim())) (rest = row[c + 1].trim()), c++;
          rest && listeLesen(r, listen[c]?.art ?? listenArt(ue[1]), rest);
          continue;
        }
        if (listen[c] && i - listen[c].i > 2) delete listen[c];
        if (listen[c] && !/^(TaW|ZfW|Wert|Stufe|AP|GP|Name|Kosten|Nr\.?|Zaubername|Zauber|Talente?|Probe|Rep\.?|Merkmale?|Waffe|Rüstung)$/i.test(s)) {
          let kein = impFinde(s, [`tal`, `kt`, `zau`]) && impZahl(row[c + 1]) !== null;
          if (!kein) {
            listen[c].i = i;
            listeLesen(r, listen[c].art, s, impZahl(row[c + 1]));
            continue;
          }
          delete listen[c];
        }
        let f = impFinde(s, [`tal`, `kt`, `zau`]);
        if (f) {
          // Wertspalte: Überschrift TaW/ZfW oberhalb im selben Block
          let wc = -1,
            atpa = -1,
            repC = -1,
            hausC = -1;
          for (let u = i - 1; u >= Math.max(0, i - 60) && wc < 0; u--) {
            let h = z[u] ?? [];
            for (let q = c; q <= c + 20 && q < h.length; q++) {
              let ht = String(h[q] ?? ``).trim();
              /^(TaW|ZfW|Wert)$/i.test(ht) && wc < 0 && q <= c + 14 && (wc = q);
              /^AT\s*\/?\s*PA$/i.test(ht) && atpa < 0 && (atpa = q);
              // Zauberliste: Repräsentation und Hauszauber stehen in eigenen Spalten
              /^Rep\.?$/i.test(ht) && (repC = q);
              /^(H|Haus\??|Hauszauber)$/i.test(ht) && (hausC = q);
            }
          }
          let v = wc >= 0 ? impZahl(row[wc]) : null;
          // 1.157.1: auch negative Talentwerte (Startwerte der Herkunft)
          if (wc >= 0) spalten[c] = { wc, i, art: f[0] };
          if (v === null || v < -10 || v > 35) continue;
          impGenau(s) || merkeUnsicher(r, s, f[1]);
          if (f[0] === `kt`) {
            let ap = atpa >= 0 ? /^(\d{1,2})\s*\/\s*(\d{1,2})$/.exec(String(row[atpa] ?? ``)) : null;
            r.kt[f[1]] = { taw: v, at: ap ? Number(ap[1]) : null, pa: ap ? Number(ap[2]) : null };
            // „Bogen (Bo) (Langbogen)“: Spezialisierung auf die Waffe
            for (let m of s.matchAll(/\(([^()]{5,})\)/g)) impKat(m[1], [`nk`, `fk`], !0) && r.waffenSpez.push(m[1]);
          } else {
            r[f[0]][f[1]] = v;
            if (f[0] === `zau`) {
              repC > 0 && row[repC] && impSonderform(r, `Repräsentation: ${row[repC]}`);
              hausC > 0 && String(row[hausC] ?? ``).trim() && (r.haus = [...(r.haus ?? []), f[1]]);
            }
          }
        } else {
          if (impProf2Vorteil(r, s)) continue;
          // „Waffenmeister:“ mit Erklärung darunter
          if (/^[^:\n]{4,30}:\s*\n/.test(s) && /waffenmeister/i.test(s.split(`:`)[0])) { r.wmText = s; }
          let g = impFinde(s, [`vn`, `sf`]);
          if (g && impNorm(s.split(/[(:\[]/)[0]) === impNorm(g[1])) r[g[0]][g[1]] = !0;
          else if (spalten[c] && i - spalten[c].i <= 3 && /^[A-ZÄÖÜ]/.test(s) && !/^(Summe|Gesamt|Talent|Zauber|Name|Körper|Gesellschaft|Natur|Wissen|Handwerk|Kampf|Sprachen|Schriften|Gaben)/i.test(s)) {
            let w = impZahl(row[spalten[c].wc]);
            w !== null && Math.abs(w) <= 35 && ((spalten[c].i = i), impNicht(r, spalten[c].art, s, w));
          }
        }
      }
    }
    if ([0, 1, 2, 3].filter((k) => zonen[k] != null).length >= 3) r.ruestung.push({ n: `Rüstung laut Bogen`, zonen: [0, 1, 2, 3, 4, 5, 6, 7].map((k) => zonen[k] ?? 0), be: zonen.be ?? 0 });
  }
  r.wmText && !r.wmWaffe && (r.wmWaffe = r.waffen.find((w) => r.wmText.toLowerCase().includes(w.n.toLowerCase()))?.n ?? ``);
  return r;
}

// Freitext (PDF, Foto): Zeilenweise Kürzel und Namen mit Zahlen erkennen
function impText(text, quelle) {
  let r = impLeer();
  r.quelle = quelle;
  let zeilen = String(text).split(/\r?\n/).map((e) => e.replace(/\s+/g, ` `).trim()).filter(Boolean);
  let abschnitt = ``;
  for (let z of zeilen) {
    let m;
    for (let [k, w] of Object.entries(IMP_EIG)) {
      let re = new RegExp(`(?:^|[^A-Za-zÄÖÜäöü])(${k}|${w[1]})\\s*[:=]?\\s*(\\d{1,2})(?!\\d)`, `i`);
      (m = re.exec(z)) && !r.eig[k] && Number(m[2]) >= 3 && Number(m[2]) <= 30 && (r.eig[k] = Number(m[2]));
    }
    (m = /(?:LeP|Lebensenergie)\D{0,12}(\d{1,3})/i.exec(z)) && r.lep === null && (r.lep = Number(m[1]));
    (m = /(?:AsP|Astralenergie)\D{0,12}(\d{1,3})/i.exec(z)) && r.asp === null && (r.asp = Number(m[1]));
    (m = /(?:KaP|Karmaenergie)\D{0,12}(\d{1,3})/i.exec(z)) && r.kap === null && (r.kap = Number(m[1]));
    (m = /^Name\s*:?\s*(.+)$/i.exec(z)) && !r.name && (r.name = m[1].trim());
    (m = /^(?:Rasse)\s*:?\s*(.+)$/i.exec(z)) && !r.rasse && (r.rasse = m[1].trim());
    (m = /^(?:Kultur)\s*:?\s*(.+)$/i.exec(z)) && !r.kultur && (r.kultur = m[1].trim());
    (m = /^(?:Profession|Ausbildung)\s*:?\s*(.+)$/i.exec(z)) && !r.profession && (r.profession = m[1].trim());
    (m = /^(?:2\.\s*Profession|Zweite Profession|Zweitprofession)\s*:?\s*(.+)$/i.exec(z)) && ((r.profession2 = m[1].trim()), r.prof2Art || (r.prof2Art = `breit`));
    /Breitgef[äa]cherte\s+Bildung/i.test(z) && (r.prof2Art = `breit`);
    /(?:^|[\s,;:])Veteran(?:[\s,;.]|$)/.test(z) && !/Söldner-Veteran/i.test(z) && (r.prof2Art = `veteran`);
    (m = /(?:Abenteuerpunkte|AP gesamt|AP)\s*:?\s*(\d{2,6})/i.exec(z)) && r.ap === null && (r.ap = Number(m[1]));
    if ((m = /^([A-Za-zÄÖÜäöüß]{2,16})\s*:?\s+(.+)$/.exec(z)) && impAngabe(r, m[1], m[2])) continue;
    if ((m = LISTEN_KOPF.exec(z))) {
      abschnitt = listenArt(m[1]);
      let rest = z.slice(m[0].length).trim();
      rest && listeLesen(r, abschnitt, rest);
      continue;
    }
    if (/^(Talente|Körperliche|Körper|Gesellschaft|Natur|Wissen|Handwerk|Kampf|Zauber|Waffen|Ausrüstung|Eigenschaften|Sprachen|Rüstung|Notizen|Inventar|Geld)/i.test(z) && !/\d/.test(z)) abschnitt = ``;
    // Name am Zeilenanfang, Wert = letzte Zahl der Zeile
    let teile = z.split(/\s+/);
    // 1.92: Waffe/Rüstung am Zeilenanfang (Katalogname), TP und TP/KK aus dem Rest der Zeile
    {
      let kat = null,
        n = Math.min(4, teile.length);
      for (; n >= 1; n--) if (!/\d/.test(teile.slice(0, n).join(` `)) && (kat = impKat(teile.slice(0, n).join(` `)))) break;
      if (kat) {
        let rest = teile.slice(n).join(` `),
          tp = impTp(rest),
          wpos = rest.search(/[Ww]\s*(6|20)/),
          tk = tp ? /(\d{1,2})\s*\/\s*(\d)(?!\d)/.exec(rest.slice(wpos + 2)) : null;
        impWaffeMerken(r, teile.slice(0, n).join(` `), kat, { ...(tp ? { tp } : {}), ...(tk ? { tpkk: `${tk[1]}/${tk[2]}` } : {}) });
        continue;
      }
    }
    let bekannt = !1;
    for (let n = Math.min(4, teile.length); n >= 1; n--) {
      if (/\d/.test(teile.slice(0, n).join(` `))) continue;
      let f = impFinde(teile.slice(0, n).join(` `));
      if (!f) continue;
      bekannt = !0;
      impGenau(teile.slice(0, n).join(` `)) || merkeUnsicher(r, teile.slice(0, n).join(` `), f[1]);
      let zahlen = z.slice(teile.slice(0, n).join(` `).length).match(/-?\d{1,2}(?!\d)/g);
      if (f[0] === `vn` || f[0] === `sf`) r[f[0]][f[1]] = f[0] === `vn` && zahlen && Number(zahlen[0]) > 0 && Number(zahlen[0]) <= 20 ? { stufe: Number(zahlen[0]) } : !0;
      else if (zahlen) {
        let v = Number(zahlen[zahlen.length - 1]);
        v >= -10 && v <= 30 && (f[0] === `kt` ? (r.kt[f[1]] = { taw: v, at: null, pa: null }) : (r[f[0]][f[1]] = v));
      }
      break;
    }
    if (bekannt) continue;
    // unbekannte Zeile mit Probe („… MU/KL/IN 7“) oder in einer Liste
    if ((m = /^([A-ZÄÖÜ][A-Za-zÄÖÜäöüß\/ .:-]{2,40}?)\s*\(?[A-Z]{2}\s*\/\s*[A-Z]{2}\s*\/\s*[A-Z]{2}\)?.*?(-?\d{1,2})\s*$/.exec(z))) impNicht(r, `tal`, m[1], m[2]);
    else abschnitt && /^[A-ZÄÖÜ]/.test(z) && z.length < 90 && listeLesen(r, abschnitt, z);
  }
  return r;
}

// Helden-Software (XML-Export)
function impXml(text) {
  let r = impLeer(),
    d = new DOMParser().parseFromString(text, `application/xml`),
    held = d.querySelector(`held`);
  if (!held) throw Error(`Keine Helden-Software-Datei (Element <held> fehlt).`);
  r.quelle = `Helden-Software`;
  r.name = held.getAttribute(`name`) || ``;
  let b = held.querySelector(`basis`);
  r.geschlecht = b?.querySelector(`geschlecht`)?.getAttribute(`name`) || ``;
  r.rasse = b?.querySelector(`rasse`)?.getAttribute(`name`) || ``;
  r.kultur = b?.querySelector(`kultur`)?.getAttribute(`name`) || ``;
  r.profession = b?.querySelector(`ausbildung[art="Hauptprofession"], ausbildung`)?.getAttribute(`name`) || ``;
  // 1.93: zweite Ausbildung (Breitgefächerte Bildung) aus der Helden-Software
  {
    let alle = [...(b?.querySelectorAll(`ausbildung`) ?? [])].filter((a) => a.getAttribute(`name`) && a.getAttribute(`name`) !== r.profession);
    alle[0] && ((r.profession2 = alle[0].getAttribute(`name`)), (r.prof2Art = `breit`));
  }
  let ap = b?.querySelector(`abenteuerpunkte`)?.getAttribute(`value`);
  ap && (r.ap = Number(ap));
  let namen = { mut: `MU`, klugheit: `KL`, intuition: `IN`, charisma: `CH`, fingerfertigkeit: `FF`, gewandtheit: `GE`, konstitution: `KO`, koerperkraft: `KK` };
  for (let e of held.querySelectorAll(`eigenschaften > eigenschaft`)) {
    let k = namen[impNorm(e.getAttribute(`name`))];
    k && (r.eig[k] = Number(e.getAttribute(`value`) || 0) + Number(e.getAttribute(`mod`) || 0));
  }
  for (let t of held.querySelectorAll(`talentliste > talent`)) {
    let tn = t.getAttribute(`name`) || ``,
      f = impFinde(tn.replace(/:\s*/, ` `), [`tal`, `kt`]) ?? impFinde(tn, [`tal`, `kt`]);
    if (!f) {
      let lk = /^Liturgiekenntnis\s*\(?([^)]*)\)?/.exec(t.getAttribute(`name`) || ``);
      if (lk) (r.gottheit ||= lk[1].trim()), (r.lkw = Number(t.getAttribute(`value`) || 0));
      else impNicht(r, `tal`, t.getAttribute(`name`), t.getAttribute(`value`));
      continue;
    }
    let v = Number(t.getAttribute(`value`) || 0);
    f[0] === `kt` ? (r.kt[f[1]] = { taw: v, at: null, pa: null }) : (r.tal[f[1]] = v);
  }
  for (let k of held.querySelectorAll(`kampf > kampfwerte`)) {
    let f = impFinde(k.getAttribute(`name`), [`kt`]);
    if (!f) continue;
    let at = Number(k.querySelector(`attacke`)?.getAttribute(`value`)),
      pa = Number(k.querySelector(`parade`)?.getAttribute(`value`));
    r.kt[f[1]] = { ...(r.kt[f[1]] ?? { taw: 0 }), at: isFinite(at) ? at : null, pa: isFinite(pa) ? pa : null };
  }
  for (let z of held.querySelectorAll(`zauberliste > zauber`)) {
    let f = impFinde(z.getAttribute(`name`), [`zau`]);
    f ? (r.zau[f[1]] = Number(z.getAttribute(`value`) || 0)) : impNicht(r, `zau`, z.getAttribute(`name`), z.getAttribute(`value`));
    let rep = z.getAttribute(`repraesentation`);
    rep && !/unbekannt/i.test(rep) && impSonderform(r, `Repräsentation: ${rep}`);
    f && z.getAttribute(`hauszauber`) === `true` && (r.haus = [...(r.haus ?? []), f[1]]);
  }
  for (let v of held.querySelectorAll(`vt > vorteil`)) {
    let nm = v.getAttribute(`name`) || ``,
      // 1.91: „Begabung für [Talent]“ direkt zuordnen; value = Stufe (Zahl) oder Ziel (Text)
      direkt = [...vnDaten.keys()].find((k) => impNorm(k) === impNorm(nm)),
      f = direkt ? [`vn`, direkt] : impFinde(nm, [`vn`]),
      w = (v.getAttribute(`value`) || ``).trim();
    if (!f) {
      if (impProf2Vorteil(r, nm)) continue;
      impNicht(r, `vn`, nm, w);
      continue;
    }
    r.vn[f[1]] = /^\d{1,2}$/.test(w) ? { stufe: Number(w) } : w ? { ziel: w } : !0;
  }
  for (let s of held.querySelectorAll(`sf > sonderfertigkeit`)) {
    let sn = s.getAttribute(`name`) || ``;
    if (impSonderform(r, sn)) continue;
    let f = impFinde(sn, [`sf`]) ?? (/^(Waffenloser Kampfstil|Kampfstil|Stabzauber|Ritual)/i.test(sn) ? impFinde(sn.split(`:`)[1], [`sf`]) : null);
    f ? (r.sf[f[1]] = !0) : impNicht(r, `sf`, sn);
  }
  // 1.92: Ausrüstung – jedes Element mit Namen außerhalb von Talenten, Zaubern, Vor-/Nachteilen und SF
  for (let g of held.querySelectorAll(`[name]`)) {
    if (g.closest(`talentliste, zauberliste, vt, sf, basis, eigenschaften, kampf`)) continue;
    let kat = impKat(g.getAttribute(`name`), null, !0);
    if (kat) impWaffeMerken(r, g.getAttribute(`name`).trim(), kat);
    else if (/^gegenst/i.test(g.tagName)) r.inv.push({ n: g.getAttribute(`name`).trim(), anz: Number(g.getAttribute(`anzahl`)) || 1 });
    else if (/^muenze/i.test(g.tagName)) {
      let k = { d: `D`, s: `S`, h: `H`, k: `K` }[g.getAttribute(`name`).trim()[0].toLowerCase()];
      /dukat|silber|heller|kreuzer/i.test(g.getAttribute(`name`)) && k && ((r.geld ??= {})[k] = Number(g.getAttribute(`anzahl`)) || 0);
    }
  }
  // Person: Größe in Halbfinger, Gewicht in Stein, Aussehen
  let gr = b?.querySelector(`groesse`);
  gr && (impAngabe(r, `Größe`, gr.getAttribute(`value`)), impAngabe(r, `Gewicht`, gr.getAttribute(`gewicht`)));
  let au = b?.querySelector(`aussehen`);
  au && (impAngabe(r, `Alter`, au.getAttribute(`alter`)), impAngabe(r, `Haarfarbe`, au.getAttribute(`haarfarbe`)), impAngabe(r, `Augenfarbe`, au.getAttribute(`augenfarbe`)));
  let fr0 = b?.querySelector(`freieabenteuerpunkte`)?.getAttribute(`value`);
  fr0 != null && (r.apFrei = Number(fr0));
  for (let e of held.querySelectorAll(`eigenschaften > eigenschaft`)) {
    let n = impNorm(e.getAttribute(`name`)),
      v = Number(e.getAttribute(`value`) || 0) + Number(e.getAttribute(`mod`) || 0);
    n === `lebensenergie` && v && (r._lepZukauf = v);
    n === `sozialstatus` && v && (r.so ??= v);
  }
  return r;
}

/** Ausgefülltes PDF-Formular: Feldnamen und Werte */
async function impPdfFelder(buf) {
  let pdfjs = await import(`./pdf.min.mjs`);
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(`./pdf.worker.min.mjs`, import.meta.url).href;
  let doc = await pdfjs.getDocument({ data: buf }).promise,
    felder = [];
  for (let p = 1; p <= Math.min(doc.numPages, 20); p++) for (let a of await (await doc.getPage(p)).getAnnotations()) a.fieldName && felder.push([a.fieldName, a.fieldValue]);
  return felder;
}

async function impPdfText(buf, fortschritt) {
  let pdfjs = await import(`./pdf.min.mjs`);
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(`./pdf.worker.min.mjs`, import.meta.url).href;
  let doc = await pdfjs.getDocument({ data: buf }).promise,
    alle = [];
  for (let p = 1; p <= Math.min(doc.numPages, 20); p++) {
    fortschritt?.(`PDF-Seite ${p} von ${doc.numPages} …`);
    let s = await doc.getPage(p),
      c = await s.getTextContent(),
      zeilen = new Map();
    for (let it of c.items) {
      if (!it.str?.trim()) continue;
      let y = Math.round(it.transform[5] / 3);
      zeilen.has(y) || zeilen.set(y, []);
      zeilen.get(y).push([it.transform[4], it.str]);
    }
    let txt = [...zeilen.entries()].sort((a, b) => b[0] - a[0]).map(([, l]) => l.sort((a, b) => a[0] - b[0]).map((e) => e[1]).join(` `)).join(`\n`);
    if (txt.replace(/\s/g, ``).length < 30) {
      // eingescannte Seite: als Bild rendern und Texterkennung
      let vp = s.getViewport({ scale: 2 }),
        cv = document.createElement(`canvas`);
      ((cv.width = vp.width), (cv.height = vp.height));
      await s.render({ canvasContext: cv.getContext(`2d`), viewport: vp }).promise;
      txt = await impOcr(cv, fortschritt);
    }
    alle.push(txt);
  }
  return alle.join(`\n`);
}

// 1.92: mehrere Bilder (Seiten) mit einem Erkennungs-Durchlauf lesen
async function impOcr(bilder, fortschritt) {
  let liste = Array.isArray(bilder) ? bilder : [bilder],
    T = await import(`./tesseract.esm.min.js`),
    lib = T.default ?? T,
    seite = 0;
  fortschritt?.(`Texterkennung wird geladen (beim ersten Mal ca. 15 MB, Internet nötig) …`);
  let w = await lib.createWorker(`deu`, 1, {
    workerPath: new URL(`./tesseract-worker.min.js`, import.meta.url).href,
    logger: (m) => m.status === `recognizing text` && fortschritt?.(`${liste.length > 1 ? `Seite ${seite} von ${liste.length}: ` : ``}Texterkennung ${Math.round(m.progress * 100)} % …`),
  });
  try {
    let texte = [];
    for (let b of liste) {
      seite++;
      texte.push((await w.recognize(b)).data.text);
    }
    return texte.join(`\n`);
  } finally {
    await w.terminate();
  }
}

async function heldEinlesen(datei, fortschritt) {
  // 1.92: mehrere Fotos = mehrere Seiten eines Bogens
  if (Array.isArray(datei)) {
    if (datei.length === 1) datei = datei[0];
    else {
      if (!datei.every(impIstBild)) throw Error(`Mehrere Dateien gehen nur als Fotos (je Seite ein Foto). Excel, XML und PDF bitte einzeln wählen.`);
      let r = impText(await impOcr(datei, fortschritt), `Foto`);
      r.quelle = `Fotos (${datei.length} Seiten)`;
      return r;
    }
  }
  let n = (datei.name || ``).toLowerCase(),
    typ = datei.type || ``;
  if (/\.(xlsx|xlsm|xls|ods)$/.test(n) || typ.includes(`spreadsheet`) || typ.includes(`excel`)) {
    fortschritt?.(`Excel wird gelesen …`);
    let X = await import(`./xlsx.mjs`),
      wb = X.read(new Uint8Array(await datei.arrayBuffer()), { type: `array`, cellDates: !1, cellNF: !0 });
    // 1.166: „12/10“ und „5/6“ macht Excel zu Datumswerten – dann gilt der angezeigte Text
    for (let s of wb.SheetNames) for (let [k, c] of Object.entries(wb.Sheets[s])) k[0] !== `!` && c?.t === `n` && c.z && X.SSF?.is_date?.(c.z) && c.w && ((c.v = c.w.trim().replace(/^(\d{1,2})[ .](\d{1,2})$/, `$1/$2`)), (c.t = `s`));
    return impTabellen(wb.SheetNames.map((s) => ({ name: s, zeilen: X.utils.sheet_to_json(wb.Sheets[s], { header: 1, raw: !0, defval: null }) })));
  }
  if (n.endsWith(`.xml`) || typ === `text/xml` || typ === `application/xml`) return impXml(await datei.text());
  if (n.endsWith(`.pdf`) || typ === `application/pdf`) {
    fortschritt?.(`PDF wird gelesen …`);
    let r = impLeer();
    r.quelle = `PDF-Formular`;
    if (impFormular(r, await impPdfFelder(new Uint8Array(await datei.arrayBuffer())).catch(() => []))) return r;
  }
  if (n.endsWith(`.pdf`) || typ === `application/pdf`) return impText(await impPdfText(new Uint8Array(await datei.arrayBuffer()), fortschritt), `PDF`);
  if (typ.startsWith(`image/`) || /\.(jpe?g|png|webp|heic)$/.test(n)) return impText(await impOcr(datei, fortschritt), `Foto`);
  throw Error(`Dateityp nicht unterstützt – bitte Excel, XML, PDF oder ein Foto wählen.`);
}

const impFindenGenau = (map, text) => { let k = impNorm(text); return [...map.keys()].find((n) => impNorm(n) === k); };
function impFinden(map, text) {
  if (!text) return ``;
  if (map.has(text)) return text;
  let k = impNorm(text);
  for (let n of map.keys()) if (impNorm(n) === k) return n;
  for (let n of map.keys()) if (k.length > 4 && (impNorm(n).startsWith(k) || k.startsWith(impNorm(n)))) return n;
  return ``;
}

/** Eigenschaften vom Bogen (Endwerte) so ablegen, dass sie mit Rasse und Kultur wieder genau diese Werte ergeben */
function impEigSetzen(h, eig) {
  let a = rassenDaten.get(h.rasse)?.eig ?? {},
    b = kulturVon(h)?.eig ?? {};
  for (let [k, v] of Object.entries(eig ?? {})) h.eig[k] && ((h.eig[k].start = v - (a[k] ?? 0) - (b[k] ?? 0)), (h.eig[k].gest = 0));
}

// Eingelesene Werte als neuen, fertigen Helden anlegen
function heldAusImport(r, auswahl = {}) {
  let h = tr(r.name?.trim() || `Eingelesener Held`),
    an = (k) => auswahl[k] !== !1,
    notiz = [];
  // „Jäger, Kundschafter“ mit Breitgefächerter Bildung sind zwei Professionen
  if (r.profession && !impFindenGenau(professionDaten, r.profession)) {
    let t = r.profession.split(/\s*(?:,|;|\/| und )\s*/).filter(Boolean);
    t.length === 2 && t.every((x) => impFinden(professionDaten, x)) && ((r = { ...r, profession: t[0] }), r.prof2Art && !r.profession2 && (r.profession2 = t[1]));
  }
  r.geschlecht && (h.geschlecht = /w/i.test(r.geschlecht[0]) ? `weiblich` : `männlich`);
  for (let [k, m] of [[`rasse`, rassenDaten], [`kultur`, hn], [`profession`, professionDaten]]) {
    let t = impFinden(m, r[k]);
    t ? (h[k] = t) : r[k] && notiz.push(`${k}: ${r[k]}`);
    // „Soldat“ traf nur den ersten passenden Eintrag: zum Prüfen zeigen
    t && impNorm(t) !== impNorm(r[k]) && r.unsicher?.push({ gelesen: r[k], genommen: t });
  }
  // 1.154: auf dem Bogen stehen Endwerte; Rasse und Kultur rechnet die App selbst dazu
  if (an(`eig`)) impEigSetzen(h, r.eig);
  if (an(`tal`)) for (let [k, v] of Object.entries(r.tal)) h.talente[k] = { ...(h.talente[k] ?? {}), taw: v };
  (Object.keys(r.zau).length || (r.asp ?? 0) > 0) && (h.magiebegabt = !0);
  (r.kap ?? 0) > 0 && (h.geweiht = !0);
  if (an(`vn`))
    for (let [k, v] of Object.entries(r.vn)) {
      let o = typeof v == `object` ? v : {};
      h.vn[k] = vnDaten.get(k)?.stufig ? { stufe: o.stufe ?? 1, ...(o.ziel ? { ziel: o.ziel } : {}) } : { ...o };
    }
  if (an(`sf`)) for (let k of Object.keys(r.sf)) h.sf[k] = r.sfZiel?.[k] ? { ziel: r.sfZiel[k] } : {};
  if (an(`zau`)) for (let [k, v] of Object.entries(r.zau)) h.zauber[k] = { zfw: v, ...((r.haus ?? []).includes(k) ? { hauszauber: !0 } : {}) };
  // 1.165: Liturgien, Gottheit, Repräsentationen, Spezialisierungen, Angaben zur Person, Geld und Gegenstände
  for (let k of Object.keys(r.lit ?? {})) (h.liturgien[k] = !0), (h.geweiht = !0);
  let gott = GOETTER.find((g) => impNorm(r.gottheit).includes(impNorm(g)));
  gott && ((h.liturgiekenntnis.gottheit = gott), (h.geweiht = !0));
  r.gottheit && !gott && impNicht(r, `sonst`, `Gottheit: ${r.gottheit}`);
  r.lkw != null && (h.liturgiekenntnis.taw = r.lkw);
  r.reps?.length && ((h.magie.reps = [...r.reps]), (h.magiebegabt = !0));
  for (let [k, x] of r.spez ?? []) h.talente[k] && ((h.talente[k].spezL = [...(h.talente[k].spezL ?? []), { n: x, ap: 0 }]), (h.talente[k].spez = h.talente[k].spezL.map((e) => e.n).join(`, `)));
  r.so != null && (h.so = String(r.so));
  for (let k of [`alter`, `groesse`, `gewicht`, `haar`, `augen`]) r[k] && (h[k] = String(r[k]));
  let mut = r.mutter && Rs.sprachen.find((n) => impNorm(n) === impNorm(r.mutter) || impNorm(n).startsWith(impNorm(r.mutter)));
  mut ? (h.ers.mutter = mut) : r.mutter && impNicht(r, `sonst`, `Muttersprache: ${r.mutter}`);
  for (let [k, x] of Object.entries(r.geld ?? {})) h.verw.geld[k] = x;
  for (let x of r.inv ?? []) h.verw.inventar.push({ id: Kn(), name: x.n, anzahl: x.anz, gewicht: 0, wert: 0, ort: ``, notiz: [`Eingelesen`, x.notiz].filter(Boolean).join(` · `) });
  r.titel && (h.titel = r.titel);
  // 1.166: Ritualkenntnis, Rituale, Begleiter und Geschosse
  for (let k of r.rk ?? []) {
    let v = h.magie.rk.find((x) => impNorm(x.name).includes(impNorm(k.n)));
    v ? (v.rkw = k.w) : h.magie.rk.push({ id: Kn(), name: `Ritualkenntnis (${k.n})`, spalte: `E`, rkw: k.w });
    h.magiebegabt = !0;
  }
  for (let n of r.rituale ?? []) {
    let kat = ritualVon(n), stab = STABZAUBER[n]?.erschaffung;
    h.magie.rituale.push({ id: Kn(), name: n, rk: h.magie.rk[0]?.id ?? ``, probe: stab ? [...stab.probe] : [`KL`, `IN`, `CH`], kosten: stab?.kosten ?? ``, dauer: ``, rw: ``, wd: ``, ...(kat ? ritualWerte(kat) : {}), notiz: `Eingelesen` });
    h.magiebegabt = !0;
  }
  for (let b of r.tiere ?? []) (h.begleiter ??= []).push({ id: Kn(), ...b });
  // 1.93: zweite Profession
  if (r.prof2Art) {
    let p2 = impFinden(professionDaten, r.profession2);
    h.prof2 = { art: r.prof2Art, ...(p2 ? { name: p2 } : {}) };
  }
  // 1.92: Waffen und Rüstungen – Katalogwerte, Werte vom Bogen gehen vor
  if (an(`waffen`)) {
    let gel = (t) => !!(r.kt?.[t] ?? h.kampf.talente[t]);
    for (let wf of r.waffen ?? []) {
      let kat = wf.kat ? (wf.art === `fk` ? El.fk : El.nk).find((e) => e.name === wf.kat) : null,
        n = wf.art === `fk` ? eu() : $l();
      kat && (wf.art === `fk` ? Fl(n, kat, gel) : Pl(n, kat, gel));
      n.name = wf.n;
      for (let k of [`tp`, `tpkk`, `ini`, `wmAt`, `wmPa`, `bf`]) wf[k] !== void 0 && (n[k] = wf[k]);
      (r.waffenSpez ?? []).some((x) => impNorm(wf.n).includes(impNorm(x))) && (n.spez = !0);
      if (wf.art === `fk` && n.talent === `Bogen` && Object.keys(r.geschosse ?? {}).length && !h.kampf.fk.some((x) => x.koecher)) {
        n.koecher = {};
        for (let [g, x] of Object.entries(r.geschosse)) {
          let k = impNorm(g), typ = (El.munition ?? []).map((e) => e.name).find((e) => (/seil|sehnen/.test(k) ? /Seilschneider/ : /brand/.test(k) ? /^Brand/ : /gehaertet/.test(k) ? /^Gehärtet/ : /kriegs/.test(k) ? /^Kriegs/ : /stumpf/.test(k) ? /^Stumpf/ : /singend/.test(k) ? /^Singend/ : /standard|jagd|^pfeil/.test(k) ? /^Jagd/ : /^$/).test(e));
          typ ? (n.koecher[typ] = (n.koecher[typ] ?? 0) + x) : h.verw.inventar.push({ id: Kn(), name: g, anzahl: x, gewicht: 0, wert: 0, ort: ``, notiz: `Eingelesen` });
        }
        n.munition = n.koecher[`Jagdpfeil / Jagdbolzen`] ?? null;
      }
      n.notiz = [`Eingelesen`, n.notiz].filter(Boolean).join(` · `);
      wf.art === `fk` ? h.kampf.fk.push(n) : h.kampf.nk.push(n);
    }
    h.kampf.nk[0] && (h.kampf.waffe = h.kampf.nk[0].id);
  }
  if (an(`ruestung`))
    for (let ru of r.ruestung ?? []) {
      let kat = ru.kat ? El.ruestungen.find((e) => e.name === ru.kat) : null,
        n = tu();
      kat && Rl(n, kat);
      n.name = ru.n;
      // RS vom Bogen gilt ohne Katalogtreffer für den ganzen Oberkörper
      if (!kat && ru.rs != null) { n.rs = n.rs.map((x, i) => (i >= 1 && i <= 3 ? ru.rs : x)); n.be = ru.be ?? 0; }
      if (ru.zonen) { n.rs = [...ru.zonen]; n.be = ru.be ?? 0; n.notiz = [`Eingelesen`, ru.teile].filter(Boolean).join(`: `); h.kampf.ruestung.push(n); continue; }
      kat || (n.notiz = ru.rs != null ? `Eingelesen – RS auf Brust, Rücken und Bauch gelegt, bitte prüfen` : `Eingelesen – Werte bitte eintragen`);
      h.kampf.ruestung.push(n);
    }
  r.wmWaffe && h.sf.Waffenmeister && (h.kampf.wms.waffe = r.wmWaffe);
  // 1.91: was gelesen wurde, für die Rückfragen nach dem Einlesen
  h.ers.imp = { eig: an(`eig`) ? { ...r.eig } : null, waffen: (r.waffen ?? []).length, vnStufe: Object.keys(r.vn).filter((k) => r.vn[k]?.stufe), quelle: r.quelle, t: Date.now(), gelesen: { rasse: r.rasse || ``, kultur: r.kultur || ``, profession: r.profession || ``, profession2: r.profession2 || `` }, bogen: { lep: r.lep, aup: r.aup ?? null, asp: r.asp, kap: r.kap, mr: r.mr ?? null }, ap: r.ap, erledigt: {},
    // 1.165: Grundlage für den Abgleich mit dem Bogen
    schau: !0, nicht: (r.nicht ?? []).map((x) => ({ ...x })), unsicher: (r.unsicher ?? []).map((x) => ({ ...x })), kt: an(`kt`) ? structuredClone(r.kt) : {}, kat: (r.waffen ?? []).filter((x) => x.kat).map((x) => x.n), aus: Object.fromEntries(Object.entries(auswahl).map(([k, v]) => [k, v === !1])),
    zahl: { eig: an(`eig`) ? Object.keys(r.eig).length : 0, tal: an(`tal`) ? Object.keys(r.tal).length : 0, kt: an(`kt`) ? Object.keys(r.kt).length : 0, zau: an(`zau`) ? Object.keys(r.zau).length : 0, lit: Object.keys(r.lit ?? {}).length, vn: an(`vn`) ? Object.keys(r.vn).length : 0, sf: an(`sf`) ? Object.keys(r.sf).length : 0, waffen: an(`waffen`) ? (r.waffen ?? []).length : 0, ruestung: an(`ruestung`) ? (r.ruestung ?? []).length : 0, inv: (r.inv ?? []).length } };
  let w = berechneWerte(h);
  if (an(`kt`))
    for (let [k, v] of Object.entries(r.kt)) {
      // Fernkampf kennt nur einen Wert
      if (_n.get(k)?.art === `FK`) { h.kampf.talente[k] = { taw: v.taw, at: v.taw }; h.ers.imp.kt[k] && ((h.ers.imp.kt[k].at = null), (h.ers.imp.kt[k].fk = !0)); continue; }
      let at = v.at !== null && v.at !== void 0 ? v.at - w.atBasis : Math.ceil(v.taw / 2);
      h.kampf.talente[k] = { taw: v.taw, at: Math.max(0, Math.min(v.taw, at)) };
    }
  w = berechneWerte(h);
  r.lep !== null && r.lep > 0 && (h.zukauf.lep += r.lep - w.lepMax);
  r.asp !== null && r.asp > 0 && h.magiebegabt && (h.zukauf.asp += r.asp - berechneWerte(h).aspMax);
  r.kap !== null && r.kap > 0 && (h.zukauf.kap += r.kap - berechneWerte(h).kapMax);
  // Ausdauer und Magieresistenz ebenso über den Zukauf
  r.aup > 0 && (h.zukauf.aup += r.aup - berechneWerte(h).aupMax);
  r.mr != null && r.mr >= -5 && r.mr <= 30 && (h.zukauf.mr += r.mr - berechneWerte(h).mr);
  r.ap !== null && ((h.ap.gesamt = r.ap), (h.ap.ausgegeben = r.ap - Math.max(0, Math.min(r.ap, r.apFrei ?? 0))));
  ((h.ers.fertig = !0), (h.ers.schritt = 2), (h.energie = { lep: null, aup: null, asp: null, kap: null }));
  h.notizen = [`Eingelesen aus ${r.quelle} am ${new Date().toLocaleDateString(`de-DE`)} – bitte Werte prüfen.`, ...notiz, ...r.hinweise, ...(r.nicht ?? []).map((x) => `${IMP_ARTEN[x.art] ?? `Angabe`} nicht erkannt: ${x.text}${x.wert !== `` ? ` ${x.wert}` : ``}`)].join(`\n`);
  return h;
}

function impVnOffen(h) {
  let st = [],
    zi = [];
  for (let [k, v] of Object.entries(h.vn ?? {})) {
    let d = vnDaten.get(k);
    if (!d) continue;
    d.stufig && !(h.ers.imp?.vnStufe ?? []).includes(k) && st.push(k);
    /\[(Talent|Talentgruppe|Zauber|Merkmal)\]/.test(k) && zi.push(k);
  }
  return { st, zi };
}

// Talente, die eine Spezialisierung tragen können (TaW ab 7, WdS S. 43)
function impSpezTalente(h) {
  return Object.entries(h.talente ?? {}).filter(([k, v]) => (v?.taw ?? 0) >= 7 && talentDaten.has(k)).map(([k]) => k).sort((a, b) => a.localeCompare(b, `de`));
}

// 1.91.1: Talentspezialisierungen vom Bogen eintragen – ohne AP-Kosten, die stecken schon in den AP des Bogens
function ImpSpez() {
  let h = aktHeld.value,
    tal = impSpezTalente(h),
    [t, setT] = useState(``),
    [n, setN] = useState(``);
  if (!tal.length) return null;
  let liste = Object.entries(h.talente).filter(([, v]) => spezListe(v).length),
    plus = (name) => {
      let x = name.trim();
      if (!t || !x) return;
      heldAendern((d) => {
        let v = d.talente[t],
          l = spezListe(v);
        l.some((e) => e.n.toLowerCase() === x.toLowerCase()) || ((v.spezL = [...l, { n: x, ap: 0 }]), (v.spez = v.spezL.map((e) => e.n).join(`, `)));
      });
      setN(``);
    },
    weg = (k, i) =>
      heldAendern((d) => {
        let v = d.talente[k],
          l = spezListe(v).filter((_, j) => j !== i);
        ((v.spezL = l), (v.spez = l.map((e) => e.n).join(`, `) || void 0));
      }),
    w = t ? (h.talente[t]?.taw ?? 0) : 0,
    anz = t ? spezListe(h.talente[t]).length : 0,
    vorschlag = (SPEZ_VORSCHLAEGE[t] ?? []).filter((e) => !spezListe(h.talente[t]).some((s) => s.n === e));
  return jsx(`div`, {
    class: `imp-spez`,
    children: [
      jsx(`p`, { class: `small`, children: `Talentspezialisierungen vom Bogen (+2 bei passender Probe). Sie kosten hier keine AP – die stecken schon in den AP des Bogens.` }),
      liste.length > 0 &&
        jsx(`div`, {
          class: `chips`,
          children: liste.flatMap(([k, v]) => spezListe(v).map((e, i) => jsx(`button`, { type: `button`, class: `chip on`, title: `Entfernen`, onClick: () => weg(k, i), children: [k, `: `, e.n, ` ×`] }, k + e.n))),
        }),
      jsx(Lr, { label: `Talent`, value: t, optionen: tal.map((name) => ({ name, gruppe: talentDaten.get(name)?.gruppe })), onChange: setT, leerText: `– Talent wählen –` }),
      t &&
        jsx(Fragment, {
          children: [
            vorschlag.length > 0 && jsx(`div`, { class: `chips`, style: `margin-top:8px`, children: vorschlag.map((e) => jsx(`button`, { type: `button`, class: `chip`, onClick: () => plus(e), children: e }, e)) }),
            jsx(`div`, {
              class: `row`,
              style: `gap:8px;margin-top:8px`,
              children: [
                jsx(`input`, { class: `f grow`, value: n, placeholder: `Eigene Spezialisierung`, "aria-label": `Spezialisierung für ${t}`, onInput: (e) => setN(e.target.value), onKeyDown: (e) => e.key === `Enter` && plus(n) }),
                jsx(`button`, { type: `button`, class: `btn ton`, disabled: !n.trim(), onClick: () => plus(n), children: `Hinzufügen` }),
              ],
            }),
            w < 7 * Math.max(1, anz) && anz > 0
              ? jsx(`div`, { class: `small`, style: `color:var(--warn);margin-top:6px`, children: `Für ${anz} Spezialisierungen braucht ${t} laut Regel TaW ${7 * anz} (jetzt ${w}) – bitte mit dem Bogen abgleichen.` })
              : w < 7 * (anz + 1) && jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: `Für die ${anz + 1}. Spezialisierung braucht ${t} laut Regel TaW ${7 * (anz + 1)} (jetzt ${w}).` }),
          ],
        }),
    ],
  });
}

// 1.92: Waffen und Rüstung prüfen und ergänzen – Details (WM, BF, Notizen) bleiben auf der Kampfseite
function ImpWaffen() {
  let h = aktHeld.value,
    [eigen, setEigen] = useState(``),
    [eigenTp, setEigenTp] = useState(``),
    gel = (t) => !!h.kampf.talente[t],
    plusKat = (name) => {
      if (!name) return;
      let nk = El.nk.find((e) => e.name === name),
        fk = !nk && El.fk.find((e) => e.name === name);
      heldAendern(
        (d) => {
          let n = nk ? $l() : eu();
          nk ? Pl(n, nk, (t) => !!d.kampf.talente[t]) : Fl(n, fk, (t) => !!d.kampf.talente[t]);
          (nk ? d.kampf.nk : d.kampf.fk).push(n);
          nk && !d.kampf.waffe && (d.kampf.waffe = n.id);
        },
        { art: `Waffe`, text: `${name} aus dem Arsenal hinzugefügt` },
      );
    },
    plusRue = (name) => {
      let k = El.ruestungen.find((e) => e.name === name);
      k && heldAendern((d) => { let n = tu(); Rl(n, k); d.kampf.ruestung.push(n); }, { art: `Rüstung`, text: `${name} aus dem Arsenal hinzugefügt` });
    },
    plusEigen = () => {
      let n = eigen.trim();
      if (!n) return;
      heldAendern((d) => {
        let w = $l();
        w.name = n;
        impTp(eigenTp) && (w.tp = impTp(eigenTp));
        w.notiz = `Eingelesen – Werte bitte auf der Kampfseite prüfen`;
        d.kampf.nk.push(w);
        d.kampf.waffe || (d.kampf.waffe = w.id);
      });
      (setEigen(``), setEigenTp(``));
    },
    weg = (liste, id) => heldAendern((d) => ((d.kampf[liste] = d.kampf[liste].filter((e) => e.id !== id)), liste === `nk` && d.kampf.waffe === id && (d.kampf.waffe = d.kampf.nk[0]?.id ?? ``))),
    zeile = (liste, e, info) =>
      jsx(`div`, { class: `imp-waffe`, children: [jsx(`div`, { class: `grow`, children: [jsx(`b`, { children: e.name || `ohne Namen` }), jsx(`div`, { class: `small muted`, children: info })] }), jsx(`button`, { type: `button`, class: `btn txt klein gefahr`, "aria-label": `${e.name} entfernen`, onClick: () => weg(liste, e.id), children: `Entfernen` })] }, e.id),
    leer = !h.kampf.nk.length && !h.kampf.fk.length && !h.kampf.ruestung.length;
  return jsx(Fragment, {
    children: [
      jsx(`p`, { class: `small`, children: leer ? `Auf dem Bogen wurden keine Waffen oder Rüstungen erkannt. Trag sie hier ein – Werte kommen aus dem Arsenal.` : `Das wurde vom Bogen übernommen. Werte aus dem Arsenal, Abweichungen vom Bogen haben Vorrang. Feinheiten (WM, BF, Notizen) änderst du später auf der Kampfseite.` }),
      h.kampf.nk.map((e) => zeile(`nk`, e, [e.talent, `${e.tp} TP`, e.tpkk && `TP/KK ${e.tpkk}`, `INI ${e.ini >= 0 ? `+` : ``}${e.ini}`, `WM ${e.wmAt}/${e.wmPa}`].filter(Boolean).join(` · `))),
      h.kampf.fk.map((e) => zeile(`fk`, e, [e.talent, `${e.tp} TP`, e.reichweiten && `RW ${e.reichweiten}`].filter(Boolean).join(` · `))),
      h.kampf.ruestung.map((e) => zeile(`ruestung`, e, `RS ${e.rs.join(`/`)} · BE ${e.be}`)),
      jsx(Lr, { label: `Waffe aus dem Arsenal`, value: ``, optionen: [...El.nk.map((e) => ({ name: e.name, gruppe: `Nahkampf` })), ...El.fk.map((e) => ({ name: e.name, gruppe: `Fernkampf` }))], onChange: plusKat, leerText: `– Waffe hinzufügen –` }),
      jsx(Lr, { label: `Rüstung aus dem Arsenal`, value: ``, optionen: El.ruestungen.map((e) => ({ name: e.name })), onChange: plusRue, leerText: `– Rüstungsteil hinzufügen –` }),
      jsx(`label`, { class: `fl`, children: `Eigene Waffe (nicht im Arsenal)` }),
      jsx(`div`, {
        class: `row`,
        style: `gap:8px`,
        children: [
          jsx(`input`, { class: `f grow`, value: eigen, placeholder: `Name`, "aria-label": `Name der eigenen Waffe`, onInput: (e) => setEigen(e.target.value) }),
          jsx(`input`, { class: `f imp-zahl`, value: eigenTp, placeholder: `1W6+4`, "aria-label": `TP der eigenen Waffe`, onInput: (e) => setEigenTp(e.target.value) }),
          jsx(`button`, { type: `button`, class: `btn ton`, disabled: !eigen.trim(), onClick: plusEigen, children: `Hinzufügen` }),
        ],
      }),
    ],
  });
}

// Welche Schritte für diesen Helden noch offen sind
/** 1.165: unbekannten Eintrag vom Bogen einem Eintrag der App zuordnen */
function impZuordnen(x, name) {
  let w = parseInt(x.wert, 10), n = Number.isFinite(w) ? w : 0;
  heldAendern((t) => {
    if (x.art === `tal` || x.art === `kt`) _n.has(name) && !talentDaten.has(name) ? (t.kampf.talente[name] = { taw: Math.max(0, n), at: Math.ceil(Math.max(0, n) / 2) }) : (t.talente[name] = { ...(t.talente[name] ?? {}), taw: n });
    else if (x.art === `zau`) (t.zauber[name] = { zfw: n }), (t.magiebegabt = !0);
    else if (x.art === `lit`) (t.liturgien[name] = !0), (t.geweiht = !0);
    else if (vnDaten.has(name)) t.vn[name] = vnDaten.get(name).stufig ? { stufe: Math.max(1, n || 1) } : {};
    else if (sfDaten.has(name)) t.sf[name] = {};
    abgehakt(t, `nicht`, x);
  }, { art: `Einlesen`, text: `„${x.text}“ als ${name} übernommen` });
}
const abgehakt = (t, liste, x) => { for (let y of Object.values(t.ers.imp[liste] ?? [])) (liste === `nicht` ? y.text === x.text : y.genommen === x.genommen) && (y.ok = !0); },
  WAHL_FUER = {
    tal: () => [...[...talentDaten.keys()].map((name) => ({ name, gruppe: talentDaten.get(name).gruppe })), ...[..._n.keys()].map((name) => ({ name, gruppe: `Kampftalent` }))],
    zau: () => [...zauberDaten.keys()].map((name) => ({ name })),
    lit: () => [...liturgieDaten.keys()].map((name) => ({ name })),
    vn: () => [...[...vnDaten.keys()].map((name) => ({ name, gruppe: `Vor-/Nachteil` })), ...[...sfDaten.keys()].map((name) => ({ name, gruppe: `Sonderfertigkeit` }))],
  };
WAHL_FUER.sf = WAHL_FUER.vn;
WAHL_FUER.kt = WAHL_FUER.tal;
/** Vergleich zwischen Bogen und Held: was fehlt, was abweicht, was die App nicht kennt */
function ImportAbgleich() {
  let h = aktHeld.value,
    onClose = () => (importAbgleichAuf.value = !1),
    a = importAbgleichAuf.value && h ? importAbgleich(h) : null;
  if (!a) return null;
  let i = h.ers.imp,
    zu = (f) => (onClose(), setTimeout(f, 60)),
    ziel = (s) => (s.startsWith(`seite:`) ? ((k) => zu(() => (k === `inv` ? (offeneSicht.value = `inv`) : Tm(k))))(s.slice(6)) : zu(() => (importNachfrage.value = [s]))),
    teil = (titel, n, hilfe, inhalt) => n > 0 && jsx(Fragment, { children: [jsx(`h4`, { style: `margin:18px 0 2px`, children: `${titel} (${n})` }), jsx(`div`, { class: `small muted`, children: hilfe }), inhalt] }),
    n = abgleichOffen(a);
  return jsx(Sheet, { open: !0, onClose, children: [
    jsx(`h3`, { children: `Abgleich mit dem Bogen` }),
    jsx(`div`, { class: `small muted`, children: `Quelle: ${i.quelle}${a.uebernommen ? `. Übernommen: ${a.uebernommen}.` : ``}${a.aus?.length ? ` Von dir abgewählt: ${a.aus.join(`, `)}.` : ``}` }),
    a.zukauf?.length > 0 && jsx(`div`, { class: `small muted`, style: `margin-top:4px`, children: `Als Zukauf oder Abzug eingetragen, damit die Werte zum Bogen passen: ${a.zukauf.map(([k, x]) => `${k} ${x > 0 ? `+` : `−`}${Math.abs(x)}`).join(`, `)}.` }),
    n === 0 && jsx(`div`, { class: `hinweis`, style: `margin-top:12px`, children: `Alles vom Bogen ist übernommen, es fehlt nichts.` }),
    teil(`Nicht übernommen`, a.nicht.length, `Steht auf dem Bogen, die App kennt den Eintrag aber nicht unter diesem Namen. Ordne ihn zu oder hake ihn ab.`,
      jsx(`div`, { class: `imp-liste`, children: a.nicht.map((x) => jsx(`div`, { class: `imp-nicht`, children: [
        jsx(`div`, { class: `row`, style: `align-items:center;gap:8px`, children: [
          jsx(`div`, { class: `grow`, children: [jsx(`b`, { children: x.text }), jsx(`div`, { class: `small muted`, children: [IMP_ARTEN[x.art], x.wert !== `` && `Wert ${x.wert}`].filter(Boolean).join(` · `) })] }),
          jsx(`button`, { type: `button`, class: `btn txt`, "aria-label": `${x.text} abhaken`, onClick: () => heldAendern((t) => abgehakt(t, `nicht`, x)), children: `Abhaken` }),
        ] }),
        WAHL_FUER[x.art] && jsx(Lr, { label: `Zuordnen`, value: ``, optionen: WAHL_FUER[x.art](), onChange: (v) => v && impZuordnen(x, v), leerText: `Eintrag der App wählen …` }),
      ] }, x.text)) })),
    teil(`Unsicher zugeordnet`, a.unsicher.length, `Der Name war nur ähnlich, zum Beispiel durch einen Lesefehler. Bitte kurz prüfen.`,
      jsx(`div`, { class: `imp-liste`, children: a.unsicher.map((x) => jsx(`div`, { class: `row imp-nicht`, style: `align-items:center;gap:8px`, children: [jsx(`span`, { class: `grow`, children: [`„${x.gelesen}“ → `, jsx(`b`, { children: x.genommen })] }), jsx(`button`, { type: `button`, class: `btn txt`, "aria-label": `${x.genommen} stimmt`, onClick: () => heldAendern((t) => abgehakt(t, `unsicher`, x)), children: `Stimmt` })] }, x.genommen)) })),
    teil(`Werte weichen ab`, a.werte.length, `Links der Bogen, rechts, was die App rechnet.`,
      jsx(`table`, { class: `imp-tabelle`, style: `margin-top:6px`, children: [
        jsx(`thead`, { children: jsx(`tr`, { children: [jsx(`th`, {}), jsx(`th`, { children: `Bogen` }), jsx(`th`, { children: `App` })] }) }),
        jsx(`tbody`, { children: a.werte.map(([k, b, x]) => jsx(`tr`, { class: `abw`, children: [jsx(`th`, { children: k }), jsx(`td`, { children: b }), jsx(`td`, { children: x })] }, k)) }),
      ] })),
    teil(`Keine Daten auf dem Bogen`, a.fehlt.length, `Diese Angaben hat die App nicht gefunden. Antippen führt zur Stelle, an der du sie einträgst.`,
      jsx(`div`, { class: `list`, style: `margin-top:6px`, children: a.fehlt.map(([t, s]) => jsx(`button`, { type: `button`, class: `item`, disabled: !s, onClick: () => ziel(s), children: [jsx(`span`, { class: `grow`, children: t }), Icon.pfeil] }, t)) })),
    jsx(`button`, { class: `btn block sheet-fuss`, style: `margin-top:16px`, onClick: () => (heldAendern((t) => (t.ers.imp.gesehen = !0)), onClose()), children: `Fertig` }),
  ] });
}
/** Karte auf der Statusseite, bis der Abgleich angesehen ist; danach unter „Helden“ erreichbar */
function ImportAbgleichKarte() {
  let h = aktHeld.value,
    i = h?.ers?.imp;
  if (!i?.schau || i.gesehen || importNachfrage.value) return null;
  let n = abgleichOffen(importAbgleich(h)),
    o = importOffen(h);
  return jsx(`div`, { class: `card imp-offen`, children: [
    jsx(`b`, { children: `Abgleich mit dem Bogen` }),
    jsx(`div`, { class: `small`, children: n ? `${anz(n, `Punkt ist`, `Punkte sind`)} nicht übernommen, abweichend oder ohne Daten.` : `Alles vom Bogen ist übernommen.` }),
    jsx(`div`, { class: `row`, style: `gap:8px;margin-top:10px`, children: [
      o.length > 0 && jsx(`button`, { class: `btn ton grow`, onClick: () => (importNachfrage.value = o), children: `Angaben nachtragen` }),
      jsx(`button`, { class: `btn grow`, onClick: () => (importAbgleichAuf.value = !0), children: `Ansehen` }),
    ] }),
  ] });
}

function importOffen(h) {
  let i = h?.ers?.imp;
  if (!i) return [];
  let e = i.erledigt ?? {},
    { st, zi } = impVnOffen(h),
    b = i.bogen ?? {},
    o = [];
  !e.herkunft && (!h.rasse || !h.kultur || !h.profession || (h.prof2 && h.prof2.art !== `veteran` && !h.prof2.name)) && o.push(`herkunft`);
  !e.grund && (!h.geschlecht || !h.so || !h.ers.mutter || !(h.alter || h.groesse || h.gewicht)) && o.push(`grund`);
  !e.details && (st.length || impSpezTalente(h).length || zi.some((k) => !(h.vn[k]?.ziel ?? ``).trim()) || (h.magiebegabt && !eigeneReps(h).length) || (h.geweiht && !h.liturgiekenntnis?.gottheit)) && o.push(`details`);
  !e.waffen && o.push(`waffen`);
  !e.werte && ((b.lep ?? 0) > 0 || (b.asp ?? 0) > 0 || (b.kap ?? 0) > 0 || i.ap != null) && o.push(`werte`);
  return o;
}

// LeP/AsP/KaP so zukaufen, dass die Summe dem Bogen entspricht (nach geänderter Herkunft neu gerechnet)
function impWerteAngleichen(h) {
  let b = h.ers.imp?.bogen ?? {},
    w = berechneWerte(h);
  for (let [k, m] of [[`lep`, `lepMax`], [`asp`, `aspMax`], [`kap`, `kapMax`]]) {
    if (!((b[k] ?? 0) > 0) || (k === `asp` && !h.magiebegabt) || (k === `kap` && !h.geweiht)) continue;
    h.zukauf[k] = (h.zukauf[k] ?? 0) + (b[k] - (w[m] ?? 0));
  }
}

function ImportNachfrage() {
  let liste = importNachfrage.value,
    h = aktHeld.value,
    w = heldWerte.value,
    [nr, setNr] = useState(0),
    [werteVomBogen, setWerteVomBogen] = useState(!0),
    [frei, setFrei] = useState(null);
  useEffect(() => (setNr(0), setWerteVomBogen(!0), setFrei(null)), [liste]);
  if (!liste || !h?.ers?.imp) return null;
  let schritt = liste[nr],
    i = h.ers.imp,
    zu = () => (importNachfrage.value = null),
    aend = (fn) => heldAendern(fn),
    erledigt = (k) => aend((t) => (t.ers.imp.erledigt = { ...(t.ers.imp.erledigt ?? {}), [k]: !0 })),
    weiter = () => (nr + 1 < liste.length ? setNr(nr + 1) : (zu(), i.schau && !i.gesehen ? setTimeout(() => (importAbgleichAuf.value = !0), 80) : zeigeMeldung(importOffen(aktHeld.value).length ? `Übersprungenes steht auf der Statusseite` : `${h.name} ist fertig eingelesen`, !1))),
    gelesen = (k) => i.gelesen?.[k] && !h[k] && jsx(`div`, { class: `small muted imp-gelesen`, children: [`Auf dem Bogen stand „`, i.gelesen[k], `“ – das hat die App keinem Eintrag zuordnen können.`] }),
    { st, zi } = impVnOffen(h),
    inhalt = null;
  if (schritt === `herkunft`)
    inhalt = jsx(Fragment, {
      children: [
        jsx(`p`, { class: `small`, children: `Mit Rasse, Kultur und Profession rechnet die App Grundwerte, Talente und Vorschläge. Wähle aus, was zum Helden passt.` }),
        jsx(Lr, { label: `Rasse`, value: h.rasse, optionen: [...rassenDaten.keys()].map((name) => ({ name })), onChange: (v) => aend((t) => { t.rasse = v; impEigSetzen(t, t.ers.imp.eig); }) }),
        gelesen(`rasse`),
        jsx(Lr, { label: `Kultur`, value: h.kultur, optionen: [...hn.keys()].map((name) => ({ name })), onChange: (v) => aend((t) => { t.kultur = v; impEigSetzen(t, t.ers.imp.eig); }) }),
        gelesen(`kultur`),
        jsx(Lr, { label: `Profession`, value: h.profession, optionen: nn.map((e) => ({ name: e.name, gruppe: e.gruppe })), onChange: (v) => aend((t) => (t.profession = v)) }),
        gelesen(`profession`),
        (h.prof2 || i.gelesen?.profession2) && jsx(Prof2Wahl, {}),
        i.gelesen?.profession2 && !h.prof2?.name && h.prof2?.art !== `veteran` && jsx(`div`, { class: `small muted imp-gelesen`, children: [`Zweite Profession laut Bogen: „`, i.gelesen.profession2, `“`] }),
      ],
    });
  else if (schritt === `grund`)
    inhalt = jsx(Fragment, {
      children: [
        jsx(`label`, { class: `fl`, children: `Geschlecht` }),
        jsx(`div`, { class: `seg`, children: [`männlich`, `weiblich`].map((g) => jsx(`button`, { type: `button`, class: h.geschlecht === g ? `on` : ``, "aria-pressed": h.geschlecht === g, onClick: () => aend((t) => (t.geschlecht = g)), children: g })) }),
        jsx(`label`, { class: `fl`, children: `Sozialstatus (SO)` }),
        jsx(`input`, { class: `f`, type: `number`, inputmode: `numeric`, min: 1, max: 21, value: h.so, onInput: (e) => aend((t) => (t.so = e.target.value)) }),
        jsx(Lr, { label: `Muttersprache`, value: h.ers.mutter, optionen: Rs.sprachen.map((name) => ({ name })), onChange: (v) => aend((t) => (t.ers.mutter = v)) }),
        jsx(`div`, {
          class: `imp-drei`,
          children: [[`alter`, `Alter`, `Jahre`], [`groesse`, `Größe`, `z. B. 1,78`], [`gewicht`, `Gewicht`, `Stein`]].map(([k, l, ph]) =>
            jsx(`div`, { children: [jsx(`label`, { class: `fl`, children: l }), jsx(`input`, { class: `f`, value: h[k], placeholder: ph, onInput: (e) => aend((t) => (t[k] = e.target.value)) })] }),
          ),
        }),
      ],
    });
  else if (schritt === `details`)
    inhalt = jsx(Fragment, {
      children: [
        st.length > 0 &&
          jsx(Fragment, {
            children: [
              jsx(`p`, { class: `small`, children: `Beim Einlesen bekommen gestufte Vor- und Nachteile Stufe 1. Trag die Stufe vom Bogen ein.` }),
              st.map((k) =>
                jsx(`div`, {
                  class: `row imp-zeile`,
                  children: [
                    jsx(`span`, { class: `grow`, children: k }),
                    jsx(`input`, { class: `f imp-zahl`, type: `number`, inputmode: `numeric`, min: 1, max: 20, "aria-label": `Stufe ${k}`, value: h.vn[k]?.stufe ?? 1, onInput: (e) => aend((t) => (t.vn[k] = { ...(t.vn[k] ?? {}), stufe: Math.max(1, Number(e.target.value) || 1) })) }),
                  ],
                }),
              ),
            ],
          }),
        zi.length > 0 &&
          jsx(Fragment, {
            children: [
              jsx(`p`, { class: `small`, children: `Wofür gilt der Vor- oder Nachteil?` }),
              zi.map((k) =>
                jsx(`div`, { children: [jsx(`label`, { class: `fl`, children: k }), jsx(`input`, { class: `f`, value: h.vn[k]?.ziel ?? ``, placeholder: /Zauber/.test(k) ? `z. B. Balsam Salabunde` : /Merkmal/.test(k) ? `z. B. Hellsicht` : `z. B. Klettern`, onInput: (e) => aend((t) => (t.vn[k] = { ...(t.vn[k] ?? {}), ziel: e.target.value })) })] }),
              ),
            ],
          }),
        jsx(ImpSpez, {}),
        h.magiebegabt &&
          jsx(Fragment, {
            children: [
              jsx(`label`, { class: `fl`, children: `Repräsentation` }),
              jsx(`div`, {
                class: `chips`,
                children: xa.map((r) => {
                  let an = eigeneReps(h).includes(r);
                  return jsx(`button`, { type: `button`, class: `chip` + (an ? ` on` : ``), "aria-pressed": an, onClick: () => aend((t) => ((t.magie.reps = an ? eigeneReps(t).filter((x) => x !== r) : [...eigeneReps(t), r]), t)), children: Sa[r] });
                }),
              }),
            ],
          }),
        h.geweiht &&
          jsx(Lr, { label: `Gottheit`, value: h.liturgiekenntnis?.gottheit, optionen: GOETTER.map((name) => ({ name })), onChange: (v) => aend((t) => (t.liturgiekenntnis.gottheit = v)) }),
      ],
    });
  else if (schritt === `waffen`) inhalt = jsx(ImpWaffen, {});
  else if (schritt === `werte`) {
    let b = i.bogen ?? {},
      zeilen = [[`lep`, `LeP`, w.lepMax], [`asp`, `AsP`, w.aspMax], [`kap`, `KaP`, w.kapMax]].filter(([k]) => (b[k] ?? 0) > 0 && (k !== `asp` || h.magiebegabt) && (k !== `kap` || h.geweiht));
    inhalt = jsx(Fragment, {
      children: [
        zeilen.length > 0 &&
          jsx(Fragment, {
            children: [
              jsx(`p`, { class: `small`, children: `Die App rechnet Grundwerte aus Eigenschaften und Herkunft. Was auf dem Bogen höher oder niedriger steht, wird als Zukauf eingetragen.` }),
              jsx(`table`, {
                class: `imp-tabelle`,
                children: [
                  jsx(`thead`, { children: jsx(`tr`, { children: [jsx(`th`, {}), jsx(`th`, { children: `Bogen` }), jsx(`th`, { children: `App` }), jsx(`th`, { children: `davon Zukauf` })] }) }),
                  jsx(`tbody`, { children: zeilen.map(([k, l, m]) => jsx(`tr`, { class: b[k] !== m ? `abw` : ``, children: [jsx(`th`, { children: l }), jsx(`td`, { children: b[k] }), jsx(`td`, { children: m }), jsx(`td`, { children: h.zukauf[k] ?? 0 })] })) }),
                ],
              }),
              jsx(`div`, {
                class: `seg`,
                style: `margin-top:10px`,
                children: [
                  jsx(`button`, { type: `button`, class: werteVomBogen ? `on` : ``, "aria-pressed": werteVomBogen, onClick: () => setWerteVomBogen(!0), children: `Werte vom Bogen` }),
                  jsx(`button`, { type: `button`, class: werteVomBogen ? `` : `on`, "aria-pressed": !werteVomBogen, onClick: () => setWerteVomBogen(!1), children: `Ohne Zukauf` }),
                ],
              }),
            ],
          }),
        i.ap != null &&
          jsx(Fragment, {
            children: [
              jsx(`label`, { class: `fl`, children: `Abenteuerpunkte gesamt: ${h.ap.gesamt} – davon noch frei` }),
              jsx(`input`, { class: `f`, type: `number`, inputmode: `numeric`, min: 0, max: h.ap.gesamt, value: frei ?? h.ap.gesamt - h.ap.ausgegeben, onInput: (e) => setFrei(Math.max(0, Math.min(h.ap.gesamt, Number(e.target.value) || 0))) }),
            ],
          }),
      ],
    });
  }
  let fertigSchritt = () => {
    schritt === `werte` &&
      aend((t) => {
        if ((t.ers.imp.bogen?.lep ?? 0) > 0 || (t.ers.imp.bogen?.asp ?? 0) > 0 || (t.ers.imp.bogen?.kap ?? 0) > 0) {
          for (let k of [`lep`, `asp`, `kap`]) (t.ers.imp.bogen?.[k] ?? 0) > 0 && (t.zukauf[k] = 0);
          werteVomBogen && impWerteAngleichen(t);
        }
        frei !== null && (t.ap.ausgegeben = t.ap.gesamt - frei);
      });
    (erledigt(schritt), weiter());
  };
  return jsx(Sheet, {
    open: !0,
    onClose: zu,
    children: [
      jsx(`div`, { class: `imp-kopf`, children: [jsx(`span`, { class: `small muted`, children: `Nach dem Einlesen · ${nr + 1} von ${liste.length}` }), jsx(`div`, { class: `imp-punkte`, "aria-hidden": `true`, children: liste.map((_, j) => jsx(`i`, { class: j < nr ? `ok` : j === nr ? `jetzt` : `` })) })] }),
      jsx(`h3`, { children: IMP_SCHRITTE[schritt] }),
      inhalt,
      jsx(`div`, {
        class: `row`,
        style: `gap:8px;margin-top:16px`,
        children: [
          jsx(`button`, { class: `btn ton grow`, onClick: weiter, children: `Überspringen` }),
          jsx(`button`, { class: `btn grow`, onClick: fertigSchritt, children: nr + 1 < liste.length ? `Weiter` : `Fertig` }),
        ],
      }),
    ],
  });
}

// Hinweis auf der Statusseite, solange Übersprungenes offen ist
function ImportOffenKarte() {
  let h = aktHeld.value,
    o = importOffen(h);
  if (!o.length || importNachfrage.value || (h.ers.imp.schau && !h.ers.imp.gesehen)) return null;
  return jsx(`div`, {
    class: `card imp-offen`,
    children: [
      jsx(`b`, { children: `Nach dem Einlesen noch offen` }),
      jsx(`div`, { class: `small`, children: o.map((k) => IMP_SCHRITTE[k]).join(`, `) }),
      jsx(`div`, {
        class: `row`,
        style: `gap:8px;margin-top:10px`,
        children: [
          jsx(`button`, { class: `btn ton grow`, onClick: () => heldAendern((t) => (t.ers.imp.erledigt = { herkunft: !0, grund: !0, details: !0, waffen: !0, werte: !0 })), children: `Ausblenden` }),
          jsx(`button`, { class: `btn grow`, onClick: () => (importNachfrage.value = o), children: `Jetzt klären` }),
        ],
      }),
    ],
  });
}

function heldStarten() {
  startWahl.value = !0;
}

function FotoSeite({ datei, nr, onWeg }) {
  let [url, setUrl] = useState(``);
  useEffect(() => {
    let u = URL.createObjectURL(datei);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [datei]);
  return jsx(`div`, {
    class: `foto-seite`,
    children: [url && jsx(`img`, { src: url, alt: `Seite ${nr}` }), jsx(`span`, { children: nr }), jsx(`button`, { type: `button`, "aria-label": `Seite ${nr} entfernen`, onClick: onWeg, children: `×` })],
  });
}

export {
  ImportAbgleich,
  ImportAbgleichKarte,
  impZuordnen,
  impTabellen,
  impText,
  impXml,
  impPdfText,
  impOcr,
  heldEinlesen,
  impFinden,
  heldAusImport,
  impEigSetzen,
  impVnOffen,
  impSpezTalente,
  ImpSpez,
  ImpWaffen,
  importOffen,
  impWerteAngleichen,
  ImportNachfrage,
  ImportOffenKarte,
  heldStarten,
  FotoSeite,
};
