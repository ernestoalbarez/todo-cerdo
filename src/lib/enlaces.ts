/** Enlaces de teléfono y mapa. Solo se usan cuando el dato está confirmado (sin esEjemplo). */
import type { Negocio } from './esquemas';

/** "11 2345-6789" → "tel:1123456789" (se conserva el + si está). */
export function enlaceTelefono(telefono: string): string {
  return `tel:${telefono.replace(/[^\d+]/g, '')}`;
}

/** Usa direccion.enlaceMapa si está; si no, arma una búsqueda de la dirección en Google Maps. */
export function enlaceMapa(direccion: Negocio['direccion']): string {
  if (direccion.enlaceMapa) return direccion.enlaceMapa;
  const consulta = [direccion.calle, direccion.localidad, direccion.provincia].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(consulta)}`;
}
