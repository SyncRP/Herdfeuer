import { inKreuzer, ausKreuzern } from '../kern/geld.js';
import { aktiverReiter } from '../app.js';
import { fernkampfWerte, nahkampfWerte } from './bausteine.js';
import { reitet as reitetJetzt } from '../kern/reiter.js';
import { gegnerWundenAn, wundAbzug } from '../kern/gegner.js';
import { nm as Fussnote } from './einstellungen.js';
import { kopieren } from './einmal.js';
import { SeitenKopf } from './bausteine.js';
import { effektSumme, effektZeilen } from '../kern/werte.js';
// Herdfeuer – Oberfläche: party (seit 1.93.4 aus app.js ausgelagert)
import { diesesSchliessen } from '../app.js';
import { wundenSchliessen } from './bausteine.js';
import { vnDaten } from '../kern/werte.js';
import { einladungGemerkt, einladungVergessen } from '../app.js';
import { Zaehler } from './bausteine.js';
import { J, _i } from '../kern/kampf.js';
import { Zeichen, kachel, mz } from '../zeichen.js';
import {
  AV_FEIERTAGE,
  AV_MONATE,
  AV_WOCHE,
  Af,
  Df,
  EIGEN_VERDECKT_KEY,
  FIREBASE_REGELN,
  Fragment,
  GEGNER_VORLAGEN_KEY,
  Gd,
  Icon,
  Id,
  If,
  MEISTER_PORTRAIT,
  Nd,
  Of,
  PARTYS_KEY,
  Qd,
  REGEL_FELDER,
  REGEL_GRUPPEN,
  REITER_NAMEN,
  REITER_STANDARD,
  TISCH_CHRONIK,
  TISCH_HEX,
  TISCH_KAL,
  TISCH_SCHIRM,
  Ud,
  WUERFE_MAX,
  Xd,
  Xu,
  __APP_VERSION__,
  aktHeld,
  alleHelden,
  signal,
  anmeldung,
  appModus,
  br,
  c,
  cf,
  dd,
  ef,
  eigeneVerdeckt,
  erholungGlobal,
  fehlerText,
  firebaseKonfig,
  heldAendern,
  heldWerte,
  id,
  istMeister,
  jetztAktualisieren,
  jsx,
  ku,
  letzterWurf,
  md,
  meisterRecht,
  meisterSicht,
  mm,
  modusSetzen,
  nachtAuftrag,
  of,
  offeneSicht,
  partyCodeNorm,
  partyDaten,
  partyEigenenHeldSenden,
  partyListe,
  partyServer,
  partySitzung,
  pr,
  qu,
  rd,
  regelStandard,
  reiterEntsperrt,
  rf,
  sheetSchliessen,
  swRegistrierung,
  td,
  tischGesehen,
  tischGesehenSetzen,
  Tm,
  tischReiter,
  NEBEN_REITER,
  tischHauptReiter,
  ud,
  ul,
  updateLaeuft,
  useEffect,
  useRef,
  useState,
  verdecktNaechster,
  verdecktStatus,
  verdecktWuerfe,
  versionVergleich,
  wurfLabel,
  xd,
  zeigeMeldung,
  zeitKurz,
  heuteText,
  wuerfelStatKurz,
  statQuellen,
  GERAET_ID,
} from '../app.js';
import {
  WESEN,
} from '../daten/bestiarium.js';
import { vnTeilen,
  eigenschaftsProbe,
  fa,
  mitVorzeichen,
} from '../kern/proben.js';
import {
  Bn,
  EIGENSCHAFTEN,
  Kn,
  OPT_REGELN,
  ZONEN,
  berechneWerte,
  regelAn,
  talentDaten,
  zauberDaten,
} from '../kern/werte.js';
import {
  WUNDREGELN,
  gegnerIniWurf,
  gegnerTrefferWunden,
  wesenZuGegner,
  wundregelText,
} from '../kern/wesen.js';
import {
  G,
  Klappkarte,
  ModWahl,
  SchalterFeld,
  Sheet,
  talentProbe,
  va,
  wurfArt,
  yi,
  InfoI,
  VNWahl,
} from './bausteine.js';
import { elementHeld, gegnerAusweichen, gegnerEffekt, trefferAuf } from '../kern/gegner.js';
import { erledigen, sicherSenden, offenZaehler, gegnerAendern, gegnerStand, istErledigt } from './einmal.js';
import { beglKampfId, beglTeilen, beglZugEnde, begleiterTreffer } from './begleiterkampf.js';
import { heldAktionen } from './kampf.js';
import { partyRegel, GegnerAktion, KampfStart, OffeneAngriffe, effektKurz, iniFehlt, kampfBeenden, lageText, restText } from './gegnerkampf.js';
import {
  BilderMeister,
} from './bilder.js';
import {
  Q,
  heldKlasse,
  portraitPfad,
  SchlafRaum,
} from './held.js';
import {
  Wl,
} from './kampf.js';
import {
  Hexkarte,
  anHelden,
} from './karte.js';
import {
  BegleiterParty,
  Kalender,
  Lagebild,
  MeisterRechtKarte,
  MeisterSchluesselAnzeige,
  Meisterschirm,
  NscKarte,
  SitzungsProtokoll,
  SzenenKlaenge,
  WesenWahl,
  begleiterMitEffekten,
  istW20Wurf,
  meisterRechtPruefen,
  wurfStatistik,
} from './meister.js';
import {
  BelohnungVerlauf,
  Lf,
  TischHud,
  zf,
} from './start.js';
import {
  Avatar,
} from './status.js';

function partyCodeNeu(e = Math.random) {
  let t = ``;
  for (let n = 0; n < 8; n++) t += qu[Math.floor(e() * 32)];
  return t;
}

function partyStatus(e, t) {
  return {
    name: e.spieler || ``,
    held: e.name || `Unbenannt`,
    rasse: e.rasse || ``,
    profession: e.profession || ``,
    lep: t.lep,
    lepMax: t.lepMax,
    aup: t.aup,
    aupMax: t.aupMax,
    asp: t.asp,
    aspMax: t.aspMax,
    kap: t.kap,
    kapMax: t.kapMax,
    wunden: t.wunden,
    zustand: t.zustand || ``,
    zustaende: (e.verw?.zustaende ?? [])
      .filter((e) => e.aktiv)
      .map((e) => e.name)
      .slice(0, 8),
    apFrei: t.apFrei,
    apGesamt: e.ap.gesamt,
    geld: {
      ...e.verw.geld,
    },
    kultur: e.kultur || ``,
    geschlecht: e.geschlecht || ``,
    alter: e.alter || ``,
    groesse: e.groesse || ``,
    gewicht: e.gewicht || ``,
    haar: e.haar || ``,
    augen: e.augen || ``,
    wundenZonen: regelAn(e, `Wunden`) ? [...e.wunden] : [],
    zonen: regelAn(e, `Zonen`),
    ini: typeof e.kampf?.kr?.ini === `number` ? e.kampf.kr.ini : null,
    // 1.142: zu welchem Kampf die Initiative gehört; MR für Zauber von Gegnern
    kampfT: e.kampf?.lage?.t ?? null,
    // 1.151: in welcher Kampfrunde der eigene Zug schon beendet ist
    zug: e.kampf?.kr?.zug ?? null,
    mr: t.mr ?? null,
    // 1.153: Bewegungsweite auf der Karte
    // zu Pferd zählt die GS des Reittiers
    gs: reitetJetzt(e) ? Number(e.kampf.reittier?.gs) || t.gs : (t.gs ?? null),
    reitet: reitetJetzt(e) || null,
    // 1.155: liegend oder kniend, für die Attacken der Gegner
    pos: e.kampf?.ks?.pos && e.kampf.ks.pos !== `stehend` ? e.kampf.ks.pos : null,
    // 1.164: Schutz, der die Attacken der Gegner erschwert (Aura des Regenbogens, Kirschblütenregen)
    schutz: effektSumme(e, `gat`) || effektSumme(e, `gfk`) ? { at: effektSumme(e, `gat`), fk: effektSumme(e, `gfk`), n: [...new Set([...effektZeilen(e, `gat`), ...effektZeilen(e, `gfk`)].map(([x]) => x))].join(`, `) } : null,
    klasse: heldKlasse(e, t),
    ...((e.begleiter ?? []).some((b) => !b.versteckt) ? { begleiter: e.begleiter.filter((b) => !b.versteckt).map((b) => ({ id: b.id, n: b.name, art: b.art, lep: b.lep, lepMax: b.lepMax, at: b.at?.[0]?.at ?? null, pa: b.pa ?? null, rs: b.rs ?? null, mr: Number.parseInt(b.mr) || 0, ...(b.gs ? { gs: String(begleiterMitEffekten(b).gs) } : {}), ...(b.wunden ? { wunden: b.wunden } : {}), ...(b.kampf === !1 ? { nk: !0 } : {}), ...(b.kini ? { ini: b.kini.v, kampfT: b.kini.t } : {}) })) } : {}),
    ...(e.verw?.partyWerte ? { details: heldDetails(e) } : {}),
    ...(e.bildMini
      ? {
          bild: e.bildMini,
        }
      : {}),
    t: Date.now(),
  };
}

function $u(e) {
  return (
    !e.ap &&
    !e.geld.D &&
    !e.geld.S &&
    !e.geld.H &&
    !e.geld.K &&
    e.items.filter((e) => e.name.trim()).length === 0 &&
    e.se.filter((e) => e.name.trim()).length === 0
  );
}

/** 1.167: spezielle Erfahrung, die der Spieler beim Annehmen selbst zuordnet */
const SE_WAHL = `Spieler wählt selbst`;
function ed(e) {
  let t = [];
  e.ap && t.push(`${e.ap} AP`);
  let n = [`D`, `S`, `H`, `K`]
    .filter((t) => e.geld[t])
    .map((t) => `${e.geld[t]} ${t}`);
  n.length && t.push(n.join(` `));
  for (let n of e.items)
    n.name.trim() &&
      t.push(`${n.anzahl > 1 ? n.anzahl + `× ` : ``}${n.name.trim()}`);
  for (let n of e.se) n.name.trim() && t.push(n.name === SE_WAHL ? `SE ${n.art} nach Wahl` : `SE ${n.name.trim()}`);
  return t.join(`, `) || `nichts`;
}

function nd(e, t) {
  let n = [],
    r = Math.trunc(t.ap || 0);
  r && (e.ap.gesamt = Math.max(0, e.ap.gesamt + r));
  // über den Gesamtwert rechnen, sonst ginge ein Abzug in Silber bei lauter Dukaten verloren
  let plus = Object.fromEntries([`D`, `S`, `H`, `K`].map((n) => [n, Math.trunc(t.geld?.[n] || 0)]));
  Object.values(plus).some(Boolean) && (e.verw.geld = ausKreuzern(inKreuzer(e.verw.geld) + inKreuzer(plus)));
  for (let n of t.items ?? []) {
    let r = n.name.trim();
    if (!r) continue;
    let i = e.verw.inventar.find(
      (e) => e.name.toLowerCase() === r.toLowerCase() && e.ort === `Rucksack`,
    );
    i
      ? (i.anzahl += Math.max(1, n.anzahl || 1))
      : e.verw.inventar.push({
          id: Kn(),
          name: r,
          anzahl: Math.max(1, n.anzahl || 1),
          gewicht: n.gewicht || 0,
          wert: n.wert || 0,
          ort: `Rucksack`,
          notiz: t.selbst ? `Selbst eingetragen` : `Belohnung (${t.von})`,
        });
  }
  for (let r of t.se ?? []) {
    let t = r.name.trim();
    if (t) {
      if (r.art === `Eigenschaft`) {
        let r = t.toUpperCase();
        if (!td.includes(r)) {
          n.push(`SE ${t}: unbekannte Eigenschaft`);
          continue;
        }
        e.verw.se.eig[r] = (e.verw.se.eig[r] ?? 0) + 1;
      } else if (r.art === `Talent`)
        e.talente[t]
          ? (e.talente[t] = {
              ...e.talente[t],
              se: (e.talente[t].se ?? 0) + 1,
            })
          : n.push(`SE ${t}: Talent ist nicht aktiviert`);
      else if (r.art === `Kampftalent`) {
        let r = e.kampf.talente[t];
        r
          ? (r.se = (r.se ?? 0) + 1)
          : n.push(`SE ${t}: Kampftalent nicht vorhanden`);
      } else
        r.art === `Zauber`
          ? e.zauber[t]
            ? (e.zauber[t] = {
                ...e.zauber[t],
                se: (e.zauber[t].se ?? 0) + 1,
              })
            : n.push(`SE ${t}: Zauber nicht beherrscht`)
          : r.art === `Liturgiekenntnis` &&
            (e.liturgiekenntnis.se = (e.liturgiekenntnis.se ?? 0) + 1);
    }
  }
  return {
    text: t.selbst ? `Selbst eingetragen${t.text ? ` (${t.text})` : ``}: ${ed(t)}` : `Belohnung von ${t.von || `Meister`}${t.text ? ` (${t.text})` : ``}: ${ed(t)}`,
    hinweise: n,
  };
}

function ad(e) {
  let t =
    /^https:\/\/([a-z0-9-]+?)(-default-rtdb)?\.(firebaseio\.com|[a-z0-9-]+\.firebasedatabase\.app)/i.exec(
      e.trim(),
    );
  return t ? t[1] : ``;
}

function od(e) {
  let t = (t) =>
      (
        RegExp(`["']?${t}["']?\\s*[:=]\\s*["']([^"']+)["']`).exec(e)?.[1] ?? ``
      ).trim(),
    n = t(`apiKey`),
    r = t(`databaseURL`).replace(/\/+$/, ``),
    i = t(`projectId`),
    a = t(`authDomain`);
  return (
    (i ||= ad(r)),
    !a && i && (a = `${i}.firebaseapp.com`),
    !n || !/^https:\/\//.test(r) || !i
      ? null
      : {
          apiKey: n,
          authDomain: a,
          projectId: i,
          databaseURL: r,
          appId: t(`appId`) || void 0,
        }
  );
}

function sd() {
  try {
    let e = JSON.parse(localStorage.getItem(rd) || `null`);
    if (e?.apiKey && e?.databaseURL) return e;
    let t = JSON.parse(localStorage.getItem(id) || `null`);
    if (t?.url && t?.apiKey)
      return od(`apiKey: "${t.apiKey}", databaseURL: "${t.url}"`);
  } catch {}
  return null;
}

function ld(e) {
  ((firebaseKonfig.value = e),
    e
      ? localStorage.setItem(rd, JSON.stringify(e))
      : localStorage.removeItem(rd),
    localStorage.removeItem(id));
}

function fd(e) {
  let t = {
    a: e.apiKey,
    d: e.databaseURL,
    p: e.projectId,
  };
  return (
    e.authDomain !== `${e.projectId}.firebaseapp.com` && (t.h = e.authDomain),
    e.appId && (t.i = e.appId),
    ud(JSON.stringify(t))
  );
}

function pd(e) {
  try {
    let t = JSON.parse(dd(e));
    return typeof t?.a != `string` ||
      typeof t?.d != `string` ||
      !/^https:\/\//.test(t.d) ||
      typeof t?.p != `string`
      ? null
      : {
          apiKey: t.a,
          databaseURL: t.d,
          projectId: t.p,
          authDomain: t.h || `${t.p}.firebaseapp.com`,
          appId: t.i || void 0,
        };
  } catch {
    return null;
  }
}

function Sd(e) {
  let t = ku(0, `M`);
  (t.addData(e), t.make());
  let n = t.getModuleCount(),
    r = ``;
  for (let e = 0; e < n; e++)
    for (let i = 0; i < n; i++) t.isDark(e, i) && (r += `M${i} ${e}h1v1h-1z`);
  return {
    n,
    d: r,
  };
}

function Cd({ text: e, groesse: t = 260 }) {
  let { n, d: r } = Sd(e);
  return jsx(`svg`, {
    viewBox: `-4 -4 ${n + 8} ${n + 8}`,
    width: t,
    height: t,
    role: `img`,
    "aria-label": `QR-Code der Einladung`,
    style: `background:#fff;border-radius:12px;display:block;margin:0 auto`,
    "shape-rendering": `crispEdges`,
    children: jsx(`path`, {
      d: r,
      fill: `#000`,
    }),
  });
}

function wd(e) {
  let t = /[?&]party=([A-Za-z0-9-]+)/.exec(e),
    n = partyCodeNorm(t ? t[1] : e);
  if (!Xu(n)) return null;
  let r = /[?&]s=([A-Za-z0-9_-]+)/.exec(e);
  return {
    code: n,
    cfg: r ? pd(r[1]) : null,
  };
}

function Td({ onCode: e, onAbbruch: t }) {
  let n = useRef(null),
    [r, i] = useState(``),
    [a, o] = useState(`Halte die Kamera auf den QR-Code des Meisters.`);
  return (
    useEffect(() => {
      let t = null,
        r = !1,
        a = 0,
        s = document.createElement(`canvas`),
        l = s.getContext(`2d`, {
          willReadFrequently: !0,
        });
      return (
        (async () => {
          try {
            if (!navigator.mediaDevices?.getUserMedia)
              throw Error(
                `Dieses Gerät erlaubt hier keinen Kamerazugriff (nur über https).`,
              );
            if (
              ((t = await navigator.mediaDevices.getUserMedia({
                video: {
                  facingMode: `environment`,
                },
                audio: !1,
              })),
              r)
            )
              return;
            let i = n.current;
            ((i.srcObject = t), await i.play());
            let u = window.BarcodeDetector,
              d = u
                ? new u({
                    formats: [`qr_code`],
                  })
                : null,
              f = d
                ? null
                : (
                    await xd(
                      async () => {
                        let { default: e } = await import(`./jsQR.js`).then(
                          (e) => c(e.default),
                        );
                        return {
                          default: e,
                        };
                      },
                      [],
                      import.meta.url,
                    )
                  ).default,
              p = async () => {
                if (!r) {
                  try {
                    let t = null;
                    if (i.readyState >= 2) {
                      if (d) t = (await d.detect(i))[0]?.rawValue ?? null;
                      else if (f && l) {
                        let e = Math.min(640, i.videoWidth),
                          n = Math.round((i.videoHeight / i.videoWidth) * e);
                        ((s.width = e),
                          (s.height = n),
                          l.drawImage(i, 0, 0, e, n),
                          (t =
                            f(l.getImageData(0, 0, e, n).data, e, n)?.data ??
                            null));
                      }
                    }
                    if (t) {
                      let n = wd(t);
                      if (n) {
                        ((r = !0), e(n));
                        return;
                      }
                      o(`Das ist kein Party-Code dieser App.`);
                    }
                  } catch {}
                  a = window.setTimeout(p, 200);
                }
              };
            p();
          } catch (e) {
            i(
              e?.name === `NotAllowedError`
                ? `Kamerazugriff wurde nicht erlaubt. Du kannst ihn in den Website-Einstellungen freigeben oder den Code abtippen.`
                : e?.message || String(e),
            );
          }
        })(),
        () => {
          ((r = !0), clearTimeout(a), t?.getTracks().forEach((e) => e.stop()));
        }
      );
    }, []),
    jsx(`div`, {
      children: [
        r
          ? jsx(`div`, {
              class: `hinweis`,
              children: r,
            })
          : jsx(Fragment, {
              children: [
                jsx(`div`, {
                  style: `position:relative;border-radius:16px;overflow:hidden;background:#000;aspect-ratio:1`,
                  children: [
                    jsx(`video`, {
                      ref: n,
                      playsInline: !0,
                      muted: !0,
                      style: `width:100%;height:100%;object-fit:cover`,
                    }),
                    jsx(`div`, {
                      style: `position:absolute;inset:18%;border:3px solid rgba(255,255,255,.85);border-radius:16px`,
                    }),
                  ],
                }),
                jsx(`p`, {
                  class: `small muted`,
                  style: `text-align:center`,
                  children: a,
                }),
              ],
            }),
        jsx(`button`, {
          class: `btn ton block`,
          onClick: t,
          children: `Abbrechen`,
        }),
      ],
    })
  );
}

// 1.45.5: Fehlermeldungen je Anmeldeart
function anmeldeFehler(art, f) {
  let c = f?.code ?? ``;
  if (c === `auth/operation-not-allowed` || c === `auth/admin-restricted-operation`)
    return Error(
      art === `google`
        ? `Die Anmeldung mit Google ist in Firebase noch nicht eingeschaltet. So geht's: Firebase-Konsole → dein Projekt → Authentication → Anmeldemethode → „Google“ → Aktivieren, Support-E-Mail auswählen → Speichern. Danach hier erneut versuchen.`
        : `Die Anmeldung mit E-Mail und Passwort ist in Firebase noch nicht eingeschaltet. So geht's: Firebase-Konsole → dein Projekt → Authentication → Anmeldemethode → „E-Mail/Passwort“ → Aktivieren → Speichern.`,
    );
  if (c === `auth/unauthorized-domain`)
    return Error(`Diese Web-Adresse (${location.hostname}) ist in Firebase nicht freigegeben. Firebase-Konsole → Authentication → Einstellungen → Autorisierte Domains → „Domain hinzufügen“ → ${location.hostname} eintragen.`);
  return f;
}

async function Ld() {
  try {
    await kennungWechsel(LdRoh, 900); // kurz, sonst sperrt der Browser das Google-Fenster
  } catch (f) {
    throw anmeldeFehler(`google`, f);
  }
}

async function Rd(e, t) {
  try {
    await kennungWechsel(() => RdRoh(e, t));
  } catch (f) {
    throw anmeldeFehler(`email`, f);
  }
}

async function zd(e, t, n) {
  try {
    await kennungWechsel(() => zdRoh(e, t, n));
  } catch (f) {
    throw anmeldeFehler(`email`, f);
  }
}

/** 1.154: Beim An- und Abmelden wechselt die Kennung. Vorher gibt dieses Gerät seine Plätze in den Partys frei, danach nimmt es sie neu ein. */
async function kennungWechsel(tun, frist = 4000) {
  let v = partyServer.value,
    plaetze = partyListe.value.filter((p) => p.rolle === `spieler` && p.heldId);
  await Promise.race([
    Promise.all(plaetze.map((p) => v.setzen(p.code, `mitglieder/${p.heldId}`, null).catch(() => {}))),
    new Promise((ok) => setTimeout(ok, frist)),
  ]);
  try {
    return await tun();
  } finally {
    plaetze.length && setTimeout(() => partyEigenenHeldSenden(!0), 1200);
  }
}
async function LdRoh() {
  let { auth: e, m: t } = await Id(),
    n = new t.GoogleAuthProvider();
  n.setCustomParameters({
    prompt: `select_account`,
  });
  let r = e.currentUser;
  try {
    r?.isAnonymous
      ? await t.linkWithPopup(r, n).catch(async (r) => {
          if (r?.code === `auth/credential-already-in-use`)
            await t.signInWithPopup(e, n);
          else throw r;
        })
      : await t.signInWithPopup(e, n);
  } catch (r) {
    if (
      r?.code === `auth/popup-blocked` ||
      r?.code === `auth/operation-not-supported-in-this-environment`
    )
      await t.signInWithRedirect(e, n);
    else throw r;
  }
}

async function RdRoh(e, t) {
  let { auth: n, m: r } = await Id();
  await r.signInWithEmailAndPassword(n, e.trim(), t);
}

async function zdRoh(e, t, n) {
  let { auth: r, m: i } = await Id(),
    a = r.currentUser,
    o = a?.isAnonymous
      ? await i.linkWithCredential(
          a,
          i.EmailAuthProvider.credential(e.trim(), t),
        )
      : await i.createUserWithEmailAndPassword(r, e.trim(), t);
  (n.trim() &&
    (await i.updateProfile(o.user, {
      displayName: n.trim(),
    })),
    await o.user.reload(),
    (anmeldung.value = {
      uid: o.user.uid,
      name: n.trim(),
      email: o.user.email ?? ``,
      anonym: !1,
      anbieter: `password`,
    }));
}

async function Bd(e) {
  let { auth: t, m: n } = await Id();
  await n.sendPasswordResetEmail(t, e.trim());
}

async function Vd() {
  let { auth: e, m: t } = await Id();
  await kennungWechsel(() => t.signOut(e));
}

async function Hd(e = !0) {
  let { auth: t, m: n } = await Id();
  if (!t.currentUser) {
    if (!e) throw Error(`Nicht angemeldet.`);
    await n.signInAnonymously(t);
  }
  return t.currentUser.getIdToken();
}

function Wd(e, t, n, r) {
  let i = Ud(t),
    a = (e, t) => {
      if (t === i.length) {
        if (r) {
          let t =
            e && typeof e == `object`
              ? {
                  ...e,
                }
              : {};
          for (let [e, r] of Object.entries(n ?? {}))
            r === null ? delete t[e] : (t[e] = r);
          return Object.keys(t).length ? t : null;
        }
        return n ?? null;
      }
      let o =
          e && typeof e == `object`
            ? {
                ...e,
              }
            : {},
        s = a(o[i[t]], t + 1);
      return (
        s == null ? delete o[i[t]] : (o[i[t]] = s),
        Object.keys(o).length ? o : null
      );
    };
  return a(e, 0);
}

async function Yd() {
  let e = firebaseKonfig.value,
    t = [];
  if (!e)
    return [
      {
        name: `Konfiguration`,
        ok: !1,
        text: `Noch keine Konfiguration eingetragen.`,
      },
    ];
  t.push({
    name: `Konfiguration`,
    ok: !0,
    text: `Projekt ${e.projectId}`,
  });
  let n = ``;
  try {
    ((n = await Hd(!0)),
      t.push({
        name: `Anmeldung`,
        ok: !0,
        text: `Anmeldung am Server klappt.`,
      }));
  } catch (e) {
    let n = e?.code ?? ``;
    return (
      t.push({
        name: `Anmeldung`,
        ok: !1,
        text:
          n === `auth/operation-not-allowed` ||
          n === `auth/admin-restricted-operation`
            ? `Die Anmeldemethode „Anonym“ ist nicht aktiviert (Authentication → Anmeldemethode).`
            : Nd(e),
      }),
      t
    );
  }
  let r = new Gd(e.databaseURL, async () => n),
    i = `parties/TEST${Date.now().toString(36).toUpperCase()}`;
  try {
    await r.setzen(`${i}/info`, {
      name: `Verbindungstest`,
      meister: `Test`,
      erstellt: Date.now(),
    });
    let e = await r.lesen(`${i}/info/name`);
    // 1.157: löschen darf man nur den eigenen Zweig, nicht die ganze Party
    (await r.setzen(`${i}/info`, null),
      t.push({
        name: `Datenbank`,
        ok: e === `Verbindungstest`,
        text:
          e === `Verbindungstest`
            ? `Schreiben und Lesen klappt.`
            : `Gelesener Wert stimmt nicht.`,
      }));
  } catch (e) {
    let n = String(e?.message || e);
    t.push({
      name: `Datenbank`,
      ok: !1,
      text: /401/.test(n)
        ? `Keine Berechtigung – die Regeln der Datenbank sind noch nicht eingetragen.`
        : /404/.test(n)
          ? `Datenbank nicht gefunden – stimmt die databaseURL? Ist die Realtime Database angelegt?`
          : /fetch|network/i.test(n)
            ? `Datenbank nicht erreichbar – Internetverbindung und databaseURL prüfen.`
            : n,
    });
  }
  return t;
}

function Zd({ text: e, label: t }) {
  let [n, r] = useState(!1);
  return jsx(`button`, {
    class: `btn ton`,
    onClick: () => {
      kopieren(e).then(() => {
        (r(!0), setTimeout(() => r(!1), 1500));
      });
    },
    children: n ? mz(`Kopiert ✓`) : t,
  });
}

