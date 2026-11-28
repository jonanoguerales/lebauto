"use client";

import { useCarGallery } from "../car-detail.hooks";
import { CarGalleryMain } from "./CarGalleryMain";
import { CarGalleryThumbnails } from "./CarGalleryThumbnails";
import { CarGalleryLightbox } from "./CarGalleryLightbox";
import { CarGallerySkeleton } from "./CarGallerySkeleton";

interface CarGalleryProps {
  images: string[];
  altPrefix?: string;
}

// Isla de cliente de la galería (AC-9): el estado vive en `useCarGallery` y se reparte por props entre la
// imagen principal, las miniaturas y el visor a pantalla completa.
export default function CarGallery({ images, altPrefix = "Imagen del vehículo" }: CarGalleryProps) {
  const { totalImages, main, thumbnails, lightbox } = useCarGallery(images);

  if (!images || totalImages === 0) {
    return <CarGallerySkeleton />;
  }

  return (
    <>
      <div className="mb-8" role="region" aria-labelledby="gallery-title">
        <h2 id="gallery-title" className="sr-only">Galería de imágenes del vehículo</h2>

        <CarGalleryMain images={images} altPrefix={altPrefix} total={totalImages} {...main} />

        {totalImages > 1 && <CarGalleryThumbnails images={images} {...thumbnails} />}
      </div>

      <CarGalleryLightbox images={images} altPrefix={altPrefix} total={totalImages} {...lightbox} />
    </>
  );
}
