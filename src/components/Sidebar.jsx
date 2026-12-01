import FileUpload from './FileUpload'
import InternalBrandForm from './InternalBrandForm'

export default function Sidebar({ onLoad, internal, onInternal, onResetInternal, filter, onFilter, onResetLabels, st, brandCount, hasData, onExportPng, onExportExcel, canExport, onShare }) {
  return (<aside>
    <FileUpload onLoad={onLoad} />
    {hasData && <div className="lbl">Lolos filter: Tepung Panir {st.produk} → 10kg {st.gram} → harga ≥ 50rb {st.harga} baris → {brandCount} brand · Skoring MIX {st.mix}/{st.scoring}</div>}
    <InternalBrandForm value={internal} onChange={onInternal} onReset={onResetInternal} />    <div>
      <h3>Filter</h3>
      <select value={filter} onChange={e => onFilter(e.target.value)}>
        <option value="all">Semua Data</option><option value="tested">Hanya Sudah Diuji</option></select>
    </div>
    <div>
      <h3>Label</h3>
      <button className="btn" onClick={onResetLabels}>↺ Reset posisi label</button>
      <div className="lbl">Drag label di chart untuk memindahkan. Klik dua kali = reset satu label.</div>
    </div>
    <div>
      <h3>Export</h3>
      <button className="btn" onClick={onExportPng} disabled={!canExport}>Export PNG</button>
      <button className="btn" style={{ marginTop: 6 }} onClick={onExportExcel} disabled={!canExport}>Export Excel</button>
      <button className="btn" style={{ marginTop: 6 }} onClick={onShare} disabled={!canExport}>Salin link share</button>
    </div>
  </aside>)
}
