"use server";

import { contactCompanyEmail, contactClientEmail, sendCompanyMail, sendMail } from "@/core/mail";
import { contactFormSchema, type ContactFormData } from "../contact.schema";

// Contacto (AC-16, AC-17): valida en el servidor y envía el aviso al concesionario y la confirmación al usuario.
// Los emails se envían dentro del `try`: si falta la configuración de correo (CORREO_*), `core/mail` lanza y el
// usuario ve el mismo mensaje genérico que cuando falla el envío.
export async function submitContactForm(data: ContactFormData) {
  const result = contactFormSchema.safeParse(data);

  if (!result.success) {
    return {
      success: false,
      message: "Los datos enviados no son válidos.",
      errors: result.error.flatten().fieldErrors,
      submitting: false,
    };
  }

  const validatedData = result.data;

  try {
    await sendCompanyMail(contactCompanyEmail(validatedData));
    await sendMail({ to: validatedData.email, ...contactClientEmail() });
    return {
      success: true,
      message:
        "Gracias por contactarnos. Nos pondremos en contacto contigo lo antes posible.",
    };
  } catch (error) {
    console.error("Error al enviar el correo:", error);
    return {
      success: false,
      message: "Error al enviar el formulario. Intenta más tarde.",
    };
  }
}
