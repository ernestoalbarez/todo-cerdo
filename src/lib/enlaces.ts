/** Enlaces de teléfono y mapa. Solo se usan cuando el dato está confirmado (sin esEjemplo). */
import type { Negocio } from './esquemas';

/** "+54 11 4567-8901" → "tel:+541145678901" (formato internacional, validado en el esquema). */
export function enlaceTelefono(telefonoInternacional: string): string {
  return `tel:${telefonoInternacional.replace(/[^\d+]/g, '')}`;
}

/**
 * Usa direccion.enlaceMapa si está; si no, arma una búsqueda de la dirección en Google Maps.
 * Sin calle ni enlaceMapa devuelve null: no se puede llevar a un lugar exacto.
 */
export function enlaceMapa(direccion: Negocio['direccion']): string | null {
  if (direccion.enlaceMapa) return direccion.enlaceMapa;
  if (!direccion.calle) return null;
  const consulta = [direccion.calle, direccion.localidad, direccion.provincia].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(consulta)}`;
}
