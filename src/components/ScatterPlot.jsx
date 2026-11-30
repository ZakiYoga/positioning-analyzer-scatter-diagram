import { useState } from 'react'
import { quad } from '../utils/analysis'
import { rp } from '../utils/parse'
import { calculateLabelOffsets } from '../utils/labels'
import DraggableLabel from './DraggableLabel'

const W = 900, H = 560, M = { l: 80, r: 30, t: 20, b: 50 }
const starPts = (cx, cy, R) => Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.45 : R
  return `${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`
}).join(' ')
const Q = { A: 'A Premium', B: 'B Value for Money', C: 'C Economy', D: 'D Overpriced' }

export default function ScatterPlot({ pts, mx, my, offsets, onOffset, svgRef }) {
  const [tip, setTip] = useState(null)
  const pad = (a, b) => { const d = (b - a) || 1; return [a - d * .12, b + d * .12] }
  const [x0, x1] = pad(Math.min(...pts.map(p => p.price)), Math.max(...pts.map(p => p.price)))
  const [y0, y1] = pad(Math.min(...pts.map(p => p.score)), Math.max(...pts.map(p => p.score)))
  const X = v => M.l + (v - x0) / (x1 - x0) * (W - M.l - M.r)
  const Y = v => H - M.b - (v - y0) / (y1 - y0) * (H - M.t - M.b)
  const xm = X(mx), ym = Y(my), L = M.l, R = W - M.r, T = M.t, B = H - M.b

  const P = pts.map(p => ({ ...p, px: X(p.price), py: Y(p.score), r: p.internal ? 12 : 6 + Math.sqrt(p.n) * 3 }))
  const defaults = calculateLabelOffsets(P)
  const getScale = () => W / svgRef.current.getBoundingClientRect().width
  const ticks = (a, b) => Array.from({ length: 6 }, (_, i) => a + (b - a) * i / 5)
  const hover = p => ({ onMouseMove: e => setTip({ p, x: e.clientX, y: e.clientY }), onMouseLeave: () => setTip(null) })

  return (<div style={{ position: 'relative' }}>
    <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: '70vh', background: '#fff', borderRadius: 8 }}>
      <defs><marker id="ar" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M0,0 L8,4 L0,8 z" fill="#6b7280" /></marker></defs>
      <rect x={xm} y={T} width={R - xm} height={ym - T} fill="#22c55e" opacity=".15" />
      <rect x={L} y={T} width={xm - L} height={ym - T} fill="#22c55e" opacity=".15" />
      <rect x={L} y={ym} width={xm - L} height={B - ym} fill="#eab308" opacity=".18" />
      <rect x={xm} y={ym} width={R - xm} height={B - ym} fill="#ef4444" opacity=".15" />
      <text x={R - 6} y={T + 14} textAnchor="end" fontSize="12" fill="#6b7280">{Q.A}</text>
      <text x={L + 6} y={T + 14} fontSize="12" fill="#6b7280">{Q.B}</text>
      <text x={L + 6} y={B - 6} fontSize="12" fill="#6b7280">{Q.C}</text>
      <text x={R - 6} y={B - 6} textAnchor="end" fontSize="12" fill="#6b7280">{Q.D}</text>
      <line x1={xm} x2={xm} y1={T} y2={B} stroke="#374151" strokeDasharray="6 4" />
      <line x1={L} x2={R} y1={ym} y2={ym} stroke="#374151" strokeDasharray="6 4" />
      {ticks(x0, x1).map((v, i) => <text key={i} x={X(v)} y={B + 18} textAnchor="middle" fontSize="11" fill="#6b7280">{Math.round(v / 1000)}rb</text>)}
      {ticks(y0, y1).map((v, i) => <text key={i} x={L - 8} y={Y(v) + 4} textAnchor="end" fontSize="11" fill="#6b7280">{v.toFixed(y1 - y0 < 10 ? 1 : 0)}</text>)}
      <text x={(L + R) / 2} y={H - 8} textAnchor="middle" fontSize="12" fill="#374151">Harga Beli (Rp)</text>
      <text transform={`translate(16 ${(T + B) / 2}) rotate(-90)`} textAnchor="middle" fontSize="12" fill="#374151">Kualitas (Skoring R&D)</text>
      {P.map((p, i) => p.internal
        ? <polygon key={i} points={starPts(p.px, p.py, p.r)} fill="#f59e0b" stroke="#92400e" {...hover(p)} />
        : <circle key={i} cx={p.px} cy={p.py} r={p.r} {...hover(p)} stroke="#1e3a8a"
          {...(p.tested ? { fill: '#2563eb', fillOpacity: .75 } : { fill: '#fff', fillOpacity: .4, stroke: '#2563eb', strokeWidth: 2, strokeDasharray: '4 3' })} />)}
      {P.map(p => <DraggableLabel key={p.brand} p={p} pos={offsets[p.brand] ?? defaults[p.brand]} onMove={onOffset} getScale={getScale} />)}
    </svg>
    {tip && <div className="tip" style={{ left: tip.x + 14, top: tip.y + 14 }}>
      <b>{tip.p.brand}</b><br />Harga Beli: {rp(tip.p.price)}<br />Brand Scoring: {tip.p.scoringName}<br />
      Kelas: {tip.p.kelas}<br />Kualitas R&D: {tip.p.score}{tip.p.tested || tip.p.internal ? '' : ' (belum diuji)'}<br />
      Jumlah Survey: {tip.p.internal ? '-' : tip.p.n}<br />Kuadran: {quad(tip.p, mx, my)}</div>}
  </div>)
}
