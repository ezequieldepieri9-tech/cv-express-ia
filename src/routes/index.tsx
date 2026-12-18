import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Download, PenLine, Sparkles } from "lucide-react";

import { CvSheet } from "@/components/cv-sheet";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/pricing";

const TITLE = "CV Express IA: tu currículum profesional con inteligencia artificial";
const DESCRIPTION =
  "Completá tus datos en 4 pasos y la inteligencia artificial redacta tu CV de forma profesional y orientada a logros. Mirá la vista previa gratis.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const SAMPLE_PERSONAL = {
  nombre: "Martina Suárez",
  telefono: "+54 11 5555 0134",
  email: "martina.suarez@email.com",
  ciudad: "Buenos Aires",
  puesto: "Analista de Marketing Digital",
};

const SAMPLE_CV = {
  titular: "Analista de Marketing Digital orientada a resultados",
  perfil:
    "Profesional con más de 4 años de experiencia en campañas digitales y análisis de datos. Combina creatividad y pensamiento analítico para hacer crecer marcas y optimizar cada peso invertido.",
  experiencia: [
    {
      puesto: "Analista de Marketing",
      empresa: "Tienda Norte",
      periodo: "2022 – Actualidad",
      logros: [
        "Lideró la estrategia de redes sociales, aumentando la comunidad un 60% en un año.",
        "Optimizó la inversión publicitaria y redujo el costo por venta un 25%.",
      ],
    },
    {
      puesto: "Asistente de Comunicación",
      empresa: "Estudio Faro",
      periodo: "2020 – 2022",
      logros: ["Coordinó el calendario de contenidos de 8 clientes cumpliendo todos los plazos."],
    },
  ],
  educacion: [
    { titulo: "Licenciatura en Comunicación", institucion: "Universidad de Buenos Aires", periodo: "2016 – 2020" },
  ],
  habilidades: ["Google Ads", "Meta Ads", "Analítica web", "Redacción", "Trabajo en equipo"],
};

const STEPS = [
  {
    icon: PenLine,
    title: "Completá tus datos",
    text: "Cuatro pasos simples: datos personales, experiencia, educación y habilidades. Escribí como te salga.",
  },
  {
    icon: Sparkles,
    title: "La IA lo redacta",
    text: "Transformamos tus textos en frases profesionales, persuasivas y orientadas a logros.",
  },
  {
    icon: Download,
    title: "Descargá tu PDF",
    text: `Mirá la vista previa gratis. Si te gusta, lo descargás listo para enviar por ${formatPrice()}.`,
  },
];

function Index() {
  return (
    <div className="min-h-screen overflow-x-clip">
      <SiteHeader />

      <main>
        <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pt-8 pb-16 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:pt-16 lg:pb-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-sm font-medium text-accent-foreground">
              <Sparkles className="size-4" aria-hidden="true" />
              Currículums con inteligencia artificial
            </p>
            <h1 className="mt-6 font-display text-5xl leading-[1.02] tracking-tight text-balance sm:text-6xl lg:text-7xl">
              Tu CV profesional, <span className="text-primary italic">redactado por IA</span> en
              minutos.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">
              Contanos tu experiencia con tus palabras. Nosotros la convertimos en un currículum
              claro, prolijo y orientado a logros, listo para postularte.
            </p>
            <div className="mt-9 flex flex-col items-start gap-3">
              <Button asChild size="xl">
                <Link to="/crear">
                  Crear mi CV ahora
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <p className="text-sm text-muted-foreground">
                Crear y previsualizar es gratis. Pagás {formatPrice()} solo si lo descargás.
              </p>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none" aria-hidden="true">
            <div className="absolute inset-x-6 top-10 bottom-0 rotate-[5deg] rounded-sm bg-primary/15" />
            <CvSheet
              personal={SAMPLE_PERSONAL}
              cv={SAMPLE_CV}
              locked={false}
              className="relative rotate-[-2deg] select-none"
            />
          </div>
        </section>

        <section className="border-t border-border bg-card">
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
            <h2 className="font-display text-4xl tracking-tight sm:text-5xl">Cómo funciona</h2>
            <ol className="mt-10 grid gap-8 md:grid-cols-3">
              {STEPS.map((step, index) => (
                <li key={step.title} className="border-t-2 border-foreground pt-5">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-4xl text-primary italic">{index + 1}</span>
                    <step.icon className="size-6 text-muted-foreground" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-xl font-semibold">{step.title}</h3>
                  <p className="mt-2 text-muted-foreground">{step.text}</p>
                </li>
              ))}
            </ol>
            <div className="mt-12">
              <Button asChild size="lg">
                <Link to="/crear">
                  Empezar ahora
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-6xl px-5 py-8 text-sm text-muted-foreground sm:px-8">
        © {new Date().getFullYear()} CV Express IA
      </footer>
    </div>
  );
}
