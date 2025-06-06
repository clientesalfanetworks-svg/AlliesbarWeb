import { useState, useEffect } from 'react';
import type { RefObject } from 'react';

export interface ImageBounds {
  top: number;
  left: number;
  width: number;
  height: number;
}

export const useImageProcessing = (
  imageRef: RefObject<HTMLImageElement | null>,
  containerRef: RefObject<HTMLDivElement | null>,
  imageUrl: string
) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageBounds, setImageBounds] = useState<ImageBounds>({
    top: 0,
    left: 0,
    width: 0,
    height: 0
  });

  const handleImageLoad = () => {
    console.log("Image loaded:", imageUrl);
    setImageLoaded(true);
    
    // Actualizar las dimensiones inmediatamente y también después de un pequeño retraso
    updateImageBounds();
    setTimeout(updateImageBounds, 100);
  };

  const updateImageBounds = () => {
    if (!imageRef || !imageRef.current) return;

    if (imageRef.current) {
      const rect = imageRef.current.getBoundingClientRect();
      const containerRect = containerRef.current?.getBoundingClientRect() || rect;
      
      const bounds = {
        top: rect.top - containerRect.top,
        left: rect.left - containerRect.left,
        width: rect.width,
        height: rect.height
      };
      
      console.log("Image bounds updated:", bounds);
      setImageBounds(bounds);
    }
  };

  // Ajustar dimensiones cuando cambia el tamaño de la ventana
  useEffect(() => {
    window.addEventListener('resize', updateImageBounds);
    return () => {
      window.removeEventListener('resize', updateImageBounds);
    };
  }, []);

  return {
    imageLoaded,
    imageBounds,
    handleImageLoad,
    updateImageBounds
  };
};