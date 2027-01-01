import { KopfKnopf } from './bausteine.js';
import { ym } from '../app.js';
// Herdfeuer – Oberfläche: notizen (seit 1.93.4 aus app.js ausgelagert)
import { FallenGlobal } from './fallen.js';
import {
  Df,
  Fragment,
  HauptApp,
  Icon,
  NOTIZ_FARBEN,
  NOTIZ_MARKER,
  NOTIZ_SCHRIFTEN,
  NOTIZ_TAGS,
  UebergabeAutomatisch,
  aktHeld,
  alleHelden,
  appModus,
  bm,
  firebaseKonfig,
  fm,
  gm,
  heldAendern,
  heldWerte,
  heldenSpeichern,
  hintergrundAn,
  hm,
  wurfRuht,
  jsx,
  meisterNotiz,
  om,
  um,
  useEffect,
  letzterWurf,
  useRef,
  useState,
  vm,
} from '../app.js';
import {
  Sheet,
  WurfErgebnis,
  InfoI,
} from './bausteine.js';
import {
  heldStarten,
} from './einlesen.js';
import {
  notizKopf,
  notizMigrieren,
  notizSeitenAendern,
} from './einstellungen.js';
import {
  erschaffungsStand,
} from './erschaffung.js';
import {
  KontoSeite,
} from './konto.js';
import {
  ErholungGlobal,
  MeisterApp,
} from './meister.js';
import {
  StartWahl,
} from './start.js';

function NotizMitSeiten({ h }) {
  let meister = !!h.__meister,
    seiten = (meister ? h.seiten : h.notizSeiten) ?? [],
    feld = meister ? `seiten` : `notizSeiten`,
    hauptName = h.notizHauptName || (meister ? `Meister-Chronik` : `Chronik`),
    [akt, setAkt] = useState(`haupt`),
    [umbenennen, setUmbenennen] = useState(null),
    [weg, setWeg] = useState(!1),
    seite = seiten.find((x) => x.id === akt),
    aktiv = seite ? akt : `haupt`,
    aendern = (fn) => notizSeitenAendern(meister, h.id, fn),
    name = (id) => (id === `haupt` ? hauptName : seiten.find((x) => x.id === id)?.name || `Seite`),
    neu = () => {
      let id = `s` + Date.now().toString(36);
      (aendern((o) => (o[feld] = [...(o[feld] ?? []), { id, name: `Seite ${seiten.length + 2}`, html: ``, txt: `` }])), setAkt(id), setUmbenennen(id));
    },
    namenSetzen = (id, n) => {
      n = n.trim().slice(0, 40);
      n && aendern((o) => (id === `haupt` ? (o.notizHauptName = n) : (o[feld] = (o[feld] ?? []).map((x) => (x.id === id ? { ...x, name: n } : x)))));
      setUmbenennen(null);
    },
    blatt = seite
      ? { ...h, id: `${h.id}:${seite.id}`, __held: h.id, __seite: seite.id, __meister: meister, notizenHtml: seite.html ?? ``, notizen: seite.txt ?? ``, __titel: seite.name }
      : { ...h, __titel: hauptName };
  return jsx(Fragment, {
    children: [
      jsx(`div`, {
        class: `nz-reiter`,
        role: `tablist`,
        "aria-label": `Notizseiten`,
        children: [
          ...[`haupt`, ...seiten.map((x) => x.id)].map((id) =>
            umbenennen === id
              ? jsx(`input`, {
                  class: `nz-reiter-name`,
                  defaultValue: name(id),
                  "aria-label": `Name der Seite`,
                  ref: (el) => el && !el.dataset.fokus && ((el.dataset.fokus = `1`), el.focus(), el.select()),
                  onKeyDown: (ev) => (ev.key === `Enter` ? namenSetzen(id, ev.target.value) : ev.key === `Escape` && setUmbenennen(null)),
                  onBlur: (ev) => namenSetzen(id, ev.target.value),
                }, id + `-name`)
              : jsx(`button`, {
                  role: `tab`,
                  class: `nz-reiter-knopf` + (aktiv === id ? ` an` : ``),
                  "aria-selected": aktiv === id,
                  title: aktiv === id ? `Nochmal antippen zum Umbenennen` : name(id),
                  onClick: () => (aktiv === id ? setUmbenennen(id) : (setAkt(id), setWeg(!1))),
                  children: name(id),
                }, id),
          ),
          jsx(`button`, { class: `nz-reiter-knopf nz-reiter-neu`, "aria-label": `Neue Seite`, title: `Neue Seite`, onClick: neu, children: `+ Seite` }, `neu`),
        ],
      }),
      seite &&
        jsx(`div`, {
          class: `nz-reiter-info`,
          children: weg
            ? [
                jsx(`span`, { class: `grow`, children: `„${seite.name}“ wirklich löschen?` }),
                jsx(`button`, { class: `btn klein gefahr voll`, onClick: () => (aendern((o) => (o[feld] = (o[feld] ?? []).filter((x) => x.id !== seite.id))), setAkt(`haupt`), setWeg(!1)), children: `Löschen` }),
                jsx(`button`, { class: `btn ton klein`, onClick: () => setWeg(!1), children: `Abbrechen` }),
              ]
            : [jsx(`span`, { class: `grow muted`, children: `Reiter nochmal antippen zum Umbenennen` }), jsx(`button`, { class: `btn txt klein gefahr`, onClick: () => setWeg(!0), children: `Seite löschen` })],
        }),
      jsx(NotizBuch, { h: blatt }, blatt.id),
    ],
  });
}