function $d({ open: e, onClose: t, onFertig: n }) {
  let [r, i] = useState(firebaseKonfig.value ? 4 : 0),
    [a, o] = useState(``),
    [s, c] = useState(null),
    [l, u] = useState(!1),
    d = od(a),
    f = location.hostname,
    p = async () => {
      (u(!0), c(null));
      try {
        c(await Yd());
      } finally {
        u(!1);
      }
    },
    m = !!s && s.every((e) => e.ok),
    h = jsx(`button`, {
      class: `btn grow`,
      onClick: () => i(r + 1),
      children: `Erledigt – weiter`,
    });
  return jsx(Sheet, {
    open: e,
    onClose: t,
    children: [
      jsx(`h3`, {
        children: `Server einrichten (Meister)`,
      }),
      jsx(`div`, {
        class: `chips`,
        style: `margin:4px 0 12px`,
        children: Qd.map((e, t) =>
          jsx(
            `button`,
            {
              class: `chip`,
              style:
                t === r
                  ? `background:var(--wahl);color:var(--wahl-text)`
                  : t < r
                    ? `opacity:.7`
                    : ``,
              onClick: () => i(t),
              children: [t < r ? mz(`✓ `) : `${t + 1}. `, e],
            },
            e,
          ),
        ),
      }),
      r === 0 &&
        jsx(Fragment, {
          children: [
            jsx(`p`, {
              children: `Einmalig für die ganze Gruppe. Du brauchst ein Google-Konto; Firebase ist für eine Spielrunde kostenlos (kostenloser „Spark-Tarif“).`,
            }),
            jsx(`ol`, {
              class: `small`,
              style: `padding-left:18px`,
              children: [
                jsx(`li`, {
                  children: `Firebase-Konsole öffnen und mit deinem Google-Konto anmelden.`,
                }),
                jsx(`li`, {
                  children: [
                    `„Projekt erstellen“ (bzw. „Firebase-Projekt erstellen“), Name z. B. `,
                    jsx(`b`, {
                      children: `Herdfeuer`,
                    }),
                    `. Google Analytics brauchst du nicht – ausschalten.`,
                  ],
                }),
                jsx(`li`, {
                  children: `Hinweise zu KI-Funktionen oder Gemini kannst du überspringen.`,
                }),
              ],
            }),
            jsx(`div`, {
              class: `row`,
              children: [
                jsx(`a`, {
                  class: `btn ton grow`,
                  style: `text-decoration:none;text-align:center`,
                  href: Xd,
                  target: `_blank`,
                  rel: `noopener`,
                  children: `Firebase-Konsole öffnen`,
                }),
                h,
              ],
            }),
          ],
        }),
      r === 1 &&
        jsx(Fragment, {
          children: [
            jsx(`ol`, {
              class: `small`,
              style: `padding-left:18px`,
              children: [
                jsx(`li`, {
                  children: [
                    `Links im Menü unter „Produktkategorien“: `,
                    jsx(`b`, {
                      children: `Datenbanken und Speicher → Realtime Database`,
                    }),
                    ` (nicht Firestore) → „Datenbank erstellen“.`,
                  ],
                }),
                jsx(`li`, {
                  children: [
                    `Standort: `,
                    jsx(`b`, {
                      children: `Belgien (europe-west1)`,
                    }),
                    ` – die Daten bleiben in der EU. Lässt sich später nicht ändern.`,
                  ],
                }),
                jsx(`li`, {
                  children: [
                    `„Im `,
                    jsx(`b`, {
                      children: `gesperrten Modus`,
                    }),
                    ` starten“ → Aktivieren.`,
                  ],
                }),
                jsx(`li`, {
                  children: [
                    `Oben erscheint die Adresse der Datenbank, z. B. `,
                    jsx(`code`, {
                      children: `https://herdfeuer-default-rtdb.europe-west1.firebasedatabase.app`,
                    }),
                    `. Danach steht die Realtime Database auch links unter „Projektverknüpfungen“.`,
                  ],
                }),
              ],
            }),
            jsx(`div`, {
              class: `row`,
              children: h,
            }),
          ],
        }),
      r === 2 &&
        jsx(Fragment, {
          children: [
            jsx(`p`, {
              class: `small`,
              children: [
                `In der Realtime Database oben den Reiter `,
                jsx(`b`, {
                  children: `Regeln`,
                }),
                ` öffnen, alles ersetzen durch den Text unten und auf `,
                jsx(`b`, {
                  children: `Veröffentlichen`,
                }),
                ` tippen. Damit sieht jeder nur seine eigenen Helden; Party-Daten nur, wer den Code kennt.`,
              ],
            }),
            jsx(`textarea`, {
              class: `f`,
              readOnly: !0,
              rows: 7,
              style: `font-family:monospace;font-size:var(--fs-mini)`,
              value: FIREBASE_REGELN,
            }),
            jsx(`div`, {
              class: `row`,
              style: `margin-top:8px`,
              children: [
                jsx(Zd, {
                  text: FIREBASE_REGELN,
                  label: `Regeln kopieren`,
                }),
                h,
              ],
            }),
          ],
        }),
      r === 3 &&
        jsx(Fragment, {
          children: [
            jsx(`ol`, {
              class: `small`,
              style: `padding-left:18px`,
              children: [
                jsx(`li`, {
                  children: [
                    `Links im Menü: `,
                    jsx(`b`, {
                      children: `Sicherheit → Authentication`,
                    }),
                    ` → „Jetzt starten“.`,
                  ],
                }),
                jsx(`li`, {
                  children: [
                    `Reiter `,
                    jsx(`b`, {
                      children: `Anmeldemethode`,
                    }),
                    ` – nacheinander aktivieren und jeweils speichern: `,
                    jsx(`b`, {
                      children: `Anonym`,
                    }),
                    ` (für die Party ohne Konto), `,
                    jsx(`b`, {
                      children: `E-Mail/Passwort`,
                    }),
                    ` (nur den ersten Schalter).`,
                  ],
                }),
                jsx(`li`, {
                  children: [
                    `Reiter `,
                    jsx(`b`, {
                      children: `Einstellungen → Autorisierte Domains`,
                    }),
                    ` → „Domain hinzufügen“: `,
                    jsx(`b`, {
                      children: f,
                    }),
                    ` – sonst klappt die Anmeldung nicht.`,
                  ],
                }),
              ],
            }),
            jsx(`div`, {
              class: `row`,
              children: [
                jsx(Zd, {
                  text: f,
                  label: `Domain kopieren`,
                }),
                h,
              ],
            }),
          ],
        }),
      r === 4 &&
        jsx(Fragment, {
          children: [
            jsx(`ol`, {
              class: `small`,
              style: `padding-left:18px`,
              children: [
                jsx(`li`, {
                  children: [
                    `Links oben: `,
                    jsx(`b`, {
                      children: `Einstellungen → Allgemein`,
                    }),
                    ` (früher „Projekteinstellungen“).`,
                  ],
                }),
                jsx(`li`, {
                  children: [
                    `Ganz nach unten zu „Meine Apps“ scrollen, das Web-Symbol `,
                    jsx(`b`, {
                      children: `</>`,
                    }),
                    ` antippen → App-Name `,
                    jsx(`b`, {
                      children: `Herdfeuer`,
                    }),
                    ` → „App registrieren“. „Firebase Hosting“ `,
                    jsx(`b`, {
                      children: `nicht`,
                    }),
                    ` ankreuzen.`,
                  ],
                }),
                jsx(`li`, {
                  children: [
                    `Den angezeigten Block `,
                    jsx(`code`, {
                      children: [`const firebaseConfig = `, `{ … }`],
                    }),
                    ` von `,
                    jsx(`code`, {
                      children: `const`,
                    }),
                    ` bis `,
                    jsx(`code`, {
                      children: `};`,
                    }),
                    ` kopieren und hier einfügen. Darin muss eine Zeile `,
                    jsx(`b`, {
                      children: `databaseURL`,
                    }),
                    ` stehen. Die weiteren Schritte bei Firebase („SDK hinzufügen“ usw.) brauchst du nicht – „Weiter zur Konsole“.`,
                  ],
                }),
                jsx(`li`, {
                  children: `Später findest du den Block wieder unter Einstellungen → Allgemein → Meine Apps → „SDK-Einrichtung und -Konfiguration“ → „Config“.`,
                }),
              ],
            }),
            firebaseKonfig.value &&
              !a &&
              jsx(`div`, {
                class: `hinweis`,
                children: [
                  `Eingetragen: Projekt `,
                  firebaseKonfig.value.projectId,
                  `. Zum Ändern neuen Block einfügen.`,
                ],
              }),
            jsx(`textarea`, {
              class: `f`,
              rows: 6,
              placeholder: `const firebaseConfig = {
  apiKey: "AIza…",
  …
};`,
              value: a,
              onInput: (e) => o(e.target.value),
              style: `font-family:monospace;font-size:var(--fs-hinweis)`,
            }),
            a &&
              !d &&
              jsx(`div`, {
                class: `hinweis`,
                children: `Darin fehlen apiKey oder databaseURL. Steht im Block keine databaseURL, wurde die Realtime Database (Schritt 2) noch nicht angelegt – dann Block neu kopieren.`,
              }),
            jsx(`div`, {
              class: `row`,
              style: `margin-top:8px`,
              children: jsx(`button`, {
                class: `btn grow`,
                disabled: !d && !firebaseKonfig.value,
                onClick: () => {
                  (d && ld(d), o(``), i(5), setTimeout(p, 300));
                },
                children: `Übernehmen und testen`,
              }),
            }),
          ],
        }),
      r === 5 &&
        jsx(Fragment, {
          children: [
            l &&
              jsx(`div`, {
                class: `leer`,
                children: `Teste die Verbindung …`,
              }),
            s &&
              jsx(`div`, {
                class: `list`,
                children: s.map((e) =>
                  jsx(
                    `div`,
                    {
                      class: `item`,
                      children: [
                        jsx(`span`, {
                          style: `color:var(--${e.ok ? `ok` : `bad`});font-weight:700;width:22px`,
                          children: e.ok ? mz(`✓`) : mz(`✗`),
                        }),
                        jsx(`div`, {
                          class: `grow`,
                          children: [
                            jsx(`div`, {
                              class: `t`,
                              children: e.name,
                            }),
                            jsx(`div`, {
                              class: `s`,
                              children: e.text,
                            }),
                          ],
                        }),
                      ],
                    },
                    e.name,
                  ),
                ),
              }),
            m &&
              jsx(`div`, {
                class: `hinweis`,
                style: `margin-top:10px`,
                children: `Fertig! Gründe jetzt die Party und zeig deinen Spielern den QR-Code – sie müssen nichts eintragen.`,
              }),
            jsx(`div`, {
              class: `row`,
              style: `margin-top:10px`,
              children: [
                jsx(`button`, {
                  class: `btn ton grow`,
                  disabled: l,
                  onClick: p,
                  children: `Erneut testen`,
                }),
                jsx(`button`, {
                  class: `btn grow`,
                  disabled: !m,
                  onClick: () => {
                    (t(), n?.());
                  },
                  children: `Weiter zur Party`,
                }),
              ],
            }),
          ],
        }),
    ],
  });
}

// 1.21: Kennung des Geräts beim Party-Server (für die Schreibrechte)
async function meineUid() {
  if (!firebaseKonfig.value) return ``;
  try {
    await Hd(!0);
    let { auth: e } = await Id();
    return e.currentUser?.uid ?? ``;
  } catch {
    return ``;
  }
}

async function meisterKennungSichern(e) {
  try {
    let t = await meineUid();
    if (!t) return;
    let n = await partyServer.value.lesen(e, `info`);
    n &&
      !n.meisterUid &&
      (await partyServer.value.ergaenzen(e, `info`, { meisterUid: t }));
  } catch {}
}

function partyGleich(a, b) {
  return !!a && !!b && a.code === b.code && a.rolle === b.rolle && (a.heldId ?? ``) === (b.heldId ?? ``);
}

function partyListeSpeichern(l) {
  ((partyListe.value = l), localStorage.setItem(PARTYS_KEY, JSON.stringify(l)));
}

/** 1.159: Partys über das Konto abgleichen (users/uid/partys). Entfernt wird nur mit Vermerk ({ weg: Zeit }), nie, weil etwas fehlt.
 *  `bekannt` = { Schlüssel: entf } der Einträge, die hier und auf dem Server zusammen standen. */
const partySchluessel = (p) => `${p.code}_${p.rolle}_${p.heldId || `x`}`.replace(/[^\w-]/g, `_`);
function partyAbgleich(lokal, fern, bekannt = {}, geloescht = {}) {
  let hier = new Map(lokal.map((p) => [partySchluessel(p), p])),
    dort = new Map(Object.entries(fern ?? {}).filter(([, p]) => p?.code && p?.rolle && !p.weg)),
    vermerk = (k) => !!fern?.[k]?.weg,
    entf = (p) => Number(p?.entf) || 0,
    geaendert = !1,
    hoch = [],
    liste = lokal.flatMap((p) => {
      let k = partySchluessel(p), d = dort.get(k);
      // auf einem anderen Gerät verlassen
      if (vermerk(k) && k in bekannt) return ((geaendert = !0), []);
      // neu beigetreten, nachdem der Meister den Helden entfernt hatte: der spätere Beitritt gilt
      if (d && entf(d) > entf(p)) return ((geaendert = !0), [{ ...p, entf: entf(d) }]);
      (!d || entf(p) > entf(d)) && hoch.push([k, p]);
      return [p];
    }),
    neu = [],
    weg = [];
  for (let [k, d] of dort)
    if (!hier.has(k)) {
      if (k in bekannt && entf(d) <= bekannt[k]) weg.push(k);
      else d.rolle === `spieler` && geloescht[d.heldId] ? weg.push(k) : neu.push({ ...d });
    }
  liste = [...liste, ...neu];
  return { liste, hoch, weg, geaendert: geaendert || neu.length > 0, bekannt: Object.fromEntries([...liste.filter((p) => dort.has(partySchluessel(p))).map((p) => [partySchluessel(p), entf(p)]), ...weg.map((k) => [k, entf(dort.get(k))])]) };
}

function lfAktiv(e) {
  (partySitzung.value === e || partyGleich(partySitzung.value, e)) && e
    ? null
    : ((partySitzung.value = e),
      // 1.157: die zuletzt benutzte Party steht vorn, damit sie nach dem Neuladen und beim Moduswechsel wieder aktiv ist
      e && partyListe.value.some((t) => partyGleich(t, e)) && !partyGleich(partyListe.value[0], e) && partyListeSpeichern([e, ...partyListe.value.filter((t) => !partyGleich(t, e))]),
      e ? localStorage.setItem(ef, JSON.stringify(e)) : localStorage.removeItem(ef),
      cf());
}

function lf(e) {
  (e && partyListeSpeichern([e, ...partyListe.value.filter((t) => !partyGleich(t, e) && !(t.code === e.code && t.rolle === e.rolle && t.rolle === `meister`))]),
    lfAktiv(e));
}

function partyFuerHeld(id) {
  return partyListe.value.find((e) => e.heldId && e.heldId === id) ?? null;
}

async function partyGruenden(e, t) {
  let n = partyCodeNeu();
  return (
    await partyServer.value.setzen(n, `info`, {
      name: e.trim() || `Heldengruppe`,
      meister: t.trim() || `Meister`,
      meisterUid: await meineUid(),
      erstellt: Date.now(),
    }),
    lf({
      code: n,
      rolle: `meister`,
      name: t.trim() || `Meister`,
    }),
    // 1.84: Meisterschlüssel sofort anlegen (vorher erst beim Öffnen der Party-Seite)
    await meisterRechtPruefen(),
    n
  );
}

async function partyBeitreten(e, t, n) {
  let r = partyCodeNorm(e);
  let info = await partyServer.value.lesen(r, `info`);
  if (!info)
    throw Error(
      `Party ${r} nicht gefunden${partyServer.value.art === `lokal` ? ` (ohne Server nur auf diesem Gerät)` : ``}.`,
    );
  (lf({
    code: r,
    rolle: t,
    heldId: n,
    name: t === `meister` ? `Meister` : ``,
    // Stand beim Beitritt: nur ein späteres Entfernen zählt, ohne die Uhren der Geräte zu vergleichen
    entf: info.entfernt?.[n] ?? 0,
  }),
    einladungVergessen(),
    t === `spieler` && partyEigenenHeldSenden());
}

/** 1.157.1: offene Post und Marken eines Helden, immer vor dem Mitglied löschen (danach fehlen dem Spieler die Rechte) */
const spurenLoeschen = (code, id) => Promise.all([`aktionen`, `kartemarker`, `begleitermarker`].map((x) => partyServer.value.setzen(code, `${x}/${id}`, null).catch(() => {})));
async function partyVerlassen() {
  let e = partySitzung.value;
  e && partyListeSpeichern(partyListe.value.filter((t) => !partyGleich(t, e)));
  if (e?.rolle === `spieler` && e.heldId)
    try {
      await spurenLoeschen(e.code, e.heldId);
      await partyServer.value.setzen(e.code, `mitglieder/${e.heldId}`, null);
    } catch {
      // ohne Netz: das Mitglied wird entfernt, sobald wieder eine Verbindung besteht
      rausMerken([...rausListe(), { code: e.code, heldId: e.heldId }]);
    }
  lf(null);
}
const RAUS_KEY = `dsa41.partys.raus`,
  rausListe = () => { try { return JSON.parse(localStorage.getItem(RAUS_KEY) || `[]`); } catch { return []; } },
  rausMerken = (l) => (l.length ? localStorage.setItem(RAUS_KEY, JSON.stringify(l)) : localStorage.removeItem(RAUS_KEY));
/** 1.159: ohne Netz verlassene Partys nachholen; wer inzwischen wieder beigetreten ist, bleibt */
async function partyRausNachholen() {
  for (let x of rausListe()) {
    if (!partyListe.value.some((p) => p.code === x.code && p.heldId === x.heldId))
      try {
        await spurenLoeschen(x.code, x.heldId);
        await partyServer.value.setzen(x.code, `mitglieder/${x.heldId}`, null);
      } catch (e) {
        if (e?.netz) return;
      }
    rausMerken(rausListe().filter((y) => y.code !== x.code || y.heldId !== x.heldId));
  }
}

async function pf(e) {
  let t = partySitzung.value;
  t &&
    (await partyServer.value.setzen(t.code, `info/entfernt/${e}`, Date.now()),
    await spurenLoeschen(t.code, e),
    await partyServer.value.setzen(t.code, `mitglieder/${e}`, null),
    await partyServer.value.setzen(t.code, `belohnungen/${e}`, null));
}

async function belohnungSenden(e, t) {
  let n = partySitzung.value;
  if (!n) throw Error(`Keine Party verbunden.`);
  let r = partyDaten.value?.mitglieder ?? {};
  for (let i of e) {
    let e = t.id + `-` + i.slice(0, 6),
      a = {
        ...t,
        id: e,
        von: n.name || `Meister`,
        t: Date.now(),
      };
    (await partyServer.value.setzen(n.code, `belohnungen/${i}/${e}`, a),
      await partyServer.value.setzen(n.code, `verlauf/${e}`, {
        an: i,
        anName: r[i]?.held ?? i,
        text: ed(a) + (t.text ? ` – ${t.text}` : ``),
        t: a.t,
      }));
  }
}

async function gf(e) {
  let t = partySitzung.value;
  if (!t?.heldId) return [];
  let n = [];
  // 1.154: jede Belohnung zählt genau einmal, auch bei Doppeltipp oder ohne Netz
  if (istErledigt(alleHelden.value.find((x) => x.id === t.heldId), e.id)) return [];
  if (
    !br(t.heldId, (t) => {
      erledigen(t, e.id);
      let r = nd(t, e);
      return ((n = r.hinweise), r.text);
    }, !0)
  )
    throw Error(
      `Der Held dieser Party ist auf diesem Gerät nicht mehr vorhanden.`,
    );
  // ohne Netz räumt die ErledigtWache später auf dem Server auf
  await partyServer.value
    .setzen(t.code, `belohnungen/${t.heldId}/${e.id}`, null)
    .then(() => partyServer.value.ergaenzen(t.code, `verlauf/${e.id}`, { angenommen: Date.now() }))
    .catch(() => {});
  partyEigenenHeldSenden();
  return n;
}

async function _f(e) {
  let t = partySitzung.value;
  t?.heldId &&
    (await partyServer.value.setzen(
      t.code,
      `belohnungen/${t.heldId}/${e.id}`,
      null,
    ),
    await partyServer.value.ergaenzen(t.code, `verlauf/${e.id}`, {
      angenommen: -Date.now(),
    }));
}

// 1.37.1: Firebase speichert leere Listen/Objekte nicht – beim Empfang ergänzen
function partyNorm(e) {
  if (!e || typeof e !== `object`) return e;
  for (let t of Object.values(e.mitglieder ?? {}))
    t && ((t.zustaende ??= []), (t.geld ??= {}), (t.wunden ??= 0));
  // 1.169: gleiche Heldennamen unterscheidbar machen
  let _n = {};
  for (let id of Object.keys(e.mitglieder ?? {}).sort()) {
    let m = e.mitglieder[id], k = m?.held;
    k && (_n[k] = (_n[k] || 0) + 1) > 1 && !/ \(\d+\)$/.test(k) && (m.held = `${k} (${_n[k]})`);
  }
  for (let t of Object.values(e.belohnungen ?? {}))
    for (let n of Object.values(t ?? {}))
      n && typeof n === `object` && ((n.items ??= []), (n.se ??= []), (n.geld ??= {}));
  for (let t of Object.values(e.bilder ?? {})) t && (t.an ??= null);
  for (let t of Object.values(e.anfragen ?? {})) t && ((t.an ??= null), (t.antworten ??= {}));
  for (let t of Object.values(e.mitglieder ?? {})) if (t?.details) for (let k of [`talente`, `kampf`, `zauber`, `liturgien`, `sf`, `vn`, `inventar`, `waffen`]) t.details[k] ??= [];
  for (let t of Object.values(e.verlauf ?? {}))
    t && typeof t === `object` && ((t.items ??= []), (t.se ??= []), (t.geld ??= {}));
  // 1.154: Anmeldungen neuer Geräte reisen als Wurf, gehören aber nicht in die Wurfliste
  let g = Object.entries(e.wuerfe ?? {}).filter(([, w]) => w?.art === `geraet`);
  if (g.length) return { ...e, geraete: Object.fromEntries(g), wuerfe: Object.fromEntries(Object.entries(e.wuerfe).filter(([, w]) => w?.art !== `geraet`)) };
  return e;
}

function kf(e) {
  e.cfg &&
    (firebaseKonfig.value
      ? md(firebaseKonfig.value, e.cfg) || (Of.value = e.cfg)
      : ld(e.cfg));
}

function jf() {
  let e = rf.value,
    t =
      e.s === `online`
        ? `var(--ok)`
        : e.s === `fehler`
          ? `var(--bad)`
          : `var(--warn)`,
    n =
      e.s === `online`
        ? of.value === `lokal`
          ? `nur dieses Gerät`
          : `live verbunden`
        : e.s === `verbinde`
          ? `verbinde …`
          : e.s === `fehler`
            ? `Fehler`
            : `getrennt`;
  return jsx(`span`, {
    class: `small`,
    title: e.text,
    children: [
      jsx(`span`, {
        style: {
          display: `inline-block`,
          width: `9px`,
          height: `9px`,
          borderRadius: `50%`,
          background: t,
          marginRight: `6px`,
        },
      }),
      n,
      e.text && e.s !== `online` ? ` – ${e.text}` : ``,
    ],
  });
}

function PartyBeitreten() {
  let e = aktHeld.value,
    [t, n] = useState(!1),
    [r, i] = useState(!1),
    [a, o] = useState(``),
    [s, c] = useState(``),
    [l, u] = useState(Df || einladungGemerkt()),
    _mm = appModus.value === `meister`,
    [d, f] = useState(_mm ? `meister` : `spieler`),
    [p, m] = useState(e?.id ?? ``),
    [h, g] = useState(``),
    [_, v] = useState(!1),
    y = async (e) => {
      (g(``), v(!0));
      try {
        await e();
      } catch (e) {
        g(fehlerText(e));
      } finally {
        v(!1);
      }
    };
  return jsx(Fragment, {
    children: [
      jsx(`div`, {
        class: `card`,
        children: jsx(`div`, {
          class: `row`,
          children: [
            jsx(`div`, {
              class: `grow`,
              children: [
                jsx(`b`, {
                  children: `Verbindung`,
                }),
                jsx(`div`, {
                  class: `small muted`,
                  children: firebaseKonfig.value
                    ? `Server ${firebaseKonfig.value.projectId}${anmeldung.value && !anmeldung.value.anonym ? ` · angemeldet als ${anmeldung.value.name || anmeldung.value.email}` : ``}`
                    : `kein Server – Party nur auf diesem Gerät`,
                }),
              ],
            }),
            jsx(`button`, {
              class: `btn ton`,
              onClick: () => {
                _mm ? (meisterSicht.value = `konto`) : (offeneSicht.value = `konto`);
              },
              children: `Konto`,
            }),
          ],
        }),
      }),
      Of.value &&
        jsx(`div`, {
          class: `hinweis`,
          children: [
            `Die Einladung nutzt einen anderen Server (Projekt „`,
            Of.value.projectId,
            `“) als dein eingetragener.`,
            jsx(`div`, {
              class: `row`,
              style: `margin-top:8px`,
              children: [
                jsx(`button`, {
                  class: `btn ton grow`,
                  onClick: () => {
                    Of.value = null;
                  },
                  children: `Behalten`,
                }),
                jsx(`button`, {
                  class: `btn grow`,
                  onClick: () => {
                    (ld(Of.value), (Of.value = null));
                  },
                  children: `Server übernehmen`,
                }),
              ],
            }),
          ],
        }),
      jsx(`div`, {
        class: `card`,
        children: [
          jsx(`h2`, {
            children: _mm ? `Bestehende Party öffnen` : `Party beitreten`,
          }),
          jsx(`p`, {
            class: `small muted`,
            children: _mm ? `Du leitest schon eine Party, z. B. auf einem anderen Gerät? Code eingeben oder QR-Code scannen.` : `Am einfachsten: den QR-Code des Meisters scannen – Server und Code werden automatisch übernommen.`,
          }),
          jsx(`label`, {
            class: `fl`,
            children: `Party-Code (vom Meister)`,
          }),
          jsx(`div`, {
            class: `row`,
            style: `gap:8px`,
            children: [
              jsx(`input`, {
                class: `f grow`,
                placeholder: `z. B. K7MQ2RXA`,
                value: l,
                onInput: (e) => u(partyCodeNorm(e.target.value)),
                style: `letter-spacing:.15em;font-weight:600`,
              }),
              jsx(`button`, {
                class: `btn ton`,
                onClick: () => n(!0),
                "aria-label": `QR-Code scannen`,
                children: `QR scannen`,
              }),
            ],
          }),
          jsx(`div`, {
            style: `height:10px`,
          }),

          d === `spieler` &&
            jsx(Fragment, {
              children: [
                jsx(`label`, {
                  class: `fl`,
                  children: `Mit diesem Helden`,
                }),
                jsx(`select`, {
                  class: `f`,
                  value: p,
                  onChange: (e) => m(e.target.value),
                  children: alleHelden.value.map((e) =>
                    jsx(
                      `option`,
                      {
                        value: e.id,
                        children: [
                          e.name || `Unbenannt`,
                          e.profession ? ` (${e.profession})` : ``,
                        ],
                      },
                      e.id,
                    ),
                  ),
                }),
              ],
            }),
          jsx(`button`, {
            class: `btn block`,
            style: `margin-top:14px`,
            disabled: _ || !Xu(l) || (d === `spieler` && !p),
            onClick: () =>
              y(() => partyBeitreten(l, d, d === `spieler` ? p : void 0)),
            children: _mm ? `Als Meister öffnen` : `Beitreten`,
          }),
        ],
      }),
      !_mm &&
        jsx(`button`, {
          class: `btn ton block`,
          style: `margin-bottom:12px`,
          onClick: () => modusSetzen(`meister`),
          children: `Du leitest die Runde? Als Meister wechseln`,
        }),
      _mm &&
      jsx(`div`, {
        class: `card`,
        style: `order:-1`,
        children: [
          jsx(`h2`, {
            children: `Neue Party gründen`,
          }),
          firebaseKonfig.value
            ? jsx(`div`, {
                class: `small muted`,
                children: [
                  `Server: `,
                  firebaseKonfig.value.projectId,
                  ` · `,
                  jsx(`button`, {
                    class: `btn txt`,
                    style: `padding:0`,
                    onClick: () => i(!0),
                    children: `Assistent / Verbindungstest`,
                  }),
                ],
              })
            : jsx(`div`, {
                class: `hinweis`,
                children: [
                  `Damit deine Spieler mit eigenen Handys teilnehmen, richte zuerst einmalig den Server ein (ca. 10 Minuten).`,
                  jsx(`button`, {
                    class: `btn block`,
                    style: `margin-top:8px`,
                    onClick: () => i(!0),
                    children: `Server einrichten (Assistent)`,
                  }),
                ],
              }),
          jsx(`label`, {
            class: `fl`,
            children: `Name der Gruppe`,
          }),
          jsx(`input`, {
            class: `f`,
            placeholder: `z. B. Die Borbarad-Runde`,
            value: a,
            onInput: (e) => o(e.target.value),
          }),
          jsx(`label`, {
            class: `fl`,
            children: `Dein Name als Meister`,
          }),
          jsx(`input`, {
            class: `f`,
            placeholder: `Meister`,
            value: s,
            onInput: (e) => c(e.target.value),
          }),
          jsx(`button`, {
            class: `btn block`,
            style: `margin-top:14px`,
            disabled: _,
            onClick: () => y(() => partyGruenden(a, s)),
            children: `Party gründen`,
          }),
        ],
      }),
      h &&
        jsx(`div`, {
          class: `hinweis`,
          children: h,
        }),
      jsx($d, {
        open: r,
        onClose: () => i(!1),
      }),
      jsx(Sheet, {
        open: t,
        onClose: () => n(!1),
        children: [
          jsx(`h3`, {
            children: `QR-Code scannen`,
          }),
          t &&
            jsx(Td, {
              onCode: (e) => {
                (u(e.code), kf(e), sheetSchliessen());
              },
              onAbbruch: () => sheetSchliessen(),
            }),
        ],
      }),
    ],
  });
}

