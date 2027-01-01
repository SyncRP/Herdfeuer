import { RITUAL_AP, RITUAL_HALB } from '../daten/ritualap.js';
import { ARSENAL_DATEN } from '../daten/arsenal.js';
import { ritualVon, ritualWerte, ritualKenntnis } from '../daten/rituale.js';
import { STABZAUBER } from '../daten/stabzauber.js';
import { KULTUR_VORGABEN, RASSE_VORGABEN } from '../daten/vorgaben.js';
import { KULTUR_VARIANTEN, PFLICHT, WELTLICH_KULTUREN } from '../daten/kulturvarianten.js';
import { PROFESSION_VORGABEN } from '../daten/professionsvorgaben.js';
import { ZAUBERZEICHEN, zeichenSF } from '../daten/zauberzeichen.js';
import { ELF5, ELF5_KULTUR, ZAUBERKAUF, ZAUBERKAUF_ELFEN, ZAUBERKAUF_KULTUR, ZAUBERKAUF_PROF, ZAUBERKAUF_SPALTE, ZAUBERKAUF_VARIANTE } from '../daten/zauberkauf.js';
import { LEIT_KULTUR, LEIT_NATUR, LEIT_PROFESSION, LEIT_SF } from '../daten/leit.js';
import { berufVon, handwerkArt } from '../daten/handwerker.js';
import { PROF_TAL, PROF_TAL_BASIS } from '../daten/professionstalente.js';
// Herdfeuer – Rechenkern: werte (seit 1.93.3 aus app.js ausgelagert)
import { TALENT_DATEN } from '../daten/talente.js';
import { ZAUBER_DATEN } from '../daten/zauber.js';
import { LITURGIE_DATEN } from '../daten/liturgien.js';
import { VORTEIL_DATEN } from '../daten/vorteile.js';
import { SF_DATEN } from '../daten/sonderfertigkeiten.js';
import { KULTUR_DATEN, RASSEN_DATEN } from '../daten/herkunft.js';
import { PROFESSION_DATEN, PROF_FIX, PROF_GRUPPE } from '../daten/professionen.js';
import { REGEL_DATEN } from '../daten/regeln.js';
import { GOETTER_DATEN } from '../daten/goetter.js';

// 1.29: Professionsliste nach Wege der Helden bereinigt (Namen, Fehleinträge, Hauptprofession)
var PROF_WEG = new Set(["Besonderer Besitz", "Breitgefächerte Bildung", "Quecksilbers zu Festum", "Zwerg mit seiner Resistenz gegen minemlische Gifte"]);
var Nt = TALENT_DATEN,
  Pt = [
    {
      name: `Anderthalbhänder`,
      art: `NK`,
      spalte: `E`,
      be: `-2`,
    },
    {
      name: `Dolche`,
      art: `NK`,
      spalte: `D`,
      be: `-1`,
    },
    {
      name: `Fechtwaffen`,
      art: `NK`,
      spalte: `E`,
      be: `-1`,
    },
    {
      name: `Hiebwaffen`,
      art: `NK`,
      spalte: `D`,
      be: `-4`,
    },
    {
      name: `Infanteriewaffen`,
      art: `NK`,
      spalte: `D`,
      be: `-3`,
    },
    {
      name: `Kettenstäbe`,
      art: `NK`,
      spalte: `E`,
      be: `-1`,
    },
    {
      name: `Kettenwaffen`,
      art: `NK`,
      spalte: `D`,
      be: `-3`,
    },
    {
      name: `Lanzenreiten`,
      art: `NK`,
      spalte: `E`,
      be: `-`,
    },
    {
      name: `Peitsche`,
      art: `NK`,
      spalte: `E`,
      be: `-1`,
    },
    {
      name: `Raufen`,
      art: `NK`,
      spalte: `C`,
      be: `0`,
    },
    {
      name: `Ringen`,
      art: `NK`,
      spalte: `D`,
      be: `0`,
    },
    {
      name: `Säbel`,
      art: `NK`,
      spalte: `D`,
      be: `-2`,
    },
    {
      name: `Schwerter`,
      art: `NK`,
      spalte: `E`,
      be: `-2`,
    },
    {
      name: `Speere`,
      art: `NK`,
      spalte: `D`,
      be: `-3`,
    },
    {
      name: `Stäbe`,
      art: `NK`,
      spalte: `D`,
      be: `-2`,
    },
    {
      name: `Zweihandflegel`,
      art: `NK`,
      spalte: `D`,
      be: `-3`,
    },
    {
      name: `Zweihand-Hiebwaffen`,
      art: `NK`,
      spalte: `D`,
      be: `-3`,
    },
    {
      name: `Zweihandschwerter/-säbel`,
      art: `NK`,
      spalte: `E`,
      be: `-2`,
    },
    {
      name: `Armbrust`,
      art: `FK`,
      spalte: `C`,
      be: `-5`,
    },
    {
      name: `Belagerungswaffen`,
      art: `FK`,
      spalte: `D`,
      be: `-`,
    },
    {
      name: `Blasrohr`,
      art: `FK`,
      spalte: `D`,
      be: `-5`,
    },
    {
      name: `Bogen`,
      art: `FK`,
      spalte: `E`,
      be: `-3`,
    },
    {
      name: `Diskus`,
      art: `FK`,
      spalte: `D`,
      be: `-2`,
    },
    {
      name: `Schleuder`,
      art: `FK`,
      spalte: `E`,
      be: `-2`,
    },
    {
      name: `Wurfbeile`,
      art: `FK`,
      spalte: `D`,
      be: `-2`,
    },
    {
      name: `Wurfmesser`,
      art: `FK`,
      spalte: `C`,
      be: `-3`,
    },
    {
      name: `Wurfspeere`,
      art: `FK`,
      spalte: `C`,
      be: `-2`,
    },
  ],
  Ft = ZAUBER_DATEN,
  It = LITURGIE_DATEN,
  Lt = VORTEIL_DATEN,
  Rt = SF_DATEN,
  zt = RASSEN_DATEN,
  Bt = KULTUR_DATEN,
  Vt = PROFESSION_DATEN,
  Ht = {
    spalten: [`A*`, `A`, `B`, `C`, `D`, `E`, `F`, `G`, `H`],
    aktivierung: [5, 5, 10, 15, 20, 25, 40, 50, 100],
    stufen: [
      [1, 1, 2, 2, 3, 4, 6, 8, 16],
      [1, 2, 4, 6, 7, 9, 14, 18, 35],
      [1, 3, 6, 9, 12, 15, 22, 30, 60],
      [2, 4, 8, 13, 17, 21, 32, 42, 85],
      [4, 6, 11, 17, 22, 28, 41, 55, 110],
      [5, 7, 14, 21, 27, 34, 50, 70, 140],
      [6, 8, 17, 25, 33, 41, 60, 85, 165],
      [8, 10, 19, 29, 39, 48, 75, 95, 195],
      [9, 11, 22, 34, 45, 55, 85, 110, 220],
      [11, 13, 25, 38, 50, 65, 95, 125, 250],
      [12, 14, 28, 43, 55, 70, 105, 140, 280],
      [14, 16, 32, 47, 65, 80, 120, 160, 320],
      [15, 17, 35, 51, 70, 85, 130, 175, 350],
      [17, 19, 38, 55, 75, 95, 140, 190, 380],
      [19, 21, 41, 60, 85, 105, 155, 210, 410],
      [20, 22, 45, 65, 90, 110, 165, 220, 450],
      [22, 24, 48, 70, 95, 120, 180, 240, 480],
      [24, 26, 51, 75, 105, 130, 195, 260, 510],
      [25, 27, 55, 80, 110, 135, 210, 270, 550],
      [27, 29, 58, 85, 115, 145, 220, 290, 580],
      [29, 31, 62, 95, 125, 155, 230, 310, 620],
      [31, 33, 65, 100, 130, 165, 250, 330, 650],
      [32, 34, 69, 105, 140, 170, 260, 340, 690],
      [34, 36, 73, 110, 145, 180, 270, 360, 720],
      [36, 38, 76, 115, 150, 190, 290, 380, 760],
      [38, 40, 80, 120, 160, 200, 300, 400, 800],
      [40, 42, 84, 125, 165, 210, 310, 420, 830],
      [42, 44, 87, 130, 170, 220, 330, 440, 870],
      [43, 45, 91, 135, 180, 230, 340, 460, 910],
      [45, 47, 95, 140, 190, 240, 350, 480, 950],
    ],
    ab31: [48, 50, 100, 150, 200, 250, 375, 500, 1e3],
  },
  Ut = REGEL_DATEN,
  Wt = GOETTER_DATEN,
  Gt = {
    "Ächtung (Exkommunikation)": `Exkommunikation`,
    "Aufnahme (Initiation)": `Initiation`,
    "Ausbrennen (Purgation)": `Purgation`,
    "Bannfluch (Anathema)": `Anathema`,
    "Berauschender Wein": `Rahjas geheiligter Wein`,
    Delphinruf: `Ruf der Gefährten`,
    Entzifferung: `Schrifttum ferner Lande`,
    Erdbeben: `Eherne Kraft – lodernder Zorn`,
    Feuerwall: `Waliburias Wehr`,
    Frostschutz: `Geteiltes Leid`,
    Fruchtbarkeit: `Tsas wundersame Fruchtbarkeit`,
    "Gebieter der Flammen": `Herr über Feuer und Glut`,
    Geisterblick: `Nemekaths Geisterblick`,
    "Gesegneter Rausch": `Rahjas Rauschsegen`,
    Giftbann: `Kleiner Giftbann`,
    Greifenruf: `Garafans Gleißende Schwingen`,
    "Heiliger Schwur": `Großer Eidsegen`,
    "Herr der Flammen": `Vertrauter der Flamme`,
    "Kleine Moralstärkung": `Bootssegen`,
    "Läuterung des Erzes": `Geläutert sei Erz und Goldgestein`,
    Lebensschutz: `Tsas Lebensschutz`,
    "Mächtiger Angriff": `Neun Streiche in Einem`,
    Magieanalyse: `Blick der Weberin`,
    Magiebann: `Praios' Magiebann`,
    Magieschutz: `Argelions Mantel`,
    Magiesicht: `Sicht auf Madas Welt`,
    Magiespiegel: `Argelions Spiegel`,
    "Makelloser Leib": `Khablas makelloser Leib`,
    Maske: `Schattenlarve`,
    "Mit Dummheit schlagen": `Entzug von Nandus' Gaben`,
    Nebelleib: `Phexens Nebelleib`,
    Nebelschwaden: `Anrufung Nuiannas`,
    Obsession: `Levthans Fesseln`,
    Opfergang: `Thalionmels Schlachtgesang`,
    Pflanzenwuchs: `Parinors Vermächtnis`,
    "Priesterweihe (Ordination)": `Ordination`,
    "Tempelweihe (Konsekration)": `Konsekration`,
    "Tiere beruhigen": `Frieden der Melodie`,
    Tiersprache: `Tierempathie`,
    Traumbild: `Bishdariels Auge`,
    "Tsas heiliges Lebensgeschenk": `Tsas Heiliges Lebensgeschenk`,
    "Tsas segensreicher Neuanfang": `Tsas Segensreicher Neuanfang`,
    Wahrheit: `Wille zur Wahrheit`,
    Wasserlauf: `Begehen der Heiligen Wasser`,
    Wegweiser: `Freundliche Aufnahme`,
    "Weihe des Heims": `Große Weihe des Heimsteins`,
    "Wundersame Verständigung": `Phexens wunderbare Verständigung`,
    "Zähe Haut": `Das Schwarze Fell durch das Rote Blut`,
    Zuflucht: `Zuflucht finden`,
    "Ewige Jugend": `Tsas ewige Jugend`,
    "Bild für die Ewigkeit": `Ein Bild für die Ewigkeit`,
    "Fest der Freude": `Rahjas Fest der Freude`,
    "Segnung des Heims": `Segnung des Heimes`,
    "Speisung der hungernden Seelen": `Speisung der hungernden Seele`,
    "Therbûns Erkenntnis": `Therbuns Erkenntnis`,
  },
  EIGENSCHAFTEN = [`MU`, `KL`, `IN`, `CH`, `FF`, `GE`, `KO`, `KK`],
  EIG_NAMEN = {
    MU: `Mut`,
    KL: `Klugheit`,
    IN: `Intuition`,
    CH: `Charisma`,
    FF: `Fingerfertigkeit`,
    GE: `Gewandtheit`,
    KO: `Konstitution`,
    KK: `Körperkraft`,
  },
  TALENTE = Nt,
  Yt = Pt,
  Xt = Ft,
  Zt = It,
  Qt = Lt,
  $t = Rt,
  en = zt,
  tn = Bt,
  nn = Vt.filter((e) => !PROF_WEG.has(e.name)).map((e) => ((e = { ...e, name: PROF_FIX[e.name] ?? e.name }), (e.gruppe = PROF_GRUPPE[e.name] ?? e.name), e)).sort((e, t) => e.gruppe.localeCompare(t.gruppe, `de`) || (e.gruppe === e.name ? -1 : t.gruppe === t.name ? 1 : e.name.localeCompare(t.name, `de`))),
  rn = Ht,
  OPT_REGELN = Ut,
  on = Wt,
  sn = Gt,
  cn = (e) => new Map(e.map((e) => [e.name, e])),
  talentDaten = cn(TALENTE),
  zauberDaten = cn(Xt),
  liturgieDaten = cn(Zt),
  vnDaten = cn(Qt),
  sfDaten = cn($t),
  rassenDaten = cn(en),
  hn = cn(tn),
  professionDaten = ((e) => { for (let [t, n] of Object.entries(PROF_FIX)) e.has(n) && !e.has(t) && e.set(t, e.get(n)); return e; })(cn(nn)),
  _n = cn(Yt),
  vn = cn(on),
  ZONEN = [
    `Kopf`,
    `Brust`,
    `Bauch`,
    `Schwertarm`,
    `Schildarm`,
    `Linkes Bein`,
    `Rechtes Bein`,
    `Ohne Trefferzone`,
  ],
  ZONEN_INFO = [
    `je Wunde: MU, KL, IN, INI-Basis −2; sofort INI −2W6 | 3.: +2W6 SP, bewusstlos`,
    `je Wunde: AT, PA, KO, KK −1; +1W6 SP | 3.: bewusstlos, Blutverlust`,
    `je Wunde: AT, PA, KO, KK, GS, INI-Basis −1; +1W6 SP | 3.: bewusstlos`,
    `je Wunde: AT, PA, KK, FF −2 mit diesem Arm | 3.: Arm handlungsunfähig`,
    `je Wunde: AT, PA, KK, FF −2 mit diesem Arm (Schild-PA) | 3.: Arm handlungsunfähig`,
    `je Wunde: AT, PA, GE, INI-Basis −2; GS −1 | 3.: Sturz, kampfunfähig`,
    `je Wunde: AT, PA, GE, INI-Basis −2; GS −1 | 3.: Sturz, kampfunfähig`,
    `Wunden ohne bestimmte Körperzone – je Wunde: AT, PA, FK, INI-Basis −2; GE −2; GS −1`,
  ];
