import { useEffect, useState } from 'react'
import { RETO } from '../config.js'
import { DIAS, diaSemana, formato, lunesDe, semanaDe, sumar, SEMANAS_TOTAL } from '../lib/fechas.js'
import { cantidad, claveCambio, esEntreno, ingredientes, menuDia, nutricion, PLATOS, producto } from '../lib/menu.js'
import { Boton, Cabecera, Hoja, Icono, Paso } from '../ui/Piezas.jsx'
import { EditarProducto, FichaProducto, Precio } from '../ui/Producto.jsx'

function Ingrediente({ i, ajustes, editar }) {
  const [ver, setVer] = useState(false), p = producto(i.p, ajustes)
  return <li><button type="button" aria-expanded={ver} onClick={() => setVer(!ver)} className="flex min-h-14 w-full items-center gap-3 py-2 text-left">
    <span className="min-w-0 flex-1"><span className="block font-medium">{p.ingrediente}{i.extra && <span className="ml-2 text-sm font-semibold text-acento">extra CrossFit</span>}</span><span className="text-sm text-gris">{cantidad(i.p, i.g)}</span></span>
    <span className="shrink-0 text-sm"><Precio p={p} /></span><span className={`text-gris transition-transform ${ver ? 'rotate-180' : ''}`}><Icono n="abajo" t={18} /></span></button>
    <div className="abre" data-abierto={ver}><div><div className="pb-3"><FichaProducto p={p} editar={() => editar(p)} /></div></div></div></li>
}
function Comida({ c, ajustes, entreno, cambiar, editar }) {
  const [ver, setVer] = useState(false)
  const momento = entreno && { merienda: 'Antes de entrenar', cena: 'Después de entrenar' }[c.tipo]
  return <article className="rounded-3xl bg-tarjeta px-5">
    <button type="button" aria-expanded={ver} onClick={() => setVer(!ver)} className="flex w-full items-center gap-3 py-5 text-left">
      <span className="min-w-0 flex-1"><span className="text-sm text-gris">{c.nombre} · {c.hora}{momento && <span className="font-semibold text-acento"> · {momento}</span>}</span>
        <span className="mt-0.5 block text-lg leading-snug font-bold">{c.plato.nombre}</span>
        <span className="mt-1 block text-sm text-gris">{Math.round(c.nut.kcal)} kcal · {Math.round(c.nut.proteina)} g proteína · {c.plato.minutos} min</span></span>
      <span className={`text-gris transition-transform ${ver ? 'rotate-180' : ''}`}><Icono n="abajo" /></span></button>
    <div className="abre" data-abierto={ver}><div><div className="border-t border-linea pt-3 pb-5">
      <ul className="divide-y divide-linea">{c.ing.map((i, n) => <Ingrediente key={i.p + n} i={i} ajustes={ajustes} editar={editar} />)}</ul>
      <h3 className="mt-4 font-semibold">Cómo se hace</h3><p className="mt-1 text-gris">{c.plato.preparacion}</p>
      <Boton tipo="suave" className="mt-4 w-full" onClick={cambiar}><Icono n="cambiar" />Cambiar plato</Boton>
    </div></div></div>
  </article>
}

