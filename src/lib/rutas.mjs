// Normalización de rutas de fotos y videos. La usan el plugin de build y el sitio.

/**
 * Acepta "productos/a.jpg", "/productos/a.jpg" o "contenido/fotos/productos/a.jpg"
 * y devuelve siempre "productos/a.jpg".
 * @param {string} ruta
 * @param {'foto' | 'video'} tipo
 * @returns {string}
 */
export function normalizarRuta(ruta, tipo) {
  const carpeta = tipo === 'foto' ? 'fotos' : 'videos';
  return ruta
    .trim()
    .replace(/^\/+/, '')
    .replace(new RegExp(`^contenido/${carpeta}/`), '')
    .replace(new RegExp(`^${carpeta}/`), '');
}

export const EXT_FOTOS = /\.(jpe?g|png|webp|avif|svg)$/i;
export const EXT_VIDEOS = /\.(mp4|webm)$/i;
