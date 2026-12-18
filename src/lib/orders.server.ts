import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Json } from "@/integrations/supabase/types";

import { cvContentSchema, cvInputSchema, type CvContent, type CvInput, type OrderStatus } from "./cv.schema";
import { PDF_CURRENCY, PDF_PRICE } from "./pricing";

export type Order = {
  id: string;
  status: OrderStatus;
  amount: number;
  currency: string;
  mpPaymentId: string | null;
  input: CvInput;
  content: CvContent;
};

export async function createOrder(input: CvInput, content: CvContent): Promise<string> {
  const { data, error } = await supabaseAdmin
    .from("cv_orders")
    .insert({
      raw_input: input as unknown as NonNullable<Json>,
      cv_content: content as unknown as NonNullable<Json>,
      amount: PDF_PRICE,
      currency: PDF_CURRENCY,
    })
    .select("id")
    .single();
  if (error) throw new Error(`No se pudo guardar el CV: ${error.message}`);
  return data.id;
}

export async function getOrder(id: string): Promise<Order | null> {
  const { data, error } = await supabaseAdmin
    .from("cv_orders")
    .select("id, status, amount, currency, mp_payment_id, raw_input, cv_content")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`No se pudo leer el CV: ${error.message}`);
  if (!data) return null;
  return {
    id: data.id,
    status: data.status as OrderStatus,
    amount: Number(data.amount),
    currency: data.currency,
    mpPaymentId: data.mp_payment_id,
    input: cvInputSchema.parse(data.raw_input),
    content: cvContentSchema.parse(data.cv_content),
  };
}

// Solo pasa de pendiente a pagado una vez, aunque el mismo pago se confirme varias veces.
export async function markOrderPaid(id: string, paymentId: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from("cv_orders")
    .update({ status: "paid", mp_payment_id: paymentId, paid_at: new Date().toISOString() })
    .eq("id", id)
    .eq("status", "pending");
  if (error) throw new Error(`No se pudo registrar el pago: ${error.message}`);
}

export async function markOrderRefunded(id: string, paymentId: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from("cv_orders")
    .update({ status: "refunded" })
    .eq("id", id)
    .eq("status", "paid")
    .eq("mp_payment_id", paymentId);
  if (error) throw new Error(`No se pudo registrar el reembolso: ${error.message}`);
}
