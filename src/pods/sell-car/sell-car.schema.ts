import { z } from "zod";
import { FUEL_TYPES, SELL_CAR_LIMITS, type SellCarField } from "./sell-car.vm";

// Formulario de vender tu coche (AC-15, AC-17). Es la barrera del servidor: el formulario no valida en el navegador
// (`noValidate`) para que los mensajes junto a cada campo sean siempre estos, con y sin JavaScript. Todos están
// redactados como error («… es obligatorio», «… no es válido»), con el mismo criterio en todo el formulario
// (guía required-field-feedback). Cada campo comprueba primero que no esté vacío: se muestra el primer mensaje.
const { name, email, phone, brand, model, year, kilometers, comments } = SELL_CAR_LIMITS;

const required = (message: string) => z.string().trim().min(1, { error: message });

export const sellCarSchema = z.object({
  name: required("El nombre es obligatorio.")
    .min(name.min, { error: "El nombre debe tener al menos 2 caracteres." })
    .max(name.max, { error: "El nombre es demasiado largo (máximo 100 caracteres)." }),
  email: required("El email es obligatorio.")
    .max(email.max, { error: "El email es demasiado largo." })
    .pipe(z.email({ error: "El email no es válido. Debe tener un formato como nombre@dominio.es." })),
  phone: required("El teléfono es obligatorio.")
    .min(phone.min, { error: "El teléfono debe tener al menos 5 cifras." })
    .max(phone.max, { error: "El teléfono es demasiado largo (máximo 20 caracteres)." }),
  brand: required("La marca es obligatoria.").max(brand.max, { error: "La marca es demasiado larga." }),
  model: required("El modelo es obligatorio.").max(model.max, { error: "El modelo es demasiado largo." }),
  year: required("El año es obligatorio.")
    .regex(/^\d{4}$/, { error: "El año debe tener 4 cifras, por ejemplo 2018." })
    // El máximo se calcula al validar, no al cargar el módulo, para que no se quede en el año del despliegue.
    .refine((value) => Number(value) >= year.min && Number(value) <= new Date().getFullYear() + 1, {
      error: () => `El año debe estar entre ${year.min} y ${new Date().getFullYear() + 1}.`,
    }),
  kilometers: required("Los kilómetros son obligatorios.")
    .max(kilometers.max, { error: "Los kilómetros no son válidos: el número es demasiado largo." })
    // Se admiten puntos y espacios como separador de miles («120.000»); al concesionario le llegan solo las cifras.
    .transform((value) => value.replace(/[\s.]/g, ""))
    .pipe(
      z.string().regex(new RegExp(`^\\d{1,${kilometers.digits}}$`), {
        error: "Los kilómetros deben ser un número entero sin decimales, por ejemplo 120000.",
      }),
    ),
  fuel: z.enum(FUEL_TYPES, {
    error: (issue) => (issue.input ? "El tipo de combustible no es válido." : "El tipo de combustible es obligatorio."),
  }),
  comments: z
    .string()
    .trim()
    .max(comments.max, { error: "Los comentarios son demasiado largos (máximo 2000 caracteres)." })
    .optional(),
} satisfies Record<SellCarField, z.ZodType>);

export type SellCarFormData = z.infer<typeof sellCarSchema>;
