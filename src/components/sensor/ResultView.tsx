import { useDebugInfo } from "@/lib/hooks/sensor/useDebugInfo";
import { useDragInteraction } from "@/lib/hooks/sensor/useDragInteraction";
import { useImageProcessing } from "@/lib/hooks/sensor/useImageProcessing";
import { useLiquidLevel } from "@/lib/hooks/sensor/useLiquidLevel";
import { useSensor } from "@/context/SensorContext";
import {
  useRef,
  useEffect,
  useState,
  type SetStateAction,
  type Dispatch,
} from "react";
import { FaLock, FaLockOpen, FaRedo, FaCog } from "react-icons/fa";
import BottleImage from "./BottleImage";
import BottleLimits from "./BottleLimits";
import LiquidOverlay from "./LiquidOverlay";
import LevelAdjuster from "./LevelAdjuster";
import DetectionLoader from "./DetectionLoader";
import DetectionResult from "./DetectionResult";
import InfoPanel from "./InfoPanel";
import { TiDelete } from "react-icons/ti";
import { MdOutlineNoDrinks } from "react-icons/md";

interface ResultViewProps {
  capturedImage: string;
  isDetectingBottle: boolean;
  bottleDetected: boolean;
  liquidLevel: any;
  onReset: () => void;
  setLevel: Dispatch<SetStateAction<number>>;
}

