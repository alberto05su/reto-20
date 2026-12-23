import PRODUCTOS from '../datos/productos.json' with { type: 'json' }
import PLATOS from '../datos/platos.json' with { type: 'json' }
import MENU from '../datos/menu.json' with { type: 'json' }
import { COMIDAS } from '../config.js'

export { PLATOS }
export const platoPorId = Object.fromEntries(PLATOS.map((p) => [p.id, p]))
export const producto = (id, a) => ({ id, ...PRODUCTOS[id], ...a.productos[id] })
export const esEntreno = (a, semana, dia) => (a.entrenoSemana[semana] ?? a.diasEntreno).includes(dia)
export const claveCambio = (s, d, t) => `${s}-${d}-${t}`

/** Plato de una semana (1…), día (0-6) y tipo de comida, con los cambios del usuario. */
export function plato(a, semana, dia, tipo) {
  const base = MENU[(((semana - 1) % MENU.length) + MENU.length) % MENU.length][dia][tipo]
  return platoPorId[a.cambios[claveCambio(semana, dia, tipo)]] ?? platoPorId[base]
}
export const ingredientes = (p, entreno) => [
  ...p.ingredientes, ...(entreno ? p.extraEntreno.map((i) => ({ ...i, extra: true })) : []),
]
export function nutricion(lista) {
  const t = { kcal: 0, proteina: 0, hidratos: 0, grasa: 0, fibra: 0 }
  for (const { p, g } of lista) for (const k in t) t[k] += PRODUCTOS[p].por100g[k] * g / 100
  return t
}
export const menuDia = (a, semana, dia) => {
  const entreno = esEntreno(a, semana, dia)
  const comidas = COMIDAS.map((c) => { const p = plato(a, semana, dia, c.tipo); const ing = ingredientes(p, entreno); return { ...c, plato: p, ing, nut: nutricion(ing) } })
  return { entreno, comidas, total: nutricion(comidas.flatMap((c) => c.ing)) }
}

const n = (x) => x.toLocaleString('es-ES', { maximumFractionDigits: 1 })
export function cantidad(id, g) {
  const p = PRODUCTOS[id]
  if (p.gramosUnidad) {
    const u = g / p.gramosUnidad, m = Math.round(u * 2) / 2
    const plural = m > 1 ? (/[aeiou]$/.test(p.unidad) ? 's' : p.unidad === 'limón' ? '' : 'es') : ''
    const nombre = p.unidad === 'limón' && m > 1 ? 'limones' : p.unidad + plural
    return `${m === 0.5 ? '½' : m % 1 ? `${Math.floor(m)} ½` : m} ${nombre} (${Math.round(g)} g)`
  }
  if (id === 'aceite' || id === 'miel') return `${n(g)} g (${n(Math.round(g / 5 * 2) / 2)} cdta.)`
  if (id === 'leche' || id === 'soja') return `${n(g)} ml`
  if (['curry', 'pimenton', 'oregano'].includes(id)) return `${n(g)} g (una pizca)`
  return g >= 1000 ? `${n(g / 1000)} kg` : `${n(g)} g`
}

function necesidades(a, semana) {
  const t = {}
  for (let d = 0; d < 7; d++) for (const c of menuDia(a, semana, d).comidas) for (const { p, g } of c.ing) t[p] = (t[p] ?? 0) + g
  return t
}
const envases = (g, cont) => Math.max(0, Math.ceil(g / cont - 0.02))

/** Compra de una semana. Lo que dura o se congela arrastra el sobrante desde la semana 1. */
export function compra(a, semana) {
  const antes = {}
  for (let s = 1; s < semana; s++) for (const [p, g] of Object.entries(necesidades(a, s))) antes[p] = (antes[p] ?? 0) + g
  const manual = a.cantidades[semana] ?? {}
  return Object.entries(necesidades(a, semana)).map(([id, g]) => {
    const p = producto(id, a), previo = antes[id] ?? 0
    const calculado = p.dura ? envases(previo + g, p.contenido) - envases(previo, p.contenido) : Math.max(1, envases(g, p.contenido))
    return { ...p, necesario: g, calculado, uds: manual[id] ?? calculado, comprado: !!a.marcados[semana]?.[id] }
  })
}
export const costeUsado = (lista) => lista.reduce((t, i) => t + (i.precio ?? 0) * i.necesario / i.contenido, 0)
export const euros = (x) => x.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })
