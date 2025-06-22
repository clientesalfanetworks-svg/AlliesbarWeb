import type { ImageBounds } from '@/lib/hooks/sensor/useImageProcessing';
import React from 'react';

interface LiquidOverlayProps {
  linePosition: string;
  bottomLimit: number;
  hasBoundingBox: boolean;
  liquidLevel: any;
  imageBounds: ImageBounds;
  imageRef: React.RefObject<HTMLImageElement | null>;
}

const LiquidOverlay: React.FC<LiquidOverlayProps> = ({
  linePosition,
  bottomLimit,
  hasBoundingBox,
  liquidLevel,
  imageBounds,
  imageRef
}) => {
  return (
    <div 
      className="absolute bg-blue-500/30"
      style={{ 
        top: linePosition,
        bottom: `${bottomLimit * 100}%`,  // Limitar al fondo efectivo
        left: hasBoundingBox ? 
          `${imageBounds.left + (liquidLevel.boundingBox.x1 * (imageBounds.width / imageRef.current?.naturalWidth! || 1))}px` : 
          `${imageBounds.left}px`,
        right: hasBoundingBox ? 
          `calc(100% - ${imageBounds.left + (liquidLevel.boundingBox.x2 * (imageBounds.width / imageRef.current?.naturalWidth! || 1))}px)` : 
          `calc(100% - ${imageBounds.left + imageBounds.width}px)`,
        pointerEvents: 'none'
      }}
    />
  );
};

export default LiquidOverlay;