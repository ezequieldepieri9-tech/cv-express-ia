export type PaymentFacts = {
  status: string;
  currency_id: string;
  transaction_amount: number;
};

export type OrderFacts = { amount: number; currency: string };

// Un pago habilita la descarga solo si está aprobado y coincide en moneda y monto con el pedido.
export function paymentCoversOrder(payment: PaymentFacts, order: OrderFacts): boolean {
  return (
    payment.status === "approved" &&
    payment.currency_id === order.currency &&
    Math.abs(payment.transaction_amount - order.amount) < 0.005
  );
}
