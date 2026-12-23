import { extraerPeso } from './leerPeso.js'

async function aLienzo(archivo, max, contraste) {
  const url = URL.createObjectURL(archivo)
  try {
    const img = new Image(); img.src = url; await img.decode()
    const e = contraste ? max / Math.max(img.width, img.height) : Math.min(1, max / Math.max(img.width, img.height))
    const c = document.createElement('canvas'); c.width = Math.round(img.width * e); c.height = Math.round(img.height * e)
    const x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height)
    if (contraste) {
      const d = x.getImageData(0, 0, c.width, c.height), p = d.data, h = new Uint32Array(256)
      for (let i = 0; i < p.length; i += 4) { const g = Math.round(p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11); p[i] = g; h[g]++ }
      const corte = c.width * c.height * .02; let lo = 0, hi = 255, s = 0
      while (lo < 255 && (s += h[lo]) < corte) lo++
      s = 0; while (hi > lo + 1 && (s += h[hi]) < corte) hi--
      for (let i = 0; i < p.length; i += 4) p[i] = p[i + 1] = p[i + 2] = Math.max(0, Math.min(255, (p[i] - lo) * 255 / (hi - lo)))
      x.putImageData(d, 0, 0)
    }
    return c
  } finally { URL.revokeObjectURL(url) }
}
/** Reduce la foto para que no ocupe demasiado en el móvil. */
export async function reducir(archivo) {
  const c = await aLienzo(archivo, 1400, false)
  return new Promise((ok, mal) => c.toBlob((b) => b ? ok(b) : mal(new Error('foto')), 'image/jpeg', 0.82))
}
/** Lee el ticket dentro del propio móvil. La foto no sale del dispositivo. */
export const leerTicket = (archivo, referencia) => Promise.race([
  leer(archivo, referencia), new Promise((_, mal) => setTimeout(() => mal(new Error('tiempo')), 60000)),
])
async function leer(archivo, referencia) {
  const [{ createWorker }, lienzo] = await Promise.all([import('tesseract.js'), aLienzo(archivo, 1800, true)])
  const base = new URL('./ocr/', document.baseURI).href
  const w = await createWorker('eng', 1, { workerPath: base + 'worker.min.js', corePath: base, langPath: base.replace(/\/$/, ''), workerBlobURL: false })
  try {
    for (const modo of ['6', '11']) {
      await w.setParameters({ tessedit_pageseg_mode: modo })
      const v = extraerPeso((await w.recognize(lienzo)).data.text, referencia)
      if (v) return v
    }
    return null
  } finally { await w.terminate() }
}
