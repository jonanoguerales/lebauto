import Image from "next/image";
import { ChevronLeft, ChevronRight, X as XIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/common/components/ui/button";
import { Skeleton } from "@/common/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/common/components/ui/dialog";
import { gallerySrc, slideVariants } from "../car-detail.gallery";

// Visor a pantalla completa (diálogo de Radix) con flechas y contador. Solo pinta: el estado y el teclado
// viven en `useCarGallery` y llegan por props.
interface CarGalleryLightboxProps {
  images: string[];
  altPrefix: string;
  total: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onClose: () => void;
  index: number;
  direction: number;
  isLoading: boolean;
  onLoad: () => void;
  onError: () => void;
  onPrevious: () => void;
  onNext: () => void;
}

export function CarGalleryLightbox({
  images, altPrefix, total, open, onOpenChange, onClose, index, direction, isLoading, onLoad, onError, onPrevious, onNext,
}: CarGalleryLightboxProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="p-1 sm:p-2 max-w-none w-screen h-svh bg-black/90 backdrop-blur-lg flex flex-col items-center justify-center border-0 rounded-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={onClose}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>Visor de Imágenes del Vehículo</DialogTitle>
          <DialogDescription>
            Navega por las imágenes del vehículo en tamaño completo. Imagen actual {index + 1} de {total}.
          </DialogDescription>
        </DialogHeader>

        <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
          <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="absolute top-3 right-3 md:top-4 md:right-4 z-60 text-white bg-black/40 hover:bg-black/60 active:bg-black/70 rounded-full w-10 h-10"
              aria-label="Cerrar galería"
          >
              <XIcon className="w-5 h-5" />
          </Button>

          <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                  key={`lightbox-${index}`}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="relative w-full h-full max-w-[100vw] max-h-screen sm:max-w-[90vw] sm:max-h-[90vh] flex items-center justify-center"
              >
                  {isLoading && (
                      <Skeleton className="absolute inset-0 w-full h-full bg-gray-700/50" />
                  )}
                  <Image
                      src={gallerySrc(images[index])}
                      alt={`${altPrefix} ${index + 1} de ${total} (ampliada)`}
                      fill
                      className={`object-contain transition-opacity duration-150 ${isLoading ? 'opacity-0' : 'opacity-100'}`}
                      onLoad={onLoad}
                      onError={onError}
                      sizes="(max-width: 768px) 100vw, 90vw"
                  />
              </motion.div>
          </AnimatePresence>

          {total > 1 && (
            <>
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => {e.stopPropagation(); onPrevious();}}
                className="absolute left-1 xs:left-2 sm:left-4 top-1/2 -translate-y-1/2 z-50 bg-black/20 hover:bg-black/40 active:bg-black/50 focus-visible:bg-black/40 text-white rounded-full w-10 h-10 sm:w-12 sm:h-12 p-0"
                aria-label="Imagen anterior en galería"
              >
                <ChevronLeft className="w-6 h-6 sm:w-7 sm:h-7" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => {e.stopPropagation(); onNext();}}
                className="absolute right-1 xs:right-2 sm:right-4 top-1/2 -translate-y-1/2 z-50 bg-black/20 hover:bg-black/40 active:bg-black/50 focus-visible:bg-black/40 text-white rounded-full w-10 h-10 sm:w-12 sm:h-12 p-0"
                aria-label="Imagen siguiente en galería"
              >
                <ChevronRight className="w-6 h-6 sm:w-7 sm:h-7" />
              </Button>
              <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 bg-black/60 text-white px-3 py-1.5 rounded-full text-xs sm:text-sm z-50">
                {index + 1} / {total}
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
