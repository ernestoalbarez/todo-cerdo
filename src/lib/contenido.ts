/**
 * Lee, valida y prepara todo el contenido de la carpeta /contenido.
 * - Si hay errores, el build se detiene y los lista en español (archivo → elemento → campo).
 * - Si faltan fotos o videos, avisa en la consola y la web usa un dibujo de reemplazo.
 * - Lista en la consola los datos de ejemplo que todavía se publican.
 */
import type { z } from 'astro/zod';
import {
  esquemaNegocio,
  esquemaProductos,
  esquemaSecciones,
  esquemaResenas,
  esquemaGaleria,
  esquemaPromociones,
  esquemaRecetas,
  esquemaPreguntas,
  SECCIONES_OPCIONALES,
  type SeccionOpcional,
  type Negocio,
  type Productos,
  type Secciones,
  type Resenas,
  type Galeria,
  type Promociones,
  type Recetas,
  type Preguntas,
} from './esquemas';
import { existeArchivo, sugerirArchivo, normalizarRuta } from './medios';
import { esNumeroDeEjemplo } from './whatsapp';

/* ---------- Lectura de archivos ---------- */

// ?raw: se leen como texto para poder explicar en español si el JSON está mal escrito.
const crudos = import.meta.glob<string>('/contenido/*.json', { query: '?raw', import: 'default', eager: true });

const errores: string[] = [];
const advertencias: string[] = [];

function textoCrudo(archivo: string): string | undefined {
  return crudos[`/contenido/${archivo}`];
}

function errorDeSintaxis(archivo: string, texto: string, e: unknown): string {
  const msj = e instanceof Error ? e.message : String(e);
  let linea: number | undefined;
  let columna: number | undefined;
  const lc = msj.match(/line (\d+) column (\d+)/);
  if (lc) {
    linea = Number(lc[1]);
    columna = Number(lc[2]);
  } else {
    const pos = msj.match(/position (\d+)/);
    if (pos) {
      const antes = texto.slice(0, Number(pos[1])).split('\n');
      linea = antes.length;
      columna = (antes.at(-1)?.length ?? 0) + 1;
    }
  }
  const donde = linea ? ` cerca de la línea ${linea}, columna ${columna}` : '';
  return `${archivo}: el archivo está mal escrito${donde}. Revisá que no falte ni sobre una coma, que los textos estén entre comillas "así" y que cada { y [ tenga su cierre.`;
}

const nombresDeLista: Record<string, string> = {
  productos: 'producto',
  categorias: 'categoría',
  pasos: 'paso',
  ingredientes: 'ingrediente',
  zonas: 'zona',
  condiciones: 'condición',
  formasDePago: 'forma de pago',
};
const nombresDeListaPorArchivo: Record<string, string> = {
  'resenas.json': 'reseña',
  'galeria.json': 'elemento',
  'promociones.json': 'promoción',
  'recetas.json': 'receta',
  'preguntas-frecuentes.json': 'pregunta',
  'negocio.json': 'elemento',
};

function identificar(elemento: unknown): string {
  if (!elemento || typeof elemento !== 'object') return '';
  const e = elemento as Record<string, unknown>;
  if (typeof e.id === 'string') return ` (id "${e.id}")`;
  for (const campo of ['nombre', 'titulo', 'pregunta', 'archivo']) {
    const v = e[campo];
    if (typeof v === 'string' && v) return ` ("${v.length > 40 ? v.slice(0, 40) + '…' : v}")`;
  }
  return '';
}