function PartyBalken({ n: e, v: t, m: n, c: r }) {
  return n
    ? jsx(`div`, {
        style: {
          "--c": r,
          flex: `1 1 0`,
          minWidth: `60px`,
        },
        children: [
          jsx(`div`, {
            class: `small`,
            children: [
              jsx(`span`, {
                class: `muted`,
                children: e,
              }),
              ` `,
              jsx(`b`, {
                children: t,
              }),
              jsx(`span`, {
                class: `muted`,
                children: [`/`, n],
              }),
            ],
          }),
          jsx(`div`, {
            class: `bar`,
            children: jsx(`i`, {
              style: {
                width: `${Math.max(0, Math.min(100, (t / Math.max(1, n)) * 100))}%`,
              },
            }),
          }),
        ],
      })
    : null;
}

function PartyMitglied({ id: e, m: t, eigen: n, wahl: r, onWahl: i }) {
  let a = Date.now() - t.t > 6e5;
  return jsx(`div`, {
    class: `card`,
    style: n ? `outline:2px solid var(--accent-soft)` : ``,
    children: [
      jsx(`div`, {
        class: `row`,
        children: [
          i &&
            jsx(`input`, {
              type: `checkbox`,
              checked: r,
              onChange: (e) => i(e.target.checked),
              style: `width:20px;height:20px`,
              "aria-label": `${t.held} auswählen`,
            }),
          jsx(Avatar, {
            bild: t.bild || portraitPfad(t.klasse, t.geschlecht),
            name: t.held,
            groesse: 40,
          }),
          jsx(`div`, {
            class: `grow`,
            children: [
              jsx(`b`, {
                children: t.held,
              }),
              n &&
                jsx(`span`, {
                  class: `small muted`,
                  children: ` · du`,
                }),
              jsx(`div`, {
                class: `small muted`,
                children: [t.profession, t.name && `Spieler: ${t.name}`]
                  .filter(Boolean)
                  .join(` · `),
              }),
            ],
          }),
          jsx(`div`, {
            class: `small muted`,
            style: `text-align:right`,
            children: [
              `AP `,
              t.apFrei,
              ` frei`,
              jsx(`br`, {}),
              a ? `Stand ${zeitKurz(t.t)}` : `aktuell`,
            ],
          }),
        ],
      }),
      jsx(`div`, {
        class: `row`,
        style: `margin-top:8px;gap:12px;flex-wrap:wrap`,
        children: [
          jsx(PartyBalken, {
            n: `LeP`,
            v: t.lep,
            m: t.lepMax,
            c: `var(--lep)`,
          }),
          jsx(PartyBalken, {
            n: `AuP`,
            v: t.aup,
            m: t.aupMax,
            c: `var(--aup)`,
          }),
          jsx(PartyBalken, {
            n: `AsP`,
            v: t.asp,
            m: t.aspMax,
            c: `var(--asp)`,
          }),
          jsx(PartyBalken, {
            n: `KaP`,
            v: t.kap,
            m: t.kapMax,
            c: `var(--kap)`,
          }),
        ],
      }),
      (t.wunden > 0 || t.zustand || (t.zustaende ?? []).length > 0) &&
        jsx(`div`, {
          class: `chips`,
          style: `margin-top:8px`,
          children: [
            t.wunden > 0 &&
              jsx(`span`, {
                class: `chip`,
                style: `color:var(--bad)`,
                children: [t.wunden, ` Wunde`, t.wunden > 1 ? `n` : ``],
              }),
            t.zustand &&
              jsx(`span`, {
                class: `chip`,
                children: t.zustand,
              }),
            (t.zustaende ?? []).map((e) =>
              jsx(
                `span`,
                {
                  class: `chip`,
                  children: e,
                },
                e,
              ),
            ),
          ],
        }),
      jsx(`div`, {
        class: `small muted`,
        style: `margin-top:6px`,
        children: [
          t.geld.D,
          ` D · `,
          t.geld.S,
          ` S · `,
          t.geld.H,
          ` H · `,
          t.geld.K,
          ` K`,
          istMeister.value &&
            jsx(`button`, {
              class: `btn txt gefahr`,
              style: `float:right;padding:0`,
              onClick: () => {
                confirm(`${t.held} aus der Party entfernen?`) && pf(e);
              },
              children: `entfernen`,
            }),
        ],
      }),
    ],
  });
}

// --- 1.16: Reiter Spieltisch ---
function SpielMeta(e) {
  let t = [
    e.rasse,
    e.kultur,
    e.geschlecht && e.geschlecht !== `offen` ? e.geschlecht : ``,
    e.alter ? `${e.alter} Jahre` : ``,
    e.groesse ? `${String(e.groesse).replace(`.`, `,`)} Schritt` : ``,
    e.gewicht ? `${e.gewicht} Stein` : ``,
    e.haar ? `Haar ${e.haar}` : ``,
    e.augen ? `Augen ${e.augen}` : ``,
  ].filter(Boolean);
  return t;
}

function SpielKarte(p) {
  // 1.48: Meister klappt die Karte auf und sieht alle freigegebenen Werte
  let [auf, setAuf] = useState(!1),
    m = p.m;
  if (!istMeister.value) return jsx(SpielKarteBasis, p);
  return jsx(`div`, {
    class: `spielkarte-klapp` + (auf ? ` auf` : ``),
    children: [
      jsx(`div`, {
        role: `button`,
        tabIndex: 0,
        "aria-expanded": auf,
        "aria-label": `${m?.held || `Held`}: Werte ${auf ? `zuklappen` : `aufklappen`}`,
        onClick: () => setAuf(!auf),
        onKeyDown: (e) => (e.key === `Enter` || e.key === ` `) && (e.preventDefault(), setAuf(!auf)),
        children: [jsx(SpielKarteBasis, p), jsx(`div`, { class: `klapp-hinweis small`, children: [auf ? `Werte zuklappen` : m?.details ? `Alle Werte anzeigen` : `Mehr anzeigen`, jsx(`span`, { class: `pf` + (auf ? ` auf` : ``), "aria-hidden": `true`, children: Icon.pfeil })] })],
      }),
      auf &&
        jsx(`div`, {
          class: `card werte-erweitert`,
          children: m?.details
            ? jsx(WerteVoll, { m })
            : jsx(`div`, { class: `small muted`, children: `${m?.held || `Dieser Held`} hat seine Werte nicht freigegeben. Der Spieler kann das unter Party → „Meister darf meine Werte sehen“ einschalten.` }),
        }),
    ],
  });
}

function WerteVoll({ m }) {
  let d = m.details,
    eig = Object.entries(d.eig ?? {}),
    block = (t, l) =>
      l?.length > 0 &&
      jsx(`section`, {
        class: `werte-block`,
        children: [jsx(`h4`, { children: [t, jsx(`span`, { class: `muted`, children: ` ${l.length}` })] }), jsx(`div`, { class: `werte-chips`, children: l.map((x, i) => jsx(`span`, { children: x }, i)) })],
      });
  return jsx(Fragment, {
    children: [
      eig.length > 0 &&
        jsx(`section`, {
          class: `werte-block`,
          children: [jsx(`h4`, { children: `Eigenschaften` }), jsx(`div`, { class: `werte-eig`, children: eig.map(([k, v]) => jsx(`div`, { children: [jsx(`span`, { children: k }), jsx(`b`, { children: v })] }, k)) })],
        }),
      block(`Vor- und Nachteile`, d.vn),
      block(`Sonderfertigkeiten`, d.sf),
      block(`Kampftalente`, d.kampf),
      block(`Waffen`, d.waffen),
      block(`Talente`, d.talente),
      block(`Zauber`, d.zauber),
      block(`Liturgien`, d.liturgien),
      block(`Inventar`, d.inventar),
    ],
  });
}

function SpielKarteBasis({ m: e, eigen: t, platz: n }) {
  let r = Date.now() - e.t > 6e5,
    i = (e.wundenZonen ?? []).map((e, t) => [t, e]).filter(([, e]) => e > 0),
    a = (e.zustand || ``).split(` · `)[0];
  return jsx(`div`, {
    class: `card spiel-karte` + (t ? ` eigen` : ``),
    children: [
      jsx(`div`, {
        class: `row`,
        style: `align-items:flex-start;gap:12px`,
        children: [
          jsx(Avatar, {
            bild: e.bild || portraitPfad(e.klasse, e.geschlecht),
            name: e.held,
            groesse: 64,
          }),
          jsx(`div`, {
            class: `grow`,
            children: [
              jsx(`div`, {
                class: `spiel-name`,
                children: [
                  e.held,
                  t &&
                    jsx(`span`, {
                      class: `small muted`,
                      children: ` · du`,
                    }),
                ],
              }),
              e.name &&
                jsx(`div`, {
                  class: `small muted`,
                  children: [`Spieler: `, e.name],
                }),
              jsx(`div`, {
                class: `spiel-meta`,
                children: SpielMeta(e).join(` · `) || `keine Angaben`,
              }),
            ],
          }),
          typeof e.ini == `number` &&
            jsx(`div`, {
              class: `spiel-ini`,
              title: `Initiative`,
              children: [
                jsx(`div`, {
                  class: `small`,
                  children: n ? `${n}.` : `INI`,
                }),
                jsx(`b`, {
                  children: e.ini,
                }),
              ],
            }),
        ],
      }),
      jsx(`div`, {
        class: `row`,
        style: `margin-top:10px;gap:12px;flex-wrap:wrap`,
        children: [
          jsx(PartyBalken, {
            n: `LeP`,
            v: e.lep,
            m: e.lepMax,
            c: `var(--lep)`,
          }),
          jsx(PartyBalken, {
            n: `AuP`,
            v: e.aup,
            m: e.aupMax,
            c: `var(--aup)`,
          }),
          jsx(PartyBalken, {
            n: `AsP`,
            v: e.asp,
            m: e.aspMax,
            c: `var(--asp)`,
          }),
          jsx(PartyBalken, {
            n: `KaP`,
            v: e.kap,
            m: e.kapMax,
            c: `var(--kap)`,
          }),
        ],
      }),
      jsx(`div`, {
        class: `chips`,
        style: `margin-top:8px`,
        children: [
          jsx(`span`, {
            class: `chip` + (a && a !== `in Ordnung` ? ` warn` : ``),
            children: (a || `in Ordnung`).replace(/^in Ordnung · /, ``),
          }),
          e.zonen === !1
            ? e.wunden > 0 &&
              jsx(`span`, {
                class: `chip`,
                style: `color:var(--bad)`,
                children: [e.wunden, ` Wunde`, e.wunden > 1 ? `n` : ``],
              })
            : i.map(([e, t]) =>
                jsx(
                  `span`,
                  {
                    class: `chip`,
                    style: `color:var(--bad)`,
                    children: [ZONEN[e], ` `, t],
                  },
                  `w` + e,
                ),
              ),
          (e.zustaende ?? []).map((e) =>
            jsx(
              `span`,
              {
                class: `chip`,
                children: e,
              },
              e,
            ),
          ),
        ],
      }),
      jsx(BegleiterParty, { m: e }),
      r &&
        jsx(`div`, {
          class: `small muted`,
          style: `margin-top:4px`,
          children: [`Stand `, zeitKurz(e.t)],
        }),
    ],
  });
}

function wurfId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function wurfEintrag(e, t) {
  let n = aktHeld.value;
  return JSON.parse(
    JSON.stringify({
      t: Date.now(),
      von: t.rolle === `meister` ? `Meister` : n?.name || `Held`,
      held: t.heldId || ``,
      titel: e.titel || ``,
      text: e.text || ``,
      art: wurfArt(e),
      w20: istW20Wurf(e),
      // bei W20-Würfen nur die W20 teilen, sonst zählten W6 in der Tabelle als W20
      wuerfel: (e.wuerfel || []).filter((x) => !istW20Wurf(e) || (x?.s ?? 20) === 20).map((e) => e?.w ?? e).filter((e) => typeof e == `number`).slice(0, 12),
      schritte: (e.schritte || []).slice(0, 18).map((e) => [String(e?.text ?? e?.[0] ?? ``), String(e?.wert ?? e?.[1] ?? ``)]),
    }),
  );
}

async function wuerfeKuerzen(e, t) {
  try {
    let n = await meineUid(),
      r = istMeister.value,
      i = Object.entries((t ? verdecktWuerfe.value : partyDaten.value?.wuerfe) ?? {})
        .sort((e, t) => (t[1]?.t ?? 0) - (e[1]?.t ?? 0))
        .slice(WUERFE_MAX)
        // Ergebnisse noch offener verdeckter Proben bleiben
        .filter(([k]) => !Object.keys(partyDaten.value?.anfragen ?? {}).some((x) => k.startsWith(`probe-${x}-`)));
    for (let [a, o] of i)
      (r || o?.uid === n) &&
        (t ? await partyServer.value.verdecktSetzen(e, a, null) : await partyServer.value.setzen(e, `wuerfe/${a}`, null));
  } catch {}
}

function wurfTeilen(e) {
  let t = partySitzung.value;
  if (!t || !e || (!e.text && !e.titel)) return;
  let n = verdecktNaechster.value && t.rolle !== `meister`,
    r = wurfId(),
    i = wurfEintrag(e, t);
  ((verdecktNaechster.value = !1),
    n &&
      (i.verdeckt = !0,
      (eigeneVerdeckt.value = Object.fromEntries(
        Object.entries({ ...eigeneVerdeckt.value, [r]: { ...i, code: t.code } })
          .sort((e, t) => t[1].t - e[1].t)
          .slice(0, 3 * WUERFE_MAX),
      )),
      (() => {
        try {
          localStorage.setItem(EIGEN_VERDECKT_KEY, JSON.stringify(eigeneVerdeckt.value));
        } catch {}
      })()),
    meineUid()
      .then((e) => ((i.uid = e), n ? partyServer.value.verdecktSetzen(t.code, r, i) : partyServer.value.setzen(t.code, `wuerfe/${r}`, i)))
      .then(() => wuerfeKuerzen(t.code, !1))
      .catch((e) => {
        rf.value = { s: `fehler`, text: `Wurf nicht geteilt: ` + (e?.message || String(e)) };
      }));
}

function VerdecktSchalter() {
  let e = partySitzung.value;
  return !e || e.rolle === `meister`
    ? null
    : jsx(`label`, {
        class: `row small verdeckt-schalter`,
        children: [
          jsx(`input`, {
            type: `checkbox`,
            checked: verdecktNaechster.value,
            onChange: (e) => (verdecktNaechster.value = e.currentTarget.checked),
          }),
          jsx(`span`, { children: `Verdeckt würfeln – nur der Meister sieht das Ergebnis` }),
        ],
      });
}

function WuerfeKarte() {
  let e = partySitzung.value,
    t = partyDaten.value,
    [n, r] = useState(null),
    [wer, setWer] = useState(``);
  if (!e) return null;
  let i = Object.entries({
    ...(t?.wuerfe ?? {}),
    ...(e.rolle === `meister` ? (verdecktWuerfe.value ?? {}) : Object.fromEntries(Object.entries(eigeneVerdeckt.value).filter(([, x]) => !x.code || x.code === e.code))),
  })
    .filter(([, e]) => e && e.t)
    .sort((e, t) => t[1].t - e[1].t)
    .slice(0, WUERFE_MAX),
    personen = [...new Set(i.map(([, x]) => x.von).filter(Boolean))],
    gefiltert = wer ? i.filter(([, x]) => x.von === wer) : i,
    a = (e) => new Date(e).toLocaleTimeString(`de-DE`, { hour: `2-digit`, minute: `2-digit` });
  let statZeile = (name, liste) => {
    let st = wurfStatistik(liste);
    return jsx(`tr`, { children: [jsx(`th`, { scope: `row`, children: name }), jsx(`td`, { children: st.n }), jsx(`td`, { children: st.schnitt === null ? `–` : st.schnitt.toLocaleString(`de-DE`, { maximumFractionDigits: 1 }) }), jsx(`td`, { class: st.einsen ? `lage-z best` : ``, children: st.einsen }), jsx(`td`, { class: st.zwanziger ? `lage-z schwach` : ``, children: st.zwanziger })] }, name);
  };
  return jsx(`div`, {
    class: `card`,
    children: [
      jsx(`b`, { children: `Letzte Würfe` }),
      jsx(`div`, {
        class: `small muted`,
        style: `margin:2px 0 8px`,
        children:
          e.rolle === `meister`
            ? `Die letzten ${WUERFE_MAX} Würfe der Runde. Mit Schloss: verdeckt, nur du siehst sie.`
            : `Die letzten ${WUERFE_MAX} Würfe der Runde. Mit Schloss: deine verdeckten Würfe, nur du und der Meister sehen sie.`,
      }),
      e.rolle === `meister` &&
        verdecktStatus.value.s === `fehler` &&
        jsx(`div`, { class: `hinweis`, style: `margin-bottom:8px`, children: [jsx(`b`, { children: `Verdeckte Würfe kommen nicht an: ` }), verdecktStatus.value.text || `keine Verbindung`, `. Meist ist dieses Konto nicht als Meister der Party eingetragen (Meister-Schlüssel) oder die Server-Regeln sind veraltet (Konto → Server (Firebase) → „Server-Regeln kopieren“).`] }),
      i.length === 0 && jsx(`div`, { class: `small muted`, children: `Noch keine Würfe – sobald jemand würfelt, steht es hier.` }),
      personen.length > 1 &&
        jsx(`div`, {
          class: `chips`,
          style: `margin-bottom:8px`,
          children: [jsx(`button`, { class: `chip` + (!wer ? ` on` : ``), onClick: () => setWer(``), children: `Alle` }), ...personen.map((p) => jsx(`button`, { class: `chip` + (wer === p ? ` on` : ``), onClick: () => setWer(p), children: p }, p))],
        }),
      jsx(`details`, {
          class: `wurf-statistik`,
          children: [
            jsx(`summary`, { children: `Statistik` }),
            jsx(GlueckStatistik, {}),
            jsx(`div`, { class: `small muted`, style: `margin:12px 0 4px;font-weight:600`, children: `Letzte geteilte Würfe` }),
            jsx(`div`, {
              class: `lage-scroll`,
              style: `margin-top:8px`,
              children: jsx(`table`, {
                class: `lage-tab`,
                children: [
                  jsx(`thead`, { children: jsx(`tr`, { children: [jsx(`th`, {}), jsx(`th`, { children: `Würfe` }), jsx(`th`, { children: `Ø W20` }), jsx(`th`, { children: `Einsen` }), jsx(`th`, { children: `Zwanziger` })] }) }),
                  jsx(`tbody`, { children: [...personen.map((p) => statZeile(p, i.filter(([, x]) => x.von === p))), personen.length > 1 && statZeile(`Gesamt`, i)] }),
                ],
              }),
            }),
            jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: `Über die letzten ${i.length} Würfe. Bei W20 ist niedrig gut: Einsen = Glück, Zwanziger = Pech.` }),
          ],
        }),
      jsx(`div`, {
        class: `wuerfe-liste`,
        children: gefiltert.map(([e, t]) =>
          jsx(
            `div`,
            {
              class: `wurf-eintrag ` + (t.art || ``),
              children: [
                jsx(`button`, {
                  class: `wurf-kopf`,
                  onClick: () => r(n === e ? null : e),
                  "aria-expanded": n === e,
                  children: [
                    jsx(`span`, { class: `wurf-zeit`, children: a(t.t) }),
                    jsx(`span`, {
                      class: `grow`,
                      children: [
                        jsx(`b`, { children: [t.verdeckt ? mz(`🔒 `) : ``, t.von] }),
                        jsx(`div`, { class: `small`, children: t.text || t.titel }),
                      ],
                    }),
                    jsx(`span`, { class: `wurf-art`, children: wurfLabel[t.art] ?? `` }),
                  ],
                }),
                n === e &&
                  jsx(`div`, {
                    class: `schritte`,
                    children: [
                      t.wuerfel?.length > 0 &&
                        jsx(`div`, { children: [jsx(`span`, { children: `Würfel` }), jsx(`span`, { children: t.wuerfel.join(` · `) })] }),
                      ...(t.schritte ?? []).map(([e, t], n) =>
                        jsx(`div`, { children: [jsx(`span`, { children: e }), jsx(`span`, { children: t })] }, n),
                      ),
                    ],
                  }),
              ],
            },
            e,
          ),
        ),
      }),
    ],
  });
}

function gegnerVorlagen() {
  try {
    return JSON.parse(localStorage.getItem(GEGNER_VORLAGEN_KEY) || `[]`);
  } catch {
    return [];
  }
}

function gegnerVorlageSpeichern(g) {
  let l = gegnerVorlagen().filter((e) => e.name !== g.name);
  l.unshift({ name: g.name, lepMax: g.lepMax, at: g.at, pa: g.pa, rs: g.rs, ws: g.ws, ko: g.ko, iniBasis: g.iniBasis, iniWurf: g.iniWurf, tp: g.tp, notiz: g.notiz, wr: g.wr ?? null, wesen: g.wesen ?? null, nieLE: g.nieLE ?? null, asp: g.asp ?? null });
  localStorage.setItem(GEGNER_VORLAGEN_KEY, JSON.stringify(l.slice(0, 30)));
}

// 1.83: Wunden wirken beim Gegner wie beim Helden ohne Trefferzone: je Wunde AT, PA, INI −2 und GS −1; ab 5 LeP kampfunfähig
function gegnerEffektiv(g) {
  // 1.170: ohne die Regel „Wunden“ zählen auch vorhandene Wunden nicht
  let w = gegnerWundenAn() ? g?.wunden || 0 : 0,
    lep = g?.lep ?? g?.lepMax ?? 0,
    zahl = (v) => (typeof v == `number` ? v : v == null || v === `` ? null : +v);
  return {
    wunden: w,
    at: zahl(g?.at) == null ? null : zahl(g.at) - 2 * w + gegnerEffekt(g, `at`),
    pa: zahl(g?.pa) == null ? null : zahl(g.pa) - 2 * w + gegnerEffekt(g, `pa`),
    ini: typeof g?.ini == `number` ? g.ini - 2 * w + gegnerEffekt(g, `ini`) : null,
    rs: Math.max(0, (zahl(g?.rs) || 0) + gegnerEffekt(g, `rs`)),
    gsMod: -w,
    // 1.89: Wesen ohne Abzüge durch niedrige LE werden nicht kampfunfähig
    kampfunfaehig: Object.values(g?.effekte ?? {}).some((x) => x?.kampfunf) || !g?.nieLE && !g?.aus && lep > 0 && lep <= 5,
  };
}

function gegnerTreffer(g, tp, rsAbziehen = !0, fern = !1, tpA = !1) {
  let t = trefferAuf(g, { tp, sp: !rsAbziehen, fern, tpA });
  return { ...t.g, _sp: t.sp, _w: t.wunden };
}

// Zugreihenfolge aus Helden (INI aus dem Heldenbogen) und Gegnern
function kampfReihe(mitglieder, kampf) {
  let r = [];
  for (let [id, m] of Object.entries(mitglieder ?? {}))
    typeof m?.ini == `number` &&
      // wer bewusstlos oder tot ist, handelt nicht; alte Initiative eines früheren Kampfs zählt nicht
      !(kampf?.aktiv && typeof m.lep == `number` && m.lep <= 0) &&
      !(kampf?.aktiv && kampf.lage && ((m.kampfT !== void 0 && m.kampfT !== kampf.lage.t) || kampf.lage.helden?.[id] === `nicht`)) &&
      r.push({ id, art: `held`, name: m.held, ini: m.ini, m });
  // 1.144: Begleiter kämpfen mit eigener Initiative mit, wenn sie nicht ausgenommen sind
  if (kampf?.aktiv)
    for (let [hid, m] of Object.entries(mitglieder ?? {}))
      for (let b of Object.values(m?.begleiter ?? {})) {
        let id = b && beglKampfId(hid, b.id);
        b && !b.nk && b.lep > 0 && typeof b.ini == `number` && b.kampfT === (kampf.lage?.t ?? 0) && kampf.lage?.helden?.[hid] !== `nicht` && kampf.lage?.helden?.[id] !== `nicht` &&
          r.push({ id, art: `begl`, name: b.n, ini: b.ini - wundAbzug(b), besitzer: hid, b, m });
      }
  for (let [id, g] of Object.entries(kampf?.gegner ?? {}))
    g && typeof g.ini == `number` && !g.aus && r.push({ id, art: `gegner`, name: g.name, ini: gegnerEffektiv(g).ini, g });
  return r.sort((a, b) => b.ini - a.ini || [`held`, `begl`, `gegner`].indexOf(a.art) - [`held`, `begl`, `gegner`].indexOf(b.art) || a.name.localeCompare(b.name));
}

async function kampfSetzen(pfad, wert) {
  let e = partySitzung.value;
  if (!e || e.rolle !== `meister`) throw Error(`Nur der Meister.`);
  try {
    await partyServer.value.setzen(e.code, pfad, wert);
  } catch (t) {
    if (/401|Berechtigung/.test(String(t?.message)))
      throw Error(meisterRecht.value && !meisterRecht.value.ok ? `Der Server erkennt dieses Gerät nicht als Meister – bitte oben im Spieltisch den Meister-Schlüssel eingeben.` : `Der Server erlaubt das nicht. Sind die Firebase-Regeln aktuell? Sonst ist dieses Gerät nicht als Meister eingetragen.`);
    throw t;
  }
}

// 1.39: Zug beenden – Meister jederzeit, Spieler wenn sein Held dran ist
// 1.141: nach dem letzten Zug wartet der Tisch (dran = „ende“), bis der Meister die nächste Kampfrunde startet
function zugNaechster(mit, k, spieler = !1) {
  let reihe = kampfReihe(mit, k);
  if (!reihe.length) return null;
  if (k?.dran === `ini`) return { dran: reihe[0].id, kr: k.kr || 1 };
  if (k?.dran === `ende`) return { dran: reihe[0].id, kr: (k.kr || 1) + 1 };
  let n = reihe.find((e) => !zugWar(mit, k, reihe).has(e.id));
  return n ? { dran: n.id, kr: k?.kr || 1 } : spieler ? { dran: `ende` } : { dran: reihe[0].id, kr: (k?.kr || 1) + 1 };
}
/** 1.151: Wer war in dieser Kampfrunde schon dran? Die Initiative kann sich mitten in der Runde ändern (Wunden, Ausweichen),
    deshalb zählt nicht der Platz in der Reihe, sondern was der Meister mitschreibt und die Helden selbst melden. */
/** Gehört die Mitschrift zu diesem Kampf und dieser Runde? */
const warGilt = (k) => k?.war?.kr === (k?.kr || 1) && k.war.t === (k.lage?.t ?? 0);
/** Mitschrift, die der Meister speichert */
const warNeu = (mit, k) => ({ t: k.lage?.t ?? 0, kr: k.kr || 1, ids: Object.fromEntries([...zugWar(mit, k)].map((i) => [i, !0])) });
function zugWar(mit, k, reihe = kampfReihe(mit, k)) {
  let kr = k?.kr || 1,
    i = reihe.findIndex((e) => e.id === k?.dran),
    war = new Set(warGilt(k) ? Object.keys(k.war.ids ?? {}) : i < 0 ? [] : reihe.slice(0, i + 1).map((e) => e.id));
  for (let [id, m] of Object.entries(mit ?? {})) m?.zug === kr && (m.kampfT ?? null) === (k?.lage?.t ?? null) && war.add(id);
  k?.dran && war.add(k.dran);
  return war;
}

async function zugBeenden() {
  let s = partySitzung.value,
    d = partyDaten.value,
    k = d?.kampf;
  if (!s || !k?.aktiv) throw Error(`Kein laufender Kampf.`);
  if (s.rolle !== `meister` && beglTeilen(k.dran)[0] !== s.heldId) throw Error(`Du bist gerade nicht dran.`);
  if (s.rolle !== `meister` && k.dran !== s.heldId) return beglZugEnde(k.dran);
  let n = zugNaechster(d.mitglieder, k, s.rolle !== `meister`);
  if (!n) return;
  s.rolle === `meister` && n.kr === (k.kr || 1) && (n.war = warNeu(d.mitglieder, k));
  try {
    await partyServer.value.ergaenzen(s.code, `kampf`, n);
    s.rolle !== `meister` && aktHeld.value?.id === s.heldId && heldAendern((h) => { h.kampf.kr.zug = k.kr || 1; }, null, !0);
  } catch (t) {
    if (/401|Berechtigung/.test(String(t?.message)))
      throw Error(s.rolle === `meister` ? `Dieses Gerät ist nicht mehr als Meister eingetragen. Gib im Spieltisch den Meister-Schlüssel ein.` : `Du bist gerade nicht dran, oder dieses Gerät ist noch nicht zugelassen.`);
    throw t;
  }
}

