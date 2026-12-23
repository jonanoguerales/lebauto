import Image from "next/image";
import { Skeleton } from "@/common/components/ui/skeleton";
import { cn } from "@/common/helpers/cn";
import { gallerySrc, type SlideState } from "../car-detail.gallery";
import { useLeavingLayer } from "../car-detail.hooks";

// Deslizamiento de la galería con transiciones CSS (antes framer-motion): la imagen que entra parte de
// `@starting-style` (fuera por el lado de la dirección, transparente y al 98 %) y la que sale transiciona
// hacia el lado contrario; al terminar se retira. Todo dentro de `motion-safe`: con movimiento reducido el
// cambio es inmediato y la capa que sale se retira enseguida (`useLeavingLayer`).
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

/** Anillo de foco interior, por encima de la foto y de dos tonos para que se vea sobre cualquiera (también en las
 *  miniaturas, donde se suma al anillo exterior de la activa). El elemento tiene que estar posicionado. */
export const PHOTO_FOCUS_RING = cn(
  "outline-hidden focus-visible:after:rounded-[inherit]",
  "focus-visible:after:pointer-events-none focus-visible:after:absolute focus-visible:after:inset-0 focus-visible:after:z-2",
  "focus-visible:after:border-4 focus-visible:after:border-primary",
  "focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-white",
);
// La imagen recibe el foco si hay más de una: es donde actúan las flechas.
const TRACK = cn("absolute inset-0", PHOTO_FOCUS_RING);

/** Oculta el skeleton de debajo cuando la imagen ya se ha pintado (o ha fallado), sin estado de React. */
export function markLoaded(event: React.SyntheticEvent<HTMLImageElement>) {
  event.currentTarget.dataset.loaded = "";
}

interface CarGallerySlidesProps {
  images: string[];
  slide: SlideState;
  alt: (index: number) => string;
  /** Nombre de la zona de la imagen para lectores de pantalla. */
  label: string;
  sizes: string;
  fit: "cover" | "contain";
  skeletonClassName?: string;
  /** Solo la imagen principal inicial: es la LCP y va en el HTML del servidor con prioridad alta. */
  isLcp?: boolean;
  onSettled: (index: number) => void;
  onKeyDown: (event: React.KeyboardEvent) => void;
}

export function CarGallerySlides({
  images, slide, alt, label, sizes, fit, skeletonClassName, isLcp = false, onSettled, onKeyDown,
}: CarGallerySlidesProps) {
  const dir = slide.direction === 1 ? "next" : slide.direction === -1 ? "prev" : undefined;
  const layers = slide.leaving === null ? [slide.index] : [slide.leaving, slide.index];

  const leavingRef = useLeavingLayer(slide.leaving, onSettled);
  const navigable = images.length > 1 && {
    role: "group",
    tabIndex: 0,
    "aria-label": `${label}. Cambia de imagen con las flechas izquierda y derecha`,
    onKeyDown,
  };

  const renderLayer = (index: number) => {
    const leaving = index !== slide.index;
    const priority = isLcp && index === 0 && !leaving;
    return (
      <div
        key={index}
        ref={leaving ? leavingRef : undefined}
        data-dir={dir}
        aria-hidden={leaving || undefined}
        className={cn(LAYER, "isolate", leaving ? LEAVING : ENTERING)}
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
  };

  return (
    <div className={TRACK} {...navigable}>
      {layers.map(renderLayer)}
    </div>
  );
}
