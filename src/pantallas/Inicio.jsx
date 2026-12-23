import { useEffect, useState } from 'react'
import { RETO } from '../config.js'
import { dias, semanaDe, diaSemana, largo, SEMANAS_FASE1 } from '../lib/fechas.js'
import { kg, ordenar, proximoPesaje, previsto, bajaDemasiado } from '../lib/peso.js'
import { menuDia } from '../lib/menu.js'
import { Cabecera, Icono, Redondo, Tarjeta } from '../ui/Piezas.jsx'
import { AvisoRitmo } from './Peso.jsx'

function Anillo({ parte, children }) {
  const [v, setV] = useState(0), R = 88, L = 2 * Math.PI * R
  useEffect(() => { const t = setTimeout(() => setV(Math.max(0, Math.min(1, parte))), 60); return () => clearTimeout(t) }, [parte])
  return (
    <div className="relative mx-auto size-56">
      <svg viewBox="0 0 200 200" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="100" cy="100" r={R} fill="none" stroke="var(--suave)" strokeWidth="14" />
        {parte > 0 && <circle cx="100" cy="100" r={R} fill="none" stroke="var(--acento)" strokeWidth="14" strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - v)} style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1)' }} />}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">{children}</div>
    </div>
  )
}
const Dato = ({ t, v, s }) => <div className="rounded-3xl bg-tarjeta p-4"><p className="text-sm text-gris">{t}</p><p className="mt-1 text-xl font-bold">{v}</p>{s && <p className="text-sm text-gris">{s}</p>}</div>

export default function Inicio({ ajustes, pesos, hoy, ir, setSemana, abrirAjustes }) {
  const antes = hoy < RETO.inicio, dia = antes ? RETO.inicio : hoy
  const semana = semanaDe(dia), ini = ajustes.pesoInicial
  const ultimo = ordenar(pesos).at(-1), actual = ultimo?.peso ?? ini, perdidos = ini - actual
  const fase2 = hoy > RETO.finFase1, meta = fase2 ? RETO.metaTotal : RETO.metaFase1
  const prox = proximoPesaje(pesos, hoy), faltan = dias(hoy, prox)
  const m = menuDia(ajustes, semana, diaSemana(dia))
  const hora = new Date().getHours()
  const toca = antes ? m.comidas[0] : m.comidas.find((c) => hora < c.hasta)
  const verMenu = () => { setSemana(semana); ir('menu') }
  const desvio = ultimo ? actual - previsto(ultimo.fecha, ini) : 0
  const frase = antes ? `Empiezas en ${dias(hoy, RETO.inicio)} ${dias(hoy, RETO.inicio) === 1 ? 'día' : 'días'}`
    : !ultimo ? 'Registra tu primer pesaje' : desvio > .3 ? `A ${kg(desvio)} kg del ritmo previsto` : desvio < -.5 ? `Vas ${kg(-desvio)} kg por delante de lo previsto` : 'Vas al ritmo previsto'
  return <>
    <Cabecera titulo="Reto 20" sub={<span className="first-letter:uppercase inline-block">{largo(hoy)}</span>}><Redondo n="ajustes" etiqueta="Ajustes" onClick={abrirAjustes} className="bg-tarjeta" /></Cabecera>
    {bajaDemasiado(pesos, ini) && <AvisoRitmo ritmo={bajaDemasiado(pesos, ini)} />}
    <Tarjeta className="text-center">
      <Anillo parte={perdidos / meta}>
        <span className="text-5xl font-bold tracking-tight">{kg(Math.abs(perdidos))}</span>
        <span className="text-gris">{perdidos < 0 ? 'kg de más' : 'kg perdidos'}</span>
      </Anillo>
      <p className="mt-4 font-semibold">{frase}</p>
      <p className="text-sm text-gris">{fase2 ? `Fase 2: hasta ${kg(ini - meta, 0)} kg` : `Fase 1: de ${kg(ini, ini % 1 ? 1 : 0)} a ${kg(ini - meta, ini % 1 ? 1 : 0)} kg antes del 31 de marzo`}</p>
    </Tarjeta>
    <div className="grid grid-cols-2 gap-3">
      <Dato t={fase2 ? 'Te quedan' : 'Quedan para marzo'} v={`${kg(Math.max(0, meta - perdidos))} kg`} s={fase2 ? 'para la meta de 20 kg' : `${kg(Math.max(0, RETO.metaTotal - perdidos))} kg para la meta total`} />
      <Dato t="Semana" v={antes ? 'Aún no empieza' : fase2 ? semana : `${semana} de ${SEMANAS_FASE1}`} s={antes ? 'Lunes 11 de enero' : fase2 ? 'Fase 2' : 'Fase 1'} />
      <button type="button" onClick={() => ir('peso')} className="col-span-2 flex items-center justify-between gap-3 rounded-3xl bg-tarjeta p-4 text-left transition active:scale-[.99]">
        <span><span className="block text-sm text-gris">Próximo pesaje</span><span className="mt-1 block text-xl font-bold first-letter:uppercase">{faltan === 0 ? 'Hoy' : largo(prox)}</span>{faltan > 0 && <span className="text-sm text-gris">{faltan === 1 ? 'Mañana' : `Dentro de ${faltan} días`}</span>}</span><Icono n="der" />
      </button>
    </div>
    <Tarjeta>
      <div className="flex items-center justify-between gap-2"><h2 className="text-xl font-bold">{antes ? 'Tu primer día' : 'Hoy comes'}</h2>{m.entreno ? <span className="flex items-center gap-1.5 rounded-full bg-acento-suave px-3 py-1 text-sm font-semibold text-acento"><Icono n="pesa" t={16} />CrossFit {RETO.horaEntreno.split('-')[0]}</span> : <span className="rounded-full bg-suave px-3 py-1 text-sm font-semibold text-gris">Descanso</span>}</div>
      <ul className="mt-3 divide-y divide-linea">
        {m.comidas.map((c) => <li key={c.tipo}><button type="button" onClick={verMenu} className="flex w-full items-center gap-3 py-3 text-left"><span className="min-w-0 flex-1"><span className={`text-sm ${c === toca ? 'font-semibold text-acento' : 'text-gris'}`}>{c.nombre} · {c.hora}{c === toca && !antes && ' · ahora toca'}</span><span className="block font-semibold">{c.plato.nombre}</span></span><span className="shrink-0 text-sm text-gris">{Math.round(c.nut.kcal)} kcal</span></button></li>)}
      </ul>
      <p className="border-t border-linea pt-3 text-sm text-gris">Total del día: unas {Math.round(m.total.kcal / 10) * 10} kcal y {Math.round(m.total.proteina)} g de proteína</p>
    </Tarjeta>
  </>
}