function xn(e) {
  return e >= 19
    ? 0
    : e >= 15
      ? 1
      : e === 7 || e === 8
        ? 2
        : [10, 12, 14].includes(e)
          ? 3
          : [9, 11, 13].includes(e)
            ? 4
            : [1, 3, 5].includes(e)
              ? 5
              : 6;
}
var Sn = [
    `normal`,
    `improvisiert`,
    `Zwerg: Menschenwaffe`,
    `Zwerg: Menschenwaffe ab 130 cm`,
    `Zweihandwaffe einhändig (ab KK 15)`,
    `Speer einhändig`,
    `Zweihandwaffe einhändig (gezwungen)`,
  ],
  Cn = [0, 0, -1, -3, 0, 0, -2],
  wn = [0, 0, -1, -3, 0, -3, -3],
  Tn = [0, 0, -1, -2, 0, -1, -3],
  En = [0, 0, 0, 0, 1, 1, 0],
  RUESTUNG_ZONEN = [
    `Kopf`,
    `Brust`,
    `Rücken`,
    `Bauch`,
    `L-Arm`,
    `R-Arm`,
    `L-Bein`,
    `R-Bein`,
  ],
  On = [2, 4, 4, 4, 1, 1, 2, 2],
  kn = {
    sicht: [
      `klar`,
      `Mondlicht`,
      `Sternenlicht`,
      `Dunkelheit`,
      `Gegner unsichtbar`,
    ],
    wasser: [`trocken`, `knietief`, `hüfttief`, `schultertief`, `unter Wasser`],
    enge: [
      `frei`,
      `beengt: lange Schwungwaffe`,
      `beengt: kurze Schwungwaffe`,
      `beengt: Stangenwaffe`,
    ],
    pos: [`stehend`, `kniend`, `liegend`],
    gegner: [`stehend`, `kniend`, `liegend`, `fliegend`],
    hand: [`Haupthand`, `falsche Hand`],
    ueberr: [
      `nein`,
      `überrumpelt / von hinten`,
      `schlafend, bewusstlos, gefesselt`,
      `unbewegliches Ziel`,
    ],
    dk: [
      `passend`,
      `H (Handgemenge)`,
      `N (Nahkampf)`,
      `S (Stangenwaffe)`,
      `P (Pike)`,
    ],
  },
  An = {
    sicht: `Sicht`,
    wasser: `Wasser`,
    enge: `Enge`,
    pos: `eigene Position`,
    gegner: `Gegner`,
    hand: `Waffenhand`,
    ueberr: `Gegner überrascht`,
    dk: `Distanzklasse`,
  },
  jn = {
    entf: [
      `sehr nah (−2)`,
      `nah (±0)`,
      `mittel (+4)`,
      `weit (+8)`,
      `extrem weit (+12)`,
    ],
    gr: [
      `winzig (+8)`,
      `sehr klein (+6)`,
      `klein (+4)`,
      `mittel (+2)`,
      `groß (±0)`,
      `sehr groß (−2)`,
    ],
    deck: [`keine`, `halbe Deckung`, `Dreivierteldeckung`],
    bew: [
      `unbeweglich / fest montiert (−4)`,
      `steht still, ahnungslos`,
      `normal`,
      `in Bewegung`,
      `schnell / Zickzack`,
    ],
    getuemmel: [
      `kein Getümmel`,
      `Handgemenge (+2 je Kämpfer)`,
      `Nahkampf/Stangen (+3 je Kämpfer)`,
    ],
    sicht: [
      `klar`,
      `Dunst (+2)`,
      `Nebel (+4)`,
      `Dämmerung (+2)`,
      `Mondlicht (+4)`,
      `Sternenlicht (+6)`,
      `Finsternis (+8)`,
      `Ziel unsichtbar (+8)`,
    ],
    wasser: [`an Land`, `unter Wasser (+3)`],
    schuss: [
      `normal (gezielt)`,
      `Schnellschuss`,
      `zweiter Schuss in der KR`,
      `zweiter Wurf in der KR`,
    ],
  },
  Mn = [
    [`zu Fuß`, 0],
    [`Reittier steht`, 2],
    [`Schritt / Tölt`, 4],
    [`Trab`, 99],
    [`Galopp`, 8],
  ],
  Nn = {
    entf: `Entfernung`,
    gr: `Zielgröße`,
    deck: `Deckung`,
    bew: `Bewegung`,
    getuemmel: `Kampfgetümmel (WdS S. 97)`,
    sicht: `Sicht`,
    wasser: `Wasser`,
    schuss: `Schuss`,
  };
function Pn() {
  return {
    talente: Object.fromEntries(
      Yt.filter((e) => e.name === `Raufen` || e.name === `Ringen`).map((e) => [
        e.name,
        {
          taw: 0,
          at: 0,
        },
      ]),
    ),
    nk: [],
    fk: [],
    ruestung: [],
    waffe: ``,
    neben: `keine`,
    nebenWM: 0,
    mod: 0,
    ks: {
      sicht: `klar`,
      wasser: `trocken`,
      enge: `frei`,
      pos: `stehend`,
      gegner: `stehend`,
      hand: `Haupthand`,
      ueberr: `nein`,
      dk: `passend`,
      ueberzahl: 0,
    },
    fkm: {
      entf: `nah (±0)`,
      gr: `mittel (+2)`,
      deck: `keine`,
      bew: `normal`,
      sicht: `klar`,
      schuss: `normal (gezielt)`,
      zielen: 0,
      sonst: 0,
      pferd: `zu Fuß`,
      getuemmel: `kein Getümmel`,
      kaempfer: 1,
      wasser: `an Land`,
    },
    kr: {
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
    },
    mpBonus: 0,
    mpNurAT: !1,
    ansageMalus: 0,
    reittier: {
      name: ``,
      ausb: `erprobt`,
      sattel: !0,
      gs: 15,
      wunden: 0,
      gelaende: 0,
      gegner: 1,
      at: 11,
      tp: `1W6+2`,
    },
    wms: {
      waffe: ``,
      ini: 0,
      at: 0,
      pa: 0,
      man: ``,
      sonst: 0,
    },
    lepPerm: 0,
    wundIgn: [0, 0, 0, 0, 0, 0, 0, 0],
  };
}
var Fn = () => Math.random().toString(36).slice(2, 9);
const zahlPlus = (v) => (/^\+?\d+$/.test(String(v ?? ``).trim()) ? Number(v) : 0),
  ruestKatalog = (i) => {
    let k = ARSENAL_DATEN.ruestungen.find((x) => x.name === i.name);
    // eigene Änderungen am Teil gehen vor
    return k && (i.be || 0) === zahlPlus(k.gbe) && i.rs.every((v, n) => (v || 0) === (Number(k.rs[n]) || 0)) ? k : null;
  };
/** BE eines Teils: mit Trefferzonen aus dem gewichteten RS, ohne Trefferzonen der Wert des Grundsystems (WdS S. 136f.) */
function teilBE(i, zonen) {
  let k = zonen ? ruestKatalog(i) : null;
  if (!k) return i.be || 0;
  let g = i.rs.reduce((z, v, n) => z + (v || 0) * On[n], 0) / 20;
  return Math.max(0, g - (k.sterne === 2 ? 2 : k.sterne === 1 ? (g < 1 || k.name === `Löwenmähne` ? g / 2 : 1) : 0));
}
function ruestungWerte(e, zonen = !0) {
  let t = [0, 0, 0, 0, 0, 0, 0, 0],
    n = 0,
    grund = 0,
    r = 0;
  for (let i of e.ruestung)
    ((r += i.gewicht || 0),
      i.an &&
        (i.rs.forEach((e, n) => (t[n] += e || 0)),
        (n += teilBE(i, zonen)),
        // Grundsystem: gRS der Tabelle statt des gewichteten Zonenwerts
        !zonen && ruestKatalog(i) && (grund += zahlPlus(ruestKatalog(i).grs) - i.rs.reduce((z, v, n) => z + (v || 0) * On[n], 0) / 20)));
  // 1.101: Natürlicher Rüstungsschutz (WdH S. 255) auf allen Zonen
  e.natRS && (t = t.map((x) => x + e.natRS));
  // 1.105: RS aus laufenden Effekten (Armatrutz, Eidechsenhaut …); „RS setzen“ ersetzt die Rüstung (Rondras wundersame Rüstung)
  e.effRSSetzen && ((t = t.map(() => e.effRSSetzen)), (n = 0));
  e.effRS && (t = t.map((x) => Math.max(0, x + e.effRS)));
  let i = t.reduce((e, t, n) => e + t * On[n], 0) / 20 + (e.effRSSetzen ? 0 : grund);
  return {
    rs: t,
    grs: Math.round(i + 1e-9),
    grsExakt: i,
    be: Math.round(n + 1e-9),
    gewicht: r,
  };
}
function Ln(e, t, zonen = !0) {
  let n = ruestungWerte(e, zonen);
  return [n.rs[0], n.rs[1], n.rs[3], n.rs[5], n.rs[4], n.rs[6], n.rs[7], n.grs][
    t
  ];
}
var Rn = () => Math.random().toString(36).slice(2, 9);
function zn() {
  return {
    rk: [
      {
        id: `gilde`,
        name: `Ritualkenntnis (Gildenmagie)`,
        spalte: `E`,
        rkw: null,
      },
    ],
    rituale: [],
    artefakte: [],
    ort: {
      typ: `normal`,
      staerke: 0,
    },
    aspPerm: 0,
    werkstatt: null,
    reps: [],
  };
}
var Bn = [`Krankheit`, `Gift`, `Trank / Elixier`, `Fluch`, `Sonstiges`],
  Vn = [
    `ausreichend`,
    `etwas zu wenig`,
    `weniger als die Hälfte`,
    `kein Wasser`,
  ],
  Hn = [
    `ausreichend`,
    `etwas zu wenig`,
    `halbe Ration oder weniger`,
    `keine Nahrung`,
  ],
  Un = [`normal (1 je Stunde)`, `Eilmarsch (2 je Stunde)`],
  Wn = [`kein Einfluss`, `widrig (+1 je Stunde)`, `sehr widrig (+2 je Stunde)`],
  Gn = [
    `Ebener Untergrund`,
    `Trockener Untergrund`,
    `Gewässer in der Nähe`,
    `Wald oder Gehölz in der Nähe`,
    `Windgeschützt`,
    `Regengeschützt`,
    `Keine Krabbeltiere`,
    `Kein Jagdrevier`,
    `Gute Nahrungsversorgung`,
    `Gute Verteidigungsmöglichkeit`,
  ],
  Kn = () => Math.random().toString(36).slice(2, 9);
function qn() {
  return {
    inventar: [],
    geld: {
      D: 0,
      S: 0,
      H: 0,
      K: 0,
    },
    vers: {
      wasser: `ausreichend`,
      nahrung: `ausreichend`,
      tageKnapp: 0,
      tageHalb: 0,
      tageOhne: 0,
      tageWasser: 0,
      verl: {},
    },
    reise: {
      std: 8,
      tempo: Un[0],
      wetter: Wn[0],
    },
    strecke: {
      basis: `Reisegruppe zu Fuß`,
      gel: `Straße`,
      wet: `kein Einfluss`,
      bod: `normal`,
    },
    wetter: {
      region: `Zentrales Mittelreich`,
      zeit: `Sommer`,
      wueste: !1,
      windPlus: 0,
      wolken: `–`,
      wind: `–`,
      temp: `–`,
      nieder: `–`,
    },
    lager: {
      aktiv: !1,
      qual: 0,
      vorteile: {},
    },
    zustaende: [],
    alter: {
      stufe: 0,
      lep: 0,
      aup: 0,
      se: ``,
    },
    se: {
      eig: {},
    },
  };
}
function Jn(e, t, n) {
  return (
    e.inventar.reduce(
      (e, t) =>
        /lager|pferd|haus/i.test(t.ort)
          ? e
          : e + (t.anzahl || 0) * (t.gewicht || 0),
      0,
    ) +
    t +
    n / 2
  );
}
function Yn(e, t) {
  return t <= 0 || e <= t ? 0 : Math.ceil((e - t) / (t / 2) - 1e-9);
}
var Xn = [`Talent`, `Sprache`, `Schrift`, `Kampftalent`, `Zauber`, `SF`],
  Zn = [`Rasse`, `Kultur`, `Profession`, `sonstiges`],
  Qn = (e = !1) => ({
    fertig: e,
    schritt: 16,
    startGP: 110,
    korrGP: 0,
    soKauf: 0,
    neuAkt: 0,
    mutter: ``,
    zweit: ``,
    startGebucht: ``,
    pakete: [],
  }),
  $n = () => ({
    entrueckung: 0,
    queste: 0,
    permVerl: 0,
    pkapSeit: 0,
    questeJahr: 0,
  }),
  er = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
function tr(e = `Neuer Held`) {
  let t = Object.fromEntries(
      EIGENSCHAFTEN.map((e) => [
        e,
        {
          start: 10,
          gest: 0,
          temp: 0,
        },
      ]),
    ),
    n = {};
  for (let [e, t] of talentDaten)
    t.basis &&
      (n[e] = {
        taw: 0,
      });
  return {
    id: er(),
    version: 1,
    angelegt: Date.now(),
    geaendert: Date.now(),
    name: e,
    spieler: ``,
    geschlecht: ``,
    alter: ``,
    groesse: ``,
    gewicht: ``,
    haar: ``,
    augen: ``,
    stand: ``,
    titel: ``,
    so: ``,
    rasse: ``,
    kultur: ``,
    profession: ``,
    magiebegabt: !1,
    geweiht: !1,
    eig: t,
    ap: {
      gesamt: 0,
      ausgegeben: 0,
    },
    zukauf: {
      lep: 0,
      aup: 0,
      asp: 0,
      kap: 0,
      mr: 0,
    },
    mods: {
      lep: 0,
      aup: 0,
      asp: 0,
      kap: 0,
      mr: 0,
      ini: 0,
      at: 0,
      pa: 0,
      fk: 0,
      ws: 0,
      gs: 0,
    },
    energie: {
      lep: null,
      aup: null,
      asp: null,
      kap: null,
    },
    wunden: [0, 0, 0, 0, 0, 0, 0, 0],
    erschoepfung: 0,
    aufrecht: 0,
    be: 0,
    talente: n,
    zauber: {},
    liturgien: {},
    liturgiekenntnis: {
      gottheit: ``,
      taw: null,
      probe: [`MU`, `IN`, `CH`],
    },
    karma: $n(),
    kampf: Pn(),
    magie: zn(),
    verw: qn(),
    ers: Qn(),
    sf: {},
    vn: {},
    opt: Object.fromEntries(OPT_REGELN.map((e) => [e.key, e.an ?? !e.neu])),
    notizen: ``,
    protokoll: [],
  };
}
var regelAn = (e, t) => e?.opt?.[t] !== !1,
  P = (e, t) => !!e.sf[t],
  vnWirkungS = (e, t) => !!e.vn[t];