function ZugBanner() {
  let s = partySitzung.value,
    k = partyDaten.value?.kampf;
  if (!s || s.rolle === `meister` || !k?.aktiv || beglTeilen(k.dran)[0] !== s.heldId) return null;
  let bid = beglTeilen(k.dran)[1],
    bn = bid && (Object.values(partyDaten.value?.mitglieder?.[s.heldId]?.begleiter ?? {}).find((b) => b?.id === bid)?.n ?? `Dein Begleiter`);
  let h = aktHeld.value,
    a = !bn && h?.id === s.heldId ? heldAktionen(h) : null,
    mit = partyDaten.value?.mitglieder,
    weiter = zugNaechster(mit, k, !0)?.dran,
    danach = kampfReihe(mit, k).find((x) => x.id === weiter)?.name;
  return jsx(`div`, {
    class: `zug-banner`,
    children: [
      // 1.149: Antippen führt zum Kampf am Spieltisch
      // steht man schon dort, ist es nur ein Hinweis
      jsx(aktiverReiter.value === `spiel` && tischReiter.value === `kampf` ? `div` : `button`, { class: `grow zug-info`, ...(aktiverReiter.value === `spiel` && tischReiter.value === `kampf` ? {} : { type: `button`, "aria-label": `${bn ? `${bn} ist dran` : `Du bist dran`} – zum Kampf am Spieltisch`, onClick: () => (Tm(`spiel`), (tischReiter.value = `kampf`)) }), children: [
        jsx(`b`, { children: bn ? `${bn} ist dran` : `Du bist dran` }),
        jsx(`span`, { class: `small`, children: [`KR ${k.kr || 1}`, a && `${a.offen} von ${a.soll} Aktionen offen`].filter(Boolean).join(` · `) }),
        jsx(`span`, { class: `small`, children: danach ? `Danach: ${danach}` : `Danach endet die Kampfrunde` }),
      ] }),
      jsx(`button`, { class: `btn`, onClick: () => zugBeenden().catch(mm()), children: `Zug beenden` }),
    ],
  });
}

function KampfKarte({ mitglieder: mit, eigeneId: eig }) {
  let s = partySitzung.value,
    meister = istMeister.value,
    k = partyDaten.value?.kampf ?? null,
    // nach dem Kampf bleiben nur die Gegner für den Meister stehen
    reihe = kampfReihe(k?.aktiv ? mit : {}, k),
    [neu, setNeu] = useState(null),
    [treffer, setTreffer] = useState(null),
    tg = treffer ? gegnerStand(treffer.id) : null,
    [aktion, setAktion] = useState(null),
    [start, setStart] = useState(!1),
    [aufId, setAufId] = useState({}),
    folge = useRef(null);
  // eine neue Kampfrunde klappt alle Gegner wieder zu
  useEffect(() => setAufId({}), [k?.kr]);
  // 1.163: wer dran ist, soll ohne Suchen zu sehen sein – nur scrollen, wenn die Zeile außerhalb liegt und kein Fenster offen ist
  useEffect(() => {
    let t = setTimeout(() => {
      let z = folge.current?.querySelector(`li.dran`), b = z?.getBoundingClientRect();
      b && b.height && !document.querySelector(`.sheet`) && (b.top < 130 || b.bottom > innerHeight - 130) && z.scrollIntoView({ block: `center`, behavior: matchMedia(`(prefers-reduced-motion: reduce)`).matches ? `auto` : `smooth` });
    }, 120);
    return () => clearTimeout(t);
  }, [k?.aktiv && k.dran, k?.kr]);
  if (!meister && !k?.aktiv) return jsx(`div`, { class: `card`, children: [jsx(`b`, { children: `Kein Kampf` }), jsx(`div`, { class: `small muted`, children: `Sobald der Meister den Kampf startet, würfelst du deine Initiative.` })] });
  let ende = !!k?.aktiv && k.dran === `ende`,
    // 1.142: nach dem Start würfeln zuerst alle ihre Initiative
    iniPhase = !!k?.aktiv && k.dran === `ini`,
    fehlt = iniPhase ? iniFehlt(mit, k) : [],
    dranIdx = ende || iniPhase ? -1 : reihe.findIndex((e) => e.id === k?.dran),
    war = k?.aktiv && !iniPhase ? zugWar(mit, k, reihe) : new Set(),
    letzter = ende || zugNaechster(mit, k, !0)?.dran === `ende`,
    neueRunde = () => partyServer.value.ergaenzen(s.code, `kampf`, { dran: reihe[0].id, kr: (k.kr || 1) + 1 }).catch(mm()),
    weiter = () => zugBeenden().catch(mm()),
    gegner = Object.entries(k?.gegner ?? {}).filter(([, g]) => g),
    iniAlle = async () => {
      if (gegner.some(([, g]) => typeof g.ini == `number`) && !confirm(`Initiative aller Gegner neu würfeln?`)) return;
      for (let [id, g] of gegner) g && !g.aus && (await gegnerAendern(id, (x) => ({ ...x, ini: gegnerIniWurf(x) })));
      zeigeMeldung(`INI für alle Gegner gewürfelt`, !1, `ok`);
    },
    ausserhalb = gegner.filter(([id]) => !reihe.some((e) => e.id === id)),
    lt = k?.aktiv ? lageText(k.lage) : ``,
    knoepfe = (id, g, immer = !1) =>
      // 1.164: wer schon dran war, steht einzeilig da; ein Tipp öffnet die Knöpfe
      war.has(id) && k?.dran !== id && k?.aktiv && !aufId[id] && !immer ? null : jsx(`div`, {
        class: `gegner-knoepfe`,
        children: [
          !g.aus && jsx(`button`, { class: `btn ton`, onClick: () => setAktion(id), children: `Aktion` }),
          jsx(`button`, { class: `btn ton`, onClick: () => setTreffer({ id, g, tp: 0, rs: !0 }), children: `Treffer` }),
          jsx(`button`, { class: `btn txt`, "aria-label": `${g.name} bearbeiten`, onClick: () => setNeu({ id, ...g }), children: mz(`✎`) }),
        ],
      }),
    // 1.143: Zauberwirkungen am Gegner; der Meister kann sie vorzeitig beenden
    wirkungen = (id, g) => [
      meister && g.zaubert && jsx(`span`, { class: `gegner-wirkung small`, children: (k?.kr || 1) >= g.zaubert.kr ? `${g.zaubert.n} ist fertig: „Aktion“ → „Zauber“` : `zaubert ${g.zaubert.n} bis KR ${g.zaubert.kr}` }, `zaubert`),
      ...Object.values(g.effekte ?? {}).filter(Boolean).map((x, i, l) => jsx(`span`, { class: `gegner-wirkung small`, children: [
        `${x.name}: ${[effektKurz(x), restText(x.rest)].filter(Boolean).join(`, `)}`,
        meister && jsx(`button`, { class: `btn txt`, "aria-label": `${x.name} beenden`, onClick: () => kampfSetzen(`kampf/gegner/${id}/effekte`, l.length > 1 ? l.filter((_, j) => j !== i) : null).catch(mm()), children: mz(`✕`) }),
      ] }, x.name))],
    werte = (g) => {
      let f = gegnerEffektiv(g);
      return `LeP ${g.lep ?? g.lepMax}/${g.lepMax} · AT ${f.at ?? `–`} · PA ${f.pa ?? `–`} · RS ${f.rs}${f.wunden ? ` · ${f.wunden === 1 ? `1 Wunde` : `${f.wunden} Wunden`}` : ``}${f.kampfunfaehig ? ` · kampfunfähig` : ``}`;
    };
  return jsx(`div`, {
    class: `card`,
    children: [
      jsx(`div`, {
        class: `row` + (k?.aktiv ? ` kampf-kopf` : ``),
        style: `align-items:center`,
        children: [
          jsx(`b`, { class: `grow`, children: k?.aktiv ? `Kampf – KR ${k.kr || 1}` : `Kein Kampf` }),
          // 1.152: selten Gebrauchtes als runde Symbole im Kopf, die Hauptaktion steht bei der Figur
          meister && gegner.length > 0 && jsx(`button`, { type: `button`, class: `btn rund`, "aria-label": `INI für alle Gegner würfeln`, title: `INI für alle Gegner würfeln`, onClick: iniAlle, children: jsx(Zeichen, { z: `🎲`, gross: !0 }) }),
          meister && k?.aktiv && jsx(`button`, { type: `button`, class: `btn rund`, "aria-label": `Bedingungen`, title: `Bedingungen`, onClick: () => setStart(!0), children: Icon.regler }),
          meister && !k?.aktiv && jsx(`button`, { class: `btn`, onClick: () => setStart(!0), children: `Kampf starten` }),
        ],
      }),
      !k?.aktiv && jsx(`div`, {
        class: `small muted`,
        style: `margin:2px 0 8px`,
        children: meister ? `Lege zuerst die Gegner an. Beim Start bestimmst du die Bedingungen, dann würfeln alle Spieler ihre Initiative.` : `Sobald der Meister den Kampf startet, würfelst du deine Initiative.`,
      }),
      k?.aktiv && (lt || meister) && jsx(`div`, { class: `row lage-info`, children: [jsx(`span`, { class: `small muted grow`, children: lt || `Normale Bedingungen` })] }),
      iniPhase && jsx(`div`, { class: `hinweis`, role: `status`, children: [
        fehlt.length ? `Initiative fehlt noch: ${fehlt.map((id) => mit[id]?.held || `?`).join(`, `)}` : `Alle haben gewürfelt.`,
        meister && reihe.length > 0 && jsx(`button`, { class: `btn ton block`, style: `margin-top:8px`, onClick: () => partyServer.value.ergaenzen(s.code, `kampf`, { dran: reihe[0].id }).catch(mm()), children: `Ohne Warten beginnen` }),
      ] }),
      meister && jsx(OffeneAngriffe, { mit, helden: !0 }),
      reihe.length > 0 &&
        jsx(`ol`, {
          class: `zugfolge`,
          ref: folge,
          children: reihe.map((e, i) =>
            jsx(
              `li`,
              {
                class: (eig && (e.id === eig || e.besitzer === eig) ? `eigen` : ``) + (k?.aktiv && i === dranIdx ? ` dran` : war.has(e.id) ? ` fertig` : ``) + (e.art === `gegner` ? ` gegner` : ``),
                children: [
                  jsx(`span`, { class: `nr`, children: k?.aktiv && i === dranIdx ? mz(`▶`) : war.has(e.id) ? mz(`✓`) : i + 1 }),
                  e.art === `held`
                    ? jsx(Avatar, { bild: e.m.bild || portraitPfad(e.m.klasse, e.m.geschlecht), name: e.name, groesse: 32 })
                    : jsx(`span`, { class: `gegner-punkt`, children: e.art === `begl` ? mz(`🐾`) : mz(`☠`) }),
                  jsx(`span`, { class: `grow`, children: [e.name, e.art === `begl` && jsx(`span`, { class: `small muted`, style: `display:block`, children: [e.m.held, `LeP ${e.b.lep}/${e.b.lepMax}`].join(` · `) }), meister && e.art === `gegner` && jsx(`span`, { class: `small muted`, style: `display:block`, children: werte(e.g) }), meister && e.art === `held` && jsx(`span`, { class: `small ` + (e.m.lep <= 5 ? `warn-text` : `muted`), style: `display:block`, children: [`LeP ${e.m.lep}/${e.m.lepMax}`, e.m.lep <= 5 && `kampfunfähig`, e.m.pos].filter(Boolean).join(` · `) }), e.art === `gegner` && wirkungen(e.id, e.g)] }),
                  jsx(`b`, { children: [`INI `, e.ini] }),
                  // 1.142: Aktionen des Gegners direkt in der Reihenfolge; 1.152: der Zug endet dort, wo die Figur steht
                  meister && e.art === `gegner` && k?.aktiv && war.has(e.id) && k.dran !== e.id && jsx(`button`, { type: `button`, class: `icon-btn zeile-auf` + (aufId[e.id] ? ` auf` : ``), "aria-expanded": !!aufId[e.id], "aria-label": `${e.name}: Aktionen ${aufId[e.id] ? `ausblenden` : `zeigen`}`, onClick: () => setAufId({ ...aufId, [e.id]: !aufId[e.id] }), children: Icon.pfeil }),
                  meister && ((e.art === `gegner` && knoepfe(e.id, e.g)) || (k?.aktiv && i === dranIdx && !letzter)) && jsx(`div`, { class: `figur-knoepfe`, children: [
                    e.art === `gegner` && knoepfe(e.id, e.g),
                    k?.aktiv && i === dranIdx && !letzter && jsx(`button`, { class: `btn zug-ende mit-weiter`, "aria-label": `Zug von ${e.name} beenden`, onClick: weiter, children: [`Zug beenden`, jsx(Zeichen, { z: `weiter` })] }),
                  ] }),
                ],
              },
              e.art + e.id,
            ),
          ),
        }),
      !meister && ende && jsx(`div`, { class: `small muted`, role: `status`, style: `margin-top:8px`, children: `Alle waren dran – der Meister startet die nächste Kampfrunde.` }),
      k?.aktiv && Object.values(mit ?? {}).some((m) => m?.lep <= 0) && jsx(`div`, { class: `small warn-text`, style: `margin-top:8px`, children: `Bewusstlos oder tot: ${Object.values(mit).filter((m) => m?.lep <= 0).map((m) => m.held).join(`, `)}` }),
      meister && ausserhalb.length > 0 && jsx(Fragment, { children: [
        jsx(`div`, { class: `hud-unter`, style: `margin-top:14px`, children: `Außer Gefecht oder ohne Initiative` }),
        ausserhalb.map(([id, g]) => jsx(`div`, { class: `gegner-zeile` + (g.aus ? ` aus` : ``), children: [jsx(`div`, { class: `grow`, children: [jsx(`b`, { children: g.name }), jsx(`div`, { class: `small muted`, children: werte(g) })] }), knoepfe(id, g, !0)] }, id)),
      ] }),
      meister && jsx(`button`, { type: `button`, class: `gegner-neu`, onClick: () => setNeu({ id: null, name: ``, lepMax: 30, at: 12, pa: 8, rs: 1, ws: 6, iniBasis: 10, iniWurf: `1W6`, ini: null, tp: `1W6+4`, notiz: ``, anzahl: 1 }), children: [Icon.plus, `Gegner hinzufügen`] }),
      meister && k?.aktiv && jsx(`div`, { class: `runden-knoepfe`, children: [
        jsx(`button`, { class: `btn ton`, onClick: () => confirm(`Kampf beenden? Offene Angriffe und Zauberwirkungen auf Gegner verschwinden, die Initiative aller Helden wird gelöscht.`) && kampfBeenden(k).catch(mm()), children: `Kampf beenden` }),
        !iniPhase && reihe.length > 0 && dranIdx < 0 && !letzter && jsx(`button`, { class: `btn mit-weiter`, onClick: weiter, children: [`Zugfolge beginnen`, jsx(Zeichen, { z: `weiter` })] }),
        !iniPhase && reihe.length > 0 && jsx(`button`, { class: letzter ? `btn mit-weiter` : `btn ton`, "aria-label": letzter ? `Nächste Kampfrunde (KR ${(k.kr || 1) + 1})` : `Nächste KR`, onClick: () => (!Object.values(partyDaten.value?.aktionen ?? {}).some((x) => Object.values(x ?? {}).some((a) => [`angriff`, `heldAngriff`].includes(a?.art) && !a.abwehr?.ok)) || confirm(`Es sind noch Angriffe offen. Trotzdem die nächste Kampfrunde starten?`)) && (letzter || confirm(`Es waren noch nicht alle dran. Trotzdem die nächste Kampfrunde starten?`)) && neueRunde(), children: [letzter ? `Kampfrunde ${(k.kr || 1) + 1}` : `Nächste KR`, letzter && jsx(Zeichen, { z: `weiter` })] }),
      ] }),
      jsx(Sheet, { open: start, onClose: () => setStart(!1), children: start && jsx(KampfStart, { mit, k, fertig: () => setStart(!1) }) }),
      jsx(Sheet, {
        open: !!(aktion && k?.gegner?.[aktion]),
        onClose: () => setAktion(null),
        children: aktion && k?.gegner?.[aktion] && jsx(GegnerAktion, { id: aktion, g: k.gegner[aktion], mit, k, onTreffer: () => { let g = k.gegner[aktion]; (setTreffer({ id: aktion, g, tp: 0, rs: !0 }), setAktion(null)); } }, aktion),
      }),
      jsx(Sheet, {
        open: !!neu,
        onClose: () => setNeu(null),
        children: neu && jsx(GegnerForm, { g: neu, set: setNeu, k }),
      }),
      jsx(Sheet, {
        open: !!treffer,
        onClose: () => setTreffer(null),
        children:
          treffer && tg &&
          jsx(Fragment, {
            children: [
              jsx(`h3`, { children: `Treffer: ${tg.name}` }),
              jsx(Q, { l: `Trefferpunkte (TP)`, v: treffer.tp, set: (e) => setTreffer({ ...treffer, tp: e }), min: 0, max: 99 }),
              jsx(Wl, { t: `Ausdauerschaden (TP(A))`, s: `zur Hälfte gegen die LeP`, children: jsx(SchalterFeld, { checked: !!treffer.tpA, onChange: (e) => setTreffer({ ...treffer, tpA: e }), label: `TP(A)` }) }),
              jsx(Wl, { t: `RS abziehen`, s: `RS ${gegnerEffektiv(tg).rs}`, children: jsx(SchalterFeld, { checked: treffer.rs, onChange: (e) => setTreffer({ ...treffer, rs: e }), label: `RS abziehen` }) }),
              // 1.89: Tiere – Fernkampf und Gezielter Stich verwunden schon über KO/2 (ZBA S. 10)
              tg.wr === `tier` && gegnerWundenAn() &&
                jsx(Wl, { t: `Fernkampf / Gezielter Stich`, s: `Wunde schon über KO/2`, children: jsx(SchalterFeld, { checked: !!treffer.fern, onChange: (e) => setTreffer({ ...treffer, fern: e }), label: `Fernkampf oder Gezielter Stich` }) }),
              gegnerWundenAn() && jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: `Wundregel: ${WUNDREGELN.find((x) => x[0] === (tg.wr || `held`))?.[2]} · ${wundregelText(tg)}` }),
              (() => {
                let r = gegnerTreffer(tg, treffer.tp, treffer.rs, treffer.fern, treffer.tpA);
                return jsx(`div`, { class: `small`, style: `margin-top:8px`, children: `${r._sp} SP → LeP ${r.lep}/${tg.lepMax}${r._w ? `, ${r._w === 1 ? `1 Wunde` : `${r._w} Wunden`} (${wundregelText(tg)}) → AT/PA/INI je −${2 * r._w}` : ``}${r.lep <= 0 ? ` – außer Gefecht` : gegnerEffektiv(r).kampfunfaehig ? ` – kampfunfähig` : ``}` });
              })(),
              jsx(`button`, {
                class: `btn block`,
                style: `margin-top:14px`,
                onClick: () => {
                  gegnerAendern(treffer.id, (g) => { let { _sp, _w, ...r } = gegnerTreffer(g, treffer.tp, treffer.rs, treffer.fern, treffer.tpA); return r; }).then(() => setTreffer(null)).catch(mm());
                },
                children: `Eintragen`,
              }),
            ],
          }),
      }),
    ],
  });
}

function GegnerBestiarium({ set }) {
  let [auf, setAuf] = useState(!1);
  return jsx(`div`, {
    class: `bestiarium-box`,
    children: auf
      ? [jsx(`div`, { class: `row`, style: `align-items:center;margin-bottom:6px`, children: [jsx(`b`, { class: `grow`, children: `Bestiarium` }), jsx(`button`, { class: `btn txt`, onClick: () => setAuf(!1), children: `Schließen` })] }), jsx(WesenWahl, { onWahl: (w) => (set(w), setAuf(!1), zeigeMeldung(`Werte von ${w.n} übernommen`, !1)) })]
      : jsx(`button`, { class: `btn ton block`, onClick: () => setAuf(!0), children: `Aus dem Bestiarium wählen (${WESEN.length} Wesen)` }),
  });
}

function GegnerForm({ g, set, k }) {
  let n = (key, l, min = 0, max = 999) => jsx(Q, { l, v: g[key] ?? 0, set: (e) => set({ ...g, [key]: e }), min, max }),
    vorl = gegnerVorlagen(),
    // 1.154: gespeichert wird nur, was hier geändert wurde – neuer Schaden bleibt erhalten
    vorher = useRef(g);
  return jsx(Fragment, {
    children: [
      jsx(`h3`, { children: g.id ? `Gegner bearbeiten` : `Gegner / NSC anlegen` }),
      !g.id && jsx(GegnerBestiarium, { set: (w) => set({ ...g, aw: 0, umg: null, ...wesenZuGegner(w), ini: null }) }),
      !g.id && vorl.length > 0 &&
        jsx(`div`, {
          class: `chips`,
          style: `margin:6px 0`,
          children: vorl.map((v) => jsx(`button`, { class: `chip`, onClick: () => set({ ...g, ...v, ini: null }), children: v.name }, v.name)),
        }),
      jsx(`label`, { class: `fl`, children: `Name` }),
      jsx(`input`, { class: `f`, value: g.name, placeholder: `z. B. Ork-Krieger`, onInput: (e) => set({ ...g, name: e.target.value }) }),
      n(`lepMax`, `LeP (Maximum)`, 1),
      !g.id ? null : n(`lep`, `LeP aktuell`, -99),
      n(`at`, `AT`),
      n(`pa`, `PA`),
      n(`aw`, `Ausweichen (0 = ${gegnerAusweichen({ ...g, aw: 0 }).wert}, ${gegnerAusweichen({ ...g, aw: 0 }).aus})`, 0, 40),
      n(`rs`, `RS`),
      gegnerWundenAn() && jsx(`label`, { class: `fl`, children: `Wunden` }),
      gegnerWundenAn() && jsx(G, { value: g.wr || `held`, options: WUNDREGELN.map(([k, t]) => [k, t]), onChange: (e) => set({ ...g, wr: e }) }),
      gegnerWundenAn() && jsx(`div`, { class: `small muted`, style: `margin:4px 2px 0`, children: WUNDREGELN.find((x) => x[0] === (g.wr || `held`))?.[2] }),
      gegnerWundenAn() && (g.wr || `held`) === `held` && n(`ws`, `Wundschwelle`),
      gegnerWundenAn() && ((g.wr || `held`) === `held` ? n(`ko`, `KO (für 2./3. Wunde, leer = 2×/3×WS)`, 0, 40) : (g.wr === `tier` && n(`ko`, `KO (Wunde über KO)`, 0, 40))),
      n(`iniBasis`, `INI-Basis`),
      jsx(`label`, { class: `fl`, children: `INI-Würfel` }),
      jsx(`input`, { class: `f`, value: g.iniWurf || `1W6`, placeholder: `1W6`, onInput: (e) => set({ ...g, iniWurf: e.target.value.toUpperCase() }) }),
      jsx(`div`, {
        class: `row`,
        style: `align-items:end;gap:8px`,
        children: [
          jsx(`div`, { class: `grow`, children: n(`ini`, `INI im Kampf`) }),
          jsx(`button`, { class: `btn ton`, onClick: () => set({ ...g, ini: gegnerIniWurf(g) }), children: `Basis + ${g.iniWurf || `1W6`}` }),
        ],
      }),
      jsx(`label`, { class: `fl`, children: `TP der Waffe` }),
      jsx(`input`, { class: `f`, value: g.tp || ``, placeholder: `1W6+4`, onInput: (e) => set({ ...g, tp: e.target.value }) }),
      jsx(`label`, { class: `fl`, children: `Notiz` }),
      jsx(`input`, { class: `f`, value: g.notiz || ``, onInput: (e) => set({ ...g, notiz: e.target.value }) }),
      !g.id && n(`anzahl`, `Anzahl (gleiche Gegner)`, 1, 20),
      jsx(`button`, {
        class: `btn block`,
        style: `margin-top:14px`,
        disabled: !g.name.trim(),
        onClick: async () => {
          try {
            let { id, anzahl = 1, ...d } = g;
            d.name = d.name.trim();
            d.lep ??= d.lepMax;
            if (id) await gegnerAendern(id, (jetzt) => { for (let key of Object.keys({ ...vorher.current, ...d })) JSON.stringify(vorher.current[key]) !== JSON.stringify(d[key]) && (jetzt[key] = d[key]); (jetzt.lep > 0) && jetzt.aus && vorher.current.lep !== d.lep && delete jetzt.aus; return jetzt; });
            else
              for (let i = 0; i < anzahl; i++) {
                let x = { ...d, name: anzahl > 1 ? `${d.name} ${i + 1}` : d.name };
                // 1.81: ohne eingetragene INI wird beim Anlegen gewürfelt; mehrere gleiche Gegner würfeln einzeln
                (typeof d.ini != `number` || (anzahl > 1 && i > 0)) && (x.ini = gegnerIniWurf(d));
                await kampfSetzen(`kampf/gegner/${Date.now().toString(36)}${i}${Math.random().toString(36).slice(2, 5)}`, x);
              }
            (gegnerVorlageSpeichern(d), set(null));
          } catch (e) {
            zeigeMeldung(e.message, !1);
          }
        },
        children: g.id ? `Speichern` : `Anlegen`,
      }),
      g.id &&
        jsx(`button`, {
          class: `btn txt block gefahr`,
          style: `margin-top:6px`,
          onClick: () => {
            if (!confirm(`${g.name} aus dem Kampf entfernen? Das lässt sich nicht zurücknehmen.`)) return;
            // auch die Figur auf der Karte verschwindet
            let fig = Object.entries(partyDaten.value?.karte?.gegner ?? {}).filter(([, x]) => x?.k === g.id).map(([i]) => i);
            kampfSetzen(`kampf/gegner/${g.id}`, null).then(() => Promise.all(fig.map((i) => kampfSetzen(`karte/gegner/${i}`, null)))).then(() => set(null)).catch(mm());
          },
          children: `Gegner entfernen`,
        }),
    ],
  });
}

// Meister-Karte: Auswahl der Spieler + Aktionen
// 1.90: Versionen am Tisch – Meister schreibt seine Version in info/v; wer älter ist, bekommt einen Hinweis
function VersionsHinweis({ d }) {
  let s = partySitzung.value,
    meister = istMeister.value,
    mv = d?.info?.v,
    mit = d?.mitglieder ?? {};
  useEffect(() => {
    meister && s && mv !== __APP_VERSION__ && versionVergleich(__APP_VERSION__, mv || `0`) > 0 && partyServer.value.setzen(s.code, `info/v`, __APP_VERSION__).catch(() => {});
  }, [meister, s?.code, mv]);
  if (!s) return null;
  let alle = [mv, ...Object.values(mit).map((m) => m?.v)].filter(Boolean),
    neueste = alle.reduce((a, b) => (versionVergleich(b, a) > 0 ? b : a), __APP_VERSION__);
  if (meister) {
    let alt = Object.values(mit).filter((m) => m && versionVergleich(neueste, m.v || `0`) > 0);
    return alt.length
      ? jsx(`div`, { class: `hinweis versions-hinweis`, children: [jsx(`b`, { children: `Unterschiedliche Versionen: ` }), alt.map((m) => `${m.held || `?`} ${m.v ? m.v : `(vor 1.90)`}`).join(`, `), ` – neueste ist ${neueste}. Die Spieler sollten Herdfeuer neu starten.`] })
      : null;
  }
  return versionVergleich(neueste, __APP_VERSION__) > 0
    ? jsx(`div`, {
        class: `hinweis versions-hinweis`,
        children: [
          jsx(`span`, { children: `Deine App (${__APP_VERSION__}) ist älter als die der Runde (${neueste}).` }),
          jsx(`button`, { class: `btn klein`, onClick: () => ((updateLaeuft.value = !0), Promise.resolve(swRegistrierung?.update()).catch(() => {}).finally(() => setTimeout(() => jetztAktualisieren(!1), 1500))), children: `Jetzt aktualisieren` }),
        ],
      })
    : null;
}

