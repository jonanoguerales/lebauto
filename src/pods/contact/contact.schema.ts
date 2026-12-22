import { z } from "zod";
import { CONTACT_LIMITS, type ContactField } from "./contact.vm";

// Formulario de contacto (AC-16, AC-17, D-12). Es la barrera del servidor: el formulario no valida en el navegador
// (`noValidate`) para que los mensajes que se ven junto a cada campo sean siempre estos, con y sin JavaScript.
const { name, surnames, email, phone, message } = CONTACT_LIMITS;

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(name.min, { error: "Escribe tu nombre (al menos 2 caracteres)." })
    .max(name.max, { error: "El nombre es demasiado largo." }),
  surnames: z
    .string()
    .trim()
    .min(surnames.min, { error: "Escribe tus apellidos (al menos 2 caracteres)." })
    .max(surnames.max, { error: "Los apellidos son demasiado largos." }),
  email: z
    .string()
    .trim()
    .max(email.max, { error: "El email es demasiado largo." })
    .pipe(z.email({ error: "Escribe un email válido, por ejemplo nombre@dominio.es." })),
  phone: z
    .string()
    .trim()
    .min(phone.min, { error: "Escribe un teléfono de al menos 9 cifras." })
    .max(phone.max, { error: "El teléfono es demasiado largo." }),
  message: z
    .string()
    .trim()
    .min(message.min, { error: "Escribe un mensaje de al menos 10 caracteres para que entendamos tu consulta." })
    .max(message.max, { error: "El mensaje es demasiado largo (máximo 5000 caracteres)." }),
} satisfies Record<ContactField, z.ZodType>);
