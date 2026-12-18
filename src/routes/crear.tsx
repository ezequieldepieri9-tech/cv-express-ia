import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowRight, Check, Loader2, Plus, Sparkles, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { generateCv } from "@/lib/cv.functions";
import { cvInputSchema, personalSchema, type Personal } from "@/lib/cv.schema";
import { cn } from "@/lib/utils";

const TITLE = "Crear mi CV | CV Express IA";
const DESCRIPTION =
  "Completá tus datos personales, experiencia, educación y habilidades en 4 pasos y generá tu CV con inteligencia artificial.";

export const Route = createFileRoute("/crear")({
  validateSearch: (search: Record<string, unknown>): { paso?: number } => {
    const paso = Number(search["paso"]);
    return Number.isInteger(paso) && paso >= 1 && paso <= 4 ? { paso } : {};
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CrearPage,
});

const STEPS = ["Datos personales", "Experiencia laboral", "Educación", "Habilidades"];

type Experiencia = { puesto: string; empresa: string; desde: string; hasta: string; descripcion: string };
type Educacion = { titulo: string; institucion: string; desde: string; hasta: string };

const emptyExperiencia = (): Experiencia => ({ puesto: "", empresa: "", desde: "", hasta: "", descripcion: "" });
const emptyEducacion = (): Educacion => ({ titulo: "", institucion: "", desde: "", hasta: "" });
const isBlank = (item: Record<string, string>) => Object.values(item).every((value) => !value.trim());

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string | undefined;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function CrearPage() {
  const { paso = 1 } = Route.useSearch();
  const navigate = Route.useNavigate();
  const generate = useServerFn(generateCv);

  const [personal, setPersonal] = useState<Personal>({
    nombre: "",
    telefono: "",
    email: "",
    ciudad: "",
    puesto: "",
  });
  const [experiencia, setExperiencia] = useState<Experiencia[]>([emptyExperiencia()]);
  const [educacion, setEducacion] = useState<Educacion[]>([emptyEducacion()]);
  const [habilidades, setHabilidades] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const mutation = useMutation({
    mutationFn: generate,
    onSuccess: (result) => {
      if (result.ok) {
        void navigate({ to: "/cv/$id", params: { id: result.id } });
      } else {
        toast.error(result.error);
      }
    },
    onError: () => toast.error("No pudimos generar tu CV. Probá de nuevo en unos segundos."),
  });

  const goTo = (step: number) => {
    void navigate({ to: ".", search: { paso: step } });
    window.scrollTo({ top: 0 });
  };

  // Devuelve los errores del paso; vacío si está completo.
  const validateStep = (step: number): Record<string, string> => {
    const found: Record<string, string> = {};
    if (step === 1) {
      const result = personalSchema.safeParse(personal);
      if (!result.success) {
        for (const issue of result.error.issues) {
          const key = String(issue.path[0]);
          found[key] ??= issue.message;
        }
      }
    }
    if (step === 2 && experiencia.some((item) => !isBlank(item) && (!item.puesto.trim() || !item.empresa.trim()))) {
      found["experiencia"] = "Completá el puesto y la empresa de cada experiencia, o eliminá las que no uses.";
    }
    if (step === 3 && educacion.some((item) => !isBlank(item) && (!item.titulo.trim() || !item.institucion.trim()))) {
      found["educacion"] = "Completá el título y la institución de cada estudio, o eliminá los que no uses.";
    }
    if (step === 4 && habilidades.trim().length < 2) {
      found["habilidades"] = "Contanos al menos una habilidad.";
    }
    return found;
  };

  const next = () => {
    const found = validateStep(paso);
    setErrors(found);
    if (Object.keys(found).length === 0) goTo(paso + 1);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (paso < 4) {
      next();
      return;
    }
    for (const step of [1, 2, 3, 4]) {
      const found = validateStep(step);
      if (Object.keys(found).length > 0) {
        setErrors(found);
        if (step !== paso) goTo(step);
        return;
      }
    }
    setErrors({});
    const parsed = cvInputSchema.safeParse({
      personal,
      experiencia: experiencia.filter((item) => !isBlank(item)),
      educacion: educacion.filter((item) => !isBlank(item)),
      habilidades,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Revisá los datos ingresados.");
      return;
    }
    mutation.mutate({ data: parsed.data });
  };

  const setPersonalField = (key: keyof Personal, value: string) =>
    setPersonal((current) => ({ ...current, [key]: value }));
  const updateExperiencia = (index: number, key: keyof Experiencia, value: string) =>
    setExperiencia((list) => list.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
  const updateEducacion = (index: number, key: keyof Educacion, value: string) =>
    setEducacion((list) => list.map((item, i) => (i === index ? { ...item, [key]: value } : item)));

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto w-full max-w-2xl px-5 pb-20 sm:px-8">
        <ol className="flex items-center gap-2" aria-label="Pasos del formulario">
          {STEPS.map((label, index) => {
            const number = index + 1;
            const done = number < paso;
            return (
              <li key={label} className="flex flex-1 flex-col gap-2" aria-current={number === paso ? "step" : undefined}>
                <span className={cn("h-1.5 rounded-full", number <= paso ? "bg-primary" : "bg-border")} />
                <span
                  className={cn(
                    "hidden items-center gap-1 text-xs font-medium sm:flex",
                    number === paso ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {done ? <Check className="size-3.5 text-primary" aria-hidden="true" /> : null}
                  {label}
                </span>
              </li>
            );
          })}
        </ol>

        <p className="mt-8 text-sm font-medium text-primary">Paso {paso} de 4</p>
        <h1 className="mt-1 font-display text-4xl tracking-tight sm:text-5xl">{STEPS[paso - 1]}</h1>

        <form onSubmit={submit} noValidate className="mt-8 space-y-6">
          {paso === 1 ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field id="nombre" label="Nombre completo" error={errors["nombre"]}>
                  <Input
                    id="nombre"
                    autoComplete="name"
                    value={personal.nombre}
                    onChange={(e) => setPersonalField("nombre", e.target.value)}
                  />
                </Field>
              </div>
              <Field id="telefono" label="Teléfono" error={errors["telefono"]}>
                <Input
                  id="telefono"
                  type="tel"
                  autoComplete="tel"
                  value={personal.telefono}
                  onChange={(e) => setPersonalField("telefono", e.target.value)}
                />
              </Field>
              <Field id="email" label="Email" error={errors["email"]}>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={personal.email}
                  onChange={(e) => setPersonalField("email", e.target.value)}
                />
              </Field>
              <Field id="ciudad" label="Ciudad" error={errors["ciudad"]}>
                <Input
                  id="ciudad"
                  autoComplete="address-level2"
                  value={personal.ciudad}
                  onChange={(e) => setPersonalField("ciudad", e.target.value)}
                />
              </Field>
              <Field id="puesto" label="Puesto deseado" error={errors["puesto"]}>
                <Input
                  id="puesto"
                  placeholder="Ej.: Vendedor, Analista contable"
                  value={personal.puesto}
                  onChange={(e) => setPersonalField("puesto", e.target.value)}
                />
              </Field>
            </div>
          ) : null}

          {paso === 2 ? (
            <div className="space-y-5">
              <p className="text-muted-foreground">
                Escribí tus tareas como te salgan: la IA las convierte en logros profesionales. Si
                todavía no tenés experiencia, podés dejar este paso vacío.
              </p>
              {experiencia.map((item, index) => (
                <fieldset key={index} className="space-y-4 rounded-xl border border-border bg-card p-5">
                  <div className="flex items-center justify-between">
                    <legend className="float-left font-semibold">Experiencia {index + 1}</legend>
                    {experiencia.length > 1 ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setExperiencia((list) => list.filter((_, i) => i !== index))}
                      >
                        <Trash2 aria-hidden="true" />
                        Eliminar
                      </Button>
                    ) : null}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field id={`exp-puesto-${index}`} label="Puesto">
                      <Input
                        id={`exp-puesto-${index}`}
                        value={item.puesto}
                        onChange={(e) => updateExperiencia(index, "puesto", e.target.value)}
                      />
                    </Field>
                    <Field id={`exp-empresa-${index}`} label="Empresa">
                      <Input
                        id={`exp-empresa-${index}`}
                        value={item.empresa}
                        onChange={(e) => updateExperiencia(index, "empresa", e.target.value)}
                      />
                    </Field>
                    <Field id={`exp-desde-${index}`} label="Desde">
                      <Input
                        id={`exp-desde-${index}`}
                        placeholder="Ej.: Marzo 2021"
                        value={item.desde}
                        onChange={(e) => updateExperiencia(index, "desde", e.target.value)}
                      />
                    </Field>
                    <Field id={`exp-hasta-${index}`} label="Hasta">
                      <Input
                        id={`exp-hasta-${index}`}
                        placeholder="Ej.: Actualidad"
                        value={item.hasta}
                        onChange={(e) => updateExperiencia(index, "hasta", e.target.value)}
                      />
                    </Field>
                  </div>
                  <Field id={`exp-desc-${index}`} label="¿Qué hacías? Tareas y resultados">
                    <Textarea
                      id={`exp-desc-${index}`}
                      rows={4}
                      maxLength={1500}
                      placeholder="Ej.: atendía clientes, manejaba la caja, capacité a 3 compañeros nuevos…"
                      value={item.descripcion}
                      onChange={(e) => updateExperiencia(index, "descripcion", e.target.value)}
                    />
                  </Field>
                </fieldset>
              ))}
              {errors["experiencia"] ? (
                <p className="text-sm text-destructive" role="alert">
                  {errors["experiencia"]}
                </p>
              ) : null}
              {experiencia.length < 8 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setExperiencia((list) => [...list, emptyExperiencia()])}
                >
                  <Plus aria-hidden="true" />
                  Agregar otra experiencia
                </Button>
              ) : null}
            </div>
          ) : null}

          {paso === 3 ? (
            <div className="space-y-5">
              {educacion.map((item, index) => (
                <fieldset key={index} className="space-y-4 rounded-xl border border-border bg-card p-5">
                  <div className="flex items-center justify-between">
                    <legend className="float-left font-semibold">Estudio {index + 1}</legend>
                    {educacion.length > 1 ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setEducacion((list) => list.filter((_, i) => i !== index))}
                      >
                        <Trash2 aria-hidden="true" />
                        Eliminar
                      </Button>
                    ) : null}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field id={`edu-titulo-${index}`} label="Título o carrera">
                      <Input
                        id={`edu-titulo-${index}`}
                        value={item.titulo}
                        onChange={(e) => updateEducacion(index, "titulo", e.target.value)}
                      />
                    </Field>
                    <Field id={`edu-institucion-${index}`} label="Institución">
                      <Input
                        id={`edu-institucion-${index}`}
                        value={item.institucion}
                        onChange={(e) => updateEducacion(index, "institucion", e.target.value)}
                      />
                    </Field>
                    <Field id={`edu-desde-${index}`} label="Desde">
                      <Input
                        id={`edu-desde-${index}`}
                        placeholder="Ej.: 2016"
                        value={item.desde}
                        onChange={(e) => updateEducacion(index, "desde", e.target.value)}
                      />
                    </Field>
                    <Field id={`edu-hasta-${index}`} label="Hasta">
                      <Input
                        id={`edu-hasta-${index}`}
                        placeholder="Ej.: 2020 o En curso"
                        value={item.hasta}
                        onChange={(e) => updateEducacion(index, "hasta", e.target.value)}
                      />
                    </Field>
                  </div>
                </fieldset>
              ))}
              {errors["educacion"] ? (
                <p className="text-sm text-destructive" role="alert">
                  {errors["educacion"]}
                </p>
              ) : null}
              {educacion.length < 6 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEducacion((list) => [...list, emptyEducacion()])}
                >
                  <Plus aria-hidden="true" />
                  Agregar otro estudio
                </Button>
              ) : null}
            </div>
          ) : null}

          {paso === 4 ? (
            <Field id="habilidades" label="Tus habilidades" error={errors["habilidades"]}>
              <Textarea
                id="habilidades"
                rows={6}
                maxLength={1000}
                placeholder="Ej.: atención al cliente, Excel, inglés intermedio, trabajo en equipo, manejo de caja…"
                value={habilidades}
                onChange={(e) => setHabilidades(e.target.value)}
              />
              <p className="text-sm text-muted-foreground">
                Separalas con comas. Podés incluir idiomas, programas y habilidades personales.
              </p>
            </Field>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
            {paso > 1 ? (
              <Button type="button" variant="ghost" onClick={() => goTo(paso - 1)} disabled={mutation.isPending}>
                <ArrowLeft aria-hidden="true" />
                Atrás
              </Button>
            ) : (
              <span />
            )}
            {paso < 4 ? (
              <Button type="submit" size="lg">
                Siguiente
                <ArrowRight aria-hidden="true" />
              </Button>
            ) : (
              <Button type="submit" size="xl" disabled={mutation.isPending}>
                {mutation.isPending ? (
                  <>
                    <Loader2 className="animate-spin" aria-hidden="true" />
                    Redactando tu CV…
                  </>
                ) : (
                  <>
                    <Sparkles aria-hidden="true" />
                    Generar CV con IA
                  </>
                )}
              </Button>
            )}
          </div>
        </form>
      </main>
    </div>
  );
}