function NotizBuch({ h: e }) {
  // 1.41: Notizen mit Formatierung (Datum, Markieren, Schriftfarbe, Schriftart)
  let r = useRef(null),
    i = useRef(null),
    sel = useRef(null),
    letzt = useRef(null),
    _id = useRef(e.id),
    [farbe, setFarbe] = useState(null),
    start = () => e.notizenHtml ?? notizTextZuHtml(e.notizen || ``),
    s = () => {
      (clearTimeout(i.current), (i.current = null));
      let el = r.current;
      if (el) letzt.current = [notizBereinigen(el.innerHTML), notizHtmlZuText(el)];
      if (!letzt.current) return;
      let [html, txt] = letzt.current;
      if (e.__seite) return notizSeitenAendern(e.__meister, e.__held, (o) => (o[e.__meister ? `seiten` : `notizSeiten`] = (o[e.__meister ? `seiten` : `notizSeiten`] ?? []).map((x) => (x.id === e.__seite ? { ...x, html, txt } : x))));
      if (e.__meister) return meisterNotizSetzen(html, txt);
      let t = alleHelden.value.find((e) => e.id === _id.current);
      if (!t || ((t.notizenHtml ?? ``) === html && (t.notizen || ``) === txt)) return;
      let n = structuredClone(t);
      ((n.notizenHtml = html),
        (n.notizen = txt),
        (n.geaendert = Math.max(Date.now(), t.geaendert + 1)),
        (alleHelden.value = alleHelden.value.map((e) => (e.id === n.id ? n : e))),
        heldenSpeichern());
    },
    spaeter = () => {
      let el = r.current;
      (el && (letzt.current = [notizBereinigen(el.innerHTML), notizHtmlZuText(el)]),
        clearTimeout(i.current),
        (i.current = setTimeout(s, 700)));
    },
    merken = () => {
      let w = window.getSelection();
      w && w.rangeCount && r.current?.contains(w.anchorNode) && (sel.current = w.getRangeAt(0).cloneRange());
    },
    zurueck = () => {
      let el = r.current;
      if (!el) return;
      el.focus({ preventScroll: !0 });
      let w = window.getSelection();
      if (sel.current) (w.removeAllRanges(), w.addRange(sel.current));
      else {
        let g = document.createRange();
        (g.selectNodeContents(el), g.collapse(!1), w.removeAllRanges(), w.addRange(g));
      }
    },
    befehl = (c, v) => {
      zurueck();
      try {
        document.execCommand(`styleWithCSS`, !1, !0);
      } catch {}
      (document.execCommand(c, !1, v), merken(), spaeter());
    },
    datum = () => {
      zurueck();
      let k = notizKopf(om()),
        w = window.getSelection(),
        el = r.current,
        leer = !el.textContent.trim();
      document.execCommand(
        `insertHTML`,
        !1,
        (leer ? `` : `<div><br></div>`) + `<div class="nz-datum">${k}</div><div><br></div>`,
      );
      (merken(), spaeter());
    };
  (useEffect(() => {
    !e.__seite && e.notizbuch?.length && !e.notizbuchUebernommen && heldAendern((e) => notizMigrieren(e));
  }, []),
    useEffect(() => {
      let el = r.current;
      el && !i.current && (document.activeElement !== el || !el.dataset.bereit) && ((el.innerHTML = start()), (el.dataset.bereit = `1`));
    }, [e.notizenHtml, e.notizen]),
    useEffect(() => {
      let f = () => merken();
      return (
        document.addEventListener(`selectionchange`, f),
        () => {
          (document.removeEventListener(`selectionchange`, f), i.current && s());
        }
      );
    }, []));
  let halt = (ev) => ev.preventDefault(),
    knopf = (inhalt, titel, fn, extra) =>
      jsx(`button`, {
        type: `button`,
        class: `nz-knopf` + (extra ? ` ` + extra : ``),
        title: titel,
        "aria-label": titel,
        onMouseDown: halt,
        onClick: fn,
        children: inhalt,
      }),
    palette = farbe === `mark` ? NOTIZ_MARKER : NOTIZ_FARBEN;
  let NI = (d) => jsx(`svg`, { class: `nz-i`, viewBox: `0 0 24 24`, "aria-hidden": `true`, children: d.map((p) => jsx(`path`, { d: p })) }),
    woerter = (e.notizen || ``).trim() ? (e.notizen || ``).trim().split(/\s+/).length : 0,
    zeit = e.geaendert || e.t;
  return jsx(Fragment, {
    children: [
      jsx(`header`, {
        class: `nz-kopf`,
        children: [
          jsx(`div`, {
            class: `grow`,
            children: [
              jsx(`h2`, { children: e.__titel || (e.__meister ? `Meister-Chronik` : `Chronik`) }),
              jsx(`div`, { class: `nz-unter`, children: e.__meister ? `Plot, NSC und Ideen – nur auf diesem Gerät` : `Reisetagebuch von ${e.name || `deinem Helden`}` }),
            ],
          }),
          jsx(`span`, { class: `nz-status`, title: `wird automatisch gespeichert`, children: [jsx(`i`, {}), woerter ? `${woerter} Wörter` : `leer`] }),
        ],
      }),
      jsx(`div`, {
        class: `nz-leiste`,
        role: `toolbar`,
        "aria-label": `Formatierung`,
        children: [
          knopf([NI([`M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z`, `M9 13h6`]), jsx(`span`, { children: `Heute` })], `Heutiges Datum als Überschrift einfügen`, datum, `nz-heute`),
          jsx(`span`, { class: `nz-trenn` }),
          knopf(jsx(`b`, { class: `nz-buchst`, children: `F` }), `Fett`, () => befehl(`bold`)),
          knopf(jsx(`i`, { class: `nz-buchst`, style: `font-family:Georgia,serif`, children: `K` }), `Kursiv`, () => befehl(`italic`)),
          knopf(NI([`M15 4l5 5-9 9H6v-5z`, `M4 21h9`]), `Text markieren`, () => setFarbe(farbe === `mark` ? null : `mark`), (farbe === `mark` ? `an ` : ``) + `nz-mark`),
          knopf(jsx(`span`, { class: `nz-farb`, children: `A` }), `Schriftfarbe`, () => setFarbe(farbe === `text` ? null : `text`), farbe === `text` ? `an` : ``),
          jsx(`label`, {
            class: `nz-schrift`,
            title: `Schriftart`,
            children: [
              jsx(`span`, { "aria-hidden": `true`, children: `Aa` }),
              jsx(`select`, {
                "aria-label": `Schriftart`,
                value: ``,
                onPointerDown: merken,
                onChange: (ev) => {
                  let v = ev.target.value;
                  ((ev.target.value = ``), v && befehl(`fontName`, v));
                },
                children: [
                  jsx(`option`, { value: ``, children: `Schriftart` }),
                  ...NOTIZ_SCHRIFTEN.map(([n, f]) => jsx(`option`, { value: f, style: { fontFamily: f }, children: n })),
                ],
              }),
            ],
          }),
          jsx(`span`, { class: `nz-trenn` }),
          knopf(NI([`M5 7h14M10 7v10M14 7v10`, `M4 20L20 4`]), `Formatierung entfernen`, () => befehl(`removeFormat`)),
        ],
      }),
      farbe &&
        jsx(`div`, {
          class: `nz-palette`,
          children: palette.map(([n, c]) =>
            jsx(`button`, {
              type: `button`,
              class: `nz-farbe` + (c ? `` : ` keine`),
              style: { background: c || `transparent` },
              title: n,
              "aria-label": n,
              onMouseDown: halt,
              onClick: () => {
                farbe === `mark`
                  ? befehl(`hiliteColor`, c || `transparent`)
                  : befehl(`foreColor`, c || `inherit`);
                setFarbe(null);
              },
            }),
          ),
        }),
      jsx(`div`, {
        class: `notizbuch nz-seite`,
        children: jsx(`div`, {
          ref: r,
          class: `notizbuch-blatt`,
          contentEditable: !0,
          spellcheck: !0,
          role: `textbox`,
          "aria-multiline": `true`,
          "data-leer": `Wer, wo, was ist passiert? Einfach lostippen – „Heute“ setzt eine Datumszeile.`,
          "aria-label": `Notizbuch`,
          onInput: spaeter,
          onBlur: s,
          onKeyUp: merken,
          onMouseUp: merken,
          onTouchEnd: merken,
        }),
      }),
    ],
  });
}

