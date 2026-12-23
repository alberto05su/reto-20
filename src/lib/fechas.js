import { RETO } from '../config.js'
const DIA = 86400000
const num = (f) => { const [a, m, d] = f.split('-').map(Number); return Date.UTC(a, m - 1, d) }
export const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
export const dias = (a, b) => Math.round((num(b) - num(a)) / DIA)
export const sumar = (f, n) => new Date(num(f) + n * DIA).toISOString().slice(0, 10)
export const diaSemana = (f) => (new Date(num(f)).getUTCDay() + 6) % 7
export const formato = (f, o = { day: 'numeric', month: 'short' }) => new Intl.DateTimeFormat('es-ES', { ...o, timeZone: 'UTC' }).format(num(f))
export const largo = (f) => formato(f, { weekday: 'long', day: 'numeric', month: 'long' })
export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
export const semanaDe = (f) => Math.floor(dias(RETO.inicio, f) / 7) + 1 // 0 o menos: aún no ha empezado
export const lunesDe = (s) => sumar(RETO.inicio, (s - 1) * 7)
export const SEMANAS_FASE1 = semanaDe(RETO.finFase1)
export const SEMANAS_TOTAL = semanaDe(RETO.finFase2)
