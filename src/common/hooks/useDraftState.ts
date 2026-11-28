import { useState } from "react";

/**
 * Borrador local de un valor que vive fuera (p. ej. en la URL): se puede editar libremente y vuelve a `source`
 * cada vez que `source` cambia. Se ajusta durante el render («Storing information from previous renders» de
 * React), sin efectos ni remontar el componente.
 */
export function useDraftState(source: string) {
  const [draft, setDraft] = useState(source);
  const [prevSource, setPrevSource] = useState(source);
  if (source !== prevSource) {
    setPrevSource(source);
    setDraft(source);
  }
  return [draft, setDraft] as const;
}
