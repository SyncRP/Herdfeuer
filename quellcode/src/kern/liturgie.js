// Herdfeuer – Rechenkern: liturgie (seit 1.93.3 aus app.js ausgelagert)
import { berechneWerte, liturgieDaten, regelAn, vn } from './werte.js';
import { J } from './kampf.js';

var Bi = [`0`, `I`, `II`, `III`, `IV`, `V`, `VI`, `VII`, `VIII`],
  Vi = (e) => (e <= 0 ? -2 : (e - 1) * 2),
  Hi = (e) => (e <= 0 ? 2 : 5 * e),
  Ui = (e) => (e >= 5 ? (e - 5) * 2 + 1 : 0),
  Wi = (e) => Math.max(1, Math.floor(e / 5)),
  Gi = [
    [`gewöhnlich`, 0],
    [`einem anderen Zwölfgott geweiht`, -1],
    [`Kapelle der Gottheit`, -2],
    [`Tempel der Gottheit`, -3],
    [`Heiliger Ort der Gottheit`, -4],
    [`tief im Land der Ungläubigen`, 3],
    [`in Gegenwart vieler Ungläubiger`, 3],
    [`Globule, Limbus, dämonisch verzerrt (mind.)`, 7],
  ],
  Ki = [
    [`gewöhnlich`, 0],
    [`Monat der Gottheit`, -1],
    [`Feiertag der Gottheit`, -3],
    [`Namenlose Tage`, 7],
  ];
function qi(e) {
  let t = e.liturgiekenntnis.gottheit.trim().toLowerCase();
  for (let e of vn.values()) if (e.name.toLowerCase() === t) return e;
}
function Ji(e, t, n) {
  let r = qi(e);
  if (!r || !t.trim()) return 2;
  if (n)
    return (r.mirakel_plus + `,`).includes(t + `,`) ||
      r.mirakel_plus.includes(t + `;`)
      ? 1
      : 2;
  let i = t.toLowerCase();
  return r.mirakel_plus.toLowerCase().includes(i)
    ? 1
    : r.mirakel_minus.toLowerCase().includes(i)
      ? 3
      : 2;
}
function Yi(e) {
  return regelAn(e, `Entrueck`)
    ? Math.min(7, Math.round((e.karma?.entrueckung ?? 0) / 10))
    : 0;
}
function Xi(e, t) {
  !regelAn(e, `Entrueck`) || t <= 0 || (e.karma.entrueckung += t);
}
function Zi(e, t) {
  let n = Yi(e);
  if (!n) return 0;
  let r = Ji(e, t, !1);
  return r === 1 ? -n : r === 3 ? 2 * n : n;
}
function Qi(e, t) {
  if (t <= 0) return;
  ((e.karma.permVerl += t), (e.karma.pkapSeit += t));
  let n = berechneWerte(e);
  e.energie.kap !== null && e.energie.kap > n.kapMax && (e.energie.kap = null);
}
function $i(e, t) {
  if (!t.geweiht) throw Error(`Nur für Geweihte.`);
  if (e.liturgiekenntnis.taw === null)
    throw Error(`Liturgiekenntnis ist nicht aktiviert.`);
}
function ea(e, t) {
  let n = qi(e);
  return (
    regelAn(e, `PrimSeg`) && !!n && n.primaer.toLowerCase() === t.toLowerCase()
  );
}
function na(e, t, n) {
  (J(e, `kap`, -t, !0), Qi(e, n), Xi(e, t));
}
function ia(e, t) {
  let n = qi(e),
    r = liturgieDaten.get(t);
  return !n || !r?.kirchen || n.name in r.kirchen;
}
function aa(e, t) {
  let n = Number(liturgieDaten.get(t)?.grad) || 0;
  return ia(e, t) ? n : n + 1;
}
function ca(e, t, n) {
  let r = e.karma.entrueckung;
  return (
    (e.karma.entrueckung = Math.max(0, r - Math.floor(n ? t / 2 : t))),
    r - e.karma.entrueckung
  );
}

export {
  Bi,
  Vi,
  Hi,
  Ui,
  Wi,
  Gi,
  Ki,
  qi,
  Ji,
  Yi,
  Xi,
  Zi,
  Qi,
  $i,
  ea,
  na,
  ia,
  aa,
  ca,
};
