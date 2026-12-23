import { z } from "zod";
import { optional, validEmail, validPhone } from "./chatbot.validation";

/** Petición de llamada (soporte y renting). El email es opcional: sin él no hay confirmación para el cliente (AC-38). */
export const callbackLeadSchema = z.object({
  name: z.string().trim().min(1),
  phone: z.string().trim().refine((phone) => validPhone(phone) === null),
  email: z.string().trim().refine((email) => optional(validEmail)(email) === null).optional(),
  userQuestion: z.string().trim().min(1),
});
