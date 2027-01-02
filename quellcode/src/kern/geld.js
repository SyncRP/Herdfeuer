// 1.171: Münzen werden immer automatisch in die größten möglichen umgetauscht (1 D = 10 S = 100 H = 1000 K)
const KREUZER = { D: 1000, S: 100, H: 10, K: 1 };
const inKreuzer = (g) => Object.entries(KREUZER).reduce((s, [k, w]) => s + (Number(g?.[k]) || 0) * w, 0);
function ausKreuzern(n) {
  let rest = Math.max(0, Math.round(n)), g = {};
  for (let [k, w] of Object.entries(KREUZER)) ((g[k] = Math.floor(rest / w)), (rest -= g[k] * w));
  return g;
}
function geldBuendeln(h) {
  if (h?.verw?.geld) h.verw.geld = ausKreuzern(inKreuzer(h.verw.geld));
  return h;
}
export { inKreuzer, ausKreuzern, geldBuendeln };