function notizEsc(t) {
  return t.replace(/&/g, `&amp;`).replace(/</g, `&lt;`).replace(/>/g, `&gt;`);
}

function notizTextZuHtml(t) {
  return t ? t.split(`\n`).map((z) => `<div>${z ? notizEsc(z) : `<br>`}</div>`).join(``) : ``;
}

function notizHtmlZuText(el) {
  let t = (el.innerText ?? el.textContent ?? ``).replace(/ /g, ` `);
  return t.replace(/\n{3,}/g, `\n\n`).replace(/\s+$/, ``);
}

function notizBereinigen(html) {
  let d = new DOMParser().parseFromString(`<body>${html}</body>`, `text/html`),
    gehe = (n) => {
      [...n.childNodes].forEach((k) => {
        if (k.nodeType === 3) return;
        if (k.nodeType !== 1 || !NOTIZ_TAGS.has(k.tagName)) {
          if (k.nodeType === 1 && ![`SCRIPT`, `STYLE`, `IFRAME`, `OBJECT`].includes(k.tagName)) {
            (gehe(k), k.replaceWith(...k.childNodes));
          } else k.remove();
          return;
        }
        let st = k.style,
          neu = [];
        st &&
          [`color`, `background-color`, `font-family`, `font-weight`, `font-style`].forEach((p) => {
            let v = st.getPropertyValue(p);
            v && !/url|expression|javascript/i.test(v) && neu.push(`${p}:${v}`);
          });
        let farbe = k.tagName === `FONT` ? k.getAttribute(`color`) : null,
          face = k.tagName === `FONT` ? k.getAttribute(`face`) : null;
        let _nzd = k.tagName === `DIV` && k.classList?.contains(`nz-datum`);
        [...k.attributes].forEach((a) => k.removeAttribute(a.name));
        _nzd && k.setAttribute(`class`, `nz-datum`);
        (farbe && /^[#a-z0-9(), .]+$/i.test(farbe) && neu.push(`color:${farbe}`),
          face && !/[<>]/.test(face) && neu.push(`font-family:${face}`),
          neu.length && k.setAttribute(`style`, neu.join(`;`)),
          gehe(k));
      });
    };
  return (gehe(d.body), d.body.innerHTML);
}

function pm() {
  try {
    let e = JSON.parse(localStorage.getItem(um) || `[]`);
    return Array.isArray(e) ? e : [];
  } catch {
    return [];
  }
}

/** Berechnung zuklappen; der nächste Wurf meldet sich wieder kurz */
const wurfRuhe = () => { gm(`leiste`); wurfRuht.value = vm.value[0]?.t ?? 0; };
/** Letzter Wurf in der Kopfzeile: bleibt immer stehen; blendet die kurze Zeile ein (leuchtet auf) und wieder aus. Die Zeile öffnet die Berechnung. */
function WurfKopfKnopf() {
  let auf = ym.value;
  return vm.value.length > 0
    ? jsx(KopfKnopf, { text: `Wurf`, an: auf, label: auf ? `Letzten Wurf ausblenden` : `Letzten Wurf zeigen`, bild: Icon.wuerfel, onClick: () => (ym.value ? wurfRuhe() : ((wurfRuht.value = 0), gm(`leiste`))) })
    : null;
}
function xm() {
  let [e, t] = useState(!1),
    [n, r] = useState(null),
    i = vm.value;
  let zeit = i[0]?.t ?? 0,
    o = hm.value === `leiste` && wurfRuht.value === zeit ? `zu` : hm.value;
  // 1.164: die Leiste zieht sich nach einigen Sekunden zum Symbol zurück und verdeckt keine Zeile mehr
  useEffect(() => {
    if (!zeit || hm.value !== `leiste` || wurfRuht.value === zeit) return;
    let t = setTimeout(() => (wurfRuht.value = zeit), 8000);
    return () => clearTimeout(t);
  }, [zeit, hm.value, wurfRuht.value]);
  // 1.167: am PC liegt die Berechnung als Menü unter „Wurf“; ein Klick daneben schließt sie
  useEffect(() => {
    if (o !== `auf` || !matchMedia(`(min-width: 940px)`).matches) return;
    let f = (ev) => ev.target.closest?.(`.wurfleiste, .kopf-knoepfe, .sheet, .scrim`) || wurfRuhe();
    return (addEventListener(`pointerdown`, f), () => removeEventListener(`pointerdown`, f));
  }, [o]);
  if (!i.length) return null;
  let a = i[0].e;
  return jsx(Fragment, {
    children: [
      // 1.164: zugeklappt liegt der letzte Wurf als Knopf in der Kopfzeile, nichts schwebt mehr über der Seite
      o === `zu`
        ? null
        : jsx(`section`, {
            class: `wurfleiste ` + (o === `auf` ? `auf` : a.ok ? `leuchtet` : `leuchtet bad`),
            "aria-label": `Berechnung – letzter Wurf`,
            children: [
              jsx(`div`, {
                class: `wl-kopf`,
                children: [
                  jsx(`button`, {
                    class: `wl-titel`,
                    onClick: () => (o === `auf` ? wurfRuhe() : gm(`auf`)),
                    "aria-expanded": o === `auf`,
                    children: [
                      jsx(`span`, {
                        class: `wl-punkt ` + (a.ok ? `ok` : `bad`),
                        "aria-hidden": `true`,
                      }),
                      jsx(`span`, {
                        class: `grow wl-text`,
                        children: [
                          jsx(`b`, {
                            children: a.titel,
                          }),
                          ` · `,
                          a.text,
                        ],
                      }),
                      jsx(`span`, {
                        class: `pf` + (o === `auf` ? ` auf` : ``),
                        style: `transform:rotate(-90deg)`,
                        "aria-hidden": `true`,
                        children: Icon.pfeil,
                      }),
                    ],
                  }),
                  jsx(`button`, {
                    class: `icon-btn`,
                    "aria-label": `Verlauf der letzten Würfe`,
                    onClick: () => t(!0),
                    children: Icon.uhr,
                  }),
                  jsx(`button`, {
                    class: `icon-btn`,
                    "aria-label": `Letzten Wurf ausblenden`,
                    onClick: wurfRuhe,
                    children: Icon.schliessen,
                  }),
                ],
              }),
              o === `auf` &&
                jsx(`div`, {
                  class: `wl-inhalt`,
                  children: [
                    jsx(`div`, {
                      class: `small muted`,
                      children: [
                        `Berechnung – letzter Wurf · `,
                        bm(i[0].t),
                        ` Uhr`,
                      ],
                    }),
                    jsx(
                      WurfErgebnis,
                      {
                        offen: !0,
                        e: a,
                      },
                      i[0].t,
                    ),
                  ],
                }),
            ],
          }),
      jsx(Sheet, {
        open: e,
        onClose: () => t(!1),
        voll: !0,
        children: [
          jsx(`h3`, {
            children: [`Verlauf der Würfe`, jsx(InfoI, { text: [
              `Die letzten `,
              fm,
              ` Würfe dieses Helden. Antippen zeigt die Berechnung.`,
            ] })],
          }),
          jsx(`div`, {
            class: `list sheet-liste`,
            style: `margin-top:10px`,
            children: i.map((e, t) =>
              jsx(
                `div`,
                {
                  class: `item`,
                  style: `display:block`,
                  children: [
                    jsx(`button`, {
                      class: `wl-titel`,
                      style: `width:100%`,
                      onClick: () => r(n === t ? null : t),
                      "aria-expanded": n === t,
                      children: [
                        jsx(`span`, {
                          class: `wl-punkt ` + (e.e.ok ? `ok` : `bad`),
                          "aria-hidden": `true`,
                        }),
                        jsx(`span`, {
                          class: `grow wl-text`,
                          style: `white-space:normal`,
                          children: [
                            jsx(`b`, {
                              children: e.e.titel,
                            }),
                            ` · `,
                            e.e.text,
                          ],
                        }),
                        jsx(`span`, {
                          class: `small muted`,
                          style: `flex:none`,
                          children: bm(e.t),
                        }),
                      ],
                    }),
                    n === t &&
                      jsx(`div`, {
                        style: `margin-top:6px`,
                        children: jsx(WurfErgebnis, {
                          offen: !0,
                          e: e.e,
                        }),
                      }),
                  ],
                },
                e.t + `-` + t,
              ),
            ),
          }),
        ],
      }),
    ],
  });
}

function Em() {
  let [e, t] = useState(!1);
  return jsx(`div`, {
    class: `leer`,
    style: `padding-top:16vh`,
    children: [
      jsx(`img`, {
        src: `icon.svg`,
        alt: ``,
        width: `88`,
        height: `88`,
        style: `display:block;margin:0 auto`,
      }),
      jsx(`h2`, {
        style: `color:var(--text);margin:8px 0 2px`,
        children: `Herdfeuer`,
      }),
      jsx(`div`, {
        class: `small muted`,
        style: `margin-bottom:8px`,
        children: `Heldenbogen für DSA 4.1`,
      }),
      Df
        ? jsx(`p`, {
            children: [
              `Du wurdest zur Party `,
              jsx(`b`, {
                children: Df,
              }),
              ` eingeladen`,
              firebaseKonfig.value ? ` – der Server ist schon eingetragen` : ``,
              `. Lege zuerst deinen Helden an; danach trittst du unter Mehr → Party bei.`,
            ],
          })
        : jsx(Fragment, {
            children: [
              jsx(`p`, {
                children: `Dein Charakterbogen für Das Schwarze Auge 4.1 – mit Würfeln, Kampf, Magie und Gruppe.`,
              }),
              jsx(`ul`, {
                style: `text-align:left;max-width:320px;margin:0 auto 16px;padding-left:20px;line-height:1.5`,
                children: [
                  jsx(`li`, {
                    children: `Ein Assistent führt dich durch die Erschaffung.`,
                  }),
                  jsx(`li`, {
                    children: `Am Spieltisch genügt ein Tippen zum Würfeln – mit Rechenweg.`,
                  }),
                  jsx(`li`, {
                    children: `Gespeichert wird auf diesem Gerät, mit Konto zusätzlich online.`,
                  }),
                ],
              }),
            ],
          }),
      jsx(`button`, {
        class: `btn`,
        onClick: () => {
          heldStarten();
        },
        children: `Held anlegen`,
      }),
      jsx(`button`, {
        class: `btn txt block`,
        style: `margin-top:12px`,
        onClick: () => t(!0),
        children: `Neues Handy? Anmelden und Helden laden`,
      }),
      jsx(StartWahl, {}),
      jsx(Sheet, {
        open: e,
        onClose: () => t(!1),
        children: jsx(`div`, {
          style: `text-align:left`,
          children: [
            jsx(`h3`, {
              children: [`Konto`, jsx(InfoI, { text: `Tipp: Den QR-Code des Meisters mit der Handykamera scannen – dann ist der Server eingetragen und du kannst dich hier anmelden.` })],
            }),
            jsx(KontoSeite, {}),
          ],
        }),
      }),
    ],
  });
}

function Dm({ onWeiter: e }) {
  let t = erschaffungsStand(aktHeld.value, heldWerte.value);
  return jsx(`div`, {
    class: `card`,
    style: `background:var(--accent-soft);display:flex;align-items:center;gap:12px`,
    children: [
      jsx(`div`, {
        class: `grow`,
        children: [
          jsx(`b`, {
            children: `Dein Held ist noch nicht fertig`,
          }),
          jsx(`div`, {
            class: `small`,
            children: [`Schritt `, t.nr, ` von `, t.von, `: `, t.titel],
          }),
        ],
      }),
      jsx(`button`, {
        class: `btn`,
        onClick: e,
        children: `Weiter`,
      }),
    ],
  });
}

function meisterNotizSetzen(html, txt) {
  meisterNotiz.value = { ...(meisterNotiz.value ?? {}), notizenHtml: html, notizen: txt, t: Date.now() };
  try {
    localStorage.setItem(`dsa41.meisternotizen`, JSON.stringify(meisterNotiz.value));
  } catch {}
}

function Hintergrund({ start }) {
  if (!hintergrundAn.value) return null;
  let ruhig = typeof matchMedia == `function` && matchMedia(`(prefers-reduced-motion: reduce)`).matches;
  return jsx(`div`, {
    class: `hintergrund` + (start ? ` start-bg` : ``),
    "aria-hidden": `true`,
    children: [
      ...[`hg-bild`].map((k) =>
        ruhig
          ? jsx(`img`, { class: k, src: `hintergrund/kamin.webp`, alt: `` }, k)
          : jsx(`video`, { class: k, src: `hintergrund/kamin.mp4`, poster: `hintergrund/kamin.webp`, autoplay: !0, muted: !0, loop: !0, playsinline: !0, "disablepictureinpicture": !0 }, k),
      ),
      jsx(`div`, { class: `hintergrund-schleier` }),
    ],
  });
}

function Wurzel() {
  let start = appModus.value !== `meister` && !aktHeld.value;
  return jsx(Fragment, { children: [jsx(Hintergrund, { start }), appModus.value === `meister` ? jsx(MeisterApp, {}) : jsx(HauptApp, {}), appModus.value !== `meister` && aktHeld.value && jsx(ErholungGlobal, {}), appModus.value !== `meister` && aktHeld.value && jsx(FallenGlobal, {}), jsx(UebergabeAutomatisch, {})] });
}

export {
  WurfKopfKnopf,
  NotizMitSeiten,
  NotizBuch,
  notizEsc,
  notizTextZuHtml,
  notizHtmlZuText,
  notizBereinigen,
  pm,
  xm,
  Em,
  Dm,
  meisterNotizSetzen,
  Hintergrund,
  Wurzel,
};
