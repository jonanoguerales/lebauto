import Image from "next/image";
import { Skeleton } from "@/common/components/ui/skeleton";
import { cn } from "@/common/helpers/cn";
import { gallerySrc, type SlideState } from "../car-detail.gallery";

// Deslizamiento de la galería con transiciones CSS (antes framer-motion): la imagen que entra parte de
// `@starting-style` (fuera por el lado de la dirección, transparente y al 98 %) y la que sale transiciona
// hacia el lado contrario; al terminar se retira. Todo dentro de `motion-safe`: con movimiento reducido el
// cambio es inmediato y la capa que sale se oculta.
const LAYER = "absolute inset-0 motion-safe:transition-[translate,opacity,scale] motion-safe:ease-[cubic-bezier(0.4,0,0.2,1)]";
const ENTERING = cn(
  "z-1 motion-safe:duration-400",
  "motion-safe:starting:data-[dir=next]:translate-x-full motion-safe:starting:data-[dir=prev]:-translate-x-full",
  "motion-safe:starting:data-dir:scale-98 motion-safe:starting:data-dir:opacity-0",
);
const LEAVING = cn(
  "pointer-events-none z-0 scale-98 opacity-0 motion-safe:duration-300 motion-reduce:hidden",
  "data-[dir=next]:-translate-x-full data-[dir=prev]:translate-x-full",
);

/** Oculta el skeleton de debajo cuando la imagen ya se ha pintado (o ha fallado), sin estado de React. */
export function markLoaded(event: React.SyntheticEvent<HTMLImageElement>) {
  event.currentTarget.dataset.loaded = "";
}

interface CarGallerySlidesProps {
  images: string[];
  slide: SlideState;
  alt: (index: number) => string;
  sizes: string;
  fit: "cover" | "contain";
  skeletonClassName?: string;
  /** Solo la imagen principal inicial: es la LCP y va en el HTML del servidor con prioridad alta. */
  isLcp?: boolean;
  onSettled: (index: number) => void;
}

export function CarGallerySlides({
  images, slide, alt, sizes, fit, skeletonClassName, isLcp = false, onSettled,
}: CarGallerySlidesProps) {
  const dir = slide.direction === 1 ? "next" : slide.direction === -1 ? "prev" : undefined;
  const layers = slide.leaving === null ? [slide.index] : [slide.leaving, slide.index];

  return layers.map((index) => {
    const leaving = index !== slide.index;
    const priority = isLcp && index === 0 && !leaving;
    return (
      <div
        key={index}
        data-dir={dir}
        aria-hidden={leaving || undefined}
        className={cn(LAYER, "isolate", leaving ? LEAVING : ENTERING)}
        onTransitionEnd={(event) => {
          if (leaving && event.target === event.currentTarget) onSettled(index);
        }}
      >
        <Image
          src={gallerySrc(images[index])}
          alt={alt(index)}
          fill
          sizes={sizes}
          loading={priority ? "eager" : undefined}
          fetchPriority={priority ? "high" : undefined}
          onLoad={markLoaded}
          onError={markLoaded}
          className={cn("peer", fit === "cover" ? "object-cover" : "object-contain")}
        />
        <Skeleton className={cn("absolute inset-0 -z-10 peer-data-loaded:hidden", skeletonClassName)} />
      </div>
    );
  });
}
