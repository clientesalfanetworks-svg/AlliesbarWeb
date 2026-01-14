import { useState, useEffect } from "react";
import {
  FaArrowLeft,
  FaCheckCircle,
  FaCamera,
  FaSpinner,
  FaWineBottle,
} from "react-icons/fa";
import { useInventories } from "@/context/InventoryContext";
import { useSensor } from "@/context/SensorContext";
import { Button } from "@/components/ui/Button";
import ResultView from "@/components/sensor/ResultView";
import { InventoryStatus, type Inventory } from "@/core/models/inventory";
import CameraView from "../sensor/CameraView";
import {useUser} from "@/hooks/useUser.ts";

interface CheckinFlowProps {
  inventory: Inventory;
  onSuccess: () => void;
  onBack: () => void;
  step: number;
  setStep: (step: number) => void;
  onSetActionType?: (actionType: "checkin" | "broken" | "restore") => void;
  actionType?: "checkin" | "broken" | "restore" | null;
  autoStartMeasure?: boolean;
  autoEmpty?: boolean;
  autoBroken?: boolean;
  isBulkEmpty?: boolean;
  bulkCount?: number;
  onBulkEmpty?: () => void;
}

export default function CheckinFlow({
  inventory,
  onSuccess,
  onBack,
  step,
  setStep,
  onSetActionType,
  actionType,
  autoStartMeasure = false,
  autoEmpty = false,
  autoBroken = false,
  isBulkEmpty = false,
  onBulkEmpty
}: CheckinFlowProps) {
  const { checkinInventory, brokenInventory, restoreInventory } = useInventories();
  const { hasPermision } = useUser();
  const {
    captureMode,
    capturedImage,
    startCamera,
    resetCapture,
    bottleDetected,
    capturePhoto,
    stopCamera,
    isDetectingBottle,
    liquidLevel,
    videoRef,
    canvasRef,
    setBottleCapacity,
    setCapturedImage,
    readingMode,
  } = useSensor();

  const [loadingCheckin, setLoadingCheckin] = useState(false);
  const [loadingBroken, setLoadingBroken] = useState(false);
  const [loadingRestoreCourtesy, setLoadingRestoreCourtesy] = useState(false);
  const [loadingRestoreBroken, setLoadingRestoreBroken] = useState(false);
  const [loadingFinished, setLoadingFinished] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [imageError, setImageError] = useState(false);

  const [level, setLevel] = useState<number>(0);

  const handleMarkAsBroken = async () => {
    onSetActionType?.("broken");
    setLoadingBroken(true);
    try {
      await brokenInventory(inventory.id, photoFile);
      setStep(5); // Ir al step de éxito
      setTimeout(() => {
        onSuccess();
      }, 2000);
    } catch (error) {
      console.error("Failed to mark bottle as broken:", error);
    } finally {
      setLoadingBroken(false);
    }
  };

  const handleRestoreCourtesy = async () => {
    onSetActionType?.("checkin");
    setLoadingRestoreCourtesy(true);
    try {
      await restoreInventory(inventory.id, {});
      setStep(5); // Ir al step de éxito
      setTimeout(() => {
        onSuccess();
      }, 2000);
    } catch (error) {
      console.error("Failed to restore bottle from courtesy:", error);
    } finally {
      setLoadingRestoreCourtesy(false);
    }
  }

  const handleStartLevelDetection = () => {
    onSetActionType?.("checkin");
    startCamera();
    setBottleCapacity(inventory.bottle?.milliliters || 1000);
  };

    const handleStartRestoreBrokenDetection = () => {
        onSetActionType?.("restore");
        startCamera();
        setBottleCapacity(inventory.bottle?.milliliters || 1000);
    };

    const handleRestoreBroken = async () => {
        try {
            onSetActionType?.("restore");
            setLoadingRestoreBroken(true);

            await restoreInventory(inventory.id, {
                reading_type: readingMode,
                levelDetected: level || 0,
            });

            setStep(5);
            setTimeout(() => {
                onSuccess();
                setCapturedImage(null);
            }, 2000);
        } catch (error) {
            console.error("Restore broken bottle failed:", error);
        } finally {
            setLoadingRestoreBroken(false);
        }
    };


  const handleCheckin = async () => {
    try {
      onSetActionType?.("checkin");
      setLoadingCheckin(true);

      await checkinInventory(inventory.id, {
        reading_type: readingMode,
        levelDetected: level || 0,
      });

      setStep(5); // Ir al step de éxito
      setTimeout(() => {
        onSuccess();
        setCapturedImage(null);
      }, 2000);
    } catch (error) {
      console.error("Checkin failed:", error);
    } finally {
      setLoadingCheckin(false);
    }
  };

  const handleFinish = async () => {
    try {
      onSetActionType?.("checkin");
      setLoadingFinished(true);

      await checkinInventory(inventory.id, {
          reading_type: "MANUAL",
          levelDetected: 0,
      });
      setStep(5); // Ir al step de éxito
        setTimeout(() => {
            onSuccess();
            setCapturedImage(null);
        }, 2000);
    } catch (error) {
        console.error("Finish failed:", error);
    } finally {
        setLoadingFinished(false);
    }
  }

  const handleTakePhotoForBroken = () => {
    onSetActionType?.("broken");
    startCamera();
  };


  /**
   * Crops a video frame based on the camera guide coordinates
   * Guide coordinates: top-12%, left-22%, right-22%, bottom-12%
   */
  const cropVideoFrame = (
    videoRef: React.RefObject<HTMLVideoElement | null>,
    canvasRef: React.RefObject<HTMLCanvasElement | null>,
    fileName: string = "cropped-photo.jpg",
  ): Promise<File | null> => {
    return new Promise((resolve) => {
      if (!videoRef.current || !canvasRef.current) {
        resolve(null);
        return;
      }

      const video = videoRef.current as HTMLVideoElement;
      const canvas = canvasRef.current as HTMLCanvasElement;
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        resolve(null);
        return;
      }

      // Dimensiones del video
      const videoWidth = video.videoWidth;
      const videoHeight = video.videoHeight;

      // Calcular las coordenadas de crop basadas en la guía
      // Guía: top-[12%] left-[22%] right-[22%] bottom-[12%]
      const cropLeft = videoWidth * 0.22; // 22% desde la izquierda
      const cropTop = videoHeight * 0.12; // 12% desde arriba
      const cropWidth = videoWidth * 0.56; // 100% - 22% - 22% = 56%
      const cropHeight = videoHeight * 0.76; // 100% - 12% - 12% = 76%

      // Configurar canvas con las dimensiones del crop
      canvas.width = cropWidth;
      canvas.height = cropHeight;

      // Dibujar solo la parte recortada
      ctx.drawImage(
        video,
        cropLeft,
        cropTop,
        cropWidth,
        cropHeight, // source (área a recortar)
        0,
        0,
        cropWidth,
        cropHeight, // destino (canvas completo)
      );

      // Convertir canvas a blob para el archivo
      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], fileName, { type: "image/jpeg" });
          resolve(file);
        } else {
          resolve(null);
        }
      }, "image/jpeg");
    });
  };

  const handleCaptureForBroken = async () => {
    const croppedFile = await cropVideoFrame(
      videoRef,
      canvasRef,
      "broken-bottle-evidence.jpg",
    );

    if (croppedFile) {
      setPhotoFile(croppedFile);
      stopCamera();
      setStep(4); // Ir a confirmación
    } else {
      console.error("Failed to capture cropped photo for broken bottle");
    }
  };

  useEffect(() => {
    if (step === 3 && actionType === "checkin" && !captureMode && !capturedImage) {
      // Iniciar automáticamente la detección de nivel
      handleStartLevelDetection();
    }
  }, [step, actionType]);

  // Efecto para iniciar la medición automáticamente si se requiere
  useEffect(() => {
    // Si tenemos autoStartMeasure y no hemos iniciado la cámara todavía
    if (autoStartMeasure && !captureMode && !capturedImage && step === 2) {
      // Pequeño timeout para asegurar que la UI se ha renderizado
      const timer = setTimeout(() => {
        handleStartLevelDetection();
      }, 300);
      
      return () => clearTimeout(timer);
    }
  }, [autoStartMeasure, step, captureMode, capturedImage]);

  // Efecto para activar automáticamente el botón "Removed" (Empty)
  useEffect(() => {
    // Para modo empty, aceptar botellas con status CHECK_OUT o CHECK_IN
    const validForEmpty = autoEmpty && step === 2 && (
      inventory.status === InventoryStatus.CHECK_OUT || 
      inventory.status === InventoryStatus.CHECK_IN
    );
    
    if (validForEmpty) {
      // Pequeño timeout para asegurar que la UI se ha renderizado
      const timer = setTimeout(() => {
        // Si es procesamiento masivo, llamar a onBulkEmpty
        if (isBulkEmpty && onBulkEmpty) {
          console.log('Calling onBulkEmpty for bulk processing');
          onBulkEmpty();
        } else {
          // Si es individual, llamar a handleFinish
          console.log('Calling handleFinish for individual bottle');
          handleFinish();
        }
      }, 300);
      
      return () => clearTimeout(timer);
    }
  }, [autoEmpty, inventory?.status, step, isBulkEmpty]);

  // Añadir un nuevo useEffect para activar automáticamente la cámara para broken
  useEffect(() => {
    // Si estamos en modo autoBroken y estamos en el paso correcto
    if (autoBroken && !captureMode && !capturedImage) {
      const timer = setTimeout(() => {
        // Primero establecer el action type si no está establecido
        if (!actionType || actionType !== "broken") {
          onSetActionType?.("broken");
        }
        
        // Activar directamente la cámara para tomar foto
        handleTakePhotoForBroken();
      }, 300);
      
      return () => clearTimeout(timer);
    }
  }, [autoBroken, captureMode, capturedImage, actionType]);

    // Step 5: Success
    if (step === 5) {
        return (
            <div className="text-center py-8">
                <div className="mb-4">
                    <FaCheckCircle className="text-6xl mx-auto mb-4 text-green-500 animate-bounce" />
                    <h3 className="text-xl font-bold mb-2 text-green-700">
                        {actionType === "checkin"
                            ? "Checkin Successful!"
                            : actionType === "broken"
                                ? "Bottle Marked as Broken!"
                                : "Bottle Restored Successfully!"}
                    </h3>
                    <p className="text-gray-600">
                        {actionType === "checkin"
                            ? "The bottle has been checked in successfully"
                            : actionType === "broken"
                                ? "The bottle has been marked as broken and removed from inventory"
                                : "The bottle has been restored with liquid level detection"}
                    </p>
                </div>
                <div className="border rounded-lg p-4 bg-green-50 border-green-200">
                    <p className="text-sm text-green-800">
                        <strong>{inventory.bottle?.name}</strong>{" "}
                        {actionType === "checkin"
                            ? "is now checked in"
                            : actionType === "broken"
                                ? "is now marked as broken"
                                : "has been restored"}
                    </p>
                </div>
            </div>
        );
    }

  // Step 4: Confirmación para botella rota o uso de medición
  if (step === 4) {
    if (actionType === "broken") {
      return (
        <div className="space-y-6 w-[70vw]">
          <button
            onClick={() => setStep(2)}
            className="flex text-primary items-center text-gray-600 hover:text-gray-800 transition-colors"
          >
            <FaArrowLeft className="mr-2" />
            Back to options
          </button>

          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <h3 className="text-lg font-bold text-red-900 mb-2">
              Confirm Broken Bottle
            </h3>
            {photoFile && (
              <div className="mb-4">
                <img
                  src={URL.createObjectURL(photoFile)}
                  alt="Broken bottle evidence"
                  className="w-full max-h-64 object-cover rounded-lg"
                />
              </div>
            )}
            <p className="text-red-700 mb-4">
              Are you sure you want to mark this bottle as broken? This action
              cannot be undone.
            </p>
            <div className="space-y-3">
              <Button
                type="button"
                variant="danger"
                size="lg"
                loading={loadingBroken}
                onClick={handleMarkAsBroken}
                className="w-full"
                disabled={loadingBroken}
              >
                {loadingBroken ? (
                  <>
                    <FaSpinner className="animate-spin mr-2" />
                    Marking as Broken...
                  </>
                ) : (
                  "Confirm Mark as Broken"
                )}
              </Button>

              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={() => {
                  setStep(2);
                  handleTakePhotoForBroken();
                }}
                className="w-full"
                disabled={loadingBroken}
              >
                <FaCamera className="mr-2" />
                Retake Photo
              </Button>
            </div>
          </div>
        </div>
      );
    }
  }

  // Resultado de detección - cuando hay imagen capturada
  if (capturedImage) {
    return (
      <div className="space-y-4 w-[90vw]">
        <ResultView
          capturedImage={capturedImage}
          isDetectingBottle={isDetectingBottle}
          bottleDetected={bottleDetected}
          liquidLevel={liquidLevel}
          onReset={resetCapture}
          setLevel={setLevel}
        />

          {(actionType === "checkin" || actionType === "restore") && bottleDetected && liquidLevel && (
              <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  loading={actionType === "checkin" ? loadingCheckin : loadingRestoreBroken}
                  onClick={actionType === "checkin" ? handleCheckin : handleRestoreBroken}
                  className="w-full"
                  disabled={actionType === "checkin" ? loadingCheckin : loadingRestoreBroken}
              >
                  {(actionType === "checkin" ? loadingCheckin : loadingRestoreBroken) ? (
                      <>
                          <FaSpinner className="animate-spin mr-2" />
                          {actionType === "checkin" ? "Processing Checkin..." : "Processing Restore..."}
                      </>
                  ) : (
                      actionType === "checkin" ? "Confirm Checkin" : "Confirm Restore"
                  )}
              </Button>
          )}


          {actionType === "broken" && (
          <div className="space-y-2">
            <Button
              type="button"
              variant="danger"
              size="lg"
              onClick={handleCaptureForBroken}
              className="w-full"
            >
              <FaCamera className="mr-2" />
              Capture Evidence Photo
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={() => {
                stopCamera();
                setStep(1);
              }}
              className="w-full"
            >
              Cancel
            </Button>
          </div>
        )}

        <canvas ref={canvasRef} className="hidden" />
      </div>
    );
  }

  // Cámara activa
  if (captureMode) {
    return (
      <div className="space-y-4 w-full ">
        <CameraView
          videoRef={videoRef}
          onStopCamera={() => {
            stopCamera();
            setStep(2);
          }}
          onCapturePhoto={
            actionType === "broken" ? handleCaptureForBroken : capturePhoto
          }
        />
        <canvas ref={canvasRef} className="hidden" />
      </div>
    );
  }

  // Step 1: Pantalla inicial con información de la botella
  return (
    <div className="space-y-6 w-[70vw]">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex text-primary items-center text-gray-600 hover:text-gray-800 transition-colors"
      >
        <FaArrowLeft className="mr-2" />
        Back to options
      </button>

      {/* Bottle Info */}
      <div className="bg-white border border-blue-200 rounded-xl p-4">
        <h3 className="text-lg font-bold text-blue-900 mb-2">
          Bottle Information
        </h3>
        <div className="space-y-2">
          <div className="">
            {inventory.bottle?.photo && !imageError ? (
              <img
                src={inventory.bottle?.photo}
                alt={inventory.bottle?.name || "Bottle"}
                className="mx-auto max-h-40 object-contain"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="flex justify-center items-center h-40">
                <FaWineBottle className="text-6xl text-blue-200" />
              </div>
            )}
          </div>
          <div className="flex justify-between">
            <span className="text-blue-700">Bottle:</span>
            <span className="font-medium text-blue-900">
              {inventory.bottle?.name}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-blue-700">Brand:</span>
            <span className="font-medium text-blue-900">
              {inventory.bottle?.brand}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-blue-700">Current Status:</span>
            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
              {InventoryStatus[inventory.status].replace("_", " ")}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-blue-700">Station:</span>
            <span className="font-medium text-blue-900">
              {inventory.station?.type || "N/A"}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
        {
            inventory.status === InventoryStatus.CHECK_OUT && (
                <>
                    {/* <Button
                        type="button"
                        variant="primary"
                        size="lg"
                        loading={loadingCheckin}
                        onClick={handleStartLevelDetection}
                        className="w-full"
                        disabled={loadingCheckin || loadingBroken}
                    >
                        {loadingCheckin ? (
                            <>
                                <FaSpinner className="animate-spin mr-2" />
                                Processing Checkin...
                            </>
                        ) : (
                            "Start Liquid Level Detection"
                        )}
                    </Button>

                    <Button
                        type="button"
                        variant="danger"
                        size="lg"
                        loading={loadingBroken}
                        onClick={handleTakePhotoForBroken}
                        className="w-full"
                        disabled={loadingCheckin || loadingBroken}
                    >
                        {loadingBroken ? (
                            <>
                                <FaSpinner className="animate-spin mr-2" />
                                Processing Broken Bottle...
                            </>
                        ) : (
                            "Mark as Broken"
                        )}
                    </Button>

                    <Button
                        type="button"
                        variant="secondary"
                        size="lg"
                        loading={loadingFinished}
                        onClick={handleFinish}
                        className="w-full bg-yellow-400 hover:bg-yellow-600 text-white border-yellow-400"
                        disabled={loadingFinished}
                    >
                        {loadingFinished ? (
                            <>
                                <FaSpinner className="animate-spin mr-2" />
                                Processing Removed...
                            </>
                        ) : (
                            "Removed"
                        )}
                    </Button> */}
                </>
            )

        }

        {
            hasPermision({action: "courtesy", resource: "inventory"}) && inventory.status === InventoryStatus.COURTESY && (
                <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    loading={loadingRestoreCourtesy}
                    onClick={handleRestoreCourtesy}
                    className="w-full"
                    disabled={loadingRestoreCourtesy}
                >
                    {loadingRestoreCourtesy ? (
                        <>
                            <FaSpinner className="animate-spin mr-2" />
                            Processing Restore Bottle...
                        </>
                    ) : (
                        "Restore bottle"
                    )}
                </Button>
            )
        }


        {hasPermision({action: "broken", resource: "inventory"}) && inventory.status === InventoryStatus.BROKEN && (
            <Button
                type="button"
                variant="secondary"
                size="lg"
                loading={loadingRestoreBroken}
                onClick={handleStartRestoreBrokenDetection}
                className="w-full"
                disabled={loadingRestoreBroken}
            >
                {loadingRestoreBroken ? (
                    <>
                        <FaSpinner className="animate-spin mr-2" />
                        Processing Restore Bottle...
                    </>
                ) : (
                    "Restore bottle"
                )}
            </Button>
        )}
    </div>
  );
}
