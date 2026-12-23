import { useEffect, useRef } from 'react'

const TRAZOS = {
  inicio: 'M3 11.5 12 4l9 7.500M5.500 10v10h13V10', peso: 'M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM7.500 12a4.500 4.500 0 0 1 9 0zM12 12l1.500-2.300',
  menu: 'M7 3v7a2.500 2.500 0 0 0 5 0V3M9.500 12.500V21M17 21v-7h-2.500c0-5 .500-9 2.500-11z', compra: 'M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0',
  ajustes: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', abajo: 'm6 9 6 6 6-6', izq: 'm14.500 6-6 6 6 6', der: 'm9.500 6 6 6-6 6', cerrar: 'M6 6l12 12M18 6 6 18',
  cambiar: 'M4 9h14l-4-4M20 15H6l4 4', camara: 'M4 8h4l1.500-2.500h5L16 8h4v11H4zM12 16.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6', foto: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4',
  mas: 'M12 5v14M5 12h14', menos: 'M5 12h14', ok: 'm5 12.500 4.500 4.500L19 7.500', aviso: 'M12 4 2.500 20h19zM12 10v4.500M12 17.300v.2', fuera: 'M9 5H5v14h14v-4M13 5h6v6M19 5l-8 8', editar: 'M5 19h3L19 8l-3-3L5 16z',
  pesa: 'M7 7v10M4 9.500v5M17 7v10M20 9.500v5M7 12h10', borrar: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
}
export const Icono = ({ n, t = 22, ...r }) => (
  <svg width={t} height={t} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0" {...r}><path d={TRAZOS[n]} /></svg>
)
export const Tarjeta = ({ className = '', ...r }) => <section className={`rounded-3xl bg-tarjeta p-5 ${className}`} {...r} />
export const Boton = ({ tipo = 'principal', className = '', ...r }) => (
  <button type="button" className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-4 font-semibold transition active:scale-[.98] disabled:opacity-40 ${tipo === 'principal' ? 'bg-acento text-sobre' : 'bg-suave text-tinta'} ${className}`} {...r} />
)
export const Redondo = ({ n, etiqueta, className = '', ...r }) => (
  <button type="button" aria-label={etiqueta} className={`grid size-11 shrink-0 place-items-center rounded-full transition active:scale-95 disabled:opacity-30 ${className || 'bg-suave'}`} {...r}><Icono n={n} t={20} /></button>
)
export const Campo = ({ etiqueta, ayuda, ...r }) => (
  <label className="block text-sm font-medium text-gris">{etiqueta}
    <input className="mt-1.5 block h-12 w-full min-w-0 appearance-none rounded-2xl bg-suave px-4 text-tinta" {...r} />
    {ayuda && <span className="mt-1 block font-normal">{ayuda}</span>}
  </label>
)
export function Hoja({ titulo, cerrar, children }) {
  const ref = useRef()
  useEffect(() => { const d = ref.current; if (!d.open) d.showModal(); document.documentElement.style.overflow = 'hidden'; return () => { document.documentElement.style.overflow = '' } }, [])
  return (
    <dialog ref={ref} aria-label={titulo} onCancel={(e) => { e.preventDefault(); cerrar() }} onClick={(e) => e.target === ref.current && cerrar()}>
      <div className="p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-xl font-bold text-balance">{titulo}</h2><Redondo n="cerrar" etiqueta="Cerrar" onClick={cerrar} /></div>
        {children}
      </div>
    </dialog>
  )
}
export const Dias = ({ valor, cambiar, etiqueta }) => (
  <div role="group" aria-label={etiqueta} className="grid grid-cols-7 gap-1.5">
    {['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'].map((d, i) => {
      const si = valor.includes(i)
      return <button type="button" key={d} aria-label={d} aria-pressed={si} onClick={() => cambiar(si ? valor.filter((x) => x !== i) : [...valor, i].sort())}
        className={`h-11 rounded-2xl font-semibold transition ${si ? 'bg-acento text-sobre' : 'bg-suave text-gris'}`}>{'LMXJVSD'[i]}</button>
    })}
  </div>
)
export const Cabecera = ({ titulo, sub, children }) => (
  <header className="flex items-center justify-between gap-3 pt-2 pb-1"><div className="min-w-0"><h1 className="text-3xl font-bold tracking-tight">{titulo}</h1>{sub && <p className="mt-0.5 text-gris">{sub}</p>}</div>{children}</header>
)
export const Paso = ({ valor, menos, mas, children }) => (
  <div className="flex items-center justify-between gap-2"><Redondo n="izq" etiqueta="Semana anterior" onClick={menos} disabled={!menos} className="bg-tarjeta" /><p className="text-center"><b className="font-semibold">{valor}</b><span className="block text-sm text-gris">{children}</span></p><Redondo n="der" etiqueta="Semana siguiente" onClick={mas} disabled={!mas} className="bg-tarjeta" /></div>
)
