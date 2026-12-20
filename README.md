# Todo Cerdo: sitio web

Sitio de la carnicería **Todo Cerdo**. Muestra los productos y permite pedir por WhatsApp desde el celular.

- Es un sitio **estático**: no tiene base de datos, usuarios ni panel de administración.
- **Todo el contenido** (textos, productos, precios, fotos, horarios) está en la carpeta `contenido/`, en archivos `.json` que se pueden editar con cualquier editor de texto.
- Al **generar** el sitio, se revisan esos archivos. Si algo está mal escrito, aparece un mensaje en español que dice qué archivo, qué producto y qué campo corregir.

---

## 1. Lo que necesitás

- **Node.js 22.23.4 o más nuevo** (recomendado: la versión LTS, 24 o 26). Se descarga de <https://nodejs.org>.
- Un editor de texto. Sirve cualquiera; si es tu primera vez, **Visual Studio Code** es gratis y marca los errores de los `.json`.

La primera vez, abrí una terminal en la carpeta del proyecto y escribí:

```
npm install
```

## 2. Ver el sitio en tu computadora

```
npm run dev
```

Abrí <http://localhost:4321>. Cada vez que guardes un cambio en `contenido/`, la página se actualiza sola. Para cortar: `Ctrl + C` en la terminal.

## 3. Dónde se cambia cada cosa

| Quiero cambiar… | Archivo |
|---|---|
| Nombre, WhatsApp, teléfono, dirección, horarios, entrega, redes, textos y botones | `contenido/negocio.json` |
| Productos, precios, categorías | `contenido/productos.json` |
| Qué secciones opcionales se muestran | `contenido/secciones.json` |
| Reseñas, galería, promociones, recetas, preguntas | `contenido/resenas.json`, `galeria.json`, `promociones.json`, `recetas.json`, `preguntas-frecuentes.json` |
| Fotos | carpeta `contenido/fotos/` |
| Videos | carpeta `contenido/videos/` |
| Imagen que aparece al compartir el enlace | `public/compartir.png` (1200 × 630 px) |

**Reglas para editar los `.json`:**
- Los textos van entre comillas: `"Bondiola"`.
- Los números, sin comillas, sin `$` y sin puntos: `12900`.
- `true` y `false` van sin comillas.
- Entre un dato y el siguiente va una coma, pero no después del último.

Si te equivocás, `npm run build` te dice dónde.

---

## 4. Datos del negocio (`contenido/negocio.json`)

Está dividido en bloques. Cada uno tiene su propia marca `"esEjemplo"`:

| Bloque | Qué tiene |
|---|---|
| `sitio` | `url` (la dirección de la web) y `temporal` |
| `contacto` | WhatsApp, teléfono y mensajes de WhatsApp |
| `direccion` | calle, localidad, provincia, enlace al mapa |
| `horarios` | días y horas |
| `entrega` | retiro, envío, zonas, días, costo, condiciones, formas de pago |
| `redes` | Instagram, Facebook, etc. |
| `textos` | todos los títulos, frases y botones del sitio |

Cuando confirmes que un bloque tiene datos reales, poné `"esEjemplo": false` en ese bloque.

### Número de WhatsApp

- **Solo números**, sin `+`, espacios ni guiones, en formato internacional.
- **Celulares de Argentina:** `549` + código de área **sin el 0** + número **sin el 15**.
  - Ejemplo: `0351 15 123-4567` → `5493511234567`
  - Ejemplo: `011 15 2345-6789` → `5491123456789`
- El número `5491100000000` es el de ejemplo: mientras esté ese, los botones muestran un aviso en lugar de abrir un chat.

### Teléfono

- `"telefono"`: cómo se lee en pantalla, en el formato habitual. Ejemplo: `"351 314-0962"`.
- `"telefonoInternacional"`: el mismo número para que se pueda tocar y llamar. Lleva `+54`, después `9` si es celular, el código de área sin 0 y el número sin 15.
  - Ejemplo de celular: `011 15 2345-6789` → `"+5491123456789"`.
  - Ejemplo de fijo: `011 4567-8901` → `"+541145678901"`.

### Mensajes de WhatsApp

