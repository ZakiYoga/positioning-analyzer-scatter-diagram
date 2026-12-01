const b64 = u8 => { let s = ''; u8.forEach(b => s += String.fromCharCode(b)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
const unb64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
const pipe = async (u8, stream) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(stream)).arrayBuffer())

// Format padat: [versi, daftarKelas, baris[]], baris = [brand, harga, skor, n, flag, namaScoring, idxKelas, dx?, dy?]
export const snapshotFrom = ({ shown, offsets }) => {
  const kelas = [...new Set(shown.map(p => p.kelas))]
  return [2, kelas, shown.map(p => {
    const o = offsets[p.brand], f = (p.tested ? 1 : 0) | (p.internal ? 2 : 0)
    const row = [p.brand, Math.round(p.price), +(+p.score).toFixed(2), p.n, f,
      p.scoringName === p.brand ? '' : p.scoringName, kelas.indexOf(p.kelas)]
    if (o) row.push(Math.round(o.dx), Math.round(o.dy))
    return row
  })]
}

const expand = ([, kelas, rows]) => {
  const pts = [], offsets = {}
  rows.forEach(([brand, price, score, n, f, sn, k, dx, dy]) => {
    pts.push({ brand, price, score, n, tested: !!(f & 1), internal: !!(f & 2), scoringName: sn === '' ? brand : sn, kelas: kelas[k] })
    if (dx !== undefined) offsets[brand] = { dx, dy }
  })
  return { pts, offsets }
}

export async function encodeSnapshot(arr) {
  return b64(await pipe(new TextEncoder().encode(JSON.stringify(arr)), new CompressionStream('deflate-raw')))
}
export async function decodeSnapshot(text) {
  return expand(JSON.parse(new TextDecoder().decode(await pipe(unb64(text), new DecompressionStream('deflate-raw')))))
}