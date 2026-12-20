# Prompts para fotos y videos

Las imágenes actuales son **ilustraciones de ejemplo** (`.svg`). Este archivo tiene un prompt por recurso para reemplazarlas por fotos reales (sacadas en el local o generadas con una herramienta de imágenes).

## Reglas para todas las fotos

- **Sin texto, logos, marcas, precios ni personas reconocibles** dentro de la imagen.
- **Cerdo crudo, se ve como cerdo crudo**: rosado pálido con grasa blanca. Nada de carne roja de vaca.
- **Cocido, siempre bien cocido**: en las fotos de recetas no tiene que verse el centro rosado.
- **Estilo común**: luz natural cálida de costado (ventana), fondo de madera clara o mármol claro, tonos crema y ladrillo, sin filtros fuertes. Que parezca un comercio de barrio cuidado, no una foto de stock.
- **Tamaño**: al menos 1600 px en el lado largo. Formato `.jpg` (o `.webp`). El sitio las achica y optimiza solo.
- **Encuadre**: el producto centrado y con aire alrededor. En el celular, los destacados y las recetas se recortan en cuadrado desde el centro.

## Cómo reemplazar una ilustración por una foto

1. Guardá la foto en la misma carpeta, con el nombre indicado abajo (por ejemplo, `contenido/fotos/productos/bondiola.jpg`).
2. En el JSON, cambiá la extensión: `"imagen": "productos/bondiola.svg"` → `"imagen": "productos/bondiola.jpg"`.
3. Actualizá el `"textoAlternativo"` para que describa la foto real.
4. Corré `npm run build`. Si el nombre no coincide, el build lo avisa y sugiere el archivo parecido.
5. Podés borrar el `.svg` viejo: si ningún JSON lo menciona, no se publica.

---

## Inicio

### `inicio/portada.jpg`
- **Proporción**: 4:3 (por ejemplo, 1600 × 1200).
- **Encuadre**: vista cenital (desde arriba) o a 45°, con varios cortes sobre una tabla de madera: una bondiola atada, dos costeletas de carré y una ristra de chorizos. Dejá espacio libre en los bordes.
- **Luz**: natural, suave, desde la izquierda.
- **Prompt**: *Fotografía cenital de cortes de cerdo crudos y frescos sobre una tabla de madera clara: una bondiola atada con hilo, dos costeletas de carré con hueso y una ristra de chorizos frescos. Algunas hojas de romero y medio limón. Luz natural cálida de ventana desde la izquierda, sombras suaves, fondo de mármol claro. Estilo de carnicería de barrio cuidada, colores naturales, sin texto ni logos.*

## Productos (`contenido/fotos/productos/`)

Todos en **4:3** (1600 × 1200), con la pieza **centrada** (en el celular se recortan en cuadrado), sobre la misma tabla o papel de carnicería, con la misma luz natural lateral.

| Archivo | Prompt |
|---|---|
| `bondiola.jpg` | *Bondiola de cerdo cruda entera, atada con hilo de cocina, sobre tabla de madera clara. Vista a 45°, luz natural cálida lateral, fondo neutro claro, sin texto.* |
| `carre.jpg` | *Dos costeletas de carré de cerdo crudas con hueso, grasa blanca en el borde, sobre papel de carnicería. Vista cenital, luz natural suave, sin texto.* |
| `solomillo.jpg` | *Solomillo de cerdo crudo entero, limpio, sobre tabla de madera, con una ramita de romero al costado. Vista a 45°, luz natural lateral, sin texto.* |
| `matambrito.jpg` | *Matambrito de cerdo crudo abierto y extendido sobre tabla de madera, con medio limón al lado. Vista cenital, luz natural cálida, sin texto.* |
| `pechito.jpg` | *Pechito de cerdo crudo con costillas a la vista, sobre tabla de madera. Vista cenital, luz natural lateral, sin texto.* |
| `chorizo.jpg` | *Ristra de chorizos frescos de cerdo, crudos, enroscados sobre tabla de madera. Vista cenital, luz natural cálida, sin texto ni etiquetas.* |
| `milanesas.jpg` | *Milanesas de cerdo crudas, rebozadas con pan rallado, apiladas en abanico sobre papel de carnicería, con una rodaja de limón. Vista a 45°, luz natural, sin texto.* |
| `hamburguesas.jpg` | *Cuatro hamburguesas de cerdo crudas, redondas, separadas con papel, en una bandeja de cartón. Vista cenital, luz natural suave, sin texto ni marcas.* (Hoy este archivo falta a propósito para probar el dibujo de reemplazo.) |
| `jamon-cocido.jpg` | *Fetas finas de jamón cocido dobladas en abanico sobre tabla de madera. Vista a 45°, luz natural cálida, sin texto.* |
| `panceta.jpg` | *Trozo de panceta ahumada con capas de carne y grasa bien marcadas, con dos fetas cortadas al lado, sobre tabla de madera. Vista a 45°, luz natural lateral, sin texto.* |

