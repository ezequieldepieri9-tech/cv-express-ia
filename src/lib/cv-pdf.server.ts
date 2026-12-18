import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";

import type { CvContent, Personal } from "./cv.schema";

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN_X = 56;
const MARGIN_Y = 58;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;

const INK = rgb(0.11, 0.12, 0.2);
const SOFT = rgb(0.38, 0.4, 0.48);
const ACCENT = rgb(0.2, 0.25, 0.75);
const RULE = rgb(0.84, 0.85, 0.88);

// Las fuentes estándar del PDF solo cubren Latin-1 y algunos signos tipográficos.
function clean(value: string): string {
  return value
    .replace(/\s+/g, " ")
    .replace(/[^\u0020-\u007E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026\u20AC]/g, "")
    .trim();
}

function wrap(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const lines: string[] = [];
  let current = "";
  for (const word of text.split(" ")) {
    const candidate = current ? `${current} ${word}` : word;
    if (current && font.widthOfTextAtSize(candidate, size) > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function buildCvPdf(personal: Personal, cv: CvContent): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`CV de ${clean(personal.nombre)}`);
  doc.setAuthor(clean(personal.nombre));
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  let page: PDFPage = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN_Y;

  const ensure = (height: number) => {
    if (y - height < MARGIN_Y) {
      page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      y = PAGE_HEIGHT - MARGIN_Y;
    }
  };

  const paragraph = (
    raw: string,
    opts: { font?: PDFFont; size?: number; color?: typeof INK; indent?: number; leading?: number },
  ) => {
    const text = clean(raw);
    if (!text) return;
    const font = opts.font ?? regular;
    const size = opts.size ?? 10;
    const indent = opts.indent ?? 0;
    const leading = opts.leading ?? size * 1.45;
    for (const line of wrap(text, font, size, CONTENT_WIDTH - indent)) {
      ensure(leading);
      y -= leading;
      page.drawText(line, { x: MARGIN_X + indent, y, size, font, color: opts.color ?? INK });
    }
  };

  const section = (title: string) => {
    ensure(64);
    y -= 26;
    page.drawText(title.toUpperCase(), { x: MARGIN_X, y, size: 8.5, font: bold, color: ACCENT });
    y -= 6;
    page.drawLine({
      start: { x: MARGIN_X, y },
      end: { x: PAGE_WIDTH - MARGIN_X, y },
      thickness: 0.6,
      color: RULE,
    });
    y -= 2;
  };

  // Encabezado
  y += 6;
  paragraph(personal.nombre, { font: bold, size: 26, leading: 30 });
  y -= 4;
  paragraph(cv.titular || personal.puesto, { size: 12, color: ACCENT, leading: 18 });
  y -= 2;
  paragraph([personal.email, personal.telefono, personal.ciudad].filter(Boolean).join("  •  "), {
    size: 9.5,
    color: SOFT,
  });

  if (clean(cv.perfil)) {
    section("Perfil profesional");
    paragraph(cv.perfil, { size: 10 });
  }

  if (cv.experiencia.length > 0) {
    section("Experiencia laboral");
    for (const job of cv.experiencia) {
      ensure(46);
      y -= 6;
      paragraph(job.puesto, { font: bold, size: 11 });
      paragraph([job.empresa, job.periodo].map(clean).filter(Boolean).join("  •  "), {
        size: 9.5,
        color: SOFT,
      });
      y -= 2;
      for (const logro of job.logros) {
        const text = clean(logro);
        if (!text) continue;
        ensure(15);
        page.drawText("•", { x: MARGIN_X + 2, y: y - 14.5, size: 10, font: regular, color: ACCENT });
        paragraph(text, { size: 10, indent: 13 });
      }
    }
  }

  if (cv.educacion.length > 0) {
    section("Educación");
    for (const item of cv.educacion) {
      ensure(34);
      y -= 6;
      paragraph(item.titulo, { font: bold, size: 10.5 });
      paragraph([item.institucion, item.periodo].map(clean).filter(Boolean).join("  •  "), {
        size: 9.5,
        color: SOFT,
      });
    }
  }

  const skills = cv.habilidades.map(clean).filter(Boolean);
  if (skills.length > 0) {
    section("Habilidades");
    y -= 4;
    paragraph(skills.join("  •  "), { size: 10, leading: 16 });
  }

  return doc.save();
}
