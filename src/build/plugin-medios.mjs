/**
 * Plugin de Vite: módulo virtual "virtual:medios".
 *
 * El navegador no puede leer carpetas, y import.meta.glob publicaría TODOS los
 * archivos de contenido/fotos y contenido/videos aunque nadie los use. Este
 * plugin, al generar el sitio, lee los JSON (respetando secciones.json) y crea
 * importaciones solo para los archivos que algún JSON menciona y que existen.
 * También exporta la lista de nombres de archivo para avisar si falta alguno.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { normalizarRuta, EXT_FOTOS, EXT_VIDEOS } from '../lib/rutas.mjs';

const ID = 'virtual:medios';
const ID_RESUELTO = '\0' + ID;

const ARCHIVOS_OPCIONALES = {
  resenas: 'resenas.json',
  galeria: 'galeria.json',
  promociones: 'promociones.json',
  recetas: 'recetas.json',
  preguntasFrecuentes: 'preguntas-frecuentes.json',
};

function listar(dir, extension) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true })
    .map(String)
    .filter((f) => extension.test(f))
    .map((f) => f.split(sep).join('/'));
}

function leerJson(ruta) {
  try {
    return JSON.parse(readFileSync(ruta, 'utf8'));
  } catch {
    return null; // los errores de formato los explica src/lib/contenido.ts
  }
}

function textos(valor, salida = []) {
  if (typeof valor === 'string') salida.push(valor);
  else if (Array.isArray(valor)) valor.forEach((v) => textos(v, salida));
  else if (valor && typeof valor === 'object') Object.values(valor).forEach((v) => textos(v, salida));
  return salida;
}

export default function pluginMedios() {
  let raiz = process.cwd();

  function generar() {
    const dirContenido = join(raiz, 'contenido');
    const dirFotos = join(dirContenido, 'fotos');
    const dirVideos = join(dirContenido, 'videos');
    const dirReemplazos = join(raiz, 'src', 'placeholders');

    const fotos = listar(dirFotos, EXT_FOTOS);
    const videos = listar(dirVideos, EXT_VIDEOS);
    const reemplazos = listar(dirReemplazos, /\.svg$/i).map((f) => f.replace(/\.svg$/i, ''));

    // Solo los archivos de las secciones que se publican.
    const secciones = leerJson(join(dirContenido, 'secciones.json')) ?? {};
    const jsons = ['negocio.json', 'productos.json'];
    for (const [clave, archivo] of Object.entries(ARCHIVOS_OPCIONALES)) {
      if (secciones[clave] === true) jsons.push(archivo);
    }

    const usadasFotos = new Set();
    const usadosVideos = new Set();
    for (const archivo of jsons) {
      for (const t of textos(leerJson(join(dirContenido, archivo)))) {
        const f = normalizarRuta(t, 'foto');
        if (fotos.includes(f)) usadasFotos.add(f);
        const v = normalizarRuta(t, 'video');
        if (videos.includes(v)) usadosVideos.add(v);
      }
    }

    // Dibujos de reemplazo: el genérico y el de cada categoría con productos sin foto.
    const usadosReemplazos = new Set(reemplazos.includes('generico') ? ['generico'] : []);
    const productos = leerJson(join(dirContenido, 'productos.json'))?.productos;
    if (Array.isArray(productos)) {
      for (const p of productos) {
        const tieneFoto = typeof p?.imagen === 'string' && fotos.includes(normalizarRuta(p.imagen, 'foto'));
        if (!tieneFoto && reemplazos.includes(p?.categoria)) usadosReemplazos.add(p.categoria);
      }
    }

    const imp = (ruta) => JSON.stringify('/' + relative(raiz, ruta).split(sep).join('/'));
    const mapa = (items, a) => `{\n${[...items].map((k) => `  ${JSON.stringify(k)}: () => import(${a(k)}),`).join('\n')}\n}`;

    return [
      `export const archivosFotos = ${JSON.stringify(fotos)};`,
      `export const archivosVideos = ${JSON.stringify(videos)};`,
      `export const fotos = ${mapa(usadasFotos, (k) => imp(join(dirFotos, k)))};`,
      `export const videos = ${mapa(usadosVideos, (k) => imp(join(dirVideos, k)).replace(/"$/, '?url"'))};`,
      `export const reemplazos = ${mapa(usadosReemplazos, (k) => imp(join(dirReemplazos, k + '.svg')))};`,
    ].join('\n');
  }

  return {
    name: 'todo-cerdo:medios',
    configResolved(config) {
      raiz = config.root;
    },
    resolveId(id) {
      if (id === ID) return ID_RESUELTO;
    },
    load(id) {
      if (id !== ID_RESUELTO) return;
      for (const f of readdirSync(join(raiz, 'contenido')).filter((f) => f.endsWith('.json'))) {
        this.addWatchFile(join(raiz, 'contenido', f));
      }
      return generar();
    },
    configureServer(server) {
      // En modo desarrollo: si cambia un JSON o se agrega/borra un archivo, se regenera.
      const carpeta = join(raiz, 'contenido');
      server.watcher.add(carpeta);
      const refrescar = (archivo) => {
        if (!archivo.startsWith(carpeta)) return;
        for (const entorno of Object.values(server.environments ?? {})) {
          const m = entorno.moduleGraph?.getModuleById(ID_RESUELTO);
          if (m) entorno.moduleGraph.invalidateModule(m);
        }
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', refrescar);
      server.watcher.on('unlink', refrescar);
      server.watcher.on('change', refrescar);
    },
  };
}
