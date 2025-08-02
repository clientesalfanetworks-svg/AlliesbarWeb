import { useState } from "react";
import type { RefObject } from "react";

export const useDragInteraction = (
  imageRef: RefObject<HTMLImageElement | null>,
  bottleDetected: boolean,
  setUserAdjustedLevel: (level: number) => void,
  bottleLimits: { topLimit: number; bottomLimit: number },
  isLevelLocked: boolean = false,
  onUserInteraction?: () => void,
) => {
  const [isDragging, setIsDragging] = useState(false);
  const [showDragMessage, setShowDragMessage] = useState(false);

  // Mostrar mensaje inicial al detectar botella
  const showInitialDragMessage = () => {
    if (!showDragMessage) {
      setShowDragMessage(true);
      setTimeout(() => setShowDragMessage(false), 3000);
    }
  };

  // Función centralizada para calcular y actualizar la posición
  const updateLevelPosition = (clientY: number) => {
    if (!imageRef.current || isLevelLocked) return;

    const imageRect = imageRef.current.getBoundingClientRect();

    // Limitar el movimiento al área de la imagen
    const boundedY = Math.max(
      imageRect.top,
      Math.min(imageRect.bottom, clientY),
    );

    // Calcular la posición normalizada (0-1) e invertida (1 arriba, 0 abajo)
    const relativePosition = 1 - (boundedY - imageRect.top) / imageRect.height;

    // Limitar a los bordes efectivos de la botella
    const topLimit = 1 - bottleLimits.topLimit;
    const bottomLimit = bottleLimits.bottomLimit;

    // Aplicar límites
    const constrainedPosition = Math.min(
      topLimit,
      Math.max(bottomLimit, relativePosition),
    );

    console.log(
      `Posición: ${relativePosition.toFixed(3)}, Y: ${clientY}, Limitada: ${constrainedPosition.toFixed(3)}`,
    );
    setUserAdjustedLevel(constrainedPosition);

    // Notificar que el usuario interactuó
    if (onUserInteraction) {
      onUserInteraction();
    }
  };

  // Gestor para eventos de ratón
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!bottleDetected || !imageRef.current || isLevelLocked) return;

    e.preventDefault();
    console.log("Mouse down");

    setIsDragging(true);

    // Actualizar posición inmediatamente con el primer clic
    updateLevelPosition(e.clientY);

    // Agregar listeners para el movimiento y para cuando se suelta
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isLevelLocked) return;
    e.preventDefault();
    updateLevelPosition(e.clientY);
  };

  const handleMouseUp = (e: MouseEvent) => {
    e.preventDefault();
    console.log("Mouse up");

    setIsDragging(false);

    // Quitar los listeners cuando se suelta
    window.removeEventListener("mousemove", handleMouseMove);
    window.removeEventListener("mouseup", handleMouseUp);
  };

  // Gestor para eventos táctiles
  const handleTouchStart = (e: React.TouchEvent) => {
    if (
      !bottleDetected ||
      !imageRef.current ||
      e.touches.length === 0 ||
      isLevelLocked
    )
      return;

    e.preventDefault();
    console.log("Touch start");

    setIsDragging(true);

    // Vibración táctil
    if ("vibrate" in navigator && navigator.vibrate) {
      navigator.vibrate(50);
    }

    // Actualizar posición inmediatamente con el primer toque
    updateLevelPosition(e.touches[0].clientY);

    // Agregar listeners para el movimiento y para cuando se suelta
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", handleTouchEnd);
    window.addEventListener("touchcancel", handleTouchEnd);
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (isLevelLocked) return;
    e.preventDefault();

    if (e.touches.length > 0) {
      updateLevelPosition(e.touches[0].clientY);

      // Vibración suave para feedback táctil
      if ("vibrate" in navigator && navigator.vibrate) {
        navigator.vibrate(5);
      }
    }
  };

  const handleTouchEnd = (e: TouchEvent) => {
    e.preventDefault();
    console.log("Touch end");

    setIsDragging(false);

    // Quitar los listeners cuando se suelta
    window.removeEventListener("touchmove", handleTouchMove);
    window.removeEventListener("touchend", handleTouchEnd);
    window.removeEventListener("touchcancel", handleTouchEnd);

    // Vibración final para confirmar
    if ("vibrate" in navigator && navigator.vibrate) {
      navigator.vibrate([10, 50, 10]);
    }
  };

  return {
    isDragging,
    showDragMessage,
    setShowDragMessage,
    showInitialDragMessage,
    handleMouseDown,
    handleTouchStart,
  };
};
