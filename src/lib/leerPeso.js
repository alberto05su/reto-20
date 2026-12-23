/** Busca el peso más probable en el texto de un ticket de báscula. Devuelve número o null. */
export function extraerPeso(texto, referencia) {
  const lineas = texto.split('\n')
  const c = []
  lineas.forEach((l, i) => {
    const limpia = l.replace(/(\d)\s*[.,;:]\s*(\d)/g, '$1.$2')
    for (const m of limpia.matchAll(/(?<![\d.\/])(\d{2,3})(?:\.(\d{1,2}))?(?![\d.\/])/g)) {
      const v = Number(m[0])
      if (v < 40 || v > 200) continue
      const resto = limpia.slice(m.index + m[0].length)
      const tieneKg = /^\s*k[g9q]/i.test(resto)
      const pideKg = /peso|weight/i.test(limpia) || /^\W*peso\W*$/i.test(lineas[i - 1] ?? '')
      if (!m[2] && !tieneKg && !pideKg) continue
      let p = (m[2] ? 2 : 0) + (tieneKg ? 4 : 0) + (pideKg ? 4 : 0)
      if (/ideal|grasa|fat|masa|magra|agua|imc|bmi|altura|talla|height|m[ií]n|m[aá]x|entre|recomend/i.test(limpia)) p -= 6
      if (/^\s*(cm|%|€|eur|mm)/i.test(resto)) p -= 8
      if (referencia) p -= Math.abs(v - referencia) / 5
      c.push({ v, p })
    }
  })
  c.sort((a, b) => b.p - a.p)
  return c.length && c[0].p > 0 ? c[0].v : null
}
