import { useEffect, useMemo, useRef, useState } from 'react'
import { formato, largo } from '../lib/fechas.js'
import { bajaDemasiado, kg, ordenar } from '../lib/peso.js'
import { leerTicket, reducir } from '../lib/ocr.js'
import Grafica from '../ui/Grafica.jsx'
import { Boton, Cabecera, Campo, Hoja, Icono, Tarjeta } from '../ui/Piezas.jsx'

export const AvisoRitmo = ({ ritmo }) => (
  <section role="alert" className="flex gap-3 rounded-3xl bg-tinta p-5 text-fondo"><Icono n="aviso" /><div><h2 className="font-bold">Estás bajando demasiado rápido</h2><p className="mt-1 text-sm">En las dos últimas semanas pierdes {kg(ritmo)} kg por semana. Por encima de 1 kg sueles perder también músculo. Come algo más, sobre todo los días de CrossFit. Si sigue así o te notas cansado, consulta con tu médico.</p></div></section>
)
function Foto({ blob, ...r }) {
  const [url, setUrl] = useState()
  useEffect(() => { const u = URL.createObjectURL(blob); setUrl(u); return () => URL.revokeObjectURL(u) }, [blob])
  return url ? <img src={url} {...r} /> : null
}
const aNumero = (t) => /^\d{2,3}([.,]\d{1,2})?$/.test(t.trim()) ? Number(t.replace(',', '.')) : NaN

