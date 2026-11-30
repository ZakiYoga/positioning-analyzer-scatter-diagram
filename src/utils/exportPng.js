export function downloadBlob(blob, name) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob); a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

// Snapshot SVG yang sedang tampil (posisi label terbaru) -> PNG
export function svgToPngBlob(svg, scale = 2) {
  return new Promise((resolve, reject) => {
    const { width: w, height: h } = svg.viewBox.baseVal
    const clone = svg.cloneNode(true)
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    clone.setAttribute('width', w); clone.setAttribute('height', h)
    clone.removeAttribute('style')
    clone.setAttribute('font-family', 'system-ui, Arial, sans-serif')
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml;charset=utf-8' }))
    const img = new Image()
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = w * scale; c.height = h * scale
      const ctx = c.getContext('2d')
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height)
      ctx.scale(scale, scale); ctx.drawImage(img, 0, 0, w, h)
      URL.revokeObjectURL(url)
      c.toBlob(b => b ? resolve(b) : reject(new Error('Gagal membuat PNG')), 'image/png')
    }
    img.onerror = reject
    img.src = url
  })
}

export async function downloadPng(svg, name = 'positioning-map.png') {
  downloadBlob(await svgToPngBlob(svg), name)
}