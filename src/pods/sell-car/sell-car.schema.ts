import { z } from "zod";

// Formulario de vender tu coche (AC-15, AC-17). Lo valida la Server Action; la isla solo usa su estado.
// Sin mensajes propios: se conservan los de Zod tal como estaban (los mensajes en la página son T-21).
export const sellCarSchema = z.object({
  name: z.string().min(2),
  email: z.email(),
  phone: z.string().min(5),
  brand: z.string().min(1),
  model: z.string().min(1),
  year: z.string().min(4),
  kilometers: z.string().min(1),
  fuel: z.string().min(1),
  comments: z.string().optional(),
});

export type SellCarFormData = z.infer<typeof sellCarSchema>;

type SellCarField = keyof SellCarFormData;

/** Estado que devuelve `submitSellCarForm` a `useActionState`. */
export type SellCarFormState = {
  success: boolean | null;
  message: string;
  errors: Partial<Record<SellCarField, string[]>>;
  submitting: boolean;
};