function vnWirkung(e, t) {
  let n = 0;
  for (let [r, i] of Object.entries(e.vn)) {
    let e = vnDaten.get(r);
    e &&
      e.typ !== `S` &&
      e.wirkung === t &&
      ((i.ausRKP && [`LeP`, `AuP`, `AsP`, `MR`].includes(t)) ||
        (n += e.wertJeStufe * (e.stufig ? i.stufe || 0 : 1)));
  }
  return n;
}
var runden = (e) => Math.round(e + 1e-9 * Math.sign(e));
// --- 1.34: Ausweichen-Boni (WdS S. 66, WdH) ---
function awBoni(e) {
  let n = [],
    t = e.talente?.Akrobatik?.taw ?? null;
  t !== null &&
    t >= 12 &&
    n.push([`Akrobatik TaW ${t} (ab 12: +1, je 3 weitere +1)`, 1 + Math.floor((t - 12) / 3)]);
  // ab BE 5 verfällt der Bonus (WdH S. 251)
  e.vn?.Flink && n.push([`Vorteil Flink`, 1]);
  e.vn?.[`Behäbig`] && n.push([`Nachteil Behäbig`, -1]);
  // 1.125: Mantel um Schulter und Arm (Klingentänzer S. 141)
  e.kampf?.ks?.mantel && n.push([`Mantel im Kampf`, 2]);
  return n;
}
// --- 1.16: Boni und Mali namentlich im Rechenweg ---
function rrL(e, t) {
  let n = [];
  for (let [r, i] of Object.entries(e.vn)) {
    let a = vnDaten.get(r);
    if (!a || a.typ === `S` || a.wirkung !== t) continue;
    if (i.ausRKP && [`LeP`, `AuP`, `AsP`, `MR`].includes(t)) continue;
    let o = a.wertJeStufe * (a.stufig ? i.stufe || 0 : 1);
    o &&
      n.push([
        (a.typ === `N` ? `Nachteil ` : `Vorteil `) +
          r +
          (a.stufig && i.stufe ? ` ${i.stufe}` : ``),
        o,
      ]);
  }
  return n;
}
var WZ = {
  atpa: [
    [1, 1],
    [2, 1],
    [5, 2],
    [6, 2],
    [7, 2],
    [3, 2],
  ],
  schild: [
    [1, 1],
    [2, 1],
    [5, 2],
    [6, 2],
    [7, 2],
    [4, 2],
  ],
  // 1.81: Armwunden senken den FK und stehen jetzt auch im Rechenweg
  fk: [
    [3, 2],
    [4, 2],
    [7, 2],
  ],
  aw: [
    [1, 1],
    [2, 1],
    [5, 2],
    [6, 2],
    [7, 2],
  ],
  ini: [
    [0, 2],
    [2, 1],
    [5, 2],
    [6, 2],
    [7, 2],
  ],
  ge: [
    [5, 2],
    [6, 2],
    [7, 2],
  ],
  geist: [[0, 2]],
  kokk: [
    [1, 1],
    [2, 1],
  ],
};
function wzAktiv(e) {
  // wie in berechneWerte: im Rausch und mit keineWundMali wirken Wunden nicht
  if (!regelAn(e, `Wunden`) || effektFlag(e, `keineWundMali`) || e.kampf.kr?.rausch) return [0, 0, 0, 0, 0, 0, 0, 0];
  let t = regelAn(e, `Selbstbeh`) ? (e.kampf.wundIgn ?? []) : [];
  return e.wunden.map((e, n) => Math.max(0, e - (t[n] ?? 0)));
}
function wzListe(e, t) {
  let n = wzAktiv(e);
  return WZ[t]
    .filter(([e]) => n[e] > 0)
    .map(([e, t]) => [`Wunde ${ZONEN[e]} ×${n[e]}`, -t * n[e]]);
}
function wzText(e, t) {
  let n = wzListe(e, t);
  return n.length
    ? `Wunden: ` + n.map(([e, t]) => `${e} (${t})`).join(`, `)
    : `Wunden`;
}
// 1.94: Werte aus laufenden Effekten (Spieltisch) und aktiven Zuständen (Status)
var EFFEKT_WERTE = [[`MU`, `MU`], [`KL`, `KL`], [`IN`, `IN`], [`CH`, `CH`], [`FF`, `FF`], [`GE`, `GE`], [`KO`, `KO`], [`KK`, `KK`], [`at`, `AT`], [`pa`, `PA`], [`fk`, `FK`], [`ini`, `INI`], [`aw`, `Ausweichen`], [`tp`, `Nahkampf-TP`], [`rs`, `RS`], [`ws`, `Wundschwelle`], [`be`, `BE`], [`mr`, `MR`], [`gs`, `GS`], [`gat`, `Gegner-AT gegen dich`], [`gfk`, `Gegner-FK gegen dich`], [`probe`, `alle Proben`], [`talent`, `Talentproben`], [`zauber`, `Zauberproben`], [`bfH`, `BF hölzerner Waffen und Schilde`], [`bfM`, `BF metallener Waffen und Schilde`]];
function effektListe(e) {
  let l = [];
  for (let x of e.kampf?.effekte ?? []) x.rest > 0 && l.push({ name: x.name, mods: x.mods ?? {}, rest: x.rest, einheit: x.einheit, quelle: `Effekt`, von: x.von, art: x.art, hinweis: x.hinweis, x2: x.x2, halb: x.halb, sf: x.sf, flags: x.flags, rsSetzen: x.rsSetzen, kampfunf: x.kampfunf });
  for (let x of e.verw?.zustaende ?? []) x.aktiv && l.push({ name: x.name || x.art, mods: x.mods ?? {}, rest: x.rest, einheit: `Tage`, quelle: x.art, hinweis: x.wirkung, von: x.notiz });
  // 1.109: magische Gegenstände im Inventar wirken, solange sie angelegt sind
  for (let x of gegenstandWirkungen(e)) l.push(x);
  return l;
}
function gegenstandWirkungen(e) {
  return (e.verw?.inventar ?? []).filter((x) => x.magisch && x.angelegt !== false && x.mods && Object.values(x.mods).some((v) => Number(v))).map((x) => ({ name: x.name, mods: x.mods, quelle: `Gegenstand` }));
}
// 1.105: Effekt-Eigenschaften über reine Zuschläge hinaus (Verdoppeln, Flags, RS setzen, SF)
function effektFlag(e, f) {
  return (e.kampf?.effekte ?? []).some((x) => x.rest > 0 && x.flags?.includes(f));
}
function effektX2(e, k) {
  return (e.kampf?.effekte ?? []).some((x) => x.rest > 0 && x.x2?.includes(k));
}
// 1.106: Effekte, die einen Wert halbieren (z. B. GS beim Reversalis des Axxeleratus)
function effektHalb(e, k) {
  return (e.kampf?.effekte ?? []).some((x) => x.rest > 0 && x.halb?.includes(k));
}
function effektSummeOhneBasis(e, k) {
  return (e.kampf?.effekte ?? []).reduce((s, x) => s + (x.rest > 0 && x.flags?.includes(`ohneBasis`) ? Number(x.mods?.[k]) || 0 : 0), 0);
}
function effektSumme(e, k) {
  return effektListe(e).reduce((s, x) => s + (Number(x.mods[k]) || 0), 0);
}
function effektZeilen(e, k) {
  return effektListe(e).filter((x) => Number(x.mods[k])).map((x) => [x.name, Number(x.mods[k])]);
}
// --- 1.161: Varianten der elfischen Kulturen, verweltlichte Elfen, Wanderer (WdH S. 76 f., 81, 166) ---
const kulturVarianten = (h) => KULTUR_VARIANTEN[h?.kultur] ?? [],
  // 1.162: bis 1.161 stand hier ein einzelner Name
  kulturGewaehlt = (h) => ((n) => kulturVarianten(h).filter((v) => n.includes(v.n)))([].concat(h?.ers?.kvar ?? [])),
  /** Alle gewählten Varianten zu einer zusammengefasst */
  kulturVariante = (h) => {
    let l = kulturGewaehlt(h);
    if (l.length < 2) return l[0] ?? null;
    let su = (k) => l.reduce((a, v) => a + (v[k] ?? 0), 0), li = (k) => l.flatMap((v) => v[k] ?? []), eig = {};
    for (let v of l) for (let [k, x] of Object.entries(v.eig ?? {})) eig[k] = (eig[k] ?? 0) + x;
    return { n: l.map((v) => v.n).join(`, `), gp: su(`gp`), lep: su(`lep`), aup: su(`aup`), mr: su(`mr`), eig, sfWahlWeg: su(`sfWahlWeg`), soMin: l.find((v) => v.soMin != null)?.soMin, soMax: l.find((v) => v.soMax != null)?.soMax,
      ...Object.fromEntries([`tal`, `talWeg`, `vn`, `vnWeg`, `sonst`, `sf`, `sfWeg`, `sfWahl`, `sfVerb`, `sfVerbWeg`, `leit`, `leitWeg`, `zauber`].map((k) => [k, li(k)])) };
  },
  /** Gruppen, aus denen noch gewählt werden muss (Kaste, Stamm, Geschlecht) */
  kulturOffen = (h) => PFLICHT.filter((g) => kulturVarianten(h).some((v) => v.g === g) && !kulturGewaehlt(h).some((v) => v.g === g)),
  /** Variante an- oder abwählen; je Gruppe eine, frei kombinierbare (`mehr`) nebeneinander */
  kulturWaehlen = (h, n) => {
    let v = kulturVarianten(h).find((x) => x.n === n), l = kulturGewaehlt(h);
    l = l.includes(v) ? l.filter((x) => x !== v) : [...l.filter((x) => (x.g ?? ``) !== (v.g ?? ``) || (x.mehr && v.mehr)), v];
    l.length ? (h.ers.kvar = l.map((x) => x.n)) : delete h.ers.kvar;
  },
  weltlichMoeglich = (h) => WELTLICH_KULTUREN.includes(h?.kultur),
  weltlich = (h) => !!h?.ers?.weltlich && weltlichMoeglich(h);
/** Grundwerte der Kultur samt Variante */
function kulturVon(h) {
  let k = hn.get(h?.kultur), v = kulturVariante(h), w = weltlich(h);
  return !k || (!v && !w) ? k : {
    ...k, gp: k.gp + (v?.gp ?? 0) + (w ? 5 : 0), lep: k.lep + (v?.lep ?? 0), aup: k.aup + (v?.aup ?? 0), mr: k.mr + (v?.mr ?? 0) - (w ? 1 : 0), asp: w ? -3 : 0,
    eig: v?.eig ? Object.fromEntries(Object.entries(k.eig).map(([e, n]) => [e, n + (v.eig[e] ?? 0)])) : k.eig, soMin: v?.soMin ?? k.soMin, soMax: v?.soMax ?? k.soMax,
  };
}
function kulturName(h) {
  let z = [kulturVariante(h)?.n, weltlich(h) && `verweltlicht`].filter(Boolean);
  return h?.kultur ? h.kultur + (z.length ? ` (${z.join(`, `)})` : ``) : ``;
}
/** Vorgaben der Kultur samt Variante */
function kulturVorgaben(h) {
  let d = KULTUR_VORGABEN[h.kultur], v = kulturVariante(h);
  if (!d || (!v && !weltlich(h))) return d;
  let weg = [...(v?.vnWeg ?? []), ...(weltlich(h) ? [`Elfische Weltsicht`, `Große Meditation`, `Regeneration I`] : [])],
    f = (l) => (l ?? []).filter(([n]) => !weg.includes(n));
  return {
    ...d, vn: [...f(d.vn), ...(v?.vn ?? [])], sonst: [...f(d.sonst), ...(v?.sonst ?? [])],
    sfVerb: [...f(d.sfVerb).filter(([n]) => !v?.sfVerbWeg?.includes(n)), ...(v?.sfVerb ?? [])],
    sf: [...f(d.sf).filter(([n]) => !v?.sfWeg?.includes(n)), ...(v?.sf ?? [])],
    sfWahl: [...(v?.sfWahlWeg ? [] : (d.sfWahl ?? [])), ...(v?.sfWahl ?? [])],
  };
}
function leitKultur(h) {
  let d = LEIT_KULTUR[h?.kultur], v = kulturVariante(h);
  return !d || !v ? d : { ...d, l: [...d.l.filter((n) => !v.leitWeg?.includes(n)), ...(v.leit ?? [])], gelaende: v.sfWahl?.[0]?.[h.ers?.rkpWahl?.[`Kultur:sf0`] ?? 0]?.[1] ?? d.gelaende };
}
/** Talentzeilen zu den Zeilen eines Pakets dazurechnen; gleiche Talente werden eine Zeile */
function zeilenDazu(zeilen, dazu = [], weg = []) {
  let l = zeilen.filter((z) => !weg.includes(z[1])).map((z) => [...z]);
  for (let d of dazu) {
    let da = !d[3] && l.find((z) => z[0] === d[0] && z[1] === d[1] && !z[3]);
    da ? (da[2] += d[2]) : l.push([...d]);
  }
  return l.filter((z) => z[2]);
}
const kulturZeilen = (h, zeilen) => ((v) => (v ? zeilenDazu(zeilen, v.tal, v.talWeg) : zeilen))(kulturVariante(h)),
  /** Elfische Professionen, auf denen der Wanderer aufbaut */
  elfProfessionen = () => Object.keys(LEIT_PROFESSION).filter((n) => n !== `Wanderer` && professionDaten.has(n)),
  istWanderer = (h) => !!h?.ers?.wanderer && h.profession !== `Wanderer` && !!LEIT_PROFESSION[h.profession],
  professionName = (h) => (h?.profession ?? ``) + (istWanderer(h) ? `, Wanderer` : ``);
