import { z } from "zod";

// Validación del formulario de inicio de sesión (AC-22, D-12). Mensajes en español; el navegador ya valida
// `required` y `type="email"`, esto es la barrera del servidor.
export const signInSchema = z.object({
  email: z
    .string({ error: "Introduce tu email." })
    .trim()
    .min(1, { error: "Introduce tu email." })
    .max(254, { error: "El email es demasiado largo." })
    .pipe(z.email({ error: "Introduce un email válido, por ejemplo nombre@dominio.es." })),
  password: z
    .string({ error: "Introduce tu contraseña." })
    .min(1, { error: "Introduce tu contraseña." })
    .max(256, { error: "La contraseña es demasiado larga." }),
});

export type SignInField = keyof z.infer<typeof signInSchema>;

/** Estado que devuelve `signInAction` a `useActionState`. Con éxito no hay estado: la acción redirige. */
export type SignInState =
  | { status: "idle" }
  | {
      status: "error";
      /** Error general (credenciales, límite de intentos, servicio caído). Nunca dice si el email existe. */
      message?: string;
      fieldErrors?: Partial<Record<SignInField, string[]>>;
      /** Email enviado, para no obligar a escribirlo otra vez (React vacía el formulario tras la acción). */
      email: string;
      /** No llegó la respuesta (red cortada, 500): el formulario conserva también la contraseña escrita. */
      unconfirmed?: boolean;
    };

export const initialSignInState: SignInState = { status: "idle" };
