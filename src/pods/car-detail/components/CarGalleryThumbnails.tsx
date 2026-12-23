import Image from "next/image";
import { Skeleton } from "@/common/components/ui/skeleton";
import { cn } from "@/common/helpers/cn";
import { gallerySrc } from "../car-detail.gallery";
import { markLoaded, PHOTO_FOCUS_RING } from "./CarGallerySlides";

// Tira de miniaturas de la galería. Solo pinta; la miniatura activa llega por props. El skeleton queda
// debajo de cada imagen y se oculta al cargarla (sin estado de React). El nombre lo pone el botón («Ver imagen 2»),
// así que la imagen va con `alt=""` para no repetirlo.
interface CarGalleryThumbnailsProps {
  images: string[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

export function CarGalleryThumbnails({ images, activeIndex, onSelect }: CarGalleryThumbnailsProps) {
  return (
    <div className="grid grid-cols-4 xs:grid-cols-5 sm:grid-cols-6 md:grid-cols-7 lg:grid-cols-8 gap-1.5 sm:gap-2 mt-2">
      {images.map((imageSrc, index) => (
        <button
          key={`thumb-${index}`}
          type="button"
          onClick={() => onSelect(index)}
          aria-current={activeIndex === index ? "true" : undefined}
          className={cn(
            "relative isolate aspect-square rounded-md overflow-hidden bg-muted",
            PHOTO_FOCUS_RING,
            activeIndex === index ? "ring-2 ring-primary ring-offset-1" : "hover:opacity-75 transition-opacity",
          )}
          aria-label={`Ver imagen ${index + 1}`}
        >
          <Image
            src={gallerySrc(imageSrc)}
            alt=""
            fill
            className="peer object-cover"
            onLoad={markLoaded}
            onError={markLoaded}
            sizes="80px"
          />
          <Skeleton className="absolute inset-0 -z-10 rounded-md peer-data-loaded:hidden" />
        </button>
      ))}
    </div>
  );
}
