import type { ImageBounds } from "@/lib/hooks/sensor/useImageProcessing";
import React from "react";
import { TbArrowsVertical } from "react-icons/tb";

interface LevelAdjusterProps {
  linePosition: string;
  isDragging: boolean;
  hasBoundingBox: boolean;
  liquidLevel: any;
  imageBounds: ImageBounds;
  imageRef: React.RefObject<HTMLImageElement | null>;
  dragLineRef: React.RefObject<HTMLDivElement | null>;
  handleMouseDown: (e: React.MouseEvent) => void;
  handleTouchStart: (e: React.TouchEvent) => void;
  currentFillPercentage: number;
  volume: number;
}

const LevelAdjuster: React.FC<LevelAdjusterProps> = ({
  linePosition,
  isDragging,
  hasBoundingBox,
  liquidLevel,
  imageBounds,
  imageRef,
  dragLineRef,
  handleMouseDown,
  handleTouchStart,
  currentFillPercentage,
  volume,
}) => {
  return (
    <div
      ref={dragLineRef}
      className={`absolute z-50 ${isDragging ? "scale-110 transition-transform" : ""}`}
      style={{
        top: linePosition,
        left: hasBoundingBox
          ? `${imageBounds.left + liquidLevel.boundingBox.x1 * (imageBounds.width / imageRef.current?.naturalWidth! || 1) - 20}px`
          : `${imageBounds.left - 0}px`,
        width: hasBoundingBox
          ? `${(liquidLevel.boundingBox.x2 - liquidLevel.boundingBox.x1) * (imageBounds.width / imageRef.current?.naturalWidth! || 1) + 40}px`
          : `${imageBounds.width + 0}px`,
        height: "120px",
        marginTop: "-60px",
        cursor: isDragging ? "grabbing" : "grab",
        touchAction: "none",
      }}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
    >
      {/* Area sensible ampliada */}
      <div className="absolute inset-0" style={{ touchAction: "none" }}></div>

      {/* Contenido visual centrado */}
      <div
        className={`absolute left-0 right-0 flex justify-between items-center h-12 top-1/2 -mt-6
          ${isDragging ? "opacity-100" : "opacity-90"}`}
        style={{ pointerEvents: "none" }}
      >
        {/* Línea central */}
        <div
          className="absolute left-5 right-5 h-2 bg-gradient-to-r from-cyan-500 to-blue-500 shadow-lg
          border-t-2 border-b-2 border-t-white/80 border-b-black/30"
        >
          <div className="absolute inset-0 flex justify-center items-center space-x-4">
            <div className="h-full w-1 bg-white/40"></div>
            <div className="h-full w-1 bg-white/40"></div>
            <div className="h-full w-1 bg-white/40"></div>
          </div>
        </div>

        {/* Círculo izquierdo */}
        <div
          className="h-12 w-12 rounded-full bg-gradient-to-b from-cyan-400 to-blue-600 border-2 border-white shadow-lg
          flex items-center justify-center z-10"
        >
          <TbArrowsVertical className="text-white text-2xl font-bold" />
        </div>

        {/* Círculo derecho */}
        <div
          className="h-12 w-12 rounded-full bg-gradient-to-b from-cyan-400 to-blue-600 border-2 border-white shadow-lg
          flex items-center justify-center z-10"
        >
          <TbArrowsVertical className="text-white text-2xl font-bold" />
        </div>

        {/* Etiquetas */}
        <div
          className="absolute left-1/2 transform -translate-x-1/2 -translate-y-14 bg-black/80 text-white
          px-4 py-2 rounded-lg text-base font-bold min-w-[80px] text-center shadow-lg z-20"
        >
          {currentFillPercentage}%
        </div>

        <div
          className="absolute left-1/2 transform -translate-x-1/2 translate-y-14 bg-black/80 text-white
          px-4 py-2 rounded-lg text-base font-bold min-w-[80px] text-center shadow-lg z-20"
        >
          {volume !== 0 ? `${volume} ml` : "N/A"}
        </div>
      </div>
    </div>
  );
};

export default LevelAdjuster;
