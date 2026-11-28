import { useState, useEffect, useCallback } from "react";
import { allLoading, directionTowards, lightboxKeyAction, wrapIndex } from "./car-detail.gallery";

// Estado de la galería de la ficha (AC-9) en un solo sitio: imagen principal, miniaturas y visor a pantalla
// completa. Solo lo usa la isla `CarGallery`; los subcomponentes reciben lo que necesitan por props.
export function useCarGallery(images: string[]) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isCurrentImageLoading, setIsCurrentImageLoading] = useState(true);
  const [thumbnailLoadingStates, setThumbnailLoadingStates] = useState(() => allLoading(images));
  const [direction, setDirection] = useState(0);

  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxImageIndex, setLightboxImageIndex] = useState(0);
  const [isLightboxImageLoading, setIsLightboxImageLoading] = useState(true);
  const [lightboxDirection, setLightboxDirection] = useState(0);

  const totalImages = images?.length || 0;

  // Si cambian las imágenes, todas vuelven a «cargando»; se ajusta durante el render, sin efecto.
  const [prevImages, setPrevImages] = useState(images);
  if (images !== prevImages) {
    setPrevImages(images);
    setIsCurrentImageLoading(true);
    setIsLightboxImageLoading(true);
    setThumbnailLoadingStates(allLoading(images));
  }

  const handleImageLoad = () => setIsCurrentImageLoading(false);
  const handleImageError = () => {
    setIsCurrentImageLoading(false);
    if (images && images[currentImageIndex]) {
      console.warn(`Error al cargar imagen principal: ${images[currentImageIndex]}`);
    }
  };

  const handleThumbnailLoad = (index: number) => setThumbnailLoadingStates(prev => ({ ...prev, [index]: false }));
  const handleThumbnailError = (index: number) => {
    setThumbnailLoadingStates(prev => ({ ...prev, [index]: false }));
    if (images && images[index]) {
      console.warn(`Error al cargar miniatura: ${images[index]}`);
    }
  };

  const paginate = (newDirection: number) => {
    if (totalImages === 0) return;
    const newIndex = wrapIndex(currentImageIndex, newDirection, totalImages);
    if (newIndex !== currentImageIndex) {
      setDirection(newDirection);
      setCurrentImageIndex(newIndex);
      setIsCurrentImageLoading(true);
    }
  };

  const selectThumbnail = (index: number) => {
    if (index !== currentImageIndex) {
      setDirection(directionTowards(currentImageIndex, index));
      setCurrentImageIndex(index);
      setIsCurrentImageLoading(true);
    }
  };

  const openLightbox = (index: number) => {
    setLightboxImageIndex(index);
    setIsLightboxImageLoading(true);
    setIsLightboxOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = useCallback(() => {
    setIsLightboxOpen(false);
    document.body.style.overflow = '';
  }, []);

  // Estable (useCallback) porque es dependencia del efecto que escucha el teclado.
  const paginateLightbox = useCallback((newDirection: number) => {
    if (totalImages === 0) return;
    setLightboxDirection(newDirection);
    setLightboxImageIndex((prevIndex) => wrapIndex(prevIndex, newDirection, totalImages));
    setIsLightboxImageLoading(true);
  }, [totalImages]);

  // Teclado del visor (sistema externo: `window`): Escape cierra y las flechas navegan.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const action = lightboxKeyAction(event.key, isLightboxOpen, totalImages);
      if (action === "close") closeLightbox();
      else if (action === "previous") paginateLightbox(-1);
      else if (action === "next") paginateLightbox(1);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isLightboxOpen, closeLightbox, totalImages, paginateLightbox]);

  const handleLightboxImageLoad = () => setIsLightboxImageLoading(false);
  const handleLightboxImageError = () => {
    setIsLightboxImageLoading(false);
    if (images && images[lightboxImageIndex]) {
      console.warn(`Error al cargar imagen en lightbox: ${images[lightboxImageIndex]}`);
    }
  };

  return {
    totalImages,
    main: {
      index: currentImageIndex,
      direction,
      isLoading: isCurrentImageLoading,
      onLoad: handleImageLoad,
      onError: handleImageError,
      onPrevious: () => paginate(-1),
      onNext: () => paginate(1),
      onOpen: () => openLightbox(currentImageIndex),
    },
    thumbnails: {
      activeIndex: currentImageIndex,
      loadingStates: thumbnailLoadingStates,
      onSelect: selectThumbnail,
      onLoad: handleThumbnailLoad,
      onError: handleThumbnailError,
    },
    lightbox: {
      open: isLightboxOpen,
      onOpenChange: setIsLightboxOpen,
      onClose: closeLightbox,
      index: lightboxImageIndex,
      direction: lightboxDirection,
      isLoading: isLightboxImageLoading,
      onLoad: handleLightboxImageLoad,
      onError: handleLightboxImageError,
      onPrevious: () => paginateLightbox(-1),
      onNext: () => paginateLightbox(1),
    },
  };
}