/** 1.159: alle Posten eines Basiswerts mit Namen: { formel, posten: [[Name, Wert]] }; die Formel ist der Rest */
function basiswertPosten(e, w = berechneWerte(e)) {
  let quelle = [[`Rasse`, rassenDaten.get(e.rasse), e.rasse], [`Kultur`, kulturVon(e), kulturName(e)], [`Profession`, professionDaten.get(e.profession), e.profession]],
    p2 = prof2Boni(e),
    s = (k, ausser = []) => [...quelle.filter(([q]) => !ausser.includes(q)).map(([q, d, n]) => [`${q} ${n}`, Number(d?.[k]) || 0]), [`zweite Profession (Hälfte)`, p2[k] ?? 0]],
    hand = (k) => [[`zugekauft`, e.zukauf?.[k] ?? 0], [`Anpassung von Hand`, e.mods?.[k] ?? 0]],
    alter = (k) => [[`Alter`, -(e.verw?.alter?.[k] ?? 0)]],
    v = regelAn(e, `Erschoepfung`) ? Math.max(0, e.erschoepfung - w.eig.KO) : 0,
    rausch = e.kampf?.kr?.rausch,
    m = e.magie ?? {},
    l = {
      lep: [...s(`lep`), ...rrL(e, `LeP`), ...hand(`lep`), ...(regelAn(e, `LePPerm`) ? [[`dauerhafter LeP-Verlust`, -(e.kampf.lepPerm || 0)]] : []), ...alter(`lep`)],
      aup: [...s(`aup`), ...rrL(e, `AuP`), ...hand(`aup`), ...alter(`aup`), ...effektZeilen(e, `aup`), [`Überanstrengung`, -2 * v]],
      asp: w.magiebegabt ? [...s(`asp`).slice(0, 3), ...rrL(e, `AsP`), [`Zauberhaar`, e.vn?.Zauberhaar && !m.haarKurz ? 7 : 0], ...hand(`asp`), [`Große Meditation`, m.grosseMed ?? 0], [`Druidenrache`, m.rache?.asp ?? 0], [`dauerhaft ausgegeben`, -(m.aspPerm || 0)]] : [],
      kap: w.geweiht ? [[`zugekauft`, e.zukauf?.kap ?? 0], [`Anpassung von Hand`, e.mods?.kap ?? 0], [`Karmaqueste`, e.karma?.queste ?? 0], [`Spätweihe`, e.karma?.spaet ?? 0], [`dauerhaft verloren`, -(e.karma?.permVerl ?? 0)]] : [],
      mr: [...s(`mr`), ...rrL(e, `MR`), ...hand(`mr`), ...effektZeilen(e, `mr`)],
      ini: [...s(`ini`, [`Kultur`]), ...rrL(e, `INI`), [`Anpassung von Hand`, e.mods?.ini ?? 0], ...effektZeilen(e, `ini`)],
      at: [[`Anpassung von Hand`, e.mods?.at ?? 0], ...effektZeilen(e, `at`), ...(rausch ? [[rausch, rausch === `Blutrausch` ? 5 : 1]] : [])],
      pa: [[`Anpassung von Hand`, e.mods?.pa ?? 0], ...effektZeilen(e, `pa`), ...(rausch === `Kampfrausch` ? [[rausch, -1]] : [])],
      fk: [[`Anpassung von Hand`, e.mods?.fk ?? 0], ...effektZeilen(e, `fk`), ...(rausch === `Kampfrausch` ? [[rausch, -1]] : [])],
      ws: [...rrL(e, `EISERN`), ...rrL(e, `GLAS`), [`Anpassung von Hand`, e.mods?.ws ?? 0], ...effektZeilen(e, `ws`), [`Überanstrengung`, -Math.floor(v / 2)]],
      gs: [...rrL(e, `GS`), [`Anpassung von Hand`, e.mods?.gs ?? 0], ...effektZeilen(e, `gs`)],
    },
    ges = { lep: w.lepMax, aup: w.aupMax, asp: w.aspMax, kap: w.kapMax, mr: w.mr, ini: w.iniBasis, at: w.atBasis, pa: w.paBasis, fk: w.fkBasis, ws: w.ws, gs: w.gs };
  // Verdoppelte und halbierte Werte als eigener Posten mit dem Namen des Effekts
  let faktor = (k, art) => (e.kampf?.effekte ?? []).find((x) => x.rest > 0 && x[art]?.includes(k))?.name,
    iniX = effektX2(e, `ini`) ? (w.iniBasis - (e.mods?.ini ?? 0) - effektZeilen(e, `ini`).reduce((a, [, n]) => a + n, 0)) / 2 : 0;
  iniX && l.ini.push([`${faktor(`ini`, `x2`)}, verdoppelt`, iniX]);
  effektX2(e, `gs`) && !effektHalb(e, `gs`) && l.gs.push([`${faktor(`gs`, `x2`)}, verdoppelt`, Math.floor(w.gs / 2)]);
  effektHalb(e, `gs`) && !effektX2(e, `gs`) && l.gs.push([`${faktor(`gs`, `halb`)}, halbiert`, w.gs - (w.gsVoll ?? 2 * w.gs)]);
  return Object.fromEntries(Object.entries(l).map(([k, p]) => { let posten = p.filter(([, n]) => n); return [k, { rest: ges[k] - posten.reduce((a, [, n]) => a + n, 0), posten }]; }));
}
function eigModListe(e, t) {
  let n = [];
  [`MU`, `KL`, `IN`].includes(t) && n.push(...wzListe(e, `geist`));
  t === `MU` && e.kampf?.kr?.rausch === `Blutrausch` && n.push([`Blutrausch (WdH S. 261)`, 5]);
  t === `GE` && n.push(...wzListe(e, `ge`));
  [`KO`, `KK`].includes(t) && n.push(...wzListe(e, `kokk`));
  if (t === `KO` && regelAn(e, `Erschoepfung`)) {
    let r = berechneWerte(e),
      i = Math.max(0, e.erschoepfung - r.eig.KO);
    i && n.push([`Überanstrengung`, -i]);
  }
  return n;
}
// 1.135: Lahm und Einbeinig senken die Gewandtheit samt Kampfwerten (WdH S. 261, 266)
function vnEigMalus(e, r) {
  return r !== `GE` ? 0 : vnWirkungS(e, `Einbeinig`) ? 5 : vnWirkungS(e, `Lahm`) ? 2 : 0;
}
function berechneWerte(e) {
  let t = rassenDaten.get(e.rasse),
    n = kulturVon(e),
    r = professionDaten.get(e.profession),
    i = {},
    a = {},
    o = {};
  for (let r of EIGENSCHAFTEN)
    ((i[r] = e.eig[r].start + (t?.eig[r] ?? 0) + (n?.eig[r] ?? 0)),
      (a[r] = i[r] + e.eig[r].gest + e.eig[r].temp + effektSumme(e, r) - vnEigMalus(e, r)),
      // 1.164: Böser Blick halbiert den Mut (LC S. 50)
      effektHalb(e, r) && (a[r] = runden(a[r] / 2)),
      // 1.135: Fettleibig senkt das Maximum von GE und FF um 4 (WdH S. 263)
      (o[r] = runden(i[r] * 1.5) - ([`GE`, `FF`].includes(r) && vnWirkungS(e, `Fettleibig`) ? 4 : 0)));
  let s = regelAn(e, `Selbstbeh`) ? (e.kampf.wundIgn ?? []) : [],
    c = regelAn(e, `Wunden`) && !effektFlag(e, `keineWundMali`) && !e.kampf.kr?.rausch
      ? e.wunden.map((e, t) => Math.max(0, e - (s[t] ?? 0)))
      : [0, 0, 0, 0, 0, 0, 0, 0],
    // 1.105: Basiswerte ohne Effekte, deren Eigenschaftsänderung nicht durchgerechnet wird (z. B. Karnifilo);
    // LE/AU/AE nie aus Effekten neu berechnen (LC S. 30)
    aB = Object.fromEntries(EIGENSCHAFTEN.map((k) => [k, a[k] - effektSummeOhneBasis(e, k)])),
    aE = Object.fromEntries(EIGENSCHAFTEN.map((k) => [k, a[k] - effektSumme(e, k)])),
    [l, u, d, f, p, m, h, g] = c,
    _ = {
      atpa: u + d + 2 * (m + h) + 2 * g + 2 * f,
      schild: u + d + 2 * (m + h) + 2 * g + 2 * p,
      fk: 2 * g + 2 * (f + p),
      // 1.81: Ausweichen ist keine Armaktion – ohne Armwunden
      aw: u + d + 2 * (m + h) + 2 * g,
      ini: 2 * l + d + 2 * (m + h) + 2 * g,
      ge: 2 * (m + h + g),
      geist: 2 * l,
      kokk: u + d,
    },
    // im Kampfrausch keine Einbußen durch Überanstrengung (WdH S. 254)
    v = regelAn(e, `Erschoepfung`) && !e.kampf.kr?.rausch ? Math.max(0, e.erschoepfung - a.KO) : 0,
    y = {
      ...a,
    };
  ((y.MU -= _.geist),
    (y.KL -= _.geist),
    (y.IN -= _.geist),
    (y.GE -= _.ge),
    (y.KO -= _.kokk + v),
    (y.KK -= _.kokk));
  // 1.158: Blutrausch hebt den Mut um 5 (WdH S. 261); der AT-Zuschlag steht schon im AT-Basiswert
  e.kampf.kr?.rausch === `Blutrausch` && (y.MU += 5);
  let b =
      e.magiebegabt ||
      r?.typ === `magie` ||
      Object.keys(e.vn).some((e) => /zauberer/i.test(e)),
    x = e.geweiht || r?.typ === `geweiht` || vnWirkungS(e, `Geweiht`),
    p2 = prof2Boni(e),
    S = (e) => (t?.[e] ?? 0) + (n?.[e] ?? 0) + (r?.[e] ?? 0) + (p2[e] ?? 0),
    C =
      runden((aE.KO * 2 + aE.KK) / 2) +
      S(`lep`) +
      vnWirkung(e, `LeP`) +
      e.zukauf.lep +
      e.mods.lep -
      (regelAn(e, `LePPerm`) ? e.kampf.lepPerm : 0) -
      e.verw.alter.lep,
    ee =
      // 1.135: Fettleibig halbiert die Ausdauer (WdH S. 263)
      (vnWirkungS(e, `Fettleibig`) ? runden((runden((aE.MU + aE.KO + aE.GE) / 2) + S(`aup`)) / 2) : runden((aE.MU + aE.KO + aE.GE) / 2) + S(`aup`)) +
      vnWirkung(e, `AuP`) +
      e.zukauf.aup +
      e.mods.aup -
      e.verw.alter.aup +
      effektSumme(e, `aup`) -
      2 * v, // 1.134: je Punkt Überanstrengung (WdS S. 139)
    te = b
      ? P(e, `Gefäß der Sterne`)
        ? runden((aE.MU + aE.IN + aE.CH + aE.CH) / 2)
        : runden((aE.MU + aE.IN + aE.CH) / 2)
      : 0,
    w = b
      ? te +
        (t?.asp ?? 0) +
        (n?.asp ?? 0) +
        (r?.asp ?? 0) +
        vnWirkung(e, `AsP`) +
        // 1.136: Zauberhaar +7 AsP, solange das Haar lang ist (WdH S. 259)
        (vnWirkungS(e, `Zauberhaar`) && !e.magie.haarKurz ? 7 : 0) +
        e.zukauf.asp +
        e.mods.asp +
        // 1.127: Zugewinn aus der Großen Meditation
        (e.magie.grosseMed ?? 0) +
        // 1.137: Druidenrache (WdZ S. 106)
        (e.magie.rache?.asp ?? 0) -
        e.magie.aspPerm
      : 0,
    // 1.136: Körpergebundene Kraft – mit kurzem Haar nur vier Fünftel (WdH S. 265)
    aspVoll = w,
    T = x
      ? (r?.kap ?? 0) +
        e.zukauf.kap +
        e.mods.kap +
        (e.karma?.queste ?? 0) +
        (e.karma?.spaet ?? 0) -
        (e.karma?.permVerl ?? 0)
      : 0,
    ne =
      runden((aB.MU - (e.kampf?.effekte ?? []).reduce((s, x) => s + (x.rest > 0 && x.flags?.includes(`ohneMR`) ? Number(x.mods?.MU) || 0 : 0), 0) + aB.KL + aB.KO) / 5) +
      S(`mr`) +
      vnWirkung(e, `MR`) +
      e.zukauf.mr +
      e.mods.mr +
      effektSumme(e, `mr`),
    re =
      (runden((aB.MU * 2 + aB.IN + aB.GE) / 5) + (t?.ini ?? 0) + (r?.ini ?? 0) + p2.ini + vnWirkung(e, `INI`)) * (effektX2(e, `ini`) ? 2 : 1) +
      e.mods.ini +
      effektSumme(e, `ini`),
    E = runden((aB.MU + aB.GE + aB.KK) / 5) + e.mods.at + effektSumme(e, `at`),
    D = runden((aB.IN + aB.GE + aB.KK) / 5) + e.mods.pa + effektSumme(e, `pa`),
    ie = runden((aB.IN + aB.FF + aB.KK) / 5) + e.mods.fk + effektSumme(e, `fk`),
    rsch = e.kampf.kr?.rausch,
    ae =
      runden(a.KO / 2) +
      vnWirkung(e, `EISERN`) +
      vnWirkung(e, `GLAS`) +
      e.mods.ws +
      effektSumme(e, `ws`) -
      Math.floor(v / 2),
    oe = (a.GE <= 10 ? 7 : a.GE <= 15 ? 8 : 9) + vnWirkung(e, `GS`) + e.mods.gs + effektSumme(e, `gs`),
    se = 0;
  for (let t of Object.keys(e.sf)) {
    let n = sfDaten.get(t);
    // 1.82: Rüstungsgewöhnung I nur, wenn die dafür eingetragene Rüstung angelegt ist
    if (t === `Rüstungsgewöhnung I` && !e.kampf.ruestung.some((r) => r.an && r.id === e.kampf.rg1Id)) continue;
    n && n.typ === `BE (Wert)` && (se = Math.max(se, Number(n.wert) || 0));
  }
  vnWirkungS(e, `Körpergebundene Kraft`) && e.magie.haarKurz && (w = aspVoll - runden(aspVoll / 5));
  // 1.157.1: Kampfrausch AT +1, PA/FK −1, Blutrausch AT +5 (WdH S. 254, 261)
  rsch && ((E += rsch === `Blutrausch` ? 5 : 1), rsch === `Kampfrausch` && (D--, ie--));
  let ce = ruestungWerte(e.kampf, regelAn(e, `Zonen`)).be,
    le = e.kampf,
    ue =
      le.nk.reduce((e, t) => e + (t.gewicht || 0), 0) +
      le.fk.reduce((e, t) => e + (t.gewicht || 0), 0),
    O =
      Math.round(
        (Jn(
          e.verw,
          ue,
          le.ruestung
            .filter((e) => e.an)
            .reduce((e, t) => e + (t.gewicht || 0), 0),
        ) /
          40) *
          10,
      ) / 10,
    de = a.KK,
    // 1.136: Verwöhnte sind schon ab KK−2 Stein zusätzlich behindert (WdH S. 273)
    fe = regelAn(e, `Last`) ? Yn(O + (O > de - 2 && e.vn?.[`Verwöhnt`]?.stufe ? 2 : 0), de) : 0,
    pe = Math.max(0, Math.max(0, ce - se) + e.be + fe + v + effektSumme(e, `be`)),
    me = 0;
  for (let t of Object.keys(e.sf)) {
    let e = sfDaten.get(t);
    e &&
      e.typ === `INI (Wert)` &&
      (e.bed !== `BE4` || pe <= 4) &&
      (me += Number(e.wert) || 0);
  }
  let he =
      re +
      me -
      // zu Pferd zählt die BE für die INI nur halb (WdS S. 103)
      (P(e, `Rüstungsgewöhnung III`) ? Math.floor(pe / 2) : e.kampf.reitet && regelAn(e, `Pferd`) ? runden(pe / 2) : pe) -
      _.ini,
    ge = 0;
  for (let t of Object.keys(e.sf)) {
    let e = sfDaten.get(t);
    e && e.typ === `Ausweichen (Wert)` && (ge += Number(e.wert) || 0);
  }
  let _e = D - pe - _.aw + ge + awBoni(e).reduce((s, x) => s + x[1], 0) + effektSumme(e, `aw`) - (pe >= 5 && vnWirkungS(e, `Flink`) ? 1 : 0),
    ve = e.energie.lep ?? C,
    // 1.131: nach dem Ende eines AuP-Bonus nie über dem Maximum
    ye = Math.min(e.energie.aup ?? ee, ee),
    be = e.energie.asp ?? w,
    xe = e.energie.kap ?? T,
    Se =
      !regelAn(e, `NiedrigLE`) || C <= 0 || effektFlag(e, `keineLePMali`) || e.kampf.kr?.rausch
        ? 0
        : ve < C / 4
          ? 3
          : ve < C / 3
            ? 2
            : +(ve < C / 2),
    Ce =
      !regelAn(e, `NiedrigAU`) || ee <= 0 || rsch
        ? 0
        : ye < ee / 4
          ? 2
          : +(ye < ee / 3),
    we = vnWirkungS(e, `Zäher Hund`),
    k = we || vnWirkungS(e, `Eisern`),
    A;
  A =
    ve < -a.KO * (we ? 1.5 : 1)
      ? `tot (LeP unter −${we ? `1,5×` : ``}KO)`
      : ve <= 0
        ? `LeP ≤ 0: lebensbedrohlich, Tod in 1W6×${we ? `1,5×` : ``}KO KR ohne Hilfe`
        : ve <= 5 && !k
          ? `kampfunfähig (LeP ≤ 5)`
          : (e.kampf.effekte ?? []).some((x) => x.kampfunf && x.rest > 0)
            ? `kampfunfähig (${e.kampf.effekte.find((x) => x.kampfunf && x.rest > 0).name})`
          : regelAn(e, `NiedrigAU`) && ye <= 0
            ? `kampfunfähig (AuP 0)`
            : v >= a.KO && v > 0
              ? `bricht vor Erschöpfung zusammen (Überanstrengung ≥ KO)`
              : `in Ordnung`;
  // 1.156: Folgen der dritten Wunde in einer Zone (WdS S. 108)
  let w3 = regelAn(e, `Wunden`) && regelAn(e, `Zonen`) ? e.wunden : [];
  ve > 0 && ([0, 1, 2].some((z) => w3[z] >= 3) ? (A = `bewusstlos (3 Wunden: ${ZONEN[[0, 1, 2].find((z) => w3[z] >= 3)]})`) : [5, 6].some((z) => w3[z] >= 3) && !/^kampfunf/.test(A) && (A = `kampfunfähig (3 Wunden: ${ZONEN[[5, 6].find((z) => w3[z] >= 3)]})`));
  let Te = [];
  ve > 0 && [3, 4].forEach((z) => w3[z] >= 3 && Te.push(`${ZONEN[z]} handlungsunfähig`));
  e.kampf.kr?.rausch && Te.push(`im ${e.kampf.kr.rausch}`);
  (Se > 0 && Te.push(`LeP-Abzug: Eig./AT/PA +${Se}, Talente/Zauber +${3 * Se}`),
    Ce > 0 &&
      Te.push(`AuP-Abzug: Eig./AT/PA +${Ce}, Talente/Zauber +${3 * Ce}`),
    Se > 0 && Te.push(`GS −${Se}`),
    v > 0 && Te.push(`Überanstrengung ${v} (BE +, KO −)`),
    e.aufrecht > 0 && Te.push(`${e.aufrecht} Zauber aufrechterhalten`));
  let Ee = c.reduce((e, t) => e + t, 0),
    // 1.133: je Punkt BE GS −1 (WdS S. 139), bei Zwergenwuchs die Hälfte (WdH S. 274); Flink verfällt ab BE 5 (WdH S. 251)
    gsBE = (vnWirkungS(e, `Zwergenwuchs`) ? runden(pe / 2) : pe) + (vnWirkungS(e, `Einbeinig`) ? 3 : vnWirkungS(e, `Lahm`) ? 1 : 0),
    gsFlink = pe >= 5 && vnWirkungS(e, `Flink`) ? 1 : 0;
  return (
    Ee > 0 && Te.push(Ee === 1 ? `1 Wunde` : `${Ee} Wunden`),
    e.ap.gesamt - e.ap.ausgegeben < 0 && Te.push(`AP-Konto negativ!`),
    Te.length && (A += ` · ` + Te.join(` · `)),
    {
      eig: a,
      eigBasis: aB,
      probe: y,
      startwert: i,
      max: o,
      lepMax: C,
      aupMax: ee,
      aspMax: w,
      kapMax: T,
      lep: ve,
      aup: ye,
      asp: be,
      kap: xe,
      mr: ne,
      iniBasis: re,
      iniEff: he,
      ausweichen: _e,
      atBasis: E,
      paBasis: D,
      fkBasis: ie,
      ws: ae,
      gsVoll: Math.max(1, oe - (g + d + m + h) - Se - gsBE - gsFlink) * (effektX2(e, `gs`) ? 2 : 1),
      gs: Math.max(1, Math.floor((Math.max(1, oe - (g + d + m + h) - Se - gsBE - gsFlink) * (effektX2(e, `gs`) ? 2 : 1)) / (effektHalb(e, `gs`) ? 2 : 1))),
      gsGrund: oe,
      gsBE,
      wunden: c.reduce((e, t) => e + t, 0),
      wundenAktiv: c,
      wundMali: { ..._, gs: d + m + h + g },
      wm: _,
      beEff: pe,
      beRuest: ce,
      last: O,
      tragkraft: de,
      beLast: fe,
      ueberanstrengung: v,
      maliLeP: Se,
      maliAuP: Ce,
      zustand: A,
      magiebegabt: b,
      geweiht: x,
      apFrei: e.ap.gesamt - e.ap.ausgegeben,
    }
  );
}
function effektiveBE(e, t) {
  if (!e || e === `-`) return 0;
  if (e === `x2`) return 2 * t;
  let n = Number(e);
  return Number.isFinite(n) ? Math.max(0, t + n) : 0;
}
function or(e) {
  Array.isArray(e.notizbuch) || (e.notizbuch = []);
  let t = Pn();
  if (!e.kampf) e.kampf = t;
  else {
    for (let n of Object.keys(t)) e.kampf[n] === void 0 && (e.kampf[n] = t[n]);
    for (let n of [`ks`, `fkm`, `kr`, `reittier`, `wms`])
      e.kampf[n] = {
        ...t[n],
        ...e.kampf[n],
      };
  }
  // 1.154: ohne Hauptwaffe steht hier leerer Text, nie null
  e.kampf.waffe ??= ``;
  if (!e.ers) e.ers = Qn(!0);
  else {
    let t = Qn();
    for (let n of Object.keys(t)) e.ers[n] === void 0 && (e.ers[n] = t[n]);
  }
  let n = qn();
  if (!e.verw) e.verw = n;
  else for (let t of Object.keys(n)) e.verw[t] === void 0 && (e.verw[t] = n[t]);
  e.opt ||= {};
  for (let t of OPT_REGELN)
    t.neu && e.opt[t.key] === void 0 && (e.opt[t.key] = t.an ?? !1);
  if (!e.karma) e.karma = $n();
  else {
    let t = $n();
    for (let n of Object.keys(t)) e.karma[n] === void 0 && (e.karma[n] = t[n]);
  }
  for (let [t, n] of Object.entries(sn))
    e.liturgien[t] && (delete e.liturgien[t], (e.liturgien[n] = !0));
  (e.kampf.nk.forEach((e) => {
    ((e.pers ||= {
      at: !1,
      pa: !1,
      ini: !1,
    }),
      e.talent2 === void 0 && (e.talent2 = ``));
  }),
    (Array.isArray(e.kampf.wundIgn) && e.kampf.wundIgn.length === 8) ||
      (e.kampf.wundIgn = [0, 0, 0, 0, 0, 0, 0, 0]));
  let r = zn();
  if (!e.magie) e.magie = r;
  else
    for (let t of Object.keys(r)) e.magie[t] === void 0 && (e.magie[t] = r[t]);
  // 1.156: Ritualkenntnis aus der Profession beginnt mit 3 (WdZ); die leere Gildenmagie bei anderen Traditionen entfällt
  if (e.ers?.fertig) {
    for (let q of e.magie.rk) q.rkp && q.rkw == null && (q.rkw = 3);
    /^Gilden/i.test(e.sf?.Ritualkenntnis?.ziel ?? ``) && e.magie.rk.forEach((q) => q.id === `gilde` && q.rkw == null && (q.rkw = 3));
    e.magie.rk.some((q) => q.rkw != null) && (e.magie.rk = e.magie.rk.filter((q) => !(q.id === `gilde` && q.rkw == null)));
  }
  return e;
}
// 1.95: Vorgaben von Rasse und Kultur (WdH) – automatische Vor-/Nachteile, Wahlmöglichkeiten, verbilligte SF, Größe
// 1.102: Rituale, die Professionen mitbringen (WdH/WdZ); Tradition = Ritualkenntnis, unter der sie stehen
var RITUAL_NAMEN = [`Bindung des Stabes`, `Bindung der Kugel`, `Kugel des Hellsehers`, `Apport`, `Bannschwert`, `Tanz der Mada`, `Weihe der Schale`, `Weihe der Keule`, `Weihe des Dolches`, `Weihe der Schlange`, `Vertrautenbindung`, `Druidenrache`, `Kristallritual Kristallkraft bündeln`, `Zaubermelodie`, `Lied der Reinheit`],
  RITUAL_TRADITION = { [`Bindung des Stabes`]: `Gildenmagie`, Apport: `Gildenmagie`, Bannschwert: `Gildenmagie`, [`Weihe der Schale`]: `Gildenmagie`, [`Tanz der Mada`]: `Gildenmagie`, [`Bindung der Kugel`]: `Scharlatan`, [`Kugel des Hellsehers`]: `Scharlatan`, [`Weihe der Keule`]: `Schamane`, [`Weihe des Dolches`]: `Druide`, Druidenrache: `Druide`, [`Weihe der Schlange`]: `Geode`, Vertrautenbindung: `Hexe` };
