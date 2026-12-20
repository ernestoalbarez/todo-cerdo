/**
 * Esquemas de los archivos de contenido (carpeta /contenido).
 * Si un JSON no cumple estas reglas, el build se detiene con un error en español
 * que indica archivo, elemento y campo.
 */
import { z } from 'astro/zod';

/* ---------- Mensajes de error en lenguaje simple ---------- */

const tipos: Record<string, string> = {
  string: 'un texto entre comillas',
  number: 'un número, sin comillas',
  boolean: 'true o false, sin comillas',
  array: 'una lista entre corchetes [ ]',
  object: 'un bloque entre llaves { }',
};

function mostrar(valor: unknown): string {
  if (valor === undefined) return 'nada';
  if (typeof valor === 'string') return `"${valor}"`;
  try {
    return JSON.stringify(valor);
  } catch {
    return String(valor);
  }
}

z.config({
  customError: (iss) => {
    switch (iss.code) {
      case 'invalid_type': {
        if (iss.input === undefined) return 'Falta este campo.';
        const esperado = tipos[iss.expected] ?? iss.expected;
        let msj = `Tiene que ser ${esperado}. Escribiste ${mostrar(iss.input)}.`;
        if (iss.expected === 'number' && typeof iss.input === 'string') {
          const digitos = iss.input.replace(/[^\d]/g, '');
          if (digitos) msj += ` Escribilo así: ${digitos} (sin $, puntos ni comillas).`;
        }
        if (iss.expected === 'boolean' && (iss.input === 'true' || iss.input === 'false')) {
          msj += ` Sacale las comillas: ${iss.input}.`;
        }
        return msj;
      }
      case 'invalid_value':
        return `Tiene que ser uno de estos: ${iss.values.map((v) => `"${String(v)}"`).join(', ')}. Escribiste ${mostrar(iss.input)}.`;
      case 'too_small':
        if (iss.origin === 'string') return 'No puede quedar vacío.';
        if (iss.origin === 'number') return `Tiene que ser mayor que ${String(iss.minimum)}.`;
        if (iss.origin === 'array') return `La lista tiene que tener al menos ${String(iss.minimum)} elemento(s).`;
        return undefined;
      case 'unrecognized_keys':
        return `${iss.keys.length > 1 ? 'Campos desconocidos' : 'Campo desconocido'}: ${iss.keys
          .map((k) => `"${k}"`)
          .join(', ')}. Revisá que esté bien escrito o borralo.`;
      default:
        return undefined; // usa el mensaje en español que trae Zod
    }
  },
});

/* ---------- Piezas reutilizables ---------- */

const texto = z.string().trim().min(1);
const textoOpcional = z.string().trim().optional();
const esEjemplo = z.boolean().optional();

const urlWeb = z
  .string()
  .trim()
  .refine((v) => /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(v), {
    message: 'Tiene que ser una dirección web completa, que empiece con https://',
  });

/** Ruta de un archivo dentro de contenido/fotos o contenido/videos. */
const rutaArchivo = z
  .string()
  .trim()
  .min(1)
  .refine((v) => !/^(https?:)?\/\//i.test(v), {
    message: 'No se pueden usar imágenes de internet. Guardá el archivo en la carpeta contenido y escribí su nombre, por ejemplo "productos/bondiola.jpg".',
  })
  .refine((v) => !v.includes('..') && !v.includes('\\'), {
    message: 'Escribí la ruta con barras normales y sin "..", por ejemplo "productos/bondiola.jpg".',
  });

const pideTextoAlternativo = {
  path: ['textoAlternativo'],
  message: 'Si tiene imagen, describila en "textoAlternativo" (lo leen las personas que no ven la pantalla).',
};
const conTextoAlternativo = (e: { imagen?: string; textoAlternativo?: string }) => !e.imagen || !!e.textoAlternativo;

const precio = z
  .number()
  .positive()
  .nullable()
  .optional();

/* ---------- negocio.json ---------- */

const NUMERO_EJEMPLO = '5491100000000';
export { NUMERO_EJEMPLO };

