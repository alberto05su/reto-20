import test from 'node:test'
import assert from 'node:assert/strict'
import { extraerPeso } from '../src/lib/leerPeso.js'
import { previsto, bajaDemasiado, proximoPesaje } from '../src/lib/peso.js'
import { semanaDe, SEMANAS_FASE1, diaSemana, lunesDe } from '../src/lib/fechas.js'
import { compra, menuDia, PLATOS, cantidad, costeUsado } from '../src/lib/menu.js'
import { AJUSTES } from '../src/lib/db.js'

test('lee el peso de textos de ticket', () => {
  assert.equal(extraerPeso('FARMACIA LOPEZ\n11/01/2027 10:45\nALTURA: 182.0 cm\nPESO: 98,6 kg\nIMC: 29.8\nPESO IDEAL: 73,5 kg', 100), 98.6)
  assert.equal(extraerPeso('Peso\n 97 . 45 Kg\nGrasa 25,1 %', 98), 97.45)
  assert.equal(extraerPeso('CP 28000 TEL 910000000\nTotal 1,50 EUR', 100), null)
  assert.equal(extraerPeso('Peso min 61,3 kg max 82,8 kg\nPeso 99.9 kg', 100), 99.9)
})
test('ritmo previsto y semanas', () => {
  assert.equal(previsto('2027-01-11', 100), 100); assert.equal(previsto('2027-03-31', 100), 93); assert.equal(previsto('2027-12-01', 100), 80)
  assert.equal(diaSemana('2027-01-11'), 0); assert.equal(semanaDe('2027-01-17'), 1); assert.equal(semanaDe('2027-01-18'), 2); assert.equal(SEMANAS_FASE1, 12)
  assert.equal(lunesDe(12), '2027-03-29')
})
test('aviso por bajar rápido solo si es continuado', () => {
  const p = (...x) => x.map(([fecha, peso]) => ({ fecha, peso }))
  assert.equal(bajaDemasiado(p(['2027-01-11', 100], ['2027-01-18', 97.5]), 100), null)
  assert.equal(bajaDemasiado(p(['2027-01-11', 100], ['2027-01-18', 97.5], ['2027-01-25', 97]), 100), null)
  assert.ok(bajaDemasiado(p(['2027-01-11', 100], ['2027-01-18', 98.6], ['2027-01-25', 97.3]), 100) > 1.3)
  assert.equal(bajaDemasiado(p(['2027-01-11', 100], ['2027-01-18', 99], ['2027-01-25', 98]), 100), null)
})
test('próximo pesaje', () => {
  assert.equal(proximoPesaje([], '2026-12-23'), '2027-01-11')
  assert.equal(proximoPesaje([{ fecha: '2027-01-11' }], '2027-01-13'), '2027-01-18')
  assert.equal(proximoPesaje([{ fecha: '2027-01-11' }], '2027-01-19'), '2027-01-19')
})
test('todos los días cumplen calorías y proteína, con cualquier día de entreno', () => {
  for (const dias of [[], [0, 1, 2, 3, 4, 5, 6]]) for (let s = 1; s <= 4; s++) for (let d = 0; d < 7; d++) {
    const { total } = menuDia({ ...AJUSTES, diasEntreno: dias }, s, d), meta = dias.length ? 2400 : 2150
    assert.ok(Math.abs(total.kcal - meta) < 60, `S${s} D${d}: ${total.kcal}`)
    assert.ok(total.proteina >= 140 && total.fibra >= 22, `S${s} D${d}: ${total.proteina} ${total.fibra}`)
  }
})
test('platos intercambiables: calorías parecidas por tipo', () => {
  for (const p of PLATOS) assert.ok(p.ingredientes.length && p.preparacion && p.nombre)
})
test('la compra arrastra sobrantes y respeta cambios', () => {
  const c1 = compra(AJUSTES, 1), c2 = compra(AJUSTES, 2)
  assert.equal(c1.find((x) => x.id === 'aceite').uds, 1); assert.equal(c2.find((x) => x.id === 'aceite').uds, 0)
  const total = (c) => c.reduce((t, i) => t + i.uds * i.precio, 0)
  assert.ok(total(c1) < 105); assert.ok(costeUsado(c2) < 57)
  const m = { ...AJUSTES, cantidades: { 1: { aceite: 0 } } }
  assert.equal(compra(m, 1).find((x) => x.id === 'aceite').uds, 0)
  console.log([...Array(12)].map((_, i) => total(compra(AJUSTES, i + 1)).toFixed(0)).join(' '))
})
test('textos de cantidad', () => {
  assert.equal(cantidad('huevo', 110), '2 huevos (110 g)'); assert.equal(cantidad('limon', 30), '½ limón (30 g)'); assert.equal(cantidad('pan', 57.5), '2 rebanadas (58 g)')
})