// 1.101: Herkunftstexte („Außerdem …“) echten Vor-/Nachteilen und Sonderfertigkeiten zuordnen
function sonstZuordnen(t) {
  let s = String(t).replace(/^(dazu|zusätzlich)\s+/i, ``).replace(/Weltremd/g, `Weltfremd`).replace(/Morakodex/g, `Moralkodex`).trim(), m;
  if (/^keine\b|statt|oder Schulden/i.test(s)) return null;
  if ((m = s.match(/^dreimal Weltfremd\s*(\d+)\s*\(Auswahl aus ([^)]+)\)/))) return { vn: [`Weltfremd`, +m[1], `drei aus: ${m[2]}`] };
  if ((m = s.match(/^Weltfremd\s*(?:\(([^)]*)\))?\s*(?:je\s*)?(\d+)\s*(?:\(([^)]*)\)|(\D.*))?$/)))
    return { vn: [`Weltfremd`, +m[2], (m[1] || m[3] || m[4] || ``).trim()] };
  if ((m = s.match(/^(Prinzipientreue|Moralkodex)\s*\(?\s*(\d+)\s*[;:)]?\s*([^)]*)\)?$/)))
    return { vn: [m[1], +m[2], m[3].replace(/[)…]+$/, ``).trim()] };
  if ((m = s.match(/^Prinzipientreue\s+(\D.+)$/))) return { vn: [`Prinzipientreue`, 6, m[1]] };
  if ((m = s.match(/^Natürlicher Rüstungsschutz\s*(\d)/))) return { vn: [`Natürlicher Rüstungsschutz`, +m[1]] };
  if ((m = s.match(/^Natürliche Waffen?:\s*(.+)$/))) return { vn: [`Natürliche Waffen`, 0, m[1].trim()] };
  if ((m = s.match(/^Zusätzliche Gliedmaßen?\s*\(([^)]+)\)/))) return { vn: [`Zusätzliche Gliedmaßen`, 0, m[1]] };
  if ((m = s.match(/^Tierempathie\s*\(([^)]+)\)/))) return { vn: [`Tierempathie`, 0, m[1]] };
  if ((m = s.match(/^Sensibler Geruchssinn\s*(\d+)/))) return { vn: [`Sensibler Geruchssinn`, +m[1]] };
  if ((m = s.match(/^Krankhafte Reinlichkeit\s*(\d+)/))) return { vn: [`Krankhafte Reinlichkeit`, +m[1]] };
  if ((m = s.match(/^Arroganz\s*(\d+)/))) return { vn: [`Arroganz`, +m[1]] };
  if ((m = s.match(/^Gebildet\s*(\d+)/))) return { vn: [`Gebildet`, +m[1]] };
  if ((m = s.match(/^Schulden\s*\(?\s*([\d.]+)\s*(D|Dukaten)?/))) return { vn: [`Schulden`, Math.max(5, Math.min(20, Math.round(+m[1].replace(/\./g, ``) / 100)))] };
  if ((m = s.match(/^Verbindungen im Wert von SO\s*(\d+)/))) return { vn: [`Verbindungen`, +m[1]] };
  if ((m = s.match(/^Eingeschränkte Elementarnähe\s*\(([^)]+)\)/))) return { vn: [`Eingeschränkte Elementarnähe`, 0, m[1]] };
  if ((m = s.match(/^Eingeschränkte(?:r|s)?\s+(Tastsinn|Gehör|Geruchssinn|Sicht)/))) return { vn: [`Eingeschränkter Sinn`, 0, m[1]] };
  if ((m = s.match(/^Herausragender\s+(Geruchssinn|Gesichtssinn|Gehör|Tastsinn)/))) return { vn: [`Herausragender Sinn`, 1, m[1] === `Gesichtssinn` ? `Sicht` : m[1] === `Geruchssinn` ? `Geruch` : m[1]] };
  if ((m = s.match(/^Fluch der Finsternis\s*(I{1,3})\b/))) return { vn: [`Fluch der Finsternis`, m[1].length] };
  if ((m = s.match(/^Schnel[lT]e Heilung\s*(I{1,3})\b/))) return { vn: [`Schnelle Heilung`, m[1].length] };
  if (/^Resistenz(?: gegen tierische Gifte|\s*\(Tiergifte\))/.test(s)) return { vn: [`Resistenz gegen Gift (eine Giftart)`, 0, `Tiergifte`] };
  if ((m = s.match(/^Akademische Ausbildung \((Gelehrter|Magier|Krieger)\)/))) return { vn: [`Akademische Ausbildung (${m[1]})`, 0] };
  if ((m = s.match(/^Affinität zu (Elementaren|Dämonen|Geistern)/))) return { vn: [`Affinität zu ${m[1]}`, 0] };
  if ((m = s.match(/^(Elfische Weltsicht|Zweistimmiger Gesang|Kristallgebunden|Geräuschhexerei)$/))) return { vn: [m[1], 0] };
  if (/^(Gabe )?Prophezeien$/.test(s)) return { vn: [`Prophezeien`, 0] };
  if ((m = s.match(/^(?:Magisches )?Meisterhandwerk\s*\(([^)]+)\)/))) return { vn: [`Meisterhandwerk`, 0, m[1]] };
  // 1.120: Ritualfertigkeiten und Rituallisten der Schamanen, Zibiljas und Zaubertänzer (Ritualkatalog)
  if ((m = s.match(/^Geister rufen \+(\d+), bannen \+(\d+), binden \+(\d+), aufnehmen \+(\d+)$/))) return { geister: { [`Geister rufen`]: +m[1], [`Geister bannen`]: +m[2], [`Geister binden`]: +m[3], [`Geister aufnehmen`]: +m[4] } };
  if ((m = s.match(/^(?:Rituale?|Magische Tänze): (.+)$/))) return { ritualListe: m[1].split(/[,;] /).map((x) => x.trim()) };
  if ((m = s.match(/^(.+?)( \(verbilligt\))?$/)) && !/\(/.test(m[1]) && ritualVon(m[1])) return m[2] ? { ritualVerb: m[1] } : { ritual: m[1] };
  // 1.102: Liturgiekenntnis, Talentspezialisierung, Rituale, magische SF
  if ((m = s.match(/^Liturgiekenntnis\s*\((.+)\)\s*\+?\s*(\d+)/))) return { lkw: [m[1].trim(), +m[2]] };
  if ((m = s.match(/^Talentspezialisierung\s+([A-ZÄÖÜ][\wäöüß/-]*(?:\s[A-ZÄÖÜ][\wäöüß/-]*)?)\s*\(([^)]+)\)$/)) && !/\boder\b/.test(s)) return { spez: [m[1], m[2]] };
  let verb = /\(verbilligt\)$/.test(s), kern = s.replace(/\s*\(verbilligt\)$/, ``);
  if ((m = kern.match(/^(Verbotene Pforten|Invocatio Integra|Zauberzeichen|Matrixregeneration I|Form der Formlosigkeit)$/))) return verb ? { sfVerb: [m[1]] } : { sf: [m[1]] };
  if ((m = kern.match(/^Bann- und Schutzkreis(?:e)?\s+(gegen (?:Geisterwesen|Niedere Dämonen|Elementare|Gehörnte Dämonen))$/))) return verb ? { sfVerb: [`Bann- und Schutzkreis ${m[1]}`] } : { sf: [`Bann- und Schutzkreis ${m[1]}`] };
  let rit = RITUAL_NAMEN.find((r) => kern === r || kern === `Objektritual ${r}`);
  if (rit) return verb ? { ritualVerb: rit } : { ritual: rit };
  if ((m = s.match(/^Waffenloser Kampfstil\s+(.+?)\s*\(verbilligt\)/))) return { sfVerb: [m[1] === `Unauer Schule` ? `Unauer Schule` : m[1]] };
  return null;
}
// 1.112: Herkunftstexte mit freier Wahl (WdH): Übernatürliche Begabungen, Talentspezialisierung nach Wahl, Meisterhandwerke
var ZAHLWORT = { eine: 1, einen: 1, ein: 1, zwei: 2, drei: 3, vier: 4 };
function zauberName(t) {
  let k = String(t).trim().toLowerCase();
  return ZAUBER_DATEN.find((z) => z.name.toLowerCase() === k)?.name ?? ZAUBER_DATEN.find((z) => z.name.toLowerCase().startsWith(k))?.name ?? null;
}
function freiZuordnen(t) {
  let s = String(t).trim(), m;
  if ((m = s.match(/^Übernatürliche Begabungen?\s*\((.+)\)$/))) {
    let fest = [], gruppen = [];
    for (let teil of m[1].split(/,\s*(?![a-zäöü])/)) {
      let o = teil.split(/\s+oder\s+/).map(zauberName);
      if (o.some((x) => !x)) return null;
      o.length > 1 ? gruppen.push(o) : fest.push(o[0]);
    }
    return { art: `ueb`, fest, gruppen, n: 0 };
  }
  if ((m = s.match(/^(.+?)\s+und\s+(eine?n?|zwei|drei|vier)\s+weitere\s+nach Wahl$/)) && zauberName(m[1])) return { art: `ueb`, fest: [zauberName(m[1])], gruppen: [], n: ZAHLWORT[m[2]] };
  if ((m = s.match(/^Talentspezialisierung\s+(\S+)\s+oder\s+(\S+)$/))) return { art: `spez`, talente: [m[1], m[2]] };
  if ((m = s.match(/^Talentspezialisierung\s+(\S+)\s+\(nach Wahl\)$/))) return { art: `spez`, talente: [m[1]] };
  if ((m = s.match(/^Talentspezialisierung\s+(\S+)\s+\((.+?)\s+oder\s+(.+?)\)\s*\(verbilligt\)$/))) return { art: `spezVerb`, talente: [m[1]], namen: [m[2], m[3]] };
  return null;
}
// 1.101: Natürliche Waffen aus dem Ziel lesen, z. B. „Biss (1W+1 TP)“ oder „Biss und Schwanz (je 1W6 TP(A))“
function natuerlicheWaffen(ziel) {
  let m = String(ziel ?? ``).match(/^(.+?)\s*\((?:je\s*)?(\d*)W6?\s*([+-]\s*\d+)?\s*TP(\(A\))?\)/);
  if (!m) return [];
  let tp = `${m[2] || 1}W6${m[3] ? m[3].replace(/\s/g, ``) : ``}`;
  return m[1].split(/\s+und\s+|,\s*/).map((n) => ({ name: n.trim(), tp, ausdauer: !!m[4] }));
}
// 1.102: Dschinngeboren (EG S. 146): Nachteil Wahrer Name, Begabung für das gewählte Element,
// Viertelzauberer, falls der Held nicht schon Halb- oder Vollzauberer ist. Die mitgebrachten Einträge kosten keine GP.
function dschinnAnwenden(h) {
  if (!h?.vn) return;
  for (let [n, x] of Object.entries(h.vn)) x?.ausDschinn && !h.vn.Dschinngeboren && delete h.vn[n];
  let d = h.vn.Dschinngeboren;
  if (!d) return;
  let el = String(d.ziel ?? ``).trim();
  vnDaten.has(`Wahrer Name`) && !h.vn[`Wahrer Name`] && (h.vn[`Wahrer Name`] = { stufe: 0, ausDschinn: !0 });
  el && !h.vn[`Begabung für [Merkmal]`] && (h.vn[`Begabung für [Merkmal]`] = { stufe: 0, ziel: `Elementar (${el})`, ausDschinn: !0 });
  !h.vn.Halbzauberer && !h.vn.Vollzauberer && !h.vn.Viertelzauberer && (h.vn.Viertelzauberer = { stufe: 0, ausDschinn: !0 });
  (h.vn.Halbzauberer || h.vn.Vollzauberer) && h.vn.Viertelzauberer?.ausDschinn && delete h.vn.Viertelzauberer;
}
// 1.104: Talentboni der Profession (WdH) – Variante = Grundprofession + eigene Boni
function professionTalente(name, tiefe = 0) {
  let eig = PROF_TAL[name] ?? PROF_TAL[PROF_FIX[name]] ?? null,
    b = PROF_TAL_BASIS[name] ?? PROFESSION_VORGABEN[name]?.basis,
    basis = b && b !== name && tiefe < 4 ? professionTalente(b, tiefe + 1) : { t: {}, w: [] },
    t = { ...basis.t };
  for (let [n, v] of Object.entries(eig?.t ?? {})) t[n] = (t[n] ?? 0) + v;
  return { t, w: [...basis.w, ...(eig?.w ?? [])] };
}
// setzt die Boni als Startwerte während der Erschaffung; alte Boni werden vorher abgezogen
function professionTalenteAnwenden(h) {
  if (!h || h.ers?.fertig) return;
  let alt = h.ers.profTal ?? {},
    neu = h.profession ? professionTalente(h.profession).t : {},
    kampfNamen = new Set(Yt.map((x) => x.name));
  for (let [n, v] of Object.entries(alt)) {
    let k = kampfNamen.has(n), z = k ? h.kampf?.talente?.[n] : h.talente?.[n];
    if (!z) continue;
    z.taw = (z.taw ?? 0) - v;
    k && _n.get(n)?.art === `NK` && (z.at = Math.max(0, (z.at ?? 0) - Math.ceil(v / 2)));
    !k && !talentDaten.get(n)?.basis && z.taw <= 0 && !z.spezL && delete h.talente[n];
    k && z.taw <= 0 && n !== `Raufen` && n !== `Ringen` && delete h.kampf.talente[n];
  }
  let gesetzt = {};
  for (let [n, v] of Object.entries(neu)) {
    let k = kampfNamen.has(n);
    if (k) {
      h.kampf.talente ??= {};
      let z = (h.kampf.talente[n] ??= { taw: 0, at: 0 });
      z.taw = (z.taw ?? 0) + v;
      _n.get(n)?.art === `NK` && (z.at = (z.at ?? 0) + Math.ceil(v / 2));
    } else {
      if (!talentDaten.has(n)) continue;
      if (v < 0 && !h.talente[n] && !talentDaten.get(n)?.basis) continue;
      let z = (h.talente[n] ??= { taw: 0 });
      z.taw = (z.taw ?? 0) + v;
    }
    gesetzt[n] = v;
  }
  h.ers.profTal = gesetzt;
  h.ers.profTalWahl = professionTalente(h.profession ?? ``).w;
}
// 1.105: Effekte mit RS und Sonderfertigkeiten in den Heldendaten nachführen (bei jeder Änderung)
function effekteNachfuehren(h) {
  if (!h?.kampf) return;
  let eff = (h.kampf.effekte ?? []).filter((x) => x.rest > 0);
  h.kampf.effRS = [...eff, ...gegenstandWirkungen(h)].reduce((s, x) => s + (Number(x.mods?.rs) || 0), 0);
  h.kampf.effRSSetzen = eff.reduce((m, x) => Math.max(m, x.rsSetzen ?? 0), 0);
  // 1.122: Waffen aus Effekten (z. B. Tatzen durch Haut des Odûn) – nur solange der Effekt wirkt
  if ((h.kampf.nk ?? []).some((w) => w.effekt) || eff.some((x) => x.waffen?.length)) {
    h.kampf.nk = (h.kampf.nk ?? []).filter((w) => !w.effekt || eff.some((x) => x.id === w.effekt));
    for (let x of eff) (x.waffen ?? []).forEach(([name, tp], i) => {
      let id = `eff-${x.id}-${i}`;
      h.kampf.nk.some((w) => w.id === id) || h.kampf.nk.push({ id, name, talent: `Raufen`, tp, tpkk: ``, ini: 0, wmAt: 0, wmPa: 0, bf: null, dk: `H`, gewicht: 0, notiz: `Echte TP; ${x.name}`, spez: !1, fuehrung: `normal`, pers: { at: !1, pa: !1, ini: !1 }, talent2: ``, effekt: x.id });
    });
    String(h.kampf.waffe ?? ``).startsWith(`eff-`) && !h.kampf.nk.some((w) => w.id === h.kampf.waffe) && (h.kampf.waffe = h.kampf.nk[0]?.id ?? ``);
  }
  let soll = new Map();
  for (let x of eff) for (let n of x.sf ?? []) sfDaten.has(n) && soll.set(n, x.id);
  for (let [n, d] of Object.entries(h.sf ?? {})) d?.ausEffekt && !soll.has(n) && delete h.sf[n];
  for (let [n, id] of soll) h.sf[n] ? h.sf[n].ausEffekt && (h.sf[n].ausEffekt = id) : (h.sf[n] = { bez: `frei`, ausEffekt: id });
}
function natRSAusVN(h) {
  return Math.min(3, h?.vn?.[`Natürlicher Rüstungsschutz`]?.stufe ?? 0);
}

