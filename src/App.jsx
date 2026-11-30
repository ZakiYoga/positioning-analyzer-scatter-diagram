import { useMemo, useRef, useState } from 'react'
import { downloadPng } from './utils/exportPng'
import Sidebar from './components/Sidebar'
import ScatterPlot from './components/ScatterPlot'
import AnalysisDashboard from './components/AnalysisDashboard'
import { build, calculateMinMaxSplit } from './utils/analysis'
import { toNum } from './utils/parse'
import { exportExcel } from './utils/exportExcel'

const KEY = 'labelOffsets'
const loadOffsets = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }
const saveOffsets = o => { try { localStorage.setItem(KEY, JSON.stringify(o)) } catch { } }

export default function App() {
  const [data, setData] = useState({ survey: [], scoring: [] })
  const [filter, setFilter] = useState('all')
  const [internal, setInternal] = useState(['Pivot', 'General', 'Fighting'].map(k => ({ kelas: k, brand: k, price: '', score: '' })))
  const [offsets, setOffsets] = useState(loadOffsets)

  const svgRef = useRef(null)
  const exportPng = () => svgRef.current && downloadPng(svgRef.current)

  const { pts: all, st } = useMemo(() => build(data.survey, data.scoring), [data])
  const shown = useMemo(() => {
    const ints = internal.filter(i => i.price !== '' && i.score !== '').map(i => ({
      brand: i.brand || i.kelas, price: toNum(i.price), score: toNum(i.score), n: 0, tested: true, internal: true, scoringName: '-', kelas: i.kelas + ' Brand'
    }))
    return [...(filter === 'tested' ? all.filter(p => p.tested) : all), ...ints]
  }, [all, internal, filter])
  const mx = shown.length ? calculateMinMaxSplit(shown.map(p => p.price)) : 0
  const my = shown.length ? calculateMinMaxSplit(shown.map(p => p.score)) : 0

  const setI = (i, k, v) => setInternal(s => s.map((x, j) => j === i ? { ...x, [k]: v } : x))
  const moveLabel = (brand, v) => setOffsets(o => { const n = { ...o }; v ? n[brand] = v : delete n[brand]; saveOffsets(n); return n })
  const hasData = data.survey.length > 0

  const exportXlsx = () => svgRef.current && exportExcel({ svg: svgRef.current, survey: data.survey, scoring: data.scoring, shown, mx, my })

  return (<>
    <header>Positioning Produk - Mapping Analyzer</header>
    <div className="layout">
      <Sidebar onLoad={setData} internal={internal} onInternal={setI} filter={filter} onFilter={setFilter}
        onResetLabels={() => { setOffsets({}); saveOffsets({}) }} st={st} brandCount={all.length} hasData={hasData}
        onExportPng={exportPng} onExportExcel={exportXlsx} canExport={shown.length > 0} />
      <main>
        {hasData && !all.length && <div className="card warn">
          Data terbaca tapi tidak ada baris yang lolos filter (Tepung Panir, gramasi 10000, harga ≥ 50.000).<br />
          Isi kolom Produk: {st.produkVals || '(kosong)'}<br />Isi kolom Gramasi: {st.gramVals || '(kosong)'}<br />Isi kolom Warna (scoring): {st.warnaVals || '(kosong)'}</div>}
        {shown.length
          ? <><ScatterPlot pts={shown} mx={mx} my={my} offsets={offsets} onOffset={moveLabel} svgRef={svgRef} /><AnalysisDashboard shown={shown} mx={mx} my={my} /></>
          : <div className="card">Upload data (atau isi brand internal) untuk menampilkan diagram. Download template untuk format yang benar.</div>}
      </main>
    </div></>)
}