export const esquemaNegocio = z.strictObject({
  nombre: texto,
  sitio: z.strictObject({
    esEjemplo,
    url: urlWeb,
    /** true mientras el sitio esté en una dirección provisoria: todas las páginas llevan noindex. */
    temporal: z.boolean(),
  }),
  contacto: z.strictObject({
    esEjemplo,
    whatsapp: z
      .string()
      .trim()
      .superRefine((v, ctx) => {
        if (!/^\d+$/.test(v)) {
          const digitos = v.replace(/\D/g, '');
          ctx.addIssue({
            code: 'custom',
            message: `Tiene que tener solo números, sin +, espacios ni guiones. Escribiste "${v}"${
              digitos ? `; probá con "${digitos}"` : ''
            }. Para celulares de Argentina: 549 + código de área sin 0 + número sin 15.`,
          });
          return;
        }
        if (v.length < 10 || v.length > 15) {
          ctx.addIssue({
            code: 'custom',
            message: `Tiene ${v.length} números; un número internacional tiene entre 10 y 15. Para celulares de Argentina: 549 + código de área sin 0 + número sin 15 (por ejemplo 5491123456789).`,
          });
          return;
        }
        if (v.startsWith('54') && !v.startsWith('549')) {
          ctx.addIssue({
            code: 'custom',
            message: `Los celulares de Argentina empiezan con 549. Escribiste "${v}"; probá con "549${v.slice(2)}".`,
          });
        }
      }),
    /** Como se muestra en pantalla, en el formato habitual: "011 4567-8901" o "011 15 2345-6789". */
    telefono: textoOpcional,
    /** Para el enlace tel:. Formato internacional: +54, 9 si es celular, código de área sin 0, número sin 15. */
    telefonoInternacional: z
      .string()
      .trim()
      .refine((v) => /^\+54\d{10,11}$/.test(v.replace(/[\s-]/g, '')), {
        message:
          'Escribilo en formato internacional: +54, después 9 si es celular, el código de área sin el 0 y el número sin el 15. Ejemplos: fijo 011 4567-8901 → "+541145678901"; celular 011 15 2345-6789 → "+5491123456789".',
      })
      .optional(),
    mensajeInicial: texto,
    mensajeProducto: texto.refine((v) => v.includes('{producto}'), {
      message: 'Tiene que incluir {producto}, que se reemplaza por el nombre del producto. Ejemplo: "Hola, quiero pedir {producto}".',
    }),
  }).superRefine((c, ctx) => {
    if (c.telefono && !c.telefonoInternacional) {
      ctx.addIssue({
        code: 'custom',
        path: ['telefonoInternacional'],
        message:
          'Si cargás "telefono", agregá también "telefonoInternacional" para que el número se pueda tocar y llamar. Ejemplo: fijo 011 4567-8901 → "+541145678901"; celular 011 15 2345-6789 → "+5491123456789".',
      });
    }
    if (c.telefono && /[^\d\s()+-]/.test(c.telefono)) {
      ctx.addIssue({
        code: 'custom',
        path: ['telefono'],
        message: `Usá solo números, espacios, guiones y paréntesis. Escribiste "${c.telefono}".`,
      });
    }
  }),
  direccion: z.strictObject({
    esEjemplo,
    /** Calle y número. Opcional: si falta (y no hay enlaceMapa), se muestra "Consultanos la dirección exacta". */
    calle: textoOpcional,
    localidad: texto,
    provincia: textoOpcional,
    referencia: textoOpcional,
    enlaceMapa: z.union([z.literal(''), urlWeb]).optional(),
  }),
  horarios: z.strictObject({
    esEjemplo,
    lista: z.array(z.strictObject({ dias: texto, horas: texto })).min(1),
    nota: textoOpcional,
  }),
  entrega: z.strictObject({
    esEjemplo,
    retiroEnLocal: z.boolean(),
    envioADomicilio: z.boolean(),
    zonas: z.array(texto),
    /** Si falta, la web muestra "Consultanos por WhatsApp". */
    dias: textoOpcional,
    costo: textoOpcional,
    condiciones: z.array(texto),
    formasDePago: z.array(texto),
  }),
  redes: z.strictObject({
    esEjemplo,
    lista: z.array(z.strictObject({ nombre: texto, usuario: textoOpcional, url: urlWeb })),
  }),
  textos: z.strictObject({
    esEjemplo,
    descripcion: texto,
    inicio: z
      .strictObject({ titulo: texto, bajada: texto, imagen: rutaArchivo.optional(), textoAlternativo: textoOpcional })
      .refine(conTextoAlternativo, pideTextoAlternativo),
    botones: z.strictObject({
      pedirWhatsapp: texto,
      pedirProducto: texto,
      verProductos: texto,
      verTodos: texto,
    }),
    productos: z.strictObject({
      tituloDestacados: texto,
      tituloCatalogo: texto,
      bajadaCatalogo: textoOpcional,
      todas: texto,
      filtrar: texto,
      consultarPrecio: texto,
      sinStock: texto,
      catalogoVacio: texto,
      unidades: z.strictObject({ kg: texto, unidad: texto, pack: texto }),
    }),
    comoPedir: z.strictObject({
      titulo: texto,
      pasos: z.array(z.strictObject({ titulo: texto, texto: texto })).length(3, {
        message: 'Tienen que ser exactamente 3 pasos.',
      }),
    }),
    entrega: z.strictObject({
      titulo: texto,
      retiro: texto,
      envio: texto,
      zonas: texto,
      dias: texto,
      costo: texto,
      condiciones: texto,
      pagos: texto,
      disponible: texto,
      noDisponible: texto,
      consultar: texto,
      /** Mensaje de WhatsApp de "Consultanos por WhatsApp" cuando falta cada dato. */
      consultas: z.strictObject({ zonas: texto, dias: texto, costo: texto, condiciones: texto, pagos: texto }),
    }),
    contacto: z.strictObject({
      titulo: texto,
      direccion: texto,
      horarios: texto,
      telefono: texto,
      redes: texto,
      whatsapp: texto,
      comoLlegar: texto,
      consultarDireccion: texto,
      mensajeDireccion: texto,
    }),
    menu: z.strictObject({
      productos: texto,
      comoPedir: texto,
      entrega: texto,
      contacto: texto,
      resenas: texto,
      recetas: texto,
      preguntasFrecuentes: texto,
      promociones: texto,
      galeria: texto,
    }),
    secciones: z.strictObject({
      resenas: texto,
      galeria: texto,
      promociones: texto,
      recetas: texto,
      preguntasFrecuentes: texto,
    }),
    avisoNumeroEjemplo: z.strictObject({ titulo: texto, texto: texto, mensaje: texto, cerrar: texto }),
    avisoMuestra: texto,
    marcaEjemplo: texto,
    resenas: z.strictObject({ etiquetaEjemplo: texto }),
    recetas: z.strictObject({
      verPasos: texto,
      ingredientes: texto,
      pasos: texto,
      tiempo: texto,
      porciones: texto,
      bajada: texto,
      verTodas: texto,
    }),
    /** Título y descripción de cada página (pestaña del navegador, buscadores y vista previa al compartir). */
    paginas: z.strictObject({
      inicio: z.strictObject({ titulo: texto, descripcion: texto }),
      productos: z.strictObject({ titulo: texto, descripcion: texto }),
      categoria: z.strictObject({
        descripcion: texto.refine((v) => v.includes('{categoria}'), {
          message: 'Tiene que incluir {categoria}. Ejemplo: "{categoria}: {productos}. Pedilos por WhatsApp."',
        }),
      }),
      recetas: z.strictObject({ titulo: texto, descripcion: texto }),
      imagenCompartir: texto,
    }),
    promociones: z.strictObject({
      pedir: texto,
      mensaje: texto.refine((v) => v.includes('{promocion}'), {
        message: 'Tiene que incluir {promocion}. Ejemplo: "Hola, quiero la promoción {promocion}."',
      }),
      validaHasta: texto.refine((v) => v.includes('{fecha}'), {
        message: 'Tiene que incluir {fecha}. Ejemplo: "Válida hasta el {fecha}."',
      }),
    }),
    galeria: z.strictObject({ sinVideo: texto, descargar: texto }),
    pie: z.strictObject({ frase: textoOpcional, derechos: texto }),
    accesibilidad: z.strictObject({
      saltarContenido: texto,
      menu: texto,
      inicio: texto,
      pedirProducto: texto.refine((v) => v.includes('{producto}'), {
        message: 'Tiene que incluir {producto}. Ejemplo: "Pedir {producto} por WhatsApp".',
      }),
    }),
    noEncontrada: z.strictObject({ titulo: texto, texto: texto, volver: texto }),
  }),
});

