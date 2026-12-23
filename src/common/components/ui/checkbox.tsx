"use client"

import * as React from "react"
import { cn } from "@/common/helpers/cn"
import { CheckIcon } from "lucide-react"
import { Checkbox as CheckboxPrimitive } from "radix-ui"

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        // Área táctil de 44 × 44 px con `after:` sin agrandar el dibujo (D-23). Dentro de una <label> no hace falta: el
        // área es la etiqueta entera, y así no invade la fila o columna de al lado.
        // Aspecto del estilo «default» anterior (borde `primary`, esquinas `rounded-sm`, foco con offset).
        "peer relative size-4 shrink-0 rounded-sm border border-primary ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive-text data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground after:absolute after:-inset-[15px] after:content-[''] in-[label]:after:hidden",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex items-center justify-center text-current"
      >
        <CheckIcon className="size-4" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