const PROBENWAHL = `dsa41.meister.probenwahl`;
function MeisterKarte({ mitglieder: mit }) {
  let ids = Object.keys(mit ?? {}).sort((a, b) => (mit[a].held || ``).localeCompare(mit[b].held || ``)),
    [aus, setAus] = useState({}),
    wahl = ids.filter((e) => aus[e] !== !1),
    [bel, setBel] = useState(!1),
    [bild, setBild] = useState(!1),
    [sch, setSch] = useState(!1),
    [pro, setPro] = useState(!1),
    [nacht, setNacht] = useState(!1),
    [voll, setVoll] = useState(!1),
    [vollWunden, setVollWunden] = useState(!0),
    [nUmst, setNUmst] = useState(0),
    [nRaum, setNRaum] = useState(``),
    [nStd, setNStd] = useState(8),
    [nTag, setNTag] = useState(!0),
    // 1.141: Schaden trifft meist einen – niemand vorgewählt; Proben merken sich die letzte Auswahl
    vorwahl = (f) => {
      if (ids.length < 2) return {};
      if (f === setSch) return Object.fromEntries(ids.map((e) => [e, !1]));
      if (f !== setPro) return {};
      let alt = {};
      try {
        alt = JSON.parse(localStorage.getItem(PROBENWAHL) || `{}`);
      } catch {}
      return ids.some((e) => alt[e] !== !1) ? alt : {};
    },
    // 1.157: Begleiter auch außerhalb des Kampfs treffen
    begl = Object.fromEntries(ids.flatMap((h) => Object.values(mit[h]?.begleiter ?? {}).filter((b) => b?.id).map((b) => [`${h}~${b.id}`, { held: `${b.n || `Begleiter`} (${mit[h].held})` }]))),
    anfragen = Object.entries(partyDaten.value?.anfragen ?? {}).filter(([, a]) => a).sort((a, b) => b[1].t - a[1].t),
    empf = (titel) =>
      ids.length > 0 &&
      jsx(`div`, {
        class: `empf-wahl`,
        children: [
          jsx(`div`, { class: `row`, style: `align-items:baseline`, children: [jsx(`span`, { class: `fl grow`, style: `margin:0`, children: titel }), jsx(`span`, { class: `small muted`, children: wahl.length === ids.length ? `alle` : wahl.length ? `${wahl.length} von ${ids.length}` : `niemand` })] }),
          jsx(`div`, {
            class: `chips`,
            children: [
              ...ids.map((id) => jsx(`button`, { type: `button`, class: `chip` + (aus[id] !== !1 ? ` on` : ``), "aria-pressed": aus[id] !== !1, onClick: () => setAus({ ...aus, [id]: aus[id] === !1 }), children: mit[id].held || `?` }, id)),
              jsx(`button`, { type: `button`, class: `chip`, onClick: () => setAus(wahl.length === ids.length ? Object.fromEntries(ids.map((e) => [e, !1])) : {}), children: wahl.length === ids.length ? `keinen` : `alle` }),
            ],
          }),
          !wahl.length && jsx(`div`, { class: `small warn-text`, children: `Wähle mindestens einen Helden.` }),
        ],
      });
  useEffect(() => {
    if (pro)
      try {
        localStorage.setItem(PROBENWAHL, JSON.stringify(aus));
      } catch {}
  }, [pro, aus]);
  return jsx(`div`, {
    class: `card meister-karte`,
    children: [
      jsx(`b`, { children: `Aktionen` }),
      jsx(`div`, { class: `small muted`, style: `margin:2px 0 8px`, children: ids.length ? `Wen es betrifft, wählst du im jeweiligen Fenster.` : `Noch keine Helden in der Party – Bilder kannst du schon teilen.` }),
      jsx(`div`, {
        class: `meister-tasten`,
        children: [
          [`🎁`, `AP & Belohnung`, setBel, !ids.length],
          [`bild`, `Bild teilen`, setBild, !1],
          [`herzbruch`, `Schaden / Zustand`, setSch, !ids.length],
          [`🎲`, `Probe anfordern`, setPro, !ids.length],
          // 1.77: alle Meister-Aktionen in einem kompakten Raster
          [`🌙`, `Nachtruhe`, setNacht, !ids.length],
          [`auffuellen`, `Alles auffüllen`, setVoll, !ids.length],
        ].map(([z, t, f, d]) => jsx(`button`, { class: `btn ton kachel`, disabled: d, onClick: () => (setAus(vorwahl(f)), f(!0)), children: kachel(z, t) }, t)),
      }),
      jsx(Sheet, {
        open: voll,
        onClose: () => setVoll(!1),
        children:
          voll &&
          jsx(Fragment, {
            children: [
              jsx(`h3`, { children: [`Alles auffüllen`, jsx(InfoI, { text: `Setzt LeP, AuP, AsP und KaP der gewählten Helden auf das Maximum – z. B. nach einer langen Pause zwischen Abenteuern. Der Spieler bestätigt es auf seinem Gerät.` })] }),
              empf(`Für wen`),
              gegnerWundenAn() && jsx(Wl, { t: `Wunden heilen`, s: `alle Wundenzähler auf 0`, children: jsx(SchalterFeld, { checked: vollWunden, onChange: setVollWunden, label: `Wunden heilen` }) }),
              jsx(`button`, {
                class: `btn block`,
                style: `margin-top:14px`,
                disabled: !wahl.length,
                onClick: async () => {
                  try {
                    let id = `v` + Date.now().toString(36);
                    for (let h of wahl) await kampfSetzen(`aktionen/${h}/${id}`, { art: `auffuellen`, wunden: vollWunden, text: `Der Meister füllt alles auf`, t: Date.now() });
                    (zeigeMeldung(`„Alles auffüllen“ ${anHelden(wahl.length)} gesendet`, !1, `ok`), sheetSchliessen());
                  } catch (e) {
                    zeigeMeldung(e.message, !1);
                  }
                },
                children: `Auffüllen senden`,
              }),
            ],
          }),
      }),
      jsx(Sheet, {
        open: nacht,
        onClose: () => setNacht(!1),
        children:
          nacht &&
          jsx(Fragment, {
            children: [
              jsx(`h3`, { children: [mz(`🌙 Nachtruhe ansetzen`), jsx(InfoI, { text: `Jeder gewählte Held würfelt auf seinem Gerät nach WdS: LeP 1W6 (+1 bei KO-Probe), Zauberer AsP 1W6 (+1 bei IN-Probe), Geweihte KaP nur mit Expertenregel. Schlafplatz, Wetter und Wache legst du hier fest.` })] }),
              empf(`Wer schläft`),
              jsx(Q, { l: `Schlafplatz, Wetter, Wache (−8 bis +2)`, v: nUmst, set: setNUmst, min: -8, max: 2 }),
              jsx(`label`, { class: `fl`, children: `Besonderer Raum` }),
              jsx(SchlafRaum, { value: nRaum, onChange: setNRaum }),
              jsx(Q, { l: `Stunden Schlaf`, v: nStd, set: setNStd, min: 0, max: 24 }),
              jsx(Wl, { t: `Kalender einen Tag weiter`, s: `Effekte und Zustände mit Tagen laufen dann mit ab`, children: jsx(SchalterFeld, { checked: nTag, onChange: setNTag, label: `Kalender einen Tag weiter` }) }),
              jsx(`button`, {
                class: `btn block`,
                style: `margin-top:14px`,
                disabled: !wahl.length,
                onClick: async () => {
                  let zu = diesesSchliessen();
                  try {
                    let id = `r` + Date.now().toString(36);
                    for (let h of wahl) await kampfSetzen(`aktionen/${h}/${id}`, { art: `rast`, text: `Der Meister ruft zur Nachtruhe`, umst: nUmst, stunden: nStd, ...(nRaum ? { raum: nRaum } : {}), t: Date.now() });
                    if (nTag) { let k = kalenderDaten();
                      // noch nie gestellt: erst den heutigen Tag festhalten, damit bei den Helden genau ein Tag vergeht
                      if (!partyDaten.value?.info?.kalender) { await kalenderSetzen(``, k); await new Promise((f) => setTimeout(f, 1500)); }
                      let  [j, m, t] = avWeiter(k.j, k.m, k.t); await kalenderSetzen(``, { ...k, j, m, t }); }
                    (zeigeMeldung(`Nachtruhe ${anHelden(wahl.length)} gesendet`, !1, `ok`), zu());
                  } catch (e) {
                    zeigeMeldung(e.message, !1);
                  }
                },
                children: `Nachtruhe senden`,
              }),
            ],
          }),
      }),
      jsx(BilderMeister, { ids, wahl, mitglieder: mit ?? {}, offen: bild, setOffen: setBild, ohneKnopf: !0, empf: empf(`Empfänger`) }),
      anfragen.length > 0 &&
        jsx(Fragment, {
          children: [
            jsx(`div`, { class: `hud-unter`, style: `margin-top:14px`, children: `Angeforderte Proben` }),
            anfragen.map(([id, a]) => {
              let an = a.an ?? ids;
              return jsx(
                `div`,
                {
                  class: `anfrage`,
                  children: [
                    jsx(`div`, {
                      class: `row`,
                      style: `align-items:center`,
                      children: [
                        jsx(`b`, { class: `grow`, children: `${a.name}${a.mod ? ` ${mitVorzeichen(a.mod)}` : ``}${a.verd ? ` (verdeckt)` : ``}` }),
                        jsx(`button`, { class: `btn txt`, onClick: () => (Object.keys(verdecktWuerfe.value ?? {}).filter((w) => w.startsWith(`probe-${id}-`)).forEach((w) => partyServer.value.verdecktSetzen(partySitzung.value.code, w, null).catch(() => {})), kampfSetzen(`anfragen/${id}`, null).catch(mm())), children: `beenden` }),
                      ],
                    }),
                    an.map((h) => {
                      // 1.158: das Ergebnis einer verdeckten Probe liegt im Bereich, den nur der Meister lesen darf
                      let r = a.verd ? (verdecktWuerfe.value?.[`probe-${id}-${h}`] ?? a.antworten?.[h]) : a.antworten?.[h];
                      return jsx(
                        `div`,
                        {
                          class: `small` + (r ? (r.ok ? ` gut-text` : ` warn-text`) : ` muted`),
                          children: `${mit[h]?.held ?? `?`}: ${r ? r.text : `wartet …`}`,
                        },
                        h,
                      );
                    }),
                  ],
                },
                id,
              );
            }),
          ],
        }),
      jsx(Lf, { open: bel, an: wahl, onClose: () => setBel(!1), empf: empf(`An wen?`) }),
      jsx(Sheet, { open: sch, onClose: () => setSch(!1), children: sch && jsx(SchadenSenden, { an: [...wahl, ...Object.keys(begl).filter((x) => aus[x] === !0)], mit: { ...mit, ...begl }, fertig: () => setSch(!1), empf: jsx(Fragment, { children: [empf(`Wen trifft es?`), Object.keys(begl).length > 0 && jsx(`div`, { class: `chips`, style: `margin-top:6px`, children: Object.entries(begl).map(([x, b]) => jsx(`button`, { type: `button`, class: `chip` + (aus[x] === !0 ? ` on` : ``), "aria-pressed": aus[x] === !0, onClick: () => setAus({ ...aus, [x]: aus[x] !== !0 }), children: b.held }, x)) })] }) }) }),
      jsx(Sheet, { open: pro, onClose: () => setPro(!1), children: pro && jsx(ProbeAnfordern, { an: wahl, alle: wahl.length === ids.length, mit, fertig: () => setPro(!1), empf: empf(`Wer soll würfeln?`) }) }),
    ],
  });
}

const ZUSTAND_WERTE = [[`at`, `AT`], [`pa`, `PA`], [`fk`, `FK`], [`ini`, `INI`], [`gs`, `GS`], [`mr`, `MR`]];
function SchadenSenden({ an, mit, fertig, empf, vor = {} }) {
  let [art, setArt] = useState(vor.art === `zustand` ? `zustand` : `schaden`),
    [tp, setTp] = useState(0),
    [tpA, setTpA] = useState(!1),
    [rs, setRs] = useState(!0),
    [zone, setZone] = useState(-1),
    [name, setName] = useState(vor.name ?? ``),
    [zart, setZart] = useState(`Sonstiges`),
    [wirk, setWirk] = useState(``),
    [mods, setMods] = useState({}),
    [rest, setRest] = useState(3),
    [einheit, setEinheit] = useState(`KR`),
    [text, setText] = useState(vor.text ?? ``);
  return jsx(Fragment, {
    children: [
      jsx(`h3`, { children: `Schaden / Zustand senden` }),
      empf || jsx(`div`, { class: `small muted`, children: `An: ${an.map((e) => mit[e]?.held ?? `?`).join(`, `)}.` }),
      jsx(`div`, { class: `small muted`, children: `Die Spieler sehen die Nachricht und übernehmen sie in ihren Helden.` }),
      jsx(G, { value: art, options: [[`schaden`, `Schaden`], [`zustand`, `Zustand`]], onChange: setArt }),
      art === `schaden`
        ? jsx(Fragment, {
            children: [
              jsx(Q, { l: `Trefferpunkte`, v: tp, set: setTp, min: 0, max: 99 }),
              jsx(Wl, { t: `Ausdauerschaden (TP(A))`, s: `statt LeP`, children: jsx(SchalterFeld, { checked: tpA, onChange: setTpA, label: `TP(A)` }) }),
              jsx(Wl, { t: `Rüstung abziehen`, s: `RS des Helden`, children: jsx(SchalterFeld, { checked: rs, onChange: setRs, label: `RS` }) }),
              partyRegel(`Zonen`) && jsx(`label`, { class: `fl`, children: `Trefferzone` }),
              partyRegel(`Zonen`) && jsx(`select`, {
                class: `f`,
                value: zone,
                onChange: (e) => setZone(Number(e.target.value)),
                children: [jsx(`option`, { value: -1, children: `zufällig / Spieler wählt` }), ...ZONEN.map((z, i) => jsx(`option`, { value: i, children: z }, i))],
              }),
            ],
          })
        : jsx(Fragment, {
            children: [
              jsx(`label`, { class: `fl`, children: `Name` }),
              jsx(`input`, { class: `f`, value: name, placeholder: `z. B. Wundfieber, Hiebwunde vergiftet`, onInput: (e) => setName(e.target.value) }),
              jsx(`label`, { class: `fl`, children: `Art` }),
              jsx(`select`, { class: `f`, value: zart, onChange: (e) => setZart(e.target.value), children: Bn.map((e) => jsx(`option`, { value: e, children: e }, e)) }),
              jsx(`label`, { class: `fl`, children: `Wirkung` }),
              jsx(`input`, { class: `f`, value: wirk, placeholder: `z. B. KO −2, 1W6 SP pro Tag`, onInput: (e) => setWirk(e.target.value) }),
              jsx(`label`, { class: `fl`, children: `Auf Werte (rechnet beim Helden mit)` }),
              jsx(`div`, { class: `row`, style: `flex-wrap:wrap;gap:8px`, children: ZUSTAND_WERTE.map(([k, l]) => jsx(`label`, { class: `row small`, style: `gap:6px`, children: [l, jsx(Zaehler, { value: mods[k] ?? 0, onChange: (n) => setMods({ ...mods, [k]: n }), min: -20, max: 20 })] }, k)) }),
              Object.values(mods).some((x) => x) && jsx(`div`, { class: `row`, style: `gap:8px;margin-top:8px`, children: [jsx(`span`, { class: `grow`, children: `Dauer` }), jsx(Zaehler, { value: rest, onChange: setRest, min: 1, max: 999 }), jsx(`select`, { class: `f`, style: `width:auto`, "aria-label": `Einheit`, value: einheit, onChange: (e) => setEinheit(e.target.value), children: [`KR`, `SR`, `Stunden`, `Tage`].map((x) => jsx(`option`, { value: x, children: x }, x)) })] }),
            ],
          }),
      jsx(`label`, { class: `fl`, children: `Hinweis (optional)` }),
      jsx(`input`, { class: `f`, value: text, placeholder: `z. B. Pfeil aus dem Hinterhalt`, onInput: (e) => setText(e.target.value) }),
      jsx(`button`, {
        class: `btn block`,
        style: `margin-top:14px`,
        disabled: !an.length || (art === `schaden` ? tp <= 0 : !name.trim()),
        onClick: async () => {
          try {
            let id = Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
              d = art === `schaden` ? { art, tp, tpA, rs, zone, text, t: Date.now() } : { art, name: name.trim(), zart, wirkung: wirk, text, ...(Object.values(mods).some((x) => x) ? { eff: { mods: Object.fromEntries(Object.entries(mods).filter(([, x]) => x)), rest, einheit } } : {}), t: Date.now() };
            for (let h of an) {
              let [hid, bid] = beglTeilen(h);
              await kampfSetzen(`aktionen/${hid}/${id}${bid ?? ``}`, bid ? { ...d, begl: bid, beglName: mit[h]?.held ?? `Begleiter` } : d);
            }
            (zeigeMeldung(`Gesendet ${anHelden(an.length)}`, !1), fertig());
          } catch (e) {
            zeigeMeldung(e.message, !1);
          }
        },
        children: `Senden`,
      }),
    ],
  });
}

function ProbeAnfordern({ an, alle, mit, fertig, empf }) {
  let [art, setArt] = useState(`Talent`),
    [name, setName] = useState(``),
    [mod, setMod] = useState(0),
    [verd, setVerd] = useState(!1),
    liste = If(art).map((e) => e.name);
  return jsx(Fragment, {
    children: [
      jsx(`h3`, { children: `Probe anfordern` }),
      empf || jsx(`div`, { class: `small muted`, children: `An: ${alle ? `alle Spieler` : an.map((e) => mit[e]?.held ?? `?`).join(`, `)}.` }),
      jsx(`div`, { class: `small muted`, children: `Die Spieler würfeln per Knopfdruck, das Ergebnis siehst du hier und unter „Letzte Würfe“.` }),
      jsx(G, { value: art, options: [[`Eigenschaft`, `Eigenschaft`], [`Talent`, `Talent`], [`Zauber`, `Zauber`]], onChange: (e) => (setArt(e), setName(``)) }),
      jsx(`label`, { class: `fl`, children: art }),
      jsx(`input`, { class: `f`, list: `probe-liste`, value: name, placeholder: art === `Eigenschaft` ? `z. B. MU` : art === `Talent` ? `z. B. Sinnenschärfe` : `z. B. Odem Arcanum`, onInput: (e) => setName(e.target.value) }),
      jsx(`datalist`, { id: `probe-liste`, children: liste.map((e) => jsx(`option`, { value: e }, e)) }),
      jsx(ModWahl, { value: mod, onChange: setMod }),
      jsx(Wl, { t: `Verdeckt`, s: `Nur du siehst das Ergebnis`, children: jsx(SchalterFeld, { checked: verd, onChange: setVerd, label: `Verdeckte Probe` }) }),
      verd && jsx(AlteApp, { an, mit, ab: `1.157.0`, text: (n, viele) => `${n} ${viele ? `haben` : `hat`} eine ältere App, die verdeckte Ergebnisse zeigen würde, und ${viele ? `bekommen` : `bekommt`} die Probe deshalb nicht. Würfle dort selbst oder bitte um ein Update.` }),
      jsx(`button`, {
        class: `btn block`,
        style: `margin-top:14px`,
        disabled: !an.length || !liste.includes(name),
        onClick: async () => {
          try {
            let id = Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
              // 1.164: eine verdeckte Probe geht nicht an Geräte, die das Ergebnis anzeigen würden
              ziele = verd ? an.filter((i) => versionVergleich(`1.157.0`, mit?.[i]?.v || `0`) <= 0) : an;
            if (!ziele.length) throw Error(`Alle Gewählten haben eine ältere App. Bitte zuerst aktualisieren oder die Probe offen stellen.`);
            (await kampfSetzen(`anfragen/${id}`, { art, name, mod, an: alle && ziele.length === an.length ? null : ziele, ...(verd ? { verd: !0 } : {}), t: Date.now() }), fertig());
          } catch (e) {
            zeigeMeldung(e.message, !1);
          }
        },
        children: `Anfordern`,
      }),
    ],
  });
}

/** 1.158: warnt, wenn jemand eine App-Version nutzt, die das noch nicht kann */
function AlteApp({ an, mit, ab, text }) {
  let l = an.map((i) => mit?.[i]).filter((m) => m?.held && versionVergleich(ab, m.v || `0`) > 0).map((m) => m.held);
  return l.length ? jsx(`div`, { class: `small warn-text`, role: `status`, style: `margin-top:8px`, children: text(l.join(`, `), l.length > 1) }) : null;
}
// Spieler: Nachrichten des Meisters (Schaden, Zustände, Proben)
// 1.81: angeforderte Proben können die eigene Spezialisierung nutzen
function anfrageSpez(h, a) {
  return a.art === `Zauber` ? h.zauber?.[a.name]?.spez : a.art === `Eigenschaft` ? null : h.talente?.[a.name]?.spez;
}

// 1.81.1: abfragbare SF (z. B. Standfest, Geländekunde) wie bei der normalen Probe
function anfrageSfListe(h, a) {
  let l =
    a.art === `Eigenschaft`
      ? fa(h, `Eigenschaftsprobe`, a.name)
      : a.art === `Zauber`
        ? fa(h, `Zauberprobe`, a.name, ``, zauberDaten.get(a.name)?.merkmale ?? ``)
        : fa(h, `Talentprobe`, a.name, talentDaten.get(a.name)?.gruppe ?? ``);
  // Meisterhandwerk kostet AsP und geht nur im eigenen Probenfenster
  return l.filter((x) => x.abfrage === `fragen` && !x.eigen);
}

/** Antwort auf eine Probe des Meisters. Verdeckt geht das Ergebnis in den Bereich, den nur er lesen darf. */
async function probeAntworten(s, id, a, antwort, name) {
  let offen = (x) => sicherSenden(`anfragen/${id}/antworten/${s.heldId}`, x),
    mv = partyDaten.value?.info?.v;
  if (!a.verd || !partyServer.value.verdecktSetzen || versionVergleich(`1.158.0`, mv || `0`) > 0) return offen(antwort);
  // erst abhaken, damit niemand zweimal würfelt; danach das Ergebnis, bei Netzausfall mit derselben Kennung noch einmal
  if (!(await offen({ ok: !1, text: `verdeckt gewürfelt`, t: antwort.t }))) return;
  for (let v = 0; v < 100 && partySitzung.value?.code === s.code; v++) {
    try {
      return void (await partyServer.value.verdecktSetzen(s.code, `probe-${id}-${s.heldId}`, { ...antwort, uid: await meineUid(), von: name || `Held`, titel: a.name, verdeckt: !0 }));
    } catch (e) {
      // abgelehnt nach einem Netzfehler heißt: schon angekommen; gleich abgelehnt: der Server kennt den Bereich nicht
      if (!e.netz) return void (v || offen(antwort));
      await new Promise((ok) => setTimeout(ok, 3000));
    }
  }
}
function anfrageWuerfeln(h, a, rnd = Math.random, spez = !1, sf = {}) {
  let w = berechneWerte(h),
    r;
  if (a.art === `Eigenschaft`) r = eigenschaftsProbe(h, w, a.name, { mod: a.mod, sf }, rnd);
  else if (a.art === `Zauber`) {
    if (!h.zauber?.[a.name]) throw Error(`${a.name} ist nicht aktiviert.`);
    r = va(h, w, a.name, { mod: a.mod, spez, sf }, rnd);
  } else {
    if (!h.talente?.[a.name]) throw Error(`Talent ${a.name} ist nicht aktiviert.`);
    r = talentProbe(h, w, a.name, { mod: a.mod, spez, sf }, rnd);
  }
  return r;
}

/** Treffer oder Zustand vom Meister auf den Helden oder einen Begleiter anwenden */
/** 1.160: elementare Nebenwirkungen eines Gegnerzaubers (LC S. 123); Proben fragt der Kampf danach ab */
function elementNehmen(e, a, lepVorher) {
  let f = elementHeld(a.element, a.tp, a.p ?? 0),
    text = [];
  f.ersch > 0 && ((e.erschoepfung = (e.erschoepfung ?? 0) + f.ersch), text.push(`Erschöpfung +${f.ersch}`));
  let vorher = (e.kampf.effekte ?? []).find((x) => x.name === f.effekt?.name)?.rest ?? 0;
  f.effekt && ((e.kampf.effekte = [...(e.kampf.effekte ?? []).filter((x) => x.name !== f.effekt.name), { id: Kn(), ...f.effekt, rest: Math.max(vorher, f.effekt.rest) }]), text.push(`Waffen vereist: BF Holz +10, Metall +2 für ${f.effekt.rest} KR`));
  // ohne laufenden Kampf fragt niemand nach: dann als Hinweis
  if (!partyDaten.value?.kampf?.aktiv) return [...text, ...f.proben.map((q) => `${q.eig}-Probe${q.mod ? ` +${q.mod}` : ``} gegen ${q.boden ? `Sturz` : `Wasser in der Lunge`}`), ...(f.humus ? [`${f.humus.w} auf eine körperliche Eigenschaft für ${f.humus.sr} SR`] : [])];
  (f.proben.length || f.humus) && (e.kampf.kr.elem = [...(e.kampf.kr.elem ?? []), { n: a.text || a.element, proben: f.proben, ...(f.humus ? { humus: f.humus } : {}), sp: Math.max(0, lepVorher - (berechneWerte(e).lep ?? 0)) }]);
  return text;
}
function trefferNehmen(h, a, id = null) {
  if (id && istErledigt(h, id)) return;
  if (a.begl) {
    let b = (h.begleiter ?? []).find((x) => x.id === a.begl),
      text = b ? (a.art === `schaden` ? begleiterTreffer(structuredClone(b), a) : `${b.name}: ${a.name}`) : `Diesen Begleiter gibt es nicht mehr.`;
    b && heldAendern((e) => { id && erledigen(e, id); let z = e.begleiter.find((x) => x.id === a.begl); a.art === `schaden` ? begleiterTreffer(z, a) : (a.eff && (z.effekte = [...(z.effekte ?? []), { ...a.eff, id: Kn(), name: a.name }]), z.notiz = [z.notiz, `${a.name}${a.wirkung ? ` (${a.wirkung})` : ``}`].filter(Boolean).join(` · `)); }, { art: `Begleiter`, text: `Vom Meister: ${text}` });
    return zeigeMeldung(text, !1);
  }
  let t = yi(h, { tp: a.tp, tpA: !!a.tpA, zone: a.zone >= 0 ? a.zone : regelAn(h, `Zonen`) ? null : 7, rsAbziehen: !!a.rs, art: a.trArt ?? (a.element === `Erz` ? `erz` : ``), keineWunde: !!a.keineWunde, ignorieren: !1 }),
    folgen = [];
  let sp0 = heldWerte.value?.lep ?? 0;
  heldAendern((e) => { let f = t.aenderung(e); a.element && folgen.push(...elementNehmen(e, a, sp0)); Array.isArray(f) && folgen.push(...f.filter((x) => typeof x === `string`)); if (a.iniWurf && typeof e.kampf.kr.ini == `number`) { let v = _i(a.iniWurf).summe; e.kampf.kr.ini -= v; folgen.push(`Passierschlag: INI −${v}`); } id && erledigen(e, id); }, { art: `Schaden`, text: `Vom Meister: ${t.text}` });
  let hin = [...new Set([...folgen, ...(t.hinweise ?? [])])];
  hin.length && zeigeMeldung(`${h.name || `Held`}: ${hin.join(` · `)}`, !1);
  letzterWurf.value = hin.length ? { ...t, text: `${t.text} – ${hin.join(` · `)}` } : t;
}