/* ---------- productos.json ---------- */

export const UNIDADES = ['kg', 'unidad', 'pack'] as const;

const esquemaProducto = z.strictObject({
  id: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, {
      message: 'Usá solo minúsculas, números y guiones, sin espacios ni tildes. Ejemplo: "jamon-cocido".',
    }),
  nombre: texto,
  descripcion: textoOpcional,
  categoria: texto,
  precio,
  unidad: z.enum(UNIDADES),
  imagen: rutaArchivo.optional(),
  textoAlternativo: textoOpcional,
  disponible: z.boolean(),
  destacado: z.boolean(),
  esEjemplo,
});

export const esquemaProductos = z
  .strictObject({
    categorias: z.array(
      z.strictObject({
        id: z
          .string()
          .trim()
          .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, {
            message: 'Usá solo minúsculas, números y guiones, sin espacios ni tildes. Ejemplo: "para-la-parrilla".',
          }),
        nombre: texto,
      }),
    ),
    productos: z.array(esquemaProducto),
  })
  // Comprobaciones cruzadas. Corren siempre (when), aunque haya otros errores,
  // así se ven todos los problemas de una vez. Por eso leen los datos con cuidado.
  .superRefine(
    (datos, ctx) => {
      const lista = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
      type Crudo = Record<string, unknown>;
      const categorias = lista<Crudo>(datos?.categorias);
      const idsCategorias = categorias.map((c) => c?.id).filter((id): id is string => typeof id === 'string');
      const vistosCat = new Set<string>();
      categorias.forEach((c, i) => {
        if (typeof c?.id !== 'string') return;
        if (vistosCat.has(c.id)) {
          ctx.addIssue({ code: 'custom', path: ['categorias', i, 'id'], message: `La categoría "${c.id}" está repetida.` });
        }
        vistosCat.add(c.id);
      });
      const vistos = new Set<string>();
      lista<Crudo>(datos?.productos).forEach((p, i) => {
        if (!p || typeof p !== 'object') return;
        if (typeof p.id === 'string') {
          if (vistos.has(p.id)) {
            ctx.addIssue({ code: 'custom', path: ['productos', i, 'id'], message: `El id "${p.id}" está repetido. Cada producto necesita un id distinto.` });
          }
          vistos.add(p.id);
        }
        if (typeof p.categoria === 'string' && p.categoria.trim() && !idsCategorias.includes(p.categoria)) {
          ctx.addIssue({
            code: 'custom',
            path: ['productos', i, 'categoria'],
            message: `La categoría "${p.categoria}" no existe. Usá una de estas: ${idsCategorias.map((c) => `"${c}"`).join(', ')}, o agregala en "categorias".`,
          });
        }
        if (p.imagen && !p.textoAlternativo) {
          ctx.addIssue({
            code: 'custom',
            path: ['productos', i, 'textoAlternativo'],
            message: 'Si el producto tiene imagen, describila en "textoAlternativo" (lo leen las personas que no ven la pantalla).',
          });
        }
      });
    },
    { when: () => true },
  );

