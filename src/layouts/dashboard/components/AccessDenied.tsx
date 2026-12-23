import Link from "next/link";
import { ShieldX } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import { signOut } from "@/core/auth/sign-out";

// Pantalla para un usuario con sesión que no es administrador (AC-23, nota de T-17). Sustituye a todo el marco del
// dashboard: ni barra lateral ni `children`. No redirige a /sign-in (el proxy lo devolvería aquí: bucle); ofrece
// cerrar sesión con un <form> que funciona sin JavaScript.
export function AccessDenied() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background p-6 text-center">
      <ShieldX aria-hidden="true" className="size-12 text-destructive-text" />
      <div className="max-w-md space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Acceso denegado</h1>
        <p className="text-muted-foreground">
          Tu cuenta no tiene permisos de administración. Si crees que es un error, pide acceso al responsable de
          Lebauto o entra con otra cuenta.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <form action={signOut}>
          <Button type="submit" size="lg">
            Cerrar sesión
          </Button>
        </form>
        <Button asChild variant="outline" size="lg">
          <Link href="/">Ir a la web</Link>
        </Button>
      </div>
    </main>
  );
}
