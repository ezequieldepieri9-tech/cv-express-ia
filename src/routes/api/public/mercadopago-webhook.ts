import { createFileRoute } from "@tanstack/react-router";

// Mercado Pago avisa acá cada cambio de estado de un pago. El aviso no trae firma,
// así que solo dispara la consulta: el estado y el monto se leen directamente de Mercado Pago.
async function handle(request: Request): Promise<Response> {
  const query = new URL(request.url).searchParams;
  let paymentId: string | null = null;
  if (query.get("type") === "payment") paymentId = query.get("data.id");
  else if (query.get("topic") === "payment") paymentId = query.get("id");

  if (!paymentId || !/^\d{1,30}$/.test(paymentId)) return new Response("ok");

  try {
    const { confirmPayment } = await import("@/lib/mercadopago.server");
    await confirmPayment(paymentId);
    return new Response("ok");
  } catch (error) {
    console.error(error);
    return new Response("error", { status: 500 });
  }
}

export const Route = createFileRoute("/api/public/mercadopago-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => handle(request),
      GET: async ({ request }) => handle(request),
    },
  },
});
