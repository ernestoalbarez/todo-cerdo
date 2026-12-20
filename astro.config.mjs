// @ts-check
import { defineConfig } from 'astro/config';
import { readFileSync } from 'node:fs';
import pluginMedios from './src/build/plugin-medios.mjs';

// La dirección del sitio se edita en un solo lugar: contenido/negocio.json → sitio.url
// (Si el archivo tiene un error, acá se ignora: el build lo explica en español más adelante.)
let negocio;
try {
  negocio = JSON.parse(readFileSync(new URL('./contenido/negocio.json', import.meta.url), 'utf8'));
} catch {
  negocio = undefined;
}

export default defineConfig({
  site: negocio?.sitio?.url || undefined,
  trailingSlash: 'ignore',
  // CSS incrustado en cada página: es chico y así no bloquea la primera vista con otra descarga.
  build: { format: 'directory', inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  vite: {
    plugins: [pluginMedios()],
    // Los videos nunca se incrustan en el HTML: siempre se publican como archivo aparte.
    build: { assetsInlineLimit: (archivo) => (/\.(mp4|webm)$/i.test(archivo) ? false : undefined) },
  },
});
