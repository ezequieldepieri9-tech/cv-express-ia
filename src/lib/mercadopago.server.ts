import { getOrder, markOrderPaid, markOrderRefunded, type Order } from "./orders.server";
import { paymentCoversOrder } from "./payment-rules";

const MP_API = "https://api.mercadopago.com";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class MercadoPagoNotConfiguredError extends Error {}

type MpPayment = {
  id: number | string;
  status: string;
  external_reference: string | null;
  currency_id: string;
  transaction_amount: number;
};

async function mp(path: string, init: { method?: string; body?: unknown } = {}): Promise<Response> {
  const token = process.env["MP_ACCESS_TOKEN"];
  if (!token) throw new MercadoPagoNotConfiguredError("Falta MP_ACCESS_TOKEN");
  return fetch(`${MP_API}/${path}`, {
    method: init.method ?? "GET",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    ...(init.body ? { body: JSON.stringify(init.body) } : {}),
  });
}

async function failure(path: string, response: Response): Promise<Error> {
  const body = await response.text();
  console.error(`Mercado Pago ${path} falló [${response.status}]: ${body}`);
  return new Error(`Mercado Pago ${path} falló [${response.status}]`);
}

export async function createCheckoutPreference(
  order: Order,
  urls: { baseUrl: string; notificationUrl: string },
): Promise<string> {
  const returnUrl = `${urls.baseUrl}/cv/${order.id}?pago=retorno`;
  const response = await mp("checkout/preferences", {
    method: "POST",
    body: {
      items: [
        {
          id: order.id,
          title: "CV Express IA: descarga de CV en PDF",
          quantity: 1,
          unit_price: order.amount,
          currency_id: order.currency,
        },
      ],
      external_reference: order.id,
      notification_url: urls.notificationUrl,
      back_urls: { success: returnUrl, pending: returnUrl, failure: returnUrl },
      auto_return: "approved",
    },
  });
  if (!response.ok) throw await failure("checkout/preferences", response);
  const json = (await response.json()) as { init_point?: string };
  if (!json.init_point) throw new Error("Mercado Pago no devolvió el enlace de pago");
  return json.init_point;
}

type Outcome = "paid" | "refunded" | "pending" | "ignored";

// Único lugar donde un pago cambia el estado de un pedido.
async function applyPayment(payment: MpPayment): Promise<Outcome> {
  const reference = payment.external_reference;
  if (!reference || !UUID_RE.test(reference)) return "ignored";
  const order = await getOrder(reference);
  if (!order) return "ignored";
  const paymentId = String(payment.id);

  if (payment.status === "approved") {
    if (!paymentCoversOrder(payment, order)) {
      console.warn(`Pago ${paymentId} no coincide con el pedido ${order.id}`);
      return "ignored";
    }
    await markOrderPaid(order.id, paymentId);
    return "paid";
  }
  if (payment.status === "refunded" || payment.status === "charged_back") {
    if (order.mpPaymentId !== paymentId) return "ignored";
    await markOrderRefunded(order.id, paymentId);
    return "refunded";
  }
  return "pending";
}

// Camino de la notificación: el aviso solo dispara la consulta; el estado se lee de Mercado Pago.
export async function confirmPayment(paymentId: string): Promise<Outcome> {
  const path = `v1/payments/${paymentId}`;
  const response = await mp(path);
  if (response.status === 404) return "ignored";
  if (!response.ok) throw await failure(path, response);
  return applyPayment((await response.json()) as MpPayment);
}

// Camino del regreso: busca los pagos del pedido y confirma el aprobado, si lo hay.
export async function verifyOrderPayment(orderId: string): Promise<"paid" | "pending" | "not_found"> {
  const order = await getOrder(orderId);
  if (!order) return "not_found";
  if (order.status === "paid") return "paid";
  const path = `v1/payments/search?external_reference=${orderId}&sort=date_created&criteria=desc`;
  const response = await mp(path);
  if (!response.ok) throw await failure("v1/payments/search", response);
  const json = (await response.json()) as { results?: MpPayment[] };
  const approved = (json.results ?? []).find((payment) => payment.status === "approved");
  if (!approved) return "pending";
  return (await applyPayment(approved)) === "paid" ? "paid" : "pending";
}