// 1.132: Handwerksberuf (WdH S. 150) – zusätzliche Voraussetzungen und Talentplätze des Pakets
function handwerkWahl(h) {
  let art = handwerkArt(h?.profession);
  if (!art) return null;
  let w = h.ers?.handwerk ?? {}, l = (k, n) => (w[k] ?? []).slice(0, n);
  return { ...w, art, h: l(`h`, art.haupt), v4: l(`v4`, art.vier), v2: l(`v2`, art.zwei) };
}
function berufVoraussetzung(h) {
  let w = handwerkWahl(h);
  return w ? (berufVon(w.beruf)?.v ?? ``) : ``;
}
/** Setzt die gewählten Talente in die noch nicht gebuchten Paketzeilen der Profession ein. */
function handwerkAnwenden(h) {
  let w = handwerkWahl(h), z = { h: 0, v4: 0, v2: 0 };
  if (!w) return;
  // dörfliche Handwerker: Orientierung, Wettervorhersage, Wildnisleben statt Etikette und Gassenwissen
  if (h.profession === `Handwerker`) {
    let stadt = [`Etikette`, `Gassenwissen`], dorf = [`Orientierung`, `Wettervorhersage`, `Wildnisleben`], [alt, neu] = w.dorf ? [stadt, dorf] : [dorf, stadt],
      l = h.ers.pakete ?? [], ist = (p) => p.quelle === `Profession` && p.art === `Talent` && p.wert === 1 && !p.gebucht && !p.platz && alt.includes(p.name), i = l.findIndex(ist);
    i >= 0 && l.filter(ist).length === alt.length && (h.ers.pakete = [...l.slice(0, i), ...neu.map((name, k) => ({ id: `${l[i].id}-${k}`, quelle: `Profession`, art: `Talent`, name, wert: 1, gebucht: !1 })), ...l.slice(i).filter((p) => !ist(p))]);
  }
  for (let p of h.ers.pakete ?? []) {
    if (p.quelle !== `Profession` || p.art !== `Talent`) continue;
    if (!p.platz && /Haupttalent|Hilfstalent/.test(p.name)) {
      let k = /Haupttalent/.test(p.name) ? `h` : p.wert === 4 ? `v4` : `v2`;
      p.platz = [k, z[k]]; p.platzText = p.name;
      k === `h` && (p.max = 8);
    }
    if (!p.platz) continue;
    z[p.platz[0]] = p.platz[1] + 1;
    p.gebucht || (p.name = w[p.platz[0]]?.[p.platz[1]] || p.platzText);
  }
}
var liturgieNamen = new Set(LITURGIE_DATEN.map((x) => x.name));
function herkunftVorgaben(h) {
  let erg = { vn: [], wahl: [], frei: [], sonst: [], sfVerb: [], sf: [], lkw: null, spez: [], rituale: [], hz: [], lit: [], groesse: null, gewicht: null },
    rein = (v, quelle) => {
      let [name, stufe = 0, ziel] = v,
        alt = erg.vn.find((x) => x.name === name);
      alt
        ? ((alt.stufe = Math.max(alt.stufe, stufe)), alt.quelle.includes(quelle) || (alt.quelle += ` + ${quelle}`), ziel && (!alt.ziel ? (alt.ziel = ziel) : name === `Weltfremd` && !alt.ziel.includes(ziel) && (alt.ziel += `, ${ziel}`)))
        : erg.vn.push({ name, stufe, ziel, quelle });
    };
  for (let [quelle, d] of [[`Rasse`, RASSE_VORGABEN[h.rasse]], [`Kultur`, kulturVorgaben(h)], [`Profession`, professionVorgaben(h.profession)], [`Profession`, istWanderer(h) ? { vn: [[`Sippenlosigkeit`]] } : null], [`2. Profession`, prof2Vorgaben(h)]]) {
    if (!d) continue;
    for (let v of d.vn ?? []) {
      let m = v[0] === `Meisterhandwerk` && String(v[2] ?? ``).match(/^(.+?)\s+und\s+(zwei|drei|eine?n?)\s+(?:weitere\s+)?nach Wahl$/);
      if (!m) { rein(v, quelle); continue; }
      let key = `${quelle}:mh`, w = h.ers?.rkpFrei?.[key] ?? {}, z = [m[1], ...(w.z ?? []).filter(Boolean)];
      erg.frei.push({ key, quelle, art: `mh`, text: `Meisterhandwerk: ${v[2]}`, fest: [m[1]], n: ZAHLWORT[m[2]], wert: w });
      rein([v[0], v[1], z.join(`, `)], quelle);
    }
    (d.wahl ?? []).forEach((opt, i) => {
      let key = `${quelle}:${i}`,
        g = Math.min(opt.length - 1, Math.max(0, h.ers?.rkpWahl?.[key] ?? 0));
      erg.wahl.push({ key, quelle, optionen: opt, gewaehlt: g });
      rein(opt[g], quelle);
    });
    (d.sonst ?? []).forEach(([t], i) => {
      let f = freiZuordnen(t);
      if (!f) return;
      let key = `${quelle}:f${i}`, w = h.ers?.rkpFrei?.[key] ?? {};
      erg.frei.push({ key, quelle, text: t, ...f, wert: w });
      f.art === `spez` && w.n && erg.spez.push({ talent: f.talente.includes(w.t) ? w.t : f.talente[0], n: String(w.n).trim(), quelle });
      f.art === `spezVerb` && erg.sonst.push({ t: `Talentspezialisierung ${f.talente[0]} (${f.namen[w.g ?? 0]}) verbilligt`, quelle });
    });
    for (let [t] of d.sonst ?? []) {
      if (freiZuordnen(t)) continue;
      let z = sonstZuordnen(t);
      z?.vn && vnDaten.has(z.vn[0]) ? rein(z.vn, quelle)
        : z?.sfVerb && sfDaten.has(z.sfVerb[0]) ? erg.sfVerb.some((x) => x.name === z.sfVerb[0]) || erg.sfVerb.push({ name: z.sfVerb[0], ziel: z.sfVerb[1], quelle })
        : z?.sf && sfDaten.has(z.sf[0]) ? erg.sf.some((x) => x.name === z.sf[0]) || erg.sf.push({ name: z.sf[0], ziel: z.sf[1], quelle })
        : z?.lkw ? (erg.lkw = { gottheit: z.lkw[0], taw: z.lkw[1], quelle })
        : z?.spez ? erg.spez.push({ talent: z.spez[0], n: z.spez[1], quelle })
        : z?.geister ? (erg.geister = z.geister)
        : z?.ritualListe ? z.ritualListe.forEach((n) => erg.rituale.some((x) => x.name === n) || erg.rituale.push({ name: n, quelle }))
        : z?.ritual ? erg.rituale.some((x) => x.name === z.ritual) || erg.rituale.push({ name: z.ritual, quelle })
        : erg.sonst.push({ t, quelle });
    }
    for (let z of d.hz ?? []) erg.hz.includes(z) || erg.hz.push(z);
    // 1.117: Start-Liturgien; „A oder B“ und nicht im Katalog geführte bleiben Hinweistext
    for (let z of d.lit ?? []) liturgieNamen.has(z) ? erg.lit.some((x) => x.name === z) || erg.lit.push({ name: z, quelle }) : erg.sonst.push({ t: `Liturgie: ${z}`, quelle });
    d.litVerb?.length && erg.sonst.push({ t: `Liturgien verbilligt: ${d.litVerb.join(`, `)}`, quelle });
    for (let [name, ziel] of d.sfVerb ?? []) erg.sfVerb.some((x) => x.name === name) || erg.sfVerb.push({ name, ziel, quelle });
    for (let [name, ziel] of d.sf ?? []) erg.sf.some((x) => x.name === name && (!/^(Merkmalskenntnis|Geländekunde)/.test(name) || x.ziel === ziel)) || erg.sf.push({ name, ziel, quelle });
    (d.sfWahl ?? []).forEach((opt, i) => {
      let key = `${quelle}:sf${i}`,
        g = Math.min(opt.length - 1, Math.max(0, h.ers?.rkpWahl?.[key] ?? 0));
      erg.wahl.push({ key, quelle, optionen: opt.map(([n, z]) => [n, 0, z]), gewaehlt: g, sf: !0 });
      erg.sf.push({ name: opt[g][0], ziel: opt[g][1], quelle });
    });
    quelle === `Rasse` && ((erg.groesse = d.groesse ?? null), (erg.gewicht = d.gewicht ?? null));
  }
  // 1.132: Talentspezialisierung im Haupttalent des Handwerksberufs
  let hw = handwerkWahl(h);
  hw?.h[0] && hw.spez && ((erg.sonst = erg.sonst.filter((x) => x.t !== `Talentspezialisierung im Haupttalent`)), erg.spez.push({ talent: hw.h[0], n: String(hw.spez).trim(), quelle: `Profession` }));
  return erg;
}
// übernimmt die Vorgaben in den Helden: fest (ausRKP), ohne GP; höhere Werte Schlechter Eigenschaften bleiben erhalten
function rkpAnwenden(h) {
  let v = herkunftVorgaben(h),
    alt = {};
  for (let [n, x] of Object.entries(h.vn)) x?.rkp && ((alt[n] = x), delete h.vn[n]);
  // 1.159: selbst gewählte Stufen stehen in `eigen` und kommen zurück, wenn die Vorgabe wegfällt
  for (let [n, x] of Object.entries(alt)) x.eigen && !v.vn.some((y) => y.name === n) && (h.vn[n] = { ...x.eigen, stufe: (x.stufe ?? 0) > (x.rkpStufe ?? 0) ? x.stufe : x.eigen.stufe });
  for (let x of v.vn) {
    let vorher = h.vn[x.name] ?? alt[x.name],
      d = vnDaten.get(x.name),
      basis = d?.typ === `S` ? x.stufe : d?.stufig ? Math.max(1, x.stufe) : x.stufe,
      mitStufe = d?.typ === `S` || d?.stufig,
      // über die Vorgabe hinaus gesteigert oder vorher schon selbst gewählt
      eigen = !vorher ? null : !vorher.rkp ? vorher : (vorher.eigen ?? null),
      selbst = !vorher ? 0 : vorher.rkp ? ((vorher.stufe ?? 0) > (vorher.rkpStufe ?? 0) ? vorher.stufe : (eigen?.stufe ?? 0)) : (vorher.stufe ?? 0);
    h.vn[x.name] = {
      ...(vorher ?? {}),
      ...(eigen ? { eigen: structuredClone(eigen) } : {}),
      stufe: mitStufe ? Math.max(basis, selbst) : 0,
      ...(x.ziel ? { ziel: x.ziel } : {}),
      ausRKP: !0,
      rkp: x.quelle,
      rkpStufe: basis,
    };
  }
  // Kulturkunde der eigenen Kultur gibt es automatisch (WdH S. 39)
  for (let [n, x] of Object.entries(h.sf)) x?.rkp && delete h.sf[n];
  h.kultur && sfDaten.has(`Kulturkunde`) && !h.sf.Kulturkunde && (h.sf.Kulturkunde = { bez: `frei`, rkp: `Kultur`, ziel: h.kultur });
  // 1.96: Sonderfertigkeiten der Profession fest und ohne Kosten
  for (let x of v.sf) {
    // 1.101: mehrere Merkmalskenntnisse belegen die Plätze (2.) und (3.)
    let n = x.name;
    if (/^Merkmalskenntnis/.test(n) && h.sf[n]) n = [`Merkmalskenntnis`, `Merkmalskenntnis (2.)`, `Merkmalskenntnis (3.)`].find((k) => !h.sf[k]) ?? n;
    // selbst gekaufte Vorgabe wird frei
    h.sf[n] && !h.sf[n].rkp && [`AP`, `GP`].includes(h.sf[n].bez) && !h.ers?.fertig && !h.sf[n].gez && (!x.ziel || !h.sf[n].ziel || h.sf[n].ziel === x.ziel) && delete h.sf[n];
    n === `Geländekunde` && h.sf[n] && x.ziel && !String(h.sf[n].ziel ?? ``).includes(x.ziel) && (h.sf[n].ziel = [h.sf[n].ziel, x.ziel].filter(Boolean).join(`, `));
    sfDaten.has(n) && !h.sf[n] && (h.sf[n] = { bez: `frei`, rkp: x.quelle, ...(x.ziel ? { ziel: x.ziel } : {}) });
  }
  // 1.102: Liturgiekenntnis (Gottheit, Startwert), Talentspezialisierungen, Ritualkenntnisse und Rituale der Profession
  if (v.lkw && h.liturgiekenntnis) {
    let lk = h.liturgiekenntnis;
    (!lk.gottheit || lk.rkp) && ((lk.gottheit = v.lkw.gottheit), (lk.rkp = v.lkw.quelle));
    lk.gottheit === v.lkw.gottheit && (lk.taw = Math.max(lk.taw ?? 0, v.lkw.taw));
  }
  // 1.117: Start-Liturgien der Profession ohne Kosten; bei Wechsel nur die selbst gesetzten wieder entfernen
  if (h.liturgien) {
    for (let n of h.ers?.rkpLit ?? []) delete h.liturgien[n];
    let neu = v.lit.map((x) => x.name).filter((n) => !h.liturgien[n]);
    for (let n of neu) h.liturgien[n] = !0;
    h.ers && (neu.length || h.ers.rkpLit) && (h.ers.rkpLit = neu);
  }
  // 1.112: Spezialisierungen aus früherer Wahl entfernen, wenn sie nicht mehr gelten
  for (let t of Object.values(h.talente ?? {}))
    Array.isArray(t?.spezL) && t.spezL.some((e) => e.rkp && !v.spez.some((x) => h.talente[x.talent] === t && x.n.toLowerCase() === e.n.toLowerCase()))
      && ((t.spezL = t.spezL.filter((e) => !e.rkp || v.spez.some((x) => h.talente[x.talent] === t && x.n.toLowerCase() === e.n.toLowerCase()))), (t.spez = t.spezL.map((e) => e.n).join(`, `)));
  // 1.112: Übernatürliche Begabungen: gewählte Zauber anlegen (ZfW 0), abgewählte ohne Steigerung wieder entfernen
  if (h.zauber) {
    let ueb = new Map();
    for (let f of v.frei.filter((f) => f.art === `ueb`))
      for (let z of [...f.fest, ...f.gruppen.map((g, i) => g[Math.min(g.length - 1, f.wert.g?.[i] ?? 0)]), ...(f.wert.z ?? []).slice(0, f.n).filter((z) => zauberDaten.has(z))]) ueb.set(z, f.quelle);
    for (let [n, z] of Object.entries(h.zauber)) z?.ueb && !ueb.has(n) && (z.zfw || z.se ? delete z.ueb : delete h.zauber[n]);
    for (let [n, q] of ueb) h.zauber[n] = { zfw: 0, ...(h.zauber[n] ?? {}), ueb: q };
  }
  for (let x of v.spez) {
    let t = h.talente?.[x.talent];
    if (!t) continue;
    let l = Array.isArray(t.spezL) ? t.spezL : t.spez ? String(t.spez).split(/,\s*/).filter(Boolean).map((n) => ({ n, ap: 0 })) : [];
    l.some((e) => e.n.toLowerCase() === x.n.toLowerCase()) || ((t.spezL = [...l, { n: x.n, ap: 0, rkp: x.quelle }]), (t.spez = t.spezL.map((e) => e.n).join(`, `)));
  }
  if (h.magie) {
    let rkId = (trad) => {
      let id = `rkp-` + trad.toLowerCase().replace(/[^a-zäöü]+/g, `-`), name = `Ritualkenntnis (${trad})`;
      if (trad === `Gildenmagie`) return h.magie.rk.find((r) => r.id === `gilde`)?.id ?? id;
      h.magie.rk.some((r) => r.id === id || r.name === name) || h.magie.rk.push({ id, name, spalte: `E`, rkw: null, rkp: !0 });
      return h.magie.rk.find((r) => r.id === id || r.name === name).id;
    };
    for (let x of v.sf.filter((x) => x.name === `Ritualkenntnis` && x.ziel)) {
      let m = String(x.ziel).match(/^([^:+)]+?)\s*\)?\s*(?:\+\s*(\d+))?(?:[:)]|$)/), trad = (m?.[1] ?? x.ziel).replace(/[()]/g, ``).trim(), id = rkId(trad), r = h.magie.rk.find((r) => r.id === id);
      m?.[2] && (r.rkw = Math.max(r.rkw ?? 0, +m[2]));
    }
    // 1.120: Schamanen haben vier Ritualfertigkeiten statt einer Ritualkenntnis (WdZ S. 149)
    if (v.geister) {
      h.magie.rk = h.magie.rk.filter((r) => !(r.rkp && r.rkw == null && /Schaman/i.test(r.name)));
      for (let [name, w] of Object.entries(v.geister)) {
        let id = `rkp-` + name.toLowerCase().replace(/[^a-zäöü]+/g, `-`), r = h.magie.rk.find((x) => x.name === name);
        r ? (r.rkw = Math.max(r.rkw ?? 0, w)) : h.magie.rk.push({ id, name, spalte: `E`, rkw: w, rkp: !0 });
      }
    } else h.magie.rk = h.magie.rk.filter((r) => !(r.rkp && /^Geister (rufen|bannen|binden|aufnehmen)$/.test(r.name)));
    h.magie.hauszauber = [...v.hz];
    // 1.160: Elfen zaubern in elfischer Repräsentation (WdH S. 75 ff.)
    // nur für Zauberer, deren Profession keine andere Tradition hat; beim Wechsel fällt sie wieder weg
    h.magie.repsRkp && h.magie.reps?.join() === h.magie.repsRkp && (h.magie.reps = []);
    delete h.magie.repsRkp;
    LEIT_KULTUR[h.kultur] && (h.vn.Vollzauberer || h.vn.Halbzauberer) && (LEIT_PROFESSION[h.profession] || !professionDaten.get(h.profession)?.typ) && !h.magie.reps?.length && ((h.magie.reps = [`Elf`]), (h.magie.repsRkp = `Elf`));
    h.magie.rituale = h.magie.rituale.filter((r) => !r.rkp);
    for (let x of v.rituale) {
      if (h.magie.rituale.some((r) => r.name === x.name)) continue;
      let kat = ritualVon(x.name), stab = STABZAUBER[x.name]?.erschaffung, trad = RITUAL_TRADITION[x.name], rk = ritualKenntnis(h.magie.rk, kat) ?? (trad ? (h.magie.rk.find((r) => r.name.includes(trad))?.id ?? h.magie.rk[0]?.id) : h.magie.rk[0]?.id);
      h.magie.rituale.push({ id: Rn(), name: x.name, rk: rk ?? ``, probe: stab ? [...stab.probe] : [`KL`, `IN`, `CH`], kosten: stab?.kosten ?? ``, dauer: ``, rw: ``, wd: ``, ...(kat ? ritualWerte(kat) : {}), notiz: `Aus der Profession (${x.quelle})`, rkp: !0 });
    }
  }
  // 1.101: Natürliche Waffen als Waffen auf der Seite „Kampf“; natürlicher RS
  if (h.kampf) {
    h.kampf.nk = (h.kampf.nk ?? []).filter((w) => !w.natuerlich);
    for (let w of natuerlicheWaffen(h.vn[`Natürliche Waffen`]?.ziel))
      h.kampf.nk.push({ id: Fn(), name: `${w.name} (natürlich)`, talent: `Raufen`, tp: w.tp, tpkk: ``, ini: 0, wmAt: 0, wmPa: 0, bf: null, dk: `H`, gewicht: 0, notiz: w.ausdauer ? `Richtet TP(A) an (WdH S. 255)` : `Natürliche Waffe (WdH S. 255)`, spez: !1, fuehrung: `normal`, pers: { at: !1, pa: !1, ini: !1 }, talent2: ``, natuerlich: !0 });
    h.kampf.natRS = natRSAusVN(h);
  }
  // 1.159: Startzauber nach Punkten gehören zur Profession; bei einem Wechsel fallen unpassende wieder weg
  if (h.zauber && h.ers && !h.ers.fertig) for (let t of [`p`, `k`]) { let l = zauberKaufListe(h, t); for (let [n, z] of Object.entries(h.zauber)) z?.[KAUF_FELDER[t][0]] != null && !l.includes(n) && zauberKaufen(h, n, null, !1, t); }
  h.ers.rkpFuer = rkpSchluessel(h);
}
function rkpSchluessel(h) {
  // die Kennung der Vorgaben sorgt dafür, dass halbfertige Elfen neue Vorgaben bekommen
  return `${LEIT_KULTUR[h.kultur] ? `v160|` : ``}${h.kultur ? `v162|` : ``}${[kulturVariante(h)?.n, weltlich(h) && `W`, istWanderer(h) && `Wanderer`].filter(Boolean).map((x) => `${x}|`).join(``)}${h.rasse}|${h.kultur}|${h.profession}|${JSON.stringify(h.ers?.rkpWahl ?? {})}|${JSON.stringify(h.ers?.rkpFrei ?? {})}${handwerkArt(h.profession) ? `|${JSON.stringify(h.ers?.handwerk ?? {})}` : ``}`;
}
// 1.96: Vorgaben einer Profession; bei Varianten zusammen mit der Grundprofession (ohne, was die Variante ersetzt)
function professionVorgaben(name, tiefe = 0) {
  let d = PROFESSION_VORGABEN[name] ?? PROFESSION_VORGABEN[PROF_FIX[name]];
  if (!d) return null;
  // 1.101: Grundprofession rekursiv (z. B. Feuerelementarist → Konzil der Elemente → Magier)
  let b = d.basis && d.basis !== name && tiefe < 4 ? professionVorgaben(d.basis, tiefe + 1) : null;
  if (!b) return { ...d, sonst: (d.sonst ?? []).map((t) => [t]) };
  let ohne = new Set(d.ohne ?? []),
    f = (l) => (l ?? []).filter((x) => !ohne.has(x[0]));
  return {
    vn: [...f(b.vn), ...(d.vn ?? [])],
    wahl: [...(b.wahl ?? []), ...(d.wahl ?? [])],
    sf: [...f(b.sf), ...(d.sf ?? [])],
    sfWahl: [...(b.sfWahl ?? []), ...(d.sfWahl ?? [])],
    sfVerb: [...f(b.sfVerb), ...(d.sfVerb ?? [])],
    sonst: [...(b.sonst ?? []), ...(d.sonst ?? []).map((t) => [t])],
    hz: [...(b.hz ?? []), ...(d.hz ?? [])],
    lit: d.lit ?? b.lit,
    litVerb: d.litVerb ?? b.litVerb,
    basis: d.basis,
  };
}
// GP einer Profession; Varianten mit „+N GP“ kommen zur Grundprofession dazu
function professionGP(name, tiefe = 0) {
  let p = professionDaten.get(name),
    b = (PROFESSION_VORGABEN[name] ?? PROFESSION_VORGABEN[PROF_FIX[name]])?.basis;
  return (p?.gp ?? 0) + (b && b !== name && tiefe < 4 ? professionGP(b, tiefe + 1) : 0);
}
/** Gilt die Verbilligung („Einfluss oder Herrschaft“, „Elementar (Einzelelement)“) für dieses Merkmal? */
function merkmalPasst(vorgabe, ziel) {
  let v = String(vorgabe ?? ``).toLowerCase(),
    z = String(ziel ?? ``).toLowerCase(),
    kopf = /[a-zäöüß]+/.exec(z)?.[0];
  if (!v || !kopf) return !v;
  if (!v.includes(kopf.replace(/en$/, ``))) return !merkmalAP(v) && /wahl|beliebig/.test(v);
  if (!/^(dämonisch|elementar)/.test(kopf)) return !0;
  let teil = z.replace(kopf, ``).replace(/[^a-zäöüß ]/g, ` `).trim(),
    gesamt = !teil || /gesamt|allgemein/.test(teil),
    vTeil = v.slice(v.indexOf(kopf) + kopf.length).replace(/ oder (?!wasser|eis|erz|luft|feuer|humus).*/, ``);
  if (gesamt) return !/[a-zäöüß]/.test(vTeil.replace(/gesamt|allgemein/g, ``));
  if (/außer/.test(vTeil) && vTeil.split(`außer`)[1].includes(teil)) return !1;
  return vTeil.includes(teil) || /einzelelement|ein element|wahl|domäne/.test(vTeil);
}
function sfVerbilligt(h, name) {
  let n = String(name).replace(/ \((2|3)\.\)$/, ``);
  return herkunftVorgaben(h).sfVerb.find((x) => (x.name === name || x.name === n) && (n !== `Merkmalskenntnis` || merkmalPasst(x.ziel, h.sf?.[name]?.ziel))) ?? null;
}
// AP-Kosten einer SF für diesen Helden (verbilligt = halbe Kosten)
// 1.158: Merkmalskenntnis 100/200/300 AP je nach Kategorie des Merkmals (WdZ S. 26)
const DOMAENEN = /blakharaz|belhalhar|charyptoroth|lolgramoth|thargunitoth|amazeroth|nagrach|asfaloth|tasfarelel|belzhorash|mishkhara|agrimoth|belkelel/i;
function merkmalAP(ziel) {
  let z = String(ziel ?? ``);
  if (/^\s*(dämonisch|elementar)/i.test(z)) return /[a-zäöü]/i.test(z.replace(/dämonisch|elementar|gesamt|allgemein/gi, ``)) ? 100 : 300;
  if (DOMAENEN.test(z)) return 100;
  if (/limbus|metamagie|temporal/i.test(z)) return 300;
  if (/antimagie|beschwörung|eigenschaft|einfluss|\bform\b|hellsicht|herrschaft|kraft|objekt|umwelt/i.test(z)) return 200;
  return /geisterwesen|heilung|herbeirufung|illusion|schaden|telekinese|verständigung|feuer|wasser|luft|erz|humus|\beis\b/i.test(z) ? 100 : 0;
}
const ZEICHEN_SF = new Set(ZAUBERZEICHEN.filter((z) => !z.mitSF).map(zeichenSF)),
  istZeichenSF = (n) => ZEICHEN_SF.has(n);