function MeisterPost() {
  let [spezAn, setSpezAn] = useState({}),
    [sfAn, setSfAn] = useState({});
  let s = partySitzung.value,
    d = partyDaten.value,
    h = aktHeld.value;
  if (!s || s.rolle === `meister` || !s.heldId || !d) return null;
  // Angriffe und Treffer im laufenden Kampf zeigen die Kampf-Abfragen
  let akt = Object.entries(d.aktionen?.[s.heldId] ?? {}).filter(([id, a]) => a?.art && !istErledigt(h, id) && ![`angriff`, `heldAngriff`, `zugEnde`, `hilfe`, `verworfen`].includes(a.art) && !(a.art === `schaden` && d.kampf?.aktiv)),
    anf = Object.entries(d.anfragen ?? {}).filter(([, a]) => a && (!a.an || a.an.includes(s.heldId)) && !a.antworten?.[s.heldId]);
  if (!akt.length && !anf.length) return null;
  let richtig = h?.id === s.heldId,
    weg = (id) => partyServer.value.setzen(s.code, `aktionen/${s.heldId}/${id}`, null).catch(() => {});
  return jsx(`div`, {
    class: `card meister-post`,
    children: [
      jsx(`div`, { class: `row`, style: `gap:10px;align-items:center`, children: [jsx(Avatar, { bild: MEISTER_PORTRAIT, name: `Meister`, groesse: 32 }), jsx(`b`, { children: akt.length && akt.every(([, a]) => a.art === `hilfeAn`) && !anf.length ? `Von der Gruppe` : `Vom Meister` })] }),
      !richtig && jsx(`div`, { class: `small warn-text`, children: `Wechsle zu deinem Party-Helden, um das zu übernehmen.` }),
      akt.map(([id, a]) =>
        jsx(
          `div`,
          {
            class: `post-zeile`,
            children: [
              jsx(`div`, {
                class: `grow`,
                children: [
                  jsx(`div`, {
                    children:
                      a.art === `rast`
                        ? `Nachtruhe: Regeneration würfeln${a.umst ? ` · Umstände ${mitVorzeichen(a.umst)}` : ``}${a.stunden != null ? ` · ${a.stunden} Std.` : ``}${a.raum ? ` · ${a.raum === `meditation` ? `Meditationskammer` : `Schlafkunde`}` : ``}`
                        : a.art === `auffuellen`
                        ? `Alles auffüllen: LeP, AuP, AsP, KaP voll${a.wunden ? `, Wunden geheilt` : ``}`
                        : a.art === `schaden`
                        ? `${a.beglName ? `${a.beglName}: ` : ``}Treffer: ${a.tp} ${a.tpA ? `TP(A)` : `TP`}${a.zone >= 0 ? ` · ${ZONEN[a.zone]}` : ``}${a.rs ? `` : ` · ohne RS`}`
                        : a.art === `hilfeAn`
                        ? `${d.mitglieder?.[a.vonId]?.held ?? a.von} hilft dir: ${a.name}${a.lep ? ` (+${a.lep} LeP)` : ``}${a.wunde ? (Number(a.wunde) > 1 ? `, schließt ${Number(a.wunde)} Wunden` : `, schließt eine Wunde`) : ``}${a.behandlung ? ` (+${a.behandlung} LeP bei der nächsten Regeneration)` : ``}`
                        : `${a.beglName ? `${a.beglName}: ` : ``}Zustand: ${a.name}${a.wirkung ? ` (${a.wirkung})` : ``}`,
                  }),
                  a.text && jsx(`div`, { class: `small muted`, children: a.text }),
                ],
              }),
              jsx(`button`, {
                class: `btn`,
                disabled: !richtig,
                onClick: () => {
                  try {
                    if (a.art === `rast`) return ((nachtAuftrag.value = { code: s.code, heldId: s.heldId, id, umst: a.umst ?? 0, raum: a.raum ?? ``, stunden: a.stunden ?? 8 }), (erholungGlobal.value = `nacht`));
                    if (a.art === `auffuellen`)
                      heldAendern(
                        (e) => {
                          (erledigen(e, id), (e.energie = { lep: null, aup: null, asp: null, kap: null }),
                            a.wunden && ((e.wunden = [0, 0, 0, 0, 0, 0, 0, 0]), e.kampf && (e.kampf.wundIgn = [0, 0, 0, 0, 0, 0, 0, 0])));
                        },
                        { art: `Tracker`, text: `Vom Meister: alles aufgefüllt${a.wunden ? `, Wunden entfernt` : ``}` },
                      );
                    else if (a.begl || a.art === `schaden`) trefferNehmen(h, a, id);
                    else
                      heldAendern(
                        (e) => {
                          erledigen(e, id);
                          // 1.155: Heilung und Zauber von Mitspielern, Zustände mit Werten
                          if (a.lep > 0) J(e, `lep`, Math.min(a.lep, Math.max(0, berechneWerte(e).lepMax - berechneWerte(e).lep)));
                          a.behandlung > 0 && (e.verw.behandlung = Math.max(Number(e.verw.behandlung) || 0, Math.min(15, Number(a.behandlung) || 0)));
                          a.wunde && wundenSchliessen(e, Number(a.wunde) || 1);
                          a.eff && (e.kampf.effekte = [...(e.kampf.effekte ?? []), { ...a.eff, id: Kn(), name: a.name, von: a.text || (a.art === `hilfeAn` ? a.von : `vom Meister`), ...(a.zart && a.zart !== `Sonstiges` ? { art: a.zart } : {}), ...(a.wirkung ? { hinweis: a.wirkung } : {}) }]);
                          a.eff?.mods?.aup && typeof e.energie.aup === `number` && (e.energie.aup += a.eff.mods.aup);
                          if (a.art === `hilfeAn` || a.eff) return;
                          e.verw.zustaende.push({ id: Kn(), name: a.name, art: a.zart || `Sonstiges`, wirkung: a.wirkung || ``, stufe: ``, beginn: ``, dauer: null, rest: null, aktiv: !0, notiz: a.text || `vom Meister` });
                        },
                        { art: a.art === `hilfeAn` ? `Heilung` : `Zustand`, text: a.art === `hilfeAn` ? `${a.von}: ${a.name}${a.lep ? ` (+${a.lep} LeP)` : ``}` : `Vom Meister: ${a.name}` },
                      );
                    weg(id);
                  } catch (e) {
                    zeigeMeldung(e.message, !1);
                  }
                },
                children: a.art === `rast` ? `Würfeln` : `Übernehmen`,
              }),
              jsx(`button`, { class: `btn txt`, "aria-label": `Verwerfen`, onClick: () => a.art === `schaden` ? confirm(`Treffer verwerfen? Der Meister erfährt davon.`) && sicherSenden(`aktionen/${s.heldId}/${id}`, { art: `verworfen`, von: h.name, text: `${a.tp} ${a.tpA ? `TP(A)` : `TP`}: ${a.text || `Treffer`}`, t: Date.now() }) : weg(id), children: mz(`✕`) }),
            ],
          },
          id,
        ),
      ),
      anf.map(([id, a]) =>
        jsx(
          `div`,
          {
            class: `post-zeile`,
            style: `flex-wrap:wrap`,
            children: [
              jsx(`div`, { class: `grow`, children: `Probe: ${a.name}${a.mod ? ` ${mitVorzeichen(a.mod)}` : ``}${a.verd ? ` · verdeckt, das Ergebnis sieht nur der Meister` : ``}` }),
              richtig &&
                anfrageSpez(h, a) &&
                jsx(`label`, {
                  class: `small`,
                  style: `display:flex;align-items:center;gap:6px`,
                  children: [jsx(`input`, { type: `checkbox`, checked: !!spezAn[id], onChange: (e) => setSpezAn({ ...spezAn, [id]: e.target.checked }) }), `Spez. ${anfrageSpez(h, a)} (+2)`],
                }),
              ...(richtig
                ? vnTeilen(anfrageSfListe(h, a)).rest.map((x) =>
                    String(x.wert).trim() === `?`
                      ? jsx(`label`, {
                          class: `small`,
                          style: `display:flex;align-items:center;gap:6px`,
                          children: [x.label ?? `SF ${x.name}`, jsx(`input`, { class: `f`, type: `number`, style: `width:60px`, value: sfAn[id]?.[x.name] ?? ``, onInput: (e) => setSfAn({ ...sfAn, [id]: { ...sfAn[id], [x.name]: e.target.value } }) })],
                        }, x.name)
                      : jsx(`label`, {
                          class: `small`,
                          style: `display:flex;align-items:center;gap:6px`,
                          children: [jsx(`input`, { type: `checkbox`, checked: !!sfAn[id]?.[x.name], onChange: (e) => setSfAn({ ...sfAn, [id]: { ...sfAn[id], [x.name]: e.target.checked } }) }), x.label ?? `SF ${x.name}`],
                        }, x.name),
                  )
                : []),
              richtig && jsx(`div`, { style: `flex-basis:100%`, children: jsx(VNWahl, { liste: anfrageSfListe(h, a), sf: sfAn[id] ?? {}, setze: (v) => setSfAn({ ...sfAn, [id]: v }) }) }),
              jsx(`button`, {
                class: `btn`,
                disabled: !richtig,
                onClick: () => {
                  let r;
                  try {
                    ((r = anfrageWuerfeln(h, a, Math.random, !!spezAn[id], sfAn[id] ?? {})), a.verd ? zeigeMeldung(`${a.name} verdeckt gewürfelt. Das Ergebnis sieht der Meister.`, !1, `ok`) : ul(r, `Probe`));
                    if (a.art === `Zauber`) {
                      let voll = Number.parseInt(zauberDaten.get(a.name)?.kosten) || 0, n = r.ok ? voll : Math.ceil(voll / 2);
                      a.verd ? zeigeMeldung(`${a.name} verdeckt gewürfelt. Wie viele AsP es kostet, sagt dir der Meister.`, !1, `ok`) : n > 0 && confirm(`${a.name}: ${n} AsP abziehen?`) && heldAendern((t) => J(t, `asp`, -n), { art: `AsP`, text: `${a.name}: −${n} AsP` });
                    }
                  } catch (e) {
                    r = { ok: !1, text: e.message };
                  }
                  probeAntworten(s, id, a, { ok: !!r.ok, text: String(r.text).slice(0, 160) + (a.verd && a.art === `Zauber` && r.punkte !== void 0 ? ` (Kosten ${r.ok ? `voll` : `halb`})` : ``), punkte: r.punkte ?? null, t: Date.now() }, h.name);
                },
                children: `Würfeln`,
              }),
            ],
          },
          id,
        ),
      ),
    ],
  });
}

// Werte für den Meister (nur mit Freigabe)
function heldDetails(e) {
  return {
    talente: Object.entries(e.talente ?? {}).filter(([, t]) => t && t.taw !== null && t.taw !== void 0).map(([n, t]) => `${n} ${t.taw}${t.spez ? ` (${t.spez})` : ``}`),
    kampf: Object.entries(e.kampf?.talente ?? {}).map(([n, t]) => `${n} ${t.taw}`),
    zauber: Object.entries(e.zauber ?? {}).map(([n, t]) => `${n} ${t.zfw}`),
    liturgien: Object.keys(e.liturgien ?? {}),
    sf: Object.entries(e.sf ?? {}).map(([n, v]) => `${n}${v?.ziel ? ` (${v.ziel})` : ``}`),
    vn: Object.entries(e.vn ?? {}).map(([n, v]) => `${n}${vnDaten.get(n)?.stufig && v?.stufe ? ` ${v.stufe}` : ``}${v?.ziel ? ` (${v.ziel})` : ``}`),
    eig: Object.fromEntries(EIGENSCHAFTEN.map((t) => [t, (e.eig?.[t]?.start ?? 0) + (e.eig?.[t]?.gest ?? 0)])),
    inventar: (e.verw?.inventar ?? []).map((t) => `${t.anzahl > 1 ? t.anzahl + `× ` : ``}${t.name}`),
    waffen: [...(e.kampf?.nk ?? []), ...(e.kampf?.fk ?? [])].map((t) => t.name).filter(Boolean),
  };
}

function WerteInhalt({ m }) {
  let d = m?.details,
    teil = (t, l) => l?.length > 0 && jsx(Fragment, { children: [jsx(`div`, { class: `hud-unter`, children: t }), jsx(`div`, { class: `small`, children: l.join(` · `) })] });
  return (
    d &&
    jsx(Fragment, {
      children: [
        jsx(`div`, { class: `hud-unter`, children: `Eigenschaften` }),
        jsx(`div`, { class: `small`, children: Object.entries(d.eig ?? {}).map(([k, v]) => `${k} ${v}`).join(` · `) }),
        teil(`Vor- und Nachteile`, d.vn),
        teil(`Sonderfertigkeiten`, d.sf),
        teil(`Kampftalente`, d.kampf),
        teil(`Waffen`, d.waffen),
        teil(`Talente`, d.talente),
        teil(`Zauber`, d.zauber),
        teil(`Liturgien`, d.liturgien),
        teil(`Inventar`, d.inventar),
      ],
    })
  );
}

function WerteSheet({ m, onClose }) {
  let d = m?.details,
    teil = (t, l) => l?.length > 0 && jsx(Fragment, { children: [jsx(`div`, { class: `hud-unter`, children: t }), jsx(`div`, { class: `small`, children: l.join(` · `) })] });
  return jsx(Sheet, {
    open: !!m,
    onClose,
    children:
      m &&
      jsx(Fragment, {
        children: [
          jsx(`h3`, { children: `Werte: ${m.held}` }),
          jsx(`div`, { class: `small muted`, children: `Vom Spieler freigegeben, nur zum Ansehen.` }),
          d &&
            jsx(Fragment, {
              children: [
                jsx(`div`, { class: `hud-unter`, children: `Eigenschaften` }),
                jsx(`div`, { class: `small`, children: Object.entries(d.eig ?? {}).map(([k, v]) => `${k} ${v}`).join(` · `) }),
                teil(`Vor- und Nachteile`, d.vn),
                teil(`Sonderfertigkeiten`, d.sf),
                teil(`Kampftalente`, d.kampf),
                teil(`Waffen`, d.waffen),
                teil(`Talente`, d.talente),
                teil(`Zauber`, d.zauber),
                teil(`Liturgien`, d.liturgien),
                teil(`Inventar`, d.inventar),
              ],
            }),
        ],
      }),
  });
}

function reiterFolge(d) {
  let r = Array.isArray(d?.info?.reiter) ? d.info.reiter.filter((k) => REITER_STANDARD.includes(k)) : [];
  return [...new Set([...r, ...REITER_STANDARD])];
}

function reiterRang(d, k) {
  return reiterFolge(d).indexOf(k);
}

function TischReiterLeiste({ tabs, tab, meister, d, code, setTab = (x) => (tischReiter.value = x) }) {
  let [zug, setZug] = useState(null),
    leiste = useRef(null),
    frei = meister && reiterEntsperrt.value,
    reihe = zug ? zug.reihe : tabs.map((x) => x[0]),
    nach = Object.fromEntries(tabs.map((x) => [x[0], x])),
    speichern = async (sichtbar) => {
      // sichtbare Reiter neu ordnen, ausgeblendete behalten ihren Platz
      let folge = reiterFolge(d),
        rest = [...sichtbar],
        neu = folge.map((k) => (sichtbar.includes(k) ? rest.shift() : k));
      try {
        await partyServer.value.ergaenzen(code, `info`, { reiter: neu });
      } catch (e) {
        zeigeMeldung(`Reihenfolge nicht gespeichert: ` + fehlerText(e), !1, `fehler`);
      }
    },
    platzBei = (x) => {
      let kn = [...(leiste.current?.querySelectorAll(`[data-reiter]`) ?? [])],
        i = kn.findIndex((b) => {
          let r = b.getBoundingClientRect();
          return x < r.left + r.width / 2;
        });
      return i < 0 ? kn.length - 1 : i;
    };
  return jsx(`div`, {
    ref: leiste,
    class: `tisch-reiter` + (frei ? ` frei` : ``),
    role: `tablist`,
    children: [
      ...reihe.map((x) => {
        let [, l, ic, punkt] = nach[x] ?? [];
        return jsx(
          `button`,
          {
            role: `tab`,
            "data-reiter": x,
            class: (tab === x ? `on` : ``) + (zug?.id === x ? ` zieht` : ``),
            "aria-selected": tab === x,
            title: l,
            onClick: () => !frei && setTab(x),
            onPointerDown: frei
              ? (ev) => {
                  ev.currentTarget.setPointerCapture?.(ev.pointerId);
                  setZug({ id: x, reihe: tabs.map((y) => y[0]), bewegt: !1 });
                }
              : undefined,
            onPointerMove: frei
              ? (ev) => {
                  if (!zug) return;
                  let ziel = platzBei(ev.clientX),
                    r = zug.reihe.filter((y) => y !== zug.id);
                  r.splice(ziel, 0, zug.id);
                  r.join() !== zug.reihe.join() && setZug({ ...zug, reihe: r, bewegt: !0 });
                }
              : undefined,
            onPointerUp: frei
              ? () => {
                  if (!zug) return;
                  zug.bewegt ? speichern(zug.reihe) : setTab(x);
                  setZug(null);
                }
              : undefined,
            onPointerCancel: frei ? () => setZug(null) : undefined,
            children: [jsx(`span`, { class: `tr-ic`, children: [ic, punkt && tab !== x && jsx(`i`, { class: `tr-punkt`, "aria-label": `neu` })] }), jsx(`span`, { children: l })],
          },
          x,
        );
      }),
      meister &&
        jsx(`button`, {
          class: `tr-schloss` + (frei ? ` offen` : ``),
          "aria-label": frei ? `Reiter sperren` : `Reiter sortieren`,
          title: frei ? `Fertig – Reiter sperren` : `Reiter entsperren und per Ziehen anordnen`,
          onClick: () => (reiterEntsperrt.value = !frei),
          children: [
            jsx(`span`, {
              class: `tr-ic`,
              children: jsx(`svg`, {
                class: `i`,
                viewBox: `0 0 24 24`,
                children: [jsx(`rect`, { x: `5`, y: `11`, width: `14`, height: `10`, rx: `2` }), jsx(`path`, { d: frei ? `M8 11V7a4 4 0 0 1 7.5-2` : `M8 11V7a4 4 0 0 1 8 0v4` })],
              }),
            }),
            jsx(`span`, { children: frei ? `Fertig` : `Sortieren` }),
          ],
        }),
    ],
  });
}

function ReiterReihenfolge() {
  let s = partySitzung.value,
    d = partyDaten.value,
    folge = reiterFolge(d),
    [laeuft, setLaeuft] = useState(!1),
    speichern = async (neu) => {
      setLaeuft(!0);
      try {
        await partyServer.value.ergaenzen(s.code, `info`, { reiter: neu });
      } catch (e) {
        zeigeMeldung(`Reihenfolge nicht gespeichert: ` + fehlerText(e));
      }
      setLaeuft(!1);
    },
    schiebe = (i, d) => {
      let n = [...folge],
        j = i + d;
      j < 0 || j >= n.length || (([n[i], n[j]] = [n[j], n[i]]), speichern(n));
    };
  return jsx(Klappkarte, { hilfe: `Gilt für dich und alle Spieler der Party. Reiter, die Spieler nicht sehen (Aktionen, Protokoll, Schirm), überspringen sie einfach. Bei dir ordnet sie die Reiter am Laptop.`,
    id: `tisch.reiterfolge`,
    titel: `Reihenfolge der Reiter`,
    start: !1,
    info: `gilt für alle`,
    children: [
      jsx(`div`, {
        class: `list reiter-folge`,
        children: folge.map((k, i) =>
          jsx(`div`, {
            class: `item`,
            children: [
              jsx(`span`, { class: `grow`, children: [jsx(`span`, { class: `muted`, children: `${i + 1}. ` }), REITER_NAMEN[k]] }),
              jsx(`button`, { class: `btn ton reiter-pfeil`, disabled: laeuft || i === 0, "aria-label": `${REITER_NAMEN[k]} nach oben`, onClick: () => schiebe(i, -1), children: mz(`▲`) }),
              jsx(`button`, { class: `btn ton reiter-pfeil`, disabled: laeuft || i === folge.length - 1, "aria-label": `${REITER_NAMEN[k]} nach unten`, onClick: () => schiebe(i, 1), children: mz(`▼`) }),
            ],
          }, k),
        ),
      }),
      jsx(`button`, { class: `btn txt`, style: `margin-top:6px`, disabled: laeuft, onClick: () => speichern(REITER_STANDARD), children: `Standard wiederherstellen` }),
    ],
  });
}

// Zeitstempel der neuesten Karte bzw. des neuesten Wurfs (für die Punkte „neu“)
function tischNeu(t, e) {
  return {
    // 1.168: der Punkt meldet nur einen neuen Kampf, den man noch nicht angesehen hat
    kampf: t?.kampf?.aktiv ? t.kampf.lage?.t || 1 : 0,
    karte: Math.max(0, ...Object.values(t?.kartepings ?? {}).map((p) => p?.t || 0), t?.karte?.t || 0),
    wuerfe: Math.max(0, ...Object.values({ ...(t?.wuerfe ?? {}), ...(e?.rolle === `meister` ? (verdecktWuerfe.value ?? {}) : {}) }).map((w) => w?.t || 0)),
  };
}
function tischReiterListe(t, e, meister) {
  let neu = tischNeu(t, e),
    gs = tischGesehen.value;
  return [
    [`kampf`, `Kampf`, Icon.schwert, neu.kampf > (gs.kampf || 0)],
    ...(meister || (t?.karte?.aktiv && !t.karte.verdeckt) ? [[`karte`, `Karte`, TISCH_HEX, !!t?.karte?.aktiv && neu.karte > (gs.karte || 0)]] : []),
    [`gruppe`, `Gruppe`, Icon.gruppe, !1],
    [`kalender`, `Kalender`, TISCH_KAL, !1],
    ...(meister ? [[`meister`, `Aktionen`, Icon.stern, !1], [`chronik`, `Protokoll`, TISCH_CHRONIK, !1], [`schirm`, `Schirm`, TISCH_SCHIRM, !1]] : []),
    [`wuerfe`, `Würfe`, Icon.wuerfel, neu.wuerfe > (gs.wuerfe || 0)],
  ].sort((x, y) => reiterRang(t, x[0]) - reiterRang(t, y[0]));
}
function aktiverTischReiter(tabs, t) {
  return tabs.some(([x]) => x === tischReiter.value) ? tischReiter.value : t?.kampf?.aktiv ? `kampf` : `gruppe`;
}
function TischInhalt({ tab, t, e, mitglieder, eigeneId }) {
  let neu = tischNeu(t, e)[tab] || 0;
  useEffect(() => {
    neu > (tischGesehen.value[tab] || 0) && tischGesehenSetzen(tab, neu);
  }, [tab, neu]);
  let mit = t?.mitglieder ?? {};
  return tab === `kampf`
    ? jsx(KampfKarte, { mitglieder, eigeneId })
    : tab === `meister`
      ? jsx(Fragment, { children: [jsx(MeisterKarte, { mitglieder: mit }), jsx(SzenenKlaenge, {}), jsx(NscKarte, {})] })
      : tab === `chronik`
        ? jsx(Fragment, { children: [jsx(SitzungsProtokoll, {}), jsx(BelohnungVerlauf, { zu: !1 })] })
        : tab === `schirm`
          ? jsx(Meisterschirm, {})
          : tab === `karte`
            ? jsx(Hexkarte, { mitglieder: mit })
            : tab === `wuerfe`
              ? jsx(WuerfeKarte, {})
              : tab === `kalender`
                ? jsx(Kalender, {})
                : jsx(Lagebild, { mitglieder, eigeneId });
}

// 1.141: Meister am Laptop – zwei Spalten, Inhalt je Spalte wählbar, Teilung mit der Maus ziehbar
const SPALTEN_KEY = `dsa41.meister.spalten`,
  SPALTEN_GEWICHT = { karte: 3, kampf: 2, gruppe: 2, schirm: 2, meister: 1.7, kalender: 1.7, chronik: 1.6, wuerfe: 1.6, tisch: 2, spiel: 2, tal: 1.8, magie: 1.8, held: 2, notiz: 1.6, einst: 1.6 },
  spaltenGrenze = (x) => Math.min(0.75, Math.max(0.25, x));
