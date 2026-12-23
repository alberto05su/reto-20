// Datos del reto. Cambia aquí lo que necesites.
export const RETO = {
  inicio: '2027-01-11',
  finFase1: '2027-03-31',
  finFase2: '2027-08-31', // orientativo, a unos 0,6 kg por semana
  pesoInicial: 100,
  metaFase1: 7, // kg
  metaTotal: 20, // kg
  diasEntreno: [1, 3, 4], // 0 = lunes … 6 = domingo → martes, jueves y viernes
  horaEntreno: '18:00-19:00',
}
export const COMIDAS = [
  { tipo: 'desayuno', nombre: 'Desayuno', hora: '8:30', hasta: 11 },
  { tipo: 'almuerzo', nombre: 'Almuerzo', hora: '14:30', hasta: 16 },
  { tipo: 'merienda', nombre: 'Merienda', hora: '16:45', hasta: 19 },
  { tipo: 'cena', nombre: 'Cena', hora: '20:30', hasta: 24 },
]
