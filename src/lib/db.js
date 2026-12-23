import { openDB } from 'idb'
import { RETO } from '../config.js'

export const AJUSTES = {
  pesoInicial: RETO.pesoInicial, diasEntreno: RETO.diasEntreno, tema: 'auto',
  entrenoSemana: {}, cambios: {}, productos: {}, cantidades: {}, marcados: {},
}
const db = typeof indexedDB === 'undefined' ? null : openDB('reto-20', 1, {
  upgrade(d) { d.createObjectStore('pesos', { keyPath: 'fecha' }); d.createObjectStore('ajustes') },
})
export async function cargar() {
  const d = await db
  return { ajustes: { ...AJUSTES, ...(await d.get('ajustes', 'todo')) }, pesos: await d.getAll('pesos') }
}
export const guardarAjustes = async (a) => (await db).put('ajustes', a, 'todo')
export const borrarPeso = async (f) => (await db).delete('pesos', f)
export async function guardarPeso(p, anterior) {
  const t = (await db).transaction('pesos', 'readwrite')
  if (anterior && anterior !== p.fecha) t.store.delete(anterior)
  t.store.put(p); await t.done
}

const aTexto = (b) => new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => mal(r.error); r.readAsDataURL(b) })
function aBlob(u) {
  const [cab, datos] = u.split(','), s = atob(datos), b = new Uint8Array(s.length)
  for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i)
  return new Blob([b], { type: cab.match(/^data:(image\/(?:jpeg|png|webp));/)?.[1] ?? 'image/jpeg' })
}
export async function crearCopia() {
  const { ajustes, pesos } = await cargar()
  const lista = await Promise.all(pesos.map(async (p) => ({ ...p, foto: p.foto ? await aTexto(p.foto) : null })))
  return new Blob([JSON.stringify({ app: 'reto-20', version: 1, creada: new Date().toISOString(), ajustes, pesos: lista })], { type: 'application/json' })
}
/** Comprueba la copia entera antes de tocar nada. */
export async function leerCopia(archivo) {
  let c
  try { c = JSON.parse(await archivo.text()) } catch { throw new Error('Este archivo no es una copia de Reto 20.') }
  if (c?.app !== 'reto-20' || !Array.isArray(c.pesos) || typeof c.ajustes !== 'object' || !c.ajustes) throw new Error('Este archivo no es una copia de Reto 20.')
  const pesos = c.pesos.map((p) => {
    if (!/^\d{4}-\d\d-\d\d$/.test(p.fecha) || !(p.peso > 30 && p.peso < 300)) throw new Error('La copia está dañada: hay un registro de peso no válido.')
    return { fecha: p.fecha, peso: p.peso, foto: p.foto ? aBlob(p.foto) : null }
  })
  const ajustes = Object.fromEntries(Object.keys(AJUSTES).map((k) => [k, typeof c.ajustes[k] === typeof AJUSTES[k] && c.ajustes[k] ? c.ajustes[k] : AJUSTES[k]]))
  return { ajustes, pesos, creada: c.creada }
}
export async function restaurar({ ajustes, pesos }) {
  const t = (await db).transaction(['pesos', 'ajustes'], 'readwrite')
  t.objectStore('pesos').clear(); pesos.forEach((p) => t.objectStore('pesos').put(p))
  t.objectStore('ajustes').put(ajustes, 'todo'); await t.done
}
