export default function InternalBrandForm({ value, onChange, onReset }) {
  return (<div><h3>Brand Internal (★)</h3>
    <div className="lbl">Nama · Harga (Rp) · Skor</div>
    {value.map((it, i) => <div className="row" key={i}>
      <input value={it.brand} onChange={e => onChange(i, 'brand', e.target.value)} placeholder={it.kelas} />
      <input value={it.price} onChange={e => onChange(i, 'price', e.target.value)} placeholder="Harga" inputMode="decimal" />
      <input value={it.score} onChange={e => onChange(i, 'score', e.target.value)} placeholder="Skor" inputMode="decimal" /></div>)}
    <div className="lbl">Urutan: Pivot, General, Fighting. Perubahan tersimpan otomatis di browser ini.</div>
    <button className="btn" style={{ marginTop: 6 }} onClick={onReset}>↺ Reset ke default</button>
  </div>)
}