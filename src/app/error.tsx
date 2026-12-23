"use client"; // Los límites de error tienen que ser Client Components.

import { ErrorScreen } from "@/common/components/ErrorScreen";

// Errores de los layouts de grupo (cabecera, chat, guarda del dashboard) y del login: aquí ya no hay marco, así que pone
// su propio <main>.
export default function Error({ retry }: { retry: () => void }) {
  return (
    <main className="flex-1">
      <ErrorScreen retry={retry} className="min-h-screen" />
    </main>
  );
}
