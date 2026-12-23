import { useState } from 'react'
import { RETO } from '../config.js'
import { dias, formato, sumar } from '../lib/fechas.js'
import { kg, previsto } from '../lib/peso.js'

const A = 340, H = 220, M = { i: 30, d: 12, a: 14, b: 24 }
export default function Grafica({ pesos, inicial, hoy }) {
  const [sel, setSel] = useState(null)
  const x0 = pesos[0] && pesos[0].fecha < RETO.inicio ? pesos[0].fecha : RETO.inicio
  const x1 = hoy > RETO.finFase1 ? (hoy > RETO.finFase2 ? hoy : RETO.finFase2) : RETO.finFase1
  const vals = [...pesos.map((p) => p.peso), previsto(x1, inicial), inicial]
  const min = Math.floor((Math.min(...vals) - .5) / 2) * 2, max = Math.ceil((Math.max(...vals) + .5) / 2) * 2
  const X = (f) => M.i + dias(x0, f) / dias(x0, x1) * (A - M.i - M.d), Y = (v) => M.a + (max - v) / (max - min) * (H - M.a - M.b)
  const paso = max - min > 12 ? 4 : 2, marcas = []; for (let v = min; v <= max; v += paso) marcas.push(v)
  const nodos = [x0, RETO.inicio, RETO.finFase1, RETO.finFase2].filter((f, i, l) => f <= x1 && l.indexOf(f) === i)
  if (nodos.at(-1) !== x1) nodos.push(x1)
  const tocar = (e) => {
    const r = e.currentTarget.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * A
    setSel(pesos.reduce((m, p) => !m || Math.abs(X(p.fecha) - px) < Math.abs(X(m.fecha) - px) ? p : m, null))
  }
  const u = sel && pesos.includes(sel) ? sel : pesos.at(-1), n = dias(x0, x1)
  return <figure>
    <div className="flex min-h-12 items-end justify-between gap-3" aria-live="polite">
      {u ? <><p><span className="text-sm text-gris">{formato(u.fecha, { day: 'numeric', month: 'long' })}</span><b className="block text-2xl leading-tight">{kg(u.peso)} kg</b></p><p className="text-right text-sm text-gris">Previsto<br />{kg(previsto(u.fecha, inicial))} kg</p></> : <p className="text-gris">Aquí verás tu evolución cuando registres tu primer peso.</p>}
    </div>
    <svg viewBox={`0 0 ${A} ${H}`} className="mt-2 w-full touch-pan-y" role="img" aria-label="Evolución del peso frente al ritmo previsto. Los datos están en el historial." onPointerMove={tocar} onPointerDown={tocar} onPointerLeave={(e) => e.pointerType === 'mouse' && setSel(null)}>
      {marcas.map((v) => <g key={v}><line x1={M.i} x2={A - M.d} y1={Y(v)} y2={Y(v)} stroke="var(--linea)" /><text x={M.i - 6} y={Y(v) + 3.5} textAnchor="end" fontSize="11" fill="var(--gris)">{v}</text></g>)}
      {[0, .5, 1].map((t) => { const f = sumar(x0, Math.round(n * t)); return <text key={t} x={X(f)} y={H - 6} textAnchor={t === 0 ? 'start' : t === 1 ? 'end' : 'middle'} fontSize="11" fill="var(--gris)">{formato(f)}</text> })}
      <polyline points={nodos.map((f) => `${X(f)},${Y(previsto(f, inicial))}`).join(' ')} fill="none" stroke="var(--gris)" strokeWidth="2" strokeDasharray="5 5" />
      {u && <line x1={X(u.fecha)} x2={X(u.fecha)} y1={M.a} y2={H - M.b} stroke="var(--linea)" strokeWidth="1.500" />}
      <polyline points={pesos.map((p) => `${X(p.fecha)},${Y(p.peso)}`).join(' ')} fill="none" stroke="var(--acento)" strokeWidth="2.500" strokeLinejoin="round" />
      {pesos.map((p) => <circle key={p.fecha} cx={X(p.fecha)} cy={Y(p.peso)} r={p === u ? 6 : 4} fill="var(--acento)" stroke="var(--tarjeta)" strokeWidth="2" />)}
    </svg>
    <figcaption className="mt-2 flex gap-5 text-sm text-gris"><span className="flex items-center gap-2"><i className="h-0.5 w-5 bg-acento" />Tu peso</span><span className="flex items-center gap-2"><i className="w-5 border-t-2 border-dashed border-gris" />Ritmo previsto</span></figcaption>
  </figure>
}
