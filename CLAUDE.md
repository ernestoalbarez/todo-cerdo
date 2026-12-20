# Todo Cerdo: sitio estático

Sitio de la carnicería "Todo Cerdo" (Kevin Borrajo, Villa Retiro, Córdoba). Astro 7 + TypeScript + CSS propio. Sin backend. JS de cliente: solo el aviso del número de WhatsApp de ejemplo (`AvisoWhatsApp.astro`), y solo mientras el número es de ejemplo.

## Comandos
- `npm run dev`: servidor local en http://localhost:4321.
- `npm run build`: genera `dist/` y valida los JSON. Frena con errores en español; lista advertencias, datos de ejemplo y pendientes.
- `npx astro preview` / `npx astro preview stop`: sirve `dist/`. En Astro 7 queda en segundo plano, así que hay que pararlo.
- Node ≥ 22.23.4 (`engines`). Netlify usa Node 24 (`netlify.toml`).

## Estructura
- `contenido/*.json`: TODO el contenido editable (`negocio`, `productos`, `secciones` y uno por sección opcional).
- `contenido/fotos/`, `contenido/videos/`: multimedia nombrada desde los JSON.
- `src/lib/esquemas.ts`: esquemas Zod (`astro/zod`) con mensajes en español.
- `src/lib/contenido.ts`: carga y valida los JSON; calcula secciones visibles, límites, menú, datos de ejemplo, pendientes y advertencias.
- `src/lib/medios.ts` + `src/build/plugin-medios.mjs`: módulo `virtual:medios`, que solo importa los archivos que nombra algún JSON publicado. No usar `import.meta.glob` sobre `contenido/fotos`: publicaría todo.
- `src/lib/whatsapp.ts`: única función `crearEnlaceWhatsApp` (`encodeURIComponent`). `src/lib/enlaces.ts`: `tel:` y mapa.
- `src/components/` (secciones fijas), `src/components/productos/`, `src/components/opcionales/`, `src/layouts/Base.astro` (head, metadatos, `noindex`, fuente, encabezado, pie, barra y aviso de WhatsApp).
- `src/pages/`: `index`, `productos/index`, `productos/[categoria]`, `[pagina]` (hoy solo `/recetas/`, si la sección está visible) y `404`.
- `src/placeholders/*.svg`: dibujos de reemplazo por categoría, más `generico.svg`.
- `public/compartir.png` (imagen para compartir, 1200×630), `public/_headers`, `public/favicon.svg`.
- `README.md`: guía para quien no programa. `PROMPTS-MULTIMEDIA.md`: un prompt por foto o video.

## Reglas
- **Git: nunca ejecutar `git add`, `git commit`, `git push` ni ningún comando que modifique el repositorio (`restore`, `checkout`, `reset`, `stash`, `clean`), ni proponerlo.** Solo `git status`, `git diff` y lecturas (`git show`). Los commits los hace la persona. Avisar antes de borrar o reescribir por completo un archivo ya aprobado.
- Editar los JSON con cambios puntuales, sin reescribirlos con scripts. En las pruebas con datos temporales: copia de respaldo → prueba → restaurar → comparar byte a byte.
- **El número de WhatsApp (5493513140962) y el teléfono son reales**: en las pruebas solo leer los `href`, nunca abrir `wa.me` ni `tel:`. Para probar el aviso del número de ejemplo, usar datos temporales.
- Sitio 100 % estático: `npm run build` deja todo en `dist/`. Sin CLI ni adaptador de Netlify. Encabezados en `public/_headers` (caché larga solo en `/_astro/*`).
- `negocio.json → sitio.url` es el único lugar donde se define la dirección del sitio (se usa para la canónica y para `og:image`). `sitio.temporal: true` fuerza `noindex`.
- Ningún texto o dato del negocio dentro de los componentes: todo sale de `contenido/` (incluidos títulos y descripciones de las páginas, en `textos.paginas`).
- Datos inventados: `"esEjemplo": true` (en `negocio.json`, uno por bloque). Mientras se publique alguno: franja "Sitio de muestra" + `noindex`. Las secciones apagadas no cuentan. `5491100000000` cuenta siempre como ejemplo. Los bloques de ejemplo muestran "Dato de ejemplo" y no tienen enlaces `tel:`, a redes ni a mapas.
- Hoy están confirmados `contacto`, `direccion` (sin calle: se muestra "Consultanos la dirección exacta…" y figura en pendientes) y `redes` (Instagram). Todo lo demás sigue siendo de ejemplo.
- Sección opcional: se muestra solo si está en `true` y tiene elementos; si no, tampoco va al menú. Límites en el inicio (`LIMITES`): reseñas 3, galería 4, promociones 2, preguntas 5; si hay más, el build avisa. Recetas: página propia `/recetas/` (todas), con un bloque breve en el inicio. Las promociones con `vigenteHasta` vencida no se publican (hay que volver a generar el sitio).
- Menú: máximo 5 (Productos, Cómo pedir, Entrega, 1 opcional por prioridad, Contacto). Funciona desde cualquier página (`/#entrega`, `/recetas/`).
- Destacados: 6 en escritorio y 4 en celular (CSS). Inicio en 360×740: ≤ 8 pantallas (hoy ~7,98: cualquier agregado lo supera).
- No inventar habilitaciones, certificaciones, antigüedad, premios ni cantidad de clientes. Recetas: centro a 71 °C medido con termómetro (lo exige el esquema).
- No usar imágenes externas. Foto faltante → advertencia en el build + dibujo de reemplazo. Bitter: solo el alfabeto latino.
- Primero celular (360 px), texto base de 18 px, botones ≥ 48 px, foco visible, `prefers-reduced-motion`, sin desplazamiento horizontal ni con el texto al 200 %.
- Español rioplatense con voseo.
