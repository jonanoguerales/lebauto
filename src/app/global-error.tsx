"use client"; // Los límites de error tienen que ser Client Components.

import "@/styles/global.css";
import { ErrorScreen } from "@/common/components/ErrorScreen";
import { inter } from "@/utils/fonts";

// Errores del layout raíz: sustituye al documento entero, así que lleva su <html>, estilos, fuente y título (no admite
// `metadata`; se usa el <title> de React).
export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="es">
      <body className={`${inter.className} bg-background text-foreground antialiased`}>
        <title>Error | Lebauto</title>
        <main>
          <ErrorScreen retry={retry} className="min-h-screen" />
        </main>
      </body>
    </html>
  );
}
