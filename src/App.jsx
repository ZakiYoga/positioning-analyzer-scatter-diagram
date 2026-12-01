import { useEffect, useMemo, useRef, useState } from 'react'
import { downloadPng } from './utils/exportPng'
import Sidebar from './components/Sidebar'
import ScatterPlot from './components/ScatterPlot'
import AnalysisDashboard from './components/AnalysisDashboard'
import { build, calculateMinMaxSplit } from './utils/analysis'
import { toNum } from './utils/parse'
import { exportExcel } from './utils/exportExcel'
import SharedView from './components/SharedView'
import { encodeSnapshot, decodeSnapshot, snapshotFrom } from './utils/share'
import { DEFAULT_INTERNAL } from './config/defaults'

const KEY = 'labelOffsets'
const loadOffsets = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }
const saveOffsets = o => { try { localStorage.setItem(KEY, JSON.stringify(o)) } catch { } }

const IKEY = 'internalBrands'
const loadInternal = () => {
  try {
    const s = JSON.parse(localStorage.getItem(IKEY))
    if (Array.isArray(s) && s.length === DEFAULT_INTERNAL.length) return s
  } catch { }
  return DEFAULT_INTERNAL
}
const saveInternal = v => { try { v ? localStorage.setItem(IKEY, JSON.stringify(v)) : localStorage.removeItem(IKEY) } catch { } }

export default function App() {
  const [data, setData] = useState({ survey: [], scoring: [] })
  const [filter, setFilter] = useState('all')
  const [internal, setInternal] = useState(loadInternal)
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

  const [snap, setSnap] = useState(null)
  useEffect(() => {
    const m = location.hash.match(/^#s=(.+)/)
    if (m) decodeSnapshot(m[1]).then(setSnap).catch(() => alert('Link tidak valid'))
  }, [])

  const shareLink = async () => {
    const url = `${location.origin}${location.pathname}#s=${await encodeSnapshot(snapshotFrom({ shown, offsets }))}`
    await navigator.clipboard.writeText(url)
    alert(url.length > 8000 ? 'Link disalin, tapi panjang (' + url.length + ' karakter). Jika gagal terbuka, kirim PNG/Excel saja.' : 'Link disalin. Kirim ke penerima.')
  }

  const mx = shown.length ? calculateMinMaxSplit(shown.map(p => p.price)) : 0
  const my = shown.length ? calculateMinMaxSplit(shown.map(p => p.score)) : 0

  const setI = (i, k, v) => setInternal(s => {
    const n = s.map((x, j) => j === i ? { ...x, [k]: v } : x)
    saveInternal(n); return n
  })
  const resetInternal = () => { setInternal(DEFAULT_INTERNAL); saveInternal(null) }
  const moveLabel = (brand, v) => setOffsets(o => { const n = { ...o }; v ? n[brand] = v : delete n[brand]; saveOffsets(n); return n })
  const hasData = data.survey.length > 0

  const exportXlsx = () => svgRef.current && exportExcel({ svg: svgRef.current, survey: data.survey, scoring: data.scoring, shown, mx, my })

  if (snap) return <SharedView snap={snap} />

  return (
    <>
      <header>Positioning Produk - Mapping Analyzer</header>
      <div className="layout">
        <Sidebar onLoad={setData} internal={internal} onInternal={setI} filter={filter} onFilter={setFilter}
          onResetLabels={() => { setOffsets({}); saveOffsets({}) }} st={st} brandCount={all.length} hasData={hasData}
          onExportPng={exportPng} onExportExcel={exportXlsx} canExport={shown.length > 0} onShare={shareLink} />
        <main>
          {hasData && !all.length && <div className="card warn">
            Data terbaca tapi tidak ada baris yang lolos filter (Tepung Panir, gramasi 10000, harga ≥ 50.000).<br />
            Isi kolom Produk: {st.produkVals || '(kosong)'}<br />Isi kolom Gramasi: {st.gramVals || '(kosong)'}<br />Isi kolom Warna (scoring): {st.warnaVals || '(kosong)'}</div>}
          {shown.length
            ? <><ScatterPlot pts={shown} mx={mx} my={my} offsets={offsets} onOffset={moveLabel} svgRef={svgRef} /><AnalysisDashboard shown={shown} mx={mx} my={my} /></>
            : <div className="card">Upload data (atau isi brand internal) untuk menampilkan diagram. Download template untuk format yang benar.</div>}
        </main>
      </div>
    </>
  )
}