export default function Menu({ ajustes, hoy, semana, setSemana, cambiarAjustes }) {
  const [dia, setDia] = useState(() => semanaDe(hoy) === semana ? diaSemana(hoy) : 0)
  const [cambio, setCambio] = useState(null), [editando, setEditando] = useState(null)
  const m = menuDia(ajustes, semana, dia), lunes = lunesDe(semana)
  useEffect(() => { document.querySelector('[data-dia-activo]')?.scrollIntoView({ inline: 'center', block: 'nearest' }) }, [dia])
  const alternar = () => cambiarAjustes((a) => {
    const l = a.entrenoSemana[semana] ?? a.diasEntreno
    return { entrenoSemana: { ...a.entrenoSemana, [semana]: l.includes(dia) ? l.filter((x) => x !== dia) : [...l, dia].sort() } }
  })
  const elegir = (id) => { cambiarAjustes((a) => ({ cambios: { ...a.cambios, [claveCambio(semana, dia, cambio)]: id } })); setCambio(null) }
  const actual = cambio && m.comidas.find((c) => c.tipo === cambio).plato.id
  return <>
    <Cabecera titulo="Menú" />
    <Paso valor={`Semana ${semana}`} menos={semana > 1 && (() => setSemana(semana - 1))} mas={semana < SEMANAS_TOTAL && (() => setSemana(semana + 1))}>{formato(lunes)} – {formato(sumar(lunes, 6))}</Paso>
    <div role="group" aria-label="Día" className="grid grid-cols-7 gap-1.5">{DIAS.map((d, i) => {
      const e = esEntreno(ajustes, semana, i), si = i === dia
      return <button key={d} type="button" aria-pressed={si} aria-label={`${d}, ${e ? 'CrossFit' : 'descanso'}`} onClick={() => setDia(i)} className={`flex h-[4.5rem] flex-col items-center justify-center rounded-2xl transition ${si ? 'bg-acento text-sobre' : 'bg-tarjeta'}`}>
        <span className={`text-xs font-semibold ${si ? '' : 'text-gris'}`}>{'LMXJVSD'[i]}</span><span className="text-lg leading-tight font-bold">{Number(sumar(lunes, i).slice(8))}</span><span className={`h-4 ${si ? '' : 'text-acento'}`}>{e && <Icono n="pesa" t={16} />}</span></button>
    })}</div>
    <section className="flex items-center gap-3 rounded-3xl bg-tarjeta p-5">
      <div className="min-w-0 flex-1"><h2 className="text-lg font-bold">{DIAS[dia]}, {m.entreno ? 'CrossFit' : 'descanso'}</h2><p className="text-sm text-gris">{Math.round(m.total.kcal / 10) * 10} kcal · {Math.round(m.total.proteina)} g proteína · {Math.round(m.total.hidratos)} g hidratos · {Math.round(m.total.fibra)} g fibra</p></div>
      <button type="button" role="switch" aria-checked={m.entreno} aria-label={`Entreno este día, ${RETO.horaEntreno}`} onClick={alternar} className={`flex h-8 w-14 shrink-0 items-center rounded-full p-1 transition ${m.entreno ? 'bg-acento' : 'bg-linea'}`}><i className={`size-6 rounded-full bg-tarjeta transition-transform ${m.entreno ? 'translate-x-6' : ''}`} /></button>
    </section>
    <div key={`${semana}-${dia}`} className="aparece space-y-3">{m.comidas.map((c) => <Comida key={c.tipo} c={c} ajustes={ajustes} entreno={m.entreno} cambiar={() => setCambio(c.tipo)} editar={setEditando} />)}</div>
    <p className="px-1 text-sm text-gris">Los pesos son en crudo salvo que se indique. Las calorías son estimadas. Bebe agua a menudo, más los días de CrossFit. Congela la carne que no vayas a usar en 2 días.</p>
    {cambio && <Hoja titulo={`Elige otro plato para ${cambio === 'desayuno' || cambio === 'almuerzo' ? 'el' : 'la'} ${cambio}`} cerrar={() => setCambio(null)}>
      <ul className="divide-y divide-linea">{PLATOS.filter((p) => p.tipo === cambio).map((p) => {
        const n = nutricion(ingredientes(p, m.entreno))
        return <li key={p.id}><button type="button" disabled={p.id === actual} onClick={() => elegir(p.id)} className="flex w-full items-center gap-3 py-3.5 text-left"><span className="flex-1"><span className="block font-semibold">{p.nombre}</span><span className="text-sm text-gris">{Math.round(n.kcal)} kcal · {Math.round(n.proteina)} g proteína · {p.minutos} min</span></span>{p.id === actual && <span className="text-acento"><Icono n="ok" /></span>}</button></li>
      })}</ul></Hoja>}
    {editando && <EditarProducto p={editando} cambiarAjustes={cambiarAjustes} cerrar={() => setEditando(null)} />}
  </>
}