const ResultView = ({
  capturedImage,
  isDetectingBottle,
  bottleDetected,
  liquidLevel,
  onReset,
  setLevel,
}: ResultViewProps) => {
  // Referencias a elementos del DOM
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const dragLineRef = useRef<HTMLDivElement>(null);
  const [renderDetectionResult, setrenderDetectionResult] =
    useState<boolean>(false);

  // Usar el contexto del sensor para los nuevos estados
  const {
    readingMode,
    isLevelLocked,
    setIsLevelLocked,
    setReadingModeToManual,
    resetReadingMode,
  } = useSensor();

  // Custom hooks
  const { showOriginalImage, setShowOriginalImage, determineImageToShow } =
    useDebugInfo(liquidLevel);
  const {
    userAdjustedLevel,
    setUserAdjustedLevel,
    currentFillPercentage,
    volume,
    bottleLimits,
    calculateLinePosition,
    resetUserAdjustedLevel,
  } = useLiquidLevel(liquidLevel, setLevel);

  const imageToShow = determineImageToShow(capturedImage);

  const { imageLoaded, imageBounds, handleImageLoad } = useImageProcessing(
    imageRef,
    imageContainerRef,
    imageToShow
  );

  const {
    isDragging,
    showInitialDragMessage,
    handleMouseDown,
    handleTouchStart,
  } = useDragInteraction(
    imageRef,
    bottleDetected,
    setUserAdjustedLevel,
    bottleLimits,
    isLevelLocked,
    setReadingModeToManual // Callback para notificar interacción del usuario
  );

  // Mostrar mensaje de instrucción al detectar una botella
  useEffect(() => {
    if (bottleDetected) {
      showInitialDragMessage();
    }
  }, [bottleDetected]);

  useEffect(() => {
    if (bottleDetected) {
      setrenderDetectionResult(true);
      const timeoutId = setTimeout(() => {
        setrenderDetectionResult(false);
      }, 2000);
      return () => clearTimeout(timeoutId);
    } else {
      setrenderDetectionResult(true); // Mostrar indefinidamente el error
      setShowOriginalImage(true);
      return undefined;
    }
  }, [bottleDetected, setShowOriginalImage]);

  const handleSetEmpty = () => {
    setUserAdjustedLevel?.(0);
    setLevel(0);

    setReadingModeToManual?.();
  };

  // Handler para reset que también resetea el modo
  const handleResetWithMode = () => {
    resetUserAdjustedLevel();
    resetReadingMode();
    onReset();
  };

  const handleReset = () => {
    resetUserAdjustedLevel();
    resetReadingMode();
  };

  // Verificar si tenemos coordenadas de la botella
  const hasBoundingBox =
    liquidLevel?.boundingBox?.x1 !== undefined &&
    liquidLevel?.boundingBox?.x2 !== undefined;

  return (
    <div className="relative w-full bg-slate-800/50 backdrop-blur-sm rounded-xl overflow-hidden">
      {/* Controles superiores */}
      <div className="absolute top-2 left-2 right-2 z-50 flex justify-between items-center">
        {/* Indicador de modo */}
        <button
          onClick={handleResetWithMode}
          className="rounded-full bg-gray-600/90 text-red-700"
          title="Reset to automatic detection"
        >
          <TiDelete size={30} />
        </button>

        {/* Controles de bloqueo */}
        {bottleDetected && !isDetectingBottle && (
          <div className="flex gap-4">
            <button
              onClick={handleSetEmpty}
              className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white px-3 py-2 rounded-full shadow-lg transition-transform transform hover:scale-105"
              title="Marcar como vacía"
              aria-label="Set bottle level to empty"
            >
              <MdOutlineNoDrinks className="text-white" />
            </button>

            <button
              onClick={() => setIsLevelLocked(!isLevelLocked)}
              className={`p-2 rounded-full ${
                isLevelLocked
                  ? "bg-yellow-500/90 text-white"
                  : "bg-gray-600/90 text-white"
              }`}
              title={
                isLevelLocked
                  ? "Unlock level adjustment"
                  : "Lock level adjustment"
              }
            >
              {isLevelLocked ? <FaLock size={14} /> : <FaLockOpen size={14} />}
            </button>
          </div>
        )}
      </div>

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
                  volume={volume}
                />
              )}

              {/* Overlay transparente para arrastrar en cualquier parte - solo si no está bloqueado */}
              {bottleDetected && !isLevelLocked && (
                <div
                  className="absolute inset-0 z-40 bg-transparent"
                  style={{ cursor: "ns-resize", touchAction: "none" }}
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
                left: `${
                  imageBounds.left +
                  liquidLevel.boundingBox.x1 *
                    (imageBounds.width / imageRef.current.naturalWidth || 1)
                }px`,
                top: `${
                  imageBounds.top +
                  liquidLevel.boundingBox.y1 *
                    (imageBounds.height / imageRef.current?.naturalHeight! || 1)
                }px`,
                width: `${
                  (liquidLevel.boundingBox.x2 - liquidLevel.boundingBox.x1) *
                  (imageBounds.width / imageRef.current?.naturalWidth! || 1)
                }px`,
                height: `${
                  (liquidLevel.boundingBox.y2 - liquidLevel.boundingBox.y1) *
                  (imageBounds.height / imageRef.current?.naturalHeight! || 1)
                }px`,
              }}
            />
          )}

          {/* Loader mientras detecta */}
          {isDetectingBottle && <DetectionLoader />}

          {/* Resultado de detección */}
          {!isDetectingBottle && renderDetectionResult && (
            <DetectionResult isDetected={bottleDetected} />
          )}

          {/* Mensaje flotante durante el arrastre */}
          {bottleDetected && isDragging && !isLevelLocked && (
            <div className="absolute top-1/4 left-0 right-0 flex justify-center pointer-events-none animate-pulse">
              <div className="bg-cyan-500/90 text-white px-5 py-2 rounded-xl text-lg font-bold shadow-lg z-50">
                ¡Adjusting level!
              </div>
            </div>
          )}

          {/* Instrucción permanente - solo si no está bloqueado */}
          {bottleDetected &&
            !isDetectingBottle &&
            !isDragging &&
            !isLevelLocked && (
              <div className="absolute bottom-16 left-0 right-0 flex justify-center pointer-events-none">
                <div className="bg-black/70 text-white px-4 py-2 rounded-full text-sm font-bold">
                  Touch and drag to adjust the liquid level
                </div>
              </div>
            )}

          {/* Mensaje cuando está bloqueado */}
          {bottleDetected && !isDetectingBottle && isLevelLocked && (
            <div className="absolute bottom-16 left-0 right-0 flex justify-center pointer-events-none">
              <div className="bg-red-500/80 text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2">
                <FaLock size={12} />
                Level adjustment locked
              </div>
            </div>
          )}
        </BottleImage>
      </div>

      {/* Panel de información con indicador de modo */}
      <InfoPanel
        bottleDetected={bottleDetected}
        isDetecting={isDetectingBottle}
        currentFillPercentage={currentFillPercentage}
        volume={volume}
        showOriginalImage={showOriginalImage}
        setShowOriginalImage={setShowOriginalImage}
        userAdjustedLevel={userAdjustedLevel}
        resetUserAdjustedLevel={handleReset}
      />
    </div>
  );
};

export default ResultView;