/** Anteil der linken Spalte, wenn der Meister nichts eingestellt hat. */
function spaltenAnteil(links, rechts) {
  let l = SPALTEN_GEWICHT[links] ?? 2;
  return Math.round((l / (l + (SPALTEN_GEWICHT[rechts] ?? 2))) * 100) / 100;
}
function spaltenLesen(schluessel) {
  try {
    let x = JSON.parse(localStorage.getItem(schluessel) || `{}`);
    return x && typeof x == `object` ? x : {};
  } catch {
    return {};
  }
}
function useBreit(px) {
  let q = `(min-width: ${px}px)`,
    [b, setB] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    let m = matchMedia(q),
      uhr,
      // 1.164: beim Drehen des Tablets bleibt ein offenes Fenster samt Eingaben stehen; umgebaut wird erst danach
      f = () => (clearTimeout(uhr), document.querySelector(`.sheet`) ? (uhr = setTimeout(f, 400)) : setB(m.matches));
    return (f(), m.addEventListener(`change`, f), () => (clearTimeout(uhr), m.removeEventListener(`change`, f)));
  }, [q]);
  return b;
}
/** 1.147: Zwei Spalten offen – dann entfällt die untere Leiste, „Mehr“ steht oben. */
const geteilt = signal(!1);
/** 1.143: gemeinsame Mechanik für Meister und Spieler. `links` = gewählte Seite oder null (dann die gemerkte), `leiste(seite, tab, waehle)` und `inhalt(tab)` liefern den Aufbau. */
function ZweiSpalten({ schluessel, tabs, links: vorgabe, setLinks, standard, art = ``, leiste, inhalt }) {
  let [sp, setSp] = useState(() => spaltenLesen(schluessel)),
    [zieht, setZieht] = useState(!1),
    zug = useRef(null),
    rahmen = useRef(0),
    [hoehe, setHoehe] = useState(560),
    feld = useRef(null),
    gibt = (x) => tabs.some(([k]) => k === x),
    links = vorgabe && gibt(vorgabe) ? vorgabe : gibt(sp.links) ? sp.links : standard[0],
    // kommt die rechte Seite nach links, rückt die bisherige linke nach rechts
    rechts = gibt(sp.rechts) && sp.rechts !== links ? sp.rechts : sp.rechts === links && gibt(sp.links) && sp.links !== links ? sp.links : standard.find((x) => x !== links && gibt(x)) ?? tabs.find(([k]) => k !== links)?.[0],
    // 1.167: ab 1700 px passen drei Spalten; die Zahl dort merkt sich die App getrennt vom Laptop
    breit3 = useBreit(1700) && tabs.length > 2,
    anzahl = breit3 ? sp.n ?? 3 : sp.zwei !== !1 ? 2 : 1,
    zwei = anzahl > 1,
    drei = anzahl === 3,
    dritte = [sp.dritte, sp.links, ...standard, ...tabs.map(([k]) => k)].find((x) => gibt(x) && x !== links && x !== rechts),
    auto3 = [links, rechts, dritte].map((x) => SPALTEN_GEWICHT[x] ?? 2),
    breiten = drei && Array.isArray(sp.breiten) && sp.breiten.length === 3 && sp.breiten.every((x) => x > 0) ? sp.breiten : auto3,
    raster3 = (g) => g.map((x) => `minmax(300px, ${Math.round(x * 1000) / 1000}fr)`).join(` 18px `),
    auto = spaltenAnteil(links, rechts),
    anteil = zug.current ?? (typeof sp.breite == `number` ? spaltenGrenze(sp.breite) : auto),
    merke = (x) => {
      let n = { ...sp, links, rechts, ...(drei ? { dritte } : {}), ...x };
      setSp(n);
      try {
        localStorage.setItem(schluessel, JSON.stringify(n));
      } catch {}
    },
    // derselbe Inhalt in beiden Spalten: tauschen
    waehle = (seite, x) => {
      let akt = { links, rechts, ...(drei ? { dritte } : {}) },
        war = Object.keys(akt).find((k) => akt[k] === x),
        n = { ...akt, [seite]: x };
      war && war !== seite && (n[war] = akt[seite]);
      setLinks(n.links);
      merke(n);
    },
    beiX = (x) => {
      let r = feld.current.getBoundingClientRect(),
        w = Math.min(0.5, 360 / r.width),
        a = Math.min(1 - w, Math.max(w, spaltenGrenze((x - r.left) / r.width)));
      // rastet bei Drittel, Hälfte und der automatischen Breite leicht ein
      return [1 / 3, 0.5, 2 / 3, auto].find((z) => z >= w && z <= 1 - w && Math.abs(z - a) * r.width < 14) ?? a;
    },
    raster = (a) => `minmax(min(360px, 48%), ${a * 100}fr) 18px minmax(min(360px, 48%), ${100 - a * 100}fr)`,
    // 1.146: Beim Ziehen ändert sich nur das Raster, die Seiten werden nicht neu aufgebaut
    ziehen = (x) => {
      zug.current = beiX(x);
      rahmen.current ||= requestAnimationFrame(() => {
        rahmen.current = 0;
        zug.current != null && feld.current && (feld.current.style.gridTemplateColumns = raster(zug.current));
      });
    },
    schluss = (breite) => {
      cancelAnimationFrame(rahmen.current);
      (rahmen.current = 0), (zug.current = null), setZieht(!1);
      breite === void 0 ? feld.current && (feld.current.style.gridTemplateColumns = raster(anteilFest())) : merke({ breite });
    },
    anteilFest = () => (typeof sp.breite == `number` ? spaltenGrenze(sp.breite) : auto);
  useEffect(() => {
    let mess = () => {
      let r = feld.current?.getBoundingClientRect();
      if (!r) return;
      let h = Math.max(380, Math.round(window.innerHeight - (r.top + window.scrollY) - 10));
      setHoehe((a) => (Math.abs(a - h) > 2 ? h : a));
    };
    mess();
    addEventListener(`resize`, mess);
    // Hinweise über den Spalten (Angriff, Zug) kommen und gehen
    let ob = new ResizeObserver(mess);
    feld.current?.closest(`main`) && ob.observe(feld.current.closest(`main`));
    return () => (removeEventListener(`resize`, mess), ob.disconnect());
  });
  useEffect(() => {
    // 1.150.1: nach jedem Aufbau abgleichen, sonst blieb die untere Leiste gelegentlich stehen
    geteilt.value !== zwei && (geteilt.value = zwei);
  });
  useEffect(() => {
    let uhr = setTimeout(() => (geteilt.value = !!document.querySelector(`.m-spalten:not(.eine)`)), 600);
    return () => (clearTimeout(uhr), (geteilt.value = !1));
  }, []);
  useEffect(() => {
    sp.links && sp.links !== links && merke({});
  }, [links]);
  // 1.153: Mausrad neben den Spalten (Rand, Kopfzeile, Teiler) bewegt die nähere Spalte
  useEffect(() => {
    if (!zwei) return;
    let f = (e) => {
      if (e.defaultPrevented || e.ctrlKey || !e.deltaY || !feld.current) return;
      if (e.target.closest?.(`.m-spalte, .sheet, .scrim, .schublade, .hex-voll, .bild-ansicht, .kampf-abfragen, .wurfleiste, .update-hinweis, [role=dialog], textarea, select`) || document.documentElement.classList.contains(`scroll-gesperrt`)) return;
      let t = feld.current.querySelector(`.m-teiler`)?.getBoundingClientRect(),
        l = [...feld.current.querySelectorAll(`:scope > .m-spalte`)],
        abst = (x) => { let q = x.getBoundingClientRect(); return Math.max(q.left - e.clientX, e.clientX - q.right, 0); },
        s = t && l.reduce((a, b) => (abst(b) < abst(a) ? b : a));
      s?.scrollBy({ top: e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? s.clientHeight : 1) });
    };
    return (addEventListener(`wheel`, f, { passive: !0 }), () => removeEventListener(`wheel`, f));
  }, [zwei]);
  let sym = (kinder) => jsx(`svg`, { class: `i`, viewBox: `0 0 24 24`, "aria-hidden": `true`, children: kinder }),
    knoepfe = [
      zwei && typeof sp.breite == `number` && Math.abs(sp.breite - auto) > 0.01 && jsx(`button`, { class: `icon-btn`, title: `Breite automatisch`, "aria-label": `Breite automatisch`, onClick: () => merke({ breite: null }), children: sym(jsx(`path`, { d: `M12 4v16M2 12h7M6 9l3 3-3 3M22 12h-7M18 9l-3 3 3 3` })) }),
      drei && sp.breiten && jsx(`button`, { class: `icon-btn`, title: `Breite automatisch`, "aria-label": `Breite automatisch`, onClick: () => merke({ breiten: null }), children: sym(jsx(`path`, { d: `M12 4v16M8 9l-3 3 3 3M16 9l3 3-3 3` })) }),
      (() => {
        let ziel = breit3 ? (anzahl === 1 ? 3 : anzahl - 1) : zwei ? 1 : 2,
          t = { 1: `Nur eine Spalte zeigen`, 2: `Zwei Spalten zeigen`, 3: `Drei Spalten zeigen` }[ziel];
        return jsx(`button`, {
          class: `icon-btn spalten-knopf`,
          title: t,
          "aria-label": t,
          onClick: () => merke(breit3 ? { n: ziel } : { zwei: ziel === 2 }),
          children: sym([jsx(`rect`, { x: 3, y: 4, width: 18, height: 16, rx: 2.5 }), ziel === 2 && jsx(`path`, { d: `M12 4v16` }), ziel === 3 && jsx(`path`, { d: `M9 4v16M15 4v16` })]),
        });
      })(),
    ],
    spalte = (seite, t) =>
    jsx(`section`, {
      class: `m-spalte`,
      onScroll: (ev) => ev.currentTarget.classList.toggle(`gescrollt`, ev.currentTarget.scrollTop > 4),
      "aria-label": seite === `links` ? `Linke Spalte` : drei && seite === `rechts` ? `Mittlere Spalte` : `Rechte Spalte`,
      children: [
        jsx(`div`, { class: `sp-kopf`, children: [jsx(`div`, { class: `sp-reiter`, children: leiste(seite, t, (x) => waehle(seite, x)) }), seite === (drei ? `dritte` : zwei ? `rechts` : `links`) && knoepfe] }),
        inhalt(t, seite),
        // 1.169: Fußnote einmal je Bildschirm, am Ende der linken Spalte
        seite === `links` && jsx(Fussnote, {}),
      ],
    }, seite),
    // drei Spalten: jeder Teiler verschiebt nur die beiden Spalten neben sich
    ziehe3 = (nr, x) => {
      let l = [...feld.current.querySelectorAll(`:scope > .m-spalte`)].map((q) => q.getBoundingClientRect()),
        g = l.map((q) => q.width),
        paar = g[nr] + g[nr + 1],
        a = Math.min(paar - 300, Math.max(300, x - 9 - l[nr].left));
      ((g[nr] = a), (g[nr + 1] = paar - a));
      zug.current = g;
      feld.current.style.gridTemplateColumns = raster3(g);
    },
    ende3 = () => { let g = zug.current; zug.current = null; setZieht(!1); Array.isArray(g) && merke({ breiten: g.map((x) => Math.round(x)) }); },
    teiler3 = (nr) =>
      jsx(`div`, {
        class: `m-teiler`,
        role: `separator`,
        tabIndex: 0,
        "aria-orientation": `vertical`,
        "aria-label": nr ? `Breite der mittleren und rechten Spalte` : `Breite der linken und mittleren Spalte`,
        title: `Ziehen: Breite ändern. Doppelklick: automatisch.`,
        onPointerDown: (ev) => (ev.preventDefault(), ev.currentTarget.focus({ preventScroll: !0 }), ev.currentTarget.setPointerCapture?.(ev.pointerId), (zug.current = !0), setZieht(!0)),
        onPointerMove: (ev) => zug.current && ziehe3(nr, ev.clientX),
        onPointerUp: () => zug.current && ende3(),
        onPointerCancel: () => ((zug.current = null), setZieht(!1), (feld.current.style.gridTemplateColumns = raster3(breiten))),
        onDblClick: () => merke({ breiten: null }),
        onKeyDown: (ev) => {
          let w = { ArrowLeft: -40, ArrowRight: 40 }[ev.key];
          if (!w) return;
          ev.preventDefault();
          let q = ev.currentTarget.getBoundingClientRect();
          (ziehe3(nr, q.left + 9 + w), ende3());
        },
      }, `teiler${nr}`);
  if (drei)
    return jsx(`div`, {
      ref: feld,
      class: `m-spalten drei` + (zieht ? ` zieht` : ``) + ` ${art}`,
      style: { gridTemplateColumns: raster3(Array.isArray(zug.current) ? zug.current : breiten), height: `${hoehe}px`, "--sp": `${hoehe}px` },
      children: [spalte(`links`, links), teiler3(0), spalte(`rechts`, rechts), teiler3(1), spalte(`dritte`, dritte)],
    }, `drei`);
  return jsx(Fragment, { children: [
    jsx(`div`, {
      ref: feld,
      class: `m-spalten` + (zwei ? `` : ` eine`) + (zieht ? ` zieht` : ``) + ` ${art}`,
      style: zwei ? { gridTemplateColumns: raster(anteil), height: `${hoehe}px`, "--sp": `${hoehe}px` } : void 0,
      children: [
        spalte(`links`, links),
        zwei &&
          jsx(`div`, {
            class: `m-teiler`,
            role: `separator`,
            tabIndex: 0,
            "aria-orientation": `vertical`,
            "aria-label": `Breite der Spalten`,
            "aria-valuenow": Math.round(anteil * 100),
            "aria-valuemin": 25,
            "aria-valuemax": 75,
            title: `Ziehen: Breite ändern. Doppelklick: automatisch.`,
            onPointerDown: (ev) => (ev.preventDefault(), ev.currentTarget.focus({ preventScroll: !0 }), ev.currentTarget.setPointerCapture?.(ev.pointerId), (zug.current = anteil), setZieht(!0)),
            onPointerMove: (ev) => zug.current != null && ziehen(ev.clientX),
            onPointerUp: (ev) => {
              if (zug.current == null) return;
              let n = beiX(ev.clientX),
                war = anteilFest();
              schluss(Math.abs(n - war) < 0.004 ? void 0 : Math.abs(n - auto) < 0.001 ? null : Math.round(n * 1000) / 1000);
            },
            onPointerCancel: () => schluss(),
            onDblClick: () => merke({ breite: null }),
            onKeyDown: (ev) => {
              let r = { ArrowLeft: -0.03, ArrowRight: 0.03 }[ev.key];
              r && (ev.preventDefault(), merke({ breite: spaltenGrenze(anteil + r) }));
            },
          }, `teiler`),
        zwei && spalte(`rechts`, rechts),
      ],
    }),
  ] });
}
function MeisterSpalten({ tabs, tab, d, code, mitglieder, eigeneId }) {
  return jsx(ZweiSpalten, {
    schluessel: SPALTEN_KEY, tabs, links: tischReiter.value ? tab : null, standard: [`kampf`, `gruppe`, `karte`], setLinks: (x) => (tischReiter.value = x),
    leiste: (seite, t, waehle) => jsx(TischReiterLeiste, { tabs, tab: t, meister: seite === `links`, d, code, setTab: waehle }),
    inhalt: (t) => jsx(TischInhalt, { tab: t, t: d, e: partySitzung.value, mitglieder, eigeneId }, t),
  });
}

function Spieltisch() {
  let e = partySitzung.value,
    t = partyDaten.value,
    n = aktHeld.value,
    r = heldWerte.value,
    breit = useBreit(940),
    jetzt = e && istMeister.value ? aktiverTischReiter(tischReiterListe(t, e, !0), t) : ``;
  if (!e)
    return jsx(Fragment, {
      children: [
        jsx(`h2`, {
          class: `seiten-titel`,
          children: `Spieltisch`,
        }),
        jsx(`div`, {
          class: `card leer`,
          style: `padding:28px 16px`,
          children: [
            jsx(`div`, {
              style: `font-size:var(--fs-text);color:var(--text);margin-bottom:6px`,
              children: `Noch in keiner Party`,
            }),
            `Hier siehst du deine Mitspieler: Bild, Name, Herkunft, Energie, Zustand, Wunden und im Kampf die Zugreihenfolge nach Initiative. Sonderfertigkeiten, Inventar und Talente bleiben privat.`,
            jsx(`div`, {
              children: jsx(`button`, {
                class: `btn`,
                style: `margin-top:14px`,
                onClick: () => {
                  ((offeneSicht.value = `party`), window.scrollTo(0, 0));
                },
                children: `Party beitreten oder gründen`,
              }),
            }),
          ],
        }),
      ],
    });
  let i = {
    ...(t?.mitglieder ?? {}),
  };
  e.heldId && n && e.heldId === n.id && (i[n.id] = partyStatus(n, r));
  let meisterTisch = istMeister.value,
    a = Object.keys(i),
    o = a
      .filter((e) => typeof i[e].ini == `number`)
      .sort(
        (e, t) =>
          i[t].ini - i[e].ini ||
          (i[e].held || ``).localeCompare(i[t].held || ``),
      ),
    s = [
      ...o,
      ...a
        .filter((e) => !o.includes(e))
        .sort((e, t) => (i[e].held || ``).localeCompare(i[t].held || ``)),
    ];
  return jsx(Fragment, {
    children: [
      // 1.164: beim Spieler sagt schon die untere Leiste, wo man ist; am Meistertisch steht der Bereichsname
      meisterTisch && !breit && ((k) => NEBEN_REITER.includes(k)
        ? jsx(SeitenKopf, { titel: k === `schirm` ? `Meisterschirm` : REITER_NAMEN[k], zurueck: () => (tischReiter.value = tischHauptReiter()) })
        : jsx(`div`, { class: `row`, style: `margin:4px 0 8px`, children: [
          jsx(`h2`, { class: `grow seiten-titel`, children: REITER_NAMEN[k] }),
          jsx(`span`, { class: `small muted`, children: a.length === 1 ? `1 Held` : `${a.length} Helden` }),
        ] }))(jetzt),
      // 1.58: Meister-Reiter nur in der Meister-Ansicht, nicht im Spielermodus
      meisterTisch && jsx(MeisterRechtKarte, {}),
      // Porträts nur dort, wo es um die Figuren geht
      !(meisterTisch && !breit && NEBEN_REITER.includes(jetzt)) && jsx(TischHud, { mitglieder: i, eigeneId: e.heldId }),
      (() => {
        let tabs = tischReiterListe(t, e, meisterTisch),
          tab = aktiverTischReiter(tabs, t);
        return jsx(Fragment, {
          children: [
            jsx(VersionsHinweis, { d: t }),
            !meisterTisch && jsx(TischReiterLeiste, { tabs, tab, d: t, code: e.code }),
            meisterTisch && breit ? jsx(MeisterSpalten, { tabs, tab, d: t, code: e.code, mitglieder: i, eigeneId: e.heldId }) : jsx(TischInhalt, { tab, t, mitglieder: i, eigeneId: e.heldId, e }),
          ],
        });
      })(),
    ],
  });
}

function avTagIndex(j, m, t) {
  return j * 365 + m * 30 + (t - 1);
}

function avWochentag(k, j, m, t) {
  return (((avTagIndex(j, m, t) + (k?.wt ?? 0)) % 7) + 7) % 7;
}

function avTageImMonat(m) {
  return m === 12 ? 5 : 30;
}

function avFeiertage(k, j, m, t) {
  let r = AV_FEIERTAGE.filter(([mm, tt]) => mm === m && tt.includes(t)).map(([, , n, b]) => ({ n, b })),
    wt = avWochentag(k, j, m, t),
    letzte = (w) => {
      for (let x = 30; x > 23; x--) if (avWochentag(k, j, m, x) === w) return x;
    },
    erste = (w) => {
      for (let x = 1; x < 8; x++) if (avWochentag(k, j, m, x) === w) return x;
    };
  (m === 0 && erste(1) === t && r.push({ n: `Madatag`, b: `Zauberkundige` }),
    m === 3 && letzte(3) === t && r.push({ n: `Purgatoria`, b: `inoffiziell` }),
    m === 8 && wt === 2 && (t - 1) % 6 === 0 && r.push({ n: `Horas' Entrückung`, b: `Horasreich` }),
    m === 8 && letzte(0) === t && r.push({ n: `Avestag`, b: `Mittel- und Nordaventurien` }));
  return r;
}

function avDatumText(k, j, m, t) {
  return m === 12 ? `${t}. Namenloser Tag ${j} BF` : `${AV_WOCHE[avWochentag(k, j, m, t)]}, ${t}. ${AV_MONATE[m][0]} ${j} BF`;
}

function avWeiter(j, m, t, n = 1) {
  let x = avTagIndex(j, m, t) + n,
    jj = Math.floor(x / 365),
    r = x - jj * 365,
    mm = Math.min(12, Math.floor(r / 30));
  return [jj, mm, r - mm * 30 + 1];
}

function kalenderDaten() {
  let k = partyDaten.value?.info?.kalender ?? {};
  return { j: k.j ?? 1021, m: k.m ?? 0, t: k.t ?? 1, wt: k.wt ?? 0, ereignisse: k.ereignisse ?? {} };
}

async function kalenderSetzen(pfad, wert) {
  let s = partySitzung.value;
  if (!s || s.rolle !== `meister`) return;
  try {
    await partyServer.value.setzen(s.code, `info/kalender${pfad ? `/` + pfad : ``}`, wert);
  } catch (e) {
    zeigeMeldung(/401|permission|Berechtigung/i.test(String(e?.message)) ? (istMeister.value ? `Der Server erkennt dieses Gerät nicht als Meister – Meister-Schlüssel oben im Spieltisch eingeben.` : `Nur der Meister kann den Kalender ändern.`) : e.message, !1, `fehler`);
  }
}

function PartyVerbunden() {
  let e = partySitzung.value,
    t = partyDaten.value,
    n = t?.mitglieder ?? {},
    r = Object.keys(n).sort((e, t) =>
      (n[e].held || ``).localeCompare(n[t].held || ``),
    ),
    [i, a] = useState({}),
    [o, s] = useState(!1),
    [c, l] = useState(!1),
    [u, d] = useState(!1),
    [bildOffen, setBildOffen] = useState(!1),
    f = r.filter((e) => i[e] !== !1),
    p = Af(e.code),
    m = async () => {
      try {
        navigator.share
          ? await navigator.share({
              title: `DSA-Party`,
              text: `Tritt unserer Party bei: Code ${e.code}`,
              url: p,
            })
          : (await kopieren(p),
            l(!0),
            setTimeout(() => l(!1), 2e3));
      } catch (x) {
        x?.name !== `AbortError` && zeigeMeldung(`Teilen hat nicht geklappt. Nenne deinen Spielern den Code ${e.code}.`, !1);
      }
    },
    h = Object.entries(t?.verlauf ?? {})
      .sort((e, t) => t[1].t - e[1].t)
      .slice(0, 25),
    g = e.heldId ? alleHelden.value.find((t) => t.id === e.heldId) : null,
    [_nameEdit, _setNameEdit] = useState(!1),
    [_nameNeu, _setNameNeu] = useState(``),
    _nameSpeichern = async () => {
      let n = _nameNeu.trim().slice(0, 60);
      if (!n || e.rolle !== `meister`) return;
      try {
        (await partyServer.value.setzen(e.code, `info/name`, n),
          partyListeSpeichern(partyListe.value.map((x) => (x.code === e.code ? { ...x, titel: n } : x))),
          _setNameEdit(!1),
          zeigeMeldung(`Party heißt jetzt „${n}“`, !1));
      } catch (x) {
        zeigeMeldung(/401|Berechtigung|permission/i.test(String(x?.message)) ? `Nur der Meister darf den Namen ändern.` : x.message, !1);
      }
    };
  return jsx(Fragment, {
    children: [
      jsx(`div`, {
        class: `card`,
        children: [
          jsx(`div`, {
            class: `row`,
            style: `align-items:flex-start;gap:8px`,
            children: [jsx(`div`, {
              class: `grow`,
              children: [
                _nameEdit
                  ? jsx(`div`, {
                      class: `row`,
                      style: `gap:6px;margin-bottom:4px`,
                      children: [
                        jsx(`input`, {
                          class: `f grow`,
                          value: _nameNeu,
                          maxLength: 60,
                          "aria-label": `Neuer Name der Party`,
                          onInput: (x) => _setNameNeu(x.target.value),
                          onKeyDown: (x) => x.key === `Enter` && _nameSpeichern(),
                          ref: (el) => el && !el.dataset.f && ((el.dataset.f = 1), el.focus()),
                        }),
                        jsx(`button`, { class: `btn`, disabled: !_nameNeu.trim(), onClick: _nameSpeichern, children: `Speichern` }),
                        jsx(`button`, { class: `btn ton`, "aria-label": `Abbrechen`, onClick: () => _setNameEdit(!1), children: mz(`✕`) }),
                      ],
                    })
                  : jsx(`b`, {
                      style: `font-size:var(--fs-titel)`,
                      children: t?.info?.name ?? `Party`,
                    }),
                jsx(`div`, {
                  class: `small muted`,
                  children: [
                    `Meister: `,
                    t?.info?.meister ?? `–`,
                    ` · du bist `,
                    e.rolle === `meister`
                      ? `Meister`
                      : `Spieler mit ${g?.name ?? `?`}`,
                  ],
                }),
              ],
            }),
            e.rolle === `meister` && !_nameEdit &&
              jsx(`button`, { class: `btn ton`, style: `padding:6px 12px`, "aria-label": `Name der Party ändern`, onClick: () => (_setNameNeu(t?.info?.name ?? ``), _setNameEdit(!0)), children: mz(`✎ Umbenennen`) }),
            ],
          }),
          jsx(`div`, {
            class: `row`,
            style: `margin-top:10px`,
            children: [
              jsx(`div`, {
                class: `grow`,
                children: [
                  jsx(`span`, {
                    class: `small muted`,
                    children: `Code `,
                  }),
                  jsx(`b`, {
                    style: `letter-spacing:.1em;white-space:nowrap`,
                    children: e.code,
                  }),
                ],
              }),
              jsx(`button`, {
                class: `btn ton`,
                onClick: () => d(!0),
                children: `QR-Code`,
              }),
              jsx(`button`, {
                class: `btn ton`,
                onClick: m,
                children: c ? `Link kopiert` : `Einladen`,
              }),
            ],
          }),
          jsx(`div`, {
            style: `margin-top:8px`,
            children: jsx(jf, {}),
          }),
          e.rolle === `spieler` &&
            !g &&
            jsx(`div`, {
              class: `hinweis`,
              children: `Der verbundene Held ist auf diesem Gerät nicht mehr vorhanden.`,
            }),
        ],
      }),
      e.rolle === `meister` && jsx(MeisterCheckliste, { spieler: r.length, onEinladen: () => d(!0) }),
      jsx(zf, {}),
      jsx(PartyRegeln, {}),
      !istMeister.value &&
        g &&
        jsx(`div`, {
          class: `card`,
          children: jsx(Wl, {
            t: `Meister darf meine Werte sehen`,
            s: `Eigenschaften, Talente, Zauber, SF, Vor-/Nachteile und Inventar – nur lesend.`,
            children: jsx(SchalterFeld, {
              checked: !!g.verw?.partyWerte,
              label: `Werte freigeben`,
              onChange: (e) =>
                br(g.id, (t) => {
                  t.verw.partyWerte = e;
                  return e ? `Werte für den Meister freigegeben` : `Freigabe der Werte beendet`;
                }) && partyEigenenHeldSenden(),
            }),
          }),
        }),
      jsx(Klappkarte, {
        id: `party.mitglieder`,
        titel: `Mitglieder (${r.length})`,
        info: r.map((x) => n[x]?.held).filter(Boolean).join(`, `) || `noch niemand`,
        start: r.length === 0,
        children: [
          r.length === 0 &&
            jsx(`div`, {
              class: `leer`,
              children: `Noch keine Helden in der Party. Teile den Code mit deinen Spielern.`,
            }),
          r.map((t) =>
            jsx(
              PartyMitglied,
              {
                id: t,
                m: n[t],
                eigen: t === e.heldId,
                wahl: i[t] !== !1,
                onWahl: void 0,
              },
              t,
            ),
          ),
          jsx(`div`, { class: `small muted`, style: `margin:8px 2px 0`, children: istMeister.value ? `Live-Werte, Belohnungen und Bilder findest du am Spieltisch.` : `Live-Werte der Gruppe siehst du am Spieltisch.` }),
        ],
      }),
      e.rolle === `meister` && jsx(MeisterSchluesselAnzeige, {}),
      jsx(`div`, { style: `margin-top:14px`, children: jsx(MeinePartys, {}) }),
      jsx(`button`, {
        class: `btn txt block gefahr`,
        style: `margin-top:16px`,
        onClick: () => {
          confirm(
            `Party verlassen?` +
              (e.rolle === `spieler`
                ? ` Dein Held verschwindet aus der Gruppenübersicht.`
                : ``) +
              (anmeldung.value && !anmeldung.value.anonym ? ` Das gilt auf allen Geräten, auf denen du mit diesem Konto angemeldet bist.` : ``),
          ) && partyVerlassen();
        },
        children: `Party verlassen`,
      }),
      jsx(Lf, {
        open: o,
        an: f,
        onClose: () => s(!1),
      }),
      jsx(Sheet, {
        open: u,
        onClose: () => d(!1),
        children: [
          jsx(`h3`, {
            children: [`Einladung zur Party`, jsx(InfoI, { text: `Spieler scannen in der App unter Mehr → Party → „QR scannen“ – oder mit der normalen Handykamera. Server und Code werden automatisch übernommen.` })],
          }),
          !firebaseKonfig.value &&
            jsx(`div`, {
              class: `hinweis`,
              children: `Ohne Server funktioniert die Party nur auf diesem Gerät. Richte zuerst den Server ein.`,
            }),
          jsx(Cd, {
            text: p,
          }),
          jsx(`div`, {
            style: `text-align:center;margin:12px 0 4px;font-size:var(--fs-gross);font-weight:700;letter-spacing:.2em`,
            children: e.code,
          }),
          jsx(`p`, {
            class: `small muted`,
            style: `text-align:center`,
            children: t?.info?.name ?? ``,
          }),
        ],
      }),
    ],
  });
}

function regelnDerParty() {
  let e = partyDaten.value?.regeln;
  return e && e.opt && typeof e.opt == `object` ? e : null;
}

function regelDiff(e, t) {
  return OPT_REGELN.filter(
    (n) =>
      typeof t.opt[n.key] == `boolean` && regelAn(e, n.key) !== t.opt[n.key],
  );
}

function regelAnwenden(e, t) {
  for (let n of OPT_REGELN)
    typeof t.opt[n.key] == `boolean` && (e.opt[n.key] = t.opt[n.key]);
}

function regelFolgen(e, t) {
  let n = berechneWerte(e),
    r = structuredClone(e);
  regelAnwenden(r, t);
  let i = berechneWerte(r),
    a = REGEL_FELDER.filter(
      ([e]) => typeof n[e] == `number` && n[e] !== i[e],
    ).map(([e, t]) => [t, n[e], i[e]]);
  // 1.169: auch die Kampfwerte der geführten Waffe (WM, TP/KK, Führung)
  let waffe = (h, w) => nahkampfWerte(h, w).find((x) => x.w.id === h.kampf.waffe) ?? fernkampfWerte(h, w).find((x) => x.w.id === h.kampf.waffe) ?? nahkampfWerte(h, w)[0],
    wv = waffe(e, n), wn = waffe(r, i);
  wv && wn && [[`at`, `AT`], [`pa`, `PA`], [`fk`, `FK`], [`ini`, `INI`]].forEach(([k, l]) => typeof wv[k] === `number` && wv[k] !== wn[k] && a.push([`${l} ${wv.w.name}`, wv[k], wn[k]]));
  for (let e of EIGENSCHAFTEN)
    n.probe[e] !== i.probe[e] &&
      a.push([`${e} für Proben`, n.probe[e], i.probe[e]]);
  return a;
}

function RegelVergleich({ h: e, r: t }) {
  let n = regelDiff(e, t),
    r = regelFolgen(e, t);
  return jsx(Fragment, {
    children: [
      jsx(`div`, {
        class: `small muted`,
        style: `margin:8px 0 4px`,
        children: `Geänderte Regeln`,
      }),
      jsx(`div`, {
        class: `list`,
        children: n.map((e) =>
          jsx(
            `div`,
            {
              class: `item`,
              style: `display:block`,
              children: [
                jsx(`div`, {
                  class: `row`,
                  children: [
                    jsx(`b`, {
                      class: `grow`,
                      children: e.name,
                    }),
                    jsx(`span`, {
                      class: `chip`,
                      style: t.opt[e.key]
                        ? `color:var(--ok)`
                        : `color:var(--bad)`,
                      children: t.opt[e.key]
                        ? `wird eingeschaltet`
                        : `wird ausgeschaltet`,
                    }),
                  ],
                }),
                jsx(`div`, {
                  class: `small muted`,
                  style: `margin-top:4px`,
                  children: e.text,
                }),
              ],
            },
            e.key,
          ),
        ),
      }),
      jsx(`div`, {
        class: `small muted`,
        style: `margin:12px 0 4px`,
        children: `Auswirkungen auf deinen Helden`,
      }),
      r.length
        ? jsx(`table`, {
            class: `werte`,
            children: jsx(`tbody`, {
              children: r.map(([e, t, n]) =>
                jsx(
                  `tr`,
                  {
                    children: [
                      jsx(`td`, {
                        children: e,
                      }),
                      jsx(`td`, {
                        class: `n`,
                        children: [
                          t,
                          ` → `,
                          jsx(`b`, {
                            children: n,
                          }),
                        ],
                      }),
                    ],
                  },
                  e,
                ),
              ),
            }),
          })
        : jsx(`div`, {
            class: `small`,
            children: `Deine Werte bleiben gleich. Es ändern sich nur Proben, Anzeigen und Knöpfe, die zu diesen Regeln gehören.`,
          }),
    ],
  });
}

function RegelnAbgleich() {
  let e = partySitzung.value,
    t = regelnDerParty(),
    n =
      e?.rolle === `spieler` && e.heldId
        ? alleHelden.value.find((t) => t.id === e.heldId)
        : null,
    [r, i] = useState(``);
  if (!t || !n) return null;
  let a = regelDiff(n, t),
    o = `${e.code}:${t.t}`;
  if (!a.length || r === o) return null;
  let s = (r) => {
    (br(
      n.id,
      (e) => (
        r && regelAnwenden(e, t),
        (e.regelnGesehen = o),
        r
          ? `Regeln der Party übernommen (${a.length})`
          : `Regeln der Party abgelehnt`
      ),
      !0,
    ),
      i(o));
  };
  return jsx(Sheet, {
    open: !0,
    onClose: () => s(!0),
    children: [
      jsx(`h3`, {
        children: `Neue Regeln vom Meister`,
      }),
      jsx(`div`, {
        class: `small`,
        children: [
          `Die Party „${partyDaten.value?.info?.name ?? e.code}“ spielt mit anderen Regeln als dein Held `,
          jsx(`b`, {
            children: n.name || `Unbenannt`,
          }),
          `. Die Änderungen werden für deinen Helden übernommen:`,
        ],
      }),
      jsx(RegelVergleich, {
        h: n,
        r: t,
      }),
      jsx(`button`, {
        class: `btn block`,
        style: `margin-top:16px`,
        onClick: () => s(!0),
        children: `Verstanden`,
      }),
      jsx(`div`, {
        class: `small muted`,
        style: `margin-top:8px`,
        children: `Der Meister legt die Regeln der Runde fest; sie gelten für deinen Helden, solange er in dieser Party spielt.`,
      }),
    ],
  });
}