## Galería (`contenido/fotos/galeria/`)

Todas en **4:3** (1600 × 1200). Se muestran en dos columnas, chicas en el celular: buscá imágenes simples, con un solo tema claro.

| Archivo | Prompt |
|---|---|
| `mostrador.jpg` | *Mostrador de una carnicería de barrio limpia y ordenada, con vitrina refrigerada y azulejos blancos detrás. Plano medio de frente, sin personas, luz cálida de local, sin carteles legibles.* |
| `vitrina.jpg` | *Vitrina refrigerada de carnicería con cortes de cerdo ordenados en bandejas: bondiola, carré, matambrito, chorizos. Plano de frente, levemente desde arriba, luz fría de vitrina equilibrada con luz cálida, sin precios ni carteles legibles.* |
| `parrilla.jpg` | *Parrilla con brasas encendidas, chorizos y un matambrito de cerdo dorándose. Plano a 45°, luz cálida del fuego, atardecer, sin personas.* |
| `fiambres.jpg` | *Tabla de picada con fetas de jamón cocido, panceta, queso en cubos y aceitunas, sobre mesa de madera. Vista cenital, luz natural suave, sin texto.* |

## Recetas (`contenido/fotos/recetas/`)

En **1:1** (1200 × 1200), porque se muestran en cuadrado. El plato terminado, **bien cocido**.

| Archivo | Prompt |
|---|---|
| `bondiola-al-horno.jpg` | *Bondiola de cerdo al horno bien cocida, dorada por fuera, cortada en rodajas que muestran el centro completamente cocido (sin rosado), en una fuente con papas doradas y romero. Vista a 45°, luz natural cálida, mesa de madera, sin texto.* |
| `matambrito-a-la-pizza.jpg` | *Matambrito de cerdo a la pizza recién salido de la parrilla, con salsa de tomate, mozzarella derretida y orégano, sobre tabla de madera. Vista cenital, luz natural cálida, sin texto.* |

## Promociones (opcional)

Las promociones funcionan sin imagen. Si querés agregar una, usá `"imagen"` y `"textoAlternativo"` en `promociones.json`.

### `promociones/combo-parrillero.jpg`
- **Proporción**: 4:3.
- **Prompt**: *Combo de cortes de cerdo para la parrilla: un matambrito y una ristra de chorizos crudos, juntos sobre papel de carnicería, vista cenital, luz natural cálida, sin texto ni precios.*

## Video (opcional, galería)

### `contenido/videos/el-local.mp4` + portada `contenido/fotos/galeria/el-local-portada.jpg`
- **Proporción**: 16:9 horizontal, 1920 × 1080 (o 1280 × 720). Entre 10 y 20 segundos. Menos de 10 MB.
- **Formato**: `.mp4` (H.264). Sin música con derechos de autor; si tiene sonido, que sea ambiente.
- **Encuadre**: tomas tranquilas, cámara apoyada o con estabilizador: la vitrina, un corte en la tabla, el mostrador. Sin personas reconocibles salvo que hayan dado permiso.
- **Portada**: un cuadro del mismo video, 16:9, sin texto.
- **Prompt (si se genera)**: *Video corto de una carnicería de barrio: paneo lento por una vitrina refrigerada con cortes de cerdo, luego un primer plano de manos cortando una bondiola cruda sobre tabla de madera. Luz cálida, ritmo tranquilo, sin texto ni personas reconocibles.*
- **En `galeria.json`**:
  ```json
  {
    "tipo": "video",
    "archivo": "el-local.mp4",
    "portada": "galeria/el-local-portada.jpg",
    "descripcion": "Recorrido corto por la vitrina del local",
    "pie": "Así está la vitrina hoy.",
    "esEjemplo": false
  }
  ```
  El video se muestra con controles, con su portada, sin cargarse hasta que alguien lo reproduce y nunca arranca solo.
