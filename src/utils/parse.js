export const norm = s => String(s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '')
export const pick = (r, f) => { const k = Object.keys(r).find(k => norm(k).includes(f)); return k ? r[k] : '' }
export const rp = n => 'Rp ' + Math.round(n).toLocaleString('id-ID')

// Angka: "Rp147,000" / "147.000" -> 147000 ; "64.40" -> 64.4 ; "1.234,50" -> 1234.5
export const toNum = v => {
  if (typeof v === 'number') return v
  const s = String(v ?? '').replace(/[^\d.,-]/g, '')
  const i = Math.max(s.lastIndexOf('.'), s.lastIndexOf(','))
  if (i < 0) return parseFloat(s)
  const sep = s[i], other = sep === '.' ? ',' : '.', tail = s.slice(i + 1)
  const both = s.includes('.') && s.includes(',')
  const thousand = !both && (tail.length === 3 || s.split(sep).length > 2)
  return parseFloat(thousand ? s.split(sep).join('') : s.split(other).join('').replace(sep, '.'))
}

export const lev = (a, b) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}

// Standarisasi nama brand: nama mirip digabung ke nama yang paling sering muncul
export function canonMap(names) {
  const cnt = {}; names.forEach(n => { if (n) cnt[n] = (cnt[n] || 0) + 1 })
  const groups = [], map = {}
  Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).forEach(n => {
    const k = norm(n)
    const g = groups.find(g => lev(g.k, k) <= (k.length >= 6 ? 2 : k.length >= 4 ? 1 : 0))
    if (g) map[n] = g.name; else { groups.push({ k, name: n }); map[n] = n }
  })
  return map
}
