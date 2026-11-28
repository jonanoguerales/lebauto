import { useState } from "react";

/**
 * Estado local que vuelve a `resetValue` cada vez que cambia `resetSignal` (un contador que incrementa el padre).
 * Se ajusta durante el render, como recomienda React («Storing information from previous renders»), sin efectos
 * ni remontar el componente.
 */
export function useResettableState<T>(initialValue: T, resetValue: T, resetSignal: number) {
  const [value, setValue] = useState<T>(initialValue);
  const [prevSignal, setPrevSignal] = useState(resetSignal);
  if (resetSignal !== prevSignal) {
    setPrevSignal(resetSignal);
    setValue(resetValue);
  }
  return [value, setValue] as const;
}
