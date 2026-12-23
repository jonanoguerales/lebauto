"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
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
// Las flechas del teclado navegan cuando el foco está en la imagen (principal o del visor), no en los botones.
export default function CarGallery({ images, altPrefix = "Imagen del vehículo" }: CarGalleryProps) {
  const total = images?.length ?? 0;
  const main = useGallerySlides(total);
  const lightbox = useGallerySlides(total);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const expandRef = useRef<HTMLButtonElement>(null);
  const [lightboxMounted, setLightboxMounted] = useState(false);

  if (total === 0) {
    return <CarGallerySkeleton />;
  }

  const openLightbox = () => {
    // El contenido tiene que estar en el DOM antes de showModal(): el foco va a la imagen, que es lo primero.
    flushSync(() => {
      lightbox.reset(main.slide.index);
      setLightboxMounted(true);
    });
    // El navegador devuelve el foco al cerrar a lo que lo tenía al abrir. Con un clic en la imagen (o en un botón
    // en Safari) no lo tendría el botón de ampliar, así que se le da antes.
    expandRef.current?.focus({ preventScroll: true });
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.removeAttribute("data-closing"); // reabrir durante la salida la cancela
    if (!dialog.open) dialog.showModal();
  };

  // Al cerrar, la galería se queda en la foto que se estaba viendo, sin deslizar. Se hace al pedir el cierre, para que
  // ya esté debajo durante el fundido, y en `close`, por donde pasa cualquier cierre (Escape, gesto «atrás»).
  const showViewedImage = () => main.reset(lightbox.slide.index);

  const closeLightbox = () => {
    showViewedImage();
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
      {/* Nombre con aria-label y no con un encabezado: el primero de la página es el h1 de los datos del coche. */}
      <section className="mb-8" aria-roledescription="galería" aria-label="Galería de imágenes del vehículo">
        <CarGalleryMain
          images={images}
          altPrefix={altPrefix}
          total={total}
          slide={main.slide}
          onSettled={main.settle}
          onPrevious={main.previous}
          onNext={main.next}
          onKeyDown={main.onKeyDown}
          onOpen={openLightbox}
          expandRef={expandRef}
        />

        {total > 1 && <CarGalleryThumbnails images={images} activeIndex={main.slide.index} onSelect={main.select} />}

        <p role="status" className="sr-only">
          {main.slide.direction !== 0 && `Imagen ${main.slide.index + 1} de ${total}`}
        </p>
      </section>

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
        onClose={showViewedImage}
      />
    </>
  );
}
