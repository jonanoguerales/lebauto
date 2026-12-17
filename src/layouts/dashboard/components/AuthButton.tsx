import { LogOut } from "lucide-react";
import { SubmitButton } from "@/common/components/SubmitButton";
import { signOut } from "@/core/auth/sign-out";

/**
 * Cuenta y cierre de sesión del dashboard (AC-29). Server Component: el email llega por props desde
 * DashboardGate, que ya validó el usuario en el servidor (sin cliente de navegador ni efecto), y el botón es un
 * <form action={signOut}> que cierra la sesión en el servidor y vuelve a /sign-in, también sin JavaScript.
 * El único JS es el estado «Cerrando sesión...» de SubmitButton (useFormStatus).
 */
export function AuthButton({ email }: { email?: string }) {
  return (
    <div className="p-4 border-t flex flex-col gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <div
          aria-hidden="true"
          className="h-8 w-8 shrink-0 rounded-full bg-primary flex items-center justify-center text-primary-foreground"
        >
          A
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium">Admin</p>
          <p className="truncate text-xs text-muted-foreground" title={email}>
            {email ?? "Usuario"}
          </p>
        </div>
      </div>
      <form action={signOut}>
        <SubmitButton variant="outline" className="w-full justify-start mt-2 h-11" pendingText="Cerrando sesión...">
          <LogOut aria-hidden="true" className="mr-2 h-4 w-4" />
          Cerrar sesión
        </SubmitButton>
      </form>
    </div>
  );
}