function PartyRegeln() {
  let e = partySitzung.value,
    t = regelnDerParty(),
    [n, r] = useState(null),
    [i, a] = useState(!1),
    o = istMeister.value;
  if (!e) return null;
  let s = e.heldId ? alleHelden.value.find((t) => t.id === e.heldId) : null,
    c = t && s ? regelDiff(s, t) : [],
    l = async () => {
      try {
        (await partyServer.value.setzen(e.code, `regeln`, {
          opt: n,
          t: Date.now(),
          von: e.name || `Meister`,
        }),
          r(null),
          zeigeMeldung(
            `Regeln der Party gespeichert – die Spieler werden gefragt.`,
            !1,
          ));
      } catch (e) {
        zeigeMeldung(fehlerText(e), !1);
      }
    },
    u = () =>
      r(
        t
          ? {
              ...Object.fromEntries(
                OPT_REGELN.map((e) => [e.key, regelStandard(e)]),
              ),
              ...t.opt,
            }
          : Object.fromEntries(
              OPT_REGELN.map((e) => [e.key, regelStandard(e)]),
            ),
      );
  return jsx(`div`, {
    class: `card`,
    children: [
      jsx(`b`, {
        children: `Regeln der Party`,
      }),
      jsx(`div`, {
        class: `small muted`,
        style: `margin:2px 0 8px`,
        children: t
          ? `Vom Meister festgelegt am ${zeitKurz(t.t)} · ${OPT_REGELN.filter((e) => t.opt[e.key] !== !1).length} von ${OPT_REGELN.length} optionalen Regeln an.`
          : o
            ? `Noch keine Vorgabe. Legst du die Regeln fest, werden sie neuen Helden bei der Erschaffung angeboten und bestehenden Helden zur Bestätigung vorgelegt.`
            : `Der Meister hat noch keine Regeln vorgegeben.`,
      }),
      o &&
        jsx(`button`, {
          class: `btn ton block`,
          onClick: u,
          children: t ? `Regeln ändern …` : `Regeln festlegen …`,
        }),
      !o &&
        t &&
        s &&
        (c.length
          ? jsx(`button`, {
              class: `btn ton block`,
              onClick: () => a(!0),
              children: `${c.length} Abweichung${c.length === 1 ? `` : `en`} bei ${s.name || `deinem Helden`} – ansehen`,
            })
          : jsx(`div`, {
              class: `small`,
              style: `color:var(--ok)`,
              children: `Dein Held nutzt genau diese Regeln.`,
            })),
      jsx(Sheet, {
        open: !!n,
        onClose: () => r(null),
        voll: !1,
        children:
          n &&
          jsx(Fragment, {
            children: [
              jsx(`h3`, {
                children: [`Regeln der Party festlegen`, jsx(InfoI, { text: `Die Spieler sehen die Änderungen und müssen sie für ihren Helden bestätigen.` })],
              }),
              REGEL_GRUPPEN.map(([e, t]) =>
                jsx(
                  `div`,
                  {
                    children: [
                      jsx(`div`, {
                        class: `small muted`,
                        style: `margin:14px 0 4px;font-weight:700`,
                        children: e,
                      }),
                      jsx(`div`, {
                        class: `list`,
                        children: OPT_REGELN.filter((e) =>
                          t.includes(e.key),
                        ).map((e) =>
                          jsx(
                            `label`,
                            {
                              class: `item`,
                              children: [
                                jsx(`span`, {
                                  class: `grow`,
                                  children: e.name,
                                }),
                                jsx(SchalterFeld, {
                                  checked: n[e.key] !== !1,
                                  onChange: (t) =>
                                    r((n) => ({
                                      ...n,
                                      [e.key]: t,
                                    })),
                                  label: e.name,
                                }),
                              ],
                            },
                            e.key,
                          ),
                        ),
                      }),
                    ],
                  },
                  e,
                ),
              ),
              jsx(`div`, {
                class: `row`,
                style: `margin-top:16px;gap:10px`,
                children: [
                  jsx(`button`, {
                    class: `btn ton grow`,
                    onClick: () =>
                      r(
                        Object.fromEntries(
                          OPT_REGELN.map((e) => [e.key, regelStandard(e)]),
                        ),
                      ),
                    children: `Standard`,
                  }),
                  jsx(`button`, {
                    class: `btn grow`,
                    onClick: l,
                    children: `Speichern`,
                  }),
                ],
              }),
            ],
          }),
      }),
      jsx(Sheet, {
        open: i && !!t && !!s,
        onClose: () => a(!1),
        children:
          i &&
          t &&
          s &&
          jsx(Fragment, {
            children: [
              jsx(`h3`, {
                children: `Regeln der Party vergleichen`,
              }),
              jsx(RegelVergleich, {
                h: s,
                r: t,
              }),
              jsx(`div`, {
                class: `row`,
                style: `margin-top:16px;gap:10px`,
                children: [
                  jsx(`button`, {
                    class: `btn ton grow`,
                    onClick: () => a(!1),
                    children: `Schließen`,
                  }),
                  jsx(`button`, {
                    class: `btn grow`,
                    onClick: () => (
                      br(
                        s.id,
                        (e) => (
                          regelAnwenden(e, t),
                          (e.regelnGesehen = `${partySitzung.value.code}:${t.t}`),
                          `Regeln der Party übernommen (${c.length})`
                        ),
                        !0,
                      ),
                      a(!1)
                    ),
                    children: `Übernehmen`,
                  }),
                ],
              }),
            ],
          }),
      }),
    ],
  });
}

// 1.85: Die eigene Party steht oben (Code, QR, Einladen); Seltenes ist eingeklappt oder steht unten.
/** 1.158: Einladungslink geöffnet, während schon eine Party läuft */
function EinladungOffen() {
  let [weg, setWeg] = useState(!1),
    c = einladungGemerkt();
  if (weg || !c || partyListe.value.some((p) => p.code === c)) return null;
  return jsx(`div`, { class: `card`, children: [
    jsx(`b`, { children: `Einladung zur Party ${c}` }),
    jsx(`div`, { class: `small muted`, style: `margin:4px 0 10px`, children: `Deine jetzige Party bleibt erhalten. Du kannst in mehreren sein.` }),
    jsx(`div`, { class: `row`, style: `gap:8px;justify-content:flex-start`, children: [
      jsx(`button`, { class: `btn`, onClick: () => lfAktiv(null), children: `Zum Beitritt` }),
      jsx(`button`, { class: `btn txt`, onClick: () => (einladungVergessen(), setWeg(!0)), children: `Verwerfen` }),
    ] }),
  ] });
}
function PartySeite() {
  return partySitzung.value ? jsx(Fragment, { children: [jsx(EinladungOffen, {}), jsx(PartyVerbunden, {})] }) : jsx(Fragment, { children: [jsx(MeinePartys, {}), jsx(PartyBeitreten, {})] });
}

// Checkliste für den Meister, bis die Runde startklar ist (ersetzt den Menüpunkt „Einrichtungs-Assistent“)
function MeisterCheckliste({ spieler, onEinladen }) {
  let srv = !!firebaseKonfig.value,
    a = anmeldung.value,
    konto = !!(a && !a.anonym),
    punkte = [
      [`Server`, srv, `Ohne Server läuft die Party nur auf diesem Gerät.`, () => (meisterSicht.value = `konto`)],
      [`Konto`, konto, `Mit demselben Konto und dem Party-Code öffnest du die Party auch auf anderen Geräten.`, () => (meisterSicht.value = `konto`)],
      [`Spieler`, spieler > 0, `Noch niemand beigetreten – zeig den QR-Code.`, onEinladen],
    ];
  if (punkte.every((p) => p[1])) return null;
  return jsx(`div`, {
    class: `card checkliste`,
    children: [
      jsx(`b`, { children: `Noch offen` }),
      jsx(`div`, {
        class: `checkliste-punkte`,
        children: punkte.map(([t, ok, hilfe, tun]) =>
          ok
            ? jsx(`span`, { class: `check-punkt ok`, children: [mz(`✓ `), t] }, t)
            : jsx(`button`, { class: `check-punkt`, onClick: () => (tun(), window.scrollTo(0, 0)), title: hilfe, children: [`○ `, t] }, t),
        ),
      }),
      jsx(`div`, { class: `small muted`, children: punkte.find((p) => !p[1])?.[2] }),
    ],
  });
}

function MeinePartys() {
  let l = partyListe.value,
    a = partySitzung.value,
    h = aktHeld.value;
  if (!l.length || (l.length === 1 && partyGleich(l[0], a))) return a ? jsx(`button`, { class: `btn ton`, style: `margin-bottom:10px`, onClick: () => lfAktiv(null), children: `+ Weitere Party beitreten oder gründen` }) : null;
  let held = (id) => alleHelden.value.find((e) => e.id === id)?.name;
  return jsx(`div`, {
    class: `card`,
    children: [
      jsx(`b`, { children: [`Meine Partys (${l.length})`, jsx(InfoI, { text: `Aktiv ist die Party des gerade gewählten Helden. Wechselst du den Helden, wechselt die Party mit.` })] }),
      jsx(`div`, {
        class: `list`,
        children: [...l].sort((x, y) => String(x.titel || x.code).localeCompare(String(y.titel || y.code))).map((e) => {
          let akt = partyGleich(e, a);
          return jsx(
            `div`,
            {
              class: `item`,
              children: [
                jsx(`div`, {
                  class: `grow`,
                  children: [
                    jsx(`div`, { children: [jsx(`b`, { children: e.titel || e.code }), e.titel ? ` · ${e.code}` : ``, akt ? ` · aktiv` : ``] }),
                    jsx(`div`, { class: `small muted`, children: e.rolle === `meister` ? `Meister${e.heldId ? ` · mit ${held(e.heldId) ?? `?`}` : ``}` : `Spieler mit ${held(e.heldId) ?? `gelöschtem Helden`}` }),
                  ],
                }),
                e.rolle === `meister` &&
                  h &&
                  jsx(`button`, {
                    class: `btn txt`,
                    onClick: () => {
                      let n = { ...e, heldId: e.heldId === h.id ? void 0 : h.id };
                      partyListeSpeichern(partyListe.value.map((t) => (partyGleich(t, e) ? n : t)));
                      akt && lfAktiv(n);
                    },
                    children: e.heldId === h.id ? `lösen` : `mit ${h.name || `Held`}`,
                  }),
                !akt &&
                  jsx(`button`, {
                    class: `btn ton`,
                    onClick: () => {
                      // die Rolle der Party bestimmt den Modus
                      let modus = e.rolle === `meister` ? `meister` : `spieler`;
                      if (appModus.value !== modus) {
                        partyListeSpeichern([e, ...partyListe.value.filter((t) => !partyGleich(t, e))]);
                        e.rolle === `spieler` && alleHelden.value.some((t) => t.id === e.heldId) && pr(e.heldId);
                        return modusSetzen(modus);
                      }
                      e.rolle === `spieler` && e.heldId && e.heldId !== h?.id && alleHelden.value.some((t) => t.id === e.heldId)
                        ? (pr(e.heldId), lfAktiv(e))
                        : lfAktiv(e);
                    },
                    children: `aktivieren`,
                  }),
              ],
            },
            e.code + e.rolle + (e.heldId ?? ``),
          );
        }),
      }),
      a && jsx(`button`, { class: `btn ton`, style: `margin-top:6px`, onClick: () => lfAktiv(null), children: `+ Weitere Party beitreten oder gründen` }),
    ],
  });
}

function Hf() {
  let e = partySitzung.value;
  if (!e) return `Gruppe live verfolgen, Belohnungen vom Meister`;
  let t = Object.keys(partyDaten.value?.mitglieder ?? {}).length;
  return `${partyDaten.value?.info?.name ?? e.code} · ${t} Held${t === 1 ? `` : `en`} · ${e.rolle === `meister` ? `Meister` : `Spieler`}`;
}

function Uf(e, t, n, r) {
  let i = t ?? {},
    a = n ?? {},
    o = [],
    s = [],
    c = [],
    l = !1;
  for (let t of e) {
    let e = i[t.id];
    if (e) {
      if (e.geaendert > t.geaendert)
        try {
          (o.push(JSON.parse(e.daten)), (l = !0));
          continue;
        } catch {}
      (o.push(t), t.geaendert > e.geaendert && s.push(t));
    } else
      a[t.id] && a[t.id] >= t.geaendert ? (l = !0) : (o.push(t), s.push(t));
  }
  let u = new Set(e.map((e) => e.id));
  for (let [e, t] of Object.entries(i))
    if (!u.has(e)) {
      if (r.has(e)) c.push(e);
      else
        try {
          (o.push(JSON.parse(t.daten)), (l = !0));
        } catch {}
    }
  return {
    liste: o,
    hoch: s,
    cloudLoeschen: c,
    geaendert: l,
  };
}

// 1.94: Statistik – alle W20/W6 je Person und Party, heute (Kalendertag) oder gesamt, mit Gauß-Erwartung
function statZahlen(txt, n) {
  let a = String(txt ?? ``).split(`,`).map(Number);
  return Array.from({ length: n }, (_, i) => a[i] || 0);
}
function GlueckStatistik() {
  let pd = partyDaten.value,
    [zeit, setZeit] = useState(`h`),
    [wuerfel, setWuerfel] = useState(20),
    [wer, setWer] = useState(``),
    heute = heuteText(),
    quellen = statQuellen(pd, partySitzung.value, wuerfelStatKurz(), GERAET_ID),
    leer = () => Array(wuerfel).fill(0),
    zahlen = (st) => (zeit === `h` && st.d !== heute ? leer() : statZahlen(st[(zeit === `h` ? `h` : `g`) + wuerfel], wuerfel)),
    summe = (l) => l.reduce((a, b) => a.map((x, i) => x + b[i]), leer()),
    zeilen = quellen.map((q) => [q.name, summe(Object.values(q.geraete).map(zahlen))]),
    // ein Gerät zählt für die Party nur einmal, auch wenn es zu mehreren Personen gehört
    einmal = Object.values(Object.fromEntries(quellen.flatMap((q, k) => Object.entries(q.geraete).map(([g, st]) => [g === `alt` ? `alt${k}` : g, st])))),
    party = summe(einmal.map(zahlen)),
    gezeigt = wer ? (zeilen.find(([n]) => n === wer)?.[1] ?? party) : party,
    N = gezeigt.reduce((a, b) => a + b, 0),
    kenn = (z) => {
      let n = z.reduce((a, b) => a + b, 0);
      return { n, schnitt: n ? z.reduce((a, c, i) => a + c * (i + 1), 0) / n : null, tief: z[0], hoch: z[wuerfel - 1] };
    },
    zahl = (v) => (v === null ? `–` : v.toFixed(2).replace(`.`, `,`));
  // 1.95.1: Diagramm 1 – Verteilung je Augenzahl mit Achsen; Diagramm 2 – Gauß-Kurve für den Durchschnitt
  let p = 1 / wuerfel, E = N * p, sig = Math.sqrt(N * p * (1 - p)),
    L = 36, T = 8, Bw = 320, Hh = 130,
    gap = wuerfel === 20 ? 3 : 10, bw = (Bw - gap * (wuerfel - 1)) / wuerfel,
    roh = Math.max(1, ...gezeigt, Math.ceil(E + sig)),
    stufe = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find((x) => roh / x <= 5) ?? 2000,
    maxY = Math.ceil(roh / stufe) * stufe,
    y = (v) => T + Hh - (v / maxY) * Hh,
    xb = (i) => L + i * (bw + gap),
    // Durchschnitt: Mittel μ = (s+1)/2, Streuung des Mittels σ/√N (zentraler Grenzwertsatz)
    mu = (wuerfel + 1) / 2,
    sdW = Math.sqrt((wuerfel * wuerfel - 1) / 12),
    sdM = N ? sdW / Math.sqrt(N) : 1,
    schnitt = N ? gezeigt.reduce((a, c, i) => a + c * (i + 1), 0) / N : mu,
    z = (schnitt - mu) / sdM,
    phi = (x) => 0.5 * (1 + Math.sign(x) * Math.sqrt(1 - Math.exp((-2 * x * x) / Math.PI))),
    anteilTiefer = Math.round(phi(z) * 100),
    GW = 300, GL = 20, GH = 90,
    gx = (v) => GL + ((v - (mu - 3.5 * sdM)) / (7 * sdM)) * GW,
    gy = (d) => T + GH - d * GH,
    kurve = Array.from({ length: 71 }, (_, k) => { let v = mu - 3.5 * sdM + (k / 70) * 7 * sdM; return [gx(v), gy(Math.exp(-((v - mu) ** 2) / (2 * sdM * sdM)))]; }),
    sx = Math.max(GL, Math.min(GL + GW, gx(schnitt))),
    zahl1 = (v) => v.toFixed(1).replace(`.`, `,`);
  return jsx(`div`, {
    class: `glueck`,
    children: [
      jsx(`div`, { class: `row glueck-wahl`, children: [
        jsx(G, { value: zeit, options: [[`h`, `Heute`], [`g`, `Gesamt`]], onChange: setZeit }),
        jsx(G, { value: String(wuerfel), options: [[`20`, `W20`], [`6`, `W6`]], onChange: (v) => setWuerfel(Number(v)) }),
      ] }),
      zeilen.length > 1 && jsx(`div`, { class: `chips`, style: `margin:8px 0`, children: [jsx(`button`, { class: `chip` + (!wer ? ` on` : ``), onClick: () => setWer(``), children: `Ganze Party` }), ...zeilen.map(([n]) => jsx(`button`, { class: `chip` + (wer === n ? ` on` : ``), onClick: () => setWer(n), children: n }, n))] }),
      N === 0
        ? jsx(`div`, { class: `small muted`, style: `margin:10px 0`, children: zeit === `h` ? `Heute wurde noch kein ${wuerfel === 20 ? `W20` : `W6`} gezählt.` : `Noch keine Würfe gezählt.` })
        : jsx(Fragment, { children: [
          jsx(`div`, { class: `glueck-titel`, children: [`Wie oft kam welche Zahl?`, jsx(InfoI, { text: [`Jeder Balken zeigt, wie oft diese Zahl gefallen ist. Bei fairen Würfeln kommt jede Zahl etwa gleich oft – hier rund ${zahl1(E)}-mal (gestrichelte Linie). Balken im hellen Band sind normaler Zufall. `, jsx(`span`, { class: `glueck-mark viel`, children: `Grün` }), ` heißt deutlich öfter, `, jsx(`span`, { class: `glueck-mark wenig`, children: `rot` }), ` deutlich seltener als erwartet.`] })] }),
          jsx(`svg`, {
            class: `glueck-diagramm`,
            viewBox: `0 0 ${L + Bw + 8} ${T + Hh + 40}`,
            role: `img`,
            "aria-label": `Balkendiagramm: Anzahl je Augenzahl bei ${N} ${wuerfel === 20 ? `W20` : `W6`}-Würfen`,
            children: [
              // y-Achse mit Gitter
              Array.from({ length: maxY / stufe + 1 }, (_, k) => k * stufe).map((v) => jsx(`g`, { children: [
                jsx(`line`, { class: `glueck-gitter`, x1: L, x2: L + Bw, y1: y(v), y2: y(v) }),
                jsx(`text`, { class: `glueck-achse`, x: L - 6, y: y(v) + 3, "text-anchor": `end`, children: v }),
              ] }, v)),
              jsx(`rect`, { class: `glueck-band`, x: L, width: Bw, y: y(Math.min(maxY, E + sig)), height: Math.max(0, y(Math.max(0, E - sig)) - y(Math.min(maxY, E + sig))) }),
              gezeigt.map((v, i) => jsx(`g`, { children: [
                jsx(`rect`, { class: `glueck-balken` + (Math.abs(v - E) > sig ? (v > E ? ` viel` : ` wenig`) : ``), x: xb(i), y: v ? y(v) : T + Hh - 2, width: bw, height: v ? Math.max(0, T + Hh - y(v)) : 2, rx: v ? 2 : 0, children: jsx(`title`, { children: `Zahl ${i + 1}: ${v}× (${Math.round((v / N) * 100)} %)` }) }),
                jsx(`text`, { class: `glueck-achse`, x: xb(i) + bw / 2, y: T + Hh + 12, "text-anchor": `middle`, children: i + 1 }),
              ] }, i)),
              jsx(`line`, { class: `glueck-erwartung`, x1: L, x2: L + Bw, y1: y(E), y2: y(E) }),
              jsx(`line`, { class: `glueck-achsenlinie`, x1: L, x2: L + Bw, y1: T + Hh, y2: T + Hh }),
              jsx(`line`, { class: `glueck-achsenlinie`, x1: L, x2: L, y1: T, y2: T + Hh }),
              jsx(`text`, { class: `glueck-achsentitel`, x: L + Bw / 2, y: T + Hh + 30, "text-anchor": `middle`, children: `gewürfelte Zahl` }),
              jsx(`text`, { class: `glueck-achsentitel`, x: 10, y: T + Hh / 2, "text-anchor": `middle`, transform: `rotate(-90 10 ${T + Hh / 2})`, children: `Anzahl` }),
            ],
          }),
          jsx(`div`, { class: `small muted glueck-legende`, children: `${N} Würfe gezählt.` }),
          jsx(`div`, { class: `glueck-titel`, style: `margin-top:14px`, children: [`Glück oder Pech? (Gauß-Kurve)`, jsx(InfoI, { text: `Mit fairen Würfeln liegt der Durchschnitt nach ${N} Würfen meist nah bei ${zahl1(mu)} – dort ist der Berg am höchsten. Der Strich zeigt euren Durchschnitt. Je weiter er vom Gipfel weg am Rand liegt, desto ungewöhnlicher ist euer Würfelglück.` })] }),
          jsx(`svg`, {
            class: `glueck-diagramm`,
            viewBox: `0 0 ${GL + GW + 16} ${T + GH + 40}`,
            role: `img`,
            "aria-label": `Normalverteilung des Durchschnitts bei ${N} Würfen, eigener Durchschnitt ${zahl1(schnitt)}`,
            children: [
              jsx(`path`, { class: `glueck-flaeche`, d: `M${GL},${gy(0)} ` + kurve.filter(([x]) => x <= sx).map(([x, yy]) => `L${x},${yy}`).join(` `) + ` L${sx},${gy(0)} Z` }),
              jsx(`polyline`, { class: `glueck-gauss`, points: kurve.map(([x, yy]) => `${x},${yy}`).join(` `) }),
              jsx(`line`, { class: `glueck-achsenlinie`, x1: GL, x2: GL + GW, y1: gy(0), y2: gy(0) }),
              jsx(`line`, { class: `glueck-achsenlinie`, x1: GL, x2: GL, y1: T, y2: gy(0) }),
              [-3, -2, -1, 0, 1, 2, 3].map((k) => jsx(`g`, { children: [
                jsx(`line`, { class: `glueck-gitter`, x1: gx(mu + k * sdM), x2: gx(mu + k * sdM), y1: gy(0), y2: gy(0) + 4 }),
                jsx(`text`, { class: `glueck-achse`, x: gx(mu + k * sdM), y: gy(0) + 14, "text-anchor": `middle`, children: zahl1(mu + k * sdM) }),
              ] }, k)),
              jsx(`line`, { class: `glueck-du`, x1: sx, x2: sx, y1: T, y2: gy(0) }),
              jsx(`text`, { class: `glueck-du-text`, x: Math.min(GL + GW - 4, Math.max(GL + 4, sx)), y: T + 8, "text-anchor": sx > GL + GW * 0.7 ? `end` : sx < GL + GW * 0.3 ? `start` : `middle`, children: `Ø ${zahl1(schnitt)}` }),
              jsx(`text`, { class: `glueck-achsentitel`, x: GL + GW / 2, y: T + GH + 32, "text-anchor": `middle`, children: `Durchschnitt aus ${N} Würfen` }),
              jsx(`text`, { class: `glueck-achsentitel`, x: 8, y: T + GH / 2, "text-anchor": `middle`, transform: `rotate(-90 8 ${T + GH / 2})`, children: `Wahrscheinlichkeit` }),
            ],
          }),
          jsx(`div`, { class: `small glueck-legende`, children: (() => {
            let seltener = Math.min(anteilTiefer, 100 - anteilTiefer), hoch = schnitt > mu;
            let urteil = Math.abs(z) < 1 ? `Das ist ganz normales Würfelglück.` : wuerfel === 20 ? (hoch ? `Bei W20 ist hoch schlecht – also eher Pech.` : `Bei W20 ist niedrig gut – also eher Glück!`) : hoch ? `Ihr würfelt auffällig hoch.` : `Ihr würfelt auffällig niedrig.`;
            return `Euer Durchschnitt: ${zahl1(schnitt)} (fair wären ${zahl1(mu)}). Nur ${seltener} von 100 Runden mit fairen Würfeln liegen so weit oder noch weiter ${hoch ? `darüber` : `darunter`}. ${urteil}`;
          })() }),
        ] }),
      jsx(`div`, { class: `lage-scroll`, style: `margin-top:8px`, children: jsx(`table`, { class: `lage-tab`, children: [
        jsx(`thead`, { children: jsx(`tr`, { children: [jsx(`th`, {}), jsx(`th`, { children: `Würfe` }), jsx(`th`, { children: `Ø (erw. ${wuerfel === 20 ? `10,5` : `3,5`})` }), jsx(`th`, { children: wuerfel === 20 ? `Einsen` : `Einsen` }), jsx(`th`, { children: wuerfel === 20 ? `Zwanziger` : `Sechsen` })] }) }),
        jsx(`tbody`, { children: [...zeilen, ...(zeilen.length > 1 ? [[`Party`, party]] : [])].map(([n, z]) => { let k = kenn(z); return jsx(`tr`, { children: [jsx(`th`, { children: n }), jsx(`td`, { children: k.n }), jsx(`td`, { children: zahl(k.schnitt) }), jsx(`td`, { children: k.tief }), jsx(`td`, { children: k.hoch })] }, n); }) }),
      ] }) }),
      jsx(`div`, { class: `small muted`, style: `margin-top:6px`, children: wuerfel === 20 ? `Bei W20 ist niedrig meist gut: Eine 1 ist Glück, eine 20 Pech. Gezählt wird jeder Wurf auf den Geräten der Runde.` : `Gezählt wird jeder W6 auf den Geräten der Runde, z. B. Schaden und Regeneration.` }),
    ],
  });
}

export {
  spurenLoeschen,
  GlueckStatistik,
  partyCodeNeu,
  partyStatus,
  $u,
  ed,
  nd,
  SE_WAHL,
  ad,
  od,
  sd,
  ld,
  fd,
  pd,
  Sd,
  Cd,
  wd,
  Td,
  anmeldeFehler,
  Ld,
  Rd,
  zd,
  LdRoh,
  RdRoh,
  zdRoh,
  Bd,
  Vd,
  Hd,
  Wd,
  Yd,
  Zd,
  $d,
  meineUid,
  meisterKennungSichern,
  partyGleich,
  partyListeSpeichern,
  partyAbgleich,
  partyRausNachholen,
  lfAktiv,
  lf,
  partyFuerHeld,
  partyGruenden,
  partyBeitreten,
  partyVerlassen,
  pf,
  belohnungSenden,
  gf,
  _f,
  partyNorm,
  kf,
  jf,
  PartyBeitreten,
  PartyBalken,
  PartyMitglied,
  SpielMeta,
  SpielKarte,
  WerteVoll,
  SpielKarteBasis,
  wurfId,
  wurfEintrag,
  wuerfeKuerzen,
  wurfTeilen,
  VerdecktSchalter,
  WuerfeKarte,
  gegnerVorlagen,
  gegnerVorlageSpeichern,
  gegnerEffektiv,
  gegnerTreffer,
  kampfReihe,
  kampfSetzen,
  zugNaechster,
  zugBeenden,
  ZugBanner,
  trefferNehmen,
  zugWar,
  warGilt,
  warNeu,
  KampfKarte,
  GegnerBestiarium,
  GegnerForm,
  VersionsHinweis,
  MeisterKarte,
  SchadenSenden,
  ProbeAnfordern,
  anfrageSpez,
  anfrageSfListe,
  anfrageWuerfeln,
  MeisterPost,
  heldDetails,
  WerteInhalt,
  WerteSheet,
  reiterFolge,
  reiterRang,
  TischReiterLeiste,
  ReiterReihenfolge,
  aktiverTischReiter,
  spaltenAnteil,
  tischReiterListe,
  useBreit,
  ZweiSpalten,
  geteilt,
  Spieltisch,
  avTagIndex,
  avWochentag,
  avTageImMonat,
  avFeiertage,
  avDatumText,
  avWeiter,
  kalenderDaten,
  kalenderSetzen,
  PartyVerbunden,
  regelnDerParty,
  regelDiff,
  regelAnwenden,
  regelFolgen,
  RegelVergleich,
  RegelnAbgleich,
  PartyRegeln,
  PartySeite,
  MeisterCheckliste,
  MeinePartys,
  Hf,
  Uf,
};
