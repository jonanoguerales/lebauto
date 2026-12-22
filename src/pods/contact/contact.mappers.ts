import type { ContactField, ContactFormValues } from "./contact.vm";

const FIELDS = ["name", "surnames", "email", "phone", "message"] as const satisfies readonly ContactField[];

/**
 * Lee los campos del formulario de contacto de un `FormData` (AC-16, AC-18). Lo que no llega o no es texto (un
 * fichero, un campo ausente) queda como cadena vacía, y el esquema lo rechaza con su mensaje en español.
 */
export function toContactFormValues(formData: FormData): ContactFormValues {
  return Object.fromEntries(
    FIELDS.map((field) => {
      const value = formData.get(field);
      return [field, typeof value === "string" ? value : ""];
    }),
  ) as ContactFormValues;
}