/* ---------- secciones.json ---------- */

export const SECCIONES_OPCIONALES = ['resenas', 'galeria', 'promociones', 'recetas', 'preguntasFrecuentes'] as const;
export type SeccionOpcional = (typeof SECCIONES_OPCIONALES)[number];

export const esquemaSecciones = z.strictObject({
  resenas: z.boolean(),
  galeria: z.boolean(),
  promociones: z.boolean(),
  recetas: z.boolean(),
  preguntasFrecuentes: z.boolean(),
});

/* ---------- Secciones opcionales ---------- */

export const esquemaResenas = z.strictObject({
  lista: z.array(z.strictObject({ nombre: texto, texto: texto, esEjemplo })),
});

export const esquemaGaleria = z.strictObject({
  lista: z.array(
    z.discriminatedUnion('tipo', [
      z.strictObject({
        tipo: z.literal('foto'),
        archivo: rutaArchivo,
        textoAlternativo: texto,
        pie: textoOpcional,
        esEjemplo,
      }),
      z.strictObject({
        tipo: z.literal('video'),
        archivo: rutaArchivo.refine((v) => /\.(mp4|webm)$/i.test(v), {
          message: 'El video tiene que ser .mp4 o .webm.',
        }),
        portada: rutaArchivo,
        descripcion: texto,
        pie: textoOpcional,
        esEjemplo,
      }),
    ], { error: () => 'El campo "tipo" tiene que ser "foto" o "video".' }),
  ),
});

