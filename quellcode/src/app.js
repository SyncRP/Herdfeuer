import { nd as belohnungAnwenden } from './seiten/party.js';
import { geldBuendeln } from './kern/geld.js';
import { gefuehrteWaffe } from './seiten/kampf.js';
import { partyRegel } from './seiten/gegnerkampf.js';
import { effektArt, effektGrund, zustandGrund } from './kern/zustand.js';
import * as tierKern from './kern/tierausbildung.js';
import { abgleichOffen, importAbgleich } from './kern/importabgleich.js';
import { ersatzFuer } from './kern/ableiten.js';
import { ERSATZ_TALENTE } from './daten/ersatztalente.js';
import { niederreitTP, reitet, rossSperre } from './kern/reiter.js';
import { anz } from './kern/text.js';
import { KopfKnopf, SeitenKopf } from './seiten/bausteine.js';
import { WurfKopfKnopf } from './seiten/notizen.js';
import { kartenAbgleich, kartenOnline, karteVergessen } from './seiten/kartenwerk.js';
const __APP_VERSION__ = `1.15.1`;
// Spieldaten (seit 1.94 in src/daten/)
import { Ro } from './seiten/held.js';
import { elementHeld } from './kern/gegner.js';
import { eisBF } from './kern/manoever.js';
import {
  regelFolgen, spurenLoeschen } from './seiten/party.js';
import { KalenderWache } from './seiten/einmal.js';
import { eineHand, reiterMods, reiterSperre } from "./kern/reiter.js";
import { META, metaWert } from "./seiten/metatalente.js";
import { Lo, Ns, nc } from "./seiten/held.js";
import { schnellSchritt } from "./seiten/status.js";
import { Or, HeilkundeFolge } from './seiten/bausteine.js';
import { Zeichen, mz } from './zeichen.js';
import { VN_PROBEN } from './daten/vnproben.js';
import { schutzgeist } from './kern/schutzgeist.js';
import { SchutzgeistBlock, ZauberHalten, ZauberUnterbrechen } from './seiten/zauberhilfe.js';
import { beschwoerungZahlen, bindbar, bundsaenger, dienstKosten, druidenrache, nachtBindung, ottaBeginnen, racheZurueck, skelettKosten } from './kern/beschwoerung.js';
import { blutErlaubt, blutRitual, blutVorrat, blutZahlen, istBeschwoerung } from './kern/blutmagie.js';
import { ZIEL_STUFEN, folgeZuschlag, istMetall, kraftkontrolleMoeglich, metallMalus, zauberRep } from './kern/repraesentation.js';
import { mehrereWort, mehrereEins, mehrereFrage, kostenMehrere, festeKosten, katalogDauer, kostenAuswerten, kostenOhneErfolg, kostenRep } from './kern/magie.js';
import { waffenlosFolge } from './kern/kampf.js';
import { trefferAuf as trefferAufKern } from './kern/gegner.js';
import { impEigSetzen } from './seiten/einlesen.js';
import { impFormular } from './seiten/bogenlesen.js';
import {
  sitzungsEreignisse, impLeer } from './seiten/meister.js';
import { ODUN } from './daten/odun.js';
import { RITUALE, ritualVon, ritualKosten } from './daten/rituale.js';
import { ZAUBER_VARIANTEN } from './daten/zaubervarianten.js';
import { EFFEKT_KATALOG } from './daten/effektkatalog.js';
import { PROF_FIX, PROF_GRUPPE, PROFESSION_DATEN } from './daten/professionen.js';
import { TALENT_DATEN, SPEZ_WDS } from './daten/talente.js';
import { ZAUBER_DATEN } from './daten/zauber.js';
import { LITURGIE_DATEN } from './daten/liturgien.js';
import { VORTEIL_DATEN } from './daten/vorteile.js';
import { SF_DATEN } from './daten/sonderfertigkeiten.js';
import { RASSEN_DATEN, KULTUR_DATEN } from './daten/herkunft.js';
import { REGEL_DATEN } from './daten/regeln.js';
import { GOETTER_DATEN } from './daten/goetter.js';
import { ZONEN_KOORD } from './daten/figuren.js';
import { ARSENAL_DATEN } from './daten/arsenal.js';
import { SCHIRM } from './daten/meisterschirm.js';
import { WESEN } from './daten/bestiarium.js';
// Rechenkern (seit 1.93.3 in src/kern/)
import * as gegnerKern from './kern/gegner.js';
import { ErledigtWache, GeraetWache, gegnerAendern, fremdesGeraet, geraetMelden, istErledigt } from './seiten/einmal.js';
import { KartenEntfernung } from './seiten/kartenwerk.js';
import { ZielWahl, hilfsZiel, kampfGegner, kampfZiel, weitereZiele, angriffMelden, gegnerMR, zielFrisch, zielGegner, zielOffen } from './seiten/heldangriff.js';
const { OHNE_SCHADEN_AM_ZIEL, ZAUBER_HINWEIS, zauberAufGegner, zauberFolgen } = gegnerKern;
import * as aktionenKern from './kern/aktionen.js';
import { handlungBuchen, imKampf, misslungenAktionen, wirkungVormerken, zauberAktionen } from './kern/aktionen.js';
import { orientieren } from './kern/kampf.js';
import { ZAUBERZEICHEN, zeichenSF } from './daten/zauberzeichen.js';
import { gegnerZauberWerte, gegnerZauberWirkung } from './seiten/gegnerkampf.js';
import { zeichenDauer, zeichenKomplex, zeichenText, zeichenVon } from './kern/zauberzeichen.js';
import { fuellFelder } from './seiten/kartenwerk.js';
import { kulturVarianten, kulturOffen, kulturWaehlen, kulturName, professionName, kulturVon, kulturZeilen, istWanderer, basiswertPosten, leitAufschlag, leitStatus, leitWahl, leitSF, ritualLernAP, sfBezahlt, ersOeffnen, merkmalAP, merkmalPasst, prof2Boni, zauberKaufen, zauberKaufStand, zauberKaufListe } from './kern/werte.js';
import { Ls as sfKauf, sfZielSetzen } from './seiten/held.js';
import { KampfAbfragen, iniFehlt } from './seiten/gegnerkampf.js';
import * as beglKern from './seiten/begleiterkampf.js';
const { BegleiterIniWache, BegleiterWurf } = beglKern;
import {
  $t,
  An,
  Bn,
  Cn,
  EIGENSCHAFTEN,
  EIG_NAMEN,
  En,
  Fn,
  Gn,
  Hn,
  Js,
  Kn,
  Ks,
  Ln,
  Mn,
  Nn,
  OPT_REGELN,
  P,
  Pn,
  Qt,
  RUESTUNG_ZONEN,
  Rn,
  Sn,
  TALENTE,
  Tn,
  Un,
  Vn,
  Vs,
  Wn,
  Xn,
  Xt,
  Yt,
  ZONEN,
  ZONEN_INFO,
  Zn,
  Zt,
  _n,
  awBoni,
  berechneWerte,
  effektiveBE,
  eigModListe,
  en,
  hn,
  jn,
  kn,
  liturgieDaten,
  nn,
  on,
  or,
  prof2Werte,
  professionDaten,
  professionMitZweiter,
  qs,
  rassenDaten,
  regelAn,
  rn,
  rrL,
  ruestungWerte,
  runden,
  sfDaten,
  talentDaten,
  tn,
  tr,
  vnDaten,
  vnWirkung,
  vnWirkungS,
  wn,
  wzAktiv,
  wzText,
  xn,
  zauberDaten,
  rkpAnwenden,
  herkunftVorgaben,
  sfAP,
  effektListe,
  professionGP,
  professionVorgaben,
  natRSAusVN,
  dschinnAnwenden,
  effekteNachfuehren,
  berufVoraussetzung,
  handwerkAnwenden,
  handwerkWahl,
} from './kern/werte.js';
import {
  Ai,
  Ci,
  Di,
  Fi,
  Gr,
  Ii,
  J,
  Jr,
  Kr,
  Li,
  Mi,
  Pi,
  Ri,
  Wr,
  Xr,
  Yr,
  _i,
  ai,
  atemHolen,
  bi,
  bruchTest,
  ci,
  di,
  ei,
  fi,
  hi,
  ii,
  li,
  mi,
  neueKampfrunde,
  rundeFolgen,
  lageUebernehmen,
  lageLoesen,
  ni,
  oi,
  pi,
  q,
  qr,
  si,
  ti,
  ui,
  wmPunkte,
  wmVoraussetzungen,
  fkReichweiten,
  fkEntfIndex,
  fkSchritt,
  kartenFk,
  fkLadezeit,
} from './kern/kampf.js';
import {
  $i,
  Bi,
  Gi,
  Hi,
  Ji,
  Ki,
  Qi,
  Ui,
  Vi,
  Wi,
  Xi,
  Yi,
  Zi,
  aa,
  ca,
  ea,
  ia,
  na,
  qi,
} from './kern/liturgie.js';
import {
  MEISTERHAND,
  vnTeilen,
  Ca,
  RechenSchritte,
  Sa,
  Y,
  ba,
  da,
  eigeneReps,
  eigenschaftsProbe,
  fa,
  fremdRep,
  la,
  leitEig,
  mitVorzeichen,
  pa,
  sfBoni,
  xa,
  wuerfelHorcher,
} from './kern/proben.js';
import {
  $a,
  Aa,
  Ba,
  Ga,
  Ha,
  Ia,
  Ka,
  La,
  Na,
  Oa,
  Pa,
  Qa,
  Ta,
  Ua,
  Va,
  Wa,
  Xa,
  Ya,
  Za,
  co,
  eo,
  io,
  ja,
  ka,
  no,
  qa,
  wa,
  za,
  katalogEffekt,
} from './kern/magie.js';
import {
  BEGLEITER_ARTEN,
  WESEN_ART,
  WUNDREGELN,
  begleiterAusWesen,
  begleiterLeer,
  gegnerIniWurf,
  gegnerSchwellen,
  gegnerTrefferWunden,
  gegnerWunden,
  wesenIni,
  wesenKo,
  wesenKurz,
  wesenRs,
  wesenWs,
  wesenWundregel,
  wesenZahl,
  wesenZuGegner,
  wundregelText,
} from './kern/wesen.js';
// Oberfläche nach Seiten (seit 1.93.4 in src/seiten/)
import {
  G,
  ModWahl,
  SchalterFeld,
  Sheet,
  WurfErgebnis,
  Zaehler,
  initiativeWurf,
  gi as kampfProbeI,
  vi as schadenWurfI,
  kampftalentWerte,
  nahkampfWerte,
  po,
  probe3W20,
  spaetBegabung,
  ta,
  talentProbe,
  va,
  vo,
  wurfArt,
  ya,
  yi,
  yo,
  InfoI,
  zauberVariante,
  Fa,
  Ja,
  Ra,
  to,
  istIkosaeder,
  VNWahl,
  wirkungDauer,
  schadenSymbol,
} from './seiten/bausteine.js';
import {
  Do,
  Fo,
  Io,
  Jo,
  Po,
  hc,
  heldKlasse,
  heldPortrait,
  katalogZahl,
  oc,
  trankAusName,
  trankTrinken,
  wuerfelFormel,
  Gs,
  zs,
  Qs,
  Zs,
  rc,
} from './seiten/held.js';
import {
  AvatarMitStatus,
  StatusSeite,
  Yc,
  ausgeblendeteBereiche,
  favIst,
  favUmschalten,
  il,
  nutzZaehlen,
  odunEffekt,
} from './seiten/status.js';
import {
  Cl,
  Sl,
  spezKosten,
} from './seiten/talente.js';
import {
  KampfSeite,
  KampfrundenAbgleich,
  KampfRuf,
  Wl,
  mantelWerfen,
} from './seiten/kampf.js';
import {
  Hd,
  MeisterPost,
  RegelnAbgleich,
  Spieltisch,
  Uf,
  VerdecktSchalter,
  Wd,
  ZugBanner,
  anfrageSfListe,
  anfrageWuerfeln,
  fd,
  gegnerEffektiv,
  gegnerTreffer,
  heldDetails,
  kampfReihe,
  kf,
  lfAktiv,
  meineUid,
  meisterKennungSichern,
  partyGleich,
  partyListeSpeichern,
  partyAbgleich,
  partyRausNachholen,
  partyNorm,
  partyStatus,
  regelAnwenden,
  regelDiff,
  sd,
  wd,
  wuerfeKuerzen,
  wurfTeilen,
  zugNaechster,
  zugWar,
  ReiterReihenfolge,
  spaltenAnteil,
  useBreit,
  ZweiSpalten,
  geteilt,
} from './seiten/party.js';
import {
  HeldLoeschenDialog,
  SchnellMagie,
  heldEmpfangen,
  impKat,
  impNorm,
  klangDateiSzene,
  klangTrommel,
  nscErzeugen,
} from './seiten/meister.js';
import {
  hexAbstand,
  hexAusPunkt,
  hexEcken,
  hexMitte,
  nHelden,
  zugEcke,
} from './seiten/karte.js';
import {
  ImportNachfrage,
  ImportAbgleich,
  heldAusImport,
  heldStarten,
  impTabellen,
  impText,
  impWerteAngleichen,
  impXml,
  importOffen,
} from './seiten/einlesen.js';
import {
  KontoZeile,
  Rf,
  StartSeite,
  StartWahl,
  sichtbareBilder,
} from './seiten/start.js';
import {
  BildBubble,
} from './seiten/bilder.js';
import {
  Cp,
  Pp,
  farbschemaSetzen,
  leisteLaden,
  mp,
  op,
  zusatzSichtenLaden,
} from './seiten/konto.js';
import {
  Einstellungen,
  NotizKnopf,
  NotizSeite,
  Schublade,
  ZusatzSicht,
  nm,
} from './seiten/einstellungen.js';
import {
  Dm,
  Wurzel,
  notizBereinigen,
  notizTextZuHtml,
  pm,
  xm,
} from './seiten/notizen.js';
import {
  mindestwerteSetzen,
} from './seiten/erschaffung.js';
import { HANDWERK_BERUFE } from './daten/handwerker.js';
import { BLUTGEISTER } from './daten/blutgeist.js';
import { analyseMods, analyseSchritt, geistAufnehmen, geistKontrolle, geistKraft, geistVerlassen, grosseMeditation, stufen } from './seiten/magiewerk.js';
import { falleEntschaerfen, falleForamen, falleOhneProbe, falleReaktion, falleSuchen, fallenLicht } from './seiten/fallen.js';
// 1.21: Fehlerprotokoll – sammelt Abstürze lokal, damit sie gemeldet werden können
var FEHLER_KEY = `dsa41.fehler`;
function fehlerMerken(e, t) {
  try {
    let n = JSON.parse(localStorage.getItem(FEHLER_KEY) || `[]`);
    (n.unshift({
      t: Date.now(),
      v: __APP_VERSION__,
      text: String(e?.message ?? e).slice(0, 400),
      stelle: String(e?.stack ?? t ?? ``).slice(0, 1200),
      seite: location.hash || location.pathname,
    }),
      localStorage.setItem(FEHLER_KEY, JSON.stringify(n.slice(0, 30))));
  } catch {}
}
// 1.169: Fehler aus alten Fassungen verschwinden nach zwei Wochen von selbst
try {
  let l = JSON.parse(localStorage.getItem(FEHLER_KEY) || `[]`), neu = l.filter((x) => Date.now() - x.t < 12096e5);
  neu.length < l.length && localStorage.setItem(FEHLER_KEY, JSON.stringify(neu));
} catch {}
(addEventListener(`error`, (e) =>
  /ResizeObserver loop/.test(e.message ?? ``) || fehlerMerken(e.error ?? e.message, `${e.filename}:${e.lineno}`),
),
  addEventListener(`unhandledrejection`, (e) => fehlerMerken(e.reason)));
const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      "./index.esm-C_51v86V.js",
      "./index.esm-CG8qPVFd.js",
      "./index.esm-5vVzf2Sx.js",
    ]),
) => i.map((i) => d[i]);
var e = Object.create,
  t = Object.defineProperty,
  n = Object.getOwnPropertyDescriptor,
  r = Object.getOwnPropertyNames,
  i = Object.getPrototypeOf,
  a = Object.prototype.hasOwnProperty,
  o = (e, t) => () => (
    t ||
      (e(
        (t = {
          exports: {},
        }).exports,
        t,
        t.exports,
      ),
      (e = null)),
    t.exports
  ),
  s = (e, i, o, s) => {
    if ((i && typeof i == `object`) || typeof i == `function`)
      for (let c of r(i))
        !a.call(e, c) &&
          c !== o &&
          ((s = n(i, c)),
          t(e, c, {
            get: s && s.get && !s.configurable ? s.get : () => i[c],
            enumerable: !s || s.enumerable,
          }));
    return e;
  },
  c = (n, r, o) => (
    (o = n == null ? {} : e(i(n))),
    s(
      r || !n || !n.__esModule || !a.call(n, `default`)
        ? t(o, `default`, {
            value: n,
            enumerable: !0,
          })
        : o,
      n,
    )
  );
(function () {
  let e = document.createElement(`link`).relList;
  if (e && e.supports && e.supports(`modulepreload`)) return;
  for (let e of document.querySelectorAll(`link[rel="modulepreload"]`)) n(e);
  new MutationObserver((e) => {
    for (let t of e)
      if (t.type === `childList`)
        for (let e of t.addedNodes)
          e.tagName === `LINK` && e.rel === `modulepreload` && n(e);
  }).observe(document, {
    childList: !0,
    subtree: !0,
  });
  function t(e) {
    let t = {};
    return (
      e.integrity && (t.integrity = e.integrity),
      e.referrerPolicy && (t.referrerPolicy = e.referrerPolicy),
      (t.credentials =
        e.crossOrigin === `use-credentials`
          ? `include`
          : e.crossOrigin === `anonymous`
            ? `omit`
            : `same-origin`),
      t
    );
  }
  function n(e) {
    if (e.ep) return;
    e.ep = !0;
    let n = t(e);
    fetch(e.href, n);
  }
})();
var l,
  u,
  d,
  f,
  p,
  m,
  h,
  g,
  _,
  v,
  y,
  b = Symbol.for(`pv`),
  x = {},
  S = [],
  C = /^m(i|n|o|s|text|space)$/,
  ee = Array.isArray,
  te = S.slice,
  w = Object.assign;
function T(e) {
  e && e.parentNode && e.remove();
}
function ne(e, t, n) {
  var r,
    i,
    a,
    o = {},
    s = arguments.length;
  for (a in t)
    a == `key`
      ? (r = t[a])
      : a == `ref` && typeof e != `function`
        ? (i = t[a])
        : (o[a] = t[a]);
  return (
    s > 2 && (o.children = s > 3 ? te.call(arguments, 2) : n),
    re(e, o, r, i, null)
  );
}
function re(e, t, n, r, i) {
  var a = {
    type: e,
    props: t,
    key: n,
    ref: r,
    __k: null,
    __: null,
    __b: 0,
    __e: null,
    __c: null,
    constructor: b,
    __v: i || ++u,
    __i: -1,
    __u: 0,
  };
  return (!i && l.vnode && l.vnode(a), a);
}
function Fragment(e) {
  return e.children;
}
function D(e, t) {
  ((this.props = e), (this.context = t), (this.__g = 0));
}
function ie(e, t) {
  if (t == null) return e.__ && ie(e.__, e.__i + 1);
  for (var n; t < e.__k.length; t++) if ((n = e.__k[t]) && n.__e) return n.__e;
  return typeof e.type != `function` || e.props.__P ? null : ie(e);
}
function ae(e) {
  var t,
    n = e.__v,
    r = n.__e,
    i = [],
    a = [],
    o = e.__P;
  o &&
    (((t = w(
      {
        constructor: b,
      },
      n,
    )).__v = n.__v + 1),
    l.vnode && l.vnode(t),
    he(
      o,
      t,
      n,
      e.__n,
      o.namespaceURI,
      32 & n.__u ? [r] : null,
      i,
      r || ie(n),
      32 & n.__u,
      a,
    ),
    (t.__v = n.__v),
    (t.__.__k[t.__i] = t),
    ve(i, t, a),
    (n.__ = n.__e = null),
    t.__e != r && oe(t));
}
function oe(e) {
  if ((e = e.__) && e.__c && !e.props.__P)
    return (
      (e.__e = null),
      e.__k.some(function (t) {
        return t && (e.__e = t.__e);
      }),
      oe(e)
    );
}
function se(e) {
  ((8 & e.__g || ((e.__g |= 8), f.push(e), m++)) && p == l.debounceRendering) ||
    ((p = l.debounceRendering) || queueMicrotask)(ce);
}
function ce() {
  try {
    for (var e, t = 1; f.length;)
      (f.length > t && f.sort(h),
        (e = f.shift()),
        (t = f.length),
        8 & e.__g && ae(e));
  } finally {
    (m = f.length) && (p || queueMicrotask)(ce);
  }
}
function le(e, t, n, r, i, a, o, s, c, l, u) {
  var d,
    f,
    p,
    m,
    h,
    g,
    _ = r.__k || S,
    v = t.length;
  for (c = ue(n, t, _, c, v), d = 0; d < v; d++)
    (p = n.__k[d]) != null &&
      ((f = (~p.__i && _[p.__i]) || x),
      (p.__i = d),
      (g = he(e, p, f, i, a, o, s, c, l, u)),
      (m = p.__e),
      (f.ref != p.ref || 8 & f.__u) &&
        (f.ref && be(f.ref, null, p, f), p.ref && u.push(p.ref, p.__c || m, p)),
      (h ||= m),
      4 & p.__u
        ? ((c = O(p, c, e, !f.__v)), f.__e && (f.__e = null))
        : typeof p.type == `function` && g !== void 0
          ? (c = g)
          : m && (c = m.nextSibling),
      (p.__u &= -21));
  return ((n.__e = h), c);
}
function ue(e, t, n, r, i) {
  var a,
    o,
    s,
    c,
    l,
    u,
    d,
    f,
    p,
    m = n.length,
    h = m,
    g = 0,
    _ = 0,
    v = (e.__k = Array(i));
  for (a = 0; a < i; a++)
    (o = t[a]) != null && typeof o != `boolean` && typeof o != `function`
      ? (typeof o != `object` || o.constructor === String
          ? (o = v[a] = re(null, o))
          : ee(o)
            ? (o = v[a] =
                re(Fragment, {
                  children: o,
                }))
            : o.constructor === b && o.__b
              ? (o = v[a] = re(o.type, o.props, o.key, o.ref, o.__v))
              : (v[a] = o),
        (c = a + g),
        (o.__ = e),
        (o.__b = e.__b + 1),
        (s = null),
        ~(l = o.__i = de(o, n, c, h)) && (h--, (s = n[l]) && (s.__u |= 2)),
        s && s.__v
          ? ((o.__u |= 16),
            l == c - 1
              ? g--
              : l == c + 1
                ? g++
                : l != c && (l > c ? g-- : g++, (_ = 1)))
          : (~l || (i > m ? g-- : i < m && g++),
            typeof o.type != `function` && (o.__u |= 4)))
      : (v[a] = null);
  if (_) {
    for (u = [], d = [], a = 0; a < i; a++)
      if ((o = v[a]) && 16 & o.__u) {
        for (g = 0, f = u.length; g < f;)
          u[(p = (g + f) >> 1)] < o.__i ? (g = p + 1) : (f = p);
        ((u[g] = o.__i), (d[a] = g + 1));
      }
    for (g = u.length; a--;) d[a] && (d[a] == g ? g-- : (v[a].__u |= 4));
  }
  if (h)
    for (a = 0; a < m; a++)
      !(s = n[a]) || 2 & s.__u || (s.__e == r && (r = ie(s)), xe(s, s));
  return r;
}
function O(e, t, n, r) {
  var i, a, o, s;
  if (typeof e.type == `function`) {
    if (e.props.__P) return t;
    if ((i = e.__k))
      for (a = 0; a < i.length; a++)
        i[a] && ((i[a].__ = e), (t = O(i[a], t, n, !1)));
    return t;
  }
  for (
    t && !t.parentNode && (t = ie(e)) && !t.parentNode && (t = null),
      o = e.__e,
      s = t;
    s && s.nodeType == 8;
  )
    s = s.nextSibling;
  for (
    o != s &&
      (!r && n.moveBefore && o.parentNode
        ? n.moveBefore(o, t)
        : n.insertBefore(o, t || null)),
      t = o;
    (t &&= t.nextSibling) && t.nodeType == 8 && !t.data.startsWith(`$s`);
  );
  return t;
}
function de(e, t, n, r) {
  var i,
    a = e.key,
    o = e.type,
    s = t[n],
    c = s && !(2 & s.__u);
  if ((s === null && a == null) || (c && a == s.key && o == s.type)) return n;
  if (r > +!!c) {
    for (i = n - 1; i >= 0; i--)
      if ((s = t[i]) && !(2 & s.__u) && a == s.key && o == s.type) return i;
    for (i = n + 1; i < t.length; i++)
      if ((s = t[i]) && !(2 & s.__u) && a == s.key && o == s.type) return i;
  }
  return -1;
}
function fe(e, t, n) {
  ((n ??= ``), t[0] == `-` ? e.setProperty(t, n) : (e[t] = n));
}
function pe(e, t, n, r, i) {
  var a, o;
  if (t == `style`) {
    if (typeof n == `string`) e.style.cssText = n;
    else {
      if ((typeof r == `string` && (e.style.cssText = r = ``), r))
        for (t in r) (n && t in n) || fe(e.style, t);
      if (n) for (t in n) (r && n[t] == r[t]) || fe(e.style, t, n[t]);
    }
  } else if (t[0] == `o` && t[1] == `n`)
    (typeof n != `function` && (n = null),
      typeof r != `function` && (r = null),
      ((e.__e ||= {})[t] = n),
      (n && r) ||
        ((o = y[t] || (y[t] = me(t))),
        ((e.__a ||= {})[t] = v),
        (a = t != (t = t.replace(_, `$1`))),
        (t = t.slice(2))[0] < `a` && (t = t.toLowerCase()),
        n ? e.addEventListener(t, o, a) : e.removeEventListener(t, o, a)));
  else {
    if (i == `http://www.w3.org/2000/svg`)
      t = t.replace(/xlink(H|:h)/, `h`).replace(/sName$/, `s`);
    else if (
      t != `width` &&
      t != `height` &&
      t != `href` &&
      t != `list` &&
      t != `form` &&
      t != `tabIndex` &&
      t != `download` &&
      t != `rowSpan` &&
      t != `colSpan` &&
      t != `role` &&
      t != `popover` &&
      t in e
    )
      try {
        e[t] = n ?? ``;
        return;
      } catch {}
    if (typeof n == `function`) return;
    n == null || (!1 === n && t[4] != `-`)
      ? e.removeAttribute(t)
      : e.setAttribute(t, t == `popover` && n == 1 ? `` : n);
  }
}
function me(e) {
  return function (t) {
    var n = this.__e;
    if (n) {
      if (((n = n[e]), t[g] == null)) t[g] = v++;
      else if (t[g] < this.__a[e]) return;
      return n(l.event ? l.event(t) : t);
    }
  };
}
function he(e, t, n, r, i, a, o, s, c, u) {
  var d,
    f,
    p,
    m,
    h,
    g,
    _,
    v,
    y,
    x,
    C,
    te,
    ne,
    re,
    ae,
    oe,
    se,
    ce,
    ue = t.type;
  if (t.constructor !== b) return null;
  (128 & n.__u &&
    ((c = 32 & n.__u), (d = n.__c.__z)) &&
    ((t.__u |= c),
    (f = a = []),
    d.nodeType == 8 ? (s = ge(d, a)) : a.push(d),
    (s = a[0] || s)),
    (d = l.__b) && d(t));
  e: if (typeof ue == `function`) {
    p = o.length;
    try {
      if (
        ((v = t.props),
        (y = (d = ue.prototype) && d.render),
        (x = (d = ue.contextType) && r[d.__c]),
        (C = d ? (x ? x.props.value : d.__) : r),
        (m = n.__c)
          ? ((t.__c = m), 2 & m.__g && (m.__g |= 1))
          : (y
              ? (t.__c = m = new ue(v, C))
              : ((t.__c = m = new D(v, C)),
                (m.constructor = ue),
                (m.render = Se)),
            x && x.sub(m),
            m.state || (m.state = {}),
            (m.__n = r),
            (m.__g |= 8),
            (m.__h = []),
            (m.__k = [])),
        y &&
          (m.__s || (m.__s = m.state),
          ue.getDerivedStateFromProps &&
            (m.__s == m.state && (m.__s = w({}, m.__s)),
            w(m.__s, ue.getDerivedStateFromProps(v, m.__s)))),
        (h = m.props),
        (g = m.state),
        (m.__v = t),
        n.__c)
      ) {
        if (
          (v !== h &&
            y &&
            !ue.getDerivedStateFromProps &&
            m.componentWillReceiveProps &&
            m.componentWillReceiveProps(v, C),
          (t.__v == n.__v && !(8 & m.__g)) ||
            (!(4 & m.__g) &&
              m.shouldComponentUpdate &&
              !1 === m.shouldComponentUpdate(v, m.__s, C)))
        ) {
          (t.__v != n.__v && ((m.props = v), (m.state = m.__s), (m.__g &= -9)),
            (t.__e = n.__e),
            (t.__k = n.__k),
            t.__k.some(function (e) {
              e && (e.__ = t);
            }),
            S.push.apply(m.__h, m.__k),
            (m.__k = []),
            m.__h.length && o.push(m),
            (s = ie(n)));
          break e;
        }
        (m.componentWillUpdate && m.componentWillUpdate(v, m.__s, C),
          y &&
            m.componentDidUpdate &&
            m.__h.push(function () {
              m.componentDidUpdate(h, g, _);
            }));
      } else
        (y &&
          !ue.getDerivedStateFromProps &&
          m.componentWillMount &&
          m.componentWillMount(),
          y && m.componentDidMount && m.__h.push(m.componentDidMount));
      ((m.context = C),
        (m.props = v),
        (m.__P = e),
        (m.__g &= -5),
        (te = l.__r),
        (ne = y ? 25 : 0));
      do
        ((m.__g &= -9),
          te && te(t),
          (d = m.render(m.props, (m.state = m.__s), m.context)));
      while (8 & m.__g && ++ne < 25);
      (y && (S.push.apply(m.__h, m.__k), (m.__k = [])),
        (m.state = m.__s),
        m.getChildContext && (r = w({}, r, m.getChildContext())),
        y &&
          n.__c &&
          m.getSnapshotBeforeUpdate &&
          (_ = m.getSnapshotBeforeUpdate(h, g)),
        (re = d && d.type === Fragment && d.key == null ? d.props.children : d),
        v.__P &&
          ((d = s),
          (i = (e = v.__P).namespaceURI),
          (c = a = null),
          n.props &&
            n.props.__P != e &&
            (n.__k.some(function (e) {
              e && xe(e, e);
            }),
            (n.__k = null)),
          (s = n.__k ? ie(n, 0) : null)),
        (s = le(e, ee(re) ? re : [re], t, n, r, i, a, o, s, c, u)),
        v.__P && ((t.__e = null), (s = d)),
        (t.__u &= -161),
        f && f.some(T),
        m.__h.length && o.push(m),
        1 & m.__g && (m.__g &= -4));
    } catch (e) {
      if (((o.length = p), (t.__v = null), c || a)) {
        if (e && e.then) {
          if (((t.__u |= 128 | c), a)) {
            for (
              ~(se = a.indexOf(s || void 0)) || (se = a.length);
              (ce = a[se - 1]) && ce.nodeType == 8;
            )
              se--;
            for (; se < a.length; se++)
              if ((ce = a[se])) {
                if (((a[se] = null), ae)) {
                  if (ce == oe) break;
                } else {
                  if (ce.nodeType != 8) break;
                  ce.data.startsWith(`$s`) && (oe = ge((ae = ce)));
                }
              }
          }
          if (!ae) {
            for (; s && s.nodeType == 8 && s.nextSibling;) s = s.nextSibling;
            ae = s;
          }
          ((d = ge((ae = t.__c.__z || (t.__c.__z = ae))))
            ? ((t.__e = ae), (s = d))
            : (t.__e = s),
            (s &&= s.nextSibling));
        } else a && a.some(T);
      } else t.__e = n.__e;
      ((t.__k ||= n.__k || []), (e && e.then) || _e(t), l.__e(e, t, n));
    }
  } else s = t.__e = ye(n.__e, t, n, r, i, a, o, c, u, e);
  return ((d = l.diffed) && d(t), s);
}
function ge(e, t) {
  if (e && e.nodeType == 8 && e.data.startsWith(`$s`))
    for (var n = 1; (e = e.nextSibling);) {
      if (e.nodeType == 8) {
        if (e.data.startsWith(`$s`)) n++;
        else if (e.data.startsWith(`/$s`) && !--n) return e;
      }
      t && t.push(e);
    }
}
function _e(e) {
  e && (e.__c && (e.__c.__g |= 4), e.__k && e.__k.some(_e));
}
function ve(e, t, n) {
  for (var r = 0; r < n.length;) be(n[r++], n[r++], n[r++]);
  (l.__c && l.__c(t, e),
    e.some(function (t) {
      try {
        ((e = t.__h),
          (t.__h = []),
          e.some(function (e) {
            e.call(t);
          }));
      } catch (e) {
        l.__e(e, t.__v);
      }
    }));
}
function ye(e, t, n, r, i, a, o, s, c, u) {
  var d,
    f,
    p,
    m,
    h,
    g,
    _,
    v,
    y = n.props || x,
    b = t.props,
    S = t.type;
  if (
    (S == `svg`
      ? (i = `http://www.w3.org/2000/svg`)
      : S == `math`
        ? (i = `http://www.w3.org/1998/Math/MathML`)
        : (i ||= `http://www.w3.org/1999/xhtml`),
    a)
  ) {
    for (d = 0; d < a.length; d++)
      if ((h = a[d]) && (S ? h.localName == S : h.nodeType == 3)) {
        ((e = h), (a[d] = null));
        break;
      }
  }
  if (!e) {
    if (((v = u.ownerDocument || document), !S)) return v.createTextNode(b);
    ((e = v.createElementNS(i, S, b.is ? b : u)),
      (s &&= (l.__m && l.__m(t, a), !1)),
      (a = null));
  }
  if (S) {
    if (
      ((u = (S == `template` && e.content) || e),
      (a =
        S == `textarea` && b.defaultValue != null
          ? null
          : a && te.call(u.childNodes)),
      !s && a)
    )
      for (y = {}, d = 0; d < e.attributes.length; d++)
        y[(h = e.attributes[d]).name] = h.value;
    for (d in y)
      ((h = y[d]),
        d == `dangerouslySetInnerHTML`
          ? (p = h)
          : d == `children` ||
            d in b ||
            (d == `value` && `defaultValue` in b) ||
            (d == `checked` && `defaultChecked` in b) ||
            pe(e, d, null, h, i));
    for (d in b)
      ((h = b[d]),
        d == `children`
          ? (m = h)
          : d == `dangerouslySetInnerHTML`
            ? (f = h)
            : d == `value`
              ? (g = h)
              : d == `checked`
                ? (_ = h)
                : (s && typeof h != `function`) ||
                  y[d] === h ||
                  pe(e, d, h, y[d], i));
    (f
      ? (s ||
          (p && (f.__html == p.__html || f.__html == e.innerHTML)) ||
          (e.innerHTML = f.__html),
        (t.__k = []))
      : (p && (e.textContent = ``),
        (S == `foreignObject` ||
          (i == `http://www.w3.org/1998/Math/MathML` && C.test(S))) &&
          (i = `http://www.w3.org/1999/xhtml`),
        le(
          u,
          ee(m) ? m : [m],
          t,
          n,
          r,
          i,
          a,
          o,
          a ? a[0] : n.__k && ie(n, 0),
          s,
          c,
        ),
        a && a.some(T)),
      (s && S != `textarea`) ||
        ((d = `value`),
        S == `progress` && g == null
          ? e.removeAttribute(d)
          : g == null ||
            (g === e[d] && (S != `progress` || g)) ||
            pe(e, d, g, y[d], i),
        (d = `checked`),
        _ != null && _ != e[d] && pe(e, d, _, y[d], i)));
  } else y === b || (s && e.data == b) || (e.data = b);
  return e;
}
function be(e, t, n, r) {
  try {
    typeof e == `function`
      ? t
        ? (t.__x = e(t) || 1)
        : (r &&= r.__c || r.__e) &&
          (t = r.__x) &&
          ((r.__x = null), typeof t == `function` ? t() : e(null))
      : (e.current = t);
  } catch (e) {
    l.__e(e, n);
  }
}
function xe(e, t, n) {
  var r, i, a, o;
  if (
    (l.unmount && l.unmount(e),
    !(r = e.ref) || (r.current && r.current != e.__e) || be(r, null, t, e),
    (r = e.__c))
  ) {
    if (r.componentWillUnmount)
      try {
        r.componentWillUnmount();
      } catch (e) {
        l.__e(e, t);
      }
    r.__P = r.__n = null;
  }
  if ((r = e.__k))
    for (o = 0; o < r.length; o++)
      r[o] && xe(r[o], t, typeof e.type != `function` || (n && !e.props.__P));
  (!n &&
    (r = e.__c) &&
    (r = r.__z) &&
    (i = ge(r, (a = []))) &&
    (r == e.__e && a.some(T), T(i), T(r)),
    n || T(e.__e),
    (e.__e = e.__c = e.__ = null));
}
function Se(e, t, n) {
  return this.constructor(e, n);
}
function Ce(e, t) {
  var n, r, i, a;
  (l.__ && l.__(e, t),
    t.nodeType == 9 && (t = t.documentElement),
    (r = (n = e && 32 & e.__u) ? null : t.__k),
    (t.__k = re(Fragment, {
      children: [e],
    })),
    (i = []),
    (a = []),
    he(
      t,
      t.__k,
      r || x,
      x,
      t.namespaceURI,
      r ? null : t.firstChild ? te.call(t.childNodes) : null,
      i,
      r ? r.__e : t.firstChild,
      n,
      a,
    ),
    ve(i, t.__k, a),
    (t.__k.props.children = null));
}
((l = {
  __e: function (e, t, n, r) {
    for (var i, a, o; (t = t.__);)
      if ((i = t.__c) && !(1 & i.__g)) {
        i.__g |= 4;
        try {
          if (
            ((o = (a = i.constructor) && a.getDerivedStateFromError) &&
              i.setState(a.getDerivedStateFromError(e)),
            i.componentDidCatch && (i.componentDidCatch(e, r || {}), (o = 1)),
            o && 8 & i.__g)
          )
            return void (i.__g |= 2);
        } catch (t) {
          e = t;
        }
      }
    throw ((m = 0), e);
  },
}),
  (u = 0),
  (d = function (e) {
    return e != null && e.constructor === b;
  }),
  (D.prototype.setState = function (e, t) {
    var n = this.__s;
    ((n && n != this.state) || (n = this.__s = w({}, this.state)),
      typeof e == `function` && (e = e(w({}, n), this.props)),
      e && (w(n, e), this.__v && (t && this.__k.push(t), se(this))));
  }),
  (D.prototype.forceUpdate = function (e) {
    this.__v && ((this.__g |= 4), e && this.__h.push(e), se(this));
  }),
  (D.prototype.render = Fragment),
  (f = []),
  (m = 0),
  (h = function (e, t) {
    return e.__v.__b - t.__v.__b;
  }),
  (g = Symbol()),
  (_ = /(PointerCapture)$|Capture$/i),
  (v = 0),
  (y = {}));
var we,
  k,
  A,
  Te,
  Ee = Object.is,
  De = 0,
  Oe = [],
  ke = [],
  Ae = l,
  je = Ae.__b,
  Me = Ae.__r,
  Ne = Ae.diffed,
  Pe = Ae.__c,
  Fe = Ae.unmount,
  Ie = Ae.__;
function Le(e, t) {
  (Ae.__h && Ae.__h(k, e, De || t), (De = 0));
  var n =
    k.__H ||
    (k.__H = {
      __: [],
      __h: [],
    });
  return (e >= n.__.length && n.__.push({}), n.__[e]);
}
function useState(e) {
  return ((De = 1), Re(Ye, e));
}
function Re(e, t, n) {
  var r = Le(we++, 2);
  if (
    ((r.t = e),
    !r.__c &&
      ((r.__ = [
        n ? n(t) : Ye(void 0, t),
        function (e) {
          var t = (r.__N || r.__)[0],
            n = r.t(t, e);
          Ee(t, n) || ((r.__N = [n, r.__[1]]), r.__c.setState({}));
        },
      ]),
      (r.__c = k),
      !k.__f))
  ) {
    k.__f = !0;
    var i = k.shouldComponentUpdate;
    k.shouldComponentUpdate = function (e, t, n) {
      var r = this.__H;
      if (!r) return !0;
      var a = !1,
        o = this.props != e;
      if (
        (r.__.some(function (e) {
          e.__N && ((a = !0), Ee(e.__[0], e.__N[0]) || (o = !0));
        }),
        i)
      ) {
        var s = i.call(this, e, t, n);
        return a ? s || o : s;
      }
      return !a || o;
    };
  }
  return r.__;
}
function useEffect(e, t) {
  var n = Le(we++, 3);
  !Ae.__s &&
    Je(n.__H, t) &&
    ((n.__P = !0), (n.__ = e), (n.u = t), k.__H.__h.push(n));
}
function useRef(e) {
  return (
    (De = 5),
    Ve(function () {
      return {
        current: e,
      };
    }, [])
  );
}
function Ve(e, t) {
  var n = Le(we++, 7);
  return (Je(n.__H, t) && ((n.__ = e()), (n.__H = t)), n.__);
}
function He() {
  var e;
  do {
    for (; (e = ke.shift());)
      try {
        Ke(e);
      } catch (t) {
        Ae.__e(t, {
          __: (e = e.__P) && e.__v,
        });
      }
    for (; (e = Oe.shift());) {
      var t = e.__H;
      if (e.__P && t)
        try {
          (t.__h.some(Ke), t.__h.some(qe), (t.__h = []));
        } catch (n) {
          ((t.__h = []), Ae.__e(n, e.__v));
        }
    }
  } while (ke.length);
}
((Ae.__b = function (e) {
  ((k = null), je && je(e));
}),
  (Ae.__ = function (e, t) {
    (e && t.__k && t.__k.__m && (e.__m = t.__k.__m), Ie && Ie(e, t));
  }),
  (Ae.__r = function (e) {
    (Me && Me(e), (we = 0));
    var t = (k = e.__c).__H;
    (t &&
      (A == k ? (k.__h = []) : (t.__h.some(Ke), t.__h.some(qe), (we = 0)),
      (t.__h = []),
      t.__.some(function (e) {
        (e.__N && (e.__ = e.__N), (e.u = e.__N = void 0));
      })),
      (A = k));
  }),
  (Ae.diffed = function (e) {
    Ne && Ne(e);
    var t = e.__c;
    (t &&
      t.__H &&
      (t.__H.__h.length && Ge(Oe.push(t)),
      t.__H.__.some(function (e) {
        e.u && (e.__H = e.u);
      })),
      (A = k = null));
  }),
  (Ae.__c = function (e, t) {
    (t.some(function (e) {
      try {
        (e.__h.some(Ke),
          (e.__h = e.__h.filter(function (e) {
            return !e.__ || qe(e);
          })));
      } catch (t) {
        e.__h = [
          function () {
            throw t;
          },
        ];
      }
    }),
      Pe && Pe(e, t));
  }),
  (Ae.unmount = function (e) {
    Fe && Fe(e);
    var t,
      n,
      r = e.__c;
    r &&
      r.__H &&
      (r.__H.__.some(function (r) {
        try {
          if (r.__P && r.__c) {
            if (n === void 0) {
              for (n = e.__; n && (!n.__c || !n.__c.__P);) n = n.__;
              n &&= n.__c;
            }
            ((r.__P = n), Ge(ke.push(r)));
          } else Ke(r);
        } catch (e) {
          t = e;
        }
      }),
      (r.__H = void 0),
      t && Ae.__e(t, r.__v));
  }));
var Ue = typeof requestAnimationFrame == `function`;
function We(e) {
  var t,
    n = function () {
      (clearTimeout(r), Ue && cancelAnimationFrame(t), setTimeout(e));
    },
    r = setTimeout(n, 35);
  Ue && (t = requestAnimationFrame(n));
}
function Ge(e) {
  (e != 1 && Te == Ae.requestAnimationFrame) ||
    ((Te = Ae.requestAnimationFrame) || We)(He);
}
function Ke(e) {
  var t = k,
    n = e.__c;
  (typeof n == `function` && ((e.__c = void 0), n()), (k = t));
}
function qe(e) {
  var t = k;
  ((e.__c = e.__()), (k = t));
}
function Je(e, t) {
  return (
    !e ||
    e.length != t.length ||
    t.some(function (t, n) {
      return !Ee(t, e[n]);
    })
  );
}
function Ye(e, t) {
  return typeof t == `function` ? t(e) : t;
}
var Xe = Symbol.for(`preact-signals`);
function Ze() {
  if (rt > 1) rt--;
  else {
    var e,
      t = !1;
    for (
      (function () {
        var e = st;
        for (st = void 0; e !== void 0;) {
          var t = e.S;
          if (t.v === e.v)
            for (var n = t.t; n !== void 0; n = n.x) n.i === e.i && (n.i = t.i);
          e = e.o;
        }
      })();
      nt !== void 0;
    ) {
      var n = nt;
      for (nt = void 0, it++; n !== void 0;) {
        var r = n.u;
        if (((n.u = void 0), (n.f &= -3), !(8 & n.f) && dt(n)))
          try {
            n.c();
          } catch (n) {
            t ||= ((e = n), !0);
          }
        n = r;
      }
    }
    if (((it = 0), rt--, t)) throw e;
  }
}
function Qe(e) {
  if (rt > 0) return e();
  ((ot = ++at), rt++);
  try {
    return e();
  } finally {
    Ze();
  }
}
var $e,
  et = void 0;
function tt(e) {
  var t = et,
    n = $e;
  ((et = void 0), ($e = void 0));
  try {
    return e();
  } finally {
    ((et = t), ($e = n));
  }
}
var nt = void 0,
  rt = 0,
  it = 0,
  at = 0,
  ot = 0,
  st = void 0,
  ct = 0;
function lt(e) {
  if (et !== void 0) {
    var t = e.n;
    if (t === void 0 || t.t !== et)
      return (
        (t = {
          i: 0,
          S: e,
          p: et.s,
          n: void 0,
          t: et,
          e: void 0,
          x: void 0,
          r: t,
        }),
        et.s !== void 0 && (et.s.n = t),
        (et.s = t),
        (e.n = t),
        32 & et.f && e.S(t),
        t
      );
    if (t.i === -1)
      return (
        (t.i = 0),
        t.n !== void 0 &&
          ((t.n.p = t.p),
          t.p !== void 0 && (t.p.n = t.n),
          (t.p = et.s),
          (t.n = void 0),
          (et.s.n = t),
          (et.s = t)),
        t
      );
  }
}
function ut(e, t) {
  ((this.v = e),
    (this.i = 0),
    (this.n = void 0),
    (this.t = void 0),
    (this.l = 0),
    (this.W = t?.watched),
    (this.Z = t?.unwatched),
    (this.name = t?.name));
}
((ut.prototype.brand = Xe),
  (ut.prototype.h = function () {
    return !0;
  }),
  (ut.prototype.S = function (e) {
    var t = this,
      n = this.t;
    n !== e &&
      e.e === void 0 &&
      ((e.x = n),
      (this.t = e),
      n === void 0
        ? tt(function () {
            var e;
            (e = t.W) == null || e.call(t);
          })
        : (n.e = e));
  }),
  (ut.prototype.U = function (e) {
    var t = this;
    if (this.t !== void 0) {
      var n = e.e,
        r = e.x;
      (n !== void 0 && ((n.x = r), (e.e = void 0)),
        r !== void 0 && ((r.e = n), (e.x = void 0)),
        e === this.t &&
          ((this.t = r),
          r === void 0 &&
            tt(function () {
              var e;
              (e = t.Z) == null || e.call(t);
            })));
    }
  }),
  (ut.prototype.subscribe = function (e) {
    var t = this;
    return effektAusfuehren(
      function () {
        var n = t.value;
        tt(function () {
          return e(n);
        });
      },
      {
        name: `sub`,
      },
    );
  }),
  (ut.prototype.valueOf = function () {
    return this.value;
  }),
  (ut.prototype.toString = function () {
    return this.value + ``;
  }),
  (ut.prototype.toJSON = function () {
    return this.value;
  }),
  (ut.prototype.peek = function () {
    var e = this;
    return tt(function () {
      return e.value;
    });
  }),
  Object.defineProperty(ut.prototype, "value", {
    get: function () {
      var e = lt(this);
      return (e !== void 0 && (e.i = this.i), this.v);
    },
    set: function (e) {
      if (e !== this.v) {
        if (it > 100) throw Error(`Cycle detected`);
        ((function (e) {
          rt !== 0 &&
            it === 0 &&
            e.l !== ot &&
            ((e.l = ot),
            (st = {
              S: e,
              v: e.v,
              i: e.i,
              o: st,
            }));
        })(this),
          (this.v = e),
          this.i++,
          ct++,
          rt++);
        try {
          for (var t = this.t; t !== void 0; t = t.x) t.t.N();
        } finally {
          Ze();
        }
      }
    },
  }));
function signal(e, t) {
  return new ut(e, t);
}
function dt(e) {
  for (var t = e.s; t !== void 0; t = t.n)
    if (t.S.i !== t.i || !t.S.h() || t.S.i !== t.i) return !0;
  return !1;
}
function ft(e) {
  for (var t = e.s; t !== void 0; t = t.n) {
    var n = t.S.n;
    if ((n !== void 0 && (t.r = n), (t.S.n = t), (t.i = -1), t.n === void 0)) {
      e.s = t;
      break;
    }
  }
}
function pt(e) {
  for (var t = e.s, n = void 0; t !== void 0;) {
    var r = t.p;
    (t.i === -1
      ? (t.S.U(t), r !== void 0 && (r.n = t.n), t.n !== void 0 && (t.n.p = r))
      : (n = t),
      (t.S.n = t.r),
      t.r !== void 0 && (t.r = void 0),
      (t = r));
  }
  e.s = n;
}
function mt(e, t) {
  (ut.call(this, void 0, t),
    (this.x = e),
    (this.s = void 0),
    (this.g = ct - 1),
    (this.f = 4));
}
((mt.prototype = new ut()),
  (mt.prototype.h = function () {
    if (((this.f &= -3), 1 & this.f)) return !1;
    if ((36 & this.f) == 32 || ((this.f &= -5), this.g === ct)) return !0;
    if (((this.g = ct), (this.f |= 1), this.i > 0 && !dt(this)))
      return ((this.f &= -2), !0);
    var e = et;
    try {
      (ft(this), (et = this));
      var t = this.x();
      (16 & this.f || this.v !== t || this.i === 0) &&
        ((this.v = t), (this.f &= -17), this.i++);
    } catch (e) {
      ((this.v = e), (this.f |= 16), this.i++);
    }
    return ((et = e), pt(this), (this.f &= -2), !0);
  }),
  (mt.prototype.S = function (e) {
    if (this.t === void 0) {
      this.f |= 36;
      for (var t = this.s; t !== void 0; t = t.n) t.S.S(t);
    }
    ut.prototype.S.call(this, e);
  }),
  (mt.prototype.U = function (e) {
    if (
      this.t !== void 0 &&
      (ut.prototype.U.call(this, e), this.t === void 0)
    ) {
      this.f &= -33;
      for (var t = this.s; t !== void 0; t = t.n) t.S.U(t);
    }
  }),
  (mt.prototype.N = function () {
    if (!(2 & this.f)) {
      this.f |= 6;
      for (var e = this.t; e !== void 0; e = e.x) e.t.N();
    }
  }),
  Object.defineProperty(mt.prototype, "value", {
    get: function () {
      if (1 & this.f) throw Error(`Cycle detected`);
      var e = lt(this);
      if ((this.h(), e !== void 0 && (e.i = this.i), 16 & this.f)) throw this.v;
      return this.v;
    },
  }));
function computed(e, t) {
  return new mt(e, t);
}
function gt(e) {
  var t = e.j;
  if (((e.j = void 0), typeof t == `function`)) {
    rt++;
    var n = et;
    et = void 0;
    try {
      t();
    } catch (t) {
      throw ((e.f &= -2), (e.f |= 8), _t(e), t);
    } finally {
      ((et = n), Ze());
    }
  }
}
function _t(e) {
  for (var t = e.s; t !== void 0; t = t.n) t.S.U(t);
  ((e.x = void 0), (e.s = void 0), gt(e));
}
function vt(e) {
  if (et !== this) throw Error(`Out-of-order effect`);
  (pt(this), (et = e), (this.f &= -2));
  try {
    8 & this.f && _t(this);
  } finally {
    Ze();
  }
}
function yt(e, t) {
  ((this.x = e),
    (this.j = void 0),
    (this.s = void 0),
    (this.u = void 0),
    (this.f = 32),
    (this.name = t?.name),
    $e && $e.push(this));
}
((yt.prototype.c = function () {
  var e = this.S();
  try {
    if (8 & this.f || this.x === void 0) return;
    var t = this.x();
    typeof t == `function` && (this.j = t);
  } finally {
    e();
  }
}),
  (yt.prototype.S = function () {
    if (1 & this.f) throw Error(`Cycle detected`);
    ((this.f |= 1), (this.f &= -9), gt(this), ft(this), rt++);
    var e = et;
    return ((et = this), vt.bind(this, e));
  }),
  (yt.prototype.N = function () {
    2 & this.f || ((this.f |= 2), (this.u = nt), (nt = this));
  }),
  (yt.prototype.d = function () {
    ((this.f |= 8), 1 & this.f || _t(this));
  }),
  (yt.prototype.dispose = function () {
    this.d();
  }));
function effektAusfuehren(e, t) {
  var n = new yt(e, t);
  try {
    n.c();
  } catch (e) {
    throw (n.d(), e);
  }
  var r = n.d.bind(n);
  return ((r[Symbol.dispose] = r), r);
}
var xt,
  St,
  Ct = typeof window < `u` && !!window.__PREACT_SIGNALS_DEVTOOLS__,
  wt = [];
effektAusfuehren(function () {
  xt = this.N;
})();
function Tt(e, t) {
  l[e] = t.bind(null, l[e] || function () {});
}
function Et(e) {
  if (St) {
    var t = St;
    ((St = void 0), t());
  }
  St = e && e.S();
}
function Dt(e) {
  var t = this,
    n = e.data,
    r = kt(n);
  ((r.name = `ReactiveDom`), (r.value = n));
  var i = Ve(function () {
      for (var e = t, n = t.__v; (n = n.__);)
        if (n.__c) {
          n.__c.__$f |= 4;
          break;
        }
      var i = computed(function () {
          var e = r.value.value;
          return e === 0 ? 0 : !0 === e ? `` : e || ``;
        }),
        a = computed(function () {
          return !Array.isArray(i.value) && !d(i.value);
        }),
        o = effektAusfuehren(function () {
          if (((this.N = Mt), a.value)) {
            var t = i.value;
            e.__v &&
              e.__v.__e &&
              e.__v.__e.nodeType === 3 &&
              (e.__v.__e.data = t);
          }
        }),
        s = t.__$u.d;
      return (
        (t.__$u.d = function () {
          (o(), s.call(this));
        }),
        [a, i]
      );
    }, []),
    a = i[0],
    o = i[1];
  return a.value ? o.peek() : o.value;
}
((Dt.displayName = `ReactiveTextNode`),
  Object.defineProperties(ut.prototype, {
    constructor: {
      configurable: !0,
      value: ne(Fragment, null).constructor,
    },
    type: {
      configurable: !0,
      value: Dt,
    },
    props: {
      configurable: !0,
      get: function () {
        var e = this;
        return {
          data: {
            get value() {
              return e.value;
            },
          },
        };
      },
    },
    __b: {
      configurable: !0,
      value: 1,
    },
  }),
  Tt(`__b`, function (e, t) {
    if ((Et(), typeof t.type == `string`)) {
      var n,
        r = t.props;
      for (var i in r)
        if (i !== `children`) {
          var a = r[i];
          a instanceof ut &&
            (n || (t.__np = n = {}), (n[i] = a), (r[i] = a.peek()));
        }
    }
    e(t);
  }),
  Tt(`__r`, function (e, t) {
    if ((e(t), t.type !== Fragment)) {
      Et();
      var n,
        r = t.__c;
      (r &&
        ((r.__$f &= -2),
        (n = r.__$u) === void 0 &&
          (r.__$u = n =
            (function (e, t) {
              var n;
              return (
                effektAusfuehren(
                  function () {
                    n = this;
                  },
                  {
                    name: t,
                  },
                ),
                (n.c = e),
                n
              );
            })(
              (function (e) {
                return function () {
                  var t;
                  (Ct && ((t = this.y) == null || t.call(this)),
                    (e.__$f |= 1),
                    e.setState({}));
                };
              })(r),
              typeof t.type == `function`
                ? t.type.displayName || t.type.name
                : ``,
            ))),
        Et(n));
    }
  }),
  Tt(`__e`, function (e, t, n, r) {
    (Et(), e(t, n, r));
  }),
  Tt(`diffed`, function (e, t) {
    Et();
    var n;
    if (typeof t.type == `string` && (n = t.__e)) {
      var r = t.__np,
        i = t.props,
        a = n.U;
      if (a)
        for (var o in a) {
          var s = a[o];
          s === void 0 || (r && o in r) || (s.d(), (a[o] = void 0));
        }
      if (r)
        for (var c in (a || ((a = {}), (n.U = a)), r)) {
          var l = a[c],
            u = r[c];
          l === void 0 ? ((l = Ot(n, c, u, i)), (a[c] = l)) : l.o(u, i);
        }
    }
    e(t);
  }));
function Ot(e, t, n, r) {
  var i = t in e && e.ownerSVGElement === void 0,
    a = signal(n);
  return {
    o: function (e, t) {
      ((a.value = e), (r = t));
    },
    d: effektAusfuehren(function () {
      this.N = Mt;
      var n = a.value.value;
      r[t] !== n &&
        ((r[t] = n),
        i
          ? (e[t] = n)
          : n != null && (!1 !== n || t[4] === `-`)
            ? e.setAttribute(t, n)
            : e.removeAttribute(t));
    }),
  };
}
(Tt(`unmount`, function (e, t) {
  if (typeof t.type == `string`) {
    var n = t.__e;
    if (n) {
      var r = n.U;
      if (r)
        for (var i in ((n.U = void 0), r)) {
          var a = r[i];
          a && a.d();
        }
    }
    var o = t.__np;
    if (o) {
      var s = t.props;
      for (var c in o) s[c] = o[c];
    }
    t.__np = void 0;
  } else {
    var l = t.__c;
    if (l) {
      l.__$f |= 8;
      var u = l.__$u;
      u && ((l.__$u = void 0), u.d());
    }
  }
  e(t);
}),
  Tt(`__h`, function (e, t, n, r) {
    (r < 3 && (t.__$f |= 2), e(t, n, r));
  }),
  (D.prototype.shouldComponentUpdate = function (e, t) {
    if (this.__R) return !0;
    var n = this.__$u,
      r = n && n.s !== void 0;
    for (var i in t) return !0;
    if (this.__f || (typeof this.u == `boolean` && !0 === this.u)) {
      var a = 2 & this.__$f;
      if (!(r || a || 4 & this.__$f) || 1 & this.__$f) return !0;
    } else if (!(r || 4 & this.__$f) || 3 & this.__$f) return !0;
    for (var o in e) if (o !== `__source` && e[o] !== this.props[o]) return !0;
    for (var s in this.props) if (!(s in e)) return !0;
    return !1;
  }));
function kt(e, t) {
  return Ve(function () {
    return signal(e, t);
  }, []);
}
var At = function (e) {
  queueMicrotask(function () {
    queueMicrotask(e);
  });
};
function jt() {
  Qe(function () {
    for (var e; (e = wt.shift());) xt.call(e);
  });
}
function Mt() {
  wt.push(this) === 1 && (l.requestAnimationFrame || At)(jt);
}


























function eigModSchritte(e, t, n, r) {
  let i = aktHeld.peek();
  if (!i) return;
  let a = berechneWerte(i),
    o = new Set();
  e.forEach((e, s) => {
    if (o.has(e) || !EIGENSCHAFTEN.includes(e)) return;
    o.add(e);
    if (t[s] !== a.probe[e] || a.probe[e] === a.eig[e]) return;
    let c = eigModListe(i, e);
    c.length &&
      r.z(
        `${e} ${a.eig[e]} → ${a.probe[e]}: ` +
          c.map(([e, t]) => `${e} (${mitVorzeichen(t)})`).join(`, `),
        mitVorzeichen(a.probe[e] - a.eig[e]),
      );
  });
}



// 1.101: fertige Helden bekommen einmal die erweiterten Herkunfts-/Professionsvorgaben (Vor-/Nachteile, natürliche Waffen, RS)
function rkpNachtragen(h) {
  try {
    if (h?.ers?.fertig && (h.rasse || h.profession) && (h.ers.rkpV ?? 0) < 1103) {
      rkpAnwenden(h);
      h.ers.rkpV = 1103;
    }
  } catch {}
  return h;
}
var HELDEN_KEY = `dsa41.helden.v1`,
  cr = `dsa41.aktiv`;
/** 1.157.1: beschädigte Helden beiseitelegen, statt mit ihnen abzustürzen; ihre Kennungen bleiben gemerkt, damit der Online-Abgleich sie nicht löscht */
function defekteIds() {
  try { return new Set(JSON.parse(localStorage.getItem(`dsa41.helden.defekt`) || `[]`).map((x) => x?.id).filter(Boolean)); } catch { return new Set(); }
}
function heldenPruefen(liste) {
  let kaputt = [],
    gut = (liste ?? []).flatMap((h) => {
      try {
        h = structuredClone(h);
        // leere Einträge in den Listen entfernen
        for (let l of [h.talente, h.zauber, h.liturgien, h.sf, h.vn, h.kampf?.talente]) for (let k of Object.keys(l ?? {})) l[k] == null && delete l[k];
        let x = geldBuendeln(rkpNachtragen(or(h)));
        berechneWerte(x);
        return [x];
      } catch (f) {
        return (console.warn(`beschädigter Held`, f), kaputt.push(h), []);
      }
    });
  if (kaputt.length) {
    try {
      let alt = JSON.parse(localStorage.getItem(`dsa41.helden.defekt`) || `[]`);
      localStorage.setItem(`dsa41.helden.defekt`, JSON.stringify([...kaputt, ...(Array.isArray(alt) ? alt : []).filter((x) => !kaputt.some((y) => y?.id === x?.id))].slice(0, 10)));
    } catch {}
    setTimeout(() => zeigeMeldung(`${kaputt.length === 1 ? `Ein Held ist beschädigt und wurde` : `${kaputt.length} Helden sind beschädigt und wurden`} beiseitegelegt. Lade eine Sicherung unter „Sicherungen“.`, !1), 1500);
  }
  return gut;
}
function lr() {
  try {
    let e = localStorage.getItem(HELDEN_KEY);
    if (!e) return [];
    let gut = heldenPruefen(JSON.parse(e));
    return gut;
  } catch {
    try { localStorage.setItem(`dsa41.helden.defekt`, localStorage.getItem(HELDEN_KEY) ?? ``); } catch {}
    return [];
  }
}
// 1.90: Kontrollierte Updates – startet eine neue Version zum ersten Mal, wird der Heldenstand der
// alten Version gesichert, bevor er geladen (und ggf. umgewandelt) wird. Online folgt ein Sicherungspunkt nach der Anmeldung.
var VERSION_LAUF = `dsa41.version.lauf`,
  SICHERUNG_UPDATE = `dsa41.sicherung.vorUpdate`,
  SICHERUNG_ONLINE_OFFEN = `dsa41.sicherung.online.offen`,
  appStartZeit = Date.now();
(function vorUpdateSichern() {
  try {
    let alt = localStorage.getItem(VERSION_LAUF),
      roh = localStorage.getItem(HELDEN_KEY);
    if (alt && alt !== __APP_VERSION__ && roh && roh !== `[]`) {
      let b = { von: alt, nach: __APP_VERSION__, t: Date.now(), daten: roh };
      localStorage.setItem(SICHERUNG_UPDATE, JSON.stringify(b));
      localStorage.setItem(SICHERUNG_ONLINE_OFFEN, JSON.stringify({ von: alt, nach: __APP_VERSION__ }));
    }
    localStorage.setItem(VERSION_LAUF, __APP_VERSION__);
  } catch {}
})();
async function updateSicherungUebernehmen() {
  let b = updateSicherungLesen();
  if (!b || b.inListe) return;
  try {
    await sicherungAnlegen(`vor Update ${b.von} → ${b.nach}`, JSON.parse(b.daten));
    localStorage.setItem(SICHERUNG_UPDATE, JSON.stringify({ ...b, inListe: !0, daten: void 0 }));
  } catch {}
}
function updateSicherungLesen() {
  try {
    return JSON.parse(localStorage.getItem(SICHERUNG_UPDATE) || `null`);
  } catch {
    return null;
  }
}
var alleHelden = signal(lr()),
  ur = signal(localStorage.getItem(cr)),
  aktHeld = computed(
    () =>
      alleHelden.value.find((e) => e.id === ur.value) ??
      alleHelden.value[0] ??
      null,
  ),
  heldWerte = computed(() =>
    aktHeld.value ? berechneWerte(aktHeld.value) : null,
  );
// --- 1.21: IndexedDB als Hauptspeicher, automatische Sicherungspunkte ---
var IDB_NAME = `herdfeuer`,
  idbVerbindung = null,
  SICHERUNG_MAX = 30,
  sicherungStand = signal(
    Number(localStorage.getItem(`dsa41.sicherung.zuletzt`)) || 0,
  ),
  idbSchreibTimer = null,
  sicherungTimer = null;
function idbOeffnen() {
  return (idbVerbindung ??= new Promise((e, t) => {
    let n = indexedDB.open(IDB_NAME, 1);
    ((n.onupgradeneeded = () => {
      (n.result.createObjectStore(`daten`),
        n.result.createObjectStore(`sicherungen`, { keyPath: `t` }));
    }),
      (n.onsuccess = () => e(n.result)),
      (n.onerror = () => t(n.error)));
  }));
}
async function idbAktion(e, t, n) {
  let r = await idbOeffnen();
  return new Promise((i, a) => {
    let o = r.transaction(e, t),
      s = n(o.objectStore(e));
    ((o.oncomplete = () => i(s?.result)), (o.onerror = () => a(o.error)));
  });
}
var idbLesen = (e) => idbAktion(`daten`, `readonly`, (t) => t.get(e)),
  idbSchreiben = (e, t) => idbAktion(`daten`, `readwrite`, (n) => n.put(t, e));
async function sicherungenListe() {
  return (
    (await idbAktion(`sicherungen`, `readonly`, (e) => e.getAll())) ?? []
  ).sort((e, t) => t.t - e.t);
}
async function sicherungAnlegen(e = `automatisch`, liste) {
  let t = liste ?? alleHelden.value;
  if (!t.length) return null;
  let n = {
    t: Date.now(),
    art: e,
    anzahl: t.length,
    namen: t.map((e) => e.name || `Unbenannt`),
    helden: structuredClone(t),
  };
  await idbAktion(`sicherungen`, `readwrite`, (e) => e.put(n));
  let r = await sicherungenListe(),
    upd = (x) => String(x.art).startsWith(`vor Update`);
  // 1.90: Sicherungen „vor Update“ zählen nicht zu den 30 automatischen; die letzten 3 bleiben
  for (let e of [...r.filter((x) => !upd(x)).slice(SICHERUNG_MAX), ...r.filter(upd).slice(3)])
    await idbAktion(`sicherungen`, `readwrite`, (t) => t.delete(e.t));
  return (
    (sicherungStand.value = n.t),
    localStorage.setItem(`dsa41.sicherung.zuletzt`, String(n.t)),
    n
  );
}
async function sicherungWiederherstellen(e) {
  let t = (await sicherungenListe()).find((t) => t.t === e);
  if (!t) throw Error(`Sicherung nicht gefunden.`);
  (await sicherungAnlegen(`vor Wiederherstellung`), fr(t.helden.map((h, i) => ({ ...h, geaendert: Date.now() + i }))));
  return t;
}
function sicherungPlanen() {
  (clearTimeout(sicherungTimer),
    (sicherungTimer = setTimeout(async () => {
      try {
        let e = alleHelden.value.reduce(
          (e, t) => Math.max(e, t.geaendert || 0),
          0,
        );
        e > sicherungStand.value &&
          Date.now() - sicherungStand.value > 18e5 &&
          (await sicherungAnlegen(),
          zeigeMeldung(`Automatisch gesichert`, !1));
      } catch (e) {
        console.error(e);
      }
    }, 60000)));
}
var speicherVoll = !1;
// 1.156: ein zweites offenes Fenster – je Held gewinnt der neuere Stand
globalThis.addEventListener?.(`storage`, (ev) => {
  if (ev.key !== HELDEN_KEY || !ev.newValue) return;
  try {
    let neu = JSON.parse(ev.newValue),
      hier = alleHelden.value,
      liste = neu.map((n) => { let h = hier.find((x) => x.id === n.id); return h && (h.geaendert || 0) >= (n.geaendert || 0) ? h : n; });
    liste = liste.flatMap((h) => (hier.includes(h) ? [h] : heldenPruefen([h])));
    alleHelden.value = [...liste, ...hier.filter((h) => !neu.some((n) => n.id === h.id) && (h.geaendert || 0) > Date.now() - 5000)];
  } catch {}
});
function heldenSpeichern() {
  try {
    localStorage.setItem(HELDEN_KEY, JSON.stringify(alleHelden.value));
  } catch (e) {
    console.warn(`localStorage voll – Helden liegen in IndexedDB`, e);
    speicherVoll || ((speicherVoll = !0), zeigeMeldung(`Der Speicher des Browsers ist voll. Deine Helden werden weiter gesichert, lösche aber bitte große Bilder.`, !1));
  }
  (clearTimeout(idbSchreibTimer),
    (idbSchreibTimer = setTimeout(() => {
      idbSchreiben(`helden`, alleHelden.value).catch((e) => console.error(e));
    }, 400)),
    sicherungPlanen());
}
(async () => {
  try {
    let e = await idbLesen(`helden`),
      t = (e) => (e ?? []).reduce((e, t) => Math.max(e, t.geaendert || 0), 0);
    Array.isArray(e) && e.length && t(e) > t(alleHelden.value)
      ? fr(e)
      : alleHelden.value.length &&
        (await idbSchreiben(`helden`, alleHelden.value));
    Date.now() - sicherungStand.value > 6 * 36e5 &&
      alleHelden.value.length &&
      (await sicherungAnlegen());
  } catch (e) {
    console.error(e);
  }
})();
document.addEventListener(`visibilitychange`, () => {
  document.visibilityState === `hidden` &&
    (clearTimeout(idbSchreibTimer),
    idbSchreiben(`helden`, alleHelden.value).catch(() => {}),
    alleHelden.value.reduce((e, t) => Math.max(e, t.geaendert || 0), 0) >
      sicherungStand.value && sicherungAnlegen().catch(() => {}));
});
function fr(e) {
  ((alleHelden.value = heldenPruefen(e)),
    ur.value &&
      !alleHelden.value.some((e) => e.id === ur.value) &&
      (ur.value = alleHelden.value[0]?.id ?? null),
    heldenSpeichern());
}
function pr(e) {
  ((ur.value = e), localStorage.setItem(cr, e));
}
function mr(e) {
  let t = tr(e);
  return (
    (alleHelden.value = [...alleHelden.value, t]),
    pr(t.id),
    heldenSpeichern(),
    t
  );
}
function hr(e) {
  // 1.157: ein gelöschter Held verlässt auch seine Partys
  for (let p of partyListe.value.filter((x) => x.rolle === `spieler` && x.heldId === e)) spurenLoeschen(p.code, e).then(() => partyServer.value.setzen(p.code, `mitglieder/${e}`, null)).catch(() => {});
  partyListe.value.some((x) => x.rolle === `spieler` && x.heldId === e) && partyListeSpeichern(partyListe.value.filter((x) => !(x.rolle === `spieler` && x.heldId === e)));
  partySitzung.value?.rolle === `spieler` && partySitzung.value.heldId === e && lfAktiv(null);
  // 1.160: nur eine Löschung im angemeldeten Konto gilt auch online
  ap() && Gf.value && loeschVermerke(anmeldung.value.uid, (l) => [...new Set([...l, e])]);
  ((alleHelden.value = alleHelden.value.filter((t) => t.id !== e)),
    ur.value === e && (ur.value = alleHelden.value[0]?.id ?? null),
    heldenSpeichern());
}
var meldungAktuell = signal(null),
  _r = null,
  vr;
function meldungArt(e) {
  let t = String(e ?? ``);
  return /fehl|nicht|kein|ungültig|abgelaufen|Berechtigung|erlaubt das|Fehler|Server antwortet|passt nicht|Nur der|Patzer|zu wenig|Nicht genug/i.test(t)
    ? `fehler`
    : /gespeichert|übernommen|gesendet|geladen|begleitet|hinzugefügt|geteilt|kopiert|angelegt|erstellt|gebucht|Treffer|gelungen|Meister$|eingetragen|geleert|gesichert|abgeschlossen|verbunden/i.test(t)
      ? `ok`
      : `info`;
}
function zeigeMeldung(e, t, art) {
  if (!String(e ?? ``).trim()) return;
  (clearTimeout(vr),
    (meldungAktuell.value = {
      id: Date.now(),
      text: e,
      undo: t,
      art: art || meldungArt(e),
    }),
    (vr = setTimeout(() => {
      meldungAktuell.value = null;
    }, / lang$/.test(art ?? ``) ? 9e3 : 5e3)));
}
/** still: Verwaltung im Hintergrund (Zug beendet, Post vermerkt), „Rückgängig“ bleibt möglich */
function heldAendern(e, t, still = !1) {
  let n = aktHeld.value;
  if (!n) return;
  let r = structuredClone(n);
  (e(r),
    r.kampf && (r.kampf.natRS = natRSAusVN(r)),
    dschinnAnwenden(r),
    geldBuendeln(r),
    effekteNachfuehren(r),
    (r.geaendert = Math.max(Date.now(), n.geaendert + 1)),
    t &&
      (r.protokoll.unshift({
        t: Date.now(),
        ...t,
      }),
      r.protokoll.length > 500 && (r.protokoll.length = 500),
      (_r = {
        heldId: r.id,
        vorher: n,
        nachher: r.geaendert,
        text: t.text,
      }),
      // 1.81: Würfelergebnis steht schon im offenen Fenster – keine doppelte Meldung oben
      (letzterWurf.peek()?.text === t.text && document.querySelector(`.sheet`) ? null : zeigeMeldung(t.text, !0))),
    (rueckText.value = t && _r?.nachher === r.geaendert ? t.text : still ? rueckText.value : ``),
    still && _r?.heldId === r.id && _r.nachher === n.geaendert && ((_r = { ..._r, nachher: r.geaendert, vorher: ((v) => (e(v), v))(structuredClone(_r.vorher)) })),
    (alleHelden.value = alleHelden.value.map((e) => (e.id === r.id ? r : e))),
    heldenSpeichern());
}
function br(e, t, fest = !1) {
  let n = alleHelden.value.find((t) => t.id === e);
  if (!n) return !1;
  let r = structuredClone(n),
    i = t(r);
  geldBuendeln(r);
  return (
    (r.geaendert = Math.max(Date.now(), n.geaendert + 1)),
    r.protokoll.unshift({
      t: Date.now(),
      art: `Party`,
      text: i,
    }),
    r.protokoll.length > 500 && (r.protokoll.length = 500),
    // 1.157: fest = vom Meister (Regeln, Belohnung), nicht rückgängig zu machen
    (_r = fest ? null : {
      heldId: r.id,
      vorher: n,
      nachher: r.geaendert,
      text: i,
    }),
    (alleHelden.value = alleHelden.value.map((e) => (e.id === r.id ? r : e))),
    heldenSpeichern(),
    zeigeMeldung(i, !fest),
    !0
  );
}
var rueckText = signal(``);
function xr() {
  let e = _r,
    t = alleHelden.value.find((t) => t.id === e?.heldId);
  if (!e || !t) return;
  if (t.geaendert !== e.nachher) {
    (zeigeMeldung(
      `Rückgängig nicht mehr möglich – der Held wurde seitdem geändert.`,
      !1,
    ),
      (_r = null));
    return;
  }
  let n = structuredClone(e.vorher);
  ((n.geaendert = Date.now()),
    n.protokoll.unshift({
      t: Date.now(),
      art: `Rückgängig`,
      text: e.text,
    }),
    (alleHelden.value = alleHelden.value.map((e) => (e.id === n.id ? n : e))),
    (_r = null),
    (rueckText.value = ``),
    heldenSpeichern(),
    zeigeMeldung(`Rückgängig: ${e.text}`, !1));
}
function Sr(e) {
  let t = new Blob([JSON.stringify(e, null, 1)], {
      type: `application/json`,
    }),
    n = document.createElement(`a`);
  ((n.href = URL.createObjectURL(t)),
    (n.download = `${(e.name || `Held`).replace(/[^\wäöüÄÖÜß -]/g, ``)}.held.json`),
    n.click(),
    setTimeout(() => URL.revokeObjectURL(n.href), 2e3));
}
var Cr = `dsa41.sicherung`,
  wr = signal(Number(localStorage.getItem(Cr)) || 0);
function Tr(e, t) {
  let n = new Blob([JSON.stringify(t, null, 1)], {
      type: `application/json`,
    }),
    r = document.createElement(`a`);
  ((r.href = URL.createObjectURL(n)),
    (r.download = e),
    r.click(),
    setTimeout(() => URL.revokeObjectURL(r.href), 2e3));
}
function Er() {
  let e = new Date();
  (Tr(`DSA-Helden-${e.toISOString().slice(0, 10)}.helden.json`, {
    format: `dsa41-heldenbogen`,
    version: __APP_VERSION__,
    datum: e.toISOString(),
    helden: alleHelden.value,
  }),
    (wr.value = e.getTime()),
    localStorage.setItem(Cr, String(e.getTime())),
    zeigeMeldung(`${nHelden(alleHelden.value.length)} gesichert`, !1));
}



navigator.storage?.persist && navigator.storage.persist().catch(() => {});
var Ar = Symbol.for(`pv`),
  jr = 0;
Array.isArray;
function jsx(e, t, n, r, i, a) {
  t ||= {};
  var o,
    s,
    c = t;
  if (`ref` in c && typeof e != `function`)
    for (s in ((c = {}), t)) s == `ref` ? (o = t[s]) : (c[s] = t[s]);
  var u = {
    type: e,
    props: c,
    key: n,
    ref: o,
    __k: null,
    __: null,
    __b: 0,
    __e: null,
    __c: null,
    constructor: Ar,
    __v: --jr,
    __i: -1,
    __u: 0,
  };
  return (
    (i || a) && ((u.__source = i), (u.__self = a)),
    l.vnode && l.vnode(u),
    u
  );
}
var EIG_FARBEN = {
    MU: `#C00000`,
    KL: `#7030A0`,
    IN: `#00B050`,
    CH: `#6b6b6b`,
    FF: `#FFD700`,
    GE: `#0070C0`,
    KO: `#bdbdbd`,
    KK: `#ED7D31`,
  },
  Nr = [],
  Pr = 0;
function sheetZurueck(e, t) {
  // 1.156: beim Schließen gilt der Stand von jetzt, nicht der vom Öffnen
  let zu = useRef(t);
  zu.current = t;
  useEffect(() => {
    if (!e) return;
    let n = ++Pr;
    Nr.push(n);
    let r = (e) => {
      e.key === `Escape` && Nr[Nr.length - 1] === n && sheetSchliessen();
    };
    (window.addEventListener(`keydown`, r),
      history.pushState(
        {
          sheet: n,
        },
        ``,
      ));
    let i = (ev) => {
      Nr[Nr.length - 1] === n && ((popWeg = ev), Nr.pop(), zu.current());
    };
    return (
      window.addEventListener(`popstate`, i),
      () => {
        (window.removeEventListener(`keydown`, r),
          window.removeEventListener(`popstate`, i));
        let e = Nr.indexOf(n);
        e >= 0 && Nr.splice(e, 1);
      }
    );
  }, [e]);
}
// 1.93.1: Solange ein Fenster offen ist, bleibt die Seite dahinter stehen (auch wenn das Fenster selbst nicht scrollt).
// Zähler, weil Fenster übereinander liegen können; die Scrollposition wird beim Schließen wiederhergestellt.
// 1.164: Ein „Zurück“ gilt nur einmal: Wer es verbraucht hat, trägt das Ereignis ein; eigene history.back()-Aufrufe zählen gar nicht
var popWeg = null,
  stillePops = [],
  stillZurueck = () => (stillePops.push(Date.now()), history.back()),
  stillerPop = () => { stillePops = stillePops.filter((t) => Date.now() - t < 600); return stillePops.shift() !== void 0; };
var scrollSperren = 0,
  scrollSperrY = 0;
function scrollSperre(an) {
  let b = document.body;
  if (an) {
    if (scrollSperren++ === 0) {
      scrollSperrY = window.scrollY;
      Object.assign(b.style, { position: `fixed`, top: `-${scrollSperrY}px`, left: `0`, right: `0`, width: `100%` });
      document.documentElement.classList.add(`scroll-gesperrt`);
    }
  } else if (scrollSperren > 0 && --scrollSperren === 0) {
    Object.assign(b.style, { position: ``, top: ``, left: ``, right: ``, width: `` });
    document.documentElement.classList.remove(`scroll-gesperrt`);
    window.scrollTo(0, scrollSperrY);
  }
}



/** 1.160: schließt nach einer Wartezeit nur das Fenster, das beim Start offen war */
function diesesSchliessen() {
  let n = Nr[Nr.length - 1];
  return () => Nr[Nr.length - 1] === n && sheetSchliessen();
}
// ein Doppeltipp auf „Fertig“ darf nicht zweimal zurückgehen
var schliesstBis = 0,
  sheetSchliessen = () => {
    if (Date.now() < schliesstBis) return;
    schliesstBis = Date.now() + 120;
    history.back();
  };





// Rasse → Kultur nach Wege der Helden S. 25–38 (u = übliche, m = mögliche; alles andere unpassend)
var MS_ = `Mittelländische Städte`,
  ML_ = `Mittelländische Landbevölkerung`,
  AN_ = `Andergast und Nostria`,
  SV_ = `Svellttal und Nordlande`,
  TS_ = `Tulamidische Stadtstaaten`,
  RASSE_KULTUR = {
    Mittelländer: { u: [MS_, ML_, AN_, `Bornland`, SV_, `Almada`, `Horasreich`, `Zyklopeninseln`, `Maraskan`, `Südaventurien`, `Bukanier`], m: [`Aranien`, TS_, `Thorwal`, `Mhanadistan`, `Amazonenburg`] },
    Tulamiden: { u: [`Aranien`, `Mhanadistan`, TS_, `Novadis (Männer)`, `Novadis (Frauen)`, `Ferkina`, `Zahori`, `Maraskan`, `Südaventurien`, `Bukanier`], m: [MS_, `Almada`, `Amazonenburg`] },
    Thorwaler: { u: [`Thorwal`, `Fjarninger`, `Gjalskerland`], m: [MS_, ML_, AN_, `Bornland`, SV_, `Südaventurien`, TS_, `Bukanier`] },
    Nivesen: { u: [`Nivesenstämme`, `Nuanaä-Lie`], m: [MS_, ML_, `Bornland`, SV_, `Thorwal`, `Gjalskerland`, `Fjarninger`, `Norbardensippe`] },
    Norbarden: { u: [`Norbardensippe`], m: [MS_, ML_, `Bornland`, `Thorwal`, SV_, `Nivesenstämme`, `Gjalskerland`] },
    Trollzacker: { u: [`Trollzacken`], m: [`Ferkina`, ML_, `Aranien`] },
    Rochshaz: { u: [`Trollzacken`], m: [] },
    Waldmenschen: { u: [`Dschungelstämme`, `Verlorene Stämme`, `Miniwatu`, `Darna`, `Südaventurien`, `Bukanier`], m: [`Tocamuyac`, `Horasreich`, `Aranien`, TS_] },
    Tocamuyac: { u: [`Tocamuyac`], m: [`Dschungelstämme`, `Miniwatu`, `Waldinsel-Utulu`, `Südaventurien`, `Bukanier`, `Aranien`, TS_, MS_] },
    Utulus: { u: [`Waldinsel-Utulu`, `Dschungelstämme`, `Verlorene Stämme`, `Südaventurien`, `Bukanier`], m: [`Aranien`, `Tocamuyac`, TS_] },
    Auelfen: { u: [`Auelfische Sippe`, `Steppenelfische Sippe`, `Elfische Siedlung`], m: [`Waldelfische Sippe`, AN_, `Bornland`, MS_, ML_, `Norbardensippe`, SV_, `Almada`] },
    Waldelfen: { u: [`Waldelfische Sippe`], m: [`Auelfische Sippe`, `Steppenelfische Sippe`, `Elfische Siedlung`, MS_, ML_, `Norbardensippe`, SV_] },
    Firnelfen: { u: [`Firnelfische Sippe`], m: [`Auelfische Sippe`, `Steppenelfische Sippe`, `Elfische Siedlung`, `Fjarninger`, `Gjalskerland`, `Nivesenstämme`, `Norbardensippe`, `Thorwal`] },
    Halbelfen: { u: [`Elfische Siedlung`, MS_, ML_, AN_, `Almada`, SV_, `Nivesenstämme`, `Norbardensippe`], m: [`Auelfische Sippe`, `Waldelfische Sippe`, `Firnelfische Sippe`, `Aranien`, `Thorwal`, `Horasreich`, `Bornland`, `Fjarninger`, `Gjalskerland`] },
    "Zwerge (Erz-/Hügelzwerge)": { u: [`Erzzwerge`, `Hügelzwerge`], m: [`Ambosszwerge`, `Brillantzwerge`, MS_, ML_, `Thorwal`, AN_, TS_, SV_] },
    Brillantzwerge: { u: [`Brillantzwerge`], m: [`Ambosszwerge`, `Erzzwerge`, `Hügelzwerge`, MS_, ML_, TS_] },
    Ambosszwerge: { u: [`Ambosszwerge`], m: [`Erzzwerge`, `Brillantzwerge`, `Hügelzwerge`, MS_, ML_, `Thorwal`, AN_, TS_, SV_] },
    "Wilde Zwerge": { u: [`Brobim`], m: [] },
    Orks: { u: [`Orkland-Orks`, `Yurach`, `Svellttal-Besatzer`], m: [AN_, MS_, `Südaventurien`, SV_, `Thorwal`] },
    Orkfrauen: { u: [`Orkland-Orks`, `Yurach`, `Svellttal-Besatzer`], m: [AN_, MS_, `Südaventurien`, SV_, `Thorwal`] },
    Halborks: { u: [`Yurach`], m: [`Svellttal-Besatzer`, SV_, AN_, MS_, `Gjalskerland`] },
    Goblins: { u: [`Goblinstamm`, `Goblinbande`, `Festumer Ghetto`, MS_], m: [SV_, ML_, AN_, `Orkland-Orks`, `Yurach`] },
    Goblinfrauen: { u: [`Goblinstamm`, `Goblinbande`, `Festumer Ghetto`, MS_], m: [SV_, ML_, AN_, `Orkland-Orks`, `Yurach`] },
    Achaz: { u: [`Stammes-Achaz`, `Archaische Achaz`], m: [`Südaventurien`, `Maraskan`] },
    "Maraskan-Achaz": { u: [`Stammes-Achaz`, `Archaische Achaz`], m: [`Südaventurien`, `Maraskan`] },
  };

// 1.32: Farben für Professionen (nach Kultur, WdH S. 39–92) und Vor-/Nachteile (Empfehlungen von Rasse, Kultur, Profession)
var wdhFarben = signal(null),
  wdhFarbenLaden = null;
function wdhFarbenHolen() {
  return (
    wdhFarbenLaden ||
      (wdhFarbenLaden = fetch(`daten/wdh-farben-2.json`)
        .then((e) => (e.ok ? e.json() : {}))
        .then((e) => (wdhFarben.value = e))
        .catch(() => ((wdhFarbenLaden = null), (wdhFarben.value = {})))),
    wdhFarben.value
  );
}
var PROF_KAT = {},
  _pk = (e, t) => t.forEach((t) => (PROF_KAT[t] = e));
(_pk(`K`, [`Amazone`, `Fähnrich`, `Gardist`, `Gladiator`, `Jahrmarktskämpfer`, `Krieger`, `Ritter`, `Schwertgeselle`, `Soldat`, `Söldner`, `Stammeskrieger`, `Aranischer Sippenkrieger`]),
  _pk(`R`, [`Botenreiter`, `Entdecker`, `Fernhändler`, `Fischer`, `Fuhrmann`, `Grenzjäger`, `Großwildjäger`, `Sklavenjäger`, `Kopfgeldjäger`, `Hirte`, `Jäger`, `Karawanenführer`, `Kundschafter`, `Prospektor`, `Schiffer`, `Schmuggler`, `Seefahrer`, `Straßenräuber`]),
  _pk(`G`, [`Ausrufer`, `Barde`, `Bettler`, `Dieb`, `Einbrecher`, `Gaukler`, `Händler`, `Herold`, `Hofkünstler`, `Höfling`, `Kurtisane`, `Hure`, `Privatlehrer`, `Schriftsteller`, `Spitzel`, `Streuner`, `Taugenichts`, `Tänzer`]),
  _pk(`H`, [`Bader`, `Bauer`, `Bergmann`, `Domestik`, `Edelhandwerker`, `Gelehrter`, `Handwerker`, `Rattenfänger`, `Schreiber`, `Tagelöhner`, `Tierbändiger`, `Wundarzt`, `Wirt`, `Quacksalber`]),
  _pk(`M`, [`Alchimist`, `Derwisch, Rufer der Macht Rastullahs`, `Druide`, `Durro-Dûn (Tierkrieger)`, `Geode`, `Hexe`, `Kristallomant`, `Magier`, `Scharlatan`, `Schelm`, `Zaubertänzer`, `Zibilja`, `Schamane`, `Elfischer Kämpfer`, `Legendensänger`, `Wildnisläufer`, `Zauberweber`]));
var PROF_STICH = { "Durro-Dûn (Tierkrieger)": [`tierkrieger`], Zaubertänzer: [`sharisad`, `tänzer`, `hazaqi`, `majuna`], "Derwisch, Rufer der Macht Rastullahs": [`derwisch`], "Aranischer Sippenkrieger": [`sippenkrieger`] };



// SF-Voraussetzungen der Kampf-SF aus Wege des Schwerts (S. 74–78)
var SF_VORAUS = {"Ausfall":"KO 12; SF Finte","Beidhändiger Kampf I":"GE 12, SF Linkhand","Beidhändiger Kampf II":"GE 15, SF Beidhändiger Kampf I","Betäubungsschlag":"SF Finte und Wuchtschlag","Blindkampf":"GE 12; TaW Sinnenschärfe 15; SF Kampfgespür; gilt nicht für Fernkampffertigkeiten.","Defensiver Kampfstil":"GE 12, SF Meisterparade","Doppelangriff":"SF Beidhändiger Kampf I","Entwaffnen":"KK 12; SF Binden","Festnageln":"GE 13, KK 13","Finte":"GE 12; AT-Basiswert mindestens 8","Formation":"SF Aufmerksamkeit","Gegenhalten":"MU 15, GE 12; SF Meisterparade","Gezielter Stich":"SF Finte","Halbschwert":"SF Aufmerksamkeit","Hammerschlag":"MU 15; SF Niederwerfen","Improvisierte Waffen":"IN 12, GE 12; TaW Raufen 10; um die SF auch mit WurfWaffen nutzen zu können, muss der TaW einer Wurfwaffe mindestens 10 betragen.","Kampf im Wasser":"GE 12, TaW Körperbeherrschung 7","Kampfreflexe":"INI-Basiswert 10","Klingentänzer":"GE 15, SF Kampfgespür, Klingensturm, Klingenwand","Klingenwand":"PA-Basiswert 9; SF Defensiver Kampfstil und Kampfreflexe","Linkhand":"KK 10, GE 10","Meisterliches Entwaffnen":"GE 15, SF Entwaffnen","Meisterparade":"PA-Basiswert mindestens 8","Rüstungsgewöhnung I":"KK 10","Rüstungsgewöhnung II":"KK 12; SF Rüstungsgewöhnung I","Schildkampf I":"KK 12; SF Linkhand","Schildkampf II":"KK 15; SF Schildkampf I","Schildspalter":"KK 15; SF Niederwerfen","Schnellziehen":"GE 12, FF 10","Umreißen":"KK 12; SF Finte","Windmühle":"SF Gegenhalten und Wuchtschlag","Wuchtschlag":"KK 12","Gladiatorenstil":"TaW Raufen und Ringen je 7","Ausweichen I":"GE 10","Ausweichen II":"GE 12; SF Ausweichen I und Aufmerksamkeit","Ausweichen III":"GE 15; SF Ausweichen II und Kampfreflexe","Kampfgespür":"IN 15; SF Aufmerksamkeit und Kampfreflexe"};



var Rr = (e) => e.trim().length > 0,
  zr = `dsa41.klapp.`;


// --- 1.35: Nachträgliche Magiebegabung / Spätweihe (WdH S. 257f., WdS S. 169, WdG S. 238) ---
var SPAET_MAGIE = {
    Viertelzauberer: { asp: -6, mr: 0, gp: 5, text: `(MU+IN+CH)/2 − 6 AsP; keine regulären Zaubersprüche, nur Übernatürliche Begabungen und bestimmte SF` },
    Halbzauberer: { asp: 6, mr: 1, gp: 10, text: `(MU+IN+CH)/2 + 6 AsP, MR +1` },
    Vollzauberer: { asp: 12, mr: 2, gp: 20, text: `(MU+IN+CH)/2 + 12 AsP, MR +2` },
  },
  SPAET_WEIHE = {
    alveranisch: { sf: `Spätweihe (alveranische Gottheit)`, kap: 24, ap: [1000, 1500, 2000], text: `24 KaP, Liturgiekenntnis 3` },
    "nicht-alveranisch": { sf: `Spätweihe (nicht-alveranische Gottheit)`, kap: 12, ap: [700, 1000, 1500], text: `12 KaP, Liturgiekenntnis 3` },
  };





var Icon = {
    wuerfel: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: [
        jsx(`rect`, {
          x: `3`,
          y: `3`,
          width: `18`,
          height: `18`,
          rx: `4`,
        }),
        jsx(`circle`, {
          cx: `8.5`,
          cy: `8.5`,
          r: `1.2`,
          fill: `currentColor`,
        }),
        jsx(`circle`, {
          cx: `15.5`,
          cy: `15.5`,
          r: `1.2`,
          fill: `currentColor`,
        }),
        jsx(`circle`, {
          cx: `12`,
          cy: `12`,
          r: `1.2`,
          fill: `currentColor`,
        }),
      ],
    }),
    held: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: [
        jsx(`circle`, {
          cx: `12`,
          cy: `8`,
          r: `4`,
        }),
        jsx(`path`, {
          d: `M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6`,
        }),
      ],
    }),
    buch: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: [
        jsx(`path`, {
          d: `M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z`,
        }),
        jsx(`path`, {
          d: `M4 21V5`,
        }),
        jsx(`path`, {
          d: `M8 7h7`,
        }),
      ],
    }),
    sonne: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: [
        jsx(`circle`, {
          cx: `12`,
          cy: `12`,
          r: `4`,
        }),
        jsx(`path`, {
          d: `M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1`,
        }),
      ],
    }),
    stern: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: jsx(`path`, {
        d: `M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z`,
      }),
    }),
    mehr: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: [
        jsx(`circle`, {
          cx: `5`,
          cy: `12`,
          r: `1.3`,
          fill: `currentColor`,
        }),
        jsx(`circle`, {
          cx: `12`,
          cy: `12`,
          r: `1.3`,
          fill: `currentColor`,
        }),
        jsx(`circle`, {
          cx: `19`,
          cy: `12`,
          r: `1.3`,
          fill: `currentColor`,
        }),
      ],
    }),
    schwert: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: [
        jsx(`path`, {
          d: `M14.5 4H20v5.5L9 20.5 3.5 15z`,
        }),
        jsx(`path`, {
          d: `M6 13l5 5`,
        }),
        jsx(`path`, {
          d: `M4 20l2.5-2.5`,
        }),
      ],
    }),
    stift: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: [
        jsx(`path`, {
          d: `M4 20h4L19 9l-4-4L4 16z`,
        }),
        jsx(`path`, {
          d: `M14 6l4 4`,
        }),
      ],
    }),
    plus: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: jsx(`path`, {
        d: `M12 5v14M5 12h14`,
      }),
    }),
    notiz: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: [
        jsx(`path`, {
          d: `M6 3h9l4 4v14H6z`,
        }),
        jsx(`path`, {
          d: `M14 3v5h5M9 12h7M9 16h5`,
        }),
      ],
    }),
    uhr: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: [
        jsx(`circle`, {
          cx: `12`,
          cy: `12`,
          r: `9`,
        }),
        jsx(`path`, {
          d: `M12 7v5l3 2`,
        }),
      ],
    }),
    wolken: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: jsx(`path`, {
        d: `M4 14a4 4 0 0 1 4-4 5 5 0 0 1 9.6 1.5A3.5 3.5 0 0 1 17 18H7a3 3 0 0 1-3-4z`,
      }),
    }),
    burger: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: jsx(`path`, {
        d: `M4 7h16M4 12h16M4 17h16`,
      }),
    }),
    mond: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: jsx(`path`, {
        d: `M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z`,
      }),
    }),
    tasche: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: [
        jsx(`path`, {
          d: `M5 8h14l-1 12H6z`,
        }),
        jsx(`path`, {
          d: `M9 8a3 3 0 0 1 6 0`,
        }),
      ],
    }),
    gruppe: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: [
        jsx(`circle`, {
          cx: `9`,
          cy: `9`,
          r: `3`,
        }),
        jsx(`circle`, {
          cx: `17`,
          cy: `10`,
          r: `2.5`,
        }),
        jsx(`path`, {
          d: `M3 20c.8-3.2 3.2-5 6-5s5.2 1.8 6 5M15 15.5c2.6-.4 4.8 1 5.5 4`,
        }),
      ],
    }),
    wolke: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: jsx(`path`, {
        d: `M7 18a4 4 0 0 1-.6-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z`,
      }),
    }),
    drucker: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: [
        jsx(`path`, {
          d: `M7 9V3h10v6`,
        }),
        jsx(`rect`, {
          x: `3`,
          y: `9`,
          width: `18`,
          height: `8`,
          rx: `2`,
        }),
        jsx(`path`, {
          d: `M7 14h10v7H7z`,
        }),
      ],
    }),
    hilfe: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: [
        jsx(`circle`, {
          cx: `12`,
          cy: `12`,
          r: `9`,
        }),
        jsx(`path`, {
          d: `M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01`,
        }),
      ],
    }),
    regler: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: [
        jsx(`path`, {
          d: `M4 7h10M18 7h2M4 17h4M12 17h8`,
        }),
        jsx(`circle`, {
          cx: `16`,
          cy: `7`,
          r: `2`,
        }),
        jsx(`circle`, {
          cx: `10`,
          cy: `17`,
          r: `2`,
        }),
      ],
    }),
    auge: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: [
        jsx(`path`, {
          d: `M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z`,
        }),
        jsx(`circle`, {
          cx: `12`,
          cy: `12`,
          r: `3`,
        }),
      ],
    }),
    liste: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: jsx(`path`, {
        d: `M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01`,
      }),
    }),
    flamme: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: jsx(`path`, {
        d: `M12 3c1.5 3 5 5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5.5.3 2 1.2 3 2.2 3.3C11 8 11 5.5 12 3z`,
      }),
    }),
    schliessen: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: jsx(`path`, {
        d: `M6 6l12 12M18 6 6 18`,
      }),
    }),
    pfeil: jsx(`svg`, {
      class: `i`,
      viewBox: `0 0 24 24`,
      children: jsx(`path`, {
        d: `M9 6l6 6-6 6`,
      }),
    }),
  },
  Hr = (e, t, n) => {
    let r = 0,
      i = !1;
    for (let a of Object.keys(e.sf)) {
      let e = sfDaten.get(a);
      e &&
        e.typ === t &&
        String(e.ziel) === n &&
        ((r = i ? Math.max(r, Number(e.wert) || 0) : Number(e.wert) || 0),
        (i = !0));
    }
    return r;
  };













































































var attrEigWahl = `KK`;
// 1.106: gewählte Variante je Zauber (Index, `rev` oder leer)
var zauberVarWahl = {};
// 1.135: Angaben, die von Repräsentation und Sonderfertigkeiten abhängen
function RepOptionen({ held: h, zauber: n, wert: w, setze }) {
  let r = zauberRep(h, n).rep, z = (k, v) => setze({ ...w, [k]: v }), m = metallMalus(h);
  return jsx(Fragment, {
    children: [
      m.z > 0 && jsx(`div`, { class: `small warn`, style: `margin-top:10px`, children: `Metallrüstung angelegt: Zauber +${m.z} erschwert (WdZ S. 31)` }),
      r === `Hex` && jsx(Do, { t: `Einstimmen (bis 3 Aktionen)`, s: `je Aktion 1 ZfP* mehr und 1 Erschöpfung`, children: jsx(Zaehler, { value: w.einstimmen, onChange: (v) => z(`einstimmen`, v), min: 0, max: 3 }) }),
      r === `Ach` && jsx(Do, { t: `Fehlende Kristalle`, s: `je Merkmal ohne Kristall +4 (WdZ S. 325)`, children: jsx(Zaehler, { value: w.kristalle, onChange: (v) => z(`kristalle`, v), min: 0, max: 5 }) }),
      r === `Ach` && jsx(Do, { t: `Passender Schliff für Modifikationen`, s: `sonst doppelte Zuschläge`, children: jsx(SchalterFeld, { checked: w.schliff, onChange: (v) => z(`schliff`, v) }) }),
      kraftkontrolleMoeglich(h, n) && jsx(Do, { t: `Kraftkontrolle`, s: `1 AsP weniger, 1 Erschöpfung, 1 Aktion länger`, children: jsx(SchalterFeld, { checked: w.kraftkontrolle, onChange: (v) => z(`kraftkontrolle`, v) }) }),
      P(h, `Verbotene Pforten`) && jsx(Do, { t: `Verbotene Pforten öffnen`, s: `vorher Selbstbeherrschung +10; Probe +2, fehlende AsP aus LeP, 1W3 LeP, 1 Erschöpfung`, children: jsx(SchalterFeld, { checked: w.pforten, onChange: (v) => z(`pforten`, v) }) }),
      // 1.136: Borbaradianer zahlen mit eigenen LeP, Blutmagie aus dem Vorrat, Zielschwierigkeiten
      r === `Bor` && zauberRep(h, n).eigen && jsx(Do, { t: `Mit Lebensenergie bezahlen`, s: `borbaradianisch: 1 LeP statt 2 AsP (WdZ S. 259)`, children: jsx(SchalterFeld, { checked: w.lepZahlen, onChange: (v) => z(`lepZahlen`, v) }) }),
      blutVorrat(h) > 0 && blutErlaubt(h, n) && jsx(Do, { t: h.magie.otta > 0 ? `Mit Ottagaldr bezahlen` : `Mit Blutmagie bezahlen`, s: h.magie.otta > 0 ? `${blutVorrat(h)} AsP der Mannschaft; Probe +2, 1W6 AsP mehr, 2 Erschöpfung` : `${blutVorrat(h)} AsP aus Blut vorhanden${istBeschwoerung(n) ? `; Kontrollprobe danach erschwert` : `; Probe +2, Kosten +5 % (mindestens 2)`}`, children: jsx(SchalterFeld, { checked: w.blut, onChange: (v) => setze({ ...w, blut: v, blutBesch: istBeschwoerung(n) }) }) }),
      h.zauber?.[`Unitatio Geistesbund`] && n !== `Unitatio Geistesbund` && jsx(Do, { t: `Im UNITATIO-Bund`, s: `als Bundführer: ZfP* der anderen, Kosten geteilt (LC S. 265)`, children: jsx(SchalterFeld, { checked: w.bund, onChange: (v) => z(`bund`, v) }) }),
      w.bund && jsx(Fragment, { children: [
        jsx(Do, { t: `Weitere Beteiligte`, s: `ohne den Bundführer`, children: jsx(Zaehler, { value: w.bundN, onChange: (v) => setze({ ...w, bundN: v, bundOk: Math.min(v, w.bundOk) }), min: 1, max: 20 }) }),
        jsx(Do, { t: `davon Probe gelungen`, s: `je 1 ZfP*`, children: jsx(Zaehler, { value: w.bundOk, onChange: (v) => z(`bundOk`, v), min: 0, max: w.bundN }) }),
        jsx(Do, { t: `Zusätzlich durch Zauber vereinigen`, s: `halbe ZfP* der anderen abzüglich des einen Punkts`, children: jsx(Zaehler, { value: w.bundSF, onChange: (v) => z(`bundSF`, v), min: 0, max: 99 }) }),
        jsx(Do, { t: `Fremde Repräsentationen`, s: `je +1 auf die Probe`, children: jsx(Zaehler, { value: w.bundFremd, onChange: (v) => z(`bundFremd`, v), min: 0, max: 10 }) }),
      ] }),
      jsx(ZauberUnterbrechen, {}),
      vnWirkungS(h, `Zielschwierigkeiten`) && jsx(Fragment, { children: [
        jsx(`label`, { class: `fl`, children: `Entfernung zum Ziel (Zielschwierigkeiten)` }),
        jsx(`select`, { class: `f`, 'aria-label': `Entfernung zum Ziel`, value: String(w.zielStufe), onChange: (x) => z(`zielStufe`, Number(x.target.value)), children: ZIEL_STUFEN.map((t, i) => jsx(`option`, { value: String(i), children: i ? `${t} (+${2 * i})` : t }, i)) }),
        w.zielStufe > 0 && jsx(Do, { t: `Größe, Bewegung, Sicht, Deckung`, s: `Summe wie beim Fernkampf`, children: jsx(Zaehler, { value: w.zielMod, onChange: (v) => z(`zielMod`, v), min: -10, max: 30 }) }),
      ] }),
    ],
  });
}









































var lo = signal(null),
  uo = (e) => {
    lo.value = e;
  };


var mo = signal(null),
  ho = (e, t) => {
    mo.value = {
      art: e,
      name: t,
    };
  },
  go = (e, t, n) => {
    ((letzterWurf.value = e),
      heldAendern(
        (e) => {
          Object.assign(e, structuredClone(n));
        },
        {
          art: t,
          text: e.text,
        },
      ));
  };




var offeneProbe = signal(null),
  letzterWurf = signal(null),
  probeOeffnen = (e, t) => {
    (nutzZaehlen(e, t),
      (offeneProbe.value = {
        art: e,
        name: t,
      }));
  },
  Co = {};
var wurfVibriert = new WeakSet();

var wurfLabel = {
  krit: `Kritischer Erfolg!`,
  patzer: `Patzer!`,
  ok: `Erfolg`,
  bad: `Misserfolg`,
};


var To = (e) => (e.grad <= 0 ? 2 : 5 * e.grad);
function Eo() {
  let e = offeneProbe.value,
    t = aktHeld.value,
    n = heldWerte.value,
    [r, i] = useState(0),
    [a, o] = useState(!1),
    [s, c] = useState({}),
    [l, u] = useState(0),
    [d, f] = useState(!1),
    [p, m] = useState(!1),
    [h, g] = useState(!1),
    [_, v] = useState(null),
    [y, b] = useState(0),
    // 1.135: Angaben zur Repräsentation, Kraftkontrolle, Verbotene Pforten
    [repOpt, setRepOpt] = useState({ kristalle: 0, schliff: !0, einstimmen: 0, kraftkontrolle: !1, pforten: !1, lepZahlen: !1, blut: !1, blutBesch: !1, zielStufe: 0, zielMod: 0, bund: !1, bundN: 1, bundOk: 1, bundSF: 0, bundFremd: 0 }),
    [x, S] = useState(!1),
    [C, ee] = useState(!1),
    [te, w] = useState(!1),
    [T, ne] = useState(Ta()),
    [opferZusatz, setOpferZusatz] = useState(null),
    [opferPers, setOpferPers] = useState(null),
    [flaeche, setFlaeche] = useState({}),
    [re, D] = useState(`KL`),
    [ie, ae] = useState(``),
    [oe, se] = useState(!1),
    [ce, le] = useState(0),
    [ue, O] = useState(0),
    [de, fe] = useState(0),
    [pe, me] = useState(0),
    [he, ge] = useState(0),
    [_e, ve] = useState(0),
    [ye, be] = useState(1),
    [xe, Se] = useState(null),
    [Ce, we] = useState(``),
    [stand, setStand] = useState(null);
  if (
    (useEffect(() => {
      (i(0),
        o(!1),
        c({}),
        u(0),
        f(!1),
        m(!1),
        v(null),
        S(!1),
        ee(!1),
        w(!1),
        ne(Ta()),
        setOpferZusatz(null),
        setOpferPers(null),
        setFlaeche({}),
        (weitereZiele.value = []),
        ae(``),
        se(!1),
        le(0),
        O(0),
        fe(0),
        me(0),
        ge(0),
        ve(0),
        be(1),
        Se(null),
        we(``),
        g(!!(e && e.art === `zau` && e.name && Co[e.name])));
    }, [e?.art, e?.name]),
    !e || !t || !n)
  )
    return null;
  let { art: k, name: A } = e,
    Te = ``,
    Ee = ``,
    De = ``,
    Oe = ``,
    ke = [],
    Ae = !1,
    je = ``;
  if (k === `eig`)
    ((Te = `${A}-Probe`),
      (De = `Wert ${n.eig[A]}`),
      (ke = fa(t, `Eigenschaftsprobe`, A)));
  else if (k === `tal`) {
    let e = talentDaten.get(A),
      r = t.talente[A];
    ((Te = A),
      (Ee = e.probe.join(` / `)),
      (De = `TaW ${r?.taw ?? `–`}`),
      (Oe = r?.spez ?? ``),
      (ke = fa(t, `Talentprobe`, A, e.gruppe)),
      e.be &&
        e.be !== `-` &&
        n.beEff > 0 &&
        (je = `BE-Regel ${e.be}: eBE wird automatisch eingerechnet.`));
  } else if (k === `zau`) {
    let e = zauberDaten.get(A),
      n = t.zauber[A];
    ((Te = A),
      (Ee = e.probe.join(` / `)),
      (De = `ZfW ${n?.zfw ?? `–`}`),
      (Oe = n?.spez ?? ``),
      (ke = fa(t, `Zauberprobe`, A, ``, e.merkmale)),
      (Ae = /\+MR/i.test(e.notiz)),
      (je = [
        e.kosten && `Kosten ${e.kosten}`,
        e.zd && `ZD ${e.zd}`,
        e.rw && `RW ${e.rw}`,
        e.wd && `WD ${e.wd}`,
        e.wirkung && e.wirkung + (e.quelle ? ` (${e.quelle})` : ``),
      ]
        .filter(Boolean)
        .join(` · `)));
  } else {
    let e = A ? liturgieDaten.get(A) : null;
    ((Te = A ?? `Liturgiekenntnis`),
      (Ee = t.liturgiekenntnis.probe.join(` / `)),
      (De = `LkW ${t.liturgiekenntnis.taw ?? `–`}`),
      (ke = fa(t, `Liturgieprobe`, Te)),
      e &&
        (je = [
          ea(t, e.name)
            ? `primäre Segnung: wie Grad 0 (−2, 2 KaP)`
            : e.grad !== `` && `Grad ${Bi[Number(e.grad)]}`,
          e.mod !== `` &&
            !ea(t, e.name) &&
            `Mod. ${mitVorzeichen(Number(e.mod))}`,
          e.kap !== `` && !ea(t, e.name) && `${e.kap} KaP`,
          e.ziel && `Ziel ${e.ziel}`,
          e.rw && `RW ${e.rw}`,
          e.dauer && `Dauer ${e.dauer}`,
          e.wd && `WD ${e.wd}`,
          e.wirkung + (e.seite ? ` (WdG S. ${e.seite})` : ``),
        ]
          .filter(Boolean)
          .join(` · `)));
  }
  let Me = ke.filter((e) => e.abfrage === `fragen`),
    Ne = k === `zau` && A ? t.zauber[A] : void 0,
    Pe = eigeneReps(t).length ? leitEig(t) : Ne?.rep ? Ca(Ne.rep) : null,
    _fremd = Ne ? fremdRep(t, Ne) : 0,
    Fe = Pe ?? re,
    Ie =
      // 1.160: gewählte Modifikationen gelten auch bei zugeklapptem Bereich
      k === `zau` &&
      (Object.values(T.anzahl).some((e) => e > 0) || T.erzwingen > 0) &&
      Ne
        ? Oa(t, n, Fe, Ne.zfw + (a ? 2 : 0), T, { variante: (zauberVarWahl[A] ?? ``) !== ``, fremd: _fremd > 0, zauber: A, ohneSchliff: zauberRep(t, A).rep === `Ach` && !repOpt.schliff })
        : null,
    Le = ba(t, n, k === `zau`);
  // 1.143: Kosten laufen über „Fertig“, ein eigener Knopf entfällt
  // 1.160: Zahl der Opfer für die Kosten
  let opferZahl = k !== `zau` ? 1 : T.anzahl[15] ? Math.max(2, T.zahl[15] ?? 2) : T.anzahl[14] && mehrereWort(A) ? Math.max(2, T.zahl[14] ?? 2) : /^Transversalis/.test(A) && zauberVariante(A, zauberVarWahl[A] ?? ``)?.name === `Personen mitnehmen` ? Math.max(2, opferPers ?? 2) : 1,
    opferKosten = (wk) => kostenMehrere(A, opferZahl, { stunden: wk?.anzahl ?? 1, zahl: opferZusatz ?? (/Meilen/.test(mehrereFrage(A) ?? ``) ? 1 : null), sch: k === `zau` && zauberRep(t, A).rep === `Sch` }),
    kostenFuer = (wk, sonst, ok) => { let m = opferKosten(wk); return kostenRep(t, A, m?.asp ?? sonst, ok, Ie, m?.fest ? { ...repOpt, festBasis: !0 } : repOpt); };
  let kostenJetzt = k === `zau` && _?.ok && wirkungKostenNeu.value?.asp != null && !x ? kostenFuer(_.wirkung, wirkungKostenNeu.value.asp, !0) : y,
    zauberDauerAkt = () => ((n) => (_?.ok ? n : misslungenAktionen(t, n)))(zauberAktionen(zauberDaten.get(A)?.zd, Ie, Ie ? T.anzahl : {})),
    magisch = !!_ && (k === `zau` || (k === `lit` && !!A)),
    buchen = () => {

                          let e = k === `zau` ? `asp` : `kap`,
                            n = k === `zau` && _?.ok && wirkungKostenNeu.value?.asp != null ? kostenFuer(_.wirkung, wirkungKostenNeu.value.asp, !0) : y,
                            r = ``;
                          if (k === `zau` && n > 0) {
                            // 1.145: angezeigte Kosten buchen (Heilung, neu gewürfelter Schaden), nicht die ursprünglichen
                            let e = ja(t, n);
                            ((n = e.kosten),
                              (r = e.text
                                ? `Zaubern auf Kraftlinie / im Nodix (WdZ S. 368)${e.text} – abgebucht: ${n} AsP`
                                : ``));
                            let i = Na(t, n);
                            i && (r += (r ? ` · ` : ``) + i);
                          }
                          if (k === `lit`) {
                            let e = xe && xe.ok && y >= To(xe) ? xe.perm : 0;
                            (heldAendern(
                              (t) => {
                                na(t, n, e);
                                imKampf(t) && handlungBuchen(t, 2);
                              },
                              {
                                art: `KaP`,
                                text: `${Te}: −${n} KaP${e ? `, davon ${e} permanent` : ``}`,
                              },
                            ),
                              e && zeigeMeldung(`${e} KaP permanent eingesetzt (KaP-Maximum −${e}).`),
                              S(!0));
                          } else
                            (heldAendern(
                              (t) => {
                                // 1.135: Verbotene Pforten – fehlende AsP aus LeP 1:1, dazu 1W3 LeP und 1 Erschöpfung (WdZ S. 33)
                                // 1.136: Bezahlung mit LeP (Borbaradianer, je 2 AsP 1 LeP) oder aus dem Blutvorrat
                                let ganz = n;
                                // 1.149: Zaubern verbraucht Aktionen der Kampfrunde
                                k === `zau` && imKampf(t) && handlungBuchen(t, zauberDauerAkt(), Te);
                                k === `zau` && repOpt.blut && (n = blutZahlen(t, n));
                                k === `zau` && repOpt.lepZahlen && n > 0 && (J(t, `lep`, -runden(n / 2)), (n = 0));
                                let vp = k === `zau` && repOpt.pforten ? Math.max(0, n - berechneWerte(t).asp) : 0;
                                n > 0 && J(t, e, -n, !0);
                                // Schwacher Astralkörper: je angefangene 12 AsP 1W3 AsP zusätzlich (WdH S. 269)
                                if (k === `zau` && t.vn?.[`Schwacher Astralkörper`]) for (let i = 0; i < Math.ceil(n / 12); i++) J(t, `asp`, -Y(3, Math.random), !0);
                                n = ganz;
                                k === `zau` && repOpt.pforten && (J(t, `lep`, -(vp + Y(3, Math.random))), (t.erschoepfung = (t.erschoepfung ?? 0) + 1));
                                k === `zau` && (t.erschoepfung = (t.erschoepfung ?? 0) + (repOpt.kraftkontrolle && kraftkontrolleMoeglich(t, A) ? 1 : 0) + (zauberRep(t, A).rep === `Hex` ? repOpt.einstimmen : 0));
                                // 1.97.1: LeP- und Erschöpfungskosten der Wirkung (z. B. Ignisphaero) mit abbuchen
                                let wk = k === `zau` && _?.ok ? _.wirkung?.kosten : null;
                                wk?.lep && J(t, `lep`, -wk.lep, !0);
                                wk?.ersch && (t.erschoepfung = (t.erschoepfung ?? 0) + wk.ersch);
                              },
                              {
                                art: e === `asp` ? `AsP` : `KaP`,
                                text: `${Te}: −${n} ${e === `asp` ? `AsP` : `KaP`}${k === `zau` && repOpt.blut ? ` (soweit möglich aus Blut)` : ``}${k === `zau` && repOpt.lepZahlen ? ` (als LeP: Hälfte)` : ``}${k === `zau` && _?.ok && _.wirkung?.kosten?.lep ? `, −${_.wirkung.kosten.lep} LeP` : ``}${k === `zau` && _?.ok && _.wirkung?.kosten?.ersch ? `, +${_.wirkung.kosten.ersch} Erschöpfung` : ``}${r ? ` · ` + r : ``}`,
                              },
                            ),
                              r && zeigeMeldung(r, !1),
                              S(!0));
                        
    },
    angriffsZauber = (k === `zau` && (Ae || ZAUBER_AUF_GEGNER.test(A))) || (k === `lit` && LITURGIE_AUF_GEGNER.has(A)),
    // Zauber gegen Magieresistenz oder mit Schaden brauchen ein Ziel (oder bewusst „ohne Ziel“)
    zielFehlt = [`zau`, `lit`].includes(k) && !_ && zielOffen(t) && angriffsZauber,
    // 1.155: Heil- und Schutzzauber gehen nur an den Gegner, wenn er bewusst gewählt ist
    zielId = angriffsZauber ? kampfZiel.value : hilfsZiel.value,
    zg = magisch && _.ok ? zielGegner(t, zielId) : null,
    wk = _?.wirkung,
    sch = wk?.schaden?.filter((q) => /^(TP|SP)/.test(q.art)) ?? [],
    // 1.159: Ziele mit ihrem Schaden (nur bei Flächenzaubern vom ersten Wert verschieden)
    // 1.169: Variante „Mehrere Ziele“ der -faxius-Zauber: die TP verteilen sich gleichmäßig auf bis zu fünf Opfer (LC)
    geteiltAuf = k === `zau` && zauberVarWahl[A] === `Mehrere Ziele` && zg ? ((l) => l.map((id, i) => [id, Math.floor((sch[0]?.wert ?? 0) / l.length) + (i < (sch[0]?.wert ?? 0) % l.length ? 1 : 0)]))([zielId, ...weitereZiele.value]) : null,
    opferListe = !zg ? [] : geteiltAuf ? geteiltAuf : wk?.abstand ? [[zielId, wk.abstand[0].tp], ...Object.entries(flaeche).filter(([id, n]) => n > 0 && id !== zielId).map(([id, n]) => [id, wk.abstand[n - 1]?.tp ?? 0])].filter(([, tp]) => tp > 0) : [zielId, ...(k === `zau` && T.anzahl[15] ? weitereZiele.value : [])].map((id) => [id]),
    symbole = magisch
      ? [
          ...sch.map((q) => schadenSymbol(q.wert, q.art)),
          ...(EFFEKT_KATALOG[A]?.heil ? [] : (wk?.schaden ?? []).filter((q) => q.art === `LeP` || q.art === `AuP`)).map((q) => ({ art: q.art === `AuP` ? `aup` : A === `Schwarz und Rot` ? `schaden` : `heil`, wert: q.wert, lbl: q.art })),
          ...(kostenJetzt > 0 ? [{ art: k === `zau` ? `asp` : `kap`, wert: kostenJetzt, lbl: k === `zau` ? `AsP` : `KaP` }] : []),
        ]
      : void 0,
    fertig = (schliesst = !1) => {
      // 1.154: ein Doppeltipp schickt den Zauber nur einmal
      if (fertigVon === _) return;
      _ && (fertigVon = _);
      magisch && !x && (kostenJetzt > 0 ? buchen() : imKampf(t) && heldAendern((h) => handlungBuchen(h, k === `zau` ? zauberDauerAkt() : 2, k === `zau` ? Te : ``), { art: `Kampf`, text: `${Te}: Aktion verbraucht` }));
      if (zg) {
        // 1.155: Schaden nur, wenn der Zauber das Ziel selbst verletzt; Reversalis ohne Standardwirkung
        let revers = /\(Reversalis\)$/.test(wk?.name ?? ``),
          vari = k === `zau` ? zauberVariante(A, zauberVarWahl[A] ?? ``) : null,
          s0 = !revers && !OHNE_SCHADEN_AM_ZIEL.test(A) ? sch[0] : null,
          elem = wk?.element ?? wk?.sonder?.element ?? ``,
          kd = wk ? katalogDauer(wk.name, { p: wk.p, w: wk.wert }) : null,
          // Nebenwirkungen richten sich nach dem Schaden am jeweiligen Ziel
          effFuer = (tp) => {
            let eff = zauberAufGegner(wk?.name ?? A, { p: wk?.p ?? _.punkte ?? 0, w: wk?.wert ?? 0, tp, element: elem, mods: wk?.mods ?? {}, dauer: wk ? wirkungDauer(kd ? { ...wk, wd: kd } : wk) : null, variante: vari ? (vari.rev ? `Reversalis` : vari.name) : `` });
            // Spontane Modifikation „Wirkungsdauer“
            /Wirkungsdauer verdoppelt|doppelte Wirkungsdauer/i.test(_.text ?? ``) && (eff.rest = Math.min(999, eff.rest * 2));
            return eff;
          };
        let meld = (sw) => ({
          n: A,
          ...(vari ? { variante: vari.rev ? `Reversalis` : vari.name } : {}),
          zauber: !0,
          ...(elem ? { element: elem, p: wk?.p ?? 0 } : {}),
          ...((f) => (f.length ? { folgen: f } : {}))(revers || vari ? [] : zauberFolgen(A, wk?.p ?? _.punkte ?? 0)),
          ...(s0 ? { schaden: { tp: sw ?? s0.wert, tpA: /\(A\)/.test(s0.art), sp: /^SP/.test(s0.art), ...(/^Fulminictus/.test(A) ? { keineWunde: !0 } : {}) } } : {}),
          ...(!revers && !vari && ZAUBER_HINWEIS[A] ? { hinweis: ZAUBER_HINWEIS[A] } : {}),
          eff: effFuer(s0 ? (sw ?? s0.wert) : 0),
          text: [sw != null && s0 && sw !== s0.wert ? `Schaden ${sw} TP nach Abstand vom Zentrum.` : wk?.teile?.map((q) => q.t ?? q.wert).join(``), sw === s0?.wert || sw == null ? wk?.neben : ``].filter(Boolean).join(` `).slice(0, 400),
        });
        // 1.159: mehrere Gegner (WdZ S. 24) und Flächenzauber mit Schaden nach Abstand; lange Zauber wirken erst am Ende
        let ziele = opferListe.map(([id, tp]) => ({ id, zn: zielGegner(t, id)?.name ?? ``, daten: meld(tp) })).filter((q) => q.zn),
          spaeter = !1;
        k === `zau` && heldAendern((h) => { spaeter = wirkungVormerken(h, Te, ziele); });
        spaeter || ziele.forEach((q) => angriffMelden(t, q.daten, q.id));
        zeigeMeldung(spaeter ? `${A} wirkt am Ende der Zauberdauer` : `${A} auf ${ziele.map((q) => q.zn).join(`, `)} an den Meister geschickt`, !1);
      }
      schliesst === !0 || sheetSchliessen();
    };
  return jsx(Sheet, {
    open: !0,
    onClose: () => {
      // 1.155: ein gewürfelter Zauber verschwindet nicht einfach mit dem Fenster
      if (magisch && !x && _ && fertigVon !== _ && !globalThis.__ohneFrage && (kostenJetzt > 0 || zg) && confirm(`${Te} ist gewürfelt, aber noch nicht abgerechnet.\n\nOK: jetzt abrechnen${zg ? ` und an den Meister schicken` : ``}.\nAbbrechen: Wurf verwerfen.`)) fertig(!0);
      zielFrisch();
      offeneProbe.value = null;
    },
    children: [
      jsx(`div`, {
        class: `row`,
        style: `align-items:center`,
        children: [
          jsx(`h3`, {
            class: `grow`,
            style: `margin:0`,
            children: Te,
          }),
          A &&
            [`tal`, `zau`, `lit`].includes(k) &&
            jsx(`button`, {
              class: `icon-btn fav-stern` + (favIst(t, k, A) ? ` an` : ``),
              "aria-label": favIst(t, k, A)
                ? `Favorit entfernen`
                : `Als Favorit anheften`,
              onClick: () => favUmschalten(k, A),
              children: favIst(t, k, A) ? mz(`★`) : mz(`☆`),
            }),
        ],
      }),
      jsx(`div`, {
        class: `muted small`,
        children: [Ee, De].filter(Boolean).join(` · `),
      }),
      je &&
        jsx(`div`, {
          class: `muted small`,
          style: `margin-top:4px`,
          children: je,
        }),
      Le &&
        jsx(`div`, {
          class: `hinweis`,
          children: [
            `Kampfunfähig (`,
            Le,
            `): eigentlich sind keine Proben möglich.`,
          ],
        }),
      !_ &&
        jsx(Fragment, {
          children: [
            jsx(ModWahl, { value: r, onChange: i }),
            Oe &&
              jsx(Do, {
                t: `Spezialisierung: ${Oe}`,
                s: `+2 auf den Wert`,
                children: jsx(SchalterFeld, {
                  checked: a,
                  onChange: o,
                }),
              }),
            [`zau`, `lit`].includes(k) && A && jsx(ZielWahl, { held: t, noetig: angriffsZauber, anzahl: k === `zau` && T.anzahl[15] ? Math.max(2, T.zahl[15] ?? 2) : k === `zau` && zauberVarWahl[A] === `Mehrere Ziele` ? 5 : 1, onWahl: (q) => Ae && u(q ? gegnerMR(q) : 0), onWeitere: (ids) => Ae && k === `zau` && kampfGegner(t).length > 1 && ids.length > 0 && u(Math.max(0, ...ids.map((id) => gegnerMR(zielGegner(t, id)) || 0))) }),
            Ae &&
              jsx(Fragment, {
                children: [
                  jsx(`label`, {
                    class: `fl`,
                    children: `MR des Ziels (Probe +MR; 0 bei freiwilligem Ziel)`,
                  }),
                  jsx(Zaehler, {
                    value: l,
                    onChange: u,
                    min: 0,
                  }),
                ],
              }),
            k === `zau` &&
              regelAn(t, `ZauberOpt`) &&
              jsx(Fragment, {
                children: [
                  !!(A && Co[A]) &&
                    jsx(Do, {
                      t: `Folgeversuch (+${folgeZuschlag(t, A) * Co[A]})`,
                      s: `nach misslungenem Versuch`,
                      children: jsx(SchalterFeld, {
                        checked: h,
                        onChange: g,
                      }),
                    }),
                  n.beEff > 2 &&
                    jsx(Do, {
                      t: `Gesten nötig (BE−2 = +${n.beEff - 2})`,
                      s: `nicht bei reinen Blick- oder Willenszaubern`,
                      children: jsx(SchalterFeld, {
                        checked: d,
                        onChange: f,
                      }),
                    }),
                  jsx(Do, {
                    t: `Passende Gewandung (−2)`,
                    children: jsx(SchalterFeld, {
                      checked: p,
                      onChange: m,
                    }),
                  }),
                ],
              }),
            ke
              .filter((e) => e.abfrage !== `fragen`)
              .map((e) =>
                jsx(
                  `div`,
                  {
                    class: `small muted`,
                    style: `margin-top:8px`,
                    children: [
                      `SF `,
                      e.name,
                      `: wird automatisch berücksichtigt (`,
                      mitVorzeichen(-Number(e.wert) || 0),
                      `)`,
                    ],
                  },
                  e.name,
                ),
              ),
            jsx(VNWahl, { liste: Me, sf: s, setze: c }),
            vnTeilen(Me).rest.map((e) =>
              jsx(
                Do,
                {
                  t: e.label ?? `SF ${e.name}`,
                  s: e.text,
                  children:
                    String(e.wert).trim() === `?`
                      ? jsx(Zaehler, {
                          value: Number(s[e.name]) || 0,
                          onChange: (t) =>
                            c({
                              ...s,
                              [e.name]: t,
                            }),
                          min: 0,
                        })
                      : jsx(SchalterFeld, {
                          checked: !!s[e.name],
                          onChange: (t) =>
                            c({
                              ...s,
                              [e.name]: t,
                            }),
                        }),
                },
                e.name,
              ),
            ),
            k === `zau` &&
              Ne &&
              jsx(`div`, {
                class: `card`,
                style: `background:var(--surface2);box-shadow:none;margin-top:14px`,
                children: [
                  jsx(`button`, {
                    class: `klapp`,
                    onClick: () => w(!te),
                    children: [
                      jsx(`span`, {
                        class: `grow`,
                        style: `font-weight:600`,
                        children: `Spontane Modifikationen`,
                      }),
                      jsx(`span`, {
                        class: `small muted`,
                        children: Ie
                          ? `${Ie.anz} · ${mitVorzeichen(Ie.erschw)}`
                          : `keine`,
                      }),
                    ],
                  }),
                  te &&
                    jsx(Fragment, {
                      children: [
                        !Ne.rep &&
                          jsx(`div`, {
                            class: `small muted`,
                            style: `margin-top:6px`,
                            children: [
                              `Repräsentation: `,
                              jsx(`span`, {
                                class: `chips`,
                                style: `display:inline-flex`,
                                children: xa.slice(0, 5).map((e) =>
                                  jsx(
                                    `button`,
                                    {
                                      class: `chip`,
                                      onClick: () =>
                                        heldAendern((t) => {
                                          t.zauber[A].rep = e;
                                        }),
                                      children: e,
                                    },
                                    e,
                                  ),
                                ),
                              }),
                            ],
                          }),
                        !Pe &&
                          jsx(`div`, {
                            style: `margin-top:8px`,
                            children: [
                              jsx(`div`, {
                                class: `small muted`,
                                children: `Leiteigenschaft der Repräsentation`,
                              }),
                              jsx(G, {
                                value: re,
                                options: [
                                  [`KL`, `KL (Magier, Druiden …)`],
                                  [`IN`, `IN (Elfen, Hexen …)`],
                                ],
                                onChange: D,
                              }),
                            ],
                          }),
                        _fremd > 0 &&
                          !P(t, `Matrixverständnis`) &&
                          jsx(`div`, {
                            class: `small warn`,
                            style: `margin-top:6px`,
                            children: `Fremde Repräsentation (${Ne.rep}): spontane Modifikationen sind nur mit der SF Matrixverständnis möglich (WdZ S. 18).`,
                          }),
                        jsx(`div`, {
                          class: `small muted`,
                          style: `margin-top:6px`,
                          children: [
                            Ne.rep ? `${Ne.rep}, ` : ``,
                            Fe,
                            ` `,
                            n.eig[Fe],
                            `: höchstens `,
                            Oa(t, n, Fe, Ne.zfw, Ta(), { zauber: A }).maxAnz,
                            ` Modifikationen, ZfP-Einsatz bis ZfW `,
                            Ne.zfw,
                          ],
                        }),
                        wa.map((e) =>
                          jsx(
                            `div`,
                            {
                              class: `row`,
                              style: `margin-top:8px`,
                              children: [
                                jsx(`div`, {
                                  class: `grow`,
                                  children: [
                                    jsx(`div`, {
                                      class: `small`,
                                      children: [
                                        e.name,
                                        ` `,
                                        jsx(`span`, {
                                          class: `muted`,
                                          children: [
                                            `(`,
                                            e.id === 14 || e.id === 15
                                              ? e.hinweis
                                              : mitVorzeichen(e.erschw) +
                                                (e.hinweis
                                                  ? `, ` + e.hinweis
                                                  : ``),
                                            `)`,
                                          ],
                                        }),
                                      ],
                                    }),
                                    e.zahl &&
                                      (T.anzahl[e.id] ?? 0) > 0 &&
                                      jsx(`div`, {
                                        class: `row small`,
                                        style: `margin-top:4px`,
                                        children: [
                                          jsx(`span`, {
                                            class: `muted`,
                                            children: e.zahl,
                                          }),
                                          jsx(Zaehler, {
                                            value: T.zahl[e.id] ?? 2,
                                            min: 2,
                                            onChange: (t) =>
                                              ne({
                                                ...T,
                                                zahl: {
                                                  ...T.zahl,
                                                  [e.id]: t,
                                                },
                                              }),
                                          }),
                                        ],
                                      }),
                                  ],
                                }),
                                e.einmal || e.zahl
                                  ? jsx(SchalterFeld, {
                                      checked: (T.anzahl[e.id] ?? 0) > 0,
                                      onChange: (t) =>
                                        ne({
                                          ...T,
                                          anzahl: {
                                            ...T.anzahl,
                                            [e.id]: +!!t,
                                          },
                                        }),
                                    })
                                  : jsx(Zaehler, {
                                      value: T.anzahl[e.id] ?? 0,
                                      min: 0,
                                      max: 9,
                                      eingabe: !1,
                                      onChange: (t) =>
                                        ne({
                                          ...T,
                                          anzahl: {
                                            ...T.anzahl,
                                            [e.id]: t,
                                          },
                                        }),
                                    }),
                              ],
                            },
                            e.id,
                          ),
                        ),
                        jsx(`div`, {
                          class: `row`,
                          style: `margin-top:8px`,
                          children: [
                            jsx(`div`, {
                              class: `grow small`,
                              children: [
                                `Erzwingen `,
                                jsx(`span`, {
                                  class: `muted`,
                                  children: `(je Punkt −1; 1, 2, 4, 8 … AsP)`,
                                }),
                              ],
                            }),
                            jsx(Zaehler, {
                              value: T.erzwingen,
                              min: 0,
                              max: 8,
                              eingabe: !1,
                              onChange: (e) =>
                                ne({
                                  ...T,
                                  erzwingen: e,
                                }),
                            }),
                          ],
                        }),
                        Ie &&
                          jsx(`div`, {
                            class: `small`,
                            style: `margin-top:8px`,
                            children: [
                              anz(Ie.anz, `Modifikation`, `Modifikationen`),
                              `, Erschwernis `,
                              mitVorzeichen(Ie.erschw),
                              Ie.akt ? `, Zauberdauer +${Ie.akt} Aktionen` : ``,
                              Ie.erzwAsP ? `, +${Ie.erzwAsP} AsP` : ``,
                            ],
                          }),
                        Ie?.fehler &&
                          jsx(`div`, {
                            class: `hinweis`,
                            children: Ie.fehler,
                          }),
                      ],
                    }),
                ],
              }),
            k === `zau` &&
              Aa(t) > 0 &&
              jsx(`div`, {
                class: `small muted`,
                style: `margin-top:8px`,
                children: [
                  `Ort: `,
                  t.magie.ort.typ,
                  ` (Stärke `,
                  t.magie.ort.staerke,
                  `) – Kosten und Kritische Essenz werden beim Abzug berücksichtigt.`,
                ],
              }),
            k === `lit` &&
              A &&
              jsx(`div`, {
                class: `card`,
                style: `background:var(--surface2);box-shadow:none;margin-top:14px`,
                children: [
                  jsx(`button`, {
                    class: `klapp`,
                    onClick: () => se(!oe),
                    children: [
                      jsx(`span`, {
                        class: `grow`,
                        style: `font-weight:600`,
                        children: `Umstände (WdG S. 244)`,
                      }),
                      jsx(`span`, {
                        class: `small muted`,
                        children:
                          [
                            Gi[ce][1] && `Ort ${mitVorzeichen(Gi[ce][1])}`,
                            Ki[ue][1] && `Zeit ${mitVorzeichen(Ki[ue][1])}`,
                            de && `${de}× aufgestuft`,
                            pe && `${pe} Mitbeter`,
                            ye > 1 && `${ye}. Versuch`,
                          ]
                            .filter(Boolean)
                            .join(` · `) || `keine`,
                      }),
                    ],
                  }),
                  oe &&
                    jsx(Fragment, {
                      children: [
                        jsx(vo, {
                          ort: ce,
                          zeit: ue,
                          setOrt: le,
                          setZeit: O,
                        }),
                        jsx(Do, {
                          t: `Aufstufen`,
                          s: `je Stufe +1 Grad und zusätzlich +2; je Kategorie (Ziel, Reichweite, Ritualdauer, Wirkungsdauer) höchstens einmal`,
                          children: jsx(Zaehler, {
                            value: de,
                            onChange: fe,
                            min: 0,
                            max: 4,
                            eingabe: !1,
                          }),
                        }),
                        regelAn(t, `Mitbeter`) &&
                          jsx(Fragment, {
                            children: [
                              jsx(Do, {
                                t: `Mitbeter`,
                                s: `1–6: −1, 7–12: −2, 13–59: −3, ab 60: −5 (Liturgie mind. Andacht)`,
                                children: jsx(Zaehler, {
                                  value: pe,
                                  onChange: me,
                                  min: 0,
                                }),
                              }),
                              jsx(Do, {
                                t: `Akoluthen (Erleichterung)`,
                                s: `je 5 LkP* ihrer Mirakelprobe 1 Punkt, max. 10`,
                                children: jsx(Zaehler, {
                                  value: he,
                                  onChange: ge,
                                  min: 0,
                                  max: 10,
                                }),
                              }),
                              jsx(Do, {
                                t: `Bonus-LkP* mitwirkender Geweihter`,
                                s: `bis 3 Geweihte; je 3 LkP* ihrer um 3 erschwerten Probe 1 Punkt`,
                                children: jsx(Zaehler, {
                                  value: _e,
                                  onChange: ve,
                                  min: 0,
                                }),
                              }),
                            ],
                          }),
                        jsx(Do, {
                          t: `Versuch`,
                          s: `unmittelbare Wiederholung: je Versuch +3`,
                          children: jsx(Zaehler, {
                            value: ye,
                            onChange: be,
                            min: 1,
                            max: 9,
                            eingabe: !1,
                          }),
                        }),
                      ],
                    }),
                  jsx(`div`, {
                    class: `small muted`,
                    style: `margin-top:8px`,
                    children: [
                      `Erschwernis oben = Motivation und Umstände: `,
                      `Notlage −3, göttlicher Auftrag bis −7, eigensüchtig bis +7, beherrscht +12, frisch konvertiert +3, Eidbrecher +3 / Frevler +7, Harmonie mit der Gottheit −2 bis +7, Ziel ist Eidbrecher +2 / Frevler +5 (WdG S. 244)`,
                    ],
                  }),
                  Yi(t) > 0 &&
                    jsx(`div`, {
                      class: `small muted`,
                      style: `margin-top:4px`,
                      children: [
                        `Entrückung `,
                        t.karma.entrueckung,
                        `: −`,
                        Yi(t),
                        ` wird automatisch eingerechnet.`,
                      ],
                    }),
                  !qi(t) &&
                    jsx(`div`, {
                      class: `small muted`,
                      style: `margin-top:4px`,
                      children: `Tipp: Gottheit bei der Liturgiekenntnis wählen (${regelAn(t, `PrimSeg`) ? `primäre Segnung, ` : ``}Mirakel+/−).`,
                    }),
                ],
              }),
            Ce &&
              jsx(`div`, {
                class: `hinweis`,
                children: Ce,
              }),
            k === `zau` &&
              A &&
              zauberDaten.get(A)?.probe.includes(`*`) &&
              jsx(`div`, {
                style: `margin-top:10px`,
                children: [
                  jsx(`label`, { class: `fl`, children: `Gesteigerte Eigenschaft (3. Probe-Eigenschaft, LC S. 30)` }),
                  jsx(`select`, {
                    class: `f`,
                    value: attrEigWahl,
                    onChange: (e) => {
                      attrEigWahl = e.target.value;
                    },
                    children: EIGENSCHAFTEN.map((e) => jsx(`option`, { value: e, children: e }, e)),
                  }),
                ],
              }),
            k === `zau` &&
              A &&
              ZAUBER_VARIANTEN[A] &&
              (() => {
                let d = ZAUBER_VARIANTEN[A], zfw = t.zauber?.[A]?.zfw ?? 0, wert = zauberVarWahl[A] ?? ``, gw = zauberVariante(A, wert);
                return jsx(`div`, {
                  style: `margin-top:10px`,
                  children: [
                    jsx(`label`, { class: `fl`, children: [`Variante`, jsx(InfoI, { text: `Varianten aus dem Liber Cantiones (${zauberDaten.get(A)?.quelle ?? `LC`}): Zuschlag auf die Probe und Mindest-ZfW. Was die Variante bewirkt, steht im Buch. Der Reversalis kehrt den Zauber um; er muss vorher in der Zauberwerkstatt erlernt werden (WdZ S. 43).` })] }),
                    jsx(`select`, {
                      class: `f`,
                      value: wert,
                      onChange: (e) => { zauberVarWahl = { ...zauberVarWahl, [A]: e.target.value }; setOpferPers((x) => (x === null ? void 0 : null)); },
                      children: [
                        jsx(`option`, { value: ``, children: `Grundform` }),
                        ...(d.v ?? []).map((v, i) => jsx(`option`, { value: String(i), disabled: !!v[2] && zfw < v[2], children: `${v[0]}${v[1] ? ` (${v[1] > 0 ? `+` : ``}${v[1]})` : ``}${v[2] ? ` – ab ZfW ${v[2]}` : ``}` }, i)),
                        d.rev && jsx(`option`, { value: `rev`, children: `Reversalis (umgekehrte Wirkung)` }),
                      ],
                    }),
                    gw?.rev && jsx(`div`, { class: `small muted`, style: `margin-top:4px`, children: EFFEKT_KATALOG[`${A} (Reversalis)`] ? `Die umgekehrte Wirkung wird nach gelungener Probe angeboten.` : `Die umgekehrte Wirkung steht im Buch und wird nicht auf Werte angewendet.` }),
                  ],
                });
              })(),
            k === `zau` && A && Ne && jsx(RepOptionen, { held: t, zauber: A, wert: repOpt, setze: setRepOpt }),
            jsx(VerdecktSchalter, {}),
            jsx(`button`, {
              class: `btn block`,
              style: `margin-top:18px`,
              disabled: zielFehlt || !!Ie?.fehler,
              onClick: () => {
                let e = {
                    mod: r,
                    spez: a,
                    sf: s,
                    mr: l,
                    gesten: d,
                    gewandung: p,
                    folgeversuche: h && A ? (Co[A] ?? 0) : 0,
                    spontan: Ie,
                    rep: repOpt,
                    attrEig: attrEigWahl,
                    variante: k === `zau` && A ? (zauberVarWahl[A] ?? ``) : ``,
                    ...(k === `zau` && /^Transversalis/.test(A) && !T.anzahl[14] && opferZahl > 1 ? { varMal: opferZahl - 1 } : {}),
                  },
                  i;
                if (k === `eig`) i = eigenschaftsProbe(t, n, A, e);
                else if (k === `tal`) i = talentProbe(t, n, A, e);
                else if (k === `zau`) i = va(t, n, A, e);
                else if (A) {
                  let e;
                  try {
                    e = ta(t, n, A, {
                      mod: r,
                      sf: s,
                      ort: Gi[ce][1],
                      zeit: Ki[ue][1],
                      aufstufen: de,
                      mitbeter: pe,
                      akoluthen: he,
                      bonusLkP: _e,
                      versuch: ye,
                    });
                  } catch (e) {
                    we(e.message);
                    return;
                  }
                  (Se(e), (i = e));
                } else i = ya(t, n, A, e);
                (k === `zau` && A && (Co[A] = i.ok ? 0 : (Co[A] ?? 0) + 1),
                  v(i),
                  setStand([`tal`, `eig`].includes(k) ? { art: k, name: A, held: structuredClone(t), werte: n, opt: e } : null),
                  (letzterWurf.value = i),
                  S(!1),
                  k === `zau` && b(((n) => {
                    // 1.156: der Text nennt die Kosten, die auch abgezogen werden
                    let alt = i.wirkung?.kosten?.asp;
                    i.ok && alt != null && n !== alt && (i.text += opferKosten(i.wirkung) ? ` (${opferZahl > 1 ? `${opferZahl} ${mehrereWort(A) ?? `Opfer`}: ` : ``}${n} AsP)` : ` (nach Repräsentation ${n} AsP)`);
                    return n;
                  })(kostenFuer(i.wirkung, (i.ok && i.wirkung?.kosten?.asp != null ? i.wirkung.kosten.asp : ((i.ok ? null : kostenOhneErfolg(A, t.zauber[A]?.zfw ?? 0)) ?? zauberDaten.get(A).kosten)), i.ok || !!i.volleKosten))),
                  (wirkungKostenNeu.value = null),
                  k === `lit` && b(A ? i.kap : 0),
                  ee((i.einsen ?? 0) === 3 && (k === `tal` || k === `zau`)),
                  heldAendern((h) => { k === `tal` && s[MEISTERHAND] > 0 && J(h, `asp`, -Math.min(Me.find((x) => x.name === MEISTERHAND)?.max ?? 0, s[MEISTERHAND]), !0); }, {
                    art:
                      k === `eig`
                        ? `Eigenschaft`
                        : k === `tal`
                          ? `Talentprobe`
                          : k === `zau`
                            ? `Zauber`
                            : `Liturgie`,
                    text: i.text,
                  }));
              },
              children: zielFehlt ? `Zuerst das Ziel wählen` : `Würfeln`,
            }),
            k === `zau` && !_ && !te && Ie?.fehler && jsx(`div`, { class: `hinweis`, role: `alert`, children: `Spontane Modifikationen: ${Ie.fehler}` }),
            k === `zau` && !_ && /^Transversalis/.test(A) && !T.anzahl[14] && opferZahl > 1 && jsx(Fragment, { children: [jsx(`label`, { class: `fl`, children: `Personen mit dir (je Mitreisendem +7)` }), jsx(Zaehler, { value: opferZahl, onChange: setOpferPers, min: 2, max: 3 })] }),
            k === `zau` && !_ && (T.anzahl[15] > 0 || opferZahl > 1 || mehrereEins(A)) && mehrereFrage(A) && jsx(Fragment, { children: [jsx(`label`, { class: `fl`, children: `${mehrereFrage(A)} (für die Kosten)` }), jsx(Zaehler, { value: opferZusatz ?? (/RS|GW/.test(mehrereFrage(A)) ? 0 : 1), onChange: setOpferZusatz, min: 0, max: 99 })] }),
            k === `zau` && !_ && A && !repOpt.pforten && !repOpt.blut && !repOpt.lepZahlen && ((n0) => (festeKosten(A) ?? n0) > n.asp && ((n0 = festeKosten(A) ?? n0), !0) && jsx(`div`, { class: `hinweis`, role: `alert`, children: `Der Zauber kostet mindestens ${n0} AsP, du hast ${n.asp}. Ohne Verbotene Pforten oder Blutmagie gelingt er nicht.` }))(kostenFuer(null, String(zauberDaten.get(A)?.kosten ?? ``).replace(/^.*?(\d+).*$/, `$1`), !0)),
            k === `tal` &&
              [`Sinnenschärfe`, `Schlösser Knacken`, `Feinmechanik`, `Zwergennase`, `Gefahreninstinkt`].includes(A) &&
              jsx(`button`, {
                class: `btn txt block`,
                style: `margin-top:6px`,
                onClick: () => {
                  let art = [`Schlösser Knacken`, `Feinmechanik`].includes(A) ? `ent` : `such`;
                  (sheetSchliessen(), setTimeout(() => (fallenOffen.value = art), 80));
                },
                children: `Fallen suchen und entschärfen …`,
              }),
            k === `tal` &&
              A &&
              jsx(`button`, {
                class: `btn txt block`,
                style: `margin-top:6px`,
                onClick: () => {
                  (sheetSchliessen(), setTimeout(() => uo(A), 80));
                },
                children: `Erweiterte Probe (Hilfstalent, Zusammenarbeit, längerfristig …)`,
              }),
          ],
        }),
      _ &&
        jsx(Fragment, {
          children: [
            jsx(WurfErgebnis, {
              e: _,
              symbole,
            }),
            zg && wk?.abstand && kampfGegner(t).length > 1 && jsx(`div`, { class: `card`, style: `background:var(--surface2);box-shadow:none`, children: [
              jsx(`div`, { class: `small`, children: `${zg.name} steht im Zentrum (${wk.abstand[0].tp} TP). Wer steht noch in der Fläche?` }),
              ...kampfGegner(t).filter(([id]) => id !== zielId).map(([id, g]) => jsx(`label`, { class: `row`, style: `gap:8px;align-items:center;margin-top:8px`, children: [
                jsx(`span`, { class: `grow`, children: g.name }),
                jsx(`select`, { class: `f`, style: `width:auto`, value: flaeche[id] ?? 0, onChange: (e) => { let n = Number(e.target.value); setFlaeche((x) => ({ ...x, [id]: n })); }, children: [jsx(`option`, { value: 0, children: `nicht betroffen` }), ...wk.abstand.filter((x) => x.tp > 0).map((x) => jsx(`option`, { value: x.schritt, children: `${x.schritt} Schritt: ${x.tp} TP` }, x.schritt))] }),
              ] }, id)),
            ] }),
            k === `tal` && A === `Heilkunde Wunden` && _.ok && jsx(HeilkundeFolge, { h: t, tap: _.punkte ?? 0 }),
            [`tal`, `eig`].includes(k) && jsx(SchutzgeistBlock, { stand, erg: _, onErg: (x) => (v(x), ee((x.einsen ?? 0) === 3 && k === `tal`)) }),
            C &&
              jsx(`div`, {
                class: `hinweis`,
                children: [
                  `Dreifach-1! Laut Regelwerk ist eine sofortige Steigerung um einen Punkt angebracht (Meisterentscheid).`,
                  jsx(`div`, {
                    children: jsx(`button`, {
                      class: `btn ton`,
                      style: `margin-top:8px`,
                      onClick: () => {
                        (heldAendern(
                          (e) => {
                            k === `tal`
                              ? e.talente[A].taw++
                              : e.zauber[A].zfw++;
                          },
                          {
                            art: `Steigerung`,
                            text: `${A} +1 (Dreifach-1)`,
                          },
                        ),
                          ee(!1));
                      },
                      children: `Kostenlos +1`,
                    }),
                  }),
                ],
              }),
            // 1.137: Beitrag als Beteiligter an einem UNITATIO (LC S. 265)
            k === `zau` && _.ok && A !== `Unitatio Geistesbund` && !repOpt.bund && t.zauber[`Unitatio Geistesbund`] &&
              jsx(`div`, { class: `small muted`, style: `margin:8px 0`, children: `Als Beteiligter in einem UNITATIO-Bund steuerst du ${P(t, `Zauber vereinigen`) ? Math.max(1, runden((_.punkte ?? 0) / 2)) : 1} ZfP* bei.` }),
            k === `zau` && _.ok && jsx(ZauberHalten, { asp: Number(wirkungKostenNeu.value?.asp ?? y) || 0 }),
            (k === `zau` || (k === `lit` && A)) &&
              jsx(`div`, {
                class: `card`,
                style: `background:var(--surface2);box-shadow:none`,
                children: [
                  jsx(`div`, {
                    class: `small muted`,
                    children: [
                      _.ok ? `Gelungen` : `Misslungen`,
                      ` – `,
                      k === `zau` ? `AsP` : `KaP`,
                      ` abziehen`,
                      k === `zau` && !_.ok
                        ? (zauberRep(t, A).rep === `Hex` ? ` (Hexe: ein Drittel der Kosten)` : ` (halbe Kosten)`)
                        : ``,
                      k === `lit` && xe
                        ? xe.ok
                          ? xe.perm
                            ? ` – davon ${xe.perm} permanent`
                            : ``
                          : ` (1/5 der geplanten KaP, mind. 1)`
                        : ``,
                      Ie && (Ie.kostenStufen || Ie.erzwAsP || Ie.kostFaktor < 1)
                        ? ` – inkl. spontaner Modifikationen`
                        : ``,
                    ],
                  }),
                  jsx(`div`, {
                    class: `row`,
                    style: `margin-top:8px`,
                    children: [
                      jsx(Zaehler, {
                        value: k === `zau` && _?.ok && wirkungKostenNeu.value?.asp != null && !x ? kostenFuer(_.wirkung, wirkungKostenNeu.value.asp, !0) : y,
                        onChange: (v) => ((wirkungKostenNeu.value = null), b(v)),
                        min: 0,
                      }),
                    ],
                  }),
                  k === `zau` && (T.anzahl[15] > 0 || opferZahl > 1 || mehrereEins(A)) && jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: ((m) => (m ? `${opferZahl > 1 ? `${opferZahl} ${mehrereWort(A) ?? `Opfer`}: ` : ``}${m.text} (Liber Cantiones)` : `Mehrere Opfer: Für diesen Zauber nennt das Liber Cantiones keine eigenen Kosten (Grundkosten: ${zauberDaten.get(A)?.kosten} AsP). Der Meister entscheidet.`))(opferKosten(_.wirkung)) }),
                  ie &&
                    jsx(`div`, {
                      class: `hinweis`,
                      children: ie,
                    }),
                ],
              }),
            jsx(`div`, {
              class: `row`,
              style: `margin-top:14px`,
              children: [
                jsx(`button`, {
                  class: `btn ton grow`,
                  onClick: () => {
                    v(null);
                    setFlaeche({});
                    S(!1);
                  },
                  children: magisch && !x && kostenJetzt > 0 ? `Neu, ohne Abzug` : `Neue Probe`,
                }),
                jsx(`button`, {
                  class: `btn grow`,
                  onClick: fertig,
                  children: !magisch || x || kostenJetzt <= 0 ? (zg ? `Fertig – an ${opferListe.length > 1 ? `${opferListe.length} Gegner` : zg.name}` : `Fertig`) : `Fertig (−${kostenJetzt} ${k === `zau` ? `AsP` : `KaP`})`,
                }),
              ],
            }),
          ],
        }),
    ],
  });
}

var Oo = {
    lep: `H`,
    aup: `E`,
    asp: `G`,
    mr: `H`,
    kap: `H`,
  },
  ko = {
    lep: `LeP`,
    aup: `AuP`,
    asp: `AsP`,
    kap: `KaP`,
    mr: `MR`,
  },
  Ao = (e) => rn.spalten.indexOf(e.trim().toUpperCase());








var zo = {
    D: 1e3,
    S: 100,
    H: 10,
    K: 1,
  },
  Bo = {
    D: `Dukaten`,
    S: `Silbertaler`,
    H: `Heller`,
    K: `Kreuzer`,
  },
  Vo = (e) => e.D * 1e3 + e.S * 100 + e.H * 10 + e.K;








var Xo = [
  [`ein Tag`, 12],
  [`zwei Tage`, 8],
  [`eine Woche`, 4],
  [`ein Monat oder mehr`, 0],
];








var as = [
    [`Reisegruppe zu Fuß`, 30, 0],
    [`Kamelkarawane`, 30, 0],
    [`Wanderer mit leichtem Gepäck`, 40, 0],
    [`Reisegruppe zu Pferd`, 40, 1],
    [`Reisegruppe zu Fuß (Eilmarsch)`, 45, 0],
    [`Einzelreiter mit leichtem Gepäck`, 50, 1],
    [`Reisegruppe zu Pferd (Eilritt)`, 60, 1],
    [`Kamelreiter mit leichtem Gepäck`, 60, 1],
    [`Karren`, 25, 0],
    [`Fuhrwerk`, 30, 0],
    [`Kutsche`, 50, 0],
    [`Flusskahn stromauf`, 20, 0],
    [`Flusskahn stromab`, 40, 0],
    [`Schlitten`, 50, 0],
    [`Eilkutsche (Pferdewechsel)`, 120, 0],
    [`Botenreiter (Pferdewechsel)`, 180, 1],
    [`Galeere (8 Std./Tag)`, 70, 0],
    [`Galeere eilgerudert (12 Std./Tag)`, 100, 0],
    [`Lastensegler (12 Std./Tag)`, 120, 0],
    [`Schnellsegler (12 Std./Tag)`, 140, 0],
    [`Schnellsegler (24 Std./Tag)`, 250, 0],
  ],
  os = [
    [`Reichsstraße`, 1.1, 0],
    [`Straße`, 1, 0],
    [`Straße (schlechter Zustand)`, 0.9, 0],
    [`Weg / gut gangbarer Pfad`, 0.8, 0],
    [`Offenes Gelände`, 0.75, 0],
    [`Lichter Wald`, 0.75, 0],
    [`Wald (Pfad)`, 0.6, 0],
    [`Wald`, 0.5, 0],
    [`Dichter Wald (Pfad)`, 0.5, 0],
    [`Dichter Wald`, 0.2, 1],
    [`Gebirge (Passstrecke)`, 0.4, 0],
    [`Gebirge (Pfad)`, 0.3, 1],
    [`Gebirge (kein Klettern)`, 0.2, 1],
    [`Hochgebirge (Klettern)`, 0.1, 0],
    [`Regenwald (Pfad)`, 0.2, 1],
    [`Regenwald`, 0.1, 1],
    [`Sumpf (Weg/Knüppeldamm)`, 0.5, 0],
    [`Sumpf (Pfad)`, 0.3, 1],
    [`Sumpf`, 0.1, 1],
    [`Eisgebiet (freie Fläche)`, 0.7, 0],
    [`Eisgebiet (Tiefschnee)`, 0.4, 1],
    [`Eisgebiet (Eisflächen)`, 0.2, 1],
    [`Eisgebirge / Gletscher`, 0.1, 1],
    [`Geröllwüste`, 0.6, 0],
    [`Sandwüste`, 0.5, 0],
  ],
  ss = [
    [`kein Einfluss`, 1],
    [`Nieselregen, Schwüle, Frost, leichter Nebel, steife Brise`, 0.9],
    [`Große Hitze (Wald / dichter Wald)`, 0.9],
    [`Große Hitze (sonstiges Gelände)`, 0.8],
    [`Dauerregen oder Sturm`, 0.7],
    [`Heftiger Schauer oder dichter Nebel`, 0.5],
    [`Orkan`, 0.3],
  ],
  cs = [
    [`normal`, 0],
    [`aufgeweicht / leicht verschneit`, 0.1],
    [`stark aufgeweicht / Tiefschnee / vereist`, 0.2],
  ];

var us = [
    [`Ewiges Eis`, -20, -30, -40],
    [`Höhen des Ehernen Schwerts`, -10, -20, -30],
    [`Hoher Norden`, 0, -10, -20],
    [`Tundra und Taiga`, 5, 0, -5],
    [`Bornland, Thorwal`, 10, 3, -5],
    [`Streitende Königreiche bis Weiden`, 10, 5, 0],
    [`Zentrales Mittelreich`, 15, 10, 5],
    [`Nördliches Horasreich, Almada, Aranien`, 20, 15, 10],
    [`Höhen des Raschtulswalls`, 5, 0, -10],
    [`Südliches Horasreich, Reich der Ersten Sonne`, 25, 20, 15],
    [`Khôm`, 40, 35, 30],
    [`Echsensümpfe, Meridiana`, 30, 25, 20],
    [`Altoum, Gewürzinseln, Südmeer`, 35, 30, 25],
  ],
  ds = [`Sommer`, `Frühling`, `Herbst`, `Winter`],
  fs = [
    `völlig wolkenlos`,
    `einzelne Wolken`,
    `bewölkt mit Wolkenlücken`,
    `geschlossene Wolkendecke`,
  ],
  ps = [
    `windstill`,
    `leichter Wind`,
    `sanfte Brise`,
    `frische Brise`,
    `steife Brise`,
    `starker Wind`,
    `Sturm`,
  ],
  ms = (e, t) => Math.max(0, t.indexOf(e)) + 1;

var gs = [
  [0, `normal`],
  [2, `Tundra`],
  [4, `Hochgebirge`],
  [6, `nördl. Sümpfe/Dschungel/Ewiges Eis`],
  [8, `südl. Sümpfe/Maraskan`],
];





var Ss = [
  `Kalt (1W6+2 je Tag)`,
  `Eiskalt (2W6 je Tag)`,
  `Firunkälte (2W6 je 2 Std.)`,
  `Grimmfrost (2W6 je 2 SR)`,
  `Namenlose Kälte (2W6 je SR)`,
  `Niederhöllische Kälte (2W6 je 2 KR)`,
];

var ws = [
  `Khömglut, 60° (1W6 je SR)`,
  `Kochend, 100° (1W6 je KR)`,
  `Backofen, 200° (2W6 je KR)`,
  `Kohlenglut, 500° (3W6 je KR)`,
  `Vulkanglut, 1000° (4W6 je KR)`,
  `Eisenschmelze, 1500° (5W6 je KR)`,
];




var ks = [
    `Blutiger Rotz|3|3S|3 Tage|1W6+6 Tage KK, KO, GE, AT, PA -2; 1W3+1 SR Erschöpfung|Geheimwissen der Moha-Schamanen`,
    `Dumpfschädel|4|4|2 Tage|1W3+4 Tage IN, CH -1; GE, KO, AT, PA -2; KK -4; 1W6-1 SR Erschöpfung|Hausmittel, Traschbart`,
    `Schlafkrankheit|4|4S|1 Stunde|todesähnlicher Schlaf, pro Tag 1W6-2 SP, KO und KK -1, Überanstrengung|Öl einer Yagan-Nuss`,
    `Lutanas|5|5|2 Tage, nachts|2W6 Tage MU, KK, AT, PA halbiert, 1W6 SR Raumangst|Blütenstaub einer Lulanie`,
    `Wundfieber|6|6|1 Tag|2W6 Tage je KK -1; 2W6-1 / 2W6-2 / ... LeP- und AuP-Verlust|unbekannt`,
    `Brabaker Schweiß|7|7|1 Tag|5 Tage 1W6 / 2W6 / 3W6 ... SP; Schlechte Eigenschaften verdreifacht, MU 0|Donfstengel`,
    `Paralyse|8|8S|1 Woche|1W6+3 Tage je KK, GE -1W6; bei KK+GE = 0 2W6 SP/Std.|Donf`,
    `Gilbe|6|6/8|3 Tage|7 Tage KK/AT/PA -5 und je 1W6 / 1W6+1 / 1W6+2 ... SP; 1/2/3/... Punkte Erschöpfung|Gulmond, Joruga, Traschbart`,
    `Rascher Wahn|9|9|3 Tage|1 Tag 1W6 SR, dann 6 Tage KL halbiert und je 2W6 SP; Tobsuchtsanfälle|Lulanie`,
    `Blaue Keuche|9|9|1 Tag|min. 7 Tage körperliche Eigenschaften und Kampfwerte halbiert; je 1W6+1 SP|vorbeugend Sansaro, Olginwurz u. a.`,
    `Zorgan-Pocken|10|10|13 Tage|3.-12. Tag körperliche Eigenschaften gedrittelt; je 1W6+2 SP; 13. Tag 1W20+10 SP|Xordai`,
    `Tollwut|10|10(S)|1W20 x 10 Tage|1W6+6 Tage Raserei, steigender Schaden, KK sinkt|Joruga`,
    `Schwarze Wut|10|10(S)|1W20 x 10 Tage|2W6+6 Tage ähnlich stärkerer Tollwut, schwarze Schuppen|Joruga`,
    `Efferd-/Kerkersieche|10|10S|2W6+6 Tage|KK, KO halbiert; 1W6-1 SP und 1 Punkt Erschöpfung pro Tag|Sansaro, Neckerkraut`,
    `Jahresfieber|12|12|immer wieder|KK, AT, PA für 1W6 Tage je -3; pro Fieberschub -1W3 pLeP|Gebräu aus Sansaro, Quinja und Donf`,
    `Lykanthropie|20|20|sofort|bei Vollmond unkontrollierbare Verwandlung in ein Werwesen|Roter Drachenschlund, Magie`,
    `Duglumspest|20|20|1 Woche|7 Stadien zu je 1 Woche|Exorzismen, Gnade eines Dämons`,
  ].map((e) => {
    let t = e.split(`|`);
    return {
      name: t[0],
      stufe: Number(t[1]),
      stufeTxt: t[2],
      beginn: t[3],
      wirkung: t[4].replace(/ -(\d)/g, ` −$1`),
      gegenmittel: t[5],
    };
  }),
  As = [
    `Angstgift|4|W/alch|7 SR / Furcht vor erstem Wesen, das das Opfer erblickt|sofort`,
    `Arachnae|1|W/tier|1 Stunde / AT, PA je -2|sofort`,
    `Arax|5|W/tier|24 Stunden / FF, GE, KK, AT, PA je -2|2 SR`,
    `Bannstaub|15|E/alch|3W6 SR / -1W6+2 AsP pro SR; keine AsP-Regeneration|1 SR`,
    `Boabungaha|19|A/pflanz|bis zum Tode / 1W6 SP pro KR|5 KR`,
    `Drachenspeichel|7|EW/alch|1W6+1 SR / 1W6+1 SP pro SR|sofort`,
    `Feuerzunge|5|E/tier|5 Std. / 2W6-2 (Stufe 6: 2W6) SP pro Std.|5 SR`,
    `Goldleim|5|KW/pflanz|2W6 Std. / 2W6-3 SP pro Std.; als Waffengift halbiert|sofort`,
    `Gonede|8|W/tier|5 SR / 1W6+5 SP pro SR; Krämpfe, Würgen|10 KR`,
    `Halbgift|8|EW/alch|7 SR / MU, GE, KK, AT, PA, TP halbiert|sofort`,
    `Kelmon|5|KW/pflanz|6 SR / einmalig 4W6 SP; vollständige Lähmung|5 KR`,
    `Kukris|12|EW/pflanz|bis zum Tode / 1W6-1 SP pro KR; Juckreiz, Krämpfe|10 KR`,
    `Mandragora|2|W/pflanz|30 KR / einmalig 1W6 SP; Brechreiz|5 KR`,
    `Omrais|11|EW/tier|100 KR / 1W6-1 SP pro KR; brennendes Gefühl|1 SR`,
    `Purpurblitz|20|E/alch|bis zum Tode / 1W6 SP pro KR|sofort`,
    `Samthauch|5|A/pflanz|1W6 Std. / 2W6 SP pro Std.; Schlaf, wilde Träume|1 SR`,
    `Schlafgift|5|EW/alch|7 SR / Tiefschlaf|sofort`,
    `Schwarzer Lotos|10|A/pflanz|2 Stunden / 2W6 SP pro SR; KL, IN halbiert|5 KR`,
    `Sunsura|9|EW/tier|10 SR / 1W6+3 SP pro SR; Raserei|1 SR`,
    `Tinzal|7|W/tier|2W6 SR / 1W6+1 SP pro SR; Atemnot (KK -4)|1 SR`,
    `Tulmadron|15|EW/miner|3 SR / 1W6 SP pro KR; alle Eigenschaften -4|20 KR`,
    `Wurara|4|W/pflanz|1W6 Std. / 1W6 SP pro Std.; AU gedrittelt|1 SR`,
  ].map((e) => {
    let t = e.split(`|`);
    return {
      name: t[0],
      stufe: Number(t[1]),
      typ: t[2],
      wirkung: t[3],
      beginn: t[4],
    };
  });



var Ps = () => ({
    name: ``,
    bs: 0,
    need: 1,
    hat: 1,
    kochen: !1,
    ausstattung: 0,
    subst: 0,
    mod: 0,
    chymisch: !1,
    zurueck: 0,
    asp: 0,
    extra: 0,
  }),
  Fs = [`archaisches Labor`, `Hexenküche`, `Alchimistenlabor`];


var Rs = {
  haar: {
    Mittelländer: [
      `schwarz`,
      `braun`,
      `dunkelblond`,
      `blond`,
      `weißblond`,
      `rot`,
    ],
    Tulamiden: [
      `schwarz`,
      `dunkelbraun`,
      `mittelbraun`,
      `hellbraun`,
      `blond`,
      `rot`,
    ],
    Thorwaler: [
      `blond`,
      `rotblond`,
      `weißblond`,
      `rot`,
      `dunkelblond`,
      `braun`,
      `schwarz`,
    ],
    Nivesen: [`kupferrot`, `blond`, `braun`, `dunkelblond`, `schwarz`],
    Norbarden: [`schwarz`, `kupferrot`, `blond`],
    Trollzacker: [
      `schwarz`,
      `dunkelbraun`,
      `mittelbraun`,
      `hellbraun`,
      `dunkelblond`,
    ],
    Rochshaz: [
      `schwarz`,
      `dunkelbraun`,
      `mittelbraun`,
      `hellbraun`,
      `dunkelblond`,
    ],
    Waldmenschen: [`schwarz`, `blauschwarz`, `dunkelbraun`],
    Tocamuyac: [`blauschwarz`, `schwarz`, `dunkelbraun`, `mittelbraun`],
    Utulus: [`schwarz`, `blauschwarz`],
    Auelfen: [
      `blauschwarz`,
      `schwarz`,
      `silbern`,
      `weißblond`,
      `hellblond`,
      `mittelblond`,
      `dunkelblond`,
    ],
    Waldelfen: [
      `blauschwarz`,
      `schwarz`,
      `silbern`,
      `weißblond`,
      `hellblond`,
      `mittelblond`,
      `dunkelblond`,
      `goldblond`,
    ],
    Firnelfen: [
      `blauschwarz`,
      `schwarz`,
      `silbern`,
      `schneeweiß`,
      `weißblond`,
      `hellblond`,
      `mittelblond`,
      `dunkelblond`,
    ],
    Halbelfen: [
      `rot`,
      `braun`,
      `dunkelblond`,
      `hellblond`,
      `weißblond`,
      `schwarz`,
      `blauschwarz`,
    ],
    "Zwerge (Erz-/Hügelzwerge)": [
      `blond`,
      `schwarz`,
      `dunkelgrau`,
      `hellgrau`,
      `salzweiß`,
      `silberweiß`,
      `feuerrot`,
      `kupferrot`,
    ],
    Brillantzwerge: [
      `blond`,
      `schwarz`,
      `dunkelgrau`,
      `hellgrau`,
      `salzweiß`,
      `silberweiß`,
      `feuerrot`,
      `kupferrot`,
    ],
    Ambosszwerge: [
      `blond`,
      `schwarz`,
      `dunkelgrau`,
      `hellgrau`,
      `salzweiß`,
      `silberweiß`,
      `feuerrot`,
      `kupferrot`,
    ],
    "Wilde Zwerge": [
      `blond`,
      `schwarz`,
      `dunkelgrau`,
      `hellgrau`,
      `salzweiß`,
      `silberweiß`,
      `feuerrot`,
      `kupferrot`,
    ],
    Orks: [
      `dunkelbraun`,
      `braun-schwarz`,
      `tiefschwarz`,
      `blauschwarz`,
      `braun`,
      `grau`,
    ],
    Orkfrauen: [
      `dunkelbraun`,
      `braun-schwarz`,
      `tiefschwarz`,
      `blauschwarz`,
      `braun`,
      `grau`,
    ],
    Halborks: [`blond`, `rot`, `braun`, `schwarz`],
    Goblins: [`orangerot`, `feuerrot`, `rotbraun`, `dunkelrot`, `rot-grau`],
    Goblinfrauen: [
      `orangerot`,
      `feuerrot`,
      `rotbraun`,
      `dunkelrot`,
      `rot-grau`,
    ],
    Achaz: [
      `hellgrün`,
      `olivgrün`,
      `dunkelgrün`,
      `braungrün`,
      `braun`,
      `zweifarbig gestreift`,
    ],
    "Maraskan-Achaz": [
      `hellgrün`,
      `olivgrün`,
      `dunkelgrün`,
      `braungrün`,
      `braun`,
      `zweifarbig gestreift`,
    ],
  },
  augen: {
    Mittelländer: [`dunkelbraun`, `braun`, `grün`, `blau`, `grau`, `schwarz`],
    Tulamiden: [`schwarz`, `dunkelbraun`, `braun`, `grau`, `grün`, `blau`],
    Thorwaler: [`dunkelbraun`, `braun`, `grün`, `blau`, `grau`],
    Nivesen: [`braun`, `hellbraun`, `bernsteinfarben`, `grün`, `blau`, `grau`],
    Norbarden: [`schwarz`, `dunkelbraun`, `braun`, `grün`, `blau`],
    Trollzacker: [`schwarz`, `dunkelbraun`, `braun`, `grau`, `grün`],
    Rochshaz: [`schwarz`, `dunkelbraun`, `braun`, `grau`, `grün`],
    Waldmenschen: [`hellbraun`, `dunkelbraun`, `schwarz`],
    Tocamuyac: [`hellbraun`, `dunkelbraun`, `schwarz`],
    Utulus: [`hellbraun`, `dunkelbraun`, `schwarz`],
    Auelfen: [
      `schwarzbraun`,
      `graublau`,
      `saphirblau`,
      `smaragdgrün`,
      `dunkelviolett`,
      `bernsteinfarben`,
      `goldgesprenkelt`,
      `amethystfarben`,
    ],
    Waldelfen: [
      `schwarz`,
      `saphirblau`,
      `smaragdgrün`,
      `dunkelbraun`,
      `bernsteinfarben`,
      `goldgesprenkelt`,
      `rubinrot`,
      `amethystviolett`,
    ],
    Firnelfen: [
      `schwarz`,
      `silbergrau`,
      `eisgrau`,
      `saphirblau`,
      `smaragdgrün`,
      `bernsteinfarben`,
      `goldgesprenkelt`,
      `rubinrot`,
    ],
    Halbelfen: [
      `schwarz`,
      `grau`,
      `blau`,
      `grün`,
      `dunkelbraun`,
      `hellbraun`,
      `bernsteinfarben`,
      `goldgesprenkelt`,
    ],
    "Zwerge (Erz-/Hügelzwerge)": [
      `dunkelbraun`,
      `braun`,
      `grün`,
      `blau`,
      `grau`,
      `schwarz`,
    ],
    Brillantzwerge: [`dunkelbraun`, `braun`, `grün`, `blau`, `grau`, `schwarz`],
    Ambosszwerge: [`dunkelbraun`, `braun`, `grün`, `blau`, `grau`, `schwarz`],
    "Wilde Zwerge": [`dunkelbraun`, `braun`, `grün`, `blau`, `grau`, `schwarz`],
    Orks: [`gelb`, `rot`, `grau`, `schwarz`],
    Orkfrauen: [`gelb`, `rot`, `grau`, `schwarz`],
    Halborks: [`rot`, `grün`, `braun`, `schwarz`],
    Goblins: [`grün`, `gelb`, `hellrot`, `dunkelrot`, `rotbraun`, `rotviolett`],
    Goblinfrauen: [
      `grün`,
      `gelb`,
      `hellrot`,
      `dunkelrot`,
      `rotbraun`,
      `rotviolett`,
    ],
    Achaz: [
      `golden`,
      `gelb`,
      `hellgrün`,
      `olivgrün`,
      `dunkelgrün`,
      `hellbraun`,
      `kupfern`,
    ],
    "Maraskan-Achaz": [
      `golden`,
      `gelb`,
      `hellgrün`,
      `olivgrün`,
      `dunkelgrün`,
      `hellbraun`,
      `kupfern`,
    ],
  },
  farbtab: {
    Mittelländer: `Haar: schwarz 1-3, braun 4-7, dunkelblond 8-12, blond 13-16, weißblond 17-18, rot 19-20
Augen: dunkelbraun 1-2, braun 3-9, grün 10-11, blau 12-17, grau 18-19, schwarz 20`,
    Tulamiden: `Haar: schwarz 1-6, dunkelbraun 7-12, mittelbraun 13-14, hellbraun 15-17, blond 18-19, rot 20
Augen: schwarz 1-4, dunkelbraun 5-12, braun 13-16, grau 17-18, grün 19, blau 20`,
    Thorwaler: `Haar (Thorwaler/Fjarninger): blond 1-8, rotblond 9-13, weißblond 14-15, rot 16-17, dunkelblond 18, braun 19, schwarz 20
Augen: dunkelbraun 1-2, braun 3-7, grün 8-11, blau 12-18, grau 19-20
Gjalskerländer: Haar blond 1-4, rotblond 5-8, rot 9-15, braun 16-17, schwarz 18-20; Augen dunkelbraun 1-2, braun 3-10, grün 11-18, blau 19-20`,
    Nivesen: `Haar: kupferrot 1-15, blond 16, braun 17-18, dunkelblond 19, schwarz 20
Augen: braun 1-2, hellbraun 3-9, bernsteinfarben 10-14, grün 15-17, blau 18-19, grau 20`,
    Norbarden: `Haar: schwarz 1-17, kupferrot 18-19, blond 20
Augen: schwarz 1-3, dunkelbraun 4-13, braun 14-17, grün 18-19, blau 20`,
    Trollzacker: `Haar: schwarz 1-15, dunkelbraun 16-17, mittelbraun 18, hellbraun 19, dunkelblond 20
Augen: schwarz 1-16, dunkelbraun 17, braun 18, grau 19, grün 20`,
    Rochshaz: `Haar: schwarz 1-15, dunkelbraun 16-17, mittelbraun 18, hellbraun 19, dunkelblond 20
Augen: schwarz 1-16, dunkelbraun 17, braun 18, grau 19, grün 20`,
    Waldmenschen: `Haar: schwarz 1-5, blauschwarz 6-19, dunkelbraun 20
Augen: hellbraun 1-3, dunkelbraun 4-10, schwarz 11-20`,
    Tocamuyac: `Haar: blauschwarz 1-2, schwarz 3-4, dunkelbraun 5-10, mittelbraun 11-20
Augen: hellbraun 1-3, dunkelbraun 4-10, schwarz 11-20`,
    Utulus: `Haar: schwarz 1-17, blauschwarz 18-20
Augen: hellbraun 1-3, dunkelbraun 4-10, schwarz 11-20`,
    Auelfen: `Haar: blauschwarz 1, schwarz 2-3, silbern 4-5, weißblond 6-7, hellblond 8-11, mittelblond 12-17, dunkelblond 18-20
Augen: schwarzbraun 1-2, graublau 3-4, saphirblau 5-8, smaragdgrün 9-12, dunkelviolett 13-16, bernsteinfarben 17-18, goldgesprenkelt 19, amethystfarben 20`,
    Waldelfen: `Haar: blauschwarz 1-3, schwarz 4-7, silbern 8-10, weißblond 11, hellblond 12-13, mittelblond 14-16, dunkelblond 17-19, goldblond 20
Augen: schwarz 1-2, saphirblau 3-4, smaragdgrün 5-8, dunkelbraun 9-12, bernsteinfarben 13-16, goldgesprenkelt 17, rubinrot 18-19, amethystviolett 20`,
    Firnelfen: `Haar: blauschwarz 1, schwarz 2, silbern 3-5, schneeweiß 6-9, weißblond 10-14, hellblond 15-17, mittelblond 18-19, dunkelblond 20
Augen: schwarz 1, silbergrau 2-3, eisgrau 4-7, saphirblau 8-11, smaragdgrün 12-15, bernsteinfarben 16-18, goldgesprenkelt 19, rubinrot 20`,
    Halbelfen: `Haar: rot 1-3, braun 4-6, dunkelblond 7-10, hellblond 11-15, weißblond 16-17, schwarz 18-19, blauschwarz 20
Augen: schwarz 1-3, grau 4-6, blau 7-10, grün 11-14, dunkelbraun 15-16, hellbraun 17-18, bernsteinfarben 19, goldgesprenkelt 20`,
    "Zwerge (Erz-/Hügelzwerge)": `Haar: blond 1-5, schwarz 6-9, dunkelgrau 10-11, hellgrau 12-13, salzweiß 14, silberweiß 15, feuerrot 16-17, kupferrot 18-20
Augen: dunkelbraun 1-2, braun 3-5, grün 6-9, blau 10, grau 11-14, schwarz 15-20`,
    Brillantzwerge: `Haar: blond 1-5, schwarz 6-9, dunkelgrau 10-11, hellgrau 12-13, salzweiß 14, silberweiß 15, feuerrot 16-17, kupferrot 18-20
Augen: dunkelbraun 1-2, braun 3-5, grün 6-9, blau 10, grau 11-14, schwarz 15-20`,
    Ambosszwerge: `Haar: blond 1-5, schwarz 6-9, dunkelgrau 10-11, hellgrau 12-13, salzweiß 14, silberweiß 15, feuerrot 16-17, kupferrot 18-20
Augen: dunkelbraun 1-2, braun 3-5, grün 6-9, blau 10, grau 11-14, schwarz 15-20`,
    "Wilde Zwerge": `Haar: blond 1-5, schwarz 6-9, dunkelgrau 10-11, hellgrau 12-13, salzweiß 14, silberweiß 15, feuerrot 16-17, kupferrot 18-20
Augen: dunkelbraun 1-2, braun 3-5, grün 6-9, blau 10, grau 11-14, schwarz 15-20`,
    Orks: `Haar und Fell: dunkelbraun 1-5, braun-schwarz 6-11, tiefschwarz 12-19, blauschwarz 20-28 (Zholochai würfeln mit +8; Mokolash stets braun, Olochtai dichtes graues Fell)
Augen: gelb 1-4, rot 5-12, grau 13-16, schwarz 17-20`,
    Orkfrauen: `Haar und Fell: dunkelbraun 1-5, braun-schwarz 6-11, tiefschwarz 12-19, blauschwarz 20-28 (Zholochai würfeln mit +8; Mokolash stets braun, Olochtai dichtes graues Fell)
Augen: gelb 1-4, rot 5-12, grau 13-16, schwarz 17-20`,
    Halborks: `Haar: blond 1-2, rot 3-6, braun 7-12, schwarz 13-20
Augen: rot 1-5, grün 6-8, braun 9-13, schwarz 14-20`,
    Goblins: `Haar und Fell: orangerot 1-2, feuerrot 3-7, rotbraun 8-13, dunkelrot 14-18, rot-grau 19-20
Augen: grün 1, gelb 2-5, hellrot 6-11, dunkelrot 12-17, rotbraun 18-19, rotviolett 20`,
    Goblinfrauen: `Haar und Fell: orangerot 1-2, feuerrot 3-7, rotbraun 8-13, dunkelrot 14-18, rot-grau 19-20
Augen: grün 1, gelb 2-5, hellrot 6-11, dunkelrot 12-17, rotbraun 18-19, rotviolett 20`,
    Achaz: `Schuppenfarbe (2 x W20): hellgrün 1-5, olivgrün 6-10, dunkelgrün 11-15, braungrün 16-18, braun 19-20; meist zweifarbig quergestreift, nur bei gleichem Ergebnis einfarbig
Augen: golden 1-2, gelb 3-4, hellgrün 5-9, olivgrün 10-14, dunkelgrün 15-17, hellbraun 18-19, kupfern 20`,
    "Maraskan-Achaz": `Schuppenfarbe (2 x W20): hellgrün 1-5, olivgrün 6-10, dunkelgrün 11-15, braungrün 16-18, braun 19-20; meist zweifarbig quergestreift, nur bei gleichem Ergebnis einfarbig
Augen: golden 1-2, gelb 3-4, hellgrün 5-9, olivgrün 10-14, dunkelgrün 15-17, hellbraun 18-19, kupfern 20`,
  },
  ungeeignet: {
    Amazonenburg: [
      `Feenfreund`,
      `Koboldfreund`,
      `Soziale Anpassungsfähigkeit`,
      `Blutrausch`,
      `Fettleibig`,
      `Glasknochen`,
      `Kurzatmig`,
      `Niedrige Lebenskraft`,
      `Schlechte Regeneration`,
    ],
    Ambosszwerge: [
      `Adlige Abstammung`,
      `Soziale Anpassungsfähigkeit`,
      `Dunkelangst`,
      `Krankhafte Reinlichkeit`,
      `Nachtblind`,
      `Raumangst`,
      `Speisegebote`,
      `Unstet`,
    ],
    Aranien: [`keine`],
    Auelfen: [
      `Kampfrausch`,
      `Schwer zu verzaubern`,
      `Vom Schicksal begünstigt`,
      `Zwergennase`,
      `Behäbig`,
      `Blutrausch`,
      `Eingeschränkter Sinn`,
      `Fettleibig`,
      `Kleinwüchsig`,
      `Kurzatmig`,
      `Nachtblind`,
      `Platzangst`,
      `Übler Geruch`,
    ],
    Horasreich: [`Feenfreund`, `Koboldfreund`, `Angst vor Menschenmassen`, `Raumangst`],
    Bornland: [
      `Ausrüstungsvorteil (außer Adlige)`,
      `Krankhafte Reinlichkeit`,
      `Krankheitsanfällig`,
      `Platzangst`,
    ],
    Brillantzwerge: [
      `Adliges Erbe`,
      `Kampfrausch`,
      `Blutrausch`,
      `Nachtblind`,
      `Raumangst`,
      `Übler Geruch`,
      `Unstet`,
    ],
    Brobim: [
      `Adel`,
      `Soziale Anpassungsfähigkeit`,
      `Verbindungen`,
      `Dunkelangst`,
      `Krankhafte Reinlichkeit`,
      `Raumangst`,
      `Stubenhocker`,
    ],
    Bukanier: [
      `Adlig`,
      `Feenfreund`,
      `Soziale Anpassungsfähigkeit`,
      `Krankhafte Reinlichkeit`,
      `Meeresangst`,
    ],
    Darna: [
      `Adlig`,
      `Ausrüstungsvorteil`,
      `Eisern`,
      `Feenfreund`,
      `Kälteresistenz`,
      `Koboldfreund`,
      `Titularadel`,
      `Verbindungen`,
      `Angst vor [Spinnen`,
      `Reptilien`,
      `Insekten]`,
      `Einbeinig`,
      `Glasknochen`,
      `Goldgier`,
      `Höhenangst`,
      `Krankhafte Reinlichkeit`,
      `Krankheitsanfällig`,
      `Kurzatmig`,
      `Nachtblind`,
      `Schulden`,
      `Unfähigkeit (Natur-Talente)`,
      `Unstet`,
    ],
    "Elfische Siedlung": [`Goldgier`, `Rachsucht`, `Thesisgebunden`],
    Ferkina: [
      `Adlig`,
      `oder Wurfspeer oder Ausrüstungsvorteil`,
      `Feenfreund`,
      `Soziale Anpas+2`,
      `Körperbeherrschung +2`,
      `Rei- sungsfähigkeit`,
      `Verbindungen`,
      `jegliche Form von Ängsten`,
      `Einbeinig`,
      `Glasknochen`,
      `Krankhafte Reinlichkeit`,
      `Krankheitsanfällig`,
      `Kurzatmig`,
      `Niedrige Lebenskraft`,
      `Schulden`,
    ],
    "Festumer Ghetto": [
      `Adlig`,
      `Feenfreund`,
      `Arroganz`,
      `Jähzorn`,
      `Krankhafte Reinlichkeit`,
      `Prinzipientreue`,
      `Rachsucht`,
      `Speisegebote`,
    ],
    Firnelfen: [
      `Hitzeresistenz`,
      `Kampfrausch`,
      `Schwer zu verzaubern`,
      `Vom Schicksal begünstigt`,
      `Zwergennase`,
      `Behäbig`,
      `Eingeschränkter Sinn`,
      `Fettleibig`,
      `Glasknochen`,
      `Kleinwüchsig`,
      `Kurzatmig`,
      `Nachtblind`,
      `Platzangst`,
      `Stubenhocker`,
      `Übler Geruch`,
      `Unansehnlich`,
    ],
    "Firnelfische Sippe": [
      `Soziale Anpassungsfähigkeit`,
      `Dunkelangst`,
      `Goldgier`,
      `Platzangst`,
      `Rachsucht`,
      `Raumangst`,
      `Thesisgebunden`,
    ],
    Fjarninger: [
      `Adlig`,
      `Ausrüstungsvorteil`,
      `Feenfreund`,
      `Hitzeresistenz`,
      `Koboldfreund`,
      `Soziale Anpassungsfähigkeit`,
      `Verbindungen`,
      `Dunkelangst`,
      `Einbeinig`,
      `Fettleibig`,
      `Glasknochen`,
      `Höhenangst`,
      `Krankhafte Reinlichkeit`,
      `Krankheitsanfällig`,
      `Kurzatmig`,
      `Lahm`,
      `Nachtblind`,
      `Niedrige Lebenskraft`,
      `Platzangst`,
      `Raumangst`,
      `Schulden`,
      `Verpflichtungen`,
    ],
    Gjalskerland: [
      `Adlig`,
      `Ausrüstungsvorteil`,
      `Hitzeresistenz`,
      `Soziale Anpassungsfähigkeit`,
      `Verbindungen`,
      `Dunkelangst`,
      `Einbeinig`,
      `Fettleibig`,
      `Glasknochen`,
      `Höhenangst`,
      `Krankhafte Reinlichkeit`,
      `Krankheitsanfällig`,
      `Kurzatmig`,
      `Lahm`,
      `Nachtblind`,
      `Niedrige Lebenskraft`,
      `Platzangst`,
      `Raumangst`,
      `Schulden`,
      `Verpflichtungen`,
    ],
    Goblinbande: [
      `Adlig`,
      `Arroganz`,
      `Fettleibig`,
      `Glasknochen`,
      `Krankhafte Reinlichkeit`,
      `Prinzipientreue`,
      `Rachsucht`,
      `Schulden`,
      `Speisegebote`,
    ],
    Goblins: [
      `Feenfreund`,
      `Herausragendes Aussehen`,
      `Hohe Magieresistenz (Männer)`,
      `Linkshänder`,
      `Schwer zu verzaubern`,
      `Wohlklang`,
      `Blutrausch`,
      `Dunkelangst`,
      `Glasknochen`,
      `Höhenangst`,
      `Krankhafte Reinlichkeit`,
      `Krankheitsanfällig`,
      `Nachtblind`,
      `Nahrungsrestriktion`,
      `Raumangst`,
      `Schlechte Regeneration`,
    ],
    Goblinstamm: [
      `Adlig`,
      `Ausrüstungsvorteil`,
      `Verbindungen`,
      `Einbeinig`,
      `Glasknochen`,
      `Krankhafte Reinlichkeit`,
      `Kurzatmig`,
      `Platzangst`,
      `Prinzipientreue`,
      `Rachsucht`,
      `Schulden`,
      `Speisegebote`,
      `Verpflichtungen`,
    ],
    Halbelfen: [
      `Kampfrausch`,
      `Schwer zu verzaubern`,
      `Blutrausch`,
      `Fettleibig`,
      `Kleinwüchsig`,
      `Krankheitsanfällig`,
      `Unangenehme Stimme`,
    ],
    Halborks: [
      `Feenfreund`,
      `Gut Aussehend`,
      `Hohe Magieresistenz`,
      `Koboldfreund`,
      `Schwer zu verzaubern`,
      `Wohlklang`,
      `Glasknochen`,
      `Nachtblind`,
      `Schlechte Regeneration`,
    ],
    Hügelzwerge: [
      `Adliges Erbe`,
      `Kampfrausch`,
      `Blutrausch`,
      `Dunkelangst`,
      `Nachtblind`,
      `Raumangst`,
    ],
    Maraskan: [
      `Feenfreund`,
      `Kälteresistenz`,
      `Kampfrausch`,
      `Koboldfreund`,
      `Angst vor Insekten`,
      `Farbenblind`,
      `Jähzorn`,
    ],
    Mittelländer: [`Herausragende Balance`, `Nahrungsrestriktion`],
    "Mittelländische Städte": [
      `Feenfreund`,
      `Angst vor Menschenmassen`,
      `Raumangst`,
    ],
    Nivesen: [
      `Herausragende Balance`,
      `Hitzeresistenz`,
      `Kälteempfindlichkeit`,
      `Nahrungsrestriktion`,
      `Platzangst`,
    ],
    Nivesenstämme: [
      `Adlig`,
      `Ausrüstungsvorteil`,
      `Hitzeresistenz`,
      `Soziale Anpassungsfähigkeit`,
      `Verbindungen`,
      `Arroganz`,
      `Fettleibig`,
      `Goldgier`,
      `Kurzatmig`,
      `Niedrige Lebenskraft`,
      `Platzangst`,
      `Schulden`,
    ],
    Norbarden: [
      `Herausragende Balance`,
      `Hitzeresistenz`,
      `Nahrungsrestriktion`,
      `Platzangst`,
    ],
    Norbardensippe: [
      `Adlig`,
      `Arroganz`,
      `Platzangst`,
      `Prinzipientreue`,
      `Vorurteile`,
    ],
    "Novadis (Frauen)": [
      `Adlig`,
      `Feenfreund`,
      `Koboldfreund`,
      `Soziale Anpassungsfähigkeit`,
      `Krankheitsanfällig`,
      `Lichtempfindlich`,
      `Lichtscheu`,
      `Platzangst`,
    ],
    "Novadis (Männer)": [
      `Adlige Abstammung`,
      `Feenfreund`,
      `Koboldfreund`,
      `Soziale Anpassungsfähigkeit`,
      `Krankheitsanfällig`,
      `Lichtempfindlich`,
      `Lichtscheu`,
      `Platzangst`,
    ],
    "Nuanaä-Lie": [
      `Adlig`,
      `Ausrüstungsvorteil`,
      `Hitzeresistenz`,
      `Soziale Anpassungsfähigkeit`,
      `Verbindungen`,
      `Arroganz`,
      `Fettleibig`,
      `Goldgier`,
      `Platzangst`,
      `Schulden`,
    ],
    Orks: [
      `Feenfreund`,
      `Herausragendes Aussehen`,
      `Hohe Magieresistenz`,
      `Koboldfreund`,
      `Schlangenmensch`,
      `Schwer zu verzaubern`,
      `Tierfreund`,
      `Wohlklang`,
      `viele Ängste (außer Arkanophobie)`,
      `Glasknochen`,
      `Krankhafte Reinlichkeit`,
      `Nachtblind`,
      `Schlechte Regeneration`,
    ],
    "Stammes-Achaz": [
      `Adlig`,
      `Ausrüstungsvorteil`,
      `Feenfreund`,
      `Koboldfreund`,
      `Soziale Anpassungsfähigkeit`,
      `Verbindungen`,
      `Einbeinig`,
      `Fettleibig`,
      `Glasknochen`,
      `Krankhafte Reinlichkeit`,
      `Meeresangst`,
      `Raumangst`,
      `Schulden`,
      `Totenangst`,
    ],
    "Svellttal und Nordlande": [
      `Adlig`,
      `Krankhafte Reinlichkeit`,
      `Krankheitsanfällig`,
      `Platzangst`,
    ],
    "Svellttal-Besatzer": [`Adlig`, `Begabung (beliebige`],
    Thorwal: [
      `Adlig`,
      `Soziale Anpassungsfähigkeit`,
      `Krankhafte Reinlichkeit`,
      `Meeresangst`,
      `Platzangst`,
    ],
    Thorwaler: [
      `Herausragende Balance`,
      `Hohe Magieresistenz`,
      `Kleinwüchsig`,
      `Nahrungsrestriktion`,
    ],
    Tocamuyac: [
      `Hohe Magieresistenz`,
      `Kälteresistenz`,
      `Schwer zu verzaubern`,
      `Hitzeempfindlichkeit`,
      `Meeresangst`,
      `Nahrungsrestriktion`,
    ],
    Trollzacken: [
      `Adlig`,
      `Ausrüstungsvorteil`,
      `Koboldfreund`,
      `Soziale Anpassungsfähigkeit`,
      `Verbindungen`,
      `Einbeinig`,
      `Glasknochen`,
      `Krankheitsanfällig`,
      `Kurzatmig`,
      `Niedrige Lebenskraft`,
      `Schulden`,
      `Totenangst`,
      `Unfähigkeit (Natur-Talente)`,
    ],
    Trollzacker: [
      `Gut Aussehend`,
      `Herausragende Balance`,
      `Wohlklang`,
      `Kleinwüchsig`,
      `Nahrungsrestriktion`,
      `Schlechte Regeneration`,
    ],
    Tulamiden: [`Herausragende Balance`, `Nahrungsrestriktion`],
    "Tulamidische Stadtstaaten": [
      `Adlig`,
      `Feenfreund`,
      `Kälteresistenz`,
      `Koboldfreund`,
      `Angst vor Menschenmassen`,
      `Raumangst`,
    ],
    Utulus: [
      `Hohe Magieresistenz`,
      `Kälteresistenz`,
      `Schwer zu verzaubern`,
      `Hitzeempfindlichkeit`,
      `Nahrungsrestriktion`,
    ],
    "Verlorene Stämme": [
      `Adlig`,
      `Ausrüstungsvorteil`,
      `Eisern`,
      `Feenfreund`,
      `Kälteresistenz`,
      `Koboldfreund`,
      `Verbindungen`,
      `Angst vor [Spinnen`,
      `Reptilien`,
      `Insekten]`,
      `Einbeinig`,
      `Glasknochen`,
      `Goldgier`,
      `Höhenangst`,
      `Krankhafte Reinlichkeit`,
      `Krankheitsanfällig`,
      `Schulden`,
      `Unfähigkeit (Natur-Talente)`,
    ],
    Waldelfen: [
      `Hitzeresistenz`,
      `Kampfrausch`,
      `Schwer zu verzaubern`,
      `Vom Schicksal begünstigt`,
      `Zwergennase`,
      `Blutrausch`,
      `Eingeschränkter Sinn`,
      `Fettleibig`,
      `Höhenangst`,
      `Kleinwüchsig`,
      `Kurzatmig`,
      `Nachtblind`,
      `Platzangst`,
      `Übler Geruch`,
    ],
    "Waldelfische Sippe": [
      `Soziale Anpassungsfähigkeit`,
      `Goldgier`,
      `Jähzorn`,
      `Rachsucht`,
      `Thesisgebunden`,
    ],
    "Waldinsel-Utulu": [`Adlig`],
    Waldmenschen: [
      `Hohe Magieresistenz`,
      `Kälteresistenz`,
      `Schwer zu verzaubern`,
      `Hitzeempfindlichkeit`,
      `Nahrungsrestriktion`,
    ],
    Zahori: [
      `Adlig`,
      `Kampfrausch`,
      `Titularadel`,
      `Blutrausch`,
      `Prinzipientreue`,
    ],
    "Zwerge (Erz-/Hügelzwerge)": [
      `Feenfreund`,
      `Herausragende Balance`,
      `Herausragendes Aussehen`,
      `Koboldfreund`,
      `Magiegespür`,
      `Schlangenmensch`,
      `Vom Schicksal begünstigt`,
      `Wohlklang`,
      `Dunkelangst`,
      `Glasknochen`,
      `Hitzeempfindlichkeit`,
      `Nachtblind`,
      `Niedrige Magieresistenz`,
      `Raumangst`,
      `Sucht (Alkohol)`,
      `Unstet`,
    ],
  },
  stand: [
    `Abschaum (SO 1–3)`,
    `Unterschicht (SO 4–6)`,
    `Mittelstand (SO 7–9)`,
    `Obere Mittelschicht (SO 10–12)`,
    `Oberschicht (SO 13–15)`,
    `Hochadel (SO 16–18)`,
    `Herrscher und Patriarchen (SO 19–20)`,
  ],
  sprachen:
    `Adorunu.Alaani.Albernaigh.Altgüldenländisch.Amuurak.Angram.Asdharia.Atak.Aureliani.Bosparano.Charypto.Drachisch.Feensprache.Ferkina.Fjarningsch.Füchsisch.Garethi.Goblinisch.Grolmisch.Hjaldingsch.Isdira.Kemi.Koboldisch.Mahrisch.Mohisch.Molochisch.Nachtalbisch.Neckergesang.Nujuka.Ologhaijan.Oloarkh.Rabensprache.Rissoal.Rogolan.Rssahh.Ruuz.Ta-Haya.Thorwalsch.Trollisch.Tulamidya.Ur-Tulamidya.Waldschratisch.Wudu.Yetan.Z'Lit.Zelemja.Zhayad.Zhulchammaqra.Zyklopäisch.Zyklopisch`.split(
      `.`,
    ),
  geschlecht: [`männlich`, `weiblich`],
};



var Hs = (e) => (e >= 140 ? 120 : e >= 130 ? 115 : e >= 120 ? 110 : 100),
  // 1.94: im Schritt „Punkte festlegen“ einstellbare Grenzen (Standard WdH)
  eigGPMax = (h) => h.ers.eigMax ?? Hs(h.ers.startGP),
  nachteilGPMax = (h) => h.ers.maxNachteile ?? 50,
  schlechtGPMax = (h) => h.ers.maxSchlecht ?? 30,
  Us = (e) => (e >= 140 ? 16 : e >= 120 ? 15 : 14),
  Ws = (e) => EIGENSCHAFTEN.reduce((t, n) => t + e.eig[n].start, 0);









var $s = (e) =>
  talentDaten.has(e)
    ? e
    : talentDaten.has(`Sprachen kennen: ` + e)
      ? `Sprachen kennen: ` + e
      : ``;







var sc = [
  `Optionale Regeln`,
  `Name und Stand`,
  `Persönliches`,
  `Rasse`,
  `Kultur`,
  `Profession`,
  `Eigenschaften`,
  `Vor- und Nachteile`,
  `Sprachen und Startkapital`,
  `Pakete`,
  `Talente`,
  `Sonderfertigkeiten`,
  `Zauber / Liturgien`,
  `Ausrüstung`,
  `Abschluss`,
];





var fc = (e, t, n) => {
    ((letzterWurf.value = e),
      heldAendern(
        (e) => {
          n && Object.assign(e, structuredClone(n));
        },
        {
          art: t,
          text: e.text,
        },
      ));
  },
  pc = signal(null),
  mc = (e, t) => {
    pc.value = {
      art: e,
      name: t,
    };
  };


// --- 1.50: Gegenstands-Katalog (Werte aus Aventurisches Arsenal und Wege der Alchimie, nur Zahlen) ---
// Alchimie: Preis in Dukaten für Qualität C (WdA S. 202 f.)
var ALCHIMIE_PREISE = [
  [`Angstgift`, 25], [`Antidot`, 50], [`Bannpulver gg. Geister`, 15], [`Bannpulver gg. Unsichtbares`, 80], [`Bannstaub`, 250], [`Berserkerelixier`, 40],
  [`Beschwörungskerzen`, 5], [`Bestinoid`, 100], [`Boabungaha`, 250], [`Borbarads Hauch`, 25], [`Charismaelixier`, 45], [`Drachenspeichel`, 60],
  [`Elixier gegen Verfall`, 400], [`Eulentränen`, 0.1], [`Ewiges Öl`, 50], [`Fingerfertigkeitselixier`, 30], [`Friedenswasser`, 50], [`Furchtlos-Tropfen`, 20],
  [`Geheimtinte`, 0.3], [`Geisterelixier`, 30], [`Gewandtheitselixier`, 50], [`Halbgift`, 60], [`Hauch der Jugend`, 60], [`Hauch der Weissagung`, 30],
  [`Heiltrank`, 10], [`Hylailer Feuer`, 30], [`Ifirnstrunk`, 35], [`Intuitionselixier`, 35], [`Kaltes Licht`, 1], [`Klugheitselixier`, 45],
  [`Konstitutionselixier`, 40], [`Kraftelixier`, 50], [`Krötenhauch`, 70], [`Levitationselixier`, 70], [`Liebestrunk`, 40], [`Mengbiller Bannbalöl`, 140],
  [`Mutelixier`, 40], [`Pastillen gg. Erschöpfung`, 10], [`Prophylaktikum gg. Kukris`, 35], [`Pulver des klaren Geistes`, 15], [`Purpurblitz`, 300],
  [`Pyrophor`, 0.1], [`Regenbogenstaub`, 50], [`Respondarum`, 60], [`Restorarium`, 120], [`Rethonikum`, 50], [`Retro-Elixier`, 80],
  [`Scharfsinn-Elixier`, 30], [`Schattenkreide`, 5], [`Schlafgift`, 35], [`Schlaftrunk`, 20], [`Schwadenbeutel`, 2], [`Sonnenlicht-Elixier`, 100],
  [`Stabilisatum`, 120], [`Stinktöpfchen`, 0.3], [`Tränenkraut`, 1], [`Traumwind-Elixier`, 60], [`Tulmadron`, 200], [`Unsichtbarkeitselixier`, 60],
  [`Unverwundbarkeitselixier`, 35], [`Verwandlungselixier`, 70], [`Wachtrunk`, 15], [`Waffenbalsam`, 35], [`Wasserwahn`, 180], [`Willenstrunk`, 50],
  [`Wundpulver`, 0.1], [`Zauberkreide`, 5], [`Zaubertrank`, 60], [`Zazamotoxin`, 250], [`Zielwasser`, 35], [`Zurbarans Tinktur`, 150], [`Zwergentrunk`, 80],
];
var _katalog = null;

function gegenstandKatalog() {
  if (_katalog) return _katalog;
  let k = [],
    neu = (name, kat, gewicht, wert, extra = {}) => name && k.push({ name, kat, gewicht: Math.round(gewicht * 100) / 100, wert: Math.round(wert * 100) / 100, ...extra });
  for (let w of El.nk ?? []) / im Nahkampf$|\(einhändig\)$/.test(w.name) || /^Klingentänzer/.test(w.quelleText ?? ``) || neu(w.name, `Nahkampfwaffe`, katalogZahl(w.gewicht), katalogZahl(w.preis), { quelle: `Arsenal` });
  for (let w of El.fk ?? []) {
    let g = String(w.gewicht ?? ``).split(`+`).map(katalogZahl);
    neu(w.name, `Fernkampfwaffe`, g[0] || 0, katalogZahl(w.preis), { quelle: `Arsenal` });
  }
  for (let w of El.schilde ?? []) neu(w.name, w.typ === `P` ? `Parierwaffe` : `Schild`, katalogZahl(w.gewicht), katalogZahl(w.preis), { quelle: `Arsenal` });
  for (let w of El.ruestungen ?? []) neu(w.name, `Rüstung`, katalogZahl(w.gewicht) * 40, katalogZahl(w.preis), { quelle: `Arsenal` });
  for (let [n, d] of ALCHIMIE_PREISE) neu(n, `Alchimie (Qualität C)`, 0, d * 10, { quelle: `WdA` });
  let ges = new Set();
  return (_katalog = k.filter((e) => !ges.has(e.name.toLowerCase()) && ges.add(e.name.toLowerCase())).sort((a, b) => a.name.localeCompare(b.name, `de`)));
}



var KATALOG_GRUPPEN = [
  [``, `Alle`],
  [`Nahkampfwaffe`, `Nahkampf`],
  [`Fernkampfwaffe`, `Fernkampf`],
  [`Schild`, `Schilde`],
  [`Parierwaffe`, `Parierwaffen`],
  [`Rüstung`, `Rüstungen`],
  [`Alchimie (Qualität C)`, `Alchimie`],
];




// Tränke nach Wege der Alchimie (Heiltrank S. 56, Zaubertrank S. 74); nur Werte, keine Buchtexte
var TRAENKE = [
  {
    id: `heil`, n: `Heiltrank`, ziel: `lep`, quelle: `WdA S. 56`,
    q: {
      M: { schaden: `2W6`, hinweis: `Gebräu erzeugt 2W6 SP bei heftigem Erbrechen.` },
      A: { f: `1W6`, hinweis: `Leichte Sinnestrübung: KL und GE −1 für 1 Stunde.`, eff: { mods: { KL: -1, GE: -1 }, dauer: `1`, einheit: `Stunden` } },
      B: { f: `1W6+2` },
      C: { f: `2W6+4` },
      D: { f: `3W6+6` },
      E: { alle: !0 },
      F: { f: `3W6+25`, ueber: !0, hinweis: `Auch über das Maximum; neutralisiert eine Woche lang alle anderen alchimistischen Tränke, Gifte und Elixiere.` },
    },
  },
  {
    id: `zauber`, n: `Zaubertrank`, ziel: `asp`, quelle: `WdA S. 74`,
    q: {
      M: { verlust: `1W6`, hinweis: `2W6 Stunden starke Kopfschmerzen: KL, IN, GE, FF je −2.`, eff: { mods: { KL: -2, IN: -2, GE: -2, FF: -2 }, dauer: `2W6`, einheit: `Stunden` } },
      A: { f: `1W6`, hinweis: `Leichte Geistesverwirrung: KL −2 für 1 Stunde.`, eff: { mods: { KL: -2 }, dauer: `1`, einheit: `Stunden` } },
      B: { f: `2W6`, hinweis: `Binnen einer Stunde verbrauchen, sonst schwerer Kopfschmerz (KL, IN, GE, FF je −4 für 7 Stunden).` },
      C: { f: `3W6` },
      D: { f: `3W6+6`, ueber: !0, lepAbzug: !0 },
      E: { f: `5W6+6`, ueber: !0, lepAbzug: !0 },
      F: { f: `2W20+5`, ueber: !0 },
    },
  },
];
var TRANK_QUAL = [`M`, `A`, `B`, `C`, `D`, `E`, `F`];
var TRANK_ZIELE = [
  [`lep`, `LeP`],
  [`asp`, `AsP`],
  [`aup`, `AuP`],
  [`kap`, `KaP`],
];
var ENERGIE_N = { lep: `LeP`, asp: `AsP`, aup: `AuP`, kap: `KaP` };

















// --- 1.16: Klassen und Standard-Portraits ---
var GOETTER = [
    `Praios`,
    `Rondra`,
    `Efferd`,
    `Travia`,
    `Boron`,
    `Hesinde`,
    `Firun`,
    `Tsa`,
    `Phex`,
    `Peraine`,
    `Ingerimm`,
    `Rahja`,
  ],
  PORTRAIT_DA = new Set([
    `krieger`,
    `magier`,
    `priester`,
    `geweiht_praios`,
    `geweiht_efferd`,
    `geweiht_rondra`,
    `geweiht_travia`,
    `geweiht_boron`,
    `geweiht_hesinde`,
    `geweiht_firun`,
    `geweiht_tsa`,
    `geweiht_phex`,
    `geweiht_peraine`,
    `geweiht_ingerimm`,
    `geweiht_rahja`,
    `barbar`,
    `daemonen`,
    `paladin`,
    `handwerker`,
    `gaukler`,
    `jaeger`,
    `streuner`,
  ]),
  KLASSE_NAME = {
    krieger: `Krieger`,
    magier: `Magier`,
    priester: `Geweihter`,
    streuner: `Streuner`,
    jaeger: `Jäger`,
    gaukler: `Gaukler`,
    handwerker: `Handwerker / Händler`,
    paladin: `Paladin`,
    daemonen: `Dämonenbeschwörer`,
    barbar: `Barbar`,
  };
GOETTER.forEach(
  (e) => (KLASSE_NAME[`geweiht_` + e.toLowerCase()] = `Geweihter ${e}`),
);




var zonenPunkt = (e, t) =>
    t === 0
      ? [Math.max(0.08, ZONEN_KOORD[e][0] - 0.2), ZONEN_KOORD[e][1]]
      : [ZONEN_KOORD[e][2 * t], ZONEN_KOORD[e][2 * t + 1]],
  figurBild = (e) => `figuren/${e}.webp`,
  Nc = [
    {
      k: `lep`,
      n: `Lebensenergie`,
      c: `var(--lep)`,
    },
    {
      k: `aup`,
      n: `Ausdauer`,
      c: `var(--aup)`,
    },
    {
      k: `asp`,
      n: `Astralenergie`,
      c: `var(--asp)`,
    },
    {
      k: `kap`,
      n: `Karmaenergie`,
      c: `var(--kap)`,
    },
  ];

var TRANK_ICON = jsx(`svg`, {
  class: `i`,
  viewBox: `0 0 24 24`,
  children: [
    jsx(`path`, { d: `M9.5 3h5M10.5 3v5.2L6.2 15a5 5 0 0 0 4.3 7h3a5 5 0 0 0 4.3-7l-4.3-6.8V3` }),
    jsx(`path`, { d: `M7.6 15h8.8`, opacity: `.6` }),
    jsx(`circle`, { cx: `10.5`, cy: `18`, r: `.9` }),
    jsx(`circle`, { cx: `13.7`, cy: `16.8`, r: `.6` }),
  ],
});



var Rc = [
    `tisch.energie`,
    `tisch.eig`,
    `tisch.kampf`,
    `tisch.wunden`,
    `tisch.proben`,
  ],
  zc = signal(0);

// --- 1.19: Status als HUD, Schnellwürfe, Favoriten, Nutzung ---
var NUTZ_KEY = (e) => `dsa41.nutzung.` + e,
  nutzSig = signal(0);















var Gc = (e) => Math.round(((e.split(`,`)[1] ?? ``).length * 3) / 4);













var rl = ({ onClick: e, label: t = `Bearbeiten` }) =>
  jsx(`button`, {
    class: `btn txt bearb`,
    onClick: e,
    "aria-label": t,
    children: [
      jsx(`svg`, {
        class: `i`,
        viewBox: `0 0 24 24`,
        "aria-hidden": `true`,
        children: [
          jsx(`path`, {
            d: `M4 20h4L19 9l-4-4L4 16z`,
          }),
          jsx(`path`, {
            d: `M14 6l4 4`,
          }),
        ],
      }),
      t,
    ],
  });

var al = {
    ers: `Erschaffung`,
    prot: `Protokoll`,
    zauber: `Zauber, Rituale, Artefakte`,
    liturgien: `Liturgien`,
    magie: `Tab „Magie“`,
  },
  ol = (e) => e.ansicht?.kompakt !== !1;




var ul = (e, t) => {
  ((letzterWurf.value = e),
    heldAendern(() => {}, {
      art: t,
      text: e.text,
    }));
};













// Spezialisierungen: 20 AP × Aktivierungsfaktor, 2. das Doppelte, 3. das Dreifache (WdS S. 43, WdZ S. 17); TaW/ZfW 7/14/21/28
var SPEZ_VORSCHLAEGE = Object.fromEntries(Object.entries(SPEZ_WDS).filter(([, e]) => e.l).map(([e, t]) => [e, t.l]));






var wl = (e) => e.toLowerCase().replace(/[^a-zäöüß0-9]/g, ``);

var El = ARSENAL_DATEN,
  Dl = {
    z: `zweihändig`,
    i: `improvisiert`,
    w: `Wurfwaffe`,
    p: `Priesterwaffe`,
    "(w)": `improvisierte Wurfwaffe`,
  },
  Ol = (e) =>
    [...e.replace(/\s/g, ``).matchAll(/\(w\)|w\(i\)|[a-z]/g)]
      .map((e) =>
        e[0] === `w(i)` ? `Wurfwaffe (improvisiert)` : (Dl[e[0]] ?? e[0]),
      )
      .join(`, `),
  kl = (e) => {
    let t = parseFloat(
      String(e ?? ``)
        .replace(`,`, `.`)
        .replace(/[^\d.\-]/g, ``),
    );
    return Number.isFinite(t) ? t : 0;
  },
  Al = (e) => e.replace(/\*/g, ``).replace(/^ab /, ``).replace(/\s/g, ``);





var Il = (e) =>
    /^[+]?\d+$/.test(e.trim()) ? parseInt(e.replace(`+`, ``), 10) : 0,
  Ll = (e) => {
    let t = e.match(/\d+/g);
    return t ? parseInt(t[t.length - 1], 10) : 0;
  };















var $l = () => ({
    id: Fn(),
    name: ``,
    talent: ``,
    tp: `1W6+2`,
    tpkk: ``,
    ini: 0,
    wmAt: 0,
    wmPa: 0,
    bf: null,
    dk: `N`,
    gewicht: 0,
    notiz: ``,
    spez: !1,
    fuehrung: `normal`,
    pers: {
      at: !1,
      pa: !1,
      ini: !1,
    },
    talent2: ``,
  }),
  eu = () => ({
    id: Fn(),
    name: ``,
    talent: ``,
    tp: `1W6+3`,
    reichweiten: ``,
    munition: null,
    ladezeit: ``,
    gewicht: 0,
    notiz: ``,
    spez: !1,
  }),
  tu = () => ({
    id: Fn(),
    name: ``,
    an: !0,
    rs: [0, 0, 0, 0, 0, 0, 0, 0],
    be: 0,
    gewicht: 0,
    notiz: ``,
  });








var cu = {
    ok: mz(`✓`),
    fehler: mz(`✗`),
    offen: `!`,
    frage: `?`,
    info: `·`,
  },
  lu = {
    ok: `var(--ok)`,
    fehler: `var(--bad)`,
    offen: `var(--warn)`,
    frage: `var(--warn)`,
    info: `var(--muted)`,
  };









// 1.29: Paket-Vorschläge der Profession aus Wege der Helden (Texterkennung, bitte prüfen)
var wdhPakete = signal(null),
  wdhLaden = null;
function wdhPaketeLaden() {
  return (
    wdhLaden ||
      (wdhLaden = fetch(`daten/wdh-pakete-2.json`)
        .then((e) => (e.ok ? e.json() : {}))
        .then((e) => (wdhPakete.value = e))
        .catch(() => ((wdhLaden = null), (wdhPakete.value = {})))),
    wdhPakete.value
  );
}
var wdhRK = signal(null),
  wdhRKLaden = null;
function wdhRKHolen() {
  return (
    wdhRKLaden ||
      (wdhRKLaden = fetch(`daten/wdh-rk-3.json`)
        .then((e) => (e.ok ? e.json() : {}))
        .then((e) => (wdhRK.value = e))
        .catch(() => ((wdhRKLaden = null), (wdhRK.value = {})))),
    wdhRK.value
  );
}










// 1.94: Punkte zuerst, Herkunft vor Persönlichem
var ERSCHAFFUNG_SCHRITTE = [16, 1, 4, 2, 7, 8, 9, 10, 11, 12, 13, 14, 15],
  ERSCHAFFUNG_TITEL = {
    16: `Punkte festlegen`,
    1: `Regeln der Runde`,
    2: `Name und Persönliches`,
    4: `Herkunft`,
  },
  ERSCHAFFUNG_KURZ = { 16: `Punkte`, 1: `Regeln`, 4: `Herkunft`, 2: `Persönliches`, 7: `Eigenschaften`, 8: `Vor-/Nachteile`, 9: `Sprachen`, 10: `Pakete`, 11: `Talente`, 12: `SF`, 13: `Zauber/Liturgien`, 14: `Ausrüstung`, 15: `Abschluss` },
  wu = (e) => (e === 3 ? 2 : e === 5 || e === 6 ? 4 : e);








// --- 1.18: Druck – eigener offizieller Bogen als PDF (Option) ---
var PDF_DB = `herdfeuer-dateien`;



var pdfNorm = (e) =>
  String(e)
    .toLowerCase()
    .replace(/ä/g, `ae`)
    .replace(/ö/g, `oe`)
    .replace(/ü/g, `ue`)
    .replace(/ß/g, `ss`)
    .replace(/[^a-z0-9]/g, ``);



var DRUCK_KEY = `dsa41.druckart`;

var ku = function (e, t) {
  let n = e,
    r = ju[t],
    i = null,
    a = 0,
    o = null,
    s = [],
    c = {},
    l = function (e, t) {
      ((a = n * 4 + 17),
        (i = (function (e) {
          let t = Array(e);
          for (let n = 0; n < e; n += 1) {
            t[n] = Array(e);
            for (let r = 0; r < e; r += 1) t[n][r] = null;
          }
          return t;
        })(a)),
        u(0, 0),
        u(a - 7, 0),
        u(0, a - 7),
        p(),
        f(),
        h(e, t),
        n >= 7 && m(e),
        (o ??= v(n, r, s)),
        g(o, t));
    },
    u = function (e, t) {
      for (let n = -1; n <= 7; n += 1)
        if (!(e + n <= -1 || a <= e + n))
          for (let r = -1; r <= 7; r += 1)
            t + r <= -1 ||
              a <= t + r ||
              ((0 <= n && n <= 6 && (r == 0 || r == 6)) ||
              (0 <= r && r <= 6 && (n == 0 || n == 6)) ||
              (2 <= n && n <= 4 && 2 <= r && r <= 4)
                ? (i[e + n][t + r] = !0)
                : (i[e + n][t + r] = !1));
    },
    d = function () {
      let e = 0,
        t = 0;
      for (let n = 0; n < 8; n += 1) {
        l(!0, n);
        let r = Nu.getLostPoint(c);
        (n == 0 || e > r) && ((e = r), (t = n));
      }
      return t;
    },
    f = function () {
      for (let e = 8; e < a - 8; e += 1) i[e][6] ?? (i[e][6] = e % 2 == 0);
      for (let e = 8; e < a - 8; e += 1) i[6][e] ?? (i[6][e] = e % 2 == 0);
    },
    p = function () {
      let e = Nu.getPatternPosition(n);
      for (let t = 0; t < e.length; t += 1)
        for (let n = 0; n < e.length; n += 1) {
          let r = e[t],
            a = e[n];
          if (i[r][a] == null)
            for (let e = -2; e <= 2; e += 1)
              for (let t = -2; t <= 2; t += 1)
                e == -2 || e == 2 || t == -2 || t == 2 || (e == 0 && t == 0)
                  ? (i[r + e][a + t] = !0)
                  : (i[r + e][a + t] = !1);
        }
    },
    m = function (e) {
      let t = Nu.getBCHTypeNumber(n);
      for (let n = 0; n < 18; n += 1) {
        let r = !e && ((t >> n) & 1) == 1;
        i[Math.floor(n / 3)][(n % 3) + a - 8 - 3] = r;
      }
      for (let n = 0; n < 18; n += 1) {
        let r = !e && ((t >> n) & 1) == 1;
        i[(n % 3) + a - 8 - 3][Math.floor(n / 3)] = r;
      }
    },
    h = function (e, t) {
      let n = (r << 3) | t,
        o = Nu.getBCHTypeInfo(n);
      for (let t = 0; t < 15; t += 1) {
        let n = !e && ((o >> t) & 1) == 1;
        t < 6
          ? (i[t][8] = n)
          : t < 8
            ? (i[t + 1][8] = n)
            : (i[a - 15 + t][8] = n);
      }
      for (let t = 0; t < 15; t += 1) {
        let n = !e && ((o >> t) & 1) == 1;
        t < 8
          ? (i[8][a - t - 1] = n)
          : t < 9
            ? (i[8][15 - t - 1 + 1] = n)
            : (i[8][15 - t - 1] = n);
      }
      i[a - 8][8] = !e;
    },
    g = function (e, t) {
      let n = -1,
        r = a - 1,
        o = 7,
        s = 0,
        c = Nu.getMaskFunction(t);
      for (let t = a - 1; t > 0; t -= 2)
        for (t == 6 && --t; ;) {
          for (let n = 0; n < 2; n += 1)
            if (i[r][t - n] == null) {
              let a = !1;
              (s < e.length && (a = ((e[s] >>> o) & 1) == 1),
                c(r, t - n) && (a = !a),
                (i[r][t - n] = a),
                --o,
                o == -1 && ((s += 1), (o = 7)));
            }
          if (((r += n), r < 0 || a <= r)) {
            ((r -= n), (n = -n));
            break;
          }
        }
    },
    _ = function (e, t) {
      let n = 0,
        r = 0,
        i = 0,
        a = Array(t.length),
        o = Array(t.length);
      for (let s = 0; s < t.length; s += 1) {
        let c = t[s].dataCount,
          l = t[s].totalCount - c;
        ((r = Math.max(r, c)), (i = Math.max(i, l)), (a[s] = Array(c)));
        for (let t = 0; t < a[s].length; t += 1)
          a[s][t] = 255 & e.getBuffer()[t + n];
        n += c;
        let u = Nu.getErrorCorrectPolynomial(l),
          d = Fu(a[s], u.getLength() - 1).mod(u);
        o[s] = Array(u.getLength() - 1);
        for (let e = 0; e < o[s].length; e += 1) {
          let t = e + d.getLength() - o[s].length;
          o[s][e] = t >= 0 ? d.getAt(t) : 0;
        }
      }
      let s = 0;
      for (let e = 0; e < t.length; e += 1) s += t[e].totalCount;
      let c = Array(s),
        l = 0;
      for (let e = 0; e < r; e += 1)
        for (let n = 0; n < t.length; n += 1)
          e < a[n].length && ((c[l] = a[n][e]), (l += 1));
      for (let e = 0; e < i; e += 1)
        for (let n = 0; n < t.length; n += 1)
          e < o[n].length && ((c[l] = o[n][e]), (l += 1));
      return c;
    },
    v = function (e, t, n) {
      let r = Iu.getRSBlocks(e, t),
        i = Lu();
      for (let t = 0; t < n.length; t += 1) {
        let r = n[t];
        (i.put(r.getMode(), 4),
          i.put(r.getLength(), Nu.getLengthInBits(r.getMode(), e)),
          r.write(i));
      }
      let a = 0;
      for (let e = 0; e < r.length; e += 1) a += r[e].dataCount;
      if (i.getLengthInBits() > a * 8)
        throw (
          `code length overflow. (` + i.getLengthInBits() + `>` + a * 8 + `)`
        );
      for (
        i.getLengthInBits() + 4 <= a * 8 && i.put(0, 4);
        i.getLengthInBits() % 8 != 0;
      )
        i.putBit(!1);
      for (
        ;
        !(
          i.getLengthInBits() >= a * 8 ||
          (i.put(236, 8), i.getLengthInBits() >= a * 8)
        );
      )
        i.put(17, 8);
      return _(i, r);
    };
  ((c.addData = function (e, t) {
    t ||= `Byte`;
    let n = null;
    switch (t) {
      case `Numeric`:
        n = Ru(e);
        break;
      case `Alphanumeric`:
        n = zu(e);
        break;
      case `Byte`:
        n = Bu(e);
        break;
      case `Kanji`:
        n = Vu(e);
        break;
      default:
        throw `mode:` + t;
    }
    (s.push(n), (o = null));
  }),
    (c.isDark = function (e, t) {
      if (e < 0 || a <= e || t < 0 || a <= t) throw e + `,` + t;
      return i[e][t];
    }),
    (c.getModuleCount = function () {
      return a;
    }),
    (c.make = function () {
      if (n < 1) {
        let e = 1;
        for (; e < 40; e++) {
          let t = Iu.getRSBlocks(e, r),
            n = Lu();
          for (let t = 0; t < s.length; t++) {
            let r = s[t];
            (n.put(r.getMode(), 4),
              n.put(r.getLength(), Nu.getLengthInBits(r.getMode(), e)),
              r.write(n));
          }
          let i = 0;
          for (let e = 0; e < t.length; e++) i += t[e].dataCount;
          if (n.getLengthInBits() <= i * 8) break;
        }
        n = e;
      }
      l(!1, d());
    }),
    (c.createTableTag = function (e, t) {
      ((e ||= 2), (t = t === void 0 ? e * 4 : t));
      let n = ``;
      ((n += `<table style="`),
        (n += ` border-width: 0px; border-style: none;`),
        (n += ` border-collapse: collapse;`),
        (n += ` padding: 0px; margin: ` + t + `px;`),
        (n += `">`),
        (n += `<tbody>`));
      for (let t = 0; t < c.getModuleCount(); t += 1) {
        n += `<tr>`;
        for (let r = 0; r < c.getModuleCount(); r += 1)
          ((n += `<td style="`),
            (n += ` border-width: 0px; border-style: none;`),
            (n += ` border-collapse: collapse;`),
            (n += ` padding: 0px; margin: 0px;`),
            (n += ` width: ` + e + `px;`),
            (n += ` height: ` + e + `px;`),
            (n += ` background-color: `),
            (n += c.isDark(t, r) ? `#000000` : `#ffffff`),
            (n += `;`),
            (n += `"/>`));
        n += `</tr>`;
      }
      return ((n += `</tbody>`), (n += `</table>`), n);
    }),
    (c.createSvgTag = function (e, t, n, r) {
      let i = {};
      (typeof arguments[0] == `object` &&
        ((i = arguments[0]),
        (e = i.cellSize),
        (t = i.margin),
        (n = i.alt),
        (r = i.title)),
        (e ||= 2),
        (t = t === void 0 ? e * 4 : t),
        (n =
          typeof n == `string`
            ? {
                text: n,
              }
            : n || {}),
        (n.text = n.text || null),
        (n.id = n.text ? n.id || `qrcode-description` : null),
        (r =
          typeof r == `string`
            ? {
                text: r,
              }
            : r || {}),
        (r.text = r.text || null),
        (r.id = r.text ? r.id || `qrcode-title` : null));
      let a = c.getModuleCount() * e + t * 2,
        o,
        s,
        l,
        u,
        d = ``,
        f;
      for (
        f = `l` + e + `,0 0,` + e + ` -` + e + `,0 0,-` + e + `z `,
          d += `<svg version="1.1" xmlns="http://www.w3.org/2000/svg"`,
          d += i.scalable ? `` : ` width="` + a + `px" height="` + a + `px"`,
          d += ` viewBox="0 0 ` + a + ` ` + a + `" `,
          d += ` preserveAspectRatio="xMinYMin meet"`,
          d +=
            r.text || n.text
              ? ` role="img" aria-labelledby="` +
                y([r.id, n.id].join(` `).trim()) +
                `"`
              : ``,
          d += `>`,
          d += r.text
            ? `<title id="` + y(r.id) + `">` + y(r.text) + `</title>`
            : ``,
          d += n.text
            ? `<description id="` +
              y(n.id) +
              `">` +
              y(n.text) +
              `</description>`
            : ``,
          d += `<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>`,
          d += `<path d="`,
          l = 0;
        l < c.getModuleCount();
        l += 1
      )
        for (u = l * e + t, o = 0; o < c.getModuleCount(); o += 1)
          c.isDark(l, o) && ((s = o * e + t), (d += `M` + s + `,` + u + f));
      return (
        (d += `" stroke="transparent" fill="black"/>`),
        (d += `</svg>`),
        d
      );
    }),
    (c.createDataURL = function (e, t) {
      ((e ||= 2), (t = t === void 0 ? e * 4 : t));
      let n = c.getModuleCount() * e + t * 2,
        r = t,
        i = n - t;
      return Ku(n, n, function (t, n) {
        if (r <= t && t < i && r <= n && n < i) {
          let i = Math.floor((t - r) / e),
            a = Math.floor((n - r) / e);
          return +!c.isDark(a, i);
        }
        return 1;
      });
    }),
    (c.createImgTag = function (e, t, n) {
      ((e ||= 2), (t = t === void 0 ? e * 4 : t));
      let r = c.getModuleCount() * e + t * 2,
        i = ``;
      return (
        (i += `<img`),
        (i += ` src="`),
        (i += c.createDataURL(e, t)),
        (i += `"`),
        (i += ` width="`),
        (i += r),
        (i += `"`),
        (i += ` height="`),
        (i += r),
        (i += `"`),
        n && ((i += ` alt="`), (i += y(n)), (i += `"`)),
        (i += `/>`),
        i
      );
    }));
  let y = function (e) {
      let t = ``;
      for (let n = 0; n < e.length; n += 1) {
        let r = e.charAt(n);
        switch (r) {
          case `<`:
            t += `&lt;`;
            break;
          case `>`:
            t += `&gt;`;
            break;
          case `&`:
            t += `&amp;`;
            break;
          case `"`:
            t += `&quot;`;
            break;
          default:
            t += r;
        }
      }
      return t;
    },
    b = function (e) {
      e = e === void 0 ? 2 : e;
      let t = +c.getModuleCount() + e * 2,
        n = e,
        r = t - e,
        i,
        a,
        o,
        s,
        l,
        u = {
          "██": `█`,
          "█ ": `▀`,
          " █": `▄`,
          "  ": ` `,
        },
        d = {
          "██": `▀`,
          "█ ": `▀`,
          " █": ` `,
          "  ": ` `,
        },
        f = ``;
      for (i = 0; i < t; i += 2) {
        for (
          o = Math.floor((i - n) / 1), s = Math.floor((i + 1 - n) / 1), a = 0;
          a < t;
          a += 1
        )
          ((l = `█`),
            n <= a &&
              a < r &&
              n <= i &&
              i < r &&
              c.isDark(o, Math.floor((a - n) / 1)) &&
              (l = ` `),
            n <= a &&
            a < r &&
            n <= i + 1 &&
            i + 1 < r &&
            c.isDark(s, Math.floor((a - n) / 1))
              ? (l += ` `)
              : (l += `█`),
            (f += e < 1 && i + 1 >= r ? d[l] : u[l]));
        f += `
`;
      }
      return t % 2 && e > 0
        ? f.substring(0, f.length - t - 1) + Array(t + 1).join(`▀`)
        : f.substring(0, f.length - 1);
    };
  return (
    (c.createASCII = function (e, t) {
      if (((e ||= 1), e < 2)) return b(t);
      (--e, (t = t === void 0 ? e * 2 : t));
      let n = c.getModuleCount() * e + t * 2,
        r = t,
        i = n - t,
        a,
        o,
        s,
        l,
        u = Array(e + 1).join(`██`),
        d = Array(e + 1).join(`  `),
        f = ``,
        p = ``;
      for (a = 0; a < n; a += 1) {
        for (s = Math.floor((a - r) / e), p = ``, o = 0; o < n; o += 1)
          ((l = 1),
            r <= o &&
              o < i &&
              r <= a &&
              a < i &&
              c.isDark(s, Math.floor((o - r) / e)) &&
              (l = 0),
            (p += l ? u : d));
        for (s = 0; s < e; s += 1)
          f +=
            p +
            `
`;
      }
      return f.substring(0, f.length - 1);
    }),
    (c.renderTo2dContext = function (e, t) {
      t ||= 2;
      let n = c.getModuleCount();
      for (let r = 0; r < n; r++)
        for (let i = 0; i < n; i++)
          ((e.fillStyle = c.isDark(r, i) ? `black` : `white`),
            e.fillRect(i * t, r * t, t, t));
    }),
    c
  );
};
((ku.stringToBytes = function (e) {
  let t = [];
  for (let n = 0; n < e.length; n += 1) {
    let r = e.charCodeAt(n);
    t.push(r & 255);
  }
  return t;
}),
  (ku.createStringToBytes = function (e, t) {
    let n = (function () {
      let n = Wu(e),
        r = function () {
          let e = n.read();
          if (e == -1) throw `eof`;
          return e;
        },
        i = 0,
        a = {};
      for (;;) {
        let e = n.read();
        if (e == -1) break;
        let t = r(),
          o = r(),
          s = r(),
          c = String.fromCharCode((e << 8) | t);
        ((a[c] = (o << 8) | s), (i += 1));
      }
      if (i != t) throw i + ` != ` + t;
      return a;
    })();
    return function (e) {
      let t = [];
      for (let r = 0; r < e.length; r += 1) {
        let i = e.charCodeAt(r);
        if (i < 128) t.push(i);
        else {
          let i = n[e.charAt(r)];
          typeof i == `number`
            ? (i & 255) == i
              ? t.push(i)
              : (t.push(i >>> 8), t.push(i & 255))
            : t.push(63);
        }
      }
      return t;
    };
  }));
var Au = {
    MODE_NUMBER: 1,
    MODE_ALPHA_NUM: 2,
    MODE_8BIT_BYTE: 4,
    MODE_KANJI: 8,
  },
  ju = {
    L: 1,
    M: 0,
    Q: 3,
    H: 2,
  },
  Mu = {
    PATTERN000: 0,
    PATTERN001: 1,
    PATTERN010: 2,
    PATTERN011: 3,
    PATTERN100: 4,
    PATTERN101: 5,
    PATTERN110: 6,
    PATTERN111: 7,
  },
  Nu = (function () {
    let e = [
        [],
        [6, 18],
        [6, 22],
        [6, 26],
        [6, 30],
        [6, 34],
        [6, 22, 38],
        [6, 24, 42],
        [6, 26, 46],
        [6, 28, 50],
        [6, 30, 54],
        [6, 32, 58],
        [6, 34, 62],
        [6, 26, 46, 66],
        [6, 26, 48, 70],
        [6, 26, 50, 74],
        [6, 30, 54, 78],
        [6, 30, 56, 82],
        [6, 30, 58, 86],
        [6, 34, 62, 90],
        [6, 28, 50, 72, 94],
        [6, 26, 50, 74, 98],
        [6, 30, 54, 78, 102],
        [6, 28, 54, 80, 106],
        [6, 32, 58, 84, 110],
        [6, 30, 58, 86, 114],
        [6, 34, 62, 90, 118],
        [6, 26, 50, 74, 98, 122],
        [6, 30, 54, 78, 102, 126],
        [6, 26, 52, 78, 104, 130],
        [6, 30, 56, 82, 108, 134],
        [6, 34, 60, 86, 112, 138],
        [6, 30, 58, 86, 114, 142],
        [6, 34, 62, 90, 118, 146],
        [6, 30, 54, 78, 102, 126, 150],
        [6, 24, 50, 76, 102, 128, 154],
        [6, 28, 54, 80, 106, 132, 158],
        [6, 32, 58, 84, 110, 136, 162],
        [6, 26, 54, 82, 110, 138, 166],
        [6, 30, 58, 86, 114, 142, 170],
      ],
      t = 1335,
      n = 7973,
      r = {},
      i = function (e) {
        let t = 0;
        for (; e != 0;) ((t += 1), (e >>>= 1));
        return t;
      };
    return (
      (r.getBCHTypeInfo = function (e) {
        let n = e << 10;
        for (; i(n) - i(t) >= 0;) n ^= t << (i(n) - i(t));
        return ((e << 10) | n) ^ 21522;
      }),
      (r.getBCHTypeNumber = function (e) {
        let t = e << 12;
        for (; i(t) - i(n) >= 0;) t ^= n << (i(t) - i(n));
        return (e << 12) | t;
      }),
      (r.getPatternPosition = function (t) {
        return e[t - 1];
      }),
      (r.getMaskFunction = function (e) {
        switch (e) {
          case Mu.PATTERN000:
            return function (e, t) {
              return (e + t) % 2 == 0;
            };
          case Mu.PATTERN001:
            return function (e, t) {
              return e % 2 == 0;
            };
          case Mu.PATTERN010:
            return function (e, t) {
              return t % 3 == 0;
            };
          case Mu.PATTERN011:
            return function (e, t) {
              return (e + t) % 3 == 0;
            };
          case Mu.PATTERN100:
            return function (e, t) {
              return (Math.floor(e / 2) + Math.floor(t / 3)) % 2 == 0;
            };
          case Mu.PATTERN101:
            return function (e, t) {
              return ((e * t) % 2) + ((e * t) % 3) == 0;
            };
          case Mu.PATTERN110:
            return function (e, t) {
              return (((e * t) % 2) + ((e * t) % 3)) % 2 == 0;
            };
          case Mu.PATTERN111:
            return function (e, t) {
              return (((e * t) % 3) + ((e + t) % 2)) % 2 == 0;
            };
          default:
            throw `bad maskPattern:` + e;
        }
      }),
      (r.getErrorCorrectPolynomial = function (e) {
        let t = Fu([1], 0);
        for (let n = 0; n < e; n += 1) t = t.multiply(Fu([1, Pu.gexp(n)], 0));
        return t;
      }),
      (r.getLengthInBits = function (e, t) {
        if (1 <= t && t < 10)
          switch (e) {
            case Au.MODE_NUMBER:
              return 10;
            case Au.MODE_ALPHA_NUM:
              return 9;
            case Au.MODE_8BIT_BYTE:
            case Au.MODE_KANJI:
              return 8;
            default:
              throw `mode:` + e;
          }
        else if (t < 27)
          switch (e) {
            case Au.MODE_NUMBER:
              return 12;
            case Au.MODE_ALPHA_NUM:
              return 11;
            case Au.MODE_8BIT_BYTE:
              return 16;
            case Au.MODE_KANJI:
              return 10;
            default:
              throw `mode:` + e;
          }
        else if (t < 41)
          switch (e) {
            case Au.MODE_NUMBER:
              return 14;
            case Au.MODE_ALPHA_NUM:
              return 13;
            case Au.MODE_8BIT_BYTE:
              return 16;
            case Au.MODE_KANJI:
              return 12;
            default:
              throw `mode:` + e;
          }
        else throw `type:` + t;
      }),
      (r.getLostPoint = function (e) {
        let t = e.getModuleCount(),
          n = 0;
        for (let r = 0; r < t; r += 1)
          for (let i = 0; i < t; i += 1) {
            let a = 0,
              o = e.isDark(r, i);
            for (let n = -1; n <= 1; n += 1)
              if (!(r + n < 0 || t <= r + n))
                for (let s = -1; s <= 1; s += 1)
                  i + s < 0 ||
                    t <= i + s ||
                    ((n != 0 || s != 0) &&
                      o == e.isDark(r + n, i + s) &&
                      (a += 1));
            a > 5 && (n += 3 + a - 5);
          }
        for (let r = 0; r < t - 1; r += 1)
          for (let i = 0; i < t - 1; i += 1) {
            let t = 0;
            (e.isDark(r, i) && (t += 1),
              e.isDark(r + 1, i) && (t += 1),
              e.isDark(r, i + 1) && (t += 1),
              e.isDark(r + 1, i + 1) && (t += 1),
              (t == 0 || t == 4) && (n += 3));
          }
        for (let r = 0; r < t; r += 1)
          for (let i = 0; i < t - 6; i += 1)
            e.isDark(r, i) &&
              !e.isDark(r, i + 1) &&
              e.isDark(r, i + 2) &&
              e.isDark(r, i + 3) &&
              e.isDark(r, i + 4) &&
              !e.isDark(r, i + 5) &&
              e.isDark(r, i + 6) &&
              (n += 40);
        for (let r = 0; r < t; r += 1)
          for (let i = 0; i < t - 6; i += 1)
            e.isDark(i, r) &&
              !e.isDark(i + 1, r) &&
              e.isDark(i + 2, r) &&
              e.isDark(i + 3, r) &&
              e.isDark(i + 4, r) &&
              !e.isDark(i + 5, r) &&
              e.isDark(i + 6, r) &&
              (n += 40);
        let r = 0;
        for (let n = 0; n < t; n += 1)
          for (let i = 0; i < t; i += 1) e.isDark(i, n) && (r += 1);
        let i = Math.abs((100 * r) / t / t - 50) / 5;
        return ((n += i * 10), n);
      }),
      r
    );
  })(),
  Pu = (function () {
    let e = Array(256),
      t = Array(256);
    for (let t = 0; t < 8; t += 1) e[t] = 1 << t;
    for (let t = 8; t < 256; t += 1)
      e[t] = e[t - 4] ^ e[t - 5] ^ e[t - 6] ^ e[t - 8];
    for (let n = 0; n < 255; n += 1) t[e[n]] = n;
    let n = {};
    return (
      (n.glog = function (e) {
        if (e < 1) throw `glog(` + e + `)`;
        return t[e];
      }),
      (n.gexp = function (t) {
        for (; t < 0;) t += 255;
        for (; t >= 256;) t -= 255;
        return e[t];
      }),
      n
    );
  })(),
  Fu = function (e, t) {
    if (e.length === void 0) throw e.length + `/` + t;
    let n = (function () {
        let n = 0;
        for (; n < e.length && e[n] == 0;) n += 1;
        let r = Array(e.length - n + t);
        for (let t = 0; t < e.length - n; t += 1) r[t] = e[t + n];
        return r;
      })(),
      r = {};
    return (
      (r.getAt = function (e) {
        return n[e];
      }),
      (r.getLength = function () {
        return n.length;
      }),
      (r.multiply = function (e) {
        let t = Array(r.getLength() + e.getLength() - 1);
        for (let n = 0; n < r.getLength(); n += 1)
          for (let i = 0; i < e.getLength(); i += 1)
            t[n + i] ^= Pu.gexp(Pu.glog(r.getAt(n)) + Pu.glog(e.getAt(i)));
        return Fu(t, 0);
      }),
      (r.mod = function (e) {
        if (r.getLength() - e.getLength() < 0) return r;
        let t = Pu.glog(r.getAt(0)) - Pu.glog(e.getAt(0)),
          n = Array(r.getLength());
        for (let e = 0; e < r.getLength(); e += 1) n[e] = r.getAt(e);
        for (let r = 0; r < e.getLength(); r += 1)
          n[r] ^= Pu.gexp(Pu.glog(e.getAt(r)) + t);
        return Fu(n, 0).mod(e);
      }),
      r
    );
  },
  Iu = (function () {
    let e = [
        [1, 26, 19],
        [1, 26, 16],
        [1, 26, 13],
        [1, 26, 9],
        [1, 44, 34],
        [1, 44, 28],
        [1, 44, 22],
        [1, 44, 16],
        [1, 70, 55],
        [1, 70, 44],
        [2, 35, 17],
        [2, 35, 13],
        [1, 100, 80],
        [2, 50, 32],
        [2, 50, 24],
        [4, 25, 9],
        [1, 134, 108],
        [2, 67, 43],
        [2, 33, 15, 2, 34, 16],
        [2, 33, 11, 2, 34, 12],
        [2, 86, 68],
        [4, 43, 27],
        [4, 43, 19],
        [4, 43, 15],
        [2, 98, 78],
        [4, 49, 31],
        [2, 32, 14, 4, 33, 15],
        [4, 39, 13, 1, 40, 14],
        [2, 121, 97],
        [2, 60, 38, 2, 61, 39],
        [4, 40, 18, 2, 41, 19],
        [4, 40, 14, 2, 41, 15],
        [2, 146, 116],
        [3, 58, 36, 2, 59, 37],
        [4, 36, 16, 4, 37, 17],
        [4, 36, 12, 4, 37, 13],
        [2, 86, 68, 2, 87, 69],
        [4, 69, 43, 1, 70, 44],
        [6, 43, 19, 2, 44, 20],
        [6, 43, 15, 2, 44, 16],
        [4, 101, 81],
        [1, 80, 50, 4, 81, 51],
        [4, 50, 22, 4, 51, 23],
        [3, 36, 12, 8, 37, 13],
        [2, 116, 92, 2, 117, 93],
        [6, 58, 36, 2, 59, 37],
        [4, 46, 20, 6, 47, 21],
        [7, 42, 14, 4, 43, 15],
        [4, 133, 107],
        [8, 59, 37, 1, 60, 38],
        [8, 44, 20, 4, 45, 21],
        [12, 33, 11, 4, 34, 12],
        [3, 145, 115, 1, 146, 116],
        [4, 64, 40, 5, 65, 41],
        [11, 36, 16, 5, 37, 17],
        [11, 36, 12, 5, 37, 13],
        [5, 109, 87, 1, 110, 88],
        [5, 65, 41, 5, 66, 42],
        [5, 54, 24, 7, 55, 25],
        [11, 36, 12, 7, 37, 13],
        [5, 122, 98, 1, 123, 99],
        [7, 73, 45, 3, 74, 46],
        [15, 43, 19, 2, 44, 20],
        [3, 45, 15, 13, 46, 16],
        [1, 135, 107, 5, 136, 108],
        [10, 74, 46, 1, 75, 47],
        [1, 50, 22, 15, 51, 23],
        [2, 42, 14, 17, 43, 15],
        [5, 150, 120, 1, 151, 121],
        [9, 69, 43, 4, 70, 44],
        [17, 50, 22, 1, 51, 23],
        [2, 42, 14, 19, 43, 15],
        [3, 141, 113, 4, 142, 114],
        [3, 70, 44, 11, 71, 45],
        [17, 47, 21, 4, 48, 22],
        [9, 39, 13, 16, 40, 14],
        [3, 135, 107, 5, 136, 108],
        [3, 67, 41, 13, 68, 42],
        [15, 54, 24, 5, 55, 25],
        [15, 43, 15, 10, 44, 16],
        [4, 144, 116, 4, 145, 117],
        [17, 68, 42],
        [17, 50, 22, 6, 51, 23],
        [19, 46, 16, 6, 47, 17],
        [2, 139, 111, 7, 140, 112],
        [17, 74, 46],
        [7, 54, 24, 16, 55, 25],
        [34, 37, 13],
        [4, 151, 121, 5, 152, 122],
        [4, 75, 47, 14, 76, 48],
        [11, 54, 24, 14, 55, 25],
        [16, 45, 15, 14, 46, 16],
        [6, 147, 117, 4, 148, 118],
        [6, 73, 45, 14, 74, 46],
        [11, 54, 24, 16, 55, 25],
        [30, 46, 16, 2, 47, 17],
        [8, 132, 106, 4, 133, 107],
        [8, 75, 47, 13, 76, 48],
        [7, 54, 24, 22, 55, 25],
        [22, 45, 15, 13, 46, 16],
        [10, 142, 114, 2, 143, 115],
        [19, 74, 46, 4, 75, 47],
        [28, 50, 22, 6, 51, 23],
        [33, 46, 16, 4, 47, 17],
        [8, 152, 122, 4, 153, 123],
        [22, 73, 45, 3, 74, 46],
        [8, 53, 23, 26, 54, 24],
        [12, 45, 15, 28, 46, 16],
        [3, 147, 117, 10, 148, 118],
        [3, 73, 45, 23, 74, 46],
        [4, 54, 24, 31, 55, 25],
        [11, 45, 15, 31, 46, 16],
        [7, 146, 116, 7, 147, 117],
        [21, 73, 45, 7, 74, 46],
        [1, 53, 23, 37, 54, 24],
        [19, 45, 15, 26, 46, 16],
        [5, 145, 115, 10, 146, 116],
        [19, 75, 47, 10, 76, 48],
        [15, 54, 24, 25, 55, 25],
        [23, 45, 15, 25, 46, 16],
        [13, 145, 115, 3, 146, 116],
        [2, 74, 46, 29, 75, 47],
        [42, 54, 24, 1, 55, 25],
        [23, 45, 15, 28, 46, 16],
        [17, 145, 115],
        [10, 74, 46, 23, 75, 47],
        [10, 54, 24, 35, 55, 25],
        [19, 45, 15, 35, 46, 16],
        [17, 145, 115, 1, 146, 116],
        [14, 74, 46, 21, 75, 47],
        [29, 54, 24, 19, 55, 25],
        [11, 45, 15, 46, 46, 16],
        [13, 145, 115, 6, 146, 116],
        [14, 74, 46, 23, 75, 47],
        [44, 54, 24, 7, 55, 25],
        [59, 46, 16, 1, 47, 17],
        [12, 151, 121, 7, 152, 122],
        [12, 75, 47, 26, 76, 48],
        [39, 54, 24, 14, 55, 25],
        [22, 45, 15, 41, 46, 16],
        [6, 151, 121, 14, 152, 122],
        [6, 75, 47, 34, 76, 48],
        [46, 54, 24, 10, 55, 25],
        [2, 45, 15, 64, 46, 16],
        [17, 152, 122, 4, 153, 123],
        [29, 74, 46, 14, 75, 47],
        [49, 54, 24, 10, 55, 25],
        [24, 45, 15, 46, 46, 16],
        [4, 152, 122, 18, 153, 123],
        [13, 74, 46, 32, 75, 47],
        [48, 54, 24, 14, 55, 25],
        [42, 45, 15, 32, 46, 16],
        [20, 147, 117, 4, 148, 118],
        [40, 75, 47, 7, 76, 48],
        [43, 54, 24, 22, 55, 25],
        [10, 45, 15, 67, 46, 16],
        [19, 148, 118, 6, 149, 119],
        [18, 75, 47, 31, 76, 48],
        [34, 54, 24, 34, 55, 25],
        [20, 45, 15, 61, 46, 16],
      ],
      t = function (e, t) {
        let n = {};
        return ((n.totalCount = e), (n.dataCount = t), n);
      },
      n = {},
      r = function (t, n) {
        switch (n) {
          case ju.L:
            return e[(t - 1) * 4 + 0];
          case ju.M:
            return e[(t - 1) * 4 + 1];
          case ju.Q:
            return e[(t - 1) * 4 + 2];
          case ju.H:
            return e[(t - 1) * 4 + 3];
          default:
            return;
        }
      };
    return (
      (n.getRSBlocks = function (e, n) {
        let i = r(e, n);
        if (i === void 0)
          throw `bad rs block @ typeNumber:` + e + `/errorCorrectionLevel:` + n;
        let a = i.length / 3,
          o = [];
        for (let e = 0; e < a; e += 1) {
          let n = i[e * 3 + 0],
            r = i[e * 3 + 1],
            a = i[e * 3 + 2];
          for (let e = 0; e < n; e += 1) o.push(t(r, a));
        }
        return o;
      }),
      n
    );
  })(),
  Lu = function () {
    let e = [],
      t = 0,
      n = {};
    return (
      (n.getBuffer = function () {
        return e;
      }),
      (n.getAt = function (t) {
        let n = Math.floor(t / 8);
        return ((e[n] >>> (7 - (t % 8))) & 1) == 1;
      }),
      (n.put = function (e, t) {
        for (let r = 0; r < t; r += 1) n.putBit(((e >>> (t - r - 1)) & 1) == 1);
      }),
      (n.getLengthInBits = function () {
        return t;
      }),
      (n.putBit = function (n) {
        let r = Math.floor(t / 8);
        (e.length <= r && e.push(0), n && (e[r] |= 128 >>> (t % 8)), (t += 1));
      }),
      n
    );
  },
  Ru = function (e) {
    let t = Au.MODE_NUMBER,
      n = e,
      r = {};
    ((r.getMode = function () {
      return t;
    }),
      (r.getLength = function (e) {
        return n.length;
      }),
      (r.write = function (e) {
        let t = n,
          r = 0;
        for (; r + 2 < t.length;)
          (e.put(i(t.substring(r, r + 3)), 10), (r += 3));
        r < t.length &&
          (t.length - r == 1
            ? e.put(i(t.substring(r, r + 1)), 4)
            : t.length - r == 2 && e.put(i(t.substring(r, r + 2)), 7));
      }));
    let i = function (e) {
        let t = 0;
        for (let n = 0; n < e.length; n += 1) t = t * 10 + a(e.charAt(n));
        return t;
      },
      a = function (e) {
        if (`0` <= e && e <= `9`) return e.charCodeAt(0) - 48;
        throw `illegal char :` + e;
      };
    return r;
  },
  zu = function (e) {
    let t = Au.MODE_ALPHA_NUM,
      n = e,
      r = {};
    ((r.getMode = function () {
      return t;
    }),
      (r.getLength = function (e) {
        return n.length;
      }),
      (r.write = function (e) {
        let t = n,
          r = 0;
        for (; r + 1 < t.length;)
          (e.put(i(t.charAt(r)) * 45 + i(t.charAt(r + 1)), 11), (r += 2));
        r < t.length && e.put(i(t.charAt(r)), 6);
      }));
    let i = function (e) {
      if (`0` <= e && e <= `9`) return e.charCodeAt(0) - 48;
      if (`A` <= e && e <= `Z`) return e.charCodeAt(0) - 65 + 10;
      switch (e) {
        case ` `:
          return 36;
        case `$`:
          return 37;
        case `%`:
          return 38;
        case `*`:
          return 39;
        case `+`:
          return 40;
        case `-`:
          return 41;
        case `.`:
          return 42;
        case `/`:
          return 43;
        case `:`:
          return 44;
        default:
          throw `illegal char :` + e;
      }
    };
    return r;
  },
  Bu = function (e) {
    let t = Au.MODE_8BIT_BYTE,
      n = ku.stringToBytes(e),
      r = {};
    return (
      (r.getMode = function () {
        return t;
      }),
      (r.getLength = function (e) {
        return n.length;
      }),
      (r.write = function (e) {
        for (let t = 0; t < n.length; t += 1) e.put(n[t], 8);
      }),
      r
    );
  },
  Vu = function (e) {
    let t = Au.MODE_KANJI,
      n = ku.stringToBytes;
    (function (e, t) {
      let r = n(e);
      if (r.length != 2 || ((r[0] << 8) | r[1]) != t)
        throw `sjis not supported.`;
    })(`友`, 38726);
    let r = n(e),
      i = {};
    return (
      (i.getMode = function () {
        return t;
      }),
      (i.getLength = function (e) {
        return ~~(r.length / 2);
      }),
      (i.write = function (e) {
        let t = r,
          n = 0;
        for (; n + 1 < t.length;) {
          let r = ((255 & t[n]) << 8) | (255 & t[n + 1]);
          if (33088 <= r && r <= 40956) r -= 33088;
          else if (57408 <= r && r <= 60351) r -= 49472;
          else throw `illegal char at ` + (n + 1) + `/` + r;
          ((r = ((r >>> 8) & 255) * 192 + (r & 255)), e.put(r, 13), (n += 2));
        }
        if (n < t.length) throw `illegal char at ` + (n + 1);
      }),
      i
    );
  },
  Hu = function () {
    let e = [],
      t = {};
    return (
      (t.writeByte = function (t) {
        e.push(t & 255);
      }),
      (t.writeShort = function (e) {
        (t.writeByte(e), t.writeByte(e >>> 8));
      }),
      (t.writeBytes = function (e, n, r) {
        ((n ||= 0), (r ||= e.length));
        for (let i = 0; i < r; i += 1) t.writeByte(e[i + n]);
      }),
      (t.writeString = function (e) {
        for (let n = 0; n < e.length; n += 1) t.writeByte(e.charCodeAt(n));
      }),
      (t.toByteArray = function () {
        return e;
      }),
      (t.toString = function () {
        let t = ``;
        t += `[`;
        for (let n = 0; n < e.length; n += 1)
          (n > 0 && (t += `,`), (t += e[n]));
        return ((t += `]`), t);
      }),
      t
    );
  },
  Uu = function () {
    let e = 0,
      t = 0,
      n = 0,
      r = ``,
      i = {},
      a = function (e) {
        r += String.fromCharCode(o(e & 63));
      },
      o = function (e) {
        if (e < 0) throw `n:` + e;
        if (e < 26) return 65 + e;
        if (e < 52) return 97 + (e - 26);
        if (e < 62) return 48 + (e - 52);
        if (e == 62) return 43;
        if (e == 63) return 47;
        throw `n:` + e;
      };
    return (
      (i.writeByte = function (r) {
        for (e = (e << 8) | (r & 255), t += 8, n += 1; t >= 6;)
          (a(e >>> (t - 6)), (t -= 6));
      }),
      (i.flush = function () {
        if ((t > 0 && (a(e << (6 - t)), (e = 0), (t = 0)), n % 3 != 0)) {
          let e = 3 - (n % 3);
          for (let t = 0; t < e; t += 1) r += `=`;
        }
      }),
      (i.toString = function () {
        return r;
      }),
      i
    );
  },
  Wu = function (e) {
    let t = e,
      n = 0,
      r = 0,
      i = 0,
      a = {};
    a.read = function () {
      for (; i < 8;) {
        if (n >= t.length) {
          if (i == 0) return -1;
          throw `unexpected end of file./` + i;
        }
        let e = t.charAt(n);
        if (((n += 1), e == `=`)) return ((i = 0), -1);
        e.match(/^\s$/) || ((r = (r << 6) | o(e.charCodeAt(0))), (i += 6));
      }
      let e = (r >>> (i - 8)) & 255;
      return ((i -= 8), e);
    };
    let o = function (e) {
      if (65 <= e && e <= 90) return e - 65;
      if (97 <= e && e <= 122) return e - 97 + 26;
      if (48 <= e && e <= 57) return e - 48 + 52;
      if (e == 43) return 62;
      if (e == 47) return 63;
      throw `c:` + e;
    };
    return a;
  },
  Gu = function (e, t) {
    let n = e,
      r = t,
      i = Array(e * t),
      a = {};
    ((a.setPixel = function (e, t, r) {
      i[t * n + e] = r;
    }),
      (a.write = function (e) {
        (e.writeString(`GIF87a`),
          e.writeShort(n),
          e.writeShort(r),
          e.writeByte(128),
          e.writeByte(0),
          e.writeByte(0),
          e.writeByte(0),
          e.writeByte(0),
          e.writeByte(0),
          e.writeByte(255),
          e.writeByte(255),
          e.writeByte(255),
          e.writeString(`,`),
          e.writeShort(0),
          e.writeShort(0),
          e.writeShort(n),
          e.writeShort(r),
          e.writeByte(0));
        let t = s(2);
        e.writeByte(2);
        let i = 0;
        for (; t.length - i > 255;)
          (e.writeByte(255), e.writeBytes(t, i, 255), (i += 255));
        (e.writeByte(t.length - i),
          e.writeBytes(t, i, t.length - i),
          e.writeByte(0),
          e.writeString(`;`));
      }));
    let o = function (e) {
        let t = e,
          n = 0,
          r = 0,
          i = {};
        return (
          (i.write = function (e, i) {
            if (e >>> i) throw `length over`;
            for (; n + i >= 8;)
              (t.writeByte(255 & ((e << n) | r)),
                (i -= 8 - n),
                (e >>>= 8 - n),
                (r = 0),
                (n = 0));
            ((r = (e << n) | r), (n += i));
          }),
          (i.flush = function () {
            n > 0 && t.writeByte(r);
          }),
          i
        );
      },
      s = function (e) {
        let t = 1 << e,
          n = (1 << e) + 1,
          r = e + 1,
          a = c();
        for (let e = 0; e < t; e += 1) a.add(String.fromCharCode(e));
        (a.add(String.fromCharCode(t)), a.add(String.fromCharCode(n)));
        let s = Hu(),
          l = o(s);
        l.write(t, r);
        let u = 0,
          d = String.fromCharCode(i[u]);
        for (u += 1; u < i.length;) {
          let e = String.fromCharCode(i[u]);
          ((u += 1),
            a.contains(d + e)
              ? (d += e)
              : (l.write(a.indexOf(d), r),
                a.size() < 4095 &&
                  (a.size() == 1 << r && (r += 1), a.add(d + e)),
                (d = e)));
        }
        return (
          l.write(a.indexOf(d), r),
          l.write(n, r),
          l.flush(),
          s.toByteArray()
        );
      },
      c = function () {
        let e = {},
          t = 0,
          n = {};
        return (
          (n.add = function (r) {
            if (n.contains(r)) throw `dup key:` + r;
            ((e[r] = t), (t += 1));
          }),
          (n.size = function () {
            return t;
          }),
          (n.indexOf = function (t) {
            return e[t];
          }),
          (n.contains = function (t) {
            return e[t] !== void 0;
          }),
          n
        );
      };
    return a;
  },
  Ku = function (e, t, n) {
    let r = Gu(e, t);
    for (let i = 0; i < t; i += 1)
      for (let t = 0; t < e; t += 1) r.setPixel(t, i, n(t, i));
    let i = Hu();
    r.write(i);
    let a = Uu(),
      o = i.toByteArray();
    for (let e = 0; e < o.length; e += 1) a.writeByte(o[e]);
    return (a.flush(), `data:image/gif;base64,` + a);
  };
ku.stringToBytes;
var qu = `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`;

var partyCodeNorm = (e) => e.toUpperCase().replace(/[^A-Z0-9]/g, ``),
  Xu = (e) => /^[A-HJ-NP-Z2-9]{8}$/.test(partyCodeNorm(e));

var Qu = (e = `Meister`) => ({
  id: Kn() + Kn(),
  von: e,
  text: ``,
  t: Date.now(),
  ap: 0,
  geld: {
    D: 0,
    S: 0,
    H: 0,
    K: 0,
  },
  items: [],
  se: [],
});


var td = [`MU`, `KL`, `IN`, `CH`, `FF`, `GE`, `KO`, `KK`];

var rd = `dsa41.firebase`,
  id = `dsa41.party.server`;



var firebaseKonfig = signal(sd());

var ud = (e) =>
    btoa(unescape(encodeURIComponent(e)))
      .replace(/\+/g, `-`)
      .replace(/\//g, `_`)
      .replace(/=+$/, ``),
  dd = (e) =>
    decodeURIComponent(
      escape(
        atob(
          e.replace(/-/g, `+`).replace(/_/g, `/`) +
            `===`.slice((e.length + 3) % 4),
        ),
      ),
    );


var md = (e, t) =>
    !!e && !!t && e.apiKey === t.apiKey && e.databaseURL === t.databaseURL,
  hd = `modulepreload`,
  gd = function (e, t) {
    return new URL(e, t).href;
  },
  _d = {},
  vd = {},
  yd = function (e) {
    return e.pathname.endsWith(`.css`);
  },
  bd = function (e, t, n) {
    if (t in e) return e[t];
    let r = n();
    if (!r) {
      e[t] = void 0;
      return;
    }
    let i = r.then(
      () => {
        e[t] = void 0;
      },
      (n) => {
        throw (delete e[t], n);
      },
    );
    return ((e[t] = i), i);
  },
  xd = function (e, t, n) {
    let r = Promise.resolve();
    if (t && t.length > 0) {
      let e,
        i = document.querySelector(`meta[property=csp-nonce]`),
        a = i?.nonce || i?.getAttribute(`nonce`);
      function o(e) {
        return Promise.all(
          e.map((e) =>
            Promise.resolve(e).then(
              (e) => ({
                status: `fulfilled`,
                value: e,
              }),
              (e) => ({
                status: `rejected`,
                reason: e,
              }),
            ),
          ),
        );
      }
      function s(e) {
        return import.meta.resolve
          ? new URL(import.meta.resolve(e))
          : new URL(e, import.meta.url);
      }
      r = o(
        t
          .map((t) => {
            t = gd(t, n);
            let r = s(t),
              i = yd(r);
            return bd(_d, r.href, () => {
              if (e === void 0) {
                e = {
                  all: new Set(),
                  styles: new Set(),
                };
                let t = document.getElementsByTagName(`link`);
                for (let n = t.length - 1; n >= 0; n--) {
                  let r = t[n];
                  (e.all.add(r.href),
                    r.rel === `stylesheet` && e.styles.add(r.href));
                }
              }
              let t = i ? e.styles : e.all,
                n = i ? vd[r.href] : void 0;
              if (!n && t.has(r.href)) return;
              let o = document.createElement(`link`);
              if (
                ((o.rel = i ? `stylesheet` : hd),
                i || (o.as = `script`),
                (o.crossOrigin = ``),
                (o.href = r.href),
                a && o.setAttribute(`nonce`, a),
                n && delete vd[r.href],
                n?.isConnected
                  ? n.replaceWith(o)
                  : document.head.appendChild(o),
                i)
              )
                return new Promise((e, t) => {
                  let n = (i) => {
                    (o.removeEventListener(`load`, n),
                      o.removeEventListener(`error`, n),
                      i.type === `error`
                        ? ((vd[r.href] = o),
                          t(Error(`Unable to preload CSS for ${r}`)))
                        : e(i));
                  };
                  (o.addEventListener(`load`, n),
                    o.addEventListener(`error`, n));
                });
            });
          })
          .filter((e) => e !== void 0),
      );
    }
    function i(e) {
      let t = new Event(`vite:preloadError`, {
        cancelable: !0,
      });
      if (((t.payload = e), window.dispatchEvent(t), !t.defaultPrevented))
        throw e;
    }
    return r.then((t) => {
      for (let e of t || []) e.status === `rejected` && i(e.reason);
      return e().catch(i);
    });
  };




var FIREBASE_REGELN = `{
  "rules": {
    "uebergabe": { "$c": { ".read": "auth != null", ".write": "auth != null" } },
    "meisterschluessel": { "$code": { ".read": false, ".write": "auth != null && !data.exists() && root.child('parties').child($code).child('info/meisterUid').val() === auth.uid" } },
    "meisterwechsel": { "$code": { "$uid": { ".read": false, ".write": "auth != null && $uid === auth.uid && root.child('meisterschluessel').child($code).exists() && newData.val() === root.child('meisterschluessel').child($code).val()" } } },
    "parties": { "$code": {
      ".read": "auth != null",
      "info": { ".write": "auth != null && (!data.exists() || !data.child('meisterUid').exists() || data.child('meisterUid').val() === auth.uid || (root.child('meisterschluessel').child($code).exists() && root.child('meisterwechsel').child($code).child(auth.uid).val() === root.child('meisterschluessel').child($code).val()))" },
      "regeln": { ".write": "auth != null && root.child('parties').child($code).child('info/meisterUid').val() === auth.uid" },
      "mitglieder": { "$id": { ".write": "auth != null && (!data.exists() || !data.child('uid').exists() || data.child('uid').val() === auth.uid || root.child('parties').child($code).child('info/meisterUid').val() === auth.uid) && (!newData.exists() || newData.child('uid').val() === auth.uid)" } },
      "belohnungen": { "$id": { ".write": "auth != null && (root.child('parties').child($code).child('info/meisterUid').val() === auth.uid || root.child('parties').child($code).child('mitglieder').child($id).child('uid').val() === auth.uid)" } },
      "verlauf": { "$v": { ".write": "auth != null && (root.child('parties').child($code).child('info/meisterUid').val() === auth.uid || (data.exists() && root.child('parties').child($code).child('mitglieder').child(data.child('an').val()).child('uid').val() === auth.uid))" } },
      "wuerfe": { "$w": { ".write": "auth != null && (root.child('parties').child($code).child('info/meisterUid').val() === auth.uid || (!data.exists() && newData.child('uid').val() === auth.uid) || (data.exists() && data.child('uid').val() === auth.uid))" } },
      "bilder": { "$b": { ".write": "auth != null && root.child('parties').child($code).child('info/meisterUid').val() === auth.uid" } },
      "kampf": { ".write": "auth != null && root.child('parties').child($code).child('info/meisterUid').val() === auth.uid", "dran": { ".write": "auth != null && data.exists() && root.child('parties').child($code).child('mitglieder').child(data.val()).child('uid').val() === auth.uid" }, "kr": { ".write": "auth != null && root.child('parties').child($code).child('mitglieder').child(root.child('parties').child($code).child('kampf/dran').val() + '').child('uid').val() === auth.uid" } },
      "aktionen": { "$id": { ".write": "auth != null && (root.child('parties').child($code).child('info/meisterUid').val() === auth.uid || root.child('parties').child($code).child('mitglieder').child($id).child('uid').val() === auth.uid)", "$a": { ".write": "auth != null && $a !== 'zugEnde' && !data.exists() && newData.child('art').val() === 'hilfeAn' && newData.child('vonId').isString() && root.child('parties').child($code).child('mitglieder').child($id).child('uid').exists() && root.child('parties').child($code).child('mitglieder').child(newData.child('vonId').val()).child('uid').val() === auth.uid" } } },
      "bildmarken": { "$b": { ".write": "auth != null && root.child('parties').child($code).child('info/meisterUid').val() === auth.uid", "$id": { ".write": "auth != null && root.child('parties').child($code).child('mitglieder').child($id).child('uid').val() === auth.uid" } } },
      "karte": { ".write": "auth != null && root.child('parties').child($code).child('info/meisterUid').val() === auth.uid" },
      "kartemarker": { "$id": { ".write": "auth != null && (root.child('parties').child($code).child('info/meisterUid').val() === auth.uid || root.child('parties').child($code).child('mitglieder').child($id).child('uid').val() === auth.uid)" } },
      "begleitermarker": { "$held": { "$bid": { ".write": "auth != null && (root.child('parties').child($code).child('info/meisterUid').val() === auth.uid || root.child('parties').child($code).child('mitglieder').child($held).child('uid').val() === auth.uid)" } } },
      "kartepings": { "$id": { ".write": "auth != null && (root.child('parties').child($code).child('info/meisterUid').val() === auth.uid || root.child('parties').child($code).child('mitglieder').child($id).child('uid').val() === auth.uid)" } },
      "anfragen": { "$a": { ".write": "auth != null && root.child('parties').child($code).child('info/meisterUid').val() === auth.uid", "antworten": { "$id": { ".write": "auth != null && root.child('parties').child($code).child('mitglieder').child($id).child('uid').val() === auth.uid" } } } }
    } },
    "verdeckt": { "$code": { ".read": "auth != null && root.child('parties').child($code).child('info/meisterUid').val() === auth.uid", "$w": { ".write": "auth != null && ((!data.exists() && newData.child('uid').val() === auth.uid) || root.child('parties').child($code).child('info/meisterUid').val() === auth.uid)" } } },
    "users": { "$uid": { ".read": "auth != null && auth.uid === $uid", ".write": "auth != null && auth.uid === $uid" } }
  }
}`;
var anmeldung = signal(null),
  Dd = signal(!1),
  Od = signal(``),
  kd = null,
  Ad = null,
  jd = ``,
  Md = {
    "auth/invalid-email": `Die E-Mail-Adresse ist ungültig.`,
    "auth/missing-password": `Bitte ein Passwort eingeben.`,
    "auth/weak-password": `Das Passwort muss mindestens 6 Zeichen haben.`,
    "auth/email-already-in-use": `Für diese E-Mail gibt es schon ein Konto – bitte anmelden.`,
    "auth/invalid-credential": `E-Mail oder Passwort stimmt nicht.`,
    "auth/wrong-password": `E-Mail oder Passwort stimmt nicht.`,
    "auth/user-not-found": `Zu dieser E-Mail gibt es kein Konto.`,
    "auth/too-many-requests": `Zu viele Versuche – bitte später noch einmal.`,
    "auth/popup-closed-by-user": `Anmeldefenster geschlossen.`,
    "auth/unauthorized-domain": `Diese Web-Adresse ist in Firebase nicht freigegeben (Authentication → Einstellungen → Autorisierte Domains).`,
    "auth/operation-not-allowed": `Diese Anmeldeart ist in Firebase nicht aktiviert (Authentication → Anmeldemethode).`,
    "auth/network-request-failed": `Keine Verbindung zum Internet.`,
    "auth/invalid-api-key": `Der API-Schlüssel ist ungültig – Konfiguration prüfen.`,
    "auth/api-key-not-valid.-please-pass-a-valid-api-key.": `Der API-Schlüssel ist ungültig – Konfiguration prüfen.`,
  },
  Nd = (e) => Md[e?.code] ?? e?.message ?? String(e);
async function Pd(e) {
  let [{ initializeApp: t, getApps: n, deleteApp: r }, i] = await Promise.all([
    xd(
      () => import(`./index.esm-C_51v86V.js`),
      __vite__mapDeps([0, 1]),
      import.meta.url,
    ),
    xd(
      () => import(`./index.esm-5vVzf2Sx.js`),
      __vite__mapDeps([2, 1]),
      import.meta.url,
    ),
  ]);
  kd = i;
  for (let e of n()) await r(e);
  let a = t({
    apiKey: e.apiKey,
    authDomain: e.authDomain,
    projectId: e.projectId,
    databaseURL: e.databaseURL,
    appId: e.appId,
  });
  ((Ad = i.initializeAuth(a, {
    persistence: [i.indexedDBLocalPersistence, i.browserLocalPersistence],
    popupRedirectResolver: i.browserPopupRedirectResolver,
  })),
    (Ad.languageCode = `de`),
    // 1.84: Testumgebung – Anmelde-Emulator nur auf diesem Rechner (tests/online)
    e.emulatorAuth &&
      /^(localhost|127\.0\.0\.1)$/.test(location.hostname) &&
      i.connectAuthEmulator(Ad, e.emulatorAuth, { disableWarnings: !0 }),
    i.onAuthStateChanged(Ad, (e) => {
      ((anmeldung.value = e
        ? {
            uid: e.uid,
            name: e.displayName ?? ``,
            email: e.email ?? ``,
            anonym: e.isAnonymous,
            anbieter:
              e.providerData[0]?.providerId ?? (e.isAnonymous ? `anonym` : ``),
          }
        : null),
        (Dd.value = !0));
    }),
    i.getRedirectResult(Ad).catch((e) => {
      Od.value = Nd(e);
    }));
}
function Fd() {
  effektAusfuehren(() => {
    let e = firebaseKonfig.value,
      t = e ? JSON.stringify(e) : ``;
    t !== jd &&
      ((jd = t),
      (anmeldung.value = null),
      (Dd.value = !1),
      (Ad = null),
      e
        ? Pd(e).catch((e) => {
            ((Od.value = Nd(e)), (Dd.value = !0));
          })
        : (Dd.value = !0));
  });
}
var Id = async () => {
  for (let e = 0; e < 100 && (!Ad || !kd); e++)
    await new Promise((e) => setTimeout(e, 50));
  if (!Ad || !kd) throw Error(`Kein Server eingerichtet.`);
  // 1.58: gespeicherte Anmeldung erst wiederherstellen lassen, sonst ersetzt eine anonyme Anmeldung das Konto
  try {
    await Ad.authStateReady?.();
  } catch {}
  return {
    auth: Ad,
    m: kd,
  };
};










var Ud = (e) => e.split(`/`).filter(Boolean);

var Gd = class {
    url;
    token;
    q = ``;
    constructor(e, t) {
      // 1.84: Adresse darf Parameter tragen (Emulator: http://127.0.0.1:9000/?ns=…)
      let [u, q = ``] = e.split(`?`);
      ((this.url = u.replace(/\/+$/, ``)), (this.token = t), (this.q = q));
    }
    async adr(e) {
      let t = await this.token(),
        n = Ud(e).map(encodeURIComponent).join(`/`),
        p = [this.q, t ? `auth=${encodeURIComponent(t)}` : ``].filter(Boolean).join(`&`);
      return `${this.url}/${n}.json${p ? `?${p}` : ``}`;
    }
    async senden(e, t, n) {
      let r = await fetch(await this.adr(t), {
        method: e,
        body: n === void 0 ? void 0 : JSON.stringify(n),
      }).catch(() => {
        throw Object.assign(Error(`Keine Verbindung zum Server.`), { netz: !0 });
      });
      if (!r.ok)
        throw Error(
          `Server antwortet ${r.status}${r.status === 401 ? ` (keine Berechtigung). Die Party gehört einem anderen Gerät oder die Server-Regeln sind veraltet` : ``}`,
        );
      return r;
    }
    async setzen(e, t) {
      await this.senden(
        t === null ? `DELETE` : `PUT`,
        e,
        t === null ? void 0 : t,
      );
    }
    async ergaenzen(e, t) {
      await this.senden(`PATCH`, e, t);
    }
    async lesen(e, t = !1) {
      if (!t) return (await this.senden(`GET`, e)).json();
      let n = await this.adr(e),
        r = await fetch(n + (n.includes(`?`) ? `&` : `?`) + `shallow=true`);
      if (!r.ok) throw Error(`Server antwortet ${r.status}`);
      return r.json();
    }
    beobachten(e, t, n) {
      let r = null,
        i = null,
        a = !1,
        o,
        s,
        // 1.59: Wiederaufbau, wenn der Browser die Verbindung endgültig schließt oder nichts ankommt
        fv = 0,
        wd,
        da = !1,
        warte = () => Math.min(3e4, 2e3 * 2 ** fv++),
        sicht = () => {
          document.visibilityState === `visible` && !a && (!r || r.readyState === 2) && l(0);
        },
        netz = () => !a && l(0),
        c = async () => {
          if (!a) {
            n(`verbinde`);
            try {
              let s = await this.adr(e);
              if (a) return;
              (r?.close(), (r = new EventSource(s)), (da = !1));
              clearTimeout(wd);
              wd = setTimeout(() => {
                da || a || (r?.close(), n(`verbinde`, `Server antwortet nicht – neuer Versuch …`), l(warte()));
              }, 2e4);
              let c = (e) => (r) => {
                ((da = !0), (fv = 0), clearTimeout(wd));
                try {
                  let a = JSON.parse(r.data);
                  ((i = Wd(i, a.path, a.data, e)), t(i), n(`online`));
                } catch {}
              };
              (r.addEventListener(`put`, c(!1)),
                r.addEventListener(`patch`, c(!0)),
                r.addEventListener(`auth_revoked`, () => l(500)),
                r.addEventListener(`cancel`, () => {
                  (n(
                    `fehler`,
                    `Keine Berechtigung: Die Server-Regeln sind veraltet oder die Party gehört einem anderen Gerät`,
                  ),
                    l(15e3));
                }),
                (r.onerror = () => {
                  (n(`verbinde`, `Verbindung unterbrochen – neuer Versuch …`),
                    r.readyState === 2 && l(warte()));
                }),
                clearTimeout(o),
                (o = setTimeout(() => l(0), 27e5)));
            } catch (e) {
              (n(`fehler`, e?.message || String(e)), l(15e3));
            }
          }
        },
        l = (e) => {
          (clearTimeout(s), (s = setTimeout(c, e)));
        };
      return (
        document.addEventListener(`visibilitychange`, sicht),
        window.addEventListener(`online`, netz),
        c(),
        () => {
          ((a = !0), r?.close(), clearTimeout(o), clearTimeout(s), clearTimeout(wd));
          document.removeEventListener(`visibilitychange`, sicht);
          window.removeEventListener(`online`, netz);
        }
      );
    }
  },
  Kd = class {
    art = `firebase`;
    db;
    constructor(e, t) {
      this.db = new Gd(e, t);
    }
    p = (e, t) => [`parties`, e, ...Ud(t)].join(`/`);
    setzen(e, t, n) {
      return this.db.setzen(this.p(e, t), n);
    }
    ergaenzen(e, t, n) {
      return this.db.ergaenzen(this.p(e, t), n);
    }
    lesen(e, t) {
      return this.db.lesen(this.p(e, t));
    }
    verbinden(e, t, n) {
      return this.db.beobachten(this.p(e, ``), t, n);
    }
    verdecktSetzen(e, t, n) {
      return this.db.setzen(`verdeckt/${e}/${t}`, n);
    }
    verdecktVerbinden(e, t, n = () => {}) {
      return this.db.beobachten(`verdeckt/${e}`, t, n);
    }
  },
  qd = `dsa41.party.lokal.`,
  Jd = class {
    art = `lokal`;
    kanal =
      typeof BroadcastChannel < `u`
        ? new BroadcastChannel(`dsa41-party`)
        : null;
    hoerer = new Set();
    lies(e) {
      try {
        return JSON.parse(localStorage.getItem(qd + e) || `null`);
      } catch {
        return null;
      }
    }
    schreib(e, t) {
      (t === null
        ? localStorage.removeItem(qd + e)
        : localStorage.setItem(qd + e, JSON.stringify(t)),
        this.kanal?.postMessage(e));
      for (let t of this.hoerer) t(e);
    }
    async setzen(e, t, n) {
      this.schreib(e, Wd(this.lies(e), t, n, !1));
    }
    async ergaenzen(e, t, n) {
      this.schreib(e, Wd(this.lies(e), t, n, !0));
    }
    async lesen(e, t) {
      let n = this.lies(e);
      for (let e of Ud(t)) n = n?.[e];
      return n ?? null;
    }
    verdecktSetzen(e, t, n) {
      return this.setzen(`verdeckt.` + e, t, n);
    }
    verdecktVerbinden(e, t) {
      return this.verbinden(`verdeckt.` + e, t, () => {});
    }
    verbinden(e, t, n) {
      let r = (n) => {
          n === e && t(this.lies(e));
        },
        i = (e) => r(e.data);
      return (
        this.hoerer.add(r),
        this.kanal?.addEventListener(`message`, i),
        n(`online`),
        t(this.lies(e)),
        () => {
          (this.hoerer.delete(r),
            this.kanal?.removeEventListener(`message`, i));
        }
      );
    }
  };

var Xd = `https://console.firebase.google.com/`;

var Qd = [`Projekt`, `Datenbank`, `Regeln`, `Anmeldung`, `Verbinden`, `Test`];

var ef = `dsa41.party`,
  partySitzung = signal(
    ((e, t) => {
      try {
        let n = localStorage.getItem(e);
        return n ? JSON.parse(n) : t;
      } catch {
        return t;
      }
    })(ef, null),
  ),
  partyDaten = signal(null),
  rf = signal({
    s: `aus`,
  }),
  partyServer = computed(() =>
    firebaseKonfig.value
      ? new Kd(firebaseKonfig.value.databaseURL, () => Hd(!0))
      : new Jd(),
  ),
  of = computed(() => partyServer.value.art),
  sf = null;


function cf() {
  // 1.154: nach jedem Wechsel der Party den Helden neu senden
  (sf?.(), (sf = null), (partyDaten.value = null), (vf = ``), (statWarten = 0));
  let e = partySitzung.value;
  e?.rolle === `meister` && meisterKennungSichern(e.code);
  e
    ? (sf = partyServer.value.verbinden(
        e.code,
        (e) => {
          partyDaten.value = partyNorm(e);
          let n = e?.info?.name,
            a = partySitzung.value;
          n && a && partyListe.value.some((t) => partyGleich(t, a) && t.titel !== n) &&
            partyListeSpeichern(partyListe.value.map((t) => (partyGleich(t, a) ? { ...t, titel: n } : t)));
        },
        (e, t) => {
          rf.value = {
            s: e,
            text: t,
          };
        },
      ))
    : (rf.value = {
        s: `aus`,
      });
  verdecktVerbinden();
}
// 1.40: mehrere Partys – gespeicherte Liste, aktiv folgt dem Helden
var PARTYS_KEY = `dsa41.partys`,
  partyListe = signal(
    (() => {
      let l = [];
      try {
        l = JSON.parse(localStorage.getItem(PARTYS_KEY) || `[]`);
      } catch {}
      try {
        let a = JSON.parse(localStorage.getItem(ef) || `null`);
        a && !l.some((e) => partyGleich(e, a)) && l.push(a);
      } catch {}
      return l;
    })(),
  );





var _letzterHeldParty = null;
function partyHeldFolgen() {
  if (appModus.value === `meister`) return;
  let h = aktHeld.value?.id ?? null;
  // 1.60: im Spielermodus nie eine Meister-Sitzung aktivieren
  if (h === _letzterHeldParty && partySitzung.value?.rolle !== `meister`) return;
  _letzterHeldParty = h;
  let a = partySitzung.value,
    // 1.157: ist die laufende Party schon eine dieses Helden, bleibt sie
    p = (a?.rolle === `spieler` && a.heldId === h && partyListe.value.some((e) => partyGleich(e, a)) ? a : null) ?? partyListe.value.find((e) => e.rolle === `spieler` && e.heldId && e.heldId === h) ?? null;
  p ? partyGleich(a, p) || lfAktiv(p) : a && (a.rolle === `meister` || a.heldId !== h) && lfAktiv(null);
}





var hf = computed(() => {
  let e = partySitzung.value;
  return !e || e.rolle !== `spieler` || !e.heldId
    ? []
    : Object.values(partyDaten.value?.belohnungen?.[e.heldId] ?? {}).filter((b) => !istErledigt(alleHelden.value.find((h) => h.id === e.heldId), b?.id)).sort(
        (e, t) => e.t - t.t,
      );
});


var vf = ``,
  statWarten = 0,
  yf;

function partyEigenenHeldSenden(neu = !1) {
  neu === !0 && (vf = ``);
  let e = partySitzung.value;
  if (!e || e.rolle !== `spieler` || !e.heldId) return;
  let t = alleHelden.value.find((t) => t.id === e.heldId);
  if (!t) return;
  // 1.157: der Meister hat den Helden entfernt → nicht wieder eintragen
  if ((partyDaten.value?.info?.entfernt?.[e.heldId] ?? 0) > (e.entf ?? 0)) {
    partyListeSpeichern(partyListe.value.filter((x) => !partyGleich(x, e)));
    lfAktiv(null);
    // gehört der Held noch zu einer anderen Party, wird diese aktiv
    _letzterHeldParty = void 0;
    setTimeout(partyHeldFolgen, 0);
    return zeigeMeldung(`Der Meister hat ${t.name || `deinen Helden`} aus der Party genommen.`, !1);
  }
  // erst die Partydaten abwarten (höchstens 5 s), sonst überschreibt dieses Gerät die Zählung der anderen
  if (!partyDaten.value && statWarten < 5) {
    (statWarten++, clearTimeout(yf), (yf = setTimeout(partyEigenenHeldSenden, 1000)));
    return;
  }
  statWarten = 0;
  let n = { ...partyStatus(t, berechneWerte(t)), stat: wuerfelStatKurz() },
    r = JSON.stringify({
      ...n,
      t: 0,
    });
  r !== vf &&
    ((vf = r),
    meineUid()
      .then((t) =>
        partyServer.value.setzen(e.code, `mitglieder/${e.heldId}`, {
          ...n,
          stats: { ...(partyDaten.value?.mitglieder?.[e.heldId]?.stats ?? {}), [GERAET_ID]: n.stat },
          uid: t,
          v: __APP_VERSION__,
        }),
      )
      .then(() => (fremdesGeraet.value = null))
      .catch((x) => {
        vf = ``;
        // 1.154: anderes Gerät eingetragen → Meister fragen; ohne Netz später noch einmal
        if (/401|403|Berechtigung|permission/i.test(String(x?.message))) return geraetMelden(e.code, e.heldId, t.name || `Ein Held`);
        clearTimeout(yf);
        yf = setTimeout(partyEigenenHeldSenden, 5000);
        rf.value = { s: `fehler`, text: x?.message || String(x) };
      }));
}
// 1.94: Statistik – zählt jeden W20/W6 dieses Geräts (gesamt und je Kalendertag)
var fertigVon = null;
// 1.155: Zauber, die sich immer gegen einen Gegner richten; und solche, deren Schaden nicht sofort am Ziel entsteht (LC)
const LITURGIE_AUF_GEGNER = new Set([`Waliburias Wehr`, `Angroschs Zorn`]);
const ZAUBER_AUF_GEGNER = /faxius|sphaero|^(Fulminictus|Herzschlag ruhe|Kulminatio|Zorn der Elemente|Plumbumbarum|Seelenfeuer|Corpofrigo|Hexengalle)/;
var wirkungKostenNeu = signal(null);
var WSTAT_KEY = `dsa41.wuerfelstat`,
  wuerfelStat = signal((() => { try { return JSON.parse(localStorage.getItem(WSTAT_KEY) || `null`) ?? { g: { w20: Array(20).fill(0), w6: Array(6).fill(0) }, tage: {} }; } catch { return { g: { w20: Array(20).fill(0), w6: Array(6).fill(0) }, tage: {} }; } })()),
  wstatTimer = null;
function heuteText(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, `0`)}-${String(d.getDate()).padStart(2, `0`)}`;
}
function wuerfelZaehlen(seiten, w) {
  let s = wuerfelStat.value, k = seiten === 20 ? `w20` : `w6`, d = heuteText();
  s.g[k][w - 1]++;
  let t = (s.tage[d] ??= { w20: Array(20).fill(0), w6: Array(6).fill(0) });
  t[k][w - 1]++;
  clearTimeout(wstatTimer);
  wstatTimer = setTimeout(wuerfelStatSichern, 1500);
}
function wuerfelStatSichern() {
  let s = wuerfelStat.value;
  s.tage = Object.fromEntries(Object.entries(s.tage).sort().slice(-30));
  wuerfelStat.value = { ...s };
  try { localStorage.setItem(WSTAT_KEY, JSON.stringify(s)); } catch {}
  let p = partySitzung.value;
  p && (p.rolle === `meister` ? (partyServer.value?.setzen?.(p.code, `info/stat`, wuerfelStatKurz())?.catch?.(() => {}), partyServer.value?.setzen?.(p.code, `info/stats/${GERAET_ID}`, wuerfelStatKurz())?.catch?.(() => {})) : partyEigenenHeldSenden());
}
// kompakt für die Party: Zählungen als Text, „heute“ nur für den heutigen Tag
function wuerfelStatKurz() {
  let s = wuerfelStat.value, t = s.tage[heuteText()];
  return { d: heuteText(), g20: s.g.w20.join(`,`), g6: s.g.w6.join(`,`), h20: (t?.w20 ?? Array(20).fill(0)).join(`,`), h6: (t?.w6 ?? Array(6).fill(0)).join(`,`) };
}
// 1.129: jedes Gerät zählt für sich; die Kennung hält die Zählungen mehrerer Geräte desselben Helden auseinander
var GERAET_ID = (() => {
  try {
    let g = localStorage.getItem(`dsa41.geraet`);
    /^g[a-z0-9]{6,}$/.test(g ?? ``) || ((g = `g` + (Math.random().toString(36).slice(2) + `000000`).slice(0, 8)), localStorage.setItem(`dsa41.geraet`, g));
    return g;
  } catch { return `g0000000`; }
})();
/** Zählungen je Person: [{ name, geraete: { Kennung: Zählung } }]. Das eigene Gerät zählt immer mit dem aktuellen Stand, nicht mit der Serverkopie. */
function statQuellen(pd, sitzung, lokal, gid) {
  if (!pd) return [{ name: `Dieses Gerät`, geraete: { [gid]: lokal } }];
  let person = (name, x, eigen) => {
    let g = x?.stats && Object.keys(x.stats).length ? { ...x.stats } : x?.stat ? { alt: x.stat } : {};
    // Stand ohne Gerätekennung (vor 1.129) stammt beim eigenen Eintrag von diesem Gerät
    // ohne einen einzigen Wurf erscheint die Person nicht
    eigen && (delete g.alt, /[1-9]/.test(`${lokal.g20}${lokal.g6}`) && (g[gid] = lokal));
    g[gid] && (g[gid] = lokal);
    return { name, geraete: g };
  };
  return [
    person(`Meister`, pd.info, sitzung?.rolle === `meister`),
    ...Object.entries(pd.mitglieder ?? {}).map(([id, m]) => person(m?.held || m?.name || `Held`, m, sitzung?.rolle === `spieler` && sitzung.heldId === id)),
  ].filter((q) => Object.keys(q.geraete).length);
}
// vor dem Schließen sichern, damit die letzten Würfe nicht verloren gehen
globalThis.addEventListener?.(`pagehide`, () => { try { localStorage.setItem(WSTAT_KEY, JSON.stringify(wuerfelStat.value)); } catch {} });
wuerfelHorcher.f = wuerfelZaehlen;
var xf = !1;
function Sf() {
  xf ||
    ((xf = !0),
    effektAusfuehren(() => {
      (partyServer.value, cf());
    }),
    effektAusfuehren(() => {
      (aktHeld.value?.id, partyListe.value, setTimeout(partyHeldFolgen, 0));
    }),
    effektAusfuehren(() => {
      let e = letzterWurf.value;
      e && e !== letzterGeteilt && ((letzterGeteilt = e), setTimeout(() => wurfTeilen(e), 0));
    }),
    effektAusfuehren(() => {
      (alleHelden.value,
        heldWerte.value,
        partySitzung.value,
        partyDaten.value?.info?.entfernt,
        clearTimeout(yf),
        (yf = setTimeout(partyEigenenHeldSenden, 800)));
    }));
}
// 1.59: Meister-Funktionen nur in der Meister-Ansicht; im Spielermodus nie
var istMeister = computed(() => partySitzung.value?.rolle === `meister` && appModus?.value === `meister`),
  // Spieler in einer Party: Regeln, Nachtruhe und AP legt der Meister fest
  spielerGebunden = (h) => {
    let p = partySitzung.value;
    return !!(p && p.rolle === `spieler` && appModus?.value !== `meister` && h && p.heldId === h.id);
  },
  zeitKurz = (e) =>
    new Date(e).toLocaleString(`de-DE`, {
      day: `2-digit`,
      month: `2-digit`,
      hour: `2-digit`,
      minute: `2-digit`,
    }),
  // 1.156: Meldungen fremder Bibliotheken auf Deutsch
  fehlerText = (e) => {
    let t = e?.message || String(e);
    return /password|encrypt/i.test(t) ? `Die Datei ist mit einem Passwort geschützt.` : /pdf file is empty|zero bytes/i.test(t) ? `Die Datei ist leer.` : /invalid pdf|no pdf header|failed to parse pdf|getOrCreateAcroForm/i.test(t) ? `Die Datei ist keine lesbare PDF.` : /zip|central directory|corrupt/i.test(t) ? `Die Datei ist beschädigt oder keine Excel-Datei.` : /quota/i.test(t) ? `Der Speicher des Browsers ist voll.` : /network|failed to fetch|offline/i.test(t) ? `Keine Verbindung zum Internet.` : /undefined|is not a|cannot read|null/i.test(t) ? `Die Datei konnte nicht gelesen werden.` : t;
  },
  Ef = /[?&]party=/.test(location.search) ? wd(location.search) : null,
  Df = Ef?.code ?? ``,
  // 1.157: die Einladung übersteht das Neuladen (24 Stunden), bis man beigetreten ist
  einladungGemerkt = () => {
    try {
      let e = JSON.parse(localStorage.getItem(`dsa41.einladung`) || `null`);
      return e && Date.now() - e.t < 864e5 ? e.code : ``;
    } catch { return ``; }
  },
  einladungVergessen = () => localStorage.removeItem(`dsa41.einladung`),
  Of = signal(null);

if (Ef) {
  kf(Ef);
  try { Df && localStorage.setItem(`dsa41.einladung`, JSON.stringify({ code: Df, t: Date.now() })); } catch {}
  try {
    history.replaceState(null, ``, location.pathname);
  } catch {}
}
var Af = (e) =>
  `${location.origin}${location.pathname}?party=${e}${firebaseKonfig.value ? `&s=${fd(firebaseKonfig.value)}` : ``}`;








// 1.27: Würfelprotokoll der Party (letzte 20; verdeckte Würfe nur für den Meister)
var WUERFE_MAX = 20,
  verdecktNaechster = signal(!1),
  verdecktWuerfe = signal(null),
  // 1.60: eigene verdeckte Würfe bleiben auf diesem Gerät gespeichert (je Party)
  EIGEN_VERDECKT_KEY = `dsa41.verdeckt.eigen`,
  eigeneVerdeckt = signal(
    (() => {
      try {
        return JSON.parse(localStorage.getItem(EIGEN_VERDECKT_KEY) || `{}`) || {};
      } catch {
        return {};
      }
    })(),
  ),
  verdecktAbo = null,
  letzterGeteilt = null;




var verdecktStatus = signal({ s: `aus` });
function verdecktVerbinden() {
  verdecktStatus.value = { s: `aus` };
  (verdecktAbo?.(), (verdecktAbo = null), (verdecktWuerfe.value = null));
  let e = partySitzung.value;
  e?.rolle === `meister` &&
    partyServer.value.verdecktVerbinden &&
    (verdecktAbo = partyServer.value.verdecktVerbinden(
      e.code,
      (t) => {
        ((verdecktWuerfe.value = t ?? {}), t && Object.keys(t).length > WUERFE_MAX && wuerfeKuerzen(e.code, !0));
      },
      (s, x) => (verdecktStatus.value = { s, text: x }),
    ));
}


// --- 1.38: Meister-Werkzeuge (Kampf, Gegner, Schaden/Zustände, Proben, Werte) ---
var GEGNER_VORLAGEN_KEY = `dsa41.gegnervorlagen`;












var mm = (e) => (t) => zeigeMeldung(t.message, !1);


















// 1.59: Reihenfolge der Spieltisch-Reiter legt der Meister für die ganze Party fest (info/reiter)
var REITER_STANDARD = [`kampf`, `karte`, `gruppe`, `kalender`, `meister`, `chronik`, `schirm`, `wuerfe`],
  REITER_NAMEN = { kampf: `Kampf`, karte: `Karte`, gruppe: `Gruppe`, kalender: `Kalender`, meister: `Aktionen`, chronik: `Protokoll`, schirm: `Schirm`, wuerfe: `Würfe` };


// 1.77: Reiter direkt in der Leiste per Ziehen umsortieren (nur Meister); Schloss sperrt/entsperrt die Leiste
var reiterEntsperrt = signal(!1);



// --- 1.52: Aventurischer Kalender (Zwölfgötter-Kalender, Jahreszählung BF) ---
// Feiertage: Daten nach Wege der Götter S. 322 ff. (nur Datum und Name)
var AV_MONATE = [
    [`Praios`, `Sommermond`], [`Rondra`, `Hitzemond`], [`Efferd`, `Regenmond`], [`Travia`, `Weinmond`], [`Boron`, `Nebelmond`], [`Hesinde`, `Dunkelmond`],
    [`Firun`, `Frostmond`], [`Tsa`, `Neugeburt`], [`Phex`, `Marktmond`], [`Peraine`, `Saatmond`], [`Ingerimm`, `Feuermond`], [`Rahja`, `Brautmond`], [`Namenlose Tage`, `Tage des Namenlosen`],
  ],
  AV_WOCHE = [`Windstag`, `Erdstag`, `Markttag`, `Praiostag`, `Rohalstag`, `Feuertag`, `Wassertag`],
  // [Monat, Tag(e), Name, Bereich] – Bereich leer = allgemein
  AV_FEIERTAGE = [
    [0, [1], `Jahresbeginn und Sommersonnenwende`, `höchster Feiertag der Zwölfgöttergläubigen`],
    [0, [2, 3], `Praiosfest und Greifenfest`, `Mittelreich`],
    [0, [7], `Horas' Erscheinen`, `Horasreich`],
    [0, [30], `Tag der Zweiten Dämonenschlacht`, ``],
    [1, [5], `Tag des Schwurs`, `Rondra`],
    [1, [15, 16], `Schwertfest`, `Rondra`],
    [1, [19], `Jahresbeginn auf Maraskan`, `Maraskan`],
    [1, [27], `Vertreibung Fuldigors`, `Horasreich`],
    [2, [1], `Tag des Wassers`, `Efferd, Thorwal`],
    [2, [9], `4. Rastullahellah`, `Novadis`],
    [2, [16], `Nebelfest`, `Phex (geheim)`],
    [2, [30], `Fischerfest`, `Efferd`],
    [2, [30], `Prüfungsfest`, `Hesinde-Zyklus`],
    [3, [1], `Herbst-Tagundnachtgleiche, Tag der Heimkehr`, `Travia`],
    [3, [1, 2, 3], `Fest der eingebrachten Früchte`, `Travia und Peraine`],
    [3, [4], `Tag der Helden`, `Rondra-Trauertag`],
    [3, [12], `Tag der Treue`, `Travia`],
    [3, [29], `Tag des Hl. Gilborn`, `Praios`],
    [4, [1], `Totenfest`, `Boron`],
    [4, [22], `5. Rastullahellah`, `Novadis, Jahresende`],
    [4, [22], `Borbarads Verkörperung`, `Schwarze Lande`],
    [4, [23], `Haltag`, `Mittelreich`],
    [4, [23], `Rastullahs Erscheinen`, `Novadis, Neujahr`],
    [4, [30], `Tag des Großen Schlafes`, `Al'Anfaner Boron-Kirche`],
    [5, [7], `Rohals Verhüllung`, `Magier`],
    [5, [30], `Erleuchtungsfest`, `Hesinde-Zyklus`],
    [6, [1], `Tag der Jagd, Wintersonnenwende`, `Firun`],
    [6, [11], `Tag des Hirsches`, `Bjaldorn`],
    [6, [30], `Tag der Ifirn`, `Ifirn`],
    [7, [5], `1. Rastullahellah`, `Novadis`],
    [7, [30], `Tag der Erneuerung`, `Tsa`],
    [8, [1], `Nacht der Erneuerung`, `Tsa`],
    [8, [16], `Tag des Phex`, `Phex (geheim)`],
    [8, [24], `Glückstag`, `Phex`],
    [8, [30], `Versenkungsfest`, `Hesinde-Zyklus`],
    [9, [1], `Saatfest, Frühlings-Tagundnachtgleiche`, `Peraine`],
    [9, [4], `Tag der Thalionmel`, `Westaventurien`],
    [9, [18], `2. Rastullahellah`, `Novadis`],
    [9, [26, 27], `Nacht des Haines`, `Anchopal`],
    [10, [1], `Tag des Feuers`, `Ingerimm, Zwerge`],
    [10, [8], `Tag des Aufbruchs`, `Ingerimm`],
    [10, [19], `Tag der Katastrophe`, `Albernia`],
    [10, [21], `Tag der Waffenschmiede`, `Ingerimm`],
    [10, [22], `Tag der Dritten Dämonenschlacht`, `Mittelreich`],
    [10, [23], `Borbarads Entrückung`, `Schwarze Lande`],
    [11, [1, 2, 3, 4, 5, 6, 7], `Fest der Freuden`, `Rahja`],
    [11, [2], `Borbarads Enthüllung`, `Schwarze Lande`],
    [11, [30], `Reinigungsfest`, `Hesinde-Zyklus`],
    [12, [1, 2, 3, 4, 5], `Namenloser Tag`, `Unheil bringend`],
  ];












var LAGE_HAEUFIG = [`Sinnenschärfe`, `Selbstbeherrschung`, `Körperbeherrschung`, `Klettern`, `Schleichen`, `Sich Verstecken`, `Menschenkenntnis`, `Überreden`, `Gassenwissen`, `Wildnisleben`, `Fährtensuchen`, `Orientierung`, `Heilkunde Wunden`, `Heilkunde Gift`, `Magiekunde`, `Götter/Kulte`, `Schwimmen`, `Reiten`, `Zechen`, `Etikette`];


// --- 1.41: Hexkarte – 1 Feld = 1 Schritt ---
var HEX_GELAENDE = [
    [`leer`, `Leer`, null],
    [`gras`, `Wiese`, `#7cb342`],
    [`wald`, `Wald`, `#2e7d32`],
    [`wasser`, `Wasser`, `#1e88e5`],
    [`sumpf`, `Sumpf`, `#5d6b3a`],
    [`sand`, `Sand`, `#e0c27a`],
    [`strand`, `Strand`, `#e8cf94`],
    [`schnee`, `Schnee / Eis`, `#dfeef2`],
    [`lava`, `Lava`, `#c1440e`],
    [`fels`, `Fels`, `#8d8d8d`],
    [`hoehle`, `Höhlenfels`, `#3d4648`],
    [`kristall`, `Kristallhöhle`, `#3a3550`],
    [`gebirge`, `Geröll / Gebirge`, `#8a857a`],
    [`bach`, `Bach / Fluss`, `#4a8a9a`],
    [`wand`, `Wand`, `#2b2b2b`],
    [`boden`, `Holzboden`, `#b0906a`],
    [`dielen`, `Dielen`, `#a07a50`],
    [`kopfstein`, `Kopfstein`, `#c9c0ad`],
    [`treppe`, `Treppe`, `#b9b3a4`],
    [`weg`, `Weg`, `#d4b483`],
    [`acker`, `Acker`, `#d9b55a`],
    [`dorf`, `Dorf`, `#9cba6a`],
    [`stadt`, `Stadt`, `#b49a78`],
    [`hafen`, `Hafen`, `#5a8a8a`],
    [`ruine`, `Ruine`, `#8f8a70`],
    [`mosaik`, `Mosaik / Tempelboden`, `#c49a70`],
    [`mauer`, `Stadtmauer`, `#a9a497`],
    [`feuer`, `Feuer`, `#e64a19`],
  ],
  HEX_FARBE = Object.fromEntries(HEX_GELAENDE.map(([k, , f]) => [k, f])),
  // 1.65: Texturen (Aquarell) für Wiese, Wald, Wasser; 1 Kachel = 8 Einheiten (gut 4 Felder)
  HEX_TEXTUR = Object.fromEntries([`gras`, `wald`, `wasser`, `sumpf`, `sand`, `strand`, `schnee`, `lava`, `fels`, `hoehle`, `wand`, `dielen`, `kopfstein`, `treppe`, `weg`, `acker`, `dorf`, `stadt`, `boden`, `kristall`, `gebirge`, `bach`, `hafen`, `ruine`, `mosaik`, `mauer`, `feuer`].map((g) => [g, `karte/${g}.webp`])),
  HEX_TEX_GROESSE = 8,
  // 1.66: Kachelgröße je Gelände (Mauerwerk, Dielen, Treppe kleiner; Dorf größer)
  // 1.70: Kachelgröße im Maßstab 1 Feld = 1 Schritt (1 m ≈ 1,73 Einheiten), Wert = Kachelbreite in Einheiten
  HEX_TEX_G = { gras: 7, wald: 60, wasser: 17, sumpf: 28, sand: 17, strand: 21, schnee: 14, lava: 17, fels: 17, hoehle: 10, wand: 8.7, boden: 5.2, dielen: 5.2, kopfstein: 7, treppe: 4.7, weg: 14, acker: 21, dorf: 10, stadt: 12, hafen: 12, mauer: 28, feuer: 10, kristall: 14, gebirge: 26, bach: 17, ruine: 35, mosaik: 10 },
  HEX_OBJEKTE = [
    // Maßstab 1 Feld = 1 Schritt (≈ 1,73 Einheiten); Breite, Höhe in Einheiten
    [`tor`, `Tor`, 13.86, 11.54],
    [`tuer`, `Tür`, 3.64, 5.01],
    [`fallgatter`, `Fallgatter`, 5.54, 1.19],
    [`falltuer`, `Falltür`, 2.08, 2.08],
    [`treppe`, `Treppe`, 1.6, 1.6, !0],
    [`weg`, `Weg`, 1.25, 2.2, !0],
    [`mauer`, `Stadtmauer`, 3.6, 1.06, !0],
    [`wendeltreppe`, `Wendeltreppe`, 6.93, 6.93],
    [`leiter`, `Leiter`, 2.08, 3.45],
    [`truhe`, `Truhe`, 1.73, 1.26],
    [`schatz`, `Schatz`, 6.41, 6.07],
    [`lager`, `Fässer & Kisten`, 5.89, 5.76],
    [`tisch`, `Tisch mit Bänken`, 3.81, 4.35],
    [`bett`, `Bett`, 2.41, 3.46],
    [`lagerfeuer`, `Lagerfeuer`, 2.98, 2.98],
    [`zelt`, `Zelt`, 8.66, 6.4],
    [`wagen`, `Wagen`, 3.2, 5.85],
    [`brunnen`, `Brunnen`, 5.2, 5.2],
    [`boot`, `Boot`, 6.93, 4.84],
    [`steg_klein`, `Anlegestelle klein`, 17.32, 17.32],
    [`steg_gross`, `Anlegestelle groß`, 27.71, 27.71],
    [`altar`, `Altar`, 6.93, 6.75],
    [`statue`, `Statue`, 5.2, 4.88],
    [`saeule`, `Säule`, 2.94, 4.24],
    [`portal`, `Portal`, 5.54, 5.54],
    [`felsen`, `Felsbrocken`, 6.06, 6.06],
    // 1.87.1: Höhleneingang und -abgang freigestellt (Felswand + Weg), 6×6 Schritt; der Weg läuft unten weich aus
    [`hoehleneingang`, `Höhleneingang`, 10.39, 10.39],
    [`hoehle_abgang`, `Höhlenabgang`, 10.39, 10.39],
    // nur noch zur Anzeige alter Karten (1.86): Höhlenwege sind jetzt ein Linienzug
    [`hoehle_gerade`, `Höhlenweg gerade`, 14.69, 14.69, !0],
    [`hoehle_ecke`, `Höhlenweg 90°`, 14.69, 14.69, !0],
    [`falle`, `Falle`, 1.65, 1.47],
  ],
  // 1.68: Mauern und Treppen als Linienzug mit Ecken (Turm bzw. Podest an jedem Knick)
  // 1.69: Linienzüge im Maßstab, Ecken auf Gehrung (nahtlos); e = Verlängerung an offenen Enden
  HEX_ZUEGE = {
    mauer: { n: `Mauer`, h: 2.4, w: 6.25, bild: `karte/zug_mauer.webp`, knoten: `karte/zug_mauer_turm.webp`, k: 3, e: 0 },
    // 1.71: gerade Bahn + Eckstück (90°-Bild, wird per Scherung auf jeden Knickwinkel gelegt); b = Breite des Kerns in Einheiten
    weg: { n: `Weg`, h: 4.6, w: 7.92, b: 3, bild: `karte/zug_weg.webp`, e: 0.87, ecke: { bild: `karte/ecke_weg.webp`, x: 0.06, y: 0.09, b: 0.61, h: 0.61, C: [0.33, 0.36], u1: [0, 1], u2: [1, 0], w: 0.3, a: 0.34, fade: 0.09 } },
    strasse: { n: `Straße`, h: 5.2, w: 8.59, b: 5.2, bild: `karte/zug_strasse.webp`, e: 0.87, ecke: { bild: `karte/ecke_strasse.webp`, x: 0.026, y: 0.366, b: 0.608, h: 0.608, C: [0.33, 0.67], u1: [0, -1], u2: [1, 0], w: 0.38, a: 0.3, fade: 0.07 } },
    // 1.86.1: Höhlenweg wie Weg und Straße – Bahn aus dem geraden Höhlenweg, Eckstück = dieselbe Bahn als Viertelkreis gebogen
    // 1.87.1: im Maßstab des Wegs (Kern 2,4 = knapp 1½ Schritt), Felskante unregelmäßig
    hoehlenweg: { n: `Höhlenweg`, h: 4, w: 6.8, b: 2.4, bild: `karte/zug_hoehlenweg.webp`, e: 0.87, ecke: { bild: `karte/ecke_hoehlenweg.webp`, x: 0, y: 0, b: 1, h: 1, C: [0.5043, 0.5043], u1: [0, 1], u2: [1, 0], w: 0.5896, a: 0.3913, fade: 0.0978 } },
    palisade: { n: `Palisade`, h: 1.97, w: 14, bild: `karte/zug_palisade.webp`, e: 0 },
    zaun: { n: `Zaun`, h: 1.69, w: 10.4, bild: `karte/zug_zaun.webp`, e: 0 },
    treppe: { n: `Treppe`, h: 3.5, w: 2.73, b: 3.5, bild: `karte/zug_treppe.webp`, e: 0.87, ecke: { bild: `karte/ecke_treppe.webp`, x: 0.436, y: 0, b: 0.564, h: 0.584, C: [0.74, 0.28], u1: [-1, 0], u2: [0, 1], w: 0.38, a: 0.3, fade: 0.06 } },
  },
  HEX_UEBERSICHT = [`dorf`, `stadt`, `hafen`],
  HEX_IN_MAUER = [`tor`, `tuer`, `fallgatter`],
  // 1.67: Treppe, Weg und Stadtmauer sind Objekte; alte Kartenfelder damit werden weiter gezeichnet
  // 1.73.1: Dielen = Holzboden (gleiche Textur); alte Dielen-Felder bleiben sichtbar
  HEX_NUR_ALT = [`treppe`, `weg`, `mauer`, `dielen`],
  HEX_S3 = Math.sqrt(3),
  // 1.75: klar unterscheidbar, kein Rot (Rot = Meister)
  HEX_SPIELER = [`#ffd600`, `#2979ff`, `#00c853`, `#aa00ff`, `#ff9100`, `#f5f5f5`, `#00e5ff`, `#8d6e63`],
  HEX_STIFT = [`#ffffff`, `#000000`, `#ff1744`, `#ffea00`, `#2979ff`, `#00e676`, `#8d6e63`],
  FARB_NAMEN = { "#d500f9": `Violett`, "#ff9100": `Orange`, "#ffffff": `Weiß`, "#000000": `Schwarz`, "#ff1744": `Rot`, "#ffea00": `Gelb`, "#2979ff": `Blau`, "#00e676": `Grün`, "#8d6e63": `Braun` },
  karteModus = signal(``);





var _hexRasterCache = {};
function hexRaster(sp, ze) {
  let key = sp + `x` + ze;
  if (_hexRasterCache[key]) return _hexRasterCache[key];
  let t = [];
  for (let r = 0; r < ze; r++)
    for (let c = 0; c < sp; c++) {
      let e = hexEcken(c, r);
      t.push(`M${e.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join(`L`)}Z`);
    }
  return (_hexRasterCache = { [key]: t.join(``) })[key];
}
var _hexPunkteCache = {};
function hexPunkte(sp, ze) {
  let key = sp + `x` + ze;
  if (_hexPunkteCache[key]) return _hexPunkteCache[key];
  let gesehen = new Set(),
    t = [];
  for (let r = 0; r < ze; r++)
    for (let c = 0; c < sp; c++)
      for (let [x, y] of hexEcken(c, r)) {
        let k = `${x.toFixed(2)},${y.toFixed(2)}`;
        gesehen.has(k) || (gesehen.add(k), t.push(`M${x.toFixed(3)} ${y.toFixed(3)}h0`));
      }
  return (_hexPunkteCache = { [key]: t.join(``) })[key];
}





















// --- 1.39: Meisterschirm – Tabellen zum Nachschlagen (Werte nach WdS/WdZ/WdG, eigene Kurztexte) ---

var schirmSuche = signal(``),
  schirmBereich = signal(`Kampf`),
  schirmOffen = signal(``);

// --- 1.39: NSC-Schnellerstellung für den Meister (keine Kampfwerte) ---
var NSC_HERKUNFT = {
  Mittelreich: { m: [`Alrik`, `Rondrian`, `Answin`, `Bernhelm`, `Gerion`, `Holdwin`, `Leomar`, `Ugdalf`, `Wulfhart`, `Ardo`, `Brin`, `Darian`, `Eberhelm`, `Hagen`, `Odilbert`], w: [`Alrike`, `Rondra`, `Answine`, `Gerlinde`, `Hesindiane`, `Linje`, `Mechthild`, `Praiodane`, `Travine`, `Walpurga`, `Ysilde`, `Bärwin`, `Elsbeth`, `Firunja`, `Gunde`], n: [`von Hohenfels`, `Krautmann`, `Eichinger`, `Weidenauer`, `Brückner`, `Hammerschlag`, `Fuchs`, `Steinbrecher`, `Mühlhauser`, `Gerber`], gr: [160, 190] },
  Horasreich: { m: [`Amando`, `Cusimo`, `Daniello`, `Folnor`, `Giacomo`, `Ladislao`, `Rafaelo`, `Timor`], w: [`Amene`, `Ciliane`, `Dorella`, `Fiora`, `Gilia`, `Melisande`, `Rahjada`, `Viola`], n: [`della Pena`, `Firdayon`, `ya Strozza`, `di Silvaro`, `Ventrel`, `Bellafiore`], gr: [160, 188] },
  Tulamidenlande: { m: [`Abdul`, `Ali`, `Dschafar`, `Fadim`, `Harun`, `Mustafa`, `Rashid`, `Yussuf`], w: [`Aischa`, `Dschelefa`, `Fatime`, `Leila`, `Mirhiban`, `Nedime`, `Shahane`, `Zulhamin`], n: [`ibn Rashid`, `saba Leila`, `al'Hakim`, `ben Aram`, `al'Sufar`, `ibn Dschafar`], gr: [158, 185] },
  Thorwal: { m: [`Asleif`, `Beorn`, `Garhelt`, `Hjalmar`, `Jurge`, `Ragnar`, `Thorn`, `Ulfgar`], w: [`Asgard`, `Brinja`, `Eilif`, `Gudrun`, `Hilda`, `Jasna`, `Swanhild`, `Tjalva`], n: [`Hjalmarson`, `Brinjasdottir`, `Ragnarson`, `Ottaskin`, `Eriksson`, `Gudrunsdottir`], gr: [170, 200] },
  Bornland: { m: [`Boronian`, `Gorbas`, `Jadwin`, `Koljan`, `Noitar`, `Stjepan`, `Ugo`, `Wilm`], w: [`Dragomira`, `Ilma`, `Jelena`, `Kerina`, `Nadjeschda`, `Swantje`, `Ulmja`, `Wenja`], n: [`Ilmenstein`, `Nadjescht`, `von Dragenfeld`, `Korninger`, `Pelsner`, `Rabenmund`], gr: [162, 192] },
  Zwerge: { m: [`Angrax`, `Barox`, `Dwalin`, `Fargol`, `Grimm`, `Mortax`, `Thorgrim`, `Xorrosch`], w: [`Angrima`, `Baraschra`, `Fennja`, `Gilla`, `Murgel`, `Sindra`, `Tilda`, `Xerja`], n: [`Sohn des Barox`, `Tochter der Gilla`, `vom Eisenwald`, `aus Xorlosch`, `Hammerfaust`, `Steinbart`], gr: [128, 148] },
  Elfen: { m: [`Fenvaril`, `Lariel`, `Niamor`, `Salarin`, `Tiralion`, `Ilariel`], w: [`Feyamiel`, `Lyriell`, `Niamh`, `Sariel`, `Tialla`, `Yaviel`], n: [`Sternenglanz`, `Silberblatt`, `Wolkenspiel`, `Nachtwind`, `Morgentau`], gr: [175, 200] },
};
var NSC_BERUF = [`Wirt`, `Schmied`, `Händler`, `Stadtwache`, `Bauer`, `Fischer`, `Schreiber`, `Bettler`, `Geweihter`, `Adlige`, `Söldner`, `Kräuterkundige`, `Fuhrmann`, `Bäcker`, `Gelehrter`, `Hehler`, `Bader`, `Barde`, `Jäger`, `Magd/Knecht`, `Kaufmannsgehilfe`, `Zöllner`, `Seefahrer`, `Hirte`];
var NSC_HAAR = [`schwarz`, `dunkelbraun`, `braun`, `kastanienrot`, `rotblond`, `blond`, `strohblond`, `grau`, `weiß`, `kahl`];
var NSC_AUGEN = [`braun`, `dunkelbraun`, `grün`, `graugrün`, `blau`, `grau`, `bernsteinfarben`];
var NSC_STATUR = [`hager`, `schlank`, `drahtig`, `kräftig`, `stämmig`, `untersetzt`, `beleibt`, `breitschultrig`];
var NSC_EIGENART = [`spricht sehr laut`, `nuschelt`, `kaut ständig auf etwas herum`, `misstrauisch gegenüber Fremden`, `ausgesprochen neugierig`, `abergläubisch`, `prahlt gern`, `sehr höflich`, `lacht über eigene Witze`, `vergesslich`, `hat eine auffällige Narbe`, `trägt auffälligen Schmuck`, `riecht nach Rauch`, `hinkt leicht`, `fromm, zitiert Gebete`, `geizig`, `redselig`, `wortkarg`, `nervös, schaut sich ständig um`, `freundlich, aber gierig`];
var NSC_MOTIV = [`will schnell Geld verdienen`, `sucht einen verschwundenen Verwandten`, `hat Schulden bei den falschen Leuten`, `möchte die Stadt verlassen`, `ist in jemanden verliebt`, `fürchtet die Obrigkeit`, `hütet ein kleines Geheimnis`, `sucht Arbeit`, `will sich an jemandem rächen`, `ist zufrieden und will Ruhe`, `sammelt Gerüchte`, `braucht dringend Hilfe`];
var ziehe = (l, r = Math.random) => l[Math.floor(r() * l.length)];

var NSC_BERUF_W = { Wirt: `Wirtin`, Schmied: `Schmiedin`, Händler: `Händlerin`, Bauer: `Bäuerin`, Fischer: `Fischerin`, Schreiber: `Schreiberin`, Bettler: `Bettlerin`, Geweihter: `Geweihte`, Söldner: `Söldnerin`, Fuhrmann: `Fuhrfrau`, Bäcker: `Bäckerin`, Gelehrter: `Gelehrte`, Hehler: `Hehlerin`, Bader: `Baderin`, Barde: `Bardin`, Jäger: `Jägerin`, "Magd/Knecht": `Magd`, Kaufmannsgehilfe: `Kaufmannsgehilfin`, Zöllner: `Zöllnerin`, Seefahrer: `Seefahrerin`, Hirte: `Hirtin` },
  NSC_BERUF_M = { Adlige: `Adliger`, Kräuterkundige: `Kräuterkundiger`, "Magd/Knecht": `Knecht` };


var NSC_KEY = `dsa41.nsc`,
  nscListe = signal(
    (() => {
      try {
        return JSON.parse(localStorage.getItem(NSC_KEY) || `[]`);
      } catch {
        return [];
      }
    })(),
  );

var NSC_FELDER = [[`name`, `Name`], [`geschlecht`, `Geschlecht`], [`herkunft`, `Herkunft`], [`alter`, `Alter`], [`groesse`, `Größe (Schritt)`], [`statur`, `Statur`], [`haar`, `Haar`], [`augen`, `Augen`], [`beruf`, `Beruf`], [`eigenart`, `Eigenart`], [`motiv`, `Motiv`], [`notiz`, `Notiz`]];

// --- 1.40: Bestehende Helden einlesen (Excel, Helden-Software-XML, PDF, Foto) ---
var IMP_EIG = { MU: [`mu`, `mut`], KL: [`kl`, `klugheit`], IN: [`in`, `intuition`], CH: [`ch`, `charisma`], FF: [`ff`, `fingerfertigkeit`], GE: [`ge`, `gewandtheit`], KO: [`ko`, `konstitution`], KK: [`kk`, `koerperkraft`] };


var _impIndex = null;
function impIndex() {
  if (_impIndex) return _impIndex;
  let x = [];
  for (let n of talentDaten.keys()) x.push([`tal`, n]);
  for (let n of _n.keys()) x.push([`kt`, n]);
  for (let n of zauberDaten.keys()) x.push([`zau`, n]);
  for (let n of vnDaten.keys()) x.push([`vn`, n]);
  for (let n of sfDaten.keys()) x.push([`sf`, n]);
  // Zauber auch unter dem ersten Wort (z. B. „Axxeleratus“)
  let idx = new Map(),
    add = (k, v) => k.length >= 3 && !idx.has(k) && idx.set(k, v);
  for (let [a, n] of x) add(impNorm(n), [a, n]);
  // 1.159: Zauberzeichen auch ohne „Zauberrune“ oder „Arkanoglyphe“ davor
  for (let z of ZAUBERZEICHEN) for (let n of [z.n, `Zauberzeichen ${z.n}`, `Runenkunde ${z.n}`]) add(impNorm(n), [`sf`, zeichenSF(z)]);
  // 1.166: übliche Schreibweisen auf Bögen
  for (let [k, a, n] of [[`Geografie`, `tal`, `Geographie`], [`Götter und Kulte`, `tal`, `Götter/Kulte`], [`Sagen und Legenden`, `tal`, `Sagen/Legenden`], [`Fahrzeug lenken`, `tal`, `Fahrzeuge Lenken`], [`Grobschmid`, `tal`, `Grobschmied`], [`Alchemie`, `tal`, `Alchimie`], [`Brettspiel`, `tal`, `Brett-/Kartenspiel`], [`Fischen`, `tal`, `Fischen/Angeln`], [`Fesseln`, `tal`, `Fesseln/Entfesseln`], [`Malen`, `tal`, `Malen/Zeichnen`], [`Gerben`, `tal`, `Gerber/Kürschner`],
    [`Neugierig`, `vn`, `Neugier`], [`Prinzipientreu`, `vn`, `Prinzipientreue`], [`Verpflichtung`, `vn`, `Verpflichtungen`], [`Goldgierig`, `vn`, `Goldgier`], [`Eitel`, `vn`, `Eitelkeit`], [`Arrogant`, `vn`, `Arroganz`], [`Jähzornig`, `vn`, `Jähzorn`], [`Abergläubisch`, `vn`, `Aberglaube`], [`Rachsüchtig`, `vn`, `Rachsucht`], [`Neidisch`, `vn`, `Neid`], [`Geizig`, `vn`, `Geiz`], [`Angst vor Spinnen`, `vn`, `Spinnenangst`], [`Angst vor Toten`, `vn`, `Totenangst`], [`Angst vor Dunkelheit`, `vn`, `Dunkelangst`], [`Angst vor Wasser`, `vn`, `Meeresangst`], [`Hautfarbe Albino`, `vn`, `Albino`]])
    ({ tal: talentDaten, vn: vnDaten })[a].has(n) && add(impNorm(k), [a, n]);
  for (let [a, n] of x) a === `zau` && add(impNorm(n.split(/[\s,!]/)[0]), [a, n]);
  return (_impIndex = { idx, liste: [...idx.entries()] });
}
// 1.92: Waffen und Rüstungen aus dem Arsenal-Katalog erkennen
var _impKat = null;
function impKatIndex() {
  if (_impKat) return _impKat;
  let idx = new Map(),
    add = (k, v) => k.length >= 4 && !idx.has(k) && idx.set(k, v);
  for (let [art, liste] of [[`nk`, El.nk], [`fk`, El.fk], [`rue`, El.ruestungen]])
    for (let e of liste ?? []) {
      let n = e.name;
      add(impNorm(n), [art, e]);
      // „(Lang-)Schwert“ → „Langschwert“ und „Schwert“
      /\(/.test(n) && (add(impNorm(n.replace(/\(([^)]*)-?\)/g, `$1`)), [art, e]), add(impNorm(n.replace(/\([^)]*\)/g, ``)), [art, e]));
      /,/.test(n) && add(impNorm(n.split(`,`)[0]), [art, e]);
    }
  return (_impKat = { idx, liste: [...idx.entries()] });
}












var impIstBild = (d) => (d.type || ``).startsWith(`image/`) || /\.(jpe?g|png|webp|heic)$/i.test(d.name || ``);



// --- 1.91: Rückfragen nach dem Einlesen (Schritt für Schritt, jeder Schritt überspringbar) ---
var importNachfrage = signal(null),
  importAbgleichAuf = signal(!1),
  IMP_SCHRITTE = { herkunft: `Herkunft`, grund: `Grunddaten`, details: `Stufen und Details`, waffen: `Waffen und Rüstung`, werte: `Werte` };








var startWahl = signal(!1);



var tischReiter = signal(``),
  tischGesehen = signal(
    (() => {
      try {
        return JSON.parse(localStorage.getItem(`dsa41.tischGesehen`) || `{}`);
      } catch {
        return {};
      }
    })(),
  ),
  tischGesehenSetzen = (k, t) => {
    tischGesehen.value = { ...tischGesehen.value, [k]: t };
    try {
      localStorage.setItem(`dsa41.tischGesehen`, JSON.stringify(tischGesehen.value));
    } catch {}
  },
  TISCH_CHRONIK = jsx(`svg`, { class: `i`, viewBox: `0 0 24 24`, children: [jsx(`path`, { d: `M7 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7M7 3a3 3 0 0 0-3 3v1h3M7 3v18M7 21a3 3 0 0 1-3-3v-1h3M11 8h5M11 12h5M11 16h3` })] }),
  TISCH_KAL = jsx(`svg`, { class: `i`, viewBox: `0 0 24 24`, children: [jsx(`path`, { d: `M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 9h16M8 3v4M16 3v4` })] }),
  TISCH_SCHIRM = jsx(`svg`, { class: `i`, viewBox: `0 0 24 24`, children: [jsx(`path`, { d: `M2.5 7l6-2.5v13l-6 2.5zM8.5 4.5h7v13h-7M15.5 4.5l6 2.5v13l-6-2.5M11 8.5h2M11 11.5h2` })] }),
  TISCH_HEX = jsx(`svg`, { class: `i`, viewBox: `0 0 24 24`, children: [jsx(`path`, { d: `M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z` }), jsx(`path`, { d: `M12 8.5l3 1.75v3.5L12 15.5l-3-1.75v-3.5z` })] });

var Ff = [`Talent`, `Kampftalent`, `Zauber`, `Eigenschaft`, `Liturgiekenntnis`],
  If = (e) =>
    e === `Eigenschaft`
      ? EIGENSCHAFTEN.map((e) => ({
          name: e,
        }))
      : e === `Talent`
        ? TALENTE.map((e) => ({
            name: e.name,
          }))
        : e === `Kampftalent`
          ? Yt.map((e) => ({
              name: e.name,
            }))
          : e === `Zauber`
            ? Xt.map((e) => ({
                name: e.name,
              }))
            : [];




// --- 1.37: Bilder teilen (Meister → alle oder ausgewählte Spieler) ---
var BILD_MAX = 1280;






var bildZu = signal(!1),
  bildGesehen = signal(``);
// 1.41: Markierungen der Spieler auf geteilten Bildern
var MARK_FARBEN = [`#ff1744`, `#ffea00`, `#00e676`, `#2979ff`, `#d500f9`, `#ff9100`, `#ffffff`, `#000000`],
  markStift = signal(
    (() => {
      try {
        return { f: `#ff1744`, d: 4, a: 0.7, ...JSON.parse(localStorage.getItem(`dsa41.markstift`) || `{}`) };
      } catch {
        return { f: `#ff1744`, d: 4, a: 0.7 };
      }
    })(),
  ),
  markStiftSetzen = (o) => {
    markStift.value = { ...markStift.value, ...o };
    try {
      localStorage.setItem(`dsa41.markstift`, JSON.stringify(markStift.value));
    } catch {}
  };









// --- 1.17: Regeln der Party (Meister gibt vor, Spieler bestätigt) ---
var REGEL_FELDER = [
  [`lepMax`, `LeP max`],
  [`aupMax`, `AuP max`],
  [`aspMax`, `AsP max`],
  [`kapMax`, `KaP max`],
  [`lep`, `LeP aktuell`],
  [`aup`, `AuP aktuell`],
  [`iniBasis`, `INI-Basis`],
  [`iniEff`, `INI`],
  [`atBasis`, `AT-Basis`],
  [`paBasis`, `PA-Basis`],
  [`fkBasis`, `FK-Basis`],
  [`ausweichen`, `Ausweichen`],
  [`mr`, `MR`],
  [`ws`, `Wundschwelle`],
  [`gs`, `GS`],
  [`beEff`, `eBE`],
];












var Wf = (e) => ({
    geaendert: e.geaendert,
    name: e.name,
    daten: JSON.stringify(e),
  }),
  Gf = signal(localStorage.getItem(`dsa41.cloud.auto`) !== `0`);

var qf = signal({
    s: `aus`,
  }),
  Jf = (e) => `dsa41.cloud.bekannt.` + e,
  Yf = (e) => {
    try {
      return new Set(JSON.parse(localStorage.getItem(Jf(e)) || `[]`));
    } catch {
      return new Set();
    }
  },
  Xf = null,
  Zf = ``,
  Qf = null,
  $f = null,
  ep = new Set(),
  tp = new Map(),
  np,
  rp = !1,
  ip = !1,
  ap = () =>
    !!(firebaseKonfig.value && anmeldung.value && !anmeldung.value.anonym);

/** 1.160: bewusst gelöschte Helden je Konto, bis der Online-Speicher sie kennt */
function loeschVermerke(uid, fn) {
  let k = `dsa41.cloud.weg.` + uid, l = [];
  try { l = JSON.parse(localStorage.getItem(k) || `[]`); } catch {}
  fn && ((l = fn(l)), localStorage.setItem(k, JSON.stringify(l)));
  return l;
}
/** 1.160: Helden gehören zu einem Konto. Meldet sich ein anderes an, bleiben sie liegen und kommen mit ihrem Konto zurück. */
async function heldenKonto() {
  // vor 1.160 stand nur bei den Partys, wem dieses Gerät gehört
  let besitz = localStorage.getItem(`dsa41.helden.konto`) ?? localStorage.getItem(`dsa41.partys.konto`);
  if (besitz === localStorage.getItem(`dsa41.helden.konto`) && besitz === Zf) return;
  if (besitz && besitz !== Zf) {
    let hier = alleHelden.value,
      eigene = [];
    try { eigene = JSON.parse(localStorage.getItem(`dsa41.helden.von.${Zf}`) || `[]`); } catch {}
    try {
      hier.length && localStorage.setItem(`dsa41.helden.von.${besitz}`, JSON.stringify(hier));
    } catch {
      throw Error(`Der Speicher des Browsers ist voll. Die Helden des anderen Kontos lassen sich nicht beiseitelegen, darum wird nicht abgeglichen.`);
    }
    let mit = hier.length > 0 && confirm(`Auf diesem Gerät ${hier.length === 1 ? `liegt 1 Held` : `liegen ${hier.length} Helden`} aus einem anderen Konto (${hier.map((h) => h.name || `Unbenannt`).join(`, `)}).\n\nOK: auch in dieses Konto übernehmen.\nAbbrechen: beiseitelegen. Meldet sich das andere Konto hier wieder an, sind sie wieder da.`);
    fr([...eigene, ...(mit ? hier.filter((h) => !eigene.some((x) => x.id === h.id)) : [])]);
    localStorage.removeItem(`dsa41.helden.von.${Zf}`);
    localStorage.setItem(`dsa41.helden.konto`, Zf);
    // sonst holt der nächste Start die beiseitegelegten Helden aus dem zweiten Speicher zurück
    await idbSchreiben(`helden`, alleHelden.value).catch(() => {});
  }
  localStorage.setItem(`dsa41.helden.konto`, Zf);
}
/** 1.164: Zugang zum Online-Speicher des angemeldeten Kontos, null ohne Konto oder bei ausgeschaltetem Speicher */
const kontoSpeicher = () => (Xf && Zf && Gf.value ? { db: Xf, pfad: `users/${Zf}/`, uid: Zf } : null);
/** 1.159: Partys auf allen Geräten des Kontos */
async function partysAbgleichen() {
  let schl = `dsa41.partys.bekannt.` + Zf,
    bekannt = {},
    lies = (k, sonst) => { try { return JSON.parse(localStorage.getItem(k) || `null`) ?? sonst; } catch { return sonst; } };
  bekannt = lies(schl, {});
  // ein anderes Konto auf diesem Gerät: seine Partys bleiben seine
  let besitz = localStorage.getItem(`dsa41.partys.konto`);
  if (besitz && besitz !== Zf) {
    localStorage.setItem(`dsa41.partys.von.${besitz}`, JSON.stringify(partyListe.value));
    partyListeSpeichern(lies(`dsa41.partys.von.${Zf}`, []));
    partySitzung.value && !partyListe.value.some((p) => partyGleich(p, partySitzung.value)) && lfAktiv(null);
  }
  localStorage.setItem(`dsa41.partys.konto`, Zf);
  let a = partyAbgleich(partyListe.value, $f.partys, bekannt, Object.fromEntries(Object.entries($f.geloescht ?? {}).filter(([id]) => !$f.helden?.[id] && !alleHelden.value.some((h) => h.id === id))));
  localStorage.setItem(schl, JSON.stringify(a.bekannt));
  if (a.geaendert) {
    _letzterHeldParty = null;
    let akt = partySitzung.value,
      neu = akt && a.liste.find((p) => partyGleich(p, akt));
    partyListeSpeichern(a.liste);
    akt && !neu && lfAktiv(null);
    neu && neu !== akt && (neu.entf ?? 0) !== (akt.entf ?? 0) && ((partySitzung.value = neu), localStorage.setItem(ef, JSON.stringify(neu)));
  }
  let uid = Zf, db = Xf;
  for (let [k, p] of a.hoch) if (Zf === uid && Xf === db) await db.setzen(`users/${uid}/partys/${k}`, JSON.parse(JSON.stringify(p)));
  for (let k of a.weg) if (Zf === uid && Xf === db) await db.setzen(`users/${uid}/partys/${k}`, { weg: Date.now() });
}
async function sp() {
  if (Xf && $f) {
    if (rp) ip = !0;
    else {
      rp = !0;
      // meldet sich mittendrin ein anderes Konto an, hört dieser Lauf auf
      let uid = Zf,
        db = Xf,
        gilt = () => Zf === uid && Xf === db;
      try {
        await heldenKonto();
        if (!gilt()) return;
        let weg = loeschVermerke(uid),
          e = Uf(alleHelden.value, $f.helden, $f.geloescht, new Set(weg.filter((id) => !defekteIds().has(id))));
        ((ep = new Set(e.liste.map((e) => e.id))),
          localStorage.setItem(Jf(uid), JSON.stringify([...ep])),
          e.geaendert && fr(e.liste));
        for (let t of e.hoch)
          if (tp.get(t.id) !== t.geaendert) {
            tp.set(t.id, t.geaendert);
            await db.setzen(`users/${uid}/helden/${t.id}`, Wf(t));
            if (!gilt()) return;
          }
        for (let t of e.cloudLoeschen) {
          // erst der Vermerk, sonst lädt ein anderes Gerät den Helden zwischendurch wieder hoch
          await db.setzen(`users/${uid}/geloescht/${t}`, Date.now());
          await db.setzen(`users/${uid}/helden/${t}`, null);
          loeschVermerke(uid, (l) => l.filter((id) => id !== t));
          if (!gilt()) return;
        }
        // Vermerke vom Beginn des Laufs, die nichts mehr zu tun haben; was inzwischen dazukam, bleibt
        weg.length && loeschVermerke(uid, (l) => l.filter((id) => !weg.includes(id) || ($f?.helden?.[id] && !alleHelden.value.some((h) => h.id === id))));
        await partysAbgleichen();
        if (!gilt()) return;
        qf.value = {
          s: `ok`,
          zuletzt: Date.now(),
        };
      } catch (e) {
        (tp.clear(),
          (qf.value = {
            s: `fehler`,
            text: e?.message || String(e),
          }));
      } finally {
        ((rp = !1), ip && ((ip = !1), sp()));
      }
    }
  }
}
// 1.164: nur was der Abgleich braucht – Sicherungen und Karten des Kontos werden nicht bei jedem Start mitgeladen
const KONTO_TEILE = [`helden`, `geloescht`, `partys`];
function kontoBeobachten(db, pfad, daten, stand) {
  // zwei Verbindungen genügen: ein Löschvermerk steht immer vor dem Löschen des Helden, wird also mit dessen Änderung gelesen
  let teile = {},
    nr = 0,
    zu = !1,
    melde = () => KONTO_TEILE.every((x) => teile[x]) && !zu && daten(teile),
    enden = [
      db.beobachten(`${pfad}/partys`, (e) => ((teile = { ...teile, partys: e ?? {} }), melde()), stand),
      db.beobachten(`${pfad}/helden`, async (e) => {
        let n = ++nr, g;
        try { g = (await db.lesen(`${pfad}/geloescht`)) ?? {}; } catch { g = teile.geloescht; }
        n === nr && ((teile = { ...teile, helden: e ?? {}, ...(g ? { geloescht: g } : {}) }), melde());
      }, stand),
    ];
  return () => ((zu = !0), enden.forEach((f) => f?.()));
}
const kontoLesen = async (db, pfad) => Object.fromEntries(await Promise.all(KONTO_TEILE.map(async (t) => [t, (await db.lesen(`${pfad}/${t}`)) ?? {}])));
function cp() {
  (Qf?.(),
    (Qf = null),
    (Xf = null),
    ($f = null),
    tp.clear(),
    !ap() || !Gf.value
      ? (qf.value = {
          s: `aus`,
        })
      : ((Zf = anmeldung.value.uid),
        (ep = Yf(Zf)),
        (Xf = op()),
        (Qf = kontoBeobachten(
          Xf,
          `users/${Zf}`,
          (e) => (($f = e), sp()),
          (e, t) => {
            e !== `online`
              ? (qf.value = {
                  s: e === `verbinde` ? `verbinde` : `fehler`,
                  text: t,
                  zuletzt: qf.peek().zuletzt,
                })
              : qf.peek().s !== `ok` && (qf.value = { s: `ok`, zuletzt: qf.peek().zuletzt ?? Date.now() });
          },
        ))));
}
var lp = !1;
function up() {
  lp ||
    ((lp = !0),
    addEventListener(`online`, () => partyRausNachholen()),
    setTimeout(partyRausNachholen, 4000),
    effektAusfuehren(() => {
      (firebaseKonfig.value,
        anmeldung.value?.uid,
        anmeldung.value?.anonym,
        Gf.value,
        cp());
    }),
    effektAusfuehren(() => {
      (alleHelden.value, partyListe.value, clearTimeout(np), (np = setTimeout(sp, 1500)));
    }),
    // 1.90: nach einem Update einmal einen Online-Sicherungspunkt „vor Update“ anlegen, sobald angemeldet
    effektAusfuehren(() => {
      let a = anmeldung.value;
      if (!a || a.anonym || !firebaseKonfig.value || !Dd.value) return;
      let offen;
      try {
        offen = JSON.parse(localStorage.getItem(SICHERUNG_ONLINE_OFFEN) || `null`);
      } catch {}
      if (!offen) return;
      localStorage.removeItem(SICHERUNG_ONLINE_OFFEN);
      let roh = localStorage.getItem(HELDEN_KEY);
      mp(`vor Update ${offen.von} → ${offen.nach}`, roh || void 0).catch(() => localStorage.setItem(SICHERUNG_ONLINE_OFFEN, JSON.stringify(offen)));
    }));
}
async function dp() {
  let e = op(),
    t = anmeldung.value.uid,
    n = await kontoLesen(e, `users/${t}`);
  Gf.value
    ? (($f = n),
      await sp())
    : ((Xf = e),
      (Zf = t),
      (ep = Yf(t)),
      ($f = n),
      await sp(),
      (Xf = null),
      ($f = null));
}
var fp = 20,
  pp = () =>
    /Android/.test(navigator.userAgent)
      ? `Android`
      : /iPhone|iPad/.test(navigator.userAgent)
        ? `iOS`
        : /Windows/.test(navigator.userAgent)
          ? `Windows`
          : /Mac/.test(navigator.userAgent)
            ? `Mac`
            : `Browser`;




var vp = (e) =>
  new Date(e).toLocaleString(`de-DE`, {
    day: `2-digit`,
    month: `2-digit`,
    year: `2-digit`,
    hour: `2-digit`,
    minute: `2-digit`,
  });





var wp = [
    [
      `Menü „Mehr“`,
      `Oben rechts öffnet „Mehr“ das Menü mit allen übrigen Bereichen: Charakter, Ausrüstung & Inventar, Zustände & Reise, Party und Einstellungen. Vor- und Nachteile und Sonderfertigkeiten stehen unter Charakter. Die Zurück-Taste schließt es wieder. Am Laptop und am Tablet im Querformat stehen zwei Bereiche nebeneinander und „Mehr“ rechts oben: Reiter über jeder Spalte wählen, die Teilung ziehen (Doppelklick: automatisch), das Symbol rechts oben schaltet auf eine Spalte um.`,
    ],
    [
      `Spieltisch`,
      `Deine Party auf einen Blick: Bild, Name, Herkunft und Aussehen jedes Helden, Energie, Zustand und Wunden. Im Kampf steht oben die Zugreihenfolge nach Initiative. Sonderfertigkeiten, Inventar und Talente der anderen bleiben privat.`,
    ],
    [
      `Karte`,
      `Der Meister legt unter „Karte“ Gelände, Wege und Objekte an, löscht Linien mit dem Radierer, verdeckt Bereiche und speichert Karten. Du bewegst nur deine eigene Figur; im Kampf zeigt die Karte die Reichweite deiner Bewegung und die Entfernung zum Ziel.`,
    ],
    [
      `Aktionen je Kampfrunde`,
      `Jeder Held hat eine Angriffs- und eine Abwehraktion, manche Sonderfertigkeiten geben eine dritte. Verbrauchte Aktionen werden oben auf der Kampfseite abgehakt. Die App warnt, wenn keine mehr frei ist, sperrt aber nichts. „Zug beenden“ gibt an den Nächsten weiter, die nächste Kampfrunde startet der Meister.`,
    ],
    [
      `Status`,
      `Alles für deinen Helden in der Spielrunde: Energie, Eigenschaften, Kampfwerte mit INI-Wurf zum Kampfbeginn, Wunden und eine Suche für jede Probe. Jeden Bereich kannst du über seine Überschrift einklappen – die App merkt sich das. Eigenschaft oder Talent antippen = würfeln.`,
    ],
    [
      `Kampf`,
      `In einer Party startet der Meister den Kampf, legt die Bedingungen fest und zählt die Kampfrunden; du würfelst dann nur deine Initiative. Greift dich ein Gegner an, erscheint oben eine Meldung mit Parade und Ausweichen. Unter „Aktion“ wählst du dein Ziel: Trifft deine Attacke, wehrt der Meister für den Gegner ab, danach würfelst du den Schaden und er trägt ihn ein. „Zauber“ und „Liturgien“ stehen dort neben den Waffen und wirken ebenso auf das Ziel. Begleiter kämpfen mit eigener Initiative mit und lassen sich als Ziel wählen; der Schalter „Kämpft mit“ beim Begleiter nimmt sie aus. Ohne Party beginnst du den Kampf hier selbst. Darunter Waffe wählen und Attacke, Parade oder Ausweichen würfeln – angeboten werden nur Manöver, die dein Held beherrscht. Im Reiterkampf stellst du „Pferd gegen Fuß“ oder „gegen Reiter“ ein, dann rechnen alle Angriffe damit. „Treffer erhalten“ zieht Schaden ab und trägt Wunden ein. Ganz unten bearbeitest du Kampftalente, Waffen und Rüstung – Waffen, Rüstungen, Schilde und Parierwaffen wählst du direkt aus dem Aventurischen Arsenal, die Werte werden eingetragen.`,
    ],
    [
      `Talente`,
      `Alle Talente nach Gruppen. Gelernte Talente antippen = Probe. „Bearbeiten“ blendet neben jedem Talent einen Stift ein; er öffnet Werte, Steigern und Spezialisierungen. „Gelernt / Alle“ schaltet die Liste um. „Fallen suchen“ und „Jagen, Sammeln, Wache“ öffnen Proben aus mehreren Talenten. Nach „Heilkunde Wunden“ behandelst du dich oder einen Mitspieler.`,
    ],
    [
      `Magie`,
      `Zauber, Rituale, Artefakte und Liturgien. Erscheint nur, wenn dein Held Astral- oder Karmaenergie hat (lässt sich unter Mehr → Einstellungen → Ansicht & Farbschema ändern). Favoriten in der obersten Zeile ziehen mit einem Tipp ihre Kosten ab. Ort, Repräsentation und gebundene AsP stehen unter Rituale ganz oben.`,
    ],
    [
      `Charakter`,
      `Dein Charakterbogen zum Nachschlagen: Persönliches, Herkunft, Eigenschaften, Basiswerte, Steigern, AP und Notizen. Zum Ändern tippst du bei der Karte auf „Bearbeiten“.`,
    ],
    [
      `Untere Leiste`,
      `Unten stehen Status, Kampf, Talente, Magie, Spieltisch und „Mehr“ – „Mehr“ öffnet alle übrigen Bereiche. Weitere Reiter und die Reihenfolge stellst du unter Einstellungen → Ansicht & Farbschema ein. Die Notizen öffnest du auf jeder Seite mit „Notizen“ oben rechts.`,
    ],
    [
      `Notizen`,
      `Ein liniertes Notizbuch, auf jeder Seite über „Notizen“ oben rechts: antippen und lostippen, gespeichert wird automatisch. Schreibst du an einem neuen Tag, setzt die App eine Datumszeile.`,
    ],
    [
      `Rechenweg`,
      `Jeder Wurf zeigt farbig, wie er ausging: grün Erfolg, rot Misserfolg, gold kritischer Erfolg, dunkelrot Patzer (bei kritisch und Patzer vibriert das Handy). „Berechnung zeigen“ nennt jeden Bonus und Malus mit Namen. Nach jedem Wurf erscheint unten für einige Sekunden die Leiste mit dem letzten Ergebnis, danach steht es als „Wurf“ oben in der Kopfzeile. Antippen zeigt die ganze Berechnung, die Uhr den Verlauf der letzten 20 Würfe.`,
    ],
    [
      `Einstellungen`,
      `Unter Mehr → Einstellungen: Helden, Druck, Optionale Regeln, Ansicht & Farbschema, Konto (Anmeldung, Online-Speicher, Sicherungspunkte, Server) und diese Hilfe.`,
    ],
    [
      `Als Meister`,
      `Unten stehen Kampf, Karte, Gruppe und Aktionen (Proben, Schaden, Belohnung, Nachtruhe, Bilder, Klänge, NSC). „Mehr“ öffnet Kalender, Protokoll, Meisterschirm und Würfe sowie „Party & Regeln“ – dort legst du die optionalen Regeln der Runde fest. Im Kampf legst du zuerst die Gegner an, dann startest du mit den Bedingungen. „Aktion“ bei einem Gegner würfelt Angriff, Abwehr und Zauber: Der Spieler wehrt auf seinem Gerät ab, danach würfelst du den Schaden und schickst ihn. Am Laptop und am Tablet im Querformat zeigt die App zwei Bereiche nebeneinander: Über jeder Spalte wählst du den Inhalt, den Balken dazwischen ziehst du mit der Maus; ein Doppelklick darauf überlässt die Aufteilung wieder der App. Greift ein Held einen Gegner an oder verzaubert ihn, erscheint eine Karte mit Parade, Ausweichen und dem fertigen Schaden zum Eintragen; Zauberwirkungen zählen mit den Kampfrunden herunter.`,
    ],
  ],
  Tp = [
    [
      `Held anlegen`,
      `Der Assistent führt Schritt für Schritt durch die Erschaffung. Oben siehst du immer die übrigen Generierungspunkte (GP), die Talent-AP und den Regelcheck.`,
    ],
    [
      `Spielen`,
      `Unter Status würfeln: Eigenschaft oder Talent antippen. Das Ergebnis erklärt jeden Zuschlag. Die letzte Änderung an deinem Helden nimmst du mit „Rückgängig“ zurück. Belohnungen und Regeln vom Meister bleiben.`,
    ],
    [
      `Nach dem Abenteuer`,
      `Nach dem Abenteuer vergibt der Meister AP und spezielle Erfahrungen am Spieltisch an alle zugleich (Aktionen → AP & Belohnung). Du kannst sie auch selbst eintragen: Charakter → Abenteuerpunkte. Freie und gesamte AP stehen unter Charakter links neben den Reitern; antippen öffnet die Abenteuerpunkte. Steigern: Talente → Bearbeiten → Stift; die App rechnet die Kosten aus.`,
    ],
    [
      `Mit der Gruppe`,
      `Der Meister richtet einmal den Server ein und zeigt den QR-Code. Spieler scannen ihn unter Mehr → Party – fertig.`,
    ],
    [
      `Sichern`,
      `Mit Konto werden die Helden automatisch online gespeichert. Ohne Konto: Mehr → Einstellungen → Helden → Alle Helden sichern.`,
    ],
  ],
  Ep = [
    [`AP`, `Abenteuerpunkte – damit steigerst du Werte nach der Erschaffung.`],
    [`AsP`, `Astralpunkte – Zauberenergie.`],
    [`AT / PA`, `Attacke / Parade – Angriff und Abwehr im Nahkampf.`],
    [`AuP`, `Ausdauerpunkte – sinken bei Anstrengung, Erschöpfung droht.`],
    [`BE`, `Behinderung – durch Rüstung oder Last; erschwert manche Proben.`],
    [`FK`, `Fernkampfwert.`],
    [
      `GP`,
      `Generierungspunkte – Budget der Erschaffung für Eigenschaften und Vor-/Nachteile.`,
    ],
    [`gRS`, `Gesamter Rüstungsschutz.`],
    [`INI`, `Initiative – bestimmt die Reihenfolge im Kampf.`],
    [`KaP`, `Karmapunkte – Energie der Geweihten für Liturgien.`],
    [`KR`, `Kampfrunde (etwa 3 Sekunden).`],
    [`LeP`, `Lebenspunkte.`],
    [
      `LkW / LkP*`,
      `Liturgiekenntnis-Wert / übrige Punkte nach einer Liturgie-Probe.`,
    ],
    [`MR`, `Magieresistenz – erschwert Zauber gegen deinen Helden.`],
    [`RS`, `Rüstungsschutz – wird vom Schaden abgezogen.`],
    [
      `SE`,
      `Spezielle Erfahrung – macht das nächste Steigern eines Werts günstiger.`,
    ],
    [`SF`, `Sonderfertigkeit.`],
    [
      `SKT`,
      `Steigerungskostentabelle – Spalten A* bis H legen die AP-Kosten fest.`,
    ],
    [`SO`, `Sozialstatus.`],
    [
      `TaW / TaP*`,
      `Talentwert / übrige Punkte nach einer gelungenen Talentprobe.`,
    ],
    [`TP`, `Trefferpunkte (Schaden).`],
    [`WS`, `Wundschwelle – ab so viel Schaden auf einmal entsteht eine Wunde.`],
    [
      `ZfW / ZfP*`,
      `Zauberfertigkeitswert / übrige Punkte nach einer Zauberprobe.`,
    ],
  ],
  Dp = [
    [`WdH`, `Wege der Helden`],
    [`WdS`, `Wege des Schwerts`],
    [`WdZ`, `Wege der Zauberei`],
    [`WdG`, `Wege der Götter`],
    [`LC`, `Liber Cantiones`],
    [`EG`, `Elementare Gewalten`],
    [`WdA`, `Wege der Alchimie`],
    [`WdE`, `Wege der Entdecker`],
    [`BRW`, `Basisregelwerk`],
  ];

var kp = `dsa41.farbschema`,
  farbModus = signal(
    (() => {
      try {
        let e = localStorage.getItem(kp);
        return e === `hell` || e === `dunkel` ? e : `system`;
      } catch {
        return `system`;
      }
    })(),
  );

var Mp =
    typeof matchMedia == `function`
      ? matchMedia(`(prefers-color-scheme: dark)`)
      : null,
  istDunkel = signal(
    farbModus.value === `dunkel` ||
      (farbModus.value === `system` && !!Mp?.matches),
  );

var ZUSATZ_SICHTEN = [
    [`ausr`, `Ausrüstung`],
    [`inv`, `Inventar`],
    [`zus`, `Zustände`],
    [`vn`, `Vor-/Nacht.`],
    [`sf`, `Sonderf.`],
    [`party`, `Party`],
    [`prot`, `Protokoll`],
  ],
  ZUSATZ_KOMPONENTEN = {
    ausr: `Ausrüstung`,
    inv: `Inventar & Geld`,
    zus: `Zustände & Reise`,
    vn: `Vor- und Nachteile`,
    sf: `Sonderfertigkeiten`,
    party: `Party`,
    prot: `Protokoll`,
  },
  Lp = `dsa41.reiter`;

var zusatzSichten = signal(zusatzSichtenLaden());
queueMicrotask(() => offeneSicht.subscribe((v) => { try { v === `ers` ? sessionStorage.setItem(`dsa41.sicht`, `ers`) : sessionStorage.removeItem(`dsa41.sicht`); } catch {} }));
// --- 1.16: untere Leiste frei sortier- und ausblendbar ---
var LEISTE_KEY = `dsa41.leiste.v2`,
  LEISTE_ALLE = [
    `tisch`,
    `kampf`,
    `tal`,
    `magie`,
    `spiel`,
    `held`,
    `inv`,
    `zus`,
    `vn`,
    `sf`,
    `einst`,
  ],
  LEISTE_STANDARD = [`tisch`, `kampf`, `tal`, `magie`, `spiel`],
  LEISTE_NAME = {
    tisch: `Status`,
    spiel: `Spieltisch`,
    kampf: `Kampf`,
    tal: `Talente`,
    magie: `Magie / Liturgien`,
    held: `Charakter`,
    notiz: `Notizen`,
    inv: `Inventar & Geld`,
    zus: `Zustände & Reise`,
    vn: `Vor- und Nachteile`,
    sf: `Sonderfertigkeiten`,
    einst: `Einstellungen`,
  };

var leiste = signal(leisteLaden());
// 1.22: Spielmodus / Bearbeitungsmodus
var bearbeitenModus = signal(localStorage.getItem(`dsa41.bearbeiten`) === `1`);





var REGEL_GRUPPEN = [
    [
      `Energie, Wunden und Erschöpfung`,
      [
        `AuKampf`,
        `NiedrigAU`,
        `NiedrigLE`,
        `Wunden`,
        `Zonen`,
        `LePPerm`,
        `Schmerz`,
        `Selbstbeh`,
        `Erschoepfung`,
        `Last`,
      ],
    ],
    [
      `Nahkampf`,
      [
        `TPKK`,
        `WM`,
        `DK`,
        `Ueberzahl`,
        `Glueck`,
        `BF`,
        `Ueberr`,
        `Umwandeln`,
        `Waffen`,
        `HoheINI`,
        `Abwarten`,
        `Taktik`,
        `PersWaffe`,
        `Stilwechsel`,
        `Bodenplan`,
      ],
    ],
    [`Fernkampf und Reiten`, [`FKOpt`, `Pferd`, `FKPferd`]],
    [
      `Magie, Karma und Lernen`,
      [`ZauberOpt`, `PrimSeg`, `Entrueck`, `Mitbeter`, `KaPTag`, `Lernen`],
    ],
    [`Fallen`, [`FallenZuschlag`]],
  ],
  regelStandard = (e) => e.an ?? !e.neu;




var offeneSicht = signal(Df ? `party` : (() => {
  // 1.94: nach dem Neuladen zurück in die Erschaffung, solange der aktive Held nicht fertig ist
  try {
    if (sessionStorage.getItem(`dsa41.sicht`) !== `ers`) return null;
    let l = JSON.parse(localStorage.getItem(`dsa41.helden.v1`) || `[]`), id = localStorage.getItem(`dsa41.aktiv`);
    l = Array.isArray(l) ? l : Object.values(l);
    let h = l.find((x) => x?.id === id) ?? l[0];
    return h && h.ers && !h.ers.fertig ? `ers` : null;
  } catch { return null; }
})()),
  sichtHistorie = !1,
  Xp = !1;
(effektAusfuehren(() => {
  let e = offeneSicht.value;
  e && !sichtHistorie
    ? (history.pushState(
        {
          seite: e,
        },
        ``,
      ),
      (sichtHistorie = !0))
    : !e &&
      sichtHistorie &&
      ((sichtHistorie = !1), Xp || stillZurueck(), (Xp = !1));
}),
  window.addEventListener(`popstate`, (ev) => {
    ev !== popWeg &&
      !Nr.length &&
      sichtHistorie &&
      offeneSicht.value &&
      ((popWeg = ev), (Xp = !0), (offeneSicht.value = null), window.scrollTo(0, 0));
  }));
var SICHT_NAMEN = {
    druck: `Druck`,
    ers: `Erschaffung`,
    inv: `Ausrüstung & Inventar`,
    zus: `Zustände & Reise`,
    vn: `Vor- und Nachteile & SF`,
    sf: `Vor- und Nachteile & SF`,
    opt: `Optionale Regeln`,
    prot: `Protokoll`,
    helden: `Helden`,
    party: `Party`,
    ansicht: `Ansicht & Farbschema`,
    konto: `Konto`,
    hilfe: `Hilfe & Begriffe`,
    fehler: `Fehlerprotokoll`,
    ausr: `Ausrüstung & Inventar`,
    begl: `Begleiter`,
  };


// 1.21: Notizen auf jeder Seite über einen schwebenden Knopf
var notizOffen = signal(!1);








// 1.148: eigene Symbole statt doppelt belegter
var ICON_ZUSTAND = jsx(`svg`, { class: `i`, viewBox: `0 0 24 24`, children: [jsx(`path`, { d: `M12 20.5C5 15.5 3 12 3 8.5A4.7 4.7 0 0 1 12 6.3a4.7 4.7 0 0 1 9 2.2c0 3.5-2 7-9 12zM5 12h4l1.5-2.5 2.5 5 1.5-2.5H19` })] }),
  ICON_KAEFER = jsx(`svg`, { class: `i`, viewBox: `0 0 24 24`, children: [jsx(`ellipse`, { cx: 12, cy: 14, rx: 5, ry: 6.5 }), jsx(`path`, { d: `M12 7.5v13M8.5 9a3.5 3.5 0 0 1 7 0M9 4.5l1.3 1.5M15 4.5L13.7 6M7 12L3.5 10M7 15H3M7.5 18L4 20.5M17 12l3.5-2M17 15h4M16.5 18l3.5 2.5` })] }),
  ICON_FEUERBALL = jsx(`svg`, { class: `i`, viewBox: `0 0 24 24`, children: [jsx(`circle`, { cx: 8, cy: 16, r: 5 }), jsx(`path`, { d: `M4.2 12.7C7 9 10 9.5 12 5c.5 2 .2 3 0 4 2.5-1 5-3.5 8.5-6.5C19 6 17.5 8.5 15.5 11c1.5-.2 2.5-.5 4-.5-3 2-4 5-7 8M6 17.5a2.5 2.5 0 0 0 2 1.3` })] }),
  ICON_FEDER = jsx(`svg`, { class: `i`, viewBox: `0 0 24 24`, children: jsx(`path`, { d: `M4 4h9M4 4v16h13v-6M7 9h4M7 13h2.5M21 3c-5 .5-8.5 4-9 9.5l-1.5 3.5M21 3c.3 5-2.5 8.5-8.2 9.5` }) }),
  ICON_PFOTE = jsx(Zeichen, { z: `🐾`, gross: !0 });
var SICHT_ICONS = {
  ers: ICON_FEDER,
  vn: Icon.liste,
  sf: Icon.stern,
  inv: Icon.tasche,
  begl: ICON_PFOTE,
  zus: ICON_ZUSTAND,
  party: Icon.gruppe,
  konto: Icon.wolke,
  helden: Icon.held,
  druck: Icon.drucker,
  hilfe: Icon.hilfe,
  fehler: ICON_KAEFER,
  ausr: Icon.schwert,
  opt: Icon.regler,
  ansicht: Icon.auge,
  prot: TISCH_CHRONIK,
};

var am = [`Spielabend`, `Person`, `Ort`, `Hinweis`, `Beute`, `Sonstiges`],
  om = () => new Date().toISOString().slice(0, 10),
  sm = (e) => {
    let t = e.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return t ? `${t[3]}.${t[2]}.${t[1]}` : e;
  },
  cm = () => Math.random().toString(36).slice(2, 10);






var NOTIZ_FARBEN = [
    [`Standard`, ``],
    [`Rot`, `#c62828`],
    [`Orange`, `#e65100`],
    [`Gold`, `#b8860b`],
    [`Grün`, `#2e7d32`],
    [`Blau`, `#1565c0`],
    [`Lila`, `#6a1b9a`],
    [`Grau`, `#757575`],
  ],
  NOTIZ_MARKER = [
    [`Keine Markierung`, ``],
    [`Gelb`, `#fff176`],
    [`Grün`, `#a5d6a7`],
    [`Blau`, `#90caf9`],
    [`Rosa`, `#f8bbd0`],
    [`Orange`, `#ffcc80`],
  ],
  NOTIZ_SCHRIFTEN = [
    [`Handschrift`, `"Segoe Print", "Bradley Hand", "Comic Neue", cursive`],
    [`Klar`, `Roboto, system-ui, sans-serif`],
    [`Buch`, `Georgia, "Noto Serif", serif`],
    [`Schreibmaschine`, `"Courier New", "Roboto Mono", monospace`],
    [`Schnörkel`, `"Dancing Script", "Brush Script MT", cursive`],
  ];



var NOTIZ_TAGS = new Set([`B`, `STRONG`, `I`, `EM`, `U`, `BR`, `DIV`, `P`, `SPAN`, `FONT`, `MARK`]);


var um = `dsa41.wuerfe`,
  dm = `dsa41.wurfleiste`,
  fm = 20;

var wurfVerlauf = signal(pm()),
  hm = signal(
    (() => {
      try {
        let e = localStorage.getItem(dm);
        // 1.168: „zu“ gibt es nicht mehr, der Wurf meldet sich immer kurz
        return e === `auf` ? e : `leiste`;
      } catch {
        return `leiste`;
      }
    })(),
  ),
  gm = (e) => {
    hm.value = e;
    try {
      localStorage.setItem(dm, e);
    } catch {}
  },
  _m = null;
effektAusfuehren(() => gegnerKern.gegnerWundenRegel(partyDaten.value?.regeln?.opt ? partyDaten.value.regeln.opt.Wunden !== !1 : aktHeld.value?.opt?.Wunden !== !1));
effektAusfuehren(() => {
  let e = letzterWurf.value,
    t = aktHeld.peek();
  if (!e || e === _m || !t) return;
  _m = e;
  let n = [
      {
        t: Date.now(),
        held: t.id,
        e,
      },
      ...wurfVerlauf.peek(),
    ],
    r = {};
  wurfVerlauf.value = n.filter((e) => (r[e.held] = (r[e.held] ?? 0) + 1) <= fm);
  try {
    localStorage.setItem(um, JSON.stringify(wurfVerlauf.value));
  } catch {}
});
var vm = computed(() =>
    wurfVerlauf.value.filter((e) => e.held === aktHeld.value?.id),
  ),
  // 1.164: Zeit des Wurfs, dessen Leiste sich schon zurückgezogen hat
  // ein alter Wurf klappt beim Start nicht mehr auf
  wurfRuht = signal(vm.value[0]?.t ?? 0),
  ym = computed(() => vm.value.length > 0 && hm.value !== `zu` && !(hm.value === `leiste` && wurfRuht.value === vm.value[0].t)),
  bm = (e) =>
    new Date(e).toLocaleTimeString(`de-DE`, {
      hour: `2-digit`,
      minute: `2-digit`,
    });

var Sm = {
    inv: Icon.tasche,
    zus: ICON_ZUSTAND,
    vn: Icon.liste,
    sf: Icon.stern,
    party: Icon.gruppe,
    prot: TISCH_CHRONIK,
  },
  Cm = localStorage.getItem(`dsa41.tab`),
  aktiverReiter = signal(Df || Cm === `mehr` ? `held` : Cm || `tisch`),
  Tm = (e) => {
    ((offeneSicht.value = null),
      (aktiverReiter.value = e),
      (() => { try { localStorage.setItem(`dsa41.tab`, e); } catch {} })(),
      window.scrollTo(0, 0));
  };


// 1.164: Was hinter einem Menüpunkt steckt
const SICHT_WAS = {
  held: `Werte, Vorteile, Sonderfertigkeiten, AP`,
  ausr: `Waffen, Rüstung, Gegenstände, Geld`,
  zus: `Erholung, Wetter, Gefahren, Krankheiten`,
  notiz: `Reisetagebuch`,
  tisch: `Energien, Wunden, Schnellproben`,
  kampf: `Angriff, Abwehr, Kampfrunde`,
  tal: `Talente würfeln und steigern`,
  magie: `Zauber, Rituale, Liturgien`,
  spiel: `Deine Runde live`,
  kalender: `Aventurisches Datum und Feiertage`,
  protokoll: `Was in der Sitzung passiert ist`,
  schirm: `Tabellen zum Nachschlagen`,
  wuerfe: `Würfe der Runde und Statistik`,
};
// --- 1.43: App-Modus (Spieler / Meister), Meister-Notizen, neue Startseite ---
var appModus = signal(
    (() => {
      try {
        return localStorage.getItem(`dsa41.modus`) || ``;
      } catch {
        return ``;
      }
    })(),
  ),
  meisterNotiz = signal(
    (() => {
      try {
        return JSON.parse(localStorage.getItem(`dsa41.meisternotizen`) || `{}`);
      } catch {
        return {};
      }
    })(),
  ),
  meisterSicht = signal(`tisch`),
  meisterMenue = signal(!1),
  meisterTief = !1,
  // 1.164: Bereiche des Meistertischs, die am Handy unter „Mehr“ liegen; zurück geht es zum letzten Hauptbereich
  NEBEN_REITER = [`kalender`, `chronik`, `protokoll`, `schirm`, `wuerfe`],
  tischHaupt = `kampf`,
  meisterZurueck = !1;
// 1.157: Zurück-Taste im Meister-Modus führt aus den Unterseiten zurück statt aus der App
effektAusfuehren(() => {
  let neben = NEBEN_REITER.includes(tischReiter.value);
  neben || (tischHaupt = tischReiter.value || tischHaupt);
  let tief = appModus.value === `meister` && (meisterSicht.value === `tisch` ? neben && innerWidth < 940 : meisterSicht.value !== `setup`);
  tief && !meisterTief
    ? (history.pushState({ meister: meisterSicht.value }, ``), (meisterTief = !0))
    : !tief && meisterTief && ((meisterTief = !1), meisterZurueck || history.back(), (meisterZurueck = !1));
});
window.addEventListener(`popstate`, () => {
  if (Nr.length || !meisterTief || appModus.value !== `meister`) return;
  if ([`konto`, `hilfe`, `fehler`].includes(meisterSicht.value)) return ((meisterTief = !1), (meisterSicht.value = `einst`));
  meisterZurueck = !0;
  meisterSicht.value === `tisch` ? (tischReiter.value = tischHaupt) : (meisterSicht.value = `tisch`);
  window.scrollTo(0, 0);
});

const tischHauptReiter = () => tischHaupt;
function modusSetzen(m) {
  appModus.value = m;
  try {
    localStorage.setItem(`dsa41.modus`, m);
  } catch {}
  offeneSicht.value = null;
  if (m === `meister`) {
    let p = partyListe.value.find((e) => e.rolle === `meister`) ?? null;
    lfAktiv(p);
    meisterSicht.value = p ? `tisch` : `setup`;
  } else {
    _letzterHeldParty = void 0;
    setTimeout(partyHeldFolgen, 0);
  }
  window.scrollTo(0, 0);
}
// 1.44: Kamin-Hintergrund (Video, bei „Bewegung reduzieren“ als Standbild)
// 1.128: Reste der entfernten 3D-Würfel (1.111) aufräumen
try {
  localStorage.removeItem(`dsa41.wuerfel3d`);
  localStorage.removeItem(`dsa41.zusehen`);
} catch {}
var hintergrundAn = signal(
    (() => {
      try {
        return localStorage.getItem(`dsa41.hintergrund`) !== `aus`;
      } catch {
        return !0;
      }
    })(),
  ),
  hintergrundSetzen = (v) => {
    hintergrundAn.value = v;
    try {
      localStorage.setItem(`dsa41.hintergrund`, v ? `an` : `aus`);
    } catch {}
  };









var EINRICHT_SCHRITTE = [`Online-Speicher`, `Anmelden`, `Party gründen`, `Spieler einladen`, `Fertig`];




var meisterProfilOffen = signal(!1);
var MEISTER_PORTRAIT = `portraits/meister.webp`;



var heldLoeschenId = signal(null);

// --- 1.53: Komfort am Spieltisch ---
var erholungGlobal = signal(null),
  // 1.125: Fenster „Fallen“ (such | ent)
  fallenOffen = signal(null),
  // 1.64: Nachtruhe, die der Meister angesetzt hat (Auftrag bleibt bis zum Würfeln bestehen)
  nachtAuftrag = signal(null);






var UEBERGABE_ZEICHEN = `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`;



var _uebergabeCode = new URLSearchParams(location.search).get(`held`);
function UebergabeAutomatisch() {
  useEffect(() => {
    if (!_uebergabeCode) return;
    let c = _uebergabeCode;
    _uebergabeCode = null;
    history.replaceState(null, ``, location.pathname);
    let t = setTimeout(
      () =>
        heldEmpfangen(c)
          .then((h) => zeigeMeldung(`${h.name || `Held`} übernommen`, !1))
          .catch((e) => zeigeMeldung(e.message, !1)),
      1200,
    );
    return () => clearTimeout(t);
  }, []);
  return null;
}

// --- 1.54: Sitzungs-Protokoll ---
var sitzungsSchluessel = (code) => `dsa41.sitzung.${code}`;
var sitzungsLog = signal([]);


var _rastGesehen = new Set();



// --- 1.54: Szenen-Klänge (im Browser erzeugt + eigene Dateien) ---
var klangAktiv = signal({}),
  klangLaut = signal(
    (() => {
      try {
        return JSON.parse(localStorage.getItem(`dsa41.klanglaut`) || `{}`);
      } catch {
        return {};
      }
    })(),
  ),
  klangDateien = signal([]),
  klangDateiSpielt = signal({});
var KLANG = { ctx: null, master: null, rausch: {}, laeufe: {}, audios: {} };










var KLANG_PUFFER = {};


var KLANG_SZENEN = [
  klangDateiSzene(`feuer`, `Lagerfeuer`, `klaenge/feuer.mp3`),
  klangDateiSzene(`regen`, `Regen`, `klaenge/regen.mp3`),
  klangDateiSzene(`wind`, `Wind`, `klaenge/wind.mp3`),
  klangDateiSzene(`taverne`, `Taverne`, `klaenge/taverne.mp3`),
  klangDateiSzene(`dorf`, `Dorf / Stadt`, `klaenge/dorf.mp3`),
  klangDateiSzene(`kriegstrommeln`, `Kriegstrommeln`, `klaenge/kriegstrommeln.mp3`),
  {
    id: `trommeln`,
    name: `Tuzak tu Tuzak`,
    start(out) {
      let muster = [1, 0, 2, 0, 1, 1, 2, 0],
        i = 0,
        id = setInterval(() => {
          let m = muster[i++ % muster.length];
          m && klangTrommel(out, m === 1 ? 70 : 105, m === 1 ? 0.9 : 0.6);
        }, 312);
      return () => clearInterval(id);
    },
  },
  klangDateiSzene(`kampf`, `Kampf`, `klaenge/kampf.mp3`),
  klangDateiSzene(`hoehle`, `Höhle`, `klaenge/hoehle.mp3`),
];


var klangPause = signal(!1);


var klangDb = () =>
  new Promise((ok, fehl) => {
    let r = indexedDB.open(`herdfeuer-klaenge`, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(`dateien`, { keyPath: `id` });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fehl(r.error);
  });





























// --- 1.56: Meister-Schlüssel – Meisterrechte auf weitere Geräte übertragen ---
var meisterRecht = signal(null); 






function SeitenInhalt({ h }) {
  return jsx(Fragment, {
    children: [
      h === `tisch` && jsx(`div`, { class: `karten-raster`, children: jsx(StatusSeite, {}) }),
      h === `kampf` && jsx(KampfSeite, {}),
      h === `held` && jsx(il, {}),
      h === `tal` && jsx(Sl, {}),
      h === `magie` && jsx(Fragment, { children: [jsx(SchnellMagie, {}), jsx(Cl, {})] }),
      h === `notiz` && jsx(NotizSeite, {}),
      h === `spiel` && jsx(Spieltisch, {}),
      h === `einst` && jsx(Einstellungen, {}),
    ],
  });
}
/** 1.164: Bereiche aus „Mehr“ (Charakter, Einstellungen …) sind eine Ebene tiefer: Zurück-Taste und Pfeil führen dorthin, wo man vorher war. */
function useTiefe(tief, zurueck) {
  let f = useRef(null);
  f.current = zurueck;
  useEffect(() => {
    if (!tief) return;
    let raus = !1,
      h = (ev) => { ev === popWeg || Nr.length || offeneSicht.value || raus || stillerPop() || ((popWeg = ev), (raus = !0), f.current()); };
    history.pushState({ bereich: !0 }, ``);
    window.addEventListener(`popstate`, h);
    return () => { window.removeEventListener(`popstate`, h); raus || stillZurueck(); };
  }, [tief]);
}
var zahlKurz = (x) => Number(x || 0).toLocaleString(`de-DE`);
function HauptApp() {
  let breit = useBreit(940);
  let [e, t] = useState(!1),
    n = aktHeld.value,
    [r, i] = useState(!1),
    [a, o] = useState(!1),
    s = useRef(null),
    vorher = useRef(`tisch`),
    tiefF = n && n.ers.fertig && !breit && !leiste.value.some((x) => x.an && x.k === aktiverReiter.value);
  useTiefe(!!tiefF, () => (Tm(vorher.current), window.scrollTo(0, 0)));
  n && !tiefF && (vorher.current = aktiverReiter.value);
  if (
    (useEffect(() => {
      s.current?.querySelector(`button.on`)?.scrollIntoView({
        inline: `nearest`,
        block: `nearest`,
      });
    }, [aktiverReiter.value, offeneSicht.value]),
    !n)
  )
    return jsx(StartSeite, {});
  let c = heldWerte.value,
    // ab 940 px steht „Mehr“ immer oben, die untere Leiste entfällt auf allen Seiten
    oben = breit && n.ers.fertig,
    l = ausgeblendeteBereiche(n, c).includes(`magie`),
    u =
      (c.kapMax > 0 || Object.keys(n.liturgien).length > 0) &&
      c.aspMax <= 0 &&
      Object.keys(n.zauber).length === 0,
    d = hf.value.length,
    f = c.wunden || 0,
    p = {
      held: d ? String(d) : n.ers.fertig ? `` : `!`,
      kampf: f ? String(f) : ``,
    },
    _haupt = {
      tisch: [`tisch`, `Status`, Icon.wuerfel],
      spiel: [`spiel`, `Spieltisch`, Icon.flamme],
      kampf: [`kampf`, `Kampf`, Icon.schwert],
      tal: [`tal`, `Talente`, Icon.buch],
      magie: [`magie`, u ? `Liturgien` : `Magie`, u ? Icon.sonne : ICON_FEUERBALL],
      held: [`held`, `Charakter`, Icon.held],
      notiz: [`notiz`, `Notizen`, Icon.notiz],
      einst: [`einst`, `Einstellungen`, Icon.regler],
    },
    m = leiste.value
      .map((e) => _haupt[e.k])
      .filter((e) => e && (e[0] !== `magie` || !l)),
    h = aktiverReiter.value === `magie` && l ? `tisch` : aktiverReiter.value,
    _sicht = leiste.value.filter((e) => e.an && (e.k !== `magie` || !l)),
    mBar = _sicht.filter((e) => _haupt[e.k]).map((e) => _haupt[e.k]),
    g = ZUSATZ_SICHTEN.filter(([e]) => zusatzSichten.value.includes(e));
  return jsx(Fragment, {
    children: [
      jsx(`header`, {
        class: `topbar`,
        children: [
          jsx(AvatarMitStatus, {
            bild: n.bild || heldPortrait(n, c),
            name: n.name,
            groesse: 36,
            label: `Held wechseln`,
            onClick: () => i(!0),
          }),
          jsx(`button`, {
            class: `held-btn`,
            onClick: () => i(!0),
            "aria-label": `Held wechseln`,
            children: [
              jsx(`h1`, {
                children: [
                  n.name || `Unbenannt`,
                  ` `,
                  jsx(`span`, { class: `pf auf`, "aria-hidden": `true`, children: Icon.pfeil }),
                ],
              }),
              jsx(`span`, {
                class: `sub`,
                children: n.ers.fertig
                  ? [
                      [n.rasse, n.profession].filter(Boolean).join(` · `),
                    ]
                  : [n.rasse, n.profession].filter(Boolean).join(` · `) || `in Erschaffung`,
              }),
            ],
          }),
          jsx(`div`, {
            class: `kopf-knoepfe`,
            children: [
              jsx(WurfKopfKnopf, {}),
              offeneSicht.value !== `ers` && jsx(KopfKnopf, { text: `Notizen`, label: `Notizen öffnen`, bild: Icon.notiz, onClick: () => (notizOffen.value = !0) }),
              jsx(`button`, {
                class:
                  `icon-btn kopf-sicher` + (sicherungStand.value ? `` : ` aus`),
                "aria-label": sicherungStand.value
                  ? `Gesichert um ${new Date(sicherungStand.value).toLocaleTimeString(`de-DE`, { hour: `2-digit`, minute: `2-digit` })} – Sicherungen anzeigen`
                  : `Noch nicht gesichert – Sicherungen anzeigen`,
                title: sicherungStand.value
                  ? `gesichert ${new Date(sicherungStand.value).toLocaleTimeString(`de-DE`, { hour: `2-digit`, minute: `2-digit` })}`
                  : `noch nicht gesichert`,
                onClick: () => {
                  ((offeneSicht.value = `helden`), window.scrollTo(0, 0));
                },
                children: [
                  jsx(`svg`, {
                    class: `i`,
                    viewBox: `0 0 24 24`,
                    children: [
                      jsx(`path`, {
                        d: `M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z`,
                      }),
                      jsx(`path`, { d: `M8.5 12l2.5 2.5 4.5-5` }),
                    ],
                  }),
                  jsx(`span`, { class: `kopf-lbl`, children: sicherungStand.value ? `Gesichert` : `Sichern` }),
                ],
              }),
              offeneSicht.value !== `ers` && jsx(`button`, { class: `icon-btn kopf-mehr` + (!oben && (offeneSicht.value ? !_sicht.some((x) => x.k === offeneSicht.value) : !_sicht.some((x) => x.k === h)) ? ` offen` : ``), "aria-label": `Mehr: alle weiteren Bereiche${d ? `, ${d === 1 ? `1 Belohnung` : `${d} Belohnungen`}` : n.ers.fertig ? `` : `, Erschaffung offen`}`, onClick: () => o(!0), children: [Icon.burger, (d > 0 || !n.ers.fertig) && jsx(`span`, { class: `badge`, "aria-hidden": `true`, children: d || `!` }), jsx(`span`, { class: `kopf-lbl`, children: `Mehr` })] }),
            ],
          }),
        ],
      }),
      jsx(Schublade, {
        open: a,
        onClose: () => o(!1),
        tabs: oben && offeneSicht.value ? m : m.filter((x) => !mBar.some((y) => y[0] === x[0])),
        aktTab: h,
        belohnungen: d,
        aktSicht: offeneSicht.value,
        zuTab: (e) => Tm(e),
        zuSicht: (e) => {
          ((offeneSicht.value = e), window.scrollTo(0, 0));
        },
      }),
      jsx(Yc, {
        open: e,
        onClose: () => t(!1),
      }),
      jsx(`main`, {
        class: (ym.value ? `mit-leiste` : ``) + (offeneSicht.value === `ers` ? ` im-assistent` : ``),
        children: [
          jsx(Rf, {
            onOeffnen: () => {
              offeneSicht.value = `party`;
            },
          }),
          jsx(BildBubble, {}),
          jsx(MeisterPost, {}),
          // 1.151: alle Abfragen im Kampf an einer Stelle, die beim Scrollen oben bleibt
          jsx(KampfAbfragen, {}),
          jsx(KartenEntfernung, {}),
          jsx(ErledigtWache, {}),
          jsx(KalenderWache, {}),
          jsx(GeraetWache, {}),
          jsx(StartWahl, {}),
          !n.ers.fertig &&
            offeneSicht.value !== `ers` &&
            !istMeister.value &&
            jsx(Dm, {
              onWeiter: () => {
                offeneSicht.value = `ers`;
              },
            }),
          offeneSicht.value && !(breit && n.ers.fertig && m.length > 1 && [`ausr`, `inv`, `vn`, `sf`, `zus`].includes(offeneSicht.value))
            ? jsx(ZusatzSicht, {})
            : jsx(Fragment, {
                children: breit && n.ers.fertig && m.length > 1
                  ? jsx(ZweiSpalten, {
                      // 1.143: am Laptop zwei Bereiche nebeneinander wie beim Meister
                      schluessel: `dsa41.spieler.spalten`,
                      art: `spieler`,
                      tabs: m,
                      links: h,
                      // 1.167: am breiten Bildschirm drei Spalten; ohne Party steht rechts der Charakter statt des leeren Spieltischs
                      standard: [`tisch`, `kampf`, partySitzung.value ? `spiel` : `held`],
                      setLinks: (x) => (x !== h || offeneSicht.value) && Tm(x),
                      leiste: (seite, t, waehle) => jsx(`div`, { class: `tisch-reiter`, role: `tablist`, children: m.filter(([k]) => k !== `einst` || t === k).map(([k, l, ic]) => jsx(`button`, { role: `tab`, class: t === k ? `on` : ``, "aria-selected": t === k, title: l, onClick: () => waehle(k), children: [ic, jsx(`span`, { children: l })] }, k)) }),
                      // 1.157: Ausrüstung, Vor-/Nachteile und Zustände öffnen in der linken Spalte
                      inhalt: (t, seite) => (seite === `links` && offeneSicht.value ? jsx(ZusatzSicht, {}, `zusatz`) : jsx(SeitenInhalt, { h: t }, t)),
                    })
                  : jsx(Fragment, {
                      children: [
                        // Bereiche aus „Mehr“ haben denselben Kopf wie alle Unterseiten
                        !mBar.some((x) => x[0] === h) && _haupt[h] && jsx(SeitenKopf, { titel: _haupt[h][1], zurueck: () => Tm(mBar.some((x) => x[0] === vorher.current) ? vorher.current : (mBar[0]?.[0] ?? `tisch`)) }),
                        jsx(SeitenInhalt, { h }),
                      ],
                    }),
              }),
          !(breit && n.ers.fertig && m.length > 1 && !(offeneSicht.value && ![`ausr`, `inv`, `vn`, `sf`, `zus`].includes(offeneSicht.value))) && jsx(nm, {}),
        ],
      }),
      jsx(xm, {}),
      jsx(KampfrundenAbgleich, {}),
      jsx(BegleiterIniWache, {}),
      jsx(BegleiterWurf, {}),
      jsx(`nav`, {
        class: `bottom` + (geteilt.value || oben ? ` weg` : ``) + (_sicht.length > 6 ? ` viele` : ``) + (offeneSicht.value === `ers` ? ` im-assistent` : ``),
        ref: s,
        children: [
          ..._sicht.map((_x) =>
            _haupt[_x.k]
              ? (([e, t, n]) =>
                  jsx(
                    `button`,
                    {
                      class: h === e && !offeneSicht.value ? `on` : ``,
                      "aria-current":
                        h === e && !offeneSicht.value ? `page` : void 0,
                      onClick: () => Tm(e),
                      children: [
                        jsx(`span`, {
                          class: `ic`,
                          children: [
                            n,
                            p[e] &&
                              jsx(`span`, {
                                class: `badge`,
                                "aria-label":
                                  e === `kampf`
                                    ? p[e] === `1` ? `1 Wunde` : `${p[e]} Wunden`
                                    : e === `held` && d
                                      ? `${d} Belohnungen`
                                      : `Erschaffung offen`,
                                children: p[e],
                              }),
                          ],
                        }),
                        t,
                      ],
                    },
                    e,
                  ))(_haupt[_x.k])
              : ZUSATZ_KOMPONENTEN[_x.k]
                ? (([e, t]) =>
                    jsx(
                      `button`,
                      {
                        class: offeneSicht.value === e ? `on` : ``,
                        "aria-current":
                          offeneSicht.value === e ? `page` : void 0,
                        onClick: () => {
                          ((offeneSicht.value = e), window.scrollTo(0, 0));
                        },
                        children: [
                          jsx(`span`, {
                            class: `ic`,
                            children: [
                              Sm[e],
                              e === `party` &&
                                d > 0 &&
                                jsx(`span`, {
                                  class: `badge`,
                                  "aria-label": `${d} Belohnungen`,
                                  children: d,
                                }),
                            ],
                          }),
                          t,
                        ],
                      },
                      e,
                    ))([_x.k, ZUSATZ_SICHTEN.find(([e]) => e === _x.k)[1]])
                : null,
          ),
        ],
      }),
      jsx(NotizKnopf, {}),
      jsx(HeldLoeschenDialog, {}),
      jsx(Eo, {}),
      jsx(RegelnAbgleich, {}),
      jsx(yo, {}),
      jsx(hc, {}),
      jsx(po, {}),
      meldungAktuell.value &&
        jsx(
          `div`,
          {
            class: `meldung ` + (meldungAktuell.value.art || `info`),
            children: [
              jsx(`span`, {
                children: mz(meldungAktuell.value.text),
              }),
              meldungAktuell.value.undo &&
                jsx(`button`, {
                  onClick: () => { let u = meldungAktuell.value?.undo; typeof u === `function` ? (u(), (meldungAktuell.value = null)) : xr(); },
                  children: `Rückgängig`,
                }),
              jsx(`button`, {
                "aria-label": `schließen`,
                onClick: () => {
                  meldungAktuell.value = null;
                },
                children: mz(`✕`),
              }),
            ],
          },
          meldungAktuell.value.id,
        ),
      jsx(Sheet, {
        art: `unter-name`,
        open: r,
        onClose: () => i(!1),
        children: [
          jsx(`div`, { class: `list`, style: `margin-bottom:14px`, children: jsx(KontoZeile, { onOeffnen: () => (sheetSchliessen(), (offeneSicht.value = `konto`), window.scrollTo(0, 0)) }) }),
          jsx(`h3`, {
            children: `Held wählen`,
          }),
          jsx(`div`, {
            class: `list`,
            style: `margin-top:10px`,
            children: alleHelden.value.map((e) =>
              jsx(`div`, { class: `held-wahl-zeile`, children: [
              jsx(
                `button`,
                {
                  class: `item grow`,
                  onClick: () => {
                    (pr(e.id), sheetSchliessen());
                  },
                  children: [
                    jsx(`div`, {
                      class: `grow`,
                      children: [
                        jsx(`div`, {
                          class: `t`,
                          children: e.name || `Unbenannt`,
                        }),
                        jsx(`div`, {
                          class: `s`,
                          children: [e.rasse, kulturName(e), professionName(e)]
                            .filter(Boolean)
                            .join(` · `),
                        }),
                      ],
                    }),
                    e.id === n.id &&
                      jsx(`span`, {
                        children: mz(`✓`),
                      }),
                  ],
                },
              ),
              jsx(`button`, { class: `icon-btn held-weg`, "aria-label": `${e.name || `Held`} löschen`, title: `Held löschen`, onClick: () => (sheetSchliessen(), setTimeout(() => (heldLoeschenId.value = e.id), 60)), children: mz(`🗑`) }),
              ] }, e.id),
            ),
          }),
          jsx(`button`, {
            class: `btn block`,
            style: `margin-top:14px`,
            onClick: () => {
              (sheetSchliessen(), setTimeout(heldStarten, 50));
            },
            children: `Neuen Helden anlegen`,
          }),
        ],
      }),
    ],
  });
}
var km = `false`,
  Am = `false`,
  jm = km === `true`,
  Mm = Am === `true`;
function Nm(e = {}) {
  let {
      immediate: t = !1,
      onNeedReload: n,
      onNeedRefresh: r,
      onOfflineReady: i,
      onRegistered: a,
      onRegisteredSW: o,
      onRegisterError: s,
    } = e,
    c,
    l,
    u,
    d = async (e = !0) => {
      (await l, jm || u?.());
    };
  async function f() {
    if (`serviceWorker` in navigator) {
      if (
        ((c = await xd(
          async () => {
            let { Workbox: e } = await import(
              `./workbox-window.prod.es5-Bd17z0YL.js`
            );
            return {
              Workbox: e,
            };
          },
          [],
          import.meta.url,
        )
          .then(
            ({ Workbox: e }) =>
              new e(`./sw.js`, {
                scope: `./`,
                type: `classic`,
              }),
          )
          .catch((e) => {
            s?.(e);
          })),
        !c)
      )
        return;
      if (
        ((u = () => {
          c?.messageSkipWaiting();
        }),
        !Mm)
      ) {
        if (jm)
          (c.addEventListener(`activated`, (e) => {
            (e.isUpdate || e.isExternal) &&
              (n ? n() : window.location.reload());
          }),
            c.addEventListener(`installed`, (e) => {
              e.isUpdate || i?.();
            }));
        else {
          let e = !1,
            t = () => {
              ((e = !0),
                c?.addEventListener(`controlling`, (e) => {
                  e.isUpdate && (n ? n() : window.location.reload());
                }),
                r?.());
            };
          (c.addEventListener(`installed`, (n) => {
            n.isUpdate === void 0
              ? n.isExternal === void 0
                ? !e && i?.()
                : n.isExternal
                  ? t()
                  : !e && i?.()
              : n.isUpdate || i?.();
          }),
            c.addEventListener(`waiting`, t));
        }
      }
      c.register({
        immediate: t,
      })
        .then((e) => {
          o ? o(`./sw.js`, e) : a?.(e);
        })
        .catch((e) => {
          s?.(e);
        });
    }
  }
  return ((l = f()), d);
}
var Pm = signal(!1),
  Fm = null,
  // 1.59: Neuerungen (public/neuerungen.json) im Update-Hinweis und einmal nach dem Update
  neuerungenNeu = signal(null),
  neuerungenSeit = signal(null),
  NEU_GESEHEN = `dsa41.version.gesehen`,
  NEU_VORAB = `dsa41.version.vorab`,
  // 1.99: nur wer die Liste im Hinweis wirklich vor sich hatte (Knopf gedrückt), bekommt nach dem Update kein zweites Fenster
  NEU_GELESEN = `dsa41.version.vorabGelesen`,
  neuigkeitenOffen = signal(!1),
  swRegistrierung = null;
function neuVorabMerken() {
  let l = neuerungenNeu.value;
  if (!l?.length) return;
  try {
    localStorage.setItem(NEU_VORAB, l[0].v), localStorage.setItem(NEU_GELESEN, l[0].v);
  } catch {}
}
function jetztAktualisieren(gelesen = !0) {
  (gelesen === !0 && neuVorabMerken(), (Pm.value = !1), (neuigkeitenOffen.value = !1), Fm ? Fm(!0) : location.reload());
}
function versionVergleich(a, b) {
  let x = String(a).split(`.`).map(Number),
    y = String(b).split(`.`).map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0);
  return 0;
}
async function neuerungenLaden() {
  let r = await fetch(`./neuerungen.json?t=${Date.now()}`, { cache: `no-store` });
  if (!r.ok) throw Error(`neuerungen.json ${r.status}`);
  let l = await r.json();
  return Array.isArray(l) ? l.filter((e) => e && e.v && Array.isArray(e.p)) : [];
}
function neuerungenNachUpdate() {
  let g = null;
  try {
    g = localStorage.getItem(NEU_GESEHEN);
    localStorage.setItem(NEU_GESEHEN, __APP_VERSION__);
  } catch {}
  // 1.60: Bestehende Nutzer ohne Merker (Update von vor 1.59) bekommen die Neuerungen der aktuellen Version;
  // ganz neue Nutzer (keine Helden, kein Modus) keine Liste
  if (!g) {
    let alt = !1;
    try {
      alt = !!localStorage.getItem(`dsa41.modus`) || (JSON.parse(localStorage.getItem(`dsa41.helden.v1`) || `[]`) || []).length > 0;
    } catch {}
    if (!alt) return;
    g = `1.58.0`;
  }
  if (versionVergleich(g, __APP_VERSION__) >= 0) return;
  // 1.62: Wer die Liste schon im Update-Hinweis gesehen hat, bekommt kein zweites Fenster
  let vorab = null;
  try {
    vorab = localStorage.getItem(NEU_GELESEN);
    localStorage.removeItem(NEU_VORAB), localStorage.removeItem(NEU_GELESEN);
  } catch {}
  if (vorab && versionVergleich(vorab, __APP_VERSION__) >= 0) return;
  neuerungenLaden()
    .then((l) => {
      let n = l.filter((e) => versionVergleich(e.v, g) > 0 && versionVergleich(e.v, __APP_VERSION__) <= 0);
      n.length && (neuerungenSeit.value = n);
    })
    .catch(() => {});
}
// 1.61: Stichpunkte mit Art. Format bleibt Text („Neu: …“), damit ältere App-Versionen ihn weiter lesen können.
var NEU_ARTEN = { Neu: `neu`, Verbessert: `besser`, Behoben: `fix` };
function neuPunkt(p) {
  let m = /^(Neu|Verbessert|Behoben):\s*/.exec(p);
  return m ? [m[1], p.slice(m[0].length)] : [`Neu`, p];
}
function NeuPunkte({ p }) {
  return jsx(`ul`, {
    class: `neu-punkte`,
    children: p.map((x, i) => {
      let [art, text] = neuPunkt(x);
      return jsx(`li`, { children: [jsx(`span`, { class: `neu-art ` + NEU_ARTEN[art], children: art }), jsx(`span`, { children: text })] }, i);
    }),
  });
}
function NeuerungenListe({ liste }) {
  let [erste, ...rest] = liste.slice(0, 6);
  if (!erste) return null;
  return jsx(`div`, {
    class: `neuerungen`,
    children: [
      jsx(NeuPunkte, { p: erste.p }),
      rest.length > 0 &&
        jsx(`details`, {
          class: `neu-aelter`,
          children: [
            jsx(`summary`, { children: rest.length === 1 ? `Auch neu seit deiner Version: ${rest[0].v}` : `Auch neu seit deiner Version: ${rest.length} weitere Updates` }),
            rest.map((e) => jsx(`div`, { class: `neu-block`, children: [jsx(`div`, { class: `neu-version`, children: [`Version `, e.v] }), jsx(NeuPunkte, { p: e.p })] }, e.v)),
          ],
        }),
    ],
  });
}
function neuZahl(l) {
  let n = l?.[0]?.p?.length ?? 0;
  return n === 1 ? `1 Änderung` : `${n} Änderungen`;
}
function NeuKopf({ titel, liste }) {
  return jsx(`div`, {
    class: `neu-kopf`,
    children: [
      jsx(`img`, { src: `icon.svg`, alt: ``, width: 36, height: 36 }),
      jsx(`div`, { children: [jsx(`div`, { class: `neu-titel`, children: titel }), liste && jsx(`div`, { class: `neu-unter`, children: neuZahl(liste) })] }),
    ],
  });
}
// 1.62: jederzeit erreichbar: aktuelle Version, Update suchen/installieren, alle Änderungen
function NeuigkeitenSheet() {
  let offen = neuigkeitenOffen.value,
    [liste, setListe] = useState(null),
    [pruef, setPruef] = useState(``),
    neu = Pm.value ? neuerungenNeu.value : null;
  useEffect(() => {
    offen && !liste && neuerungenLaden().then(setListe).catch(() => setListe([]));
  }, [offen]);
  let suchen = async () => {
    setPruef(`suche`);
    try {
      await swRegistrierung?.update();
    } catch {}
    setTimeout(() => setPruef(Pm.value ? `` : navigator.onLine ? `aktuell` : `offline`), 2500);
  };
  let installiert = (liste ?? []).filter((e) => versionVergleich(e.v, __APP_VERSION__) <= 0);
  return jsx(Sheet, {
    open: offen,
    onClose: () => (neuigkeitenOffen.value = !1),
    children:
      offen &&
      jsx(`div`, {
        class: `neu-blatt`,
        children: [
          jsx(NeuKopf, { titel: `Neuigkeiten & Updates`, liste: null }),
          jsx(`div`, {
            class: `neu-status` + (Pm.value ? ` bereit` : ``),
            children: Pm.value
              ? [
                  jsx(`div`, { class: `grow`, children: [jsx(`b`, { children: neu ? `Version ${neu[0].v} ist bereit` : `Eine neue Version ist bereit` }), jsx(`div`, { class: `small muted`, children: [`Installiert: `, __APP_VERSION__] })] }),
                  jsx(`button`, { class: `btn`, onClick: () => jetztAktualisieren(), children: `Jetzt aktualisieren` }),
                ]
              : [
                  jsx(`div`, {
                    class: `grow`,
                    children: [
                      jsx(`b`, { children: [`Version `, __APP_VERSION__] }),
                      jsx(`div`, { class: `small muted`, children: pruef === `aktuell` ? `Das ist die neueste Version.` : pruef === `offline` ? `Keine Internetverbindung – später noch einmal suchen.` : pruef === `suche` ? `Suche nach Updates …` : `Updates kommen automatisch; du kannst auch selbst suchen.` }),
                    ],
                  }),
                  jsx(`button`, { class: `btn ton`, disabled: pruef === `suche`, onClick: suchen, children: `Nach Updates suchen` }),
                ],
          }),
          jsx(`div`, {
            class: `neu-scroll`,
            children: [
              neu && jsx(`div`, { class: `neu-block`, children: [jsx(`div`, { class: `neu-version`, children: `Kommt mit dem Update` }), neu.map((e) => jsx(NeuPunkte, { p: e.p }, e.v))] }),
              liste === null
                ? jsx(`div`, { class: `small muted`, children: `Lade Änderungen …` })
                : installiert.length === 0
                  ? jsx(`div`, { class: `small muted`, children: `Die Änderungsliste ist gerade nicht erreichbar.` })
                  : installiert.slice(0, 12).map((e) => jsx(`div`, { class: `neu-block`, children: [jsx(`div`, { class: `neu-version`, children: [`Version `, e.v, e.v === __APP_VERSION__ ? ` (installiert)` : ``] }), jsx(NeuPunkte, { p: e.p })] }, e.v)),
            ],
          }),
          jsx(`button`, { class: `btn txt block`, style: `margin-top:10px`, onClick: sheetSchliessen, children: `Schließen` }),
        ],
      }),
  });
}
var ICON_NEU = jsx(`svg`, { class: `i`, viewBox: `0 0 24 24`, children: [jsx(`path`, { d: `M12 3l1.8 4.6L18.5 9l-4.7 1.5L12 15l-1.8-4.5L5.5 9l4.7-1.4zM18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8zM6 15l.6 1.4L8 17l-1.4.6L6 19l-.6-1.4L4 17l1.4-.6z` })] });
// 1.88: gemeinsames Menügerüst für Spieler und Meister
// Darstellung (Farbschema + Kamin) – in „Ansicht & Farbschema“ (Spieler) und in den Meister-Einstellungen
function DarstellungKarte() {
  return jsx(`div`, {
    class: `card`,
    children: [
      jsx(`b`, { children: [`Farbschema`, jsx(InfoI, { text: `Dunkel schont die Augen am abendlichen Spieltisch. „System“ folgt der Einstellung des Geräts. Gilt für alle Helden auf diesem Gerät.` })] }),
      jsx(G, { value: farbModus.value, options: [[`hell`, `Hell`], [`dunkel`, `Dunkel`], [`system`, `System`]], onChange: (e) => farbschemaSetzen(e) }),
      jsx(Wl, { t: `Kamin im Hintergrund`, s: `Flackerndes Kaminfeuer hinter den Karten`, children: jsx(SchalterFeld, { checked: hintergrundAn.value, onChange: hintergrundSetzen, label: `Kamin im Hintergrund` }) }),
    ],
  });
}
// Punkt am Menüeintrag „Einstellungen“: Online-Speicher ist eingerichtet, aber niemand angemeldet
function einstellungenHinweis() {
  let a = anmeldung.value;
  return !!firebaseKonfig.value && (!a || a.anonym);
}
function MenueEinstellungen({ an, onClick, text = `Konto, Ansicht, Regeln, Hilfe` }) {
  return jsx(`button`, {
    class: `sb-item sb-einst` + (an ? ` on` : ``),
    onClick,
    children: [
      Icon.regler,
      jsx(`span`, { class: `grow`, children: [`Einstellungen`, jsx(`span`, { class: `small muted`, style: `display:block`, children: text })] }),
      einstellungenHinweis() && jsx(`span`, { class: `sb-punkt`, "aria-label": `nicht angemeldet` }),
    ],
  });
}
// Fußzeile: Moduswechsel und Version (öffnet „Neuigkeiten & Updates“)
function MenueFuss({ modus, onModus, zu }) {
  return jsx(`div`, {
    class: `sb-fuss`,
    children: [
      jsx(`button`, { class: `sb-fuss-knopf`, onClick: onModus, children: [jsx(`span`, { "aria-hidden": `true`, children: mz(`⇄`) }), modus] }),
      jsx(`button`, {
        class: `sb-fuss-knopf`,
        onClick: () => {
          let f = () => (neuigkeitenOffen.value = !0);
          zu ? zu(f) : f();
        },
        "aria-label": `Neuigkeiten & Updates, Version ${__APP_VERSION__}`,
        children: [Pm.value ? `Update bereit` : `Version ${__APP_VERSION__}`, Pm.value && jsx(`span`, { class: `sb-badge`, children: `neu` })],
      }),
    ],
  });
}
// Meister: Einstellungen als eigene Seite (gleiche Liste wie beim Spieler, ohne Heldenteile)
function MeisterEinstellungen() {
  let punkte = [
    [`konto`, `Konto`, Cp()],
    [`hilfe`, `Hilfe & Begriffe`, `So funktioniert die App, Abkürzungen erklärt`],
    [`fehler`, `Fehlerprotokoll`, `Fehler ansehen und melden`],
  ];
  return jsx(Fragment, {
    children: [
      jsx(`section`, {
        class: `einst-gruppe`,
        children: [
          jsx(`h3`, { class: `einst-titel`, children: `Konto & Hilfe` }),
          jsx(`div`, {
            class: `list`,
            children: punkte.map(([k, t, u]) =>
              jsx(`button`, {
                class: `item einst-item`,
                onClick: () => ((meisterSicht.value = k), window.scrollTo(0, 0)),
                children: [jsx(`span`, { class: `einst-ico`, children: SICHT_ICONS[k] ?? Icon.pfeil }), jsx(`div`, { class: `grow`, children: [jsx(`div`, { children: t }), jsx(`div`, { class: `small muted`, children: u })] }), jsx(`span`, { class: `muted`, children: mz(`›`) })],
              }, k),
            ),
          }),
        ],
      }),
      jsx(`section`, { class: `einst-gruppe`, children: [jsx(`h3`, { class: `einst-titel`, children: `Ansicht` }), jsx(DarstellungKarte, {}), partySitzung.value && jsx(ReiterReihenfolge, {})] }),
    ],
  });
}
function NeuerungenSheet() {
  let l = neuerungenSeit.value;
  return jsx(Sheet, {
    open: !!l,
    onClose: () => (neuerungenSeit.value = null),
    children:
      l &&
      jsx(Fragment, {
        children: [
          jsx(`div`, {
            class: `neu-blatt`,
            children: [
              jsx(NeuKopf, { titel: `Neu in Herdfeuer ${__APP_VERSION__}`, liste: l }),
              jsx(`div`, { class: `neu-scroll`, children: jsx(NeuerungenListe, { liste: l }) }),
              updateSicherungLesen()?.nach === __APP_VERSION__ &&
                jsx(`div`, { class: `small`, style: `margin-top:10px`, children: `Dein Stand aus Version ${updateSicherungLesen().von} ist gesichert – wiederherstellbar unter Einstellungen → Helden → Automatische Sicherung${anmeldung.value && !anmeldung.value.anonym ? ` und im Konto` : ``}.` }),
              jsx(`div`, { class: `small muted`, style: `margin-top:10px`, children: `Später nachlesen: ganz unten im Menü auf die Version tippen.` }),
              jsx(`button`, { class: `btn block`, style: `margin-top:12px`, onClick: sheetSchliessen, children: `Los geht's` }),
            ],
          }),
        ],
      }),
  });
}
// 1.90: Neue Version in den ersten 20 s nach dem Öffnen → sofort aktualisieren (nie im laufenden Kampf);
// später in der Sitzung nur ein Hinweis, installiert wird beim nächsten Start (oder per „Jetzt installieren“).
var UPDATE_STARTFENSTER = 2e4,
  updateLaeuft = signal(!1);
/** 1.157: Meldungen für Vorleseprogramme; der Bereich steht immer da, sonst wird nichts angesagt */
function Ansage() {
  return jsx(`div`, { class: `ansage`, role: `status`, "aria-live": `polite`, children: meldungAktuell.value?.text ?? `` });
}
function UpdateLaeuft() {
  // 1.157: kommt der Neustart nicht, gibt die App nach 15 s wieder frei
  useEffect(() => {
    if (!updateLaeuft.value) return;
    let t = setTimeout(() => ((updateLaeuft.value = !1), zeigeMeldung(`Keine neue Version gefunden. Schließe die App ganz und öffne sie neu.`, !1)), 15e3);
    return () => clearTimeout(t);
  }, [updateLaeuft.value]);
  return updateLaeuft.value
    ? jsx(`div`, { class: `update-laeuft`, role: `status`, children: [jsx(`div`, { class: `update-funke`, "aria-hidden": `true` }), jsx(`b`, { children: `Herdfeuer wird aktualisiert …` }), jsx(`div`, { class: `small muted`, children: `Dein Stand ist gesichert.` })] })
    : null;
}
function Im() {
  updateSicherungUebernehmen();
  Fm = Nm({
    onNeedRefresh() {
      Pm.value = !0;
      if (Date.now() - appStartZeit < UPDATE_STARTFENSTER && !partyDaten.value?.kampf?.aktiv) {
        updateLaeuft.value = !0;
        // automatisches Update: die Liste war nur kurz zu sehen → nach dem Neustart zeigen
        setTimeout(() => jetztAktualisieren(!1), 900);
      }
      neuerungenLaden()
        .then((l) => {
          let n = l.filter((e) => versionVergleich(e.v, __APP_VERSION__) > 0);
          neuerungenNeu.value = n.length ? n : null;
        })
        .catch(() => {});
    },
    onRegisteredSW(e, t) {
      if (!t) return;
      swRegistrierung = t;
      let n = () => {
        navigator.onLine && t.update().catch(() => {});
      };
      (setInterval(n, 36e5),
        document.addEventListener(`visibilitychange`, () => {
          document.visibilityState === `visible` && n();
        }));
    },
  });
}
var updateSpaeter = signal(!1);
function Lm() {
  return Pm.value && !updateSpaeter.value
    ? jsx(`div`, {
        class: `update-hinweis neu-karte`,
        role: `status`,
        children: [
          jsx(NeuKopf, { titel: neuerungenNeu.value ? `Herdfeuer ${neuerungenNeu.value[0].v} kommt beim nächsten Start` : `Eine neue Version kommt beim nächsten Start`, liste: neuerungenNeu.value }),
          neuerungenNeu.value && jsx(`div`, { class: `neu-scroll`, children: jsx(NeuerungenListe, { liste: neuerungenNeu.value }) }),
          jsx(`div`, {
            class: `neu-knoepfe`,
            children: [
              jsx(`button`, {
                class: `btn`,
                onClick: () => jetztAktualisieren(),
                children: `Jetzt installieren`,
              }),
              jsx(`button`, {
                class: `btn txt`,
                onClick: () => {
                  ((updateSpaeter.value = !0), neuVorabMerken());
                },
                children: `Später`,
              }),
            ],
          }),
        ],
      })
    : null;
}
Pp();
var Rm = document.getElementById(`app`);
((Rm.textContent = ``),
  Ce(
    jsx(Fragment, {
      children: [jsx(Wurzel, {}), jsx(Lm, {}), jsx(UpdateLaeuft, {}), jsx(Ansage, {}), jsx(NeuigkeitenSheet, {}), jsx(NeuerungenSheet, {}), jsx(ImportNachfrage, {}), jsx(ImportAbgleich, {})],
    }),
    Rm,
  ),
  Im(),
  // 1.99: Nach einem Update ohne gelesene Liste (automatisches Update in den ersten 20 s) bleibt das
  // Fenster „Neu in Herdfeuer“ offen, bis es mit „Los geht's“ geschlossen wird
  neuerungenNachUpdate(),
  Fd(),
  Sf(),
  up());
// Test-Schnittstelle (nur mit ?test in der Adresse)
/[?&]test\b/.test(location.search) &&
  (globalThis.__herdfeuer = {
    // 1.158
    manSperre: mi, gegnerZauberWirkung, gegnerZauberWerte, katalogDauer, kostenOhneErfolg, basiswertPosten, rkpAnwenden, zweiterSchuss: aktionenKern.zweiterSchuss, partyAbgleich, partyListe, partyListeSpeichern, fuellFelder, zeichenKomplex, zeichenText, zeichenDauer, zeichenVon, prof2Boni, zauberKaufen, zauberKaufStand, zauberKaufListe, merkmalPasst, leitAufschlag, leitStatus, leitWahl, leitSF, ritualLernAP, sfBezahlt, ersOeffnen, kostenMehrere, elementHeld, eisBF,
    heldEntfernen: hr, heldenLaden: Or, kontoAbgleich: sp, kulturVarianten, kulturOffen, kulturWaehlen, vnGibt: (n) => vnDaten.has(n), sfGibt: (n) => sfDaten.has(n), kulturVon, kulturName, professionName, kulturZeilen, istWanderer, kostenMehrere,
    heldLoeschen: (id) => (heldLoeschenId.value = id),
    orientieren, neueKampfrunde, merkmalAP, sfKauf, sfZielSetzen,
    // 1.156
    reiterMods,
    reiterSperre,
    eineHand,
    metaWert,
    META,
    ansteckung: Ns,
    schnellSchritt,
    senken: Lo,
    senkenAnwenden: Ro,

    steigern: Fo,
    paketName: nc,
    zustandText: (h) => berechneWerte(h).zustand,
    // 1.168
    zustandGrund: (h, t) => zustandGrund(h, berechneWerte(h), t), effektGrund, effektArt, reitet, bi, Ii, sitzungsEreignisse, regelFolgen,

    // 1.154
    kostenAuswerten, impEigSetzen, waffenlosFolge, _i, trefferAuf: trefferAufKern, erschaffungAbschluss: oc, heldNormieren: or, gegnerAendern, partyNorm,
    // 1.149: Aktionen je Kampfrunde
    ...aktionenKern,
    // 1.141: Kampfrunde vom Meister, Spalten am Laptop
    rundeFolgen,
    spaltenAnteil,
    // 1.142: Gegner und Kampfbedingungen
    ...gegnerKern, ...tierKern, importAbgleich, impFormular, impLeer, abgleichOffen, TALENT_DATEN, ersatzFuer, ERSATZ_TALENTE, rossSperre, niederreitTP, kartenAbgleich, kartenOnline, karteVergessen,
    schadenSymbol,
    begl: beglKern,
    lageUebernehmen,
    lageLoesen,
    iniFehlt,
    // 1.84: für die Online-Tests (tests/online) – Held ändern wie über die Oberfläche
    heldAendern,
    // 1.98: Waffenmeister
    fkReichweiten,
    fkEntfIndex,
    fkSchritt,
    kartenFk,
    fkLadezeit,
    schildPA: (h) => ei(h, berechneWerte(h)),
    wmPunkte,
    wmVoraussetzungen,
    nahkampfWerteH: (h) => nahkampfWerte(h, berechneWerte(h)),
    // 1.95: Vorgaben von Rasse und Kultur
    professionGP,
    professionVorgaben,
    rkpAnwenden,
    dschinnAnwenden,
    probeOeffnen,
    effekteNachfuehren,
    katalogEffekt,
    ruestungWerte,
    probenMods: fa,
    herkunftVorgaben,
    sfAP,
    mindestwerteSetzen,
    gpKonto: Gs,
    vnKosten: zs,
    neuerHeld: tr,
    pruefung: Qs,
    effektListe,
    zugEcke,
    HEX_ZUEGE,
    wesenWundregel,
    wesenZuGegner,
    wesenIni,
    WESEN,
    anfrageWuerfeln,
    anfrageSfListe,
    wesenIni,
    wesenRs,
    wesenWs,
    gegnerWunden,
    gegnerSchwellen,
    gegnerEffektiv,
    gegnerTreffer,
    kampfReihe,
    kampftalentWerte,
    nahkampfWerte,
    wesenKo,
    gefuehrteWaffe, katalogZahl, partyRegel,
    aktHeld, belohnen: (b) => heldAendern((h) => { belohnungAnwenden(h, b); }),
    updateHinweis: (l) => ((neuerungenNeu.value = l), (Pm.value = !0)),
    sicherungenListe,
    heldAusImport,
    importOffen,
    impWerteAngleichen,
    updateSicherungLesen,
    hexAbstand,
    hexAusPunkt,
    hexMitte,
    notizBereinigen,
    notizTextZuHtml,
    heldKlasse,
    berechneWerte,
    talentProbe,
    eigenschaftsProbe,
    initiativeWurf,
    kampfProbe: kampfProbeI,
    schadenWurf: schadenWurfI,
    regelDiff,
    regelAnwenden,
    heldKlasse,
    wurfArt,
    OPT_REGELN,
    trankTrinken,
    trankAusName,
    wuerfelFormel,
    spezKosten,
    schadenNehmen: yi,
    spontanMod: Oa,
    zauberKosten: ka,
    kostenRep,
    blutRitual,
    blutZahlen,
    blutErlaubt,
    metallMalus,
    lernLimit: (h, art, name) => { const w = berechneWerte(h), p = Po(h, w, art, name); return p.max; },
    erschaffungAbschliessen: oc,
    kampfSituation: ii,
    magiewerk: { BLUTGEISTER, analyseMods, analyseSchritt, geistAufnehmen, geistKontrolle, geistKraft, geistVerlassen, grosseMeditation, stufen },
    mantelWerfen,
    handwerk: { talente: talentDaten, HANDWERK_BERUFE, berufVoraussetzung, handwerkAnwenden, handwerkWahl, paketBuchen: rc, pruefeVoraussetzung: Zs, professionMitZweiter },
    statQuellen,
    istIkosaeder,
    zauberDa: (n) => zauberDaten.has(n),
    werkstatt: to,
    fallen: { falleForamen, falleSuchen, falleEntschaerfen, falleOhneProbe, falleReaktion, fallenLicht },
    meditation: Ra,
    beschwoerung: Ja,
    vnProben: VN_PROBEN,
    schutzgeist,
    vnDaten,
    kontrolle: Xa,
    schaden: schadenWurfI,
    regelAn,
    beschw: { beschwoerungZahlen, bindbar, bundsaenger, dienstKosten, druidenrache, nachtBindung, ottaBeginnen, racheZurueck, skelettKosten },
    fkMod: si,
    awBoni,
    patzer: (art, rnd, h, nat) => ui(art, new RechenSchritte(), rnd, h, nat),
    nachtruhe: Jo,
    zauberProbe: va,
    ritualProbe: Fa,
    RITUALE,
    ritualVon,
    ritualKosten,
    odunEffekt,
    ODUN,
    liturgieProbe: ta,
    probe3W20,
    zauber: (n) => zauberDaten.get(n),
    steigerInfo: (h, art, name) => Po(h, berechneWerte(h), art, name),
    spaetBegabung,
    sichtbareBilder,
    partyNorm,
    kampfReihe,
    zugNaechster,
    zugWar,
    impTabellen,
    impText,
    impXml,
    heldAusImport,
    impTabellen,
    impText,
    impXml,
    impKat,
    prof2Werte,
    zauberDaten,
    professionDaten,
    partyGleich,
    nscErzeugen,
    SCHIRM,
    gegnerTreffer,
    zeigeMeldung,
    anfrageWuerfeln,
    heldDetails,
    steigerPlan: (h, art, name) => { const w = berechneWerte(h), p = Po(h, w, art, name), o = { stufen: 1, verschiebung: p.vorschlag, seEinsatz: 0, lern: 0, lehren: 10 }, m = Fo(h, w, p, o); Io(h, p, m, o); return { kosten: m.kosten, frei: qs(h, berechneWerte(h)) }; },
  });
export { o as t };

// Für die Seiten-Module (src/seiten/) freigegeben
export {
  zahlKurz,
  einladungGemerkt,
  einladungVergessen,
  rueckText,
  signal,
  aktiverReiter,
  wirkungKostenNeu,
  heuteText,
  wuerfelStat,
  wuerfelStatKurz,
  statQuellen,
  GERAET_ID,
  ERSCHAFFUNG_KURZ,
  eigGPMax,
  nachteilGPMax,
  schlechtGPMax,
  $l,
  $s,
  AV_FEIERTAGE,
  AV_MONATE,
  AV_WOCHE,
  Af,
  Al,
  Ao,
  As,
  BILD_MAX,
  Bo,
  DRUCK_KEY,
  DarstellungKarte,
  Dd,
  Df,
  Dp,
  EIGEN_VERDECKT_KEY,
  EIG_FARBEN,
  EINRICHT_SCHRITTE,
  ENERGIE_N,
  ERSCHAFFUNG_SCHRITTE,
  ERSCHAFFUNG_TITEL,
  El,
  Ep,
  Er,
  FARB_NAMEN,
  FEHLER_KEY,
  FIREBASE_REGELN,
  Ff,
  Fragment,
  Fs,
  GEGNER_VORLAGEN_KEY,
  GOETTER,
  Gc,
  Gd,
  Gf,
  HELDEN_KEY,
  HEX_FARBE,
  HEX_GELAENDE,
  HEX_IN_MAUER,
  HEX_NUR_ALT,
  HEX_OBJEKTE,
  HEX_S3,
  HEX_SPIELER,
  HEX_STIFT,
  HEX_TEXTUR,
  HEX_TEX_G,
  HEX_TEX_GROESSE,
  HEX_UEBERSICHT,
  HEX_ZUEGE,
  HauptApp,
  Hr,
  Hs,
  IMP_EIG,
  IMP_SCHRITTE,
  Icon,
  Id,
  If,
  Il,
  KATALOG_GRUPPEN,
  KLANG,
  KLANG_PUFFER,
  KLANG_SZENEN,
  LAGE_HAEUFIG,
  LEISTE_ALLE,
  LEISTE_KEY,
  LEISTE_NAME,
  LEISTE_STANDARD,
  Ll,
  Lp,
  MARK_FARBEN,
  MEISTER_PORTRAIT,
  MeisterEinstellungen,
  MenueEinstellungen,
  MenueFuss,
  Mp,
  NOTIZ_FARBEN,
  NOTIZ_MARKER,
  NOTIZ_SCHRIFTEN,
  NOTIZ_TAGS,
  NSC_AUGEN,
  NSC_BERUF,
  NSC_BERUF_M,
  NSC_BERUF_W,
  NSC_EIGENART,
  NSC_FELDER,
  NSC_HAAR,
  NSC_HERKUNFT,
  NSC_KEY,
  NSC_MOTIV,
  NSC_STATUR,
  NUTZ_KEY,
  Nc,
  Nd,
  Od,
  Of,
  Ol,
  Oo,
  PARTYS_KEY,
  PDF_DB,
  PORTRAIT_DA,
  PROF_KAT,
  PROF_STICH,
  Ps,
  Qd,
  Qu,
  RASSE_KULTUR,
  REGEL_FELDER,
  REGEL_GRUPPEN,
  REITER_NAMEN,
  REITER_STANDARD,
  Rc,
  Rr,
  Rs,
  SF_VORAUS,
  SICHERUNG_MAX,
  SICHT_ICONS,
  SICHT_NAMEN,
  SPAET_MAGIE,
  SPAET_WEIHE,
  SPEZ_VORSCHLAEGE,
  Sr,
  Ss,
  TISCH_CHRONIK,
  TISCH_HEX,
  TISCH_KAL,
  TISCH_SCHIRM,
  TRAENKE,
  TRANK_ICON,
  TRANK_QUAL,
  TRANK_ZIELE,
  Tm,
  Tp,
  UEBERGABE_ZEICHEN,
  Ud,
  UebergabeAutomatisch,
  Us,
  Ve,
  Vo,
  WUERFE_MAX,
  Ws,
  Xd,
  Xo,
  Xu,
  ZUSATZ_SICHTEN,
  __APP_VERSION__,
  _rastGesehen,
  aktHeld,
  al,
  alleHelden,
  anmeldung,
  ap,
  appModus,
  as,
  bearbeitenModus,
  bildGesehen,
  bildZu,
  bm,
  br,
  c,
  cf,
  cs,
  cu,
  dd,
  dp,
  ds,
  ef,
  effektAusfuehren,
  eigModSchritte,
  eigeneVerdeckt,
  erholungGlobal,
  fallenOffen,
  eu,
  farbModus,
  fc,
  fehlerText,
  figurBild,
  firebaseKonfig,
  fm,
  fp,
  fs,
  gegenstandKatalog,
  gm,
  go,
  gs,
  heldAendern,
  heldLoeschenId,
  heldWerte,
  heldenSpeichern,
  hexPunkte,
  hexRaster,
  hf,
  hintergrundAn,
  hm,
  ym,
  SICHT_WAS,
  kontoSpeicher,
  wurfRuht,
  ho,
  hr,
  id,
  impIndex,
  impIstBild,
  impKatIndex,
  importNachfrage,
  importAbgleichAuf,
  istDunkel,
  istMeister,
  jetztAktualisieren,
  jsx,
  karteModus,
  kl,
  klangAktiv,
  klangDateiSpielt,
  klangDateien,
  klangDb,
  klangLaut,
  klangPause,
  ko,
  kp,
  ks,
  ku,
  leiste,
  letzterWurf,
  lo,
  lu,
  markStift,
  markStiftSetzen,
  mc,
  md,
  meisterMenue,
  meisterNotiz,
  meisterProfilOffen,
  meisterRecht,
  meisterSicht,
  meldungAktuell,
  mm,
  mo,
  modusSetzen,
  mr,
  ms,
  nachtAuftrag,
  notizOffen,
  nscListe,
  nutzSig,
  of,
  offeneSicht,
  ol,
  om,
  os,
  partyCodeNorm,
  partyDaten,
  partyEigenenHeldSenden,
  partyListe,
  partyServer,
  partySitzung,
  pc,
  pdfNorm,
  pp,
  pr,
  probeOeffnen,
  ps,
  qf,
  qu,
  rd,
  regelStandard,
  reiterEntsperrt,
  rf,
  rl,
  sc,
  schirmBereich,
  schirmOffen,
  schirmSuche,
  scrollSperre,
  sheetSchliessen,
  sheetZurueck,
  diesesSchliessen,
  sicherungAnlegen,
  sicherungStand,
  sicherungWiederherstellen,
  sicherungenListe,
  sitzungsLog,
  sitzungsSchluessel,
  spielerGebunden,
  ss,
  startWahl,
  swRegistrierung,
  td,
  tischGesehen,
  tischGesehenSetzen,
  tischReiter,
  NEBEN_REITER,
  tischHauptReiter,
  tu,
  ud,
  ul,
  um,
  updateLaeuft,
  us,
  useEffect,
  useRef,
  useState,
  verdecktNaechster,
  verdecktStatus,
  verdecktWuerfe,
  versionVergleich,
  vm,
  vp,
  wdhFarben,
  wdhFarbenHolen,
  wdhPakete,
  wdhPaketeLaden,
  wdhRK,
  wdhRKHolen,
  wl,
  wp,
  wr,
  ws,
  wu,
  wurfLabel,
  wurfVibriert,
  xd,
  xr,
  zc,
  zeigeMeldung,
  zeitKurz,
  ziehe,
  zo,
  zonenPunkt,
  zr,
  zusatzSichten,
};

// 1.122: Eingabefelder ohne eigene Beschriftung bekommen den Text davor als Namen für Vorleseprogramme
{
  let geplant = !1;
  const text = (el) => (el?.textContent ?? ``).replace(/\s+/g, ` `).trim().slice(0, 80),
    benennen = () => {
      geplant = !1;
      for (const f of document.querySelectorAll(`select, input:not([type=hidden]), textarea`)) {
        if (f.labels?.length || (f.hasAttribute(`aria-label`) && !f.dataset.autoName)) continue;
        // nächster Text davor, sonst eine Ebene höher; Zeichen wie − und + zählen nicht
        let n = ``;
        for (let k = 0, x = f.closest(`.stepper`) ?? f; x && k < 4 && !n; k++, x = x.parentElement)
          for (let e = x.previousElementSibling; e && !n; e = e.previousElementSibling) /[a-zäöü]{2}/i.test(text(e)) && (n = text(e));
        n ||= `Wert`;
        n && f.getAttribute(`aria-label`) !== n && (f.setAttribute(`aria-label`, n), (f.dataset.autoName = `1`));
      }
    };
  new MutationObserver(() => { geplant || ((geplant = !0), requestAnimationFrame(benennen)); }).observe(document.documentElement, { childList: !0, subtree: !0 });
}
