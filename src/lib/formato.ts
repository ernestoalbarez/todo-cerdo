const pesos = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });

/** 12900 → "$ 12.900" */
export function formatearPrecio(valor: number): string {
  return pesos.format(valor);
}

/** Reemplaza {clave} en una plantilla de texto. */
export function completar(plantilla: string, valores: Record<string, string>): string {
  return plantilla.replace(/\{(\w+)\}/g, (todo, clave: string) => valores[clave] ?? todo);
}
