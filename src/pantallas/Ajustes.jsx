import { useState } from 'react'
import { crearCopia, leerCopia, restaurar } from '../lib/db.js'
import { formato, hoy } from '../lib/fechas.js'
import { Boton, Campo, Dias, Hoja } from '../ui/Piezas.jsx'

export default function Ajustes({ ajustes, pesos, cambiarAjustes, recargar, cerrar }) {
  const [msg, setMsg] = useState(''), [copia, setCopia] = useState(null)
  const [ini, setIni] = useState(String(ajustes.pesoInicial).replace('.', ','))
  const exportar = async () => {
    try {
      const f = new File([await crearCopia()], `reto-20-copia-${hoy()}.json`, { type: 'application/json' })
      if (window.claude?.use) {
        const d = await window.claude.use('downloads')
        if (!d) return setMsg('Aquí no se puede guardar la copia. Abre la app desde claude.ai con tu cuenta.')
        await d.save({ filename: f.name, data: f }); return setMsg('Copia guardada.')
      }
      if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) {
        try { await navigator.share({ files: [f] }); setMsg('Copia creada. Guárdala en Archivos o en tu nube.'); return } catch (e) { if (e.name === 'AbortError') return }
      }
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 10000); setMsg('Copia descargada.')
    } catch (e) { setMsg(e?.code === 'declined' ? 'No se ha guardado la copia.' : e?.code ? 'Aquí no se puede guardar la copia. Abre la app en claude.ai desde un navegador e inténtalo allí.' : 'No se ha podido crear la copia.') }
  }
  const abrir = async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return
    try { setCopia(await leerCopia(f)); setMsg('') } catch (x) { setCopia(null); setMsg(x.message) }
  }
  return <Hoja titulo="Ajustes" cerrar={cerrar}><div className="space-y-7">
    <section><h3 className="mb-2 font-semibold">Días de CrossFit</h3><Dias etiqueta="Días de CrossFit" valor={ajustes.diasEntreno} cambiar={(d) => cambiarAjustes(() => ({ diasEntreno: d }))} /><p className="mt-2 text-sm text-gris">Se aplican a todas las semanas. En el menú puedes cambiar un día suelto.</p></section>
    <Campo etiqueta="Peso al empezar (kg)" inputMode="decimal" value={ini} onChange={(e) => { setIni(e.target.value); const v = Number(e.target.value.replace(',', '.')); if (v >= 40 && v <= 250) cambiarAjustes(() => ({ pesoInicial: v })) }} ayuda="Ajústalo si el ticket del primer día marca otra cosa." />
    <section><h3 className="mb-2 font-semibold">Aspecto</h3><div role="group" aria-label="Aspecto" className="grid grid-cols-3 gap-1 rounded-2xl bg-suave p-1">{[['auto', 'Automático'], ['claro', 'Claro'], ['oscuro', 'Oscuro']].map(([v, t]) => <button key={v} type="button" aria-pressed={ajustes.tema === v} onClick={() => cambiarAjustes(() => ({ tema: v }))} className={`h-11 rounded-xl text-sm font-semibold transition ${ajustes.tema === v ? 'bg-tarjeta' : 'text-gris'}`}>{t}</button>)}</div></section>
    <section><h3 className="font-semibold">Copia de seguridad</h3><p className="mt-1 mb-3 text-sm text-gris">Tus datos y fotos solo están en este dispositivo. Guarda una copia de vez en cuando: si borras los datos del navegador, se pierden.</p>
      <div className="grid grid-cols-2 gap-3"><Boton tipo="suave" onClick={exportar}>Exportar</Boton><label className="flex min-h-12 cursor-pointer items-center justify-center rounded-2xl bg-suave font-semibold focus-within:outline-2 focus-within:outline-acento">Importar<input type="file" accept="application/json,.json" className="sr-only" aria-label="Importar copia" onChange={abrir} /></label></div>
      {copia && <div className="mt-3 rounded-2xl bg-suave p-4"><p className="font-semibold">¿Sustituir tus datos por esta copia?</p><p className="mt-1 text-sm text-gris">La copia{copia.creada && ` es del ${formato(copia.creada.slice(0, 10), { day: 'numeric', month: 'long', year: 'numeric' })} y`} tiene {copia.pesos.length} {copia.pesos.length === 1 ? 'pesaje' : 'pesajes'}. Ahora tienes {pesos.length}, que se borrarán.</p><div className="mt-3 grid grid-cols-2 gap-3"><button type="button" className="min-h-12 font-semibold" onClick={() => setCopia(null)}>Cancelar</button><Boton onClick={async () => { try { await restaurar(copia); setIni(String(copia.ajustes.pesoInicial).replace('.', ',')); setCopia(null); await recargar(); setMsg('Copia restaurada.') } catch { setMsg('No se ha podido restaurar. Tus datos siguen como estaban.') } }}>Sustituir</Boton></div></div>}
      <p role="status" className="mt-3 text-sm font-semibold empty:hidden">{msg}</p></section>
    <p className="text-sm text-gris">Este plan es orientativo y no sustituye a un médico o dietista. Si te mareas, estás muy cansado o te encuentras mal, para y consúltalo.</p>
  </div></Hoja>
}
