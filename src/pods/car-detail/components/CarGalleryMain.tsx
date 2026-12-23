import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import type { SlideState } from "../car-detail.gallery";
import { CarGallerySlides } from "./CarGallerySlides";

// Imagen principal de la galería con botón de ampliar, flechas y contador. Solo pinta: el estado vive en la
// isla `CarGallery` y llega por props. Clic en la imagen = ampliar (atajo de ratón); con teclado se amplía
// con el botón «Expandir imagen», que aparece al pasar el ratón o al recibir el foco y se ve siempre donde no hay
// hover (táctil). Fondos al 50 % como mínimo: el icono blanco llega a 3:1 también sobre una foto blanca (D-24).
interface CarGalleryMainProps {
  images: string[];
  altPrefix: string;
  total: number;
  slide: SlideState;
  onSettled: (index: number) => void;
  onPrevious: () => void;
  onNext: () => void;
  onKeyDown: (event: React.KeyboardEvent) => void;
  onOpen: () => void;
  expandRef: React.Ref<HTMLButtonElement>;
}

const ARROW = "size-11 rounded-full bg-black/50 text-white pointer-events-auto hover:bg-black/60 hover:text-white active:bg-black/70";

export function CarGalleryMain({
  images, altPrefix, total, slide, onSettled, onPrevious, onNext, onKeyDown, onOpen, expandRef,
}: CarGalleryMainProps) {
  return (
    <div
      className="relative h-[200px] xxs:h-[250px] xs:h-[300px] sm:h-[400px] md:h-[500px] rounded-lg overflow-hidden bg-muted group cursor-pointer"
      onClick={onOpen}
    >
      <CarGallerySlides
        images={images}
        slide={slide}
        alt={(index) => `${altPrefix} ${index + 1} de ${total}`}
        label="Imagen principal"
        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 60vw, 66vw"
        fit="cover"
        skeletonClassName="rounded-lg"
        isLcp
        onSettled={onSettled}
        onKeyDown={onKeyDown}
      />

      <div className="absolute top-2 right-2 z-20 opacity-0 group-hover:opacity-100 focus-within:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity duration-300">
        <Button
          ref={expandRef}
          type="button"
          variant="ghost"
          size="icon"
          className="size-11 rounded-full bg-black/50 text-white hover:bg-black/60 hover:text-white active:bg-black/70"
          aria-label="Expandir imagen"
          onClick={(e) => { e.stopPropagation(); onOpen(); }}
        >
          <Expand className="w-4 h-4 sm:w-5 sm:h-5" />
        </Button>
      </div>

      {total > 1 && (
        <>
          <div className="absolute inset-0 flex items-center justify-between p-1 sm:p-2 z-10 pointer-events-none">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={(e) => { e.stopPropagation(); onPrevious(); }}
              className={ARROW}
              aria-label="Imagen anterior"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={(e) => { e.stopPropagation(); onNext(); }}
              className={ARROW}
              aria-label="Imagen siguiente"
            >
              <ChevronRight className="w-4 h-4 sm:w-5" />
            </Button>
          </div>
          <div aria-hidden="true" className="absolute bottom-2 right-2 bg-black/60 text-white px-2 py-0.5 rounded-full text-xs z-10">
            {slide.index + 1} / {total}
          </div>
        </>
      )}
    </div>
  );
}
