import { useState } from 'react'
import { readFiles, downloadTemplate } from '../utils/excel'

export default function FileUpload({ onLoad }) {
  const [drag, setDrag] = useState(false), [msg, setMsg] = useState('')
  const load = async files => {
    const d = await readFiles(files); onLoad(d)
    setMsg(d.survey.length || d.scoring.length ? `Terbaca: ${d.survey.length} baris survey, ${d.scoring.length} baris scoring` : 'Format tidak dikenali. Gunakan template.')
  }
  return (<div><h3>Data</h3>
    <button className="btn" onClick={downloadTemplate}>⬇ Download Template</button>
    <label className={'drop' + (drag ? ' on' : '')} style={{ marginTop: 8 }}
      onDragOver={e => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)}
      onDrop={e => { e.preventDefault(); setDrag(false); load([...e.dataTransfer.files]) }}>
      Tarik file ke sini atau klik<br /><small>.xlsx / .xls / .csv (boleh 2 file CSV)</small>
      <input type="file" hidden multiple accept=".csv,.xls,.xlsx" onChange={e => load([...e.target.files])} />
    </label>
    {msg && <div className={msg.startsWith('Terbaca') ? 'ok' : 'warn'}>{msg}</div>}
  </div>)
}