- `"mensajeInicial"`: el mensaje del botón general.
- `"mensajeProducto"`: el mensaje del botón "Pedir" de cada producto. Tiene que tener `{producto}`, que se reemplaza por el nombre. Ejemplo: `"Hola, quiero pedir {producto}"`.

### Dirección

- `calle` es opcional. Si no hay calle ni `enlaceMapa`, en lugar de "Cómo llegar" aparece **"Consultanos la dirección exacta por WhatsApp"**.
- Para un enlace exacto, pegá en `"enlaceMapa"` el enlace de Google Maps: en Maps, tocá el local, después **Compartir** → **Copiar enlace**.

### Entrega

Si dejás vacío un dato (por ejemplo, `"dias": ""` o `"zonas": []`), en su lugar aparece **"Consultanos por WhatsApp"**, con el mensaje que figura en `textos.entrega.consultas`.

---

## 5. Productos (`contenido/productos.json`)

Primero están las **categorías** y después los **productos**. Cada producto tiene estos campos:

| Campo | Qué es | Ejemplo |
|---|---|---|
| `id` | nombre interno, único. Minúsculas, sin tildes ni espacios (con guiones) | `"jamon-cocido"` |
| `nombre` | cómo se ve en la web | `"Jamón cocido"` |
| `descripcion` | una o dos frases | |
| `categoria` | el `id` de una categoría | `"fiambres"` |
| `precio` | número, sin `$` ni puntos. **Opcional**: si no está, se muestra "Consultar precio" | `16900` |
| `unidad` | `"kg"`, `"unidad"` o `"pack"` | `"kg"` |
| `imagen` | foto dentro de `contenido/fotos/` | `"productos/jamon-cocido.jpg"` |
| `textoAlternativo` | qué se ve en la foto (para quien no ve la pantalla) | |
| `disponible` | `false` → muestra "Sin stock por ahora" y no tiene botón para pedir | `true` |
| `destacado` | `true` → aparece en el inicio (hasta 6 en computadora, 4 en celular) | `true` |
| `esEjemplo` | `true` mientras sea un dato inventado | `false` |

- **Para agregar un producto:** copiá uno completo, desde `{` hasta `}`, pegalo después de una coma y cambiá los datos.
- **Para sacar uno:** borralo completo, con cuidado de no dejar una coma de más.
- **Para agregar una categoría:** sumala en `"categorias"`, con un `id` y un `nombre`. Cada categoría con productos tiene su propia página, por ejemplo `/productos/fiambres/`.
- **Si no queda ningún producto:** la web muestra un mensaje amable con el botón de WhatsApp.

---

## 6. Fotos

- Se guardan en `contenido/fotos/`, organizadas en carpetas: `productos/`, `galeria/`, `recetas/`, `inicio/`.
- **La web muestra solo las fotos que algún `.json` nombra.** Las demás no se publican, aunque estén en la carpeta.
- Se aceptan `.jpg`, `.png`, `.webp` y `.svg`. Las fotos se achican y se optimizan solas al generar el sitio.
- **Si falta una foto**, el build avisa (y sugiere un nombre parecido si lo encuentra) y la web muestra un dibujo de reemplazo. Nunca queda una imagen rota.
- Los prompts para sacar o generar cada foto están en **`PROMPTS-MULTIMEDIA.md`**.

### Pasar de `.svg` (ilustración de ejemplo) a `.jpg` (foto real)

1. Guardá la foto con el mismo nombre en la misma carpeta, por ejemplo `contenido/fotos/productos/bondiola.jpg`. Tamaño recomendado: al menos 1600 px de ancho, en formato horizontal 4:3.
2. En el `.json`, cambiá la extensión: `"imagen": "productos/bondiola.svg"` → `"imagen": "productos/bondiola.jpg"`.
3. Actualizá `"textoAlternativo"` para que describa la foto real.
4. Corré `npm run build`. Si el nombre no coincide, el build lo avisa (por ejemplo: *"¿Quisiste decir "productos/Bondiola.JPG"?"*).
5. Podés borrar el `.svg` viejo.

## 7. Videos

- Se guardan en `contenido/videos/`, en formato `.mp4` o `.webm`. Que pesen menos de 10 MB.
- Se agregan en `galeria.json` con `"tipo": "video"`, con una foto de **portada** y una **descripción** (hay un ejemplo en `PROMPTS-MULTIMEDIA.md`).
- Se muestran con controles y con su portada, no se descargan hasta que alguien toca "reproducir" y nunca arrancan solos.

