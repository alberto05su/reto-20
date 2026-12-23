import { useState } from 'react'
import { formato, hoy } from '../lib/fechas.js'
import { euros } from '../lib/menu.js'
import { Boton, Campo, Hoja, Icono } from './Piezas.jsx'

export const Precio = ({ p }) => p.precio == null ? <span className="rounded-full bg-suave px-2.5 py-1 text-xs font-semibold text-tinta">precio sin verificar</span> : <span className="font-semibold">{euros(p.precio)}</span>
const fechaLarga = (f) => formato(f, { day: 'numeric', month: 'long', year: 'numeric' })

export function FichaProducto({ p, editar }) {
  return <div className="rounded-2xl bg-suave p-4 text-sm">
    <div className="flex items-start justify-between gap-3"><p className="font-semibold">{p.producto}</p><Precio p={p} /></div>
    <p className="mt-1 text-gris">{p.supermercado} · {p.formato}</p>
    <p className="mt-1 text-gris">{p.precio == null ? 'Escribe el precio cuando lo veas en la tienda.' : `${p.editado ? 'Precio puesto por ti' : 'Precio consultado'} el ${fechaLarga(p.fecha)}`}</p>
    {p.nota && !p.editado && <p className="mt-1 text-gris">{p.nota}</p>}
    <div className="mt-2 flex flex-wrap gap-x-5">
      {p.url && <a href={p.url} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-1.5 font-semibold text-acento"><Icono n="fuera" t={17} />Ver en {p.supermercado}</a>}
      <button type="button" onClick={editar} className="flex min-h-11 items-center gap-1.5 font-semibold text-acento"><Icono n="editar" t={17} />Editar</button>
    </div>
  </div>
}
export function EditarProducto({ p, cambiarAjustes, cerrar }) {
  const [f, setF] = useState({ producto: p.producto, supermercado: p.supermercado, formato: p.formato, precio: p.precio == null ? '' : String(p.precio).replace('.', ','), contenido: String(p.contenido), url: p.url ?? '' })
  const [error, setError] = useState('')
  const pon = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) })
  const guardar = (e) => {
    e.preventDefault()
    const precio = f.precio.trim() === '' ? null : Number(f.precio.replace(',', '.')), contenido = Number(f.contenido.replace(',', '.'))
    if (precio !== null && !(precio >= 0 && precio < 1000)) return setError('Escribe un precio como 2,10 o déjalo vacío.')
    if (!(contenido > 0)) return setError('El contenido tiene que ser mayor que 0.')
    if (f.url && !/^https?:\/\//i.test(f.url)) return setError('El enlace tiene que empezar por https://')
    if (!f.producto.trim()) return setError('Escribe el nombre del producto.')
    cambiarAjustes((a) => ({ productos: { ...a.productos, [p.id]: { ...f, precio, contenido, fecha: hoy(), editado: true } } })); cerrar()
  }
  return <Hoja titulo={p.ingrediente} cerrar={cerrar}><form onSubmit={guardar} className="space-y-4">
    <Campo etiqueta="Producto" {...pon('producto')} />
    <div role="group" aria-label="Supermercado" className="grid grid-cols-2 gap-1 rounded-2xl bg-suave p-1">{['Mercadona', 'Lidl'].map((s) => <button key={s} type="button" aria-pressed={f.supermercado === s} onClick={() => setF({ ...f, supermercado: s })} className={`h-11 rounded-xl font-semibold transition ${f.supermercado === s ? 'bg-tarjeta' : 'text-gris'}`}>{s}</button>)}</div>
    <div className="grid grid-cols-2 gap-3"><Campo etiqueta="Precio (€)" inputMode="decimal" placeholder="Sin verificar" {...pon('precio')} /><Campo etiqueta="Contenido útil (g o ml)" inputMode="decimal" {...pon('contenido')} /></div>
    <Campo etiqueta="Formato" {...pon('formato')} /><Campo etiqueta="Enlace" inputMode="url" {...pon('url')} />
    {error && <p role="alert" className="text-sm font-semibold">{error}</p>}
    <Boton type="submit" className="w-full">Guardar producto</Boton>
    {p.editado && <Boton tipo="suave" className="w-full" onClick={() => { cambiarAjustes((a) => { const { [p.id]: _, ...productos } = a.productos; return { productos } }); cerrar() }}>Volver al producto original</Boton>}
  </form></Hoja>
}
