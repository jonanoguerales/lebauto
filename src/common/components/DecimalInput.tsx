import type { ComponentProps } from "react";
import { Input } from "@/common/components/ui/input";

type DecimalInputProps = Omit<ComponentProps<typeof Input>, "type" | "inputMode" | "value"> & {
  value: string | number | null | undefined;
};

/** Campo para un número con decimales: texto con teclado numérico. Su valor lo lee `parseDecimalInput` en el esquema. */
export function DecimalInput({ value, ...props }: DecimalInputProps) {
  return <Input type="text" inputMode="decimal" autoComplete="off" {...props} value={value ?? ""} />;
}
