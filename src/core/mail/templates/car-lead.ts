import { escapeHtml } from "../escape-html";
import type { MailContent } from "../transporter";

// Solicitud desde la ficha de un coche (AC-9, AC-16, AC-18). El coche llega ya leído de la base de datos.

export interface CarLeadCar {
  /** Marca, modelo y versión. */
  name: string;
  /** Ruta de la ficha en la web: `/coches-segunda-mano/<slug>`. */
  path: string;
}

export interface CarLeadData {
  car: CarLeadCar;
  /** Motivo tal como se lee en el formulario. */
  reason: string;
  name: string;
  email: string;
  phone: string;
  message: string;
}

/** Aviso al concesionario. Con `siteUrl` la ficha es un enlace; sin ella, solo la ruta. */
export function carLeadCompanyEmail({ car, reason, name, email, phone, message }: CarLeadData, siteUrl?: string): MailContent {
  const path = escapeHtml(car.path);
  const url = siteUrl && escapeHtml(new URL(car.path, siteUrl).href);
  const rows = [
    ["Coche", escapeHtml(car.name)],
    ["Ficha", url ? `<a href="${url}">${url}</a>` : path],
    ["Motivo", escapeHtml(reason)],
    ["Nombre", escapeHtml(name)],
    ["Email", escapeHtml(email)],
    ["Teléfono", escapeHtml(phone)],
    ["Mensaje", `<span style="white-space: pre-wrap;">${escapeHtml(message)}</span>`],
  ];
  const cell = "text-align: left; vertical-align: top; padding: 10px; border-bottom: 1px solid #eee;";
  const table = rows
    .map(([label, value]) => `<tr><th style="${cell} width: 90px;">${label}</th><td style="${cell}">${value}</td></tr>`)
    .join("\n");

  return {
    subject: `${reason}: ${car.name} - ${name}`,
    html: layout("Nueva solicitud desde la ficha de un coche", `<table style="width: 100%; border-collapse: collapse;">\n${table}\n</table>`),
  };
}

/** Confirmación para el usuario: solo el coche y el motivo, sin nada de lo que escribió. */
export function carLeadClientEmail({ car, reason }: Pick<CarLeadData, "car" | "reason">): MailContent {
  return {
    subject: `Hemos recibido tu solicitud: ${car.name}`,
    html: layout(
      "Hemos recibido tu solicitud",
      `<p>Gracias por tu interés en el <strong>${escapeHtml(car.name)}</strong>.</p>
<p>Motivo de tu solicitud: ${escapeHtml(reason)}.</p>
<p>Nos pondremos en contacto contigo lo antes posible.</p>
<p>Lebauto</p>`,
    ),
  };
}

function layout(title: string, content: string): string {
  return `<!DOCTYPE html>
<html lang="es">
  <head><meta charset="UTF-8"><title>${title}</title></head>
  <body style="font-family: Arial, sans-serif; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
      <h1 style="font-size: 22px;">${title}</h1>
${content}
    </div>
  </body>
</html>`;
}