export const esquemaPromociones = z.strictObject({
  lista: z.array(
    z.strictObject({
      titulo: texto,
      texto: texto,
      precio,
      /** Último día de la promoción, en formato AAAA-MM-DD. Vencida → no se publica (al volver a generar el sitio). */
      vigenteHasta: z
        .string()
        .trim()
        .refine((v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v + 'T00:00:00')), {
          message: 'Escribí la fecha como año-mes-día, con guiones. Ejemplo: "2027-01-31" para el 31 de enero de 2027.',
        })
        .optional(),
      /** Texto libre de vigencia, por ejemplo "Hasta agotar stock." */
      vigencia: textoOpcional,
      imagen: rutaArchivo.optional(),
      textoAlternativo: textoOpcional,
      esEjemplo,
    })
      .refine(conTextoAlternativo, pideTextoAlternativo)
      .refine((p) => !!p.vigenteHasta || !!p.vigencia, {
        path: ['vigenteHasta'],
        message: 'Toda promoción necesita vigencia: poné "vigenteHasta" (ej.: "2027-01-31") o "vigencia" (ej.: "Hasta agotar stock.").',
      }),
  ),
});

export const esquemaRecetas = z.strictObject({
  avisoCoccion: texto.refine((v) => /71\s*°?\s*C/i.test(v) && /term[oó]metro/i.test(v), {
    message: 'El aviso tiene que decir que el centro de la carne llega a 71 °C, medido con termómetro.',
  }),
  lista: z.array(
    z.strictObject({
      titulo: texto,
      resumen: textoOpcional,
      tiempo: textoOpcional,
      porciones: textoOpcional,
      ingredientes: z.array(texto).min(1),
      pasos: z.array(texto).min(1),
      imagen: rutaArchivo.optional(),
      textoAlternativo: textoOpcional,
      esEjemplo,
    }).refine(conTextoAlternativo, pideTextoAlternativo),
  ),
});

export const esquemaPreguntas = z.strictObject({
  lista: z.array(z.strictObject({ pregunta: texto, respuesta: texto, esEjemplo })),
});

export type Negocio = z.infer<typeof esquemaNegocio>;
export type Productos = z.infer<typeof esquemaProductos>;
export type Producto = Productos['productos'][number];
export type Categoria = Productos['categorias'][number];
export type Secciones = z.infer<typeof esquemaSecciones>;
export type Resenas = z.infer<typeof esquemaResenas>;
export type Galeria = z.infer<typeof esquemaGaleria>;
export type ElementoGaleria = Galeria['lista'][number];
export type Promociones = z.infer<typeof esquemaPromociones>;
export type Recetas = z.infer<typeof esquemaRecetas>;
export type Preguntas = z.infer<typeof esquemaPreguntas>;
