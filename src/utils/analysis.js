import { norm, pick, toNum, canonMap, lev } from './parse'

export const calculateMinMaxSplit = v => (Math.min(...v) + Math.max(...v)) / 2
export const quad = (p, mx, my) => p.price >= mx ? (p.score >= my ? 'A' : 'D') : (p.score >= my ? 'B' : 'C')
export const groupByQuad = (pts, mx, my) => {
  const g = { A: [], B: [], C: [], D: [] }; pts.forEach(p => g[quad(p, mx, my)].push(p)); return g
}

// Cocokkan brand survey ke skor scoring. Urutan: nama persis -> nama mirip (per kata).
// Contoh: survey "CAWANG EMAS" memakai skor scoring "CAWANG".
const tokens = s => String(s).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
const sameToken = (a, b) => a === b || (a.length >= 5 && b.length >= 5 && lev(a, b) <= 1)

function matchScore(brand, scores) {
  if (scores[brand]) return scores[brand]
  const bt = tokens(brand)
  let best = null, bestRatio = 0
  Object.entries(scores).forEach(([name, v]) => {
    const nt = tokens(name)
    const [small, big] = nt.length <= bt.length ? [nt, bt] : [bt, nt]
    if (!small.length || !sameToken(small[0], big[0])) return        // kata pertama harus sama
    if (!small.every(t => big.some(x => sameToken(t, x)))) return    // semua kata nama pendek ada di nama panjang
    const ratio = small.length / big.length                          // makin banyak kata sama, makin cocok
    if (ratio > bestRatio) { bestRatio = ratio; best = v }
  })
  return best
}

// Filter strict: Tepung Panir 10kg, harga >= 50rb, scoring Warna MIX (skor tertinggi per brand)
export function build(survey, scoring) {
  const gram = v => { const raw = String(v ?? ''); let n = toNum(v); if (/kg/i.test(raw) || (n > 0 && n <= 100)) n *= 1000; return n }
  const top = (rows, k) => [...new Set(rows.map(r => String(pick(r, k)).trim()))].slice(0, 8).join(' | ')
  const a = survey.filter(r => norm(pick(r, 'produk')).includes('panir'))
  const b = a.filter(r => gram(pick(r, 'gramasi')) === 10000)
  const s = b.filter(r => toNum(pick(r, 'harga')) >= 50000)
  const sc = scoring.filter(r => norm(pick(r, 'warna')) === 'mix')
  const st = {
    total: survey.length, produk: a.length, gram: b.length, harga: s.length, scoring: scoring.length, mix: sc.length,
    produkVals: top(survey, 'produk'), gramVals: top(a.length ? a : survey, 'gramasi'), warnaVals: top(scoring, 'warna')
  }

  const map = canonMap([...s.map(r => String(pick(r, 'brand')).trim()), ...sc.map(r => String(pick(r, 'brand')).trim())])
  const scores = {}
  sc.forEach(r => {
    const raw = String(pick(r, 'brand')).trim(), br = map[raw], v = toNum(pick(r, 'skoring'))
    if (!isNaN(v) && (!scores[br] || v > scores[br].score)) scores[br] = { score: v, raw, kelas: pick(r, 'kelas') || '-' }
  })
  const by = {}
  s.forEach(r => { const br = map[String(pick(r, 'brand')).trim()]; (by[br] ??= []).push(toNum(pick(r, 'harga'))) })
  const pts = Object.entries(by).map(([brand, pr]) => {
    const t = matchScore(brand, scores)
    return {
      brand, price: pr.reduce((x, y) => x + y, 0) / pr.length, n: pr.length, tested: !!t,
      score: t ? t.score : 50, scoringName: t ? t.raw : '-', kelas: t ? t.kelas : '-'
    }
  })
  return { pts, st }
}

export function insights(shown, g) {
  const out = [], total = shown.length
  if (g.A.length === 1) out.push(`${g.A[0].brand} mendominasi pasar premium sendirian.`)
  if (g.A.length >= 4) out.push('Kuadran A (Premium) cukup ramai, persaingan di segmen premium ketat.')
  if (total && g.C.length / total >= 0.4) out.push('Kuadran C sangat padat, medan perang harga murah.')
  if (!g.B.length) out.push('Belum ada brand di Value for Money (B): peluang posisi harga rendah + kualitas tinggi.')
  if (g.D.length) out.push(`${g.D.length} brand berada di Overpriced (D): harga tinggi tapi kualitas rendah.`)
  return out.length ? out : ['Distribusi brand relatif merata antar kuadran.']
}
