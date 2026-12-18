// Precio único de la descarga del PDF sin marca de agua.
export const PDF_PRICE = 1000;
export const PDF_CURRENCY = "ARS";

export function formatPrice(amount: number = PDF_PRICE): string {
  return `$${new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }).format(amount)}`;
}
