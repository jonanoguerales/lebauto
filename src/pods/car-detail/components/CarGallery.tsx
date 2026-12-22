"use client";

import { useRef, useState } from "react";
import { closeTopLayer, supportsTopLayerExit } from "@/common/helpers/wait-for-transitions";
import { useGallerySlides } from "../car-detail.hooks";
import { CarGalleryMain } from "./CarGalleryMain";
import { CarGalleryThumbnails } from "./CarGalleryThumbnails";
import { CarGalleryLightbox } from "./CarGalleryLightbox";
import { CarGallerySkeleton } from "./CarGallerySkeleton";

interface CarGalleryProps {
  images: string[];
  altPrefix?: string;
}

// Isla de cliente de la galería (AC-9). Se prerenderiza en el servidor, así que la imagen principal inicial
// (la LCP) va en el HTML. Sin librerías de animación: deslizamiento y visor con CSS y <dialog> nativo.
// Las flechas del teclado navegan cuando el foco está en la galería o en el visor.
export default function CarGallery({ images, altPrefix = "Imagen del vehículo" }: CarGalleryProps) {
  const total = images?.length ?? 0;
  const main = useGallerySlides(total);
  const lightbox = useGallerySlides(total);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [lightboxMounted, setLightboxMounted] = useState(false);

  if (total === 0) {
    return <CarGallerySkeleton />;
  }

  const openLightbox = () => {
    lightbox.reset(main.slide.index);
    setLightboxMounted(true);
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.removeAttribute("data-closing"); // reabrir durante la salida la cancela
    if (!dialog.open) dialog.showModal();
  };

  const closeLightbox = () => {
    if (dialogRef.current) void closeTopLayer(dialogRef.current);
  };

  // Escape / gesto «atrás»: donde la salida no se anima con CSS, se cierra con la misma alternativa.
  const handleCancel = (event: React.SyntheticEvent<HTMLDialogElement>) => {
    if (!event.cancelable || supportsTopLayerExit()) return;
    event.preventDefault();
    closeLightbox();
  };

  return (
    <>
      <div className="mb-8" role="region" aria-roledescription="galería" aria-labelledby="gallery-title" onKeyDown={main.onKeyDown}>
        <h2 id="gallery-title" className="sr-only">Galería de imágenes del vehículo</h2>

        <CarGalleryMain
          images={images}
          altPrefix={altPrefix}
          total={total}
          slide={main.slide}
          onSettled={main.settle}
          onPrevious={main.previous}
          onNext={main.next}
          onOpen={openLightbox}
        />

        {total > 1 && <CarGalleryThumbnails images={images} activeIndex={main.slide.index} onSelect={main.select} />}

        <p role="status" className="sr-only">
          {main.slide.direction !== 0 && `Imagen ${main.slide.index + 1} de ${total}`}
        </p>
      </div>

      <CarGalleryLightbox
        ref={dialogRef}
        images={images}
        altPrefix={altPrefix}
        total={total}
        mounted={lightboxMounted}
        slide={lightbox.slide}
        onSettled={lightbox.settle}
        onPrevious={lightbox.previous}
        onNext={lightbox.next}
        onKeyDown={lightbox.onKeyDown}
        onCancel={handleCancel}
        onCloseRequest={closeLightbox}
      />
    </>
  );
}
