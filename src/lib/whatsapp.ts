/**
 * Única función que arma los enlaces de WhatsApp de todo el sitio.
 * Número: solo dígitos, formato internacional. Celulares de Argentina:
 * 549 + código de área sin 0 + número sin 15 (ej.: 011 15 2345-6789 → 5491123456789).
 */
import { NUMERO_EJEMPLO } from './esquemas';

export const ID_AVISO_NUMERO = 'aviso-whatsapp';

export function crearEnlaceWhatsApp(numero: string, mensaje: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}

/** Reemplaza {producto} en la plantilla por el nombre del producto. */
export function armarMensajeProducto(plantilla: string, producto: string): string {
  return plantilla.replaceAll('{producto}', producto);
}

/**
 * El número cuenta como de ejemplo si tiene la marca esEjemplo o si es el
 * número de ejemplo conocido, aunque alguien haya borrado la marca.
 */
export function esNumeroDeEjemplo(numero: string, marcaEjemplo?: boolean): boolean {
  return marcaEjemplo === true || numero === NUMERO_EJEMPLO;
}
