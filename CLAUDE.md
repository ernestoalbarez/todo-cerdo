# Todo Cerdo — sitio estático

Sitio de la carnicería "Todo Cerdo" (Kevin Borrajo). Astro 7 + TypeScript + CSS propio. Sin backend, sin JS de cliente.

## Comandos
- `npm run dev` — servidor local en http://localhost:4321
- `npm run build` — genera `dist/` y valida los JSON (frena con errores en español)
- `npm run preview` — sirve `dist/`

## Estructura
- `contenido/*.json` — TODO el contenido editable (negocio, productos, secciones y una por sección opcional).
- `contenido/fotos/`, `contenido/videos/` — multimedia referenciada desde los JSON.
- `src/lib/esquemas.ts` — esquemas Zod (`astro/zod`) con mensajes en español.
- `src/lib/contenido.ts` — carga/valida JSON, calcula secciones visibles, menú, datos de ejemplo y advertencias.
- `src/lib/medios.ts` + `src/build/plugin-medios.mjs` — módulo `virtual:medios`: solo importa los archivos que algún JSON publicado menciona (no usar `import.meta.glob` sobre contenido/fotos: publicaría todo).
- `src/lib/whatsapp.ts` — única función `crearEnlaceWhatsApp` (usa `encodeURIComponent`).
- `src/placeholders/*.svg` — dibujos de reemplazo por categoría + `generico.svg`.
- `src/components/`, `src/layouts/Base.astro`, `src/styles/global.css`.

## Reglas
- **Git: nunca ejecutar `git add`, `git commit`, `git push` ni otro comando que modifique el repositorio, ni proponerlo.** Solo `git status` y `git diff`. Los commits los hace la persona. Antes de borrar o reescribir por completo un archivo ya aprobado, avisar.
- Sitio 100 % estático: `npm run build` deja todo en `dist/` (se sube a mano a Netlify). Sin CLI ni adaptador de Netlify. Encabezados en `public/_headers`.
- `negocio.json → sitio.url` es el único lugar de la dirección del sitio; `sitio.temporal: true` fuerza `noindex` en todas las páginas.
- Ningún texto o dato del negocio dentro de componentes: todo sale de `contenido/`.
- Datos inventados llevan `"esEjemplo": true` (en `negocio.json`, por bloque). Mientras se publique alguno: franja "Sitio de muestra" + `noindex`. Secciones desactivadas no cuentan. `5491100000000` cuenta siempre como ejemplo.
- Sección opcional se muestra solo si está en `true` en `secciones.json` y tiene elementos; si no, tampoco va al menú.
- Límites en el inicio (`LIMITES` en `src/lib/contenido.ts`): reseñas 3, galería 4, promociones 2, recetas 2, preguntas 5; si hay más, el build avisa. Promociones con `vigenteHasta` vencida no se publican (el sitio es estático: hay que volver a generarlo para ocultarlas). Componentes en `src/components/opcionales/`.
- Teléfono: `telefono` (como se muestra) + `telefonoInternacional` (+54…, para `tel:`).
- Contenido de ejemplo: los enlaces `tel:`, redes y "Cómo llegar" solo se activan cuando el bloque no tiene `esEjemplo`.
- Menú: máximo 5 (Productos, Cómo pedir, Entrega, 1 opcional por prioridad, Contacto). Enlaces a anclas como `/#entrega`.
- No inventar habilitaciones, certificaciones, antigüedad, premios ni cantidad de clientes. Recetas: centro a 71 °C medido con termómetro.
- No usar imágenes externas. Foto faltante → advertencia en build + placeholder.
- Mobile first (360 px), texto base 18 px, botones ≥ 48 px, foco visible, `prefers-reduced-motion`.
- Español rioplatense con voseo.
- Después de probar con datos modificados, restaurar los JSON.
