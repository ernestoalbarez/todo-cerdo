declare module 'virtual:medios' {
  import type { ImageMetadata } from 'astro';
  type Cargador<T> = Record<string, () => Promise<T>>;
  /** Todos los archivos que existen en contenido/fotos (solo nombres). */
  export const archivosFotos: string[];
  /** Todos los archivos que existen en contenido/videos (solo nombres). */
  export const archivosVideos: string[];
  /** Solo las fotos que algún JSON publicado menciona. */
  export const fotos: Cargador<{ default: ImageMetadata }>;
  /** Solo los videos que algún JSON publicado menciona. */
  export const videos: Cargador<{ default: string }>;
  /** Dibujos de reemplazo necesarios (src/placeholders). */
  export const reemplazos: Cargador<{ default: ImageMetadata }>;
}