/** Convierte una ruta de Zod en algo legible: productos.json → producto nº 3 (id "x") → campo "precio". */
function describirRuta(archivo: string, ruta: PropertyKey[], datos: unknown): string {
  const partes: string[] = [archivo];
  let actual: unknown = datos;
  let padre = '';
  ruta.forEach((seg, i) => {
    const esUltimo = i === ruta.length - 1;
    if (typeof seg === 'number') {
      const elemento = Array.isArray(actual) ? actual[seg] : undefined;
      const nombre = nombresDeLista[padre] ?? nombresDeListaPorArchivo[archivo] ?? 'elemento';
      partes.push(`${nombre} nº ${seg + 1}${identificar(elemento)}`);
      actual = elemento;
    } else {
      const k = String(seg);
      // "productos" seguido de un número se lee mejor como "producto nº N".
      if (!(typeof ruta[i + 1] === 'number' && !esUltimo)) partes.push(esUltimo ? `campo "${k}"` : `"${k}"`);
      actual = actual && typeof actual === 'object' ? (actual as Record<string, unknown>)[k] : undefined;
      padre = k;
    }
  });
  return partes.join(' → ');
}

type Resultado<T> = { ok: true; datos: T } | { ok: false; problemas: string[] };

function leer<T extends z.ZodType>(archivo: string, esquema: T): Resultado<z.infer<T>> {
  const texto = textoCrudo(archivo);
  if (texto === undefined) {
    return { ok: false, problemas: [`${archivo}: no se encontró el archivo en la carpeta contenido.`] };
  }
  let crudo: unknown;
  try {
    crudo = JSON.parse(texto);
  } catch (e) {
    return { ok: false, problemas: [errorDeSintaxis(archivo, texto, e)] };
  }
  const r = esquema.safeParse(crudo);
  if (r.success) return { ok: true, datos: r.data };
  return {
    ok: false,
    problemas: r.error.issues.map((iss) => `${describirRuta(archivo, iss.path, crudo)}: ${iss.message}`),
  };
}

function obligatorio<T extends z.ZodType>(archivo: string, esquema: T): z.infer<T> | null {
  const r = leer(archivo, esquema);
  if (r.ok) return r.datos;
  errores.push(...r.problemas);
  return null;
}

/* ---------- Archivos principales ---------- */

const negocioLeido = obligatorio('negocio.json', esquemaNegocio);
const productosLeidos = obligatorio('productos.json', esquemaProductos);
const seccionesLeidas = obligatorio('secciones.json', esquemaSecciones);

/* ---------- Secciones opcionales ---------- */

const archivosOpcionales: Record<SeccionOpcional, { archivo: string; esquema: z.ZodType }> = {
  resenas: { archivo: 'resenas.json', esquema: esquemaResenas },
  galeria: { archivo: 'galeria.json', esquema: esquemaGaleria },
  promociones: { archivo: 'promociones.json', esquema: esquemaPromociones },
  recetas: { archivo: 'recetas.json', esquema: esquemaRecetas },
  preguntasFrecuentes: { archivo: 'preguntas-frecuentes.json', esquema: esquemaPreguntas },
};

const opcionales: Partial<Record<SeccionOpcional, { lista: unknown[] }>> = {};
for (const clave of SECCIONES_OPCIONALES) {
  const { archivo, esquema } = archivosOpcionales[clave];
  const activa = seccionesLeidas?.[clave] === true;
  const r = leer(archivo, esquema);
  if (r.ok) {
    if (activa) opcionales[clave] = r.datos as { lista: unknown[] };
  } else if (activa) {
    errores.push(...r.problemas);
  } else {
    // Sección apagada: sus errores no frenan el build, pero se avisan.
    advertencias.push(...r.problemas.map((p) => `${p} (la sección está desactivada, así que no frena el build)`));
  }
}

/* ---------- Si hay errores, se frena acá ---------- */

if (errores.length > 0 || !negocioLeido || !productosLeidos || !seccionesLeidas) {
  const lista = errores.map((e) => `  • ${e}`).join('\n');
  const titulo = `❌ Hay ${errores.length} ${errores.length === 1 ? 'error' : 'errores'} en los archivos de la carpeta "contenido". Corregilos y volvé a generar el sitio`;
  if (import.meta.env.DEV) {
    // En modo desarrollo el detalle se ve en la pantalla del navegador.
    throw new Error(`${titulo}:\n\n${lista}\n`);
  }
  // En el build se imprime una sola vez; Astro repite solo el resumen.
  console.error(`\n${titulo}:\n\n${lista}\n`);
  throw new Error(`${titulo} (detalle arriba).`);
}

