import { ChevronLeft, ChevronRight, X as XIcon } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import { cn } from "@/common/helpers/cn";
import type { SlideState } from "../car-detail.gallery";
import { CarGallerySlides } from "./CarGallerySlides";

// Visor a pantalla completa como <dialog> modal nativo (antes diálogo de Radix): fondo inerte, foco dentro,
// Escape y gesto «atrás» del navegador, y el foco vuelve al botón que lo abrió. Entra y sale con un fundido
// y un zoom del 95 % (`@starting-style` + `allow-discrete` para `display`/`overlay`); el zoom solo con
// `motion-safe`. Donde el navegador no anima la salida del top layer (Firefox, Safari), `closeTopLayer` marca
// `data-closing` y espera al fundido antes de `close()`: por eso el estado abierto se escribe con
// `not-data-closing`. Con movimiento reducido el fundido dura 100 ms. El scroll de la página no se encadena
// gracias a `overscroll-behavior` en diálogo y fondo.
const DIALOG = cn(
  "m-0 size-full max-h-none max-w-none overflow-hidden overscroll-contain border-0 p-1 sm:p-2 bg-black/90 backdrop-blur-lg",
  "open:flex flex-col items-center justify-center",
  "opacity-0 open:not-data-closing:opacity-100 starting:open:opacity-0",
  "motion-safe:scale-95 motion-safe:open:not-data-closing:scale-100 motion-safe:starting:open:scale-95",
  "transition-[opacity,scale,display,overlay] transition-discrete duration-200 motion-reduce:duration-100",
  "backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-black/80",
  "backdrop:opacity-0 open:not-data-closing:backdrop:opacity-100 starting:open:backdrop:opacity-0",
  "backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-200 motion-reduce:backdrop:duration-100",
);
const ARROW = "absolute top-1/2 -translate-y-1/2 z-50 size-11 sm:size-12 p-0 rounded-full bg-black/20 text-white hover:bg-black/40 active:bg-black/50 focus-visible:bg-black/40";

interface CarGalleryLightboxProps {
  ref: React.Ref<HTMLDialogElement>;
  images: string[];
  altPrefix: string;
  total: number;
  /** El contenido se pinta tras la primera apertura: así sus imágenes no se descargan con la página. */
  mounted: boolean;
  slide: SlideState;
  onSettled: (index: number) => void;
  onPrevious: () => void;
  onNext: () => void;
  onKeyDown: (event: React.KeyboardEvent) => void;
  onCancel: (event: React.SyntheticEvent<HTMLDialogElement>) => void;
  onCloseRequest: () => void;
}

export function CarGalleryLightbox({
  ref, images, altPrefix, total, mounted, slide, onSettled, onPrevious, onNext, onKeyDown, onCancel, onCloseRequest,
}: CarGalleryLightboxProps) {
  return (
    <dialog
      ref={ref}
      aria-labelledby="car-lightbox-title"
      aria-describedby="car-lightbox-description"
      className={DIALOG}
      onKeyDown={onKeyDown}
      onCancel={onCancel}
    >
      <h2 id="car-lightbox-title" className="sr-only">Visor de imágenes del vehículo</h2>
      <p id="car-lightbox-description" className="sr-only">
        Navega por las imágenes del vehículo en tamaño completo con las flechas. Imagen actual {slide.index + 1} de {total}.
      </p>

      <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
        {/* Primer elemento enfocable: showModal() le da el foco al abrir. */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onCloseRequest}
          className="absolute top-3 right-3 md:top-4 md:right-4 z-60 size-11 rounded-full bg-black/40 text-white hover:bg-black/60 active:bg-black/70"
          aria-label="Cerrar galería"
        >
          <XIcon className="w-5 h-5" />
        </Button>

        <div className="relative w-full h-full max-w-[100vw] max-h-screen sm:max-w-[90vw] sm:max-h-[90vh]">
          {mounted && (
            <CarGallerySlides
              images={images}
              slide={slide}
              alt={(index) => `${altPrefix} ${index + 1} de ${total} (ampliada)`}
              sizes="(max-width: 768px) 100vw, 90vw"
              fit="contain"
              skeletonClassName="bg-gray-700/50"
              onSettled={onSettled}
            />
          )}
        </div>

        {total > 1 && (
          <>
            <Button type="button" variant="ghost" size="icon" onClick={onPrevious} className={cn(ARROW, "left-1 xs:left-2 sm:left-4")} aria-label="Imagen anterior en galería">
              <ChevronLeft className="w-6 h-6 sm:w-7 sm:h-7" />
            </Button>
            <Button type="button" variant="ghost" size="icon" onClick={onNext} className={cn(ARROW, "right-1 xs:right-2 sm:right-4")} aria-label="Imagen siguiente en galería">
              <ChevronRight className="w-6 h-6 sm:w-7 sm:h-7" />
            </Button>
            <div aria-hidden="true" className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 bg-black/60 text-white px-3 py-1.5 rounded-full text-xs sm:text-sm z-50">
              {slide.index + 1} / {total}
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