function Registro({ previo, pesos, hoy, inicial, guardar, borrar, cerrar }) {
  const [fecha, setFecha] = useState(previo?.fecha ?? hoy)
  const [texto, setTexto] = useState(previo ? String(previo.peso).replace('.', ',') : '')
  const [foto, setFoto] = useState(previo?.foto ?? null)
  const [estado, setEstado] = useState(''), [error, setError] = useState(''), [quitar, setQuitar] = useState(false), [ocupado, setOcupado] = useState(false)
  const turno = useRef(0)
  const anterior = ordenar(pesos).filter((p) => p.fecha < fecha).at(-1)?.peso ?? inicial
  const peso = aNumero(texto), valido = peso >= 40 && peso <= 250
  const existe = pesos.some((p) => p.fecha === fecha && p.fecha !== previo?.fecha)
  const elegir = async (e) => {
    const f = e.target.files[0]; e.target.value = ''
    if (!f) return
    const mio = ++turno.current
    setError(''); setEstado('leyendo')
    let r
    try { r = await reducir(f); if (mio !== turno.current) return; setFoto(r) } catch { setEstado(''); setError('No se puede abrir esa foto. Prueba con otra en JPG o PNG.'); return }
    try {
      const v = await leerTicket(f, anterior)
      if (mio !== turno.current) return
      if (v) { setTexto(String(v).replace('.', ',')); setEstado('leido') } else setEstado('nada')
    } catch { if (mio === turno.current) setEstado('nada') }
  }
  const enviar = async (e) => {
    e.preventDefault(); if (!valido || !fecha || ocupado) return
    setOcupado(true)
    try { await guardar({ fecha, peso, foto }, previo?.fecha); cerrar() } catch { setOcupado(false); setError('No se ha podido guardar. Puede que el móvil no tenga espacio libre.') }
  }
  return (
    <Hoja titulo={previo ? 'Editar pesaje' : 'Nuevo pesaje'} cerrar={cerrar}>
      <form onSubmit={enviar} className="space-y-4">
        {foto && <Foto blob={foto} alt="Foto del ticket" className="max-h-64 w-full rounded-2xl bg-suave object-contain" />}
        <div className="grid grid-cols-2 gap-3">
          {[['camara', 'Hacer foto', { capture: 'environment' }], ['foto', 'Galería', {}]].map(([i, t, p]) => (
            <label key={t} className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-suave font-semibold focus-within:outline-2 focus-within:outline-acento"><Icono n={i} />{t}<input type="file" accept="image/*" className="sr-only" aria-label={`${t} del ticket`} onChange={elegir} {...p} /></label>
          ))}
        </div>
        <p role="status" className="text-sm text-gris empty:hidden">{{ leyendo: 'Leyendo el peso de la foto…', leido: `He leído ${texto} kg. Compáralo con el ticket y corrígelo si no coincide.`, nada: 'No he podido leer el peso. Escríbelo tú, la foto se guarda igual.' }[estado]}</p>
        <div className="grid grid-cols-2 gap-3">
          <Campo etiqueta="Peso (kg)" inputMode="decimal" autoComplete="off" placeholder="98,6" value={texto} onChange={(e) => { setTexto(e.target.value); if (estado !== 'leyendo') setEstado(''); else { turno.current++; setEstado('') } }} />
          <Campo etiqueta="Fecha" type="date" max={hoy} value={fecha} required onChange={(e) => setFecha(e.target.value)} />
        </div>
        {valido && Math.abs(peso - anterior) >= 4 && <p className="text-sm font-medium">Son {kg(Math.abs(peso - anterior))} kg de diferencia con tu peso anterior. Comprueba que esté bien.</p>}
        {existe && <p className="text-sm font-medium">Ya tienes un pesaje ese día. Si guardas, se sustituye.</p>}
        {error && <p role="alert" className="text-sm font-semibold">{error}</p>}
        <Boton type="submit" className="w-full" disabled={!valido || !fecha || estado === 'leyendo' || ocupado}>{valido ? `Confirmar ${kg(peso, texto.trim().match(/[.,]\d\d$/) ? 2 : 1)} kg` : 'Escribe tu peso'}</Boton>
        {previo && (quitar ? <div className="grid grid-cols-2 gap-3"><Boton tipo="suave" onClick={() => setQuitar(false)}>No borrar</Boton><Boton onClick={async () => { await borrar(previo.fecha); cerrar() }}>Sí, borrar</Boton></div> : <Boton tipo="suave" className="w-full" onClick={() => setQuitar(true)}><Icono n="borrar" />Borrar pesaje</Boton>)}
      </form>
    </Hoja>
  )
}

export default function Peso({ pesos, ajustes, hoy, guardarPeso, borrarPeso }) {
  const lista = useMemo(() => ordenar(pesos), [pesos])
  const [abierto, setAbierto] = useState(null), [ver, setVer] = useState(null)
  const rapido = bajaDemasiado(lista, ajustes.pesoInicial)
  return <>
    <Cabecera titulo="Peso" sub="Una vez por semana, misma hora y misma báscula" />
    {rapido && <AvisoRitmo ritmo={rapido} />}
    <Tarjeta><Grafica pesos={lista} inicial={ajustes.pesoInicial} hoy={hoy} /></Tarjeta>
    <Boton className="w-full" onClick={() => setAbierto({})}><Icono n="mas" />Registrar peso</Boton>
    {lista.length > 0 && <Tarjeta><h2 className="text-xl font-bold">Historial</h2>
      <ul className="mt-2 divide-y divide-linea">{[...lista].reverse().map((p, i, l) => {
        const dif = p.peso - (l[i + 1]?.peso ?? ajustes.pesoInicial)
        return <li key={p.fecha} className="flex items-center gap-3 py-3">
          {p.foto ? <button type="button" aria-label={`Ver ticket del ${formato(p.fecha)}`} onClick={() => setVer(p)}><Foto blob={p.foto} alt="" className="size-14 rounded-2xl bg-suave object-cover" /></button> : <span className="grid size-14 place-items-center rounded-2xl bg-suave text-gris"><Icono n="peso" /></span>}
          <span className="min-w-0 flex-1"><b className="block text-lg">{kg(p.peso, Number.isInteger(+(p.peso * 10).toFixed(4)) ? 1 : 2)} kg</b><span className="text-sm text-gris">{formato(p.fecha, { day: 'numeric', month: 'short', year: 'numeric' })}{Math.abs(dif) >= .05 && ` · ${dif > 0 ? '+' : '−'}${kg(Math.abs(dif))} kg`}</span></span>
          <button type="button" aria-label={`Editar pesaje del ${formato(p.fecha)}`} onClick={() => setAbierto(p)} className="grid size-11 place-items-center text-gris"><Icono n="editar" /></button>
        </li>
      })}</ul></Tarjeta>}
    {abierto && <Registro previo={abierto.fecha ? abierto : null} pesos={lista} hoy={hoy} inicial={ajustes.pesoInicial} guardar={guardarPeso} borrar={borrarPeso} cerrar={() => setAbierto(null)} />}
    {ver && <Hoja titulo={`Ticket del ${largo(ver.fecha)}`} cerrar={() => setVer(null)}><Foto blob={ver.foto} alt={`Ticket: ${kg(ver.peso)} kg`} className="max-h-[70dvh] w-full rounded-2xl object-contain" /></Hoja>}
  </>
}