export const negocio: Negocio = negocioLeido;
export const categorias: Productos['categorias'] = productosLeidos.categorias;
export const productos: Productos['productos'] = productosLeidos.productos;
export const secciones: Secciones = seccionesLeidas;

/* ---------- Secciones opcionales: filtros y límites del inicio ---------- */

/** Máximo de elementos de cada sección opcional en el inicio. */
export const LIMITES: Record<SeccionOpcional, number> = {
  resenas: 3,
  galeria: 4,
  promociones: 2,
  recetas: Number.POSITIVE_INFINITY, // tienen su propia página: se publican todas
  preguntasFrecuentes: 5,
};
const NOMBRES_ELEMENTOS: Record<SeccionOpcional, [string, string]> = {
  resenas: ['reseña', 'reseñas'],
  galeria: ['elemento', 'elementos'],
  promociones: ['promoción', 'promociones'],
  recetas: ['receta', 'recetas'],
  preguntasFrecuentes: ['pregunta', 'preguntas'],
};

/** Fecha de hoy en Argentina, como "AAAA-MM-DD" (el sitio se genera con esa fecha). */
const hoy = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date());
export const formatearFecha = (iso: string) => iso.split('-').reverse().join('/');

/** Filtros previos al límite: promociones vencidas y videos que no existen no se publican. */
function filtrar(clave: SeccionOpcional, lista: unknown[]): unknown[] {
  if (clave === 'promociones') {
    return (lista as Promociones['lista']).filter((p) => {
      if (!p.vigenteHasta) return true;
      if (p.vigenteHasta < hoy) {
        advertencias.push(
          `promociones.json → "${p.titulo}" venció el ${formatearFecha(p.vigenteHasta)}: no se publica. Borrala o cambiale la fecha.`,
        );
        return false;
      }
      advertencias.push(
        `promociones.json → "${p.titulo}" se publica hasta el ${formatearFecha(p.vigenteHasta)}. El sitio es estático: no se oculta sola al vencer, hay que volver a generarlo (npm run build) y subirlo después de esa fecha.`,
      );
      return true;
    });
  }
  if (clave === 'galeria') {
    return (lista as Galeria['lista']).filter((g) => g.tipo !== 'video' || existeArchivo(g.archivo, 'video'));
  }
  return lista;
}

/** Lista de cada sección opcional, solo si está activa y tiene contenido (recortada al límite). Si no, null. */
function listaVisible<T>(clave: SeccionOpcional): T | null {
  const d = opcionales[clave];
  if (!d) return null;
  const lista = filtrar(clave, d.lista);
  const limite = LIMITES[clave];
  if (lista.length > limite) {
    const [, plural] = NOMBRES_ELEMENTOS[clave];
    advertencias.push(
      `${archivosOpcionales[clave].archivo} tiene ${lista.length} ${plural} para publicar; en el inicio se muestran solo las primeras ${limite}. Las demás no aparecen en el sitio.`,
    );
  }
  return lista.length > 0 ? ({ ...d, lista: lista.slice(0, limite) } as T) : null;
}
export const resenas = listaVisible<Resenas>('resenas');
export const galeria = listaVisible<Galeria>('galeria');
export const promociones = listaVisible<Promociones>('promociones');
export const recetas = listaVisible<Recetas>('recetas');
export const preguntasFrecuentes = listaVisible<Preguntas>('preguntasFrecuentes');

export const seccionVisible: Record<SeccionOpcional, boolean> = {
  resenas: resenas !== null,
  galeria: galeria !== null,
  promociones: promociones !== null,
  recetas: recetas !== null,
  preguntasFrecuentes: preguntasFrecuentes !== null,
};

