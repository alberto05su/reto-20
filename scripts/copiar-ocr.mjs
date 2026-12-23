// Copia los archivos del lector de texto (OCR) para que todo se ejecute en el móvil, sin servidores externos.
import { cpSync, mkdirSync } from 'node:fs'
mkdirSync('public/ocr', { recursive: true })
cpSync('node_modules/tesseract.js/dist/worker.min.js', 'public/ocr/worker.min.js')
for (const v of ['', 'simd-', 'relaxedsimd-'])
  cpSync(`node_modules/tesseract.js-core/tesseract-core-${v}lstm.wasm.js`, `public/ocr/tesseract-core-${v}lstm.wasm.js`)
cpSync('node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz', 'public/ocr/eng.traineddata.gz')
