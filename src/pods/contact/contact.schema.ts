import { z } from "zod";

// Formulario de contacto (AC-16, AC-17). Lo valida la isla en el cliente y la Server Action en el servidor.
// Los mensajes se conservan tal como estaban (la revisión de los formularios es T-21).
export const contactFormSchema = z.object({
  name: z.string().min(2, "El nombre es obligatorio."),
  surnames: z.string().min(2, "Los apellidos son obligatorios."),
  email: z.email("Email inválido."),
  phone: z.string().min(9, "El teléfono debe tener al menos 9 dígitos."),
  message: z.string().min(10, "Es necesario un mensaje de al menos 10 caracteres, con lo que nos ayudes a entender mejor tu consulta."),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;
