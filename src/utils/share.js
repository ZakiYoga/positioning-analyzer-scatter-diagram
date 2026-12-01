// Snapshot hasil analisis (bukan data mentah) -> teks pendek untuk ditaruh di URL
const b64 = u8 => { let s = ''; u8.forEach(b => s += String.fromCharCode(b)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
const unb64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
const pipe = async (u8, stream) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(stream)).arrayBuffer())

export const snapshotFrom = ({ shown, offsets }) => ({
  v: 1,
  pts: shown.map(({ brand, price, score, n, tested, internal, scoringName, kelas }) =>
    ({ brand, price: Math.round(price), score, n, tested: !!tested, internal: !!internal, scoringName, kelas })),
  offsets: Object.fromEntries(shown.filter(p => offsets[p.brand])
    .map(p => [p.brand, { dx: Math.round(offsets[p.brand].dx), dy: Math.round(offsets[p.brand].dy) }])),
})

export async function encodeSnapshot(obj) {
  return b64(await pipe(new TextEncoder().encode(JSON.stringify(obj)), new CompressionStream('gzip')))
}
export async function decodeSnapshot(text) {
  return JSON.parse(new TextDecoder().decode(await pipe(unb64(text), new DecompressionStream('gzip'))))
}