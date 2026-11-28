import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/common/components/ui/button";
import { Skeleton } from "@/common/components/ui/skeleton";
import { gallerySrc, slideVariants } from "../car-detail.gallery";

// Imagen principal de la galería con botón de ampliar, flechas y contador. Solo pinta: el estado vive en
// `useCarGallery` y llega por props (la isla es `CarGallery`, que lo importa).
interface CarGalleryMainProps {
  images: string[];
  altPrefix: string;
  total: number;
  index: number;
  direction: number;
  isLoading: boolean;
  onLoad: () => void;
  onError: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onOpen: () => void;
}

export function CarGalleryMain({
  images, altPrefix, total, index, direction, isLoading, onLoad, onError, onPrevious, onNext, onOpen,
}: CarGalleryMainProps) {
  return (
    <div
        className="relative h-[200px] xxs:h-[250px] xs:h-[300px] sm:h-[400px] md:h-[500px] rounded-lg overflow-hidden bg-muted group cursor-pointer"
        onClick={onOpen}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onOpen();}}
        tabIndex={0}
        aria-label="Abrir galería en pantalla completa"
        role="button"
    >
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={index}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          className="absolute inset-0 w-full h-full"
        >
          {isLoading && (
            <Skeleton className="absolute inset-0 w-full h-full rounded-lg" />
          )}
          <Image
            src={gallerySrc(images[index])}
            alt={`${altPrefix} ${index + 1} de ${total}`}
            fill
            className={`object-cover transition-opacity duration-150 ${isLoading ? 'opacity-0' : 'opacity-100'}`}
            priority={index === 0}
            onLoad={onLoad}
            onError={onError}
            sizes="(max-width: 420px) 100vw, (max-width: 520px) 100vw, (max-width: 768px) 100vw, (max-width: 1024px) 60vw, 66vw"
          />
        </motion.div>
      </AnimatePresence>

        <div className="absolute top-2 right-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <Button
                variant="ghost"
                size="icon"
                className="bg-black/40 hover:bg-black/60 text-white rounded-full w-9 h-9 sm:w-10 sm:h-10 active:bg-black/70"
                aria-label="Expandir imagen"
                onClick={(e) => { e.stopPropagation(); onOpen();}}
            >
                <Expand className="w-4 h-4 sm:w-5 sm:h-5" />
            </Button>
        </div>

      {total > 1 && (
        <>
          <div className="absolute inset-0 flex items-center justify-between p-1 sm:p-2 z-10 pointer-events-none">
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => { e.stopPropagation(); onPrevious();}}
              className="bg-black/30 hover:bg-black/50 text-white rounded-full pointer-events-auto w-8 h-8 sm:w-10 sm:h-10 active:bg-black/60 focus-visible:bg-black/50"
              aria-label="Imagen anterior"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => { e.stopPropagation(); onNext();}}
              className="bg-black/30 hover:bg-black/50 text-white rounded-full pointer-events-auto w-8 h-8 sm:w-10 sm:h-10 active:bg-black/60 focus-visible:bg-black/50"
              aria-label="Imagen siguiente"
            >
              <ChevronRight className="w-4 h-4 sm:w-5" />
            </Button>
          </div>
          <div className="absolute bottom-2 right-2 bg-black/60 text-white px-2 py-0.5 rounded-full text-xs z-10">
            {index + 1} / {total}
          </div>
        </>
      )}
    </div>
  );
}
