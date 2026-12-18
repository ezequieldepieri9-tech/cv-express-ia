import type { ReactNode } from "react";

import type { CvContent, Personal } from "@/lib/cv.schema";
import { cn } from "@/lib/utils";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-[2.2em]">
      <h3 className="border-b border-sheet-foreground/15 pb-[0.5em] text-[0.82em] font-bold tracking-[0.14em] text-primary uppercase">
        {title}
      </h3>
      <div className="mt-[0.9em]">{children}</div>
    </section>
  );
}

const WATERMARK_ROWS = [0, 1, 2, 3, 4, 5, 6];

export function CvSheet({
  personal,
  cv,
  locked,
  className,
}: {
  personal: Personal;
  cv: CvContent;
  locked: boolean;
  className?: string;
}) {
  const block = locked ? (event: { preventDefault: () => void }) => event.preventDefault() : undefined;
  const contact = [personal.email, personal.telefono, personal.ciudad].filter(Boolean);

  return (
    <div
      className={cn(
        "cv-sheet relative overflow-hidden rounded-sm bg-sheet text-sheet-foreground shadow-sheet",
        locked && "select-none",
        className,
      )}
      onCopy={block}
      onCut={block}
      onContextMenu={block}
      onDragStart={block}
      data-testid="cv-sheet"
    >
      <article className="cv-page">
        <header>
          <h2 className="text-[2.7em] leading-[1.1] font-bold tracking-tight">{personal.nombre}</h2>
          <p className="mt-[0.4em] text-[1.2em] font-medium text-primary">
            {cv.titular || personal.puesto}
          </p>
          <p className="mt-[0.5em] flex flex-wrap gap-x-[1.2em] text-[0.95em] text-sheet-foreground/65">
            {contact.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </p>
        </header>

        {cv.perfil ? (
          <Section title="Perfil profesional">
            <p>{cv.perfil}</p>
          </Section>
        ) : null}

        {cv.experiencia.length > 0 ? (
          <Section title="Experiencia laboral">
            <div className="space-y-[1.3em]">
              {cv.experiencia.map((job, index) => (
                <div key={index}>
                  <p className="text-[1.1em] font-bold">{job.puesto}</p>
                  <p className="text-[0.95em] text-sheet-foreground/65">
                    {[job.empresa, job.periodo].filter(Boolean).join(" · ")}
                  </p>
                  <ul className="mt-[0.5em] list-disc space-y-[0.25em] pl-[1.3em] marker:text-primary">
                    {job.logros.map((logro, i) => (
                      <li key={i}>{logro}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Section>
        ) : null}

        {cv.educacion.length > 0 ? (
          <Section title="Educación">
            <div className="space-y-[0.9em]">
              {cv.educacion.map((item, index) => (
                <div key={index}>
                  <p className="text-[1.05em] font-bold">{item.titulo}</p>
                  <p className="text-[0.95em] text-sheet-foreground/65">
                    {[item.institucion, item.periodo].filter(Boolean).join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          </Section>
        ) : null}

        {cv.habilidades.length > 0 ? (
          <Section title="Habilidades">
            <p>{cv.habilidades.join(" · ")}</p>
          </Section>
        ) : null}
      </article>

      {locked ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[30%] flex rotate-[-28deg] flex-col items-center justify-around"
          data-testid="cv-watermark"
        >
          {WATERMARK_ROWS.map((row) => (
            <span
              key={row}
              className="text-[9cqw] leading-none font-extrabold tracking-[0.08em] whitespace-nowrap text-sheet-foreground/10"
            >
              VISTA PREVIA &nbsp; VISTA PREVIA &nbsp; VISTA PREVIA
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
