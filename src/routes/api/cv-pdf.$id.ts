import { createFileRoute } from "@tanstack/react-router";

import { orderIdSchema } from "@/lib/cv.schema";

export const Route = createFileRoute("/api/cv-pdf/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const parsed = orderIdSchema.safeParse({ id: params.id });
        if (!parsed.success) return new Response("No encontrado", { status: 404 });

        const { getOrder } = await import("@/lib/orders.server");
        const order = await getOrder(parsed.data.id);
        if (!order) return new Response("No encontrado", { status: 404 });
        // El PDF limpio solo se entrega con el pago aprobado.
        if (order.status !== "paid") {
          return new Response("El pago de este CV todavía no fue aprobado.", { status: 402 });
        }

        const { buildCvPdf } = await import("@/lib/cv-pdf.server");
        const bytes = await buildCvPdf(order.input.personal, order.content);
        const slug =
          order.input.personal.nombre
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-zA-Z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "") || "CV";

        return new Response(new Uint8Array(bytes).buffer, {
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="CV-${slug}.pdf"`,
            "Cache-Control": "private, no-store",
          },
        });
      },
    },
  },
});
