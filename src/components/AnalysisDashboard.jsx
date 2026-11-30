import { groupByQuad, insights } from '../utils/analysis'
import { rp } from '../utils/parse'

const NAMES = { A: 'A — Premium', B: 'B — Value for Money', C: 'C — Economy', D: 'D — Overpriced' }
const minBy = (a, k) => a.reduce((m, p) => p[k] < m[k] ? p : m)

export default function AnalysisDashboard({ shown, mx, my }) {
  const g = groupByQuad(shown, mx, my)
  return (<>
    <div className="card" style={{ marginTop: 12 }}>
      <h3>Rangkuman</h3>
      <div>Titik tengah Harga: <b>{rp(mx)}</b> · Kualitas: <b>{my.toFixed(1)}</b> · Total brand: <b>{shown.length}</b></div>
      <div>{Object.keys(g).map(k => <span key={k} style={{ marginRight: 14 }}>Kuadran {k}: <b>{g[k].length}</b></span>)}</div>
      <ul>{insights(shown, g).map((t, i) => <li key={i}>{t}</li>)}</ul>
    </div>
    <div className="grid">{Object.keys(g).map(k => { const a = g[k]; return (<div className="card" key={k}>
      <h3>{NAMES[k]}</h3>
      {a.length ? <>
        <div>{a.map(p => p.brand + (p.tested || p.internal ? '' : '*')).join(', ')}</div>
        {k !== 'D' && <div className="lbl">Termurah: {minBy(a, 'price').brand} ({rp(minBy(a, 'price').price)})</div>}
        {(k === 'A' || k === 'B') && <div className="lbl">Kualitas terendah: {minBy(a, 'score').brand} ({minBy(a, 'score').score})</div>}
      </> : <div className="lbl">Tidak ada brand</div>}</div>) })}</div>
    <div className="lbl">● sudah diuji · ○ (*) belum diuji R&D, skor placeholder 50 · ★ brand internal</div>
  </>)
}
