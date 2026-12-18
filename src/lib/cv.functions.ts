import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";

import { cvInputSchema, orderIdSchema } from "./cv.schema";
import { GeminiNotConfiguredError, writeCvWithGemini } from "./gemini.server";
import {
  MercadoPagoNotConfiguredError,
  createCheckoutPreference,
  verifyOrderPayment,
} from "./mercadopago.server";
import { createOrder, getOrder } from "./orders.server";
import { resolveSiteUrls } from "./site-url.server";

type Failure = { ok: false; error: string };

export const generateCv = createServerFn({ method: "POST" })
  .inputValidator((data) => cvInputSchema.parse(data))
  .handler(async ({ data }): Promise<{ ok: true; id: string } | Failure> => {
    try {
      const content = await writeCvWithGemini(data);
      const id = await createOrder(data, content);
      return { ok: true, id };
    } catch (error) {
      if (error instanceof GeminiNotConfiguredError) {
        return { ok: false, error: "La redacción con IA todavía no está configurada." };
      }
      console.error(error);
      return { ok: false, error: "No pudimos generar tu CV. Probá de nuevo en unos segundos." };
    }
  });

export const getCv = createServerFn({ method: "GET" })
  .inputValidator((data) => orderIdSchema.parse(data))
  .handler(async ({ data }) => {
    const order = await getOrder(data.id);
    if (!order) throw notFound();
    return {
      id: order.id,
      status: order.status,
      amount: order.amount,
      personal: order.input.personal,
      content: order.content,
    };
  });

export const createCheckout = createServerFn({ method: "POST" })
  .inputValidator((data) => orderIdSchema.extend({ origin: z.string().max(300) }).parse(data))
  .handler(async ({ data }): Promise<{ ok: true; url: string } | Failure> => {
    const order = await getOrder(data.id);
    if (!order) return { ok: false, error: "No encontramos este CV." };
    if (order.status === "paid") return { ok: false, error: "Este CV ya está pago." };
    try {
      const urls = resolveSiteUrls(new URL(getRequest().url).hostname, data.origin);
      return { ok: true, url: await createCheckoutPreference(order, urls) };
    } catch (error) {
      if (error instanceof MercadoPagoNotConfiguredError) {
        return { ok: false, error: "El cobro con Mercado Pago todavía no está configurado." };
      }
      console.error(error);
      return { ok: false, error: "No pudimos iniciar el pago. Probá de nuevo en unos segundos." };
    }
  });

export const verifyPayment = createServerFn({ method: "POST" })
  .inputValidator((data) => orderIdSchema.parse(data))
  .handler(async ({ data }): Promise<{ status: "paid" | "pending" | "not_found" | "error" }> => {
    try {
      return { status: await verifyOrderPayment(data.id) };
    } catch (error) {
      console.error(error);
      return { status: "error" };
    }
  });
