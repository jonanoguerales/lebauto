import { cn } from "@/common/helpers/cn"

// Personalización: en modo de contraste forzado el navegador quita los fondos y el bloque no se vería; se pinta con un color
// del sistema (guía `skeleton` de Modern Web Guidance).
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-md bg-muted forced-colors:bg-[GrayText] forced-colors:forced-color-adjust-none", className)}
      {...props}
    />
  )
}

export { Skeleton }
