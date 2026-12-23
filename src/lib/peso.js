import { RETO } from '../config.js'
import { dias, sumar, diaSemana } from './fechas.js'
export const kg = (n, d = 1) => n.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d })
export const ordenar = (p) => [...p].sort((a, b) => a.fecha.localeCompare(b.fecha))

/** Peso previsto en una fecha: línea recta en cada fase. */
export function previsto(fecha, inicial) {
  const { inicio, finFase1, finFase2, metaFase1, metaTotal } = RETO
  if (fecha <= inicio) return inicial
  if (fecha <= finFase1) return inicial - metaFase1 * dias(inicio, fecha) / dias(inicio, finFase1)
  const t = Math.min(1, dias(finFase1, fecha) / dias(finFase1, finFase2))
  return inicial - metaFase1 - (metaTotal - metaFase1) * t
}

/** Ritmo en kg/semana respecto al registro más reciente con al menos `min` días de diferencia. */
function ritmo(lista, min) {
  const u = lista.at(-1)
  const a = lista.findLast((p) => dias(p.fecha, u.fecha) >= min)
  return a ? (a.peso - u.peso) / (dias(a.fecha, u.fecha) / 7) : null
}
/** Aviso solo si se pierde más de 1 kg/semana durante unas dos semanas y también en la última. */
export function bajaDemasiado(pesos, inicial) {
  const l = ordenar(pesos)
  if (!l.length) return null
  if (l[0].fecha > RETO.inicio) l.unshift({ fecha: RETO.inicio, peso: inicial })
  const dos = ritmo(l, 13), una = ritmo(l, 6)
  return dos !== null && dos > 1.0001 && una > 1.0001 ? dos : null
}
/** Próximo lunes en el que toca pesarse. */
export function proximoPesaje(pesos, hoy) {
  if (hoy <= RETO.inicio) return pesos.some((p) => p.fecha === RETO.inicio) ? sumar(RETO.inicio, 7) : RETO.inicio
  const lunes = sumar(hoy, -diaSemana(hoy))
  return pesos.some((p) => p.fecha >= lunes) ? sumar(lunes, 7) : hoy
}
