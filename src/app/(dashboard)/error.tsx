"use client"; // Los límites de error tienen que ser Client Components.

import { ErrorScreen } from "@/common/components/ErrorScreen";

// Errores de una página del dashboard: se pinta dentro de su marco, con la barra lateral y su <main>.
export default function Error({ retry }: { retry: () => void }) {
  return <ErrorScreen retry={retry} />;
}
