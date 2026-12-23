import { useMemo, useState } from 'react'
import { formato, lunesDe, sumar, SEMANAS_TOTAL } from '../lib/fechas.js'
import { cantidad, compra, costeUsado, euros } from '../lib/menu.js'
import { Cabecera, Hoja, Icono, Paso, Redondo, Tarjeta } from '../ui/Piezas.jsx'
import { EditarProducto, FichaProducto } from '../ui/Producto.jsx'

const ORDEN = ['Fruta y verdura', 'Carne y pescado', 'Lácteos y huevos', 'Pan', 'Despensa', 'Congelados']
export default function Compra({ ajustes, semana, setSemana, cambiarAjustes }) {
  const [editando, setEditando] = useState(null), [ficha, setFicha] = useState(null)
  const lista = useMemo(() => compra(ajustes, semana), [ajustes, semana])
  const comprar = lista.filter((i) => i.uds > 0), tienes = lista.filter((i) => i.uds === 0)
  const suma = (l) => l.reduce((t, i) => t + (i.precio ?? 0) * i.uds, 0), sin = comprar.filter((i) => i.precio == null).length
  const pon = (campo, id, v) => cambiarAjustes((a) => ({ [campo]: { ...a[campo], [semana]: { ...a[campo][semana], [id]: v } } }))
  const lunes = lunesDe(semana), quedan = comprar.filter((i) => !i.comprado).length
  return <>
    <Cabecera titulo="Compra" />
    <Paso valor={`Semana ${semana}`} menos={semana > 1 && (() => setSemana(semana - 1))} mas={semana < SEMANAS_TOTAL && (() => setSemana(semana + 1))}>{formato(lunes)} – {formato(sumar(lunes, 6))}</Paso>
    <Tarjeta>
      <p className="text-sm text-gris">Total estimado en caja</p><p className="text-4xl font-bold tracking-tight">{euros(suma(comprar))}</p>
      <p className="mt-1 text-sm text-gris">Esta semana gastas unos {euros(costeUsado(lista))} en comida. Lo que sobra de cada envase se descuenta en las semanas siguientes.</p>
      {semana === 1 && <p className="mt-2 text-sm font-medium">La primera compra es más cara porque llenas la despensa. Pon a 0 lo que ya tengas en casa.</p>}
      {sin > 0 && <p className="mt-2 text-sm font-semibold">{sin === 1 ? 'Falta 1 precio' : `Faltan ${sin} precios`} sin verificar, no {sin === 1 ? 'está' : 'están'} en el total.</p>}
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-suave"><div className="h-full rounded-full bg-acento transition-[width] duration-500" style={{ width: `${comprar.length ? (1 - quedan / comprar.length) * 100 : 0}%` }} /></div>
      <p className="mt-2 text-sm text-gris">{quedan ? `Te quedan ${quedan} de ${comprar.length} productos` : 'Compra completa'}</p>
    </Tarjeta>
    {['Mercadona', 'Lidl'].map((s) => { const l = comprar.filter((i) => i.supermercado === s); return l.length > 0 && <Tarjeta key={s}>
      <div className="flex items-baseline justify-between"><h2 className="text-xl font-bold">{s}</h2><span className="font-semibold">{euros(suma(l))}</span></div>
      {ORDEN.map((o) => { const x = l.filter((i) => i.seccion === o); return x.length > 0 && <div key={o}><h3 className="mt-5 text-sm font-semibold text-gris">{o}</h3><ul className="divide-y divide-linea">{x.map((i) => <li key={i.id} className="flex items-center gap-1 py-2">
        <label className="grid size-11 shrink-0 cursor-pointer place-items-center"><input type="checkbox" checked={i.comprado} onChange={(e) => pon('marcados', i.id, e.target.checked)} className="peer sr-only" aria-label={i.producto} /><span className="grid size-7 place-items-center rounded-full border-2 border-gris text-transparent transition peer-checked:border-acento peer-checked:bg-acento peer-checked:text-sobre peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-acento"><Icono n="ok" t={18} /></span></label>
        <button type="button" onClick={() => setFicha(i.id)} className={`min-w-0 flex-1 text-left transition-opacity ${i.comprado ? 'opacity-50' : ''}`}><span className={`block leading-snug font-semibold ${i.comprado ? 'line-through' : ''}`}>{i.uds > 1 && `${i.uds} × `}{i.producto}</span><span className="block text-sm text-gris">{i.formato}</span></button>
        <span className="shrink-0 pl-2 text-right text-sm font-semibold">{i.precio == null ? <span className="block w-20 font-normal text-gris">precio sin verificar</span> : euros(i.precio * i.uds)}</span></li>)}</ul></div> })}
    </Tarjeta> })}
    {tienes.length > 0 && <details className="group rounded-3xl bg-tarjeta p-5"><summary className="flex items-center justify-between gap-3"><span><b className="block text-lg">Ya deberías tener</b><span className="text-sm text-gris">{tienes.length} productos de otras semanas o que ya tienes en casa</span></span><span className="text-gris transition-transform group-open:rotate-180"><Icono n="abajo" /></span></summary>
      <ul className="mt-3 divide-y divide-linea">{tienes.map((i) => <li key={i.id} className="flex items-center gap-3 py-2"><span className="min-w-0 flex-1"><span className="block font-medium">{i.ingrediente}</span><span className="text-sm text-gris">Usarás {cantidad(i.id, i.necesario)}</span></span><Boton2 onClick={() => pon('cantidades', i.id, 1)}>Me falta</Boton2></li>)}</ul></details>}
    {ficha && (() => { const i = lista.find((x) => x.id === ficha); return <Hoja titulo={i.ingrediente} cerrar={() => setFicha(null)}>
      <p className="mb-4 text-gris">Esta semana usarás {cantidad(i.id, i.necesario)}.</p>
      <div className="mb-4 flex items-center justify-between"><span className="font-semibold">Unidades a comprar</span><span className="flex items-center gap-3"><Redondo n="menos" etiqueta="Quitar una" disabled={!i.uds} onClick={() => pon('cantidades', i.id, i.uds - 1)} /><b className="w-6 text-center text-lg" aria-live="polite">{i.uds}</b><Redondo n="mas" etiqueta="Añadir una" onClick={() => pon('cantidades', i.id, i.uds + 1)} /></span></div>
      <FichaProducto p={i} editar={() => { setFicha(null); setEditando(i) }} />
    </Hoja> })()}
    {editando && <EditarProducto p={editando} cambiarAjustes={cambiarAjustes} cerrar={() => setEditando(null)} />}
  </>
}
const Boton2 = (p) => <button type="button" className="min-h-11 shrink-0 rounded-2xl bg-suave px-4 text-sm font-semibold" {...p} />
