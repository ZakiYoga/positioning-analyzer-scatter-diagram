// Posisi awal label (offset dari node). Node berdekatan (<45px) disebar melingkar, maks 50px.
export function calculateLabelOffsets(P) {
  const par = P.map((_, i) => i), f = i => par[i] === i ? i : (par[i] = f(par[i]))
  P.forEach((a, i) => P.forEach((b, j) => { if (j > i && Math.hypot(a.px - b.px, a.py - b.py) < 45) par[f(j)] = f(i) }))
  const cl = {}; P.forEach((p, i) => (cl[f(i)] ??= []).push(p))
  const out = {}
  Object.values(cl).forEach(g => g.forEach((p, k) => {
    const a = (-90 + k * 360 / g.length + (g.length === 1 ? 45 : 0)) * Math.PI / 180
    const r = g.length === 1 ? 32 : Math.min(50, 30 + g.length * 3)
    out[p.brand] = { dx: Math.cos(a) * r, dy: Math.sin(a) * r }
  }))
  return out
}
