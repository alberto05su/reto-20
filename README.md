# Reto 20

App personal en español para perder grasa sin perder músculo. React + Vite + Tailwind, instalable (PWA). Sin servidor: los datos y las fotos se guardan solo en el móvil.

## Ponerla en el móvil
La web se publica sola en https://alberto05su.github.io/reto-20/ con cada cambio en `main`.

1. Una sola vez, en GitHub: Settings → Pages → Source → **GitHub Actions**.
2. Abre la dirección en el móvil.
3. **iPhone (Safari):** Compartir → Añadir a pantalla de inicio. **Android (Chrome):** menú ⋮ → Instalar aplicación.
4. Usa siempre la app instalada: en iPhone, Safari y el icono guardan los datos por separado.

Haz una copia de vez en cuando en Inicio → Ajustes → Exportar.

## Desarrollo
Necesita Node 22 o posterior.

    npm install
    npm run dev      # abrir en el ordenador
    npm test         # pruebas
    npm run build    # genera la carpeta dist, lista para subir

## Editar el contenido
- `src/config.js`: fechas, metas, horario de CrossFit y horas de las comidas.
- `src/datos/productos.json`: productos y precios. `precio: null` se muestra como «precio sin verificar». `contenido` son los gramos o ml aprovechables del envase. `dura: true` hace que el sobrante se descuente en las semanas siguientes.
- `src/datos/platos.json`: platos. `p` es la clave del producto y `g` los gramos. `extraEntreno` se añade los días de CrossFit.
- `src/datos/menu.json`: 4 semanas × 7 días que se van repitiendo.

Puedes editar los archivos en la propia web de GitHub: al guardar, la app se actualiza sola en unos minutos. Tus registros del móvil no se pierden si la dirección no cambia.

## De dónde salen los datos
- Precios: tienda.mercadona.es y lidl.es, consultados el 23/12/2026. No se actualizan solos.
- Los pesos con «aprox.» los da la tienda. El peso aprovechable de frutas y verduras es una estimación.
- Calorías y nutrientes: valores medios aproximados, no los de la etiqueta de cada producto.