/** Anclas (id) de cada sección de la página de inicio. */
/** Secciones opcionales que tienen página propia (las demás son un ancla del inicio). */
export const PAGINAS_PROPIAS: Partial<Record<SeccionOpcional, string>> = { recetas: 'recetas' };

/** Enlace a una sección opcional: su página propia o su ancla en el inicio. */
export function hrefSeccion(clave: SeccionOpcional): string {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  const pagina = PAGINAS_PROPIAS[clave];
  return pagina ? `${base}${pagina}/` : `${base}#${ANCLAS[clave]}`;
}

export const ANCLAS = {
  inicio: 'inicio',
  destacados: 'destacados',
  comoPedir: 'como-pedir',
  entrega: 'entrega',
  contacto: 'contacto',
  resenas: 'opiniones',
  galeria: 'fotos',
  promociones: 'promociones',
  recetas: 'recetas',
  preguntasFrecuentes: 'preguntas',
} as const;

/* ---------- WhatsApp ---------- */

export const numeroWhatsappEsEjemplo = esNumeroDeEjemplo(negocio.contacto.whatsapp, negocio.contacto.esEjemplo);

/* ---------- Menú (hasta 5 opciones) ---------- */

/** Orden de prioridad para el 5º lugar del menú. */
const PRIORIDAD_MENU: SeccionOpcional[] = ['resenas', 'recetas', 'preguntasFrecuentes', 'promociones', 'galeria'];

const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
const opcionalEnMenu = PRIORIDAD_MENU.find((c) => seccionVisible[c]);

export const menu: { texto: string; href: string }[] = [
  { texto: negocio.textos.menu.productos, href: `${base}productos/` },
  { texto: negocio.textos.menu.comoPedir, href: `${base}#${ANCLAS.comoPedir}` },
  { texto: negocio.textos.menu.entrega, href: `${base}#${ANCLAS.entrega}` },
  ...(opcionalEnMenu ? [{ texto: negocio.textos.menu[opcionalEnMenu], href: hrefSeccion(opcionalEnMenu) }] : []),
  { texto: negocio.textos.menu.contacto, href: `${base}#${ANCLAS.contacto}` },
];

/* ---------- Datos de ejemplo que se publican ---------- */

const pendientes: string[] = [];
const bloquesNegocio: { clave: keyof Negocio; nombre: string; publicado: boolean }[] = [
  { clave: 'sitio', nombre: 'dirección del sitio (sitio.url)', publicado: true },
  { clave: 'contacto', nombre: 'WhatsApp y teléfono (contacto)', publicado: true },
  { clave: 'direccion', nombre: 'dirección', publicado: true },
  { clave: 'horarios', nombre: 'horarios', publicado: true },
  { clave: 'entrega', nombre: 'entrega', publicado: true },
  { clave: 'redes', nombre: 'redes', publicado: negocio.redes.lista.length > 0 },
  { clave: 'textos', nombre: 'textos', publicado: true },
];
for (const b of bloquesNegocio) {
  const bloque = negocio[b.clave] as { esEjemplo?: boolean };
  if (b.publicado && bloque.esEjemplo) pendientes.push(`negocio.json → ${b.nombre}`);
}
if (numeroWhatsappEsEjemplo && !negocio.contacto.esEjemplo) {
  pendientes.push(`negocio.json → contacto.whatsapp: ${negocio.contacto.whatsapp} es el número de ejemplo`);
}

function contarEjemplos(archivo: string, lista: { esEjemplo?: boolean }[], nombre: (e: never) => string) {
  const marcados = lista.filter((e) => e.esEjemplo);
  if (marcados.length > 0) {
    pendientes.push(`${archivo} → ${marcados.map((e) => nombre(e as never)).join(', ')}`);
  }
}
contarEjemplos('productos.json', productos, (p: { id: string }) => p.id);
if (resenas) contarEjemplos('resenas.json', resenas.lista, (r: { nombre: string }) => r.nombre);
if (galeria) contarEjemplos('galeria.json', galeria.lista, (g: { archivo: string }) => g.archivo);
if (promociones) contarEjemplos('promociones.json', promociones.lista, (p: { titulo: string }) => p.titulo);
if (recetas) contarEjemplos('recetas.json', recetas.lista, (r: { titulo: string }) => r.titulo);
if (preguntasFrecuentes)
  contarEjemplos('preguntas-frecuentes.json', preguntasFrecuentes.lista, (p: { pregunta: string }) => p.pregunta);

