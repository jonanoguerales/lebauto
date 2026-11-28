import Image from "next/image";
import { Skeleton } from "@/common/components/ui/skeleton";
import { gallerySrc } from "../car-detail.gallery";

// Tira de miniaturas de la galería. Solo pinta; la miniatura activa y los estados de carga llegan por props.
interface CarGalleryThumbnailsProps {
  images: string[];
  activeIndex: number;
  loadingStates: Record<number, boolean>;
  onSelect: (index: number) => void;
  onLoad: (index: number) => void;
  onError: (index: number) => void;
}

export function CarGalleryThumbnails({
  images, activeIndex, loadingStates, onSelect, onLoad, onError,
}: CarGalleryThumbnailsProps) {
  return (
    <div className="grid grid-cols-4 xs:grid-cols-5 sm:grid-cols-6 md:grid-cols-7 lg:grid-cols-8 gap-1.5 sm:gap-2 mt-2">
      {images.map((imageSrc, index) => (
        <button
          key={`thumb-${index}`}
          onClick={() => onSelect(index)}
          className={`relative aspect-square rounded-md overflow-hidden bg-muted
                      focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1
                      ${activeIndex === index ? "ring-2 ring-primary ring-offset-1" : "hover:opacity-75 transition-opacity"}`}
          aria-label={`Ver imagen ${index + 1}`}
          tabIndex={0}
        >
          {loadingStates[index] && (
            <Skeleton className="absolute inset-0 w-full h-full rounded-md" />
          )}
          <Image
            src={gallerySrc(imageSrc)}
            alt={`Miniatura ${index + 1}`}
            fill
            className={`object-cover transition-opacity duration-150 ${loadingStates[index] ? 'opacity-0' : 'opacity-100'}`}
            onLoad={() => onLoad(index)}
            onError={() => onError(index)}
            sizes="80px"
          />
        </button>
      ))}
    </div>
  );
}