// --- 1.160: Elfische Weltsicht (WdH S. 76, 262): alles, was nicht Leittalent, Leitzauber oder Leit-SF ist, fällt schwerer ---
const weltsicht = (h) => !!h?.vn?.[`Elfische Weltsicht`];
/** Leittalente, die der Spieler selbst wählt: je Gruppe Anzahl, Auswahl und bisher Gewähltes */
function leitWahl(h) {
  let aus = [];
  for (let [quelle, d] of [[`Kultur`, leitKultur(h)], [`Profession`, LEIT_PROFESSION[h.profession]], [`Wanderer`, istWanderer(h) ? LEIT_PROFESSION.Wanderer : null]])
    for (let g of d?.wahl ?? []) aus.push({ quelle, n: g.n, text: g.text ?? (g.gruppe === `Handwerk` ? `Handwerkstalente` : null), aus: (g.aus ?? [...talentDaten.values()].filter((t) => [g.gruppe, g.auchGruppe].includes(t.gruppe)).map((t) => t.name).concat([])).filter((n) => !leitFest(h, n)) });
  return aus;
}
const leitFest = (h, n) => LEIT_NATUR.includes(n) || talentDaten.get(n)?.gruppe === `Gabe` || !!leitKultur(h)?.l.includes(n) || !!LEIT_PROFESSION[h.profession]?.l.includes(n) || (istWanderer(h) && LEIT_PROFESSION.Wanderer.l.includes(n));
/** `fest`: von selbst Leittalent oder Leitzauber, `gewaehlt`: vom Spieler gesetzt, sonst leer */
function leitStatus(h, art, n) {
  if (art !== `zau`) return leitFest(h, n) ? `fest` : h.leit?.[n] ? `gewaehlt` : ``;
  let z = h.zauber?.[n];
  if ((z?.rep ?? `Elf`) !== `Elf`) return ``;
  return ELF5.includes(n) || ELF5_KULTUR[n]?.test(h.kultur) || z?.hauszauber || h.magie?.hauszauber?.includes(n) ? `fest` : z?.leit || z?.kaufLeit || z?.kaufKLeit ? `gewaehlt` : ``;
}
/** Spalten Aufschlag beim Steigern: 1 oder 0 */
const leitAufschlag = (h, art, n) => (weltsicht(h) && [`tal`, `kt`, `zau`].includes(art) && !leitStatus(h, art, n) ? 1 : 0);
/** true, wenn für diese SF kein Aufschlag von 50 % gilt */
function leitSF(h, name) {
  if (!weltsicht(h)) return !0;
  let z = String(h.sf?.[name]?.ziel ?? ``).trim();
  if (h.sf?.[name]?.rkp || LEIT_SF.includes(name)) return !0;
  if (name === `Kulturkunde`) { let eigen = (/^(Au|Steppen|Wald|Firn)elf/i.exec(h.kultur) ?? [`auelf`])[0].toLowerCase(); return !z || z === h.kultur || z.toLowerCase().includes(eigen); }
  if (name === `Geländekunde`) return !z || z.toLowerCase().includes((leitKultur(h)?.gelaende ?? `–`).toLowerCase());
  return name === `Repräsentation` && (!z || /elf/i.test(z));
}
const SCHAMANE_DRUIDE = [`Wachs der Herrschaft`, `Miniatur der Herrschaft`, `Kristall der Herrschaft`, `Wurzel des Blutes`];
/** 1.160: Lernkosten eines Rituals für diesen Helden mit Rechenweg; null, wenn das Buch keine nennt (Schamanen) */
function ritualLernAP(h, name) {
  let k = ritualVon(name),
    voll = RITUAL_AP[k?.n] ?? RITUAL_AP[String(name ?? ``).trim().replace(/\s*\([^)]*\)$/, ``)];
  if (voll == null) return null;
  // Festpreis statt Hälfte: Siegel der Ewigen Ruhe mit der SF Zauberzeichen (WdZ S. 147)
  if (k?.n === `Siegel der Ewigen Ruhe` && h.sf?.Zauberzeichen) voll = 100;
  let n = String(name).trim().toLowerCase(),
    beg = Object.entries(h.vn ?? {}).some(([x, v]) => x.startsWith(`Begabung für [Ritual]`) && String(v?.ziel ?? ``).trim() && n.startsWith(String(v.ziel).trim().toLowerCase())),
    verb = herkunftVorgaben(h).sonst.some((x) => /verbilligt/i.test(x.t) && x.t.toLowerCase().includes(n)),
    [sf, mk] = RITUAL_HALB[k?.n] ?? [],
    halb = sf && Object.entries({ ...(h.sf ?? {}), ...(h.vn ?? {}) }).some(([x, v]) => x.startsWith(sf) && (!mk || String(v?.ziel ?? ``).toLowerCase().includes(mk.toLowerCase()))),
    ap = voll, weg = [`${voll} AP`];
  halb && ((ap = Math.ceil(ap / 2)), weg.push(`${sf}${mk ? ` (${mk})` : ``}: halbe Kosten`));
  if (beg || verb) ((ap = Math.ceil(ap / 2)), weg.push(beg ? `Vorteil Begabung für dieses Ritual: halbe Kosten (WdH S. 248)` : `verbilligt durch die Herkunft: halbe Kosten`));
  // Elfenlieder sind Leit-Sonderfertigkeiten (WdH S. 76)
  else if (weltsicht(h) && k?.t !== `Elfenlied`) ((ap = Math.ceil(ap * 1.5)), weg.push(`Elfische Weltsicht: 150 % (WdH S. 76)`));
  // Schamanen der Ferkinas und Trollzacker lernen vier Druidenrituale; lehrt sie ein Druide, kosten sie das Doppelte (WdZ S. 165)
  let schamane = SCHAMANE_DRUIDE.includes(k?.n) && (h.profession === `Nuranshär` || (h.magie?.rk ?? []).some((r) => /ferkina|trollzack/i.test(r.name))) && !(h.magie?.rk ?? []).some((r) => /druid/i.test(r.name));
  return { ap, voll, weg, druide: schamane };
}
function sfAP(h, name) {
  let ap = sfDaten.get(name)?.ap ?? 0;
  // K49: Waffenspezialisierung kostet 20 × Aktivierungsfaktor des Kampftalents (WdS S. 76)
  if (!ap && name === `Waffenspezialisierung`) {
    let z = String(h.sf?.[name]?.ziel ?? ``),
      t = _n.get(z) ?? _n.get([...(h.kampf?.nk ?? []), ...(h.kampf?.fk ?? [])].find((w) => w.name === z)?.talent),
      n = [`A*`, `A`, `B`, `C`, `D`, `E`, `F`, `G`, `H`].indexOf(t?.spalte);
    n >= 0 && (ap = 4 * rn.aktivierung[n]);
  }
  if (!ap && /^Merkmalskenntnis/.test(name)) ap = merkmalAP(h.sf?.[name]?.ziel);
  // 1.159: Zauberzeichen – je TaP Malen/Zeichnen über 10 ein AP weniger, dazu Gedächtnis und Akademie (SRD S. 61)
  if (istZeichenSF(name)) {
    /Gehörnte/.test(name) && h.sf?.[`Bann- und Schutzkreis gegen Niedere Dämonen`] && (ap = 50);
    ap = Math.max(0, ap - Math.max(0, (h.talente?.[`Malen/Zeichnen`]?.taw ?? 0) - 10));
    ap = Math.ceil(ap * (h.vn?.[`Eidetisches Gedächtnis`] ? 0.5 : h.vn?.[`Gutes Gedächtnis`] ? 0.75 : 1) * (h.vn?.[`Akademische Ausbildung (Magier)`] ? 0.75 : 1));
  }
  // 1.166: Kulturkunde halb so teuer mit Sozialer Anpassungsfähigkeit oder Nandusgefälligem Wissen, 40 AP mit beidem (WdS)
  if (name === `Kulturkunde`) {
    let n = [h.vn?.[`Soziale Anpassungsfähigkeit`], h.sf?.[`Nandusgefälliges Wissen`]].filter(Boolean).length;
    if (n) return n === 2 ? 40 : Math.ceil(ap / 2);
  }
  return sfVerbilligt(h, name) ? Math.ceil(ap / 2) : leitSF(h, name) ? ap : Math.ceil(ap * 1.5);
}
/** 1.160: Was für eine SF bezahlt ist: der gebuchte Betrag, sonst der frühere Preis ohne den Aufschlag der Elfischen Weltsicht */
function sfBezahlt(h, name) {
  let x = h.sf?.[name];
  if (x?.gez !== void 0) return x.gez;
  if (/^Merkmalskenntnis/.test(name)) return 0;
  if (istZeichenSF(name)) return sfDaten.get(name)?.ap ?? 0;
  return weltsicht(h) ? sfAP({ ...h, vn: { ...h.vn, 'Elfische Weltsicht': void 0 } }, name) : sfAP(h, name);
}
/** Preis einer SF in der Erschaffung; nach dem Wiederöffnen zählt für schon Gebuchtes der gebuchte Betrag */
const sfErsPreis = (h, name) => (h.sf[name]?.gez > 0 || (h.ers?.gebucht && h.sf[name]?.gez === 0) ? h.sf[name].gez : sfAP(h, name));
/** Erschaffung wieder öffnen: festhalten, was gebucht ist, damit nichts doppelt zählt */
function ersOeffnen(h) {
  for (let [n, x] of Object.entries(h.sf)) x?.bez === `AP` && (x.gez = sfBezahlt(h, n));
  // eingelesene Helden: die AP vom Bogen enthalten die Start-AP schon; nur ohne AP-Angabe kommen sie beim Abschluss dazu
  h.ers.gebucht = { n: h.ers.gebucht?.n ?? (h.ers.imp && !(h.ap.gesamt > 0) ? 0 : Ks(berechneWerte(h), h)), r: Vs(h).ap };
  h.ers.fertig = !1;
  h.ers.schritt = 2;
}
function Vs(e) {
  let t = 0,
    n = 0;
  for (let [r, i] of Object.entries(e.sf)) {
    let a = i.bez === `AP` ? sfErsPreis(e, r) : sfAP(e, r);
    i.bez === `GP` ? (t += Math.ceil(a / 50)) : i.bez === `AP` && (n += a);
  }
  return {
    gp: t,
    ap: n,
  };
}
// 1.93: Zweite Profession (WdH S. 248 Breitgefächerte Bildung, S. 257 Veteran; „frei“ = Hausregel mit Werten von Hand)
var PROF2_ARTEN = { breit: `Breitgefächerte Bildung`, veteran: `Veteran`, frei: `Frei (Hausregel)` };
function prof2Werte(h) {
  let p = h?.prof2;
  if (!p?.art) return { gp: 0, ap: 0, akt: 5 };
  if (p.art === `frei`) return { gp: Number(p.gp) || 0, ap: Number(p.ap) || 0, akt: 5 };
  let basis = professionGP(p.art === `veteran` ? p.name || h.profession : p.name),
    plus = p.art === `breit` ? 7 : 3;
  return { gp: basis + plus, ap: (basis + plus) * 50, akt: 8 };
}
/** 1.159: halbe Boni der zweiten Profession auf LeP, AuP, MR und INI (WdH S. 248, 257). `auto` setzt die Wahl in der App; ältere Helden behalten ihre Handeinträge. */
function prof2Boni(h) {
  let p = h?.prof2,
    d = p?.auto && p.art !== `frei` ? professionDaten.get(p.art === `veteran` ? p.name || h.profession : p.name) : null,
    halb = (k) => (d ? runden((d[k] ?? 0) / 2) : 0);
  // MR der Zauberer und Geweihten stammt aus Voll-/Halbzauberer bzw. Geweiht und zählt nicht doppelt
  return { lep: halb(`lep`), aup: halb(`aup`), mr: d?.typ ? 0 : halb(`mr`), ini: halb(`ini`) };
}
/** Vorgaben der zweiten Profession: automatische Vor-/Nachteile, ihre SF verbilligt (WdH S. 248, 257) */
function prof2Vorgaben(h) {
  let p = h?.prof2;
  if (!p?.auto || p.art === `frei`) return null;
  let v = professionVorgaben(p.art === `veteran` ? p.name || h.profession : p.name);
  if (!v) return null;
  let erst = professionVorgaben(h.profession),
    sfVerb = [...(v.sf ?? []), ...(v.sfWahl ?? []).flat(), ...(v.sfVerb ?? [])].filter(([n]) => !(erst?.sf ?? []).some(([m]) => m === n)).map(([n, z]) => [n, z ?? null]);
  return p.art === `veteran` ? { sfVerb } : { vn: v.vn, wahl: v.wahl, sfVerb };
}
// --- 1.159: Startzauber nach Punkten (Elfen, Kristallomanten; WdH S. 163–166, 173) ---
// 1.160: Elfen wählen zweimal, für die Kultur (Topf `k`) und für die Profession (Topf `p`)
const KAUF_FELDER = { p: [`kauf`, `kaufHaus`, `kaufLeit`], k: [`kaufK`, `kaufKHaus`, `kaufKLeit`] };
function zauberKaufVon(h, topf = `p`) {
  let kultur = ZAUBERKAUF_KULTUR[h?.kultur], kv = kulturVariante(h);
  if (kultur && (kv?.zauber || kv?.zauberVon)) kultur = { ...kultur, liste: [...new Set([...kultur.liste, ...(kv.zauber ?? []), ...(ZAUBERKAUF_KULTUR[kv.zauberVon]?.liste ?? [])])] };
  if (topf === `k`) return kultur && (h.vn?.Vollzauberer || h.vn?.Halbzauberer) ? { ...kultur, elf: 1 } : null;
  let k = ZAUBERKAUF[ZAUBERKAUF_PROF[h?.profession] ?? h?.profession],
    v = ZAUBERKAUF_VARIANTE[h?.profession];
  // Elfen aus einer Siedlung ohne elfische oder magische Profession: 60 Punkte aus der Liste der Siedlung (WdH S. 77)
  if (!k) return topf === `p` && h?.kultur === `Elfische Siedlung` && h.profession && h.profession !== `Wanderer` && !professionDaten.get(h.profession)?.typ && zauberKaufVon(h, `k`) ? { ...zauberKaufVon(h, `k`), max: 10, punkte: 60, haus: 4, leit: 0, siedlung: 1 } : null;
  return v ? { ...k, liste: [...k.liste, ...v.filter((n) => !ZAUBERKAUF_ELFEN.includes(n) && !k.liste.includes(n))], emp: [...new Set([...k.emp, ...v])] } : k;
}
function zauberKaufListe(h, topf = `p`) {
  let k = zauberKaufVon(h, topf),
    volk = `${h.kultur} ${h.rasse} ${h.profession}`,
    nur = { "Leib des Eises": /firn|schnee/i, "Pfeil des Eises": /firn|schnee/i, Firnlauf: /firn|schnee/i, Wipfellauf: /wald|wipfel/i, "Weiße Mähn' und gold'ner Huf": k?.punkte === 80 ? /steppe/i : /steppe|aue/i };
  if (topf === `k` || k?.siedlung) return [...(k?.liste ?? [])].sort((a, b) => a.localeCompare(b));
  return k ? [...(k.elf ? ZAUBERKAUF_ELFEN : []), ...k.liste].filter((n) => !nur[n] || !k.elf || nur[n].test(volk)).sort((a, b) => a.localeCompare(b)) : [];
}
const kaufKategorie = (n, haus) => Math.max(1, [`A`, `B`, `C`, `D`, `E`].indexOf(ZAUBERKAUF_SPALTE[n] ?? zauberDaten.get(n)?.spalte) + 1 - (haus ? 1 : 0));
function zauberKaufStand(h, topf = `p`) {
  let k = zauberKaufVon(h, topf),
    [f, fH, fL] = KAUF_FELDER[topf],
    l = Object.entries(h.zauber ?? {}).filter(([, z]) => z?.[f] != null).map(([n, z]) => ({ n, w: z[f], haus: !!z[fH], leit: !!z[fL], kosten: (z[f] + 1) * kaufKategorie(n, z[fH]) })),
    summe = l.reduce((a, x) => a + x.kosten, 0),
    haus = l.filter((x) => x.haus).length,
    leit = l.filter((x) => x.leit).length,
    wo = topf === `k` ? `Startzauber der Kultur` : `Startzauber`,
    fehler = !k ? [] : [
      summe > k.punkte && `${wo}: ${summe} von ${k.punkte} Punkten vergeben`,
      l.length > k.max && `${wo}: höchstens ${k.max} Zauber (${l.length} gewählt)`,
      haus > k.haus && `${wo}: höchstens ${k.haus} Hauszauber (${haus} gewählt)`,
      leit > (k.leit ?? 0) && `${wo}: höchstens ${k.leit ?? 0} weitere Leitzauber (${leit} gewählt)`,
      !k.elf && l.length > 0 && !l.some((x) => x.haus && /^(Arcanovi|Applicatus)/.test(x.n)) && `Startzauber: Arcanovi oder Applicatus muss ein Hauszauber sein`,
    ].filter(Boolean);
  return { k, l, summe, haus, leit, fehler };
}
/** Startwert setzen (null = abwählen); spätere Steigerungen bleiben erhalten */
function zauberKaufen(h, n, w, haus = !1, topf = `p`, leit = !1) {
  let z = h.zauber[n],
    [f, fH, fL] = KAUF_FELDER[topf],
    alt = z?.[f] ?? 0,
    hausRest = () => !!(z?.[KAUF_FELDER[topf === `p` ? `k` : `p`][1]]);
  if (w === null) {
    if (!z) return;
    let rest = (z.zfw ?? 0) - alt;
    if (rest > 0 || z.ueb || z[KAUF_FELDER[topf === `p` ? `k` : `p`][0]] != null) Object.assign(z, { zfw: Math.max(0, rest), pk: Math.max(0, (z.pk ?? 0) - alt), hauszauber: hausRest() });
    else delete h.zauber[n];
    return void (h.zauber[n] && (delete z[f], delete z[fH], delete z[fL]));
  }
  h.zauber[n] = { ...(z ?? {}), zfw: Math.max(0, (z?.zfw ?? 0) - alt) + w, pk: Math.max(0, (z?.pk ?? 0) - alt) + w, [f]: w, [fH]: haus, [fL]: leit && !haus, hauszauber: haus || hausRest() };
}
var prof2Text = (h) => (h?.prof2?.art ? [h.prof2.art === `veteran` ? `Veteran` : h.prof2.name, h.prof2.art === `frei` ? `Hausregel` : PROF2_ARTEN[h.prof2.art]].filter(Boolean).join(` · `) : ``),
  profMitBeruf = (h) => (handwerkWahl(h)?.beruf ? `${h.profession} (${h.ers.handwerk.beruf})` : h?.profession),
  professionMitZweiter = (h) => (h?.prof2?.art ? `${profMitBeruf(h)}${h.prof2.art === `veteran` ? ` (Veteran)` : h.prof2.name ? ` / ${h.prof2.name}` : ``}` : profMitBeruf(h));
