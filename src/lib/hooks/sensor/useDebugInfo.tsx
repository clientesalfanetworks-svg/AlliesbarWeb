import { useState, useEffect } from 'react';

export const useDebugInfo = (liquidLevel: any) => {
  const [debug, setDebug] = useState({
    imageType: 'unknown',
    hasVisualImage: false,
    hasNoBackgroundImage: false
  });
  
  const [showOriginalImage, setShowOriginalImage] = useState(false);
  
  useEffect(() => {
    if (liquidLevel) {
      setDebug({
        imageType: typeof liquidLevel.visualImage,
        hasVisualImage: !!liquidLevel.visualImage,
        hasNoBackgroundImage: !!liquidLevel.imageNoBackground || !!liquidLevel.noBackgroundImage
      });
    }
  }, [liquidLevel]);

  // Seleccionar qué imagen mostrar
  const determineImageToShow = (capturedImage: string) => {
    if (showOriginalImage) return capturedImage;
    
    // Try all possible property names the backend might use
    if (liquidLevel?.noBackgroundImage) return liquidLevel.noBackgroundImage;
    if (liquidLevel?.imageNoBackground) return liquidLevel.imageNoBackground;
    if (liquidLevel?.visualImage) return liquidLevel.visualImage;
    
    // Default to original
    return capturedImage;
  };

  return {
    debug,
    showOriginalImage,
    setShowOriginalImage,
    determineImageToShow
  };
};