## 8. Secciones opcionales (`contenido/secciones.json`)

```json
{
  "resenas": false,
  "galeria": true,
  "promociones": false,
  "recetas": true,
  "preguntasFrecuentes": true
}
```

- `true` muestra la sección y `false` la esconde, también del menú, sin dejar espacios vacíos.
- **Si una sección está en `true` pero su archivo no tiene elementos, tampoco se muestra.**
- **Cuántos elementos se ven en el inicio:** 3 reseñas, 4 elementos de galería, 2 promociones y 5 preguntas. Si hay más, el build avisa y los demás no aparecen.
- **Recetas** tiene su propia página, `/recetas/`, con todas las recetas y el aviso de cocción (71 °C en el centro, medido con termómetro). En el inicio queda un bloque corto con el enlace. Si la sección está apagada o vacía, la página no se genera.
- **Menú:** tiene como máximo 5 opciones. Las fijas son Productos, Cómo pedir, Entrega y Contacto. El quinto lugar es para la primera sección opcional encendida, en este orden: Opiniones (reseñas), Recetas, Preguntas, Promos, Fotos.
- **Las reseñas tienen que ser reales**, con permiso del cliente. Las de ejemplo dicen "Reseña de ejemplo".

## 9. Promociones y vencimiento

Cada promoción necesita una vigencia:
- `"vigenteHasta": "2027-01-31"` (año-mes-día): el último día de la promoción, y/o
- `"vigencia": "Hasta agotar stock."`: un texto libre.

⚠️ **El sitio es estático: una promoción vencida no desaparece sola.** Se oculta recién cuando volvés a generar y publicar el sitio después de esa fecha. Por eso el build:
- avisa, para cada promoción con fecha, hasta cuándo se publica;
- no publica las que ya vencieron, y lo avisa.

**Al día siguiente de que venza una promoción, volvé a publicar el sitio** (ver sección 12).

---

## 10. Datos de ejemplo

Todo lo que se inventó para mostrar cómo queda el sitio tiene `"esEjemplo": true`. Mientras se publique alguno:
- arriba se ve la franja **"Sitio de muestra: datos de ejemplo"**;
- los bloques de ejemplo llevan la etiqueta **"Dato de ejemplo"** (sus teléfonos, redes y direcciones no son enlaces);
- la página le pide a Google que **no la muestre** en los resultados (`noindex`).

Una sección apagada no cuenta. Cada vez que generás el sitio, la consola lista qué datos de ejemplo quedan.

## 11. Generar la versión final

```
npm run build
```

Crea la carpeta **`dist/`**, que es el sitio listo para publicar. En la consola vas a ver:

- ❌ **Errores**: el sitio no se genera hasta corregirlos. Dicen archivo, elemento y campo.
- ⚠️ **Advertencias**: fotos que faltan, elementos de más, promociones que vencen.
- 📝 **Datos de ejemplo** que quedan por reemplazar.
- 🌐 **Pendientes antes de publicar**.

Para ver `dist/` como quedaría publicado:

```
npx astro preview        # abre http://localhost:4321
npx astro preview stop   # para cerrarlo (queda corriendo en segundo plano)
```

---

## 12. Publicar y actualizar en Netlify

El proyecto ya tiene `netlify.toml`, que le indica a Netlify cómo generar el sitio (`npm run build`), qué carpeta publicar (`dist`) y qué versión de Node usar (24). **No hace falta configurar nada más ni instalar nada de Netlify.**

### Opción A: desde GitHub (recomendada; se actualiza sola)

**La primera vez:**
1. Subí el proyecto a un repositorio de GitHub. La carpeta `dist/` no se sube: Netlify la genera.
2. Entrá a <https://app.netlify.com> e iniciá sesión con tu cuenta de GitHub.
3. Tocá **Add new project** → **Import an existing project** → **GitHub**, y elegí el repositorio.
4. Netlify lee `netlify.toml`. Confirmá que diga *Build command:* `npm run build` y *Publish directory:* `dist`, y tocá **Deploy**.
5. En uno o dos minutos te da una dirección del tipo `https://algo.netlify.app`. Podés cambiar ese nombre en **Project configuration → Change project name**.
6. **Copiá esa dirección en `contenido/negocio.json` → `sitio.url`** (por ejemplo, `"url": "https://todocerdo.netlify.app"`) y subí el cambio a GitHub. Esto hace falta para que la imagen al compartir el enlace funcione.