var Ks = (e, h) => (e.startwert.KL + e.startwert.IN) * 20 + prof2Werte(h).ap,
  qs = (e, t) => Ks(t, e) - e.ap.ausgegeben - Vs(e).ap,
  Js = (e, t) => (e.ers.fertig ? t.apFrei : qs(e, t));

export {
  effektFlag,
  effektX2,
  gegenstandWirkungen,
  effektHalb,
  effekteNachfuehren,
  professionTalente,
  professionTalenteAnwenden,
  handwerkWahl,
  handwerkAnwenden,
  berufVoraussetzung,
  dschinnAnwenden,
  RITUAL_NAMEN,
  sonstZuordnen,
  natuerlicheWaffen,
  natRSAusVN,
  PROFESSION_VORGABEN,
  professionGP,
  professionVorgaben,
  herkunftVorgaben,
  rkpAnwenden,
  rkpSchluessel,
  sfAP,
  merkmalAP,
  merkmalPasst,
  sfVerbilligt,
  EFFEKT_WERTE,
  effektListe,
  effektSumme,
  effektZeilen,
  PROF_WEG,
  Nt,
  Pt,
  Ft,
  It,
  Lt,
  Rt,
  zt,
  Bt,
  Vt,
  Ht,
  Ut,
  Wt,
  Gt,
  EIGENSCHAFTEN,
  EIG_NAMEN,
  TALENTE,
  Yt,
  Xt,
  Zt,
  Qt,
  $t,
  en,
  tn,
  nn,
  rn,
  OPT_REGELN,
  on,
  sn,
  cn,
  talentDaten,
  zauberDaten,
  liturgieDaten,
  vnDaten,
  sfDaten,
  rassenDaten,
  hn,
  professionDaten,
  _n,
  vn,
  ZONEN,
  ZONEN_INFO,
  xn,
  Sn,
  Cn,
  wn,
  Tn,
  En,
  RUESTUNG_ZONEN,
  On,
  kn,
  An,
  jn,
  Mn,
  Nn,
  Pn,
  Fn,
  ruestungWerte,
  Ln,
  Rn,
  zn,
  Bn,
  Vn,
  Hn,
  Un,
  Wn,
  Gn,
  Kn,
  qn,
  Jn,
  Yn,
  Xn,
  Zn,
  Qn,
  $n,
  er,
  tr,
  regelAn,
  P,
  vnWirkungS,
  vnWirkung,
  vnEigMalus,
  runden,
  awBoni,
  rrL,
  WZ,
  wzAktiv,
  wzListe,
  wzText,
  eigModListe,
  berechneWerte,
  effektiveBE,
  or,
  Vs,
  PROF2_ARTEN,
  prof2Werte,
  prof2Text,
  basiswertPosten,
  istZeichenSF,
  prof2Boni,
  zauberKaufVon,
  ritualLernAP,
  sfBezahlt,
  sfErsPreis,
  ersOeffnen, kulturVarianten, kulturGewaehlt, kulturOffen, kulturWaehlen, kulturVariante, weltlichMoeglich, weltlich, kulturVon, kulturName, kulturZeilen, zeilenDazu, elfProfessionen, istWanderer, professionName,
  weltsicht,
  leitWahl,
  leitStatus,
  leitAufschlag,
  leitSF,
  zauberKaufListe,
  zauberKaufStand,
  zauberKaufen,
  kaufKategorie,
  professionMitZweiter,
  Ks,
  qs,
  Js,
};