export const datosDeEjemplo = { hay: pendientes.length > 0, pendientes };

/** Las páginas no se indexan mientras haya datos de ejemplo o el sitio sea temporal. */
export const noIndexar = datosDeEjemplo.hay || negocio.sitio.temporal;
const pendientesPublicacion: string[] = [];
if (!negocio.direccion.calle && !negocio.direccion.enlaceMapa) {
  pendientesPublicacion.push(
    'negocio.json → direccion: falta la dirección exacta (calle y número, o enlaceMapa). Mientras tanto se muestra "Consultanos la dirección exacta por WhatsApp" en lugar de "Cómo llegar".',
  );
}
if (negocio.sitio.temporal) {
  pendientesPublicacion.push('negocio.json → sitio.temporal está en true: todas las páginas llevan noindex. Ponelo en false al pasar al dominio definitivo.');
}

/* ---------- Fotos y videos que faltan ---------- */

function revisarArchivo(ruta: string | undefined, tipo: 'foto' | 'video', donde: string) {
  if (!ruta || existeArchivo(ruta, tipo)) return;
  const carpeta = tipo === 'foto' ? 'contenido/fotos' : 'contenido/videos';
  const parecido = sugerirArchivo(ruta, tipo);
  const pista = parecido ? ` ¿Quisiste decir "${parecido}"?` : '';
  const efecto = tipo === 'foto' ? 'Se usa un dibujo de reemplazo.' : 'El video no se muestra.';
  advertencias.push(`Falta ${tipo === 'foto' ? 'la foto' : 'el video'} "${normalizarRuta(ruta, tipo)}" en ${carpeta} (${donde}).${pista} ${efecto}`);
}

revisarArchivo(negocio.textos.inicio.imagen, 'foto', 'negocio.json → textos.inicio');
for (const p of productos) revisarArchivo(p.imagen, 'foto', `productos.json → ${p.id}`);
for (const g of galeria?.lista ?? []) {
  if (g.tipo === 'foto') revisarArchivo(g.archivo, 'foto', 'galeria.json');
  else {
    revisarArchivo(g.archivo, 'video', 'galeria.json');
    revisarArchivo(g.portada, 'foto', `galeria.json → portada de ${g.archivo}`);
  }
}
for (const r of recetas?.lista ?? []) revisarArchivo(r.imagen, 'foto', `recetas.json → ${r.titulo}`);
for (const p of promociones?.lista ?? []) revisarArchivo(p.imagen, 'foto', `promociones.json → ${p.titulo}`);

/* ---------- Reporte en la consola (una vez por build) ---------- */

const g = globalThis as { __todoCerdoReporte?: string };
const reporte = [
  advertencias.length > 0 ? `\n⚠️  Advertencias del contenido:\n${advertencias.map((a) => `  • ${a}`).join('\n')}` : '',
  pendientes.length > 0
    ? `\n📝 Datos de ejemplo que se publican y hay que reemplazar (mientras quede alguno, se ve la franja "Sitio de muestra" y la página no aparece en buscadores):\n${pendientes
        .map((p) => `  • ${p}`)
        .join('\n')}`
    : '\n✅ No quedan datos de ejemplo publicados.',
  pendientesPublicacion.length > 0
    ? `\n🌐 Pendientes antes de publicar:\n${pendientesPublicacion.map((p) => `  • ${p}`).join('\n')}`
    : '',
].join('\n');
if (g.__todoCerdoReporte !== reporte) {
  g.__todoCerdoReporte = reporte;
  console.warn(reporte + '\n');
}
