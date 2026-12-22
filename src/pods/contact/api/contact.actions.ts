"use server";

import { z } from "zod";
import { contactCompanyEmail, contactClientEmail, sendCompanyMail, sendMail } from "@/core/mail";
import { toContactFormValues } from "../contact.mappers";
import { contactFormSchema } from "../contact.schema";
import { CONTACT_MESSAGES, emptyContactValues, type ContactFormState } from "../contact.vm";

/**
 * Contacto (AC-16, AC-17, AC-18) para `useActionState`: valida en el servidor y envía el aviso al concesionario y
 * la confirmación al usuario. Con datos inválidos devuelve los errores por campo **antes** de tocar el correo.
 * Los emails se envían dentro del `try`: si falta la configuración de correo (CORREO_*), `core/mail` lanza y el
 * usuario ve el mismo mensaje genérico que cuando falla el envío.
 */
export async function submitContactForm(_prev: ContactFormState, formData: FormData): Promise<ContactFormState> {
  const values = toContactFormValues(formData);
  const parsed = contactFormSchema.safeParse(values);

  if (!parsed.success) {
    return { status: "error", fieldErrors: z.flattenError(parsed.error).fieldErrors, values };
  }

  try {
    await sendCompanyMail(contactCompanyEmail(parsed.data));
    await sendMail({ to: parsed.data.email, ...contactClientEmail() });
    // Valores vacíos: React restablece el formulario tras la acción y los campos quedan en blanco.
    return { status: "success", message: CONTACT_MESSAGES.success, values: emptyContactValues };
  } catch (error) {
    // Solo el tipo de error, sin el mensaje (podría incluir direcciones de correo).
    console.error("Error al enviar el formulario de contacto:", error instanceof Error ? error.name : "desconocido");
    return { status: "error", message: CONTACT_MESSAGES.failure, values };
  }
}
