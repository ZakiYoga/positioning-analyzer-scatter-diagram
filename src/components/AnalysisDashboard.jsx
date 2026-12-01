import { useState } from 'react'
import { groupByQuad, insights } from '../utils/analysis'
import { rp } from '../utils/parse'

const Q = {
  A: { name: 'Premium', sub: 'Harga tinggi · Kualitas tinggi', color: '#15803d' },
  B: { name: 'Value for Money', sub: 'Harga rendah · Kualitas tinggi', color: '#22c55e' },
  C: { name: 'Economy', sub: 'Harga rendah · Kualitas rendah', color: '#ca8a04' },
  D: { name: 'Overpriced', sub: 'Harga tinggi · Kualitas rendah', color: '#dc2626' },
}
const minBy = (a, k) => a.reduce((m, p) => p[k] < m[k] ? p : m)

const Kpi = ({ label, value, hint }) => (
  <div className="kpi"><small>{label}</small><b>{value}</b>{hint && <em>{hint}</em>}</div>)

function QuadCard({ k, items }) {
  const [open, setOpen] = useState(false)
  const q = Q[k], LIMIT = 12
  const sorted = [...items].sort((a, b) => a.price - b.price)
  const list = open ? sorted : sorted.slice(0, LIMIT)
  return (
    <div className="qcard" style={{ '--c': q.color }}>
      <div className="qhead"><h4>{k} · {q.name}</h4><span className="n">{items.length}</span></div>
      <div className="qsub">{q.sub}</div>
      {items.length ? <>
        <div className="chips">
          {list.map(p => (
            <span key={p.brand} className={'chip' + (p.internal ? ' in' : !p.tested ? ' un' : '')}
              title={`${rp(p.price)} · skor ${p.score}${!p.tested && !p.internal ? ' (belum diuji)' : ''}`}>
              {p.internal && '★ '}{p.brand}</span>))}
          {sorted.length > LIMIT && <button className="more" onClick={() => setOpen(!open)}>
            {open ? 'Ringkas' : `+${sorted.length - LIMIT} lainnya`}</button>}
        </div>
        {k !== 'D' && <div className="stat"><span>Harga termurah</span><b>{minBy(items, 'price').brand} · {rp(minBy(items, 'price').price)}</b></div>}
        {(k === 'A' || k === 'B') && <div className="stat"><span>Kualitas terendah</span><b>{minBy(items, 'score').brand} · {minBy(items, 'score').score}</b></div>}
      </> : <div className="qsub">Tidak ada brand di kuadran ini</div>}
    </div>)
}

export default function AnalysisDashboard({ shown, mx, my }) {
  const g = groupByQuad(shown, mx, my)
  const ext = shown.filter(p => !p.internal), tested = ext.filter(p => p.tested).length
  return (
    <div className="dash">
      <div className="kpis">
        <Kpi label="Total brand" value={shown.length} hint={`${shown.length - ext.length} internal`} />
        <Kpi label="Titik tengah harga" value={rp(mx)} hint="(terendah + tertinggi) / 2" />
        <Kpi label="Titik tengah kualitas" value={my.toFixed(1)} hint="skor R&D" />
        <Kpi label="Sudah diuji R&D" value={`${tested}/${ext.length}`} hint={ext.length ? `${Math.round(tested / ext.length * 100)}% dari survey` : ''} />
      </div>

      <div className="panel">
        <h3>Sebaran per kuadran</h3>
        <div className="dist">{Object.keys(g).map(k => g[k].length > 0 &&
          <div key={k} style={{ flex: g[k].length, background: Q[k].color }} title={`${Q[k].name}: ${g[k].length}`}>{k} · {g[k].length}</div>)}</div>
        <ul className="insights">{insights(shown, g).map((t, i) => <li key={i}>{t}</li>)}</ul>
      </div>

      <div className="qgrid">{Object.keys(g).map(k => <QuadCard key={k} k={k} items={g[k]} />)}</div>

      <div className="legend">
        <span>● Solid: sudah diuji R&D</span><span>○ Putus-putus: belum diuji (skor placeholder 50)</span><span>★ Brand internal</span>
      </div>
    </div>)
}