**Para actualizar:** cambiá lo que quieras, revisá con `npm run build` que no haya errores, y subí los cambios a GitHub (commit y push). Netlify vuelve a generar y publicar el sitio solo. Si el build falla, Netlify no publica nada y sigue el sitio anterior; el error se ve en **Deploys**, con el mismo mensaje en español.

### Opción B: subir la carpeta `dist/` a mano

1. Corré `npm run build`.
2. En Netlify: **Add new project** → **Deploy manually**, y arrastrá la carpeta `dist/`.
3. Para actualizar: generá de nuevo y, en **Deploys**, arrastrá la nueva carpeta `dist/`.

## 13. Pasar al dominio definitivo

1. Comprá el dominio (por ejemplo, en NIC Argentina para `.com.ar`).
2. En Netlify: **Domain management** → **Add a domain**, y seguí los pasos para apuntar el dominio, ya sea cambiando los DNS o con los registros que indica Netlify. El certificado de seguridad (https) se activa solo.
3. En `contenido/negocio.json`:
   - `sitio.url` → la dirección nueva, por ejemplo `"https://www.todocerdo.com.ar"`;
   - `sitio.temporal` → `false`;
   - `sitio.esEjemplo` → `false`.
4. Publicá de nuevo.
5. La página empieza a aparecer en Google cuando `sitio.temporal` está en `false` **y** no queda ningún dato de ejemplo publicado.

---

## 14. Qué reemplazar antes de publicar

`npm run build` muestra la lista actualizada. Hoy faltan:

- [ ] **Dirección exacta** (calle y número, o `enlaceMapa`). Mientras tanto se muestra "Consultanos la dirección exacta por WhatsApp".
- [ ] **Horarios** reales → `horarios.esEjemplo: false`.
- [ ] **Entrega**: retiro, envío, zonas, días, costo, condiciones y formas de pago → `entrega.esEjemplo: false`.
- [ ] **Textos** del sitio revisados por el negocio. Por ejemplo, "Lo más pedido" tiene que ser cierto → `textos.esEjemplo: false`.
- [ ] **Productos y precios** reales; en cada producto, `esEjemplo: false`.
- [ ] **Fotos** reales en lugar de las ilustraciones (ver `PROMPTS-MULTIMEDIA.md`). Hoy falta a propósito `productos/hamburguesas.jpg`, para probar el dibujo de reemplazo.
- [ ] **Galería, recetas y preguntas frecuentes** revisadas; en cada elemento, `esEjemplo: false`.
- [ ] **Reseñas** solo reales y con permiso, si se encienden.
- [ ] **Promoción** real con fecha, si se enciende.
- [ ] **Imagen para compartir** (`public/compartir.png`): reemplazala por una con foto real si querés (1200 × 630 px, mismo nombre).
- [ ] **Dirección del sitio** (`sitio.url`) con la de Netlify y, después, con el dominio definitivo.
- [ ] **`sitio.temporal: false`** cuando esté en el dominio definitivo.

Datos ya confirmados: WhatsApp y teléfono (351 314-0962), ubicación (Villa Retiro, Córdoba) e Instagram (@kevinborrajo).

---

## 15. Si algo sale mal

| Mensaje o problema | Qué hacer |
|---|---|
| `el archivo está mal escrito cerca de la línea X` | Revisá comas, comillas y llaves cerca de esa línea. |
| `Tiene que ser un número, sin comillas` | Sacale las comillas y los puntos al precio: `12900`. |
| `La categoría "x" no existe` | Usá el `id` exacto de una categoría o agregala. |
| `Falta la foto …` | Revisá el nombre y la extensión del archivo (mayúsculas incluidas). |
| El botón de WhatsApp muestra un aviso | El número es el de ejemplo, `5491100000000`: cambialo. |
| `npm run dev` dice que el puerto está ocupado | Cerrá la otra terminal o corré `npx astro preview stop`. |

Para quien programe: ver `CLAUDE.md`.
