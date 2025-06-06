import { useDebugInfo } from '@/lib/hooks/sensor/useDebugInfo';
import { useDragInteraction } from '@/lib/hooks/sensor/useDragInteraction';
import { useImageProcessing } from '@/lib/hooks/sensor/useImageProcessing';
import { useLiquidLevel } from '@/lib/hooks/sensor/useLiquidLevel';
import { useRef, useEffect } from 'react';
import BottleImage from './BottleImage';
import BottleLimits from './BottleLimits';
import LiquidOverlay from './LiquidOverlay';
import LevelAdjuster from './LevelAdjuster';
import DetectionLoader from './DetectionLoader';
import DetectionResult from './DetectionResult';
import InfoPanel from './InfoPanel';

interface ResultViewProps {
  capturedImage: string;
  isDetectingBottle: boolean;
  bottleDetected: boolean;
  liquidLevel: any;
  onReset: () => void;
}

const ResultView = ({ 
  capturedImage, 
  isDetectingBottle, 
  bottleDetected, 
  liquidLevel,
  onReset 
}: ResultViewProps) => {
  // Referencias a elementos del DOM
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const dragLineRef = useRef<HTMLDivElement>(null);

  // Custom hooks
  const { showOriginalImage, setShowOriginalImage, determineImageToShow } = useDebugInfo(liquidLevel);
  const { userAdjustedLevel, setUserAdjustedLevel, currentFillPercentage, volumeText, bottleLimits, calculateLinePosition, resetUserAdjustedLevel } = useLiquidLevel(liquidLevel);
  
  const imageToShow = determineImageToShow(capturedImage);
  
  const { imageLoaded, imageBounds, handleImageLoad } = useImageProcessing(
    imageRef,
    imageContainerRef,
    imageToShow
  );
  
  const { isDragging, showInitialDragMessage, handleMouseDown, handleTouchStart } = useDragInteraction(
    imageRef,
    bottleDetected,
    setUserAdjustedLevel,
    bottleLimits
  );

  // Mostrar mensaje de instrucción al detectar una botella
  useEffect(() => {
    if (bottleDetected) {
      showInitialDragMessage();
    }
  }, [bottleDetected]);

  // Verificar si tenemos coordenadas de la botella
  const hasBoundingBox = 
    liquidLevel?.boundingBox?.x1 !== undefined && 
    liquidLevel?.boundingBox?.x2 !== undefined;

  return (
    <div className="relative w-full bg-slate-800/50 backdrop-blur-sm rounded-xl overflow-hidden">
      <div className="relative" id="image-container" ref={imageContainerRef}>
        <BottleImage
          imageUrl={imageToShow}
          imageRef={imageRef}
          handleImageLoad={handleImageLoad}
        >
          {/* Solo mostrar los elementos de overlay cuando la imagen está cargada */}
          {imageLoaded && (
            <>
              {/* Límites de la botella */}
              {bottleDetected && <BottleLimits bottleLimits={bottleLimits} />}
              
              {/* Overlay para el líquido */}
              {bottleDetected && (
                <LiquidOverlay
                  linePosition={calculateLinePosition()}
                  bottomLimit={bottleLimits.bottomLimit}
                  hasBoundingBox={hasBoundingBox}
                  liquidLevel={liquidLevel}
                  imageBounds={imageBounds}
                  imageRef={imageRef}
                />
              )}
              
              {/* Línea de nivel del líquido */}
              {bottleDetected && (
                <LevelAdjuster
                  linePosition={calculateLinePosition()}
                  isDragging={isDragging}
                  hasBoundingBox={hasBoundingBox}
                  liquidLevel={liquidLevel}
                  imageBounds={imageBounds}
                  imageRef={imageRef}
                  dragLineRef={dragLineRef}
                  handleMouseDown={handleMouseDown}
                  handleTouchStart={handleTouchStart}
                  currentFillPercentage={currentFillPercentage}
                  volumeText={volumeText}
                />
              )}
              
              {/* Overlay transparente para arrastrar en cualquier parte */}
              {bottleDetected && (
                <div 
                  className="absolute inset-0 z-40 bg-transparent"
                  style={{ cursor: 'ns-resize', touchAction: 'none' }}
                  onMouseDown={handleMouseDown}
                  onTouchStart={handleTouchStart}
                />
              )}
            </>
          )}
          
          {/* Indicador de bounding box de la botella */}
          {bottleDetected && liquidLevel?.boundingBox && imageLoaded && (
            <div 
              className="absolute border-2 border-green-500/50 pointer-events-none"
              style={{ 
                left: `${imageBounds.left + (liquidLevel.boundingBox.x1 * (imageBounds.width / imageRef.current?.naturalWidth! || 1))}px`,
                top: `${imageBounds.top + (liquidLevel.boundingBox.y1 * (imageBounds.height / imageRef.current?.naturalHeight! || 1))}px`,
                width: `${(liquidLevel.boundingBox.x2 - liquidLevel.boundingBox.x1) * (imageBounds.width / imageRef.current?.naturalWidth! || 1)}px`,
                height: `${(liquidLevel.boundingBox.y2 - liquidLevel.boundingBox.y1) * (imageBounds.height / imageRef.current?.naturalHeight! || 1)}px`
              }}
            />
          )}
          
          {/* Loader mientras detecta */}
          {isDetectingBottle && <DetectionLoader />}
          
          {/* Resultado de detección */}
          {!isDetectingBottle && <DetectionResult isDetected={bottleDetected} />}
          
          {/* Mensaje flotante durante el arrastre */}
          {bottleDetected && isDragging && (
            <div className="absolute top-1/4 left-0 right-0 flex justify-center pointer-events-none animate-pulse">
              <div className="bg-cyan-500/90 text-white px-5 py-2 rounded-xl text-lg font-bold shadow-lg z-50">
                ¡Adjusting level!
              </div>
            </div>
          )}
          
          {/* Instrucción permanente */}
          {bottleDetected && !isDetectingBottle && !isDragging && (
            <div className="absolute top-2 left-0 right-0 flex justify-center pointer-events-none">
              <div className="bg-black/70 text-white px-4 py-2 rounded-full text-sm font-bold">
                Touch and drag to adjust the liquid level
              </div>
            </div>
          )}
          
        
        </BottleImage>
      </div>
      
      {/* Panel de información */}
      <InfoPanel
        bottleDetected={bottleDetected}
        isDetecting={isDetectingBottle}
        currentFillPercentage={currentFillPercentage}
        volumeText={volumeText}
        showOriginalImage={showOriginalImage}
        setShowOriginalImage={setShowOriginalImage}
        userAdjustedLevel={userAdjustedLevel}
        resetUserAdjustedLevel={resetUserAdjustedLevel}
        onReset={onReset}
      />
    </div>
  );
};

export default ResultView;