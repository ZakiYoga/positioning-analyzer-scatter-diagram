import { svgToPngBlob, downloadBlob } from './exportPng'
import { groupByQuad, insights } from './analysis'

export async function exportExcel({ svg, survey, scoring, shown, mx, my }) {
  const ExcelJS = (await import('exceljs')).default
  const wb = new ExcelJS.Workbook()
  const sheet = (name, rows) => {
    const ws = wb.addWorksheet(name)
    if (rows.length) { ws.columns = Object.keys(rows[0]).map(k => ({ header: k, key: k, width: 20 })); ws.addRows(rows) }
  }
  sheet('Data Survei', survey)                      // sheet 1
  sheet('Data Scoring', scoring)                    // sheet 2

  const ws3 = wb.addWorksheet('Diagram Scatter')    // sheet 3: gambar sesuai posisi label terbaru
  const png = await svgToPngBlob(svg, 2)
  const id = wb.addImage({ buffer: await png.arrayBuffer(), extension: 'png' })
  ws3.addImage(id, { tl: { col: 0, row: 0 }, ext: { width: 900, height: 560 } })

  const g = groupByQuad(shown, mx, my)              // sheet 4: ringkasan
  const ws4 = wb.addWorksheet('Ringkasan')
  ws4.columns = [{ width: 28 }, { width: 80 }]
  ws4.addRows([
    ['Titik tengah Harga (Rp)', Math.round(mx)], ['Titik tengah Kualitas', +my.toFixed(1)], ['Total brand', shown.length], [],
    ...Object.entries(g).map(([k, a]) => [`Kuadran ${k} (${a.length} brand)`, a.map(p => p.brand).join(', ')]), [],
    ['Insight'], ...insights(shown, g).map(t => ['•', t]),
  ])
  ws4.getRow(1).font = ws4.getRow(2).font = { bold: true }

  const buf = await wb.xlsx.writeBuffer()
  downloadBlob(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'positioning-analysis.xlsx')
}