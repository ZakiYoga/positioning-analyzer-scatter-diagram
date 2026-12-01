import { useRef, useState } from 'react'
import ScatterPlot from './ScatterPlot'
import AnalysisDashboard from './AnalysisDashboard'
import { calculateMinMaxSplit } from '../utils/analysis'
import { downloadPng } from '../utils/exportPng'

export default function SharedView({ snap }) {
  const svgRef = useRef(null)
  const [offsets, setOffsets] = useState(snap.offsets)   // penerima boleh geser label, hanya lokal
  const mx = calculateMinMaxSplit(snap.pts.map(p => p.price))
  const my = calculateMinMaxSplit(snap.pts.map(p => p.score))
  const move = (b, v) => setOffsets(o => { const n = { ...o }; v ? n[b] = v : delete n[b]; return n })
  return (<>
    <header>Positioning Produk - Mapping Analyzer (hasil dibagikan)</header>
    <main style={{ maxWidth: 1100, margin: '0 auto' }}>
      <ScatterPlot pts={snap.pts} mx={mx} my={my} offsets={offsets} onOffset={move} svgRef={svgRef} />
      <button className="btn" style={{ width: 'auto', margin: '10px 0' }} onClick={() => downloadPng(svgRef.current)}>🖼 Download PNG</button>
      <AnalysisDashboard shown={snap.pts} mx={mx} my={my} />
    </main></>)
}