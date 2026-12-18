import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Download, ExternalLink, Loader2, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { CvSheet } from "@/components/cv-sheet";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { createCheckout, getCv, verifyPayment } from "@/lib/cv.functions";
import { formatPrice } from "@/lib/pricing";

const cvQuery = (id: string) =>
  queryOptions({ queryKey: ["cv", id], queryFn: () => getCv({ data: { id } }) });

const MAX_CHECKS = 20;

export const Route = createFileRoute("/cv/$id")({
  validateSearch: (search: Record<string, unknown>): { pago?: "retorno" } =>
    search["pago"] === "retorno" ? { pago: "retorno" } : {},
  loader: ({ context, params }) => context.queryClient.ensureQueryData(cvQuery(params.id)),
  head: () => ({
    meta: [
      { title: "Vista previa de tu CV | CV Express IA" },
      { name: "description", content: "Revisá tu CV redactado con IA y descargalo en PDF." },
      { property: "og:title", content: "Vista previa de tu CV | CV Express IA" },
      { property: "og:description", content: "Revisá tu CV redactado con IA y descargalo en PDF." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CvPage,
  notFoundComponent: CvNotFound,
  errorComponent: CvError,
});

function CvNotFound() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="font-display text-4xl">No encontramos este CV</h1>
        <p className="mt-3 text-muted-foreground">Revisá el enlace o creá un CV nuevo.</p>
        <Button asChild className="mt-6">
          <Link to="/crear">Crear mi CV ahora</Link>
        </Button>
      </main>
    </div>
  );
}

function CvError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="font-display text-4xl">No pudimos cargar tu CV</h1>
        <p className="mt-3 text-muted-foreground">Probá de nuevo en unos segundos.</p>
        <Button
          className="mt-6"
          onClick={() => {
            void router.invalidate();
            reset();
          }}
        >
          Reintentar
        </Button>
      </main>
    </div>
  );
}

function CvPage() {
  const { id } = Route.useParams();
  const { pago } = Route.useSearch();
  const { data: cv } = useSuspenseQuery(cvQuery(id));
  const queryClient = useQueryClient();
  const startCheckout = useServerFn(createCheckout);
  const verify = useServerFn(verifyPayment);

  const paid = cv.status === "paid";
  const [checking, setChecking] = useState(pago === "retorno");
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);

  // Al volver de Mercado Pago, consulta el pago hasta que quede aprobado.
  useEffect(() => {
    if (paid || !checking) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let tries = 0;
    const run = async () => {
      let status = "error";
      try {
        status = (await verify({ data: { id } })).status;
      } catch {
        status = "error";
      }
      if (cancelled) return;
      if (status === "paid") {
        await queryClient.invalidateQueries({ queryKey: ["cv", id] });
        toast.success("¡Pago aprobado! Ya podés descargar tu CV.");
        setChecking(false);
        return;
      }
      tries += 1;
      if (tries >= MAX_CHECKS) {
        setChecking(false);
        toast.info("Todavía no vemos tu pago. Si ya pagaste, volvé a verificar en un momento.");
        return;
      }
      timer = setTimeout(() => void run(), 4000);
    };
    void run();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [paid, checking, id, verify, queryClient]);

  const checkout = useMutation({
    mutationFn: startCheckout,
    onSuccess: (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      if (window.self === window.top) {
        window.location.assign(result.url);
      } else {
        // Dentro de un marco no se puede abrir el pago: se ofrece en una pestaña nueva.
        setCheckoutUrl(result.url);
      }
    },
    onError: () => toast.error("No pudimos iniciar el pago. Probá de nuevo en unos segundos."),
  });

  return (
    <div className="min-h-screen">
      <SiteHeader>
        <Button asChild variant="ghost" size="sm">
          <Link to="/crear">Crear otro CV</Link>
        </Button>
      </SiteHeader>

      <main className="mx-auto w-full max-w-3xl px-5 pb-24 sm:px-8">
        <h1 className="font-display text-4xl tracking-tight sm:text-5xl">
          {paid ? "Tu CV está listo" : "Vista previa de tu CV"}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {paid
            ? "Tu pago fue aprobado. Descargá el PDF sin marca de agua."
            : "Así quedó tu currículum redactado por la IA. Descargalo en PDF, limpio y listo para enviar."}
        </p>

        <CvSheet personal={cv.personal} cv={cv.content} locked={!paid} className="mt-8" />

        <div className="mt-8 flex flex-col items-center gap-3 text-center">
          {paid ? (
            <>
              <p className="flex items-center gap-2 font-medium text-primary">
                <CheckCircle2 className="size-5" aria-hidden="true" />
                Pago aprobado
              </p>
              <Button asChild variant="highlight" size="xl" className="w-full sm:w-auto">
                <a href={`/api/cv-pdf/${id}`} download>
                  <Download aria-hidden="true" />
                  Descargar mi CV en PDF
                </a>
              </Button>
            </>
          ) : checking ? (
            <p className="flex items-center gap-2 font-medium" role="status">
              <Loader2 className="size-5 animate-spin text-primary" aria-hidden="true" />
              Verificando tu pago…
            </p>
          ) : (
            <>
              {checkoutUrl ? (
                <Button asChild variant="highlight" size="xl" className="w-full sm:w-auto">
                  <a
                    href={checkoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setChecking(true)}
                  >
                    <ExternalLink aria-hidden="true" />
                    Continuar en Mercado Pago
                  </a>
                </Button>
              ) : (
                <Button
                  variant="highlight"
                  size="xl"
                  className="h-auto min-h-14 w-full py-3 whitespace-normal sm:w-auto"
                  disabled={checkout.isPending}
                  onClick={() => checkout.mutate({ data: { id, origin: window.location.origin } })}
                >
                  {checkout.isPending ? (
                    <Loader2 className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Lock aria-hidden="true" />
                  )}
                  Descargar PDF sin marca de agua · {formatPrice(cv.amount)}
                </Button>
              )}
              <p className="text-sm text-muted-foreground">
                Pago único y seguro con Mercado Pago. Al volver, la descarga se habilita sola.
              </p>
              <Button variant="link" size="sm" onClick={() => setChecking(true)}>
                ¿Ya pagaste? Verificar pago
              </Button>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
