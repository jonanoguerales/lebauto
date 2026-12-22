import type { LucideIcon } from "lucide-react";

export interface ContactFaqItem {
  question: string;
  answer: string;
}

/** Dato de contacto del bloque «Ven a conocernos»: cada línea se pinta separada por un salto. */
export interface ContactDetail {
  icon: LucideIcon;
  title: string;
  lines: string[];
  /** Si existe, la única línea se pinta como enlace (p. ej. `tel:`). */
  href?: string;
}

// Formulario de contacto (AC-16 a AC-18). Sin dependencias: la isla del formulario importa de aquí y no de
// contact.schema.ts, para que zod no viaje al navegador.

export type ContactField = "name" | "surnames" | "email" | "phone" | "message";

/** Lo que escribió la persona, tal cual, para volver a rellenar los campos tras un error (también sin JS). */
export type ContactFormValues = Record<ContactField, string>;

/** Estado que devuelve `submitContactForm` a `useActionState`. Serializable: viaja en el HTML sin JavaScript. */
export interface ContactFormState {
  status: "idle" | "error" | "success";
  /** Resultado del envío (éxito o fallo del correo). Los errores de validación van en `fieldErrors`. */
  message?: string;
  fieldErrors?: Partial<Record<ContactField, string[]>>;
  values: ContactFormValues;
}

/** Límites de cada campo: los aplica el esquema y se repiten como `minLength`/`maxLength` en el HTML. */
export const CONTACT_LIMITS = {
  name: { min: 2, max: 100 },
  surnames: { min: 2, max: 100 },
  email: { max: 254 },
  phone: { min: 9, max: 20 },
  message: { min: 10, max: 5000 },
} as const;

/** Resultado del envío, que se muestra junto al formulario (AC-16). */
export const CONTACT_MESSAGES = {
  success: "Gracias por escribirnos. Hemos recibido tu mensaje y te responderemos lo antes posible.",
  failure: "No hemos podido enviar tu mensaje. Inténtalo de nuevo más tarde o llámanos por teléfono.",
} as const;

export const emptyContactValues: ContactFormValues = { name: "", surnames: "", email: "", phone: "", message: "" };

export const initialContactState: ContactFormState = { status: "idle", values: emptyContactValues };
