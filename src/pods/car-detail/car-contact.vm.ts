import type { CarDetail } from "./car-detail.vm";

// Formulario «Solicitar información» de la ficha (AC-9, AC-16 a AC-18). Sin dependencias: las islas importan de aquí
// y no de car-contact.schema.ts, para que zod no viaje al navegador.

/** Motivos que se pueden elegir, con el texto que ve la persona y que llega en el email. */
export const CONTACT_REASONS = {
  information: "Información sobre el coche",
  appointment: "Cita para ver el coche",
  financing: "Financiación",
} as const;

export type ContactReason = keyof typeof CONTACT_REASONS;

/** Campos en el orden en que se ven: el primero con error recibe el foco. */
export const CAR_CONTACT_FIELDS = ["reason", "name", "email", "phone", "message"] as const;
export type CarContactField = (typeof CAR_CONTACT_FIELDS)[number];

/** Lo que escribió la persona, tal cual, para volver a rellenar los campos tras un error (también sin JS). */
export type CarContactValues = Record<CarContactField, string>;

/** Estado que devuelve `submitCarContactForm` a `useActionState`. Serializable: viaja en el HTML sin JavaScript. */
export interface CarContactState {
  status: "idle" | "error" | "success";
  /** Resultado del envío (éxito o fallo). Los errores de validación van en `fieldErrors`. */
  message?: string;
  fieldErrors?: Partial<Record<CarContactField, string[]>>;
  /** Ausente al empezar y tras un envío correcto: el formulario muestra sus valores de partida. */
  values?: CarContactValues;
}

export const initialCarContactState: CarContactState = { status: "idle" };

/** Límites de cada campo: los aplica el esquema y se repiten como `minLength`/`maxLength` en el HTML. */
export const CAR_CONTACT_LIMITS = {
  name: { min: 2, max: 100 },
  email: { max: 254 },
  phone: { min: 9, max: 20 },
  message: { min: 10, max: 5000 },
} as const;

export const CAR_CONTACT_MESSAGES = {
  success: "Gracias por tu interés. Hemos recibido tu solicitud y te responderemos lo antes posible.",
  failure: "No hemos podido enviar tu solicitud. Inténtalo de nuevo más tarde o llámanos por teléfono.",
} as const;

export const carContactFieldId = (field: CarContactField) => `car-contact-${field}`;

/** «Tesla Model 3 Gran Autonomía»: marca, modelo y, si la hay, versión. */
export function getCarName({ brand, model, variant }: Pick<CarDetail, "brand" | "model" | "variant">): string {
  return [brand, model, variant].filter(Boolean).join(" ");
}

export const getCarPath = (slug: string) => `/coches-segunda-mano/${slug}`;

/** Enlace `tel:` de un teléfono escrito con espacios o guiones, o `undefined` si no hay ninguna cifra que marcar. */
export function toTelHref(phone?: string): string | undefined {
  const number = phone?.replace(/[^\d+]/g, "");
  return number && /\d/.test(number) ? `tel:${number}` : undefined;
}
