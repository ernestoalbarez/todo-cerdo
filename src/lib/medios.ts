/**
 * Fotos y videos del negocio.
 *
 * El navegador no puede leer carpetas. Al generar el sitio, el plugin
 * src/build/plugin-medios.mjs arma el módulo "virtual:medios" con importaciones
 * SOLO para los archivos que algún JSON publicado menciona. Así, a dist/ llega
 * únicamente lo que se usa.
 */
import type { ImageMetadata } from 'astro';
import { archivosFotos, archivosVideos, fotos, videos, reemplazos } from 'virtual:medios';
import { normalizarRuta } from './rutas.mjs';

export { normalizarRuta };

type Tipo = 'foto' | 'video';
const lista = (tipo: Tipo) => (tipo === 'foto' ? archivosFotos : archivosVideos);

export function existeArchivo(ruta: string, tipo: Tipo): boolean {
  return lista(tipo).includes(normalizarRuta(ruta, tipo));
}

/** Si falta un archivo, busca uno parecido (otra extensión o mayúsculas distintas). */
export function sugerirArchivo(ruta: string, tipo: Tipo): string | null {
  const buscado = normalizarRuta(ruta, tipo).toLowerCase();
  const sinExt = (s: string) => s.toLowerCase().replace(/\.[^./]+$/, '');
  const existentes = lista(tipo);
  return (
    existentes.find((e) => e.toLowerCase() === buscado) ??
    existentes.find((e) => sinExt(e) === sinExt(buscado)) ??
    null
  );
}

/** Devuelve la imagen pedida, o un dibujo de reemplazo si el archivo no existe. */
export async function cargarFoto(
  ruta: string | undefined,
  reemplazo = 'generico',
): Promise<{ imagen: ImageMetadata; esReemplazo: boolean }> {
  const cargar = ruta ? fotos[normalizarRuta(ruta, 'foto')] : undefined;
  if (cargar) return { imagen: (await cargar()).default, esReemplazo: false };
  const cargarReemplazo = reemplazos[reemplazo] ?? reemplazos.generico;
  if (!cargarReemplazo) throw new Error('Falta el dibujo de reemplazo src/placeholders/generico.svg');
  return { imagen: (await cargarReemplazo()).default, esReemplazo: true };
}

/** Devuelve la URL pública del video, o null si el archivo no existe. */
export async function urlVideo(ruta: string): Promise<string | null> {
  const cargar = videos[normalizarRuta(ruta, 'video')];
  return cargar ? (await cargar()).default : null;
}
