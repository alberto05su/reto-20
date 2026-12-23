import { useCallback, useEffect, useRef, useState } from 'react'
import { cargar, guardarAjustes, guardarPeso, borrarPeso } from './lib/db.js'
import { hoy as fechaHoy, semanaDe, SEMANAS_TOTAL } from './lib/fechas.js'
import { Icono } from './ui/Piezas.jsx'
import Inicio from './pantallas/Inicio.jsx'
import Peso from './pantallas/Peso.jsx'
import Menu from './pantallas/Menu.jsx'
import Compra from './pantallas/Compra.jsx'
import Ajustes from './pantallas/Ajustes.jsx'

const PESTANAS = [['inicio', 'Inicio', Inicio], ['peso', 'Peso', Peso], ['menu', 'Menú', Menu], ['compra', 'Compra', Compra]]

export default function App() {
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('inicio')
  const [verAjustes, setVerAjustes] = useState(false)
  const [hoy, setHoy] = useState(fechaHoy)
  const [semana, setSemana] = useState(() => Math.min(SEMANAS_TOTAL, Math.max(1, semanaDe(fechaHoy()))))
  const ultimo = useRef()

  const recargar = useCallback(async () => { const d = await cargar(); ultimo.current = d.ajustes; setDatos(d) }, [])
  useEffect(() => {
    recargar().catch(() => setError('No se pueden abrir tus datos. Si estás en modo privado, abre la app en una ventana normal.'))
    navigator.storage?.persist?.().catch(() => {})
    const f = () => document.hidden || setHoy(fechaHoy())
    document.addEventListener('visibilitychange', f)
    return () => document.removeEventListener('visibilitychange', f)
  }, [recargar])

  const cambiarAjustes = useCallback((fn) => {
    const a = { ...ultimo.current, ...fn(ultimo.current) }
    ultimo.current = a
    setDatos((d) => ({ ...d, ajustes: a }))
    guardarAjustes(a).catch(() => setError('No se ha podido guardar. Puede que el móvil no tenga espacio libre.'))
  }, [])

  const tema = datos?.ajustes.tema ?? 'auto'
  useEffect(() => {
    const m = matchMedia('(prefers-color-scheme: dark)')
    const f = () => {
      const o = tema === 'oscuro' || (tema === 'auto' && (document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : m.matches))
      document.documentElement.dataset.tema = o ? 'oscuro' : 'claro'
      document.querySelector('meta[name=theme-color]').content = o ? '#131211' : '#f6f5f3'
    }
    const o = new MutationObserver(f); o.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    f(); m.addEventListener('change', f); return () => { o.disconnect(); m.removeEventListener('change', f) }
  }, [tema])

  const ir = (t) => { setTab(t); scrollTo(0, 0) }
  const Pantalla = PESTANAS.find(([id]) => id === tab)[2]
  return (
    <div className="mx-auto max-w-lg px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[calc(6.5rem+env(safe-area-inset-bottom))]">
      {error && <p role="alert" className="mb-3 rounded-2xl bg-tinta p-4 text-fondo">{error}</p>}
      {datos && <main key={tab} className="aparece space-y-4">
        <Pantalla {...datos} hoy={hoy} semana={semana} setSemana={setSemana} ir={ir} cambiarAjustes={cambiarAjustes} abrirAjustes={() => setVerAjustes(true)}
          guardarPeso={async (p, ant) => { await guardarPeso(p, ant); await recargar() }} borrarPeso={async (f) => { await borrarPeso(f); await recargar() }} />
      </main>}
      {verAjustes && <Ajustes {...datos} cambiarAjustes={cambiarAjustes} recargar={recargar} cerrar={() => setVerAjustes(false)} />}
      <nav aria-label="Secciones" className="fixed inset-x-0 bottom-0 z-10 border-t border-linea bg-tarjeta pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto grid max-w-lg grid-cols-4">
          {PESTANAS.map(([id, nombre]) => (
            <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => ir(id)} className={`flex h-16 flex-col items-center justify-center gap-0.5 text-xs font-semibold transition ${tab === id ? 'text-acento' : 'text-gris'}`}>
              <span className={`rounded-full px-4 py-1 transition ${tab === id ? 'bg-acento-suave' : ''}`}><Icono n={id} /></span>{nombre}
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
