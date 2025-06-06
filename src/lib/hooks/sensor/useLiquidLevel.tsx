import { useState, useEffect } from "react";

export interface BottleLimits {
  topLimit: number;
  bottomLimit: number;
  effectiveHeight: number;
}

export const useLiquidLevel = (liquidLevel: any) => {
  const [userAdjustedLevel, setUserAdjustedLevel] = useState<number | null>(
    null,
  );
  const [currentFillPercentage, setCurrentFillPercentage] = useState(
    liquidLevel?.fillPercentage
      ? Math.round(liquidLevel.fillPercentage * 100)
      : 0,
  );
  const [volumeText, setVolumeText] = useState(
    liquidLevel?.volumeML ? `${liquidLevel.volumeML} ml` : "N/A",
  );

  // Límites para el nivel de líquido (porcentajes de la altura total de la botella)
  const [bottleLimits, setBottleLimits] = useState<BottleLimits>({
    topLimit: 0.21, // 15% desde arriba por defecto
    bottomLimit: 0.04, // 4% desde abajo por defecto
    effectiveHeight: 0.75, // 100% - 15% - 4% = 81%
  });

  // Actualizar límites cuando recibimos datos del backend
  useEffect(() => {
    if (liquidLevel) {
      // Actualizar límites si el backend proporciona los datos
      if (liquidLevel.capHeight) {
        // Calcular límite superior basado en la altura de la tapa (porcentaje)
        const capHeightPercent =
          liquidLevel.capHeight /
          (liquidLevel.boundingBox.y2 - liquidLevel.boundingBox.y1);

        // Añadir un espacio adicional del 5% para el espacio entre tapa y nivel máximo
        const topLimitPercent = Math.min(0.25, capHeightPercent + 0.05);

        // Espacio en la base (aproximadamente 4%)
        const bottomLimitPercent = 0.04;

        // Altura efectiva disponible para el líquido
        const effectiveHeightPercent = 1 - topLimitPercent - bottomLimitPercent;

        setBottleLimits({
          topLimit: topLimitPercent,
          bottomLimit: bottomLimitPercent,
          effectiveHeight: effectiveHeightPercent,
        });

        console.log("Límites de botella actualizados:", {
          topLimit: topLimitPercent,
          bottomLimit: bottomLimitPercent,
          effectiveHeight: effectiveHeightPercent,
        });
      }
    }
  }, [liquidLevel]);

  // Actualizar el porcentaje cuando cambia el nivel ajustado
  useEffect(() => {
    if (userAdjustedLevel !== null) {
      // Calculate the fill percentage based on effective bottle height
      const effectiveLevel = normalizeToEffectiveHeight(userAdjustedLevel);
      const percentage = Math.min(
        100,
        Math.max(0, Math.round(effectiveLevel * 100)),
      );
      setCurrentFillPercentage(percentage);

      // Estimate volume based on percentage and original volume
      if (liquidLevel?.volumeML) {
        const maxVolume =
          liquidLevel.volumeML / (liquidLevel.fillPercentage || 0.5);
        const estimatedVolume = Math.round((percentage / 100) * maxVolume);
        setVolumeText(`${estimatedVolume} ml`);
      }
    } else if (liquidLevel?.fillPercentage) {
      setCurrentFillPercentage(Math.round(liquidLevel.fillPercentage * 100));
      setVolumeText(
        liquidLevel.volumeML ? `${liquidLevel.volumeML} ml` : "N/A",
      );
    }
  }, [userAdjustedLevel, liquidLevel, bottleLimits]);

  // Normalizar un valor entre 0-1 al rango efectivo de la botella
  const normalizeToEffectiveHeight = (value: number): number => {
    // Verificar si el valor está dentro del rango permitido
    if (value > 1 - bottleLimits.topLimit) return 1; // Si está por encima del límite superior
    if (value < bottleLimits.bottomLimit) return 0; // Si está por debajo del límite inferior

    // Normalizar al rango efectivo
    return (value - bottleLimits.bottomLimit) / bottleLimits.effectiveHeight;
  };

  // Convertir un valor normalizado en el espacio efectivo de la botella a la escala completa
  const effectiveToFullScale = (effectiveValue: number): number => {
    return (
      bottleLimits.bottomLimit + effectiveValue * bottleLimits.effectiveHeight
    );
  };

  // Calcular la posición de la línea (en porcentaje)
  const calculateLinePosition = () => {
    if (userAdjustedLevel !== null) {
      return `${(1 - userAdjustedLevel) * 100}%`;
    } else if (liquidLevel?.fillPercentage) {
      // Convertir el porcentaje de llenado a la escala completa
      const fillPosition = effectiveToFullScale(liquidLevel.fillPercentage);
      return `${(1 - fillPosition) * 100}%`;
    }
    return "50%"; // Valor predeterminado
  };

  // Resetear el nivel ajustado por el usuario
  const resetUserAdjustedLevel = () => setUserAdjustedLevel(null);

  return {
    userAdjustedLevel,
    setUserAdjustedLevel,
    currentFillPercentage,
    volumeText,
    bottleLimits,
    normalizeToEffectiveHeight,
    effectiveToFullScale,
    calculateLinePosition,
    resetUserAdjustedLevel,
  };
};