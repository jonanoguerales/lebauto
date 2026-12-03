import { FormMessage, type Message } from "@/common/components/FormMessage";
import { SubmitButton } from "@/common/components/SubmitButton";
import { Input } from "@/common/components/ui/input";
import { Label } from "@/common/components/ui/label";
import { signInAction } from "../api/sign-in.actions";

// Formulario de inicio de sesión (AC-22). Server Component: el envío es un <form> con Server Action, así que
// funciona sin JavaScript; el único JS es el botón (useFormStatus) de common/components.
export function SignInForm({ message }: { message: Message | null }) {
  return (
    <form className="flex flex-col min-w-64">
      {/* «Sign in» en inglés se traduce en T-17 (D-25). */}
      <h1 className="text-2xl font-medium">Sign in</h1>
      <div className="flex flex-col gap-2 [&>input]:mb-3 mt-8">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          name="email"
          autoComplete="username"
          spellCheck={false}
          placeholder="you@example.com"
          required
        />
        <div className="flex justify-between items-center">
          <Label htmlFor="password">Contraseña</Label>
        </div>
        <Input
          id="password"
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="Tú contraseña"
          required
        />
        <SubmitButton pendingText="Iniciando sesión..." formAction={signInAction}>
          Iniciar sesión
        </SubmitButton>
        {message && (
          <div role="alert">
            <FormMessage message={message} />
          </div>
        )}
      </div>
    </form>
  );
}
