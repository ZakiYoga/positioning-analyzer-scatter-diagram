import * as XLSX from 'xlsx'
import { norm } from './parse'

// Sheet/file dikenali dari header: ada "harga" = survey, ada "skor" = scoring
export async function readFiles(files) {
  let survey = [], scoring = []
  for (const file of files) {
    const wb = XLSX.read(await file.arrayBuffer())
    wb.SheetNames.forEach(n => {
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[n], { defval: '' })
      if (!rows.length) return
      const h = Object.keys(rows[0]).map(norm).join('|')
      if (h.includes('harga')) survey = survey.concat(rows)
      else if (h.includes('skor')) scoring = scoring.concat(rows)
    })
  }
  return { survey, scoring }
}

export function downloadTemplate() {
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([{ 'Tanggal Survey': '2026-01-15', Produk: 'Tepung Panir', Brand: 'Crispitos', 'Gramasi (g)': 10000, 'Harga Beli (Rp)': 185000 }]), 'Data Survey')
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([{ Brand: 'Crispitos', 'Uji Skoring Mentah R&D': 78, Warna: 'MIX', Kelas: 'General Brand' }]), 'Data Scoring')
  XLSX.writeFile(wb, 'template-positioning.xlsx')
}
