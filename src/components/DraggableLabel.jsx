import { useDrag } from '@use-gesture/react'

// Label bisa di-drag (library @use-gesture). Garis panah dihitung dari posisi label -> tepi node,
// jadi otomatis mengikuti saat label digeser.
export default function DraggableLabel({ p, pos, onMove, getScale }) {
  const bind = useDrag(({ movement: [mx, my], memo }) => {
    const s = memo ?? pos, k = getScale()
    onMove(p.brand, { dx: s.dx + mx * k, dy: s.dy + my * k })
    return s
  })
  const lx = p.px + pos.dx, ly = p.py + pos.dy
  const d = Math.hypot(pos.dx, pos.dy) || 1, k = (p.r + 2) / d
  const right = pos.dx >= 0, w = p.brand.length * 6.6 + 10
  return (<g>
    <line x1={lx} y1={ly} x2={p.px + pos.dx * k} y2={p.py + pos.dy * k} stroke="#6b7280" markerEnd="url(#ar)" />
    <g {...bind()} transform={`translate(${lx} ${ly})`} style={{ cursor: 'grab', touchAction: 'none' }} onDoubleClick={() => onMove(p.brand, null)}>
      <rect x={right ? 0 : -w} y={-9} width={w} height={18} rx={4} fill="#fff" fillOpacity=".9" stroke="#d1d5db" />
      <text x={right ? 5 : -5} y={4} textAnchor={right ? 'start' : 'end'} fontSize="11" fontWeight={p.internal ? 700 : 400} fill="#111827" style={{ userSelect: 'none' }}>{p.brand}</text>
    </g></g>)
}
