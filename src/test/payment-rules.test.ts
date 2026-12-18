import { describe, expect, it } from "vitest";

import { paymentCoversOrder } from "@/lib/payment-rules";
import { PDF_CURRENCY, PDF_PRICE, formatPrice } from "@/lib/pricing";

const order = { amount: 1000, currency: "ARS" };

describe("precio del PDF", () => {
  it("es un pago único de $1.000 ARS", () => {
    expect(PDF_PRICE).toBe(1000);
    expect(PDF_CURRENCY).toBe("ARS");
    expect(formatPrice()).toBe("$1.000");
  });
});

describe("habilitación de la descarga", () => {
  it("se habilita con un pago aprobado por el monto exacto", () => {
    expect(
      paymentCoversOrder({ status: "approved", currency_id: "ARS", transaction_amount: 1000 }, order),
    ).toBe(true);
  });

  it("no se habilita si el pago no está aprobado", () => {
    for (const status of ["pending", "in_process", "rejected", "cancelled"]) {
      expect(
        paymentCoversOrder({ status, currency_id: "ARS", transaction_amount: 1000 }, order),
      ).toBe(false);
    }
  });

  it("no se habilita si el monto o la moneda no coinciden", () => {
    expect(
      paymentCoversOrder({ status: "approved", currency_id: "ARS", transaction_amount: 10 }, order),
    ).toBe(false);
    expect(
      paymentCoversOrder({ status: "approved", currency_id: "CLP", transaction_amount: 1000 }, order),
    ).toBe(false);
  });
});
