import { z } from "zod";
import { CAR_CONTACT_LIMITS, CONTACT_REASONS, type CarContactField, type ContactReason } from "./car-contact.vm";

// Formulario de la ficha (AC-9, AC-17, D-12). Es la barrera del servidor: el formulario no valida en el navegador
// (`noValidate`) para que los mensajes que se ven junto a cada campo sean siempre estos, con y sin JavaScript.
const { name, email, phone, message } = CAR_CONTACT_LIMITS;

export const carContactSchema = z.object({
  reason: z.enum(Object.keys(CONTACT_REASONS) as ContactReason[], { error: "Elige el motivo de tu consulta." }),
  name: z
    .string()
    .trim()
    .min(name.min, { error: "Escribe tu nombre (al menos 2 caracteres)." })
    .max(name.max, { error: "El nombre es demasiado largo." }),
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
} satisfies Record<CarContactField, z.ZodType>);

/** Slug con la forma que genera `generateVehicleSlug`. Que el coche exista lo decide la base de datos. */
export const carSlugSchema = z.string().max(200).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
