import { z } from "zod";

const text = (max: number) => z.string().trim().max(max, "El texto es demasiado largo");

export const personalSchema = z.object({
  nombre: text(80).min(2, "Ingresá tu nombre completo"),
  telefono: text(40).min(6, "Ingresá un teléfono válido"),
  email: z.string().trim().max(120).email("Ingresá un email válido"),
  ciudad: text(80).min(2, "Ingresá tu ciudad"),
  puesto: text(100).min(2, "Ingresá el puesto que buscás"),
});

export const experienciaInputSchema = z.object({
  puesto: text(100).min(1, "Indicá el puesto"),
  empresa: text(100).min(1, "Indicá la empresa"),
  desde: text(30),
  hasta: text(30),
  descripcion: text(1500),
});

export const educacionInputSchema = z.object({
  titulo: text(120).min(1, "Indicá el título"),
  institucion: text(120).min(1, "Indicá la institución"),
  desde: text(30),
  hasta: text(30),
});

export const cvInputSchema = z.object({
  personal: personalSchema,
  experiencia: z.array(experienciaInputSchema).max(8),
  educacion: z.array(educacionInputSchema).max(6),
  habilidades: text(1000).min(2, "Contanos al menos una habilidad"),
});

// Lo que devuelve la IA, ya redactado.
export const cvContentSchema = z.object({
  titular: z.string().max(200),
  perfil: z.string().max(1500),
  experiencia: z
    .array(
      z.object({
        puesto: z.string().max(200),
        empresa: z.string().max(200),
        periodo: z.string().max(80),
        logros: z.array(z.string().max(500)).max(8),
      }),
    )
    .max(8),
  educacion: z
    .array(
      z.object({
        titulo: z.string().max(200),
        institucion: z.string().max(200),
        periodo: z.string().max(80),
      }),
    )
    .max(6),
  habilidades: z.array(z.string().max(80)).max(20),
});

export type Personal = z.infer<typeof personalSchema>;
export type CvInput = z.infer<typeof cvInputSchema>;
export type CvContent = z.infer<typeof cvContentSchema>;
export type OrderStatus = "pending" | "paid" | "refunded";

export const orderIdSchema = z.object({ id: z.string().uuid() });
