import Image from "next/image";
import { cn } from "@/common/helpers/cn";
import { parseEnvironmentalTag } from "@/common/helpers/environmental-tag";

interface EnvironmentalBadgeProps {
  /** Texto guardado en el coche; sin distintivo o con uno desconocido no se pinta nada. */
  tag?: string;
  /** Lado en píxeles. */
  size: number;
  className?: string;
}

/** Distintivo ambiental de un coche (tarjetas y ficha). */
export function EnvironmentalBadge({ tag, size, className }: EnvironmentalBadgeProps) {
  const known = parseEnvironmentalTag(tag);
  if (!known) return null;

  return (
    <Image
      src={`/distintivos/${known}.svg`}
      width={size}
      height={size}
      alt={`Distintivo ambiental ${known}`}
      className={cn("shrink-0 rounded-full", className)}
    />
  );
}
