import { useState } from "react";
import {
  FaArrowLeft,
  FaCheckCircle,
  FaCamera,
  FaSpinner,
} from "react-icons/fa";
import { useInventories } from "@/context/InventoryContext";
import { useSensor } from "@/context/SensorContext";
import { Button } from "@/components/ui/Button";
import ResultView from "@/components/sensor/ResultView";
import { StatusInventory, type Inventory } from "@/core/models/inventory";
import CameraView from "../sensor/CameraView";

interface CheckinFlowProps {
  inventory: Inventory;
  onSuccess: () => void;
  onBack: () => void;
  step: number;
  setStep: (step: number) => void;
}

export default function CheckinFlow({
  inventory,
  onSuccess,
  onBack,
  step,
  setStep,
}: CheckinFlowProps) {
  const { checkinInventory, brokenInventory, loading } = useInventories();
  const {
    captureMode,
    capturedImage,
    startCamera,
    resetCapture,
    bottleDetected,
    capturePhoto,
    stopCamera,
    isDetectingBottle,
    cameraError,
    liquidLevel,
    videoRef,
    canvasRef,
    setBottleCapacity,
    setCapturedImage,
  } = useSensor();

  const [loadingCheckin, setLoadingCheckin] = useState(false);
  const [loadingBroken, setLoadingBroken] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [actionType, setActionType] = useState<"checkin" | "broken" | null>(
    null,
  );

  const [levelDetected, setLevelDetected] = useState(false);

  const handleMarkAsBroken = async () => {
    setLoadingBroken(true);
    try {
      setActionType("broken");
      await brokenInventory(inventory.id, photoFile);
      setStep(3);
      setTimeout(() => {
        onSuccess();
      }, 2000);
    } catch (error) {
      console.error("Failed to mark bottle as broken:", error);
    } finally {
      setLoadingBroken(false);
    }
  };

  const handleStartLevelDetection = () => {
    startCamera();
    setBottleCapacity(inventory.bottle?.milliliters || 1000); // Default to 1000ml if not specified
  };

  const handleLevelDetected = () => {
    setLevelDetected(true);
    setStep(4);
  };

  const handleCheckin = async () => {
    try {
      console.log("Liquid Level++++", liquidLevel);
      // Here you would also send the liquid level data
      await checkinInventory(inventory.id, {
        reading_type: "MANUAL", // or 'AUTOMATIC' based on your logic
        levelDetected: liquidLevel?.fillLevel || 0,
      });
      setStep(5);
      setTimeout(() => {
        onSuccess();
      }, 2000);
    } catch (error) {
      console.error("Checkin failed:", error);
    }
  };

  // // Step 3: Success
  // if (step === 3) {
  //   return (
  //     <div className="text-center py-8">
  //       <div className="mb-4">
  //         <FaCheckCircle
  //           className={`text-6xl mx-auto mb-4 ${
  //             actionType === "checkin"
  //               ? "text-green-500 animate-bounce"
  //               : "text-red-500 animate-pulse"
  //           }`}
  //         />
  //         <h3
  //           className={`text-xl font-bold mb-2 ${
  //             actionType === "checkin" ? "text-green-700" : "text-red-700"
  //           }`}
  //         >
  //           {actionType === "checkin"
  //             ? "Checkin Successful!"
  //             : "Bottle Marked as Broken!"}
  //         </h3>
  //         <p className="text-gray-600">
  //           {actionType === "checkin"
  //             ? "The bottle has been checked in successfully"
  //             : "The bottle has been marked as broken and removed from inventory"}
  //         </p>
  //       </div>
  //       <div
  //         className={`border rounded-lg p-4 ${
  //           actionType === "checkin"
  //             ? "bg-green-50 border-green-200"
  //             : "bg-red-50 border-red-200"
  //         }`}
  //       >
  //         <p
  //           className={`text-sm ${
  //             actionType === "checkin" ? "text-green-800" : "text-red-800"
  //           }`}
  //         >
  //           <strong>{inventory.bottle?.name}</strong>{" "}
  //           {actionType === "checkin"
  //             ? "is now checked in"
  //             : "is now marked as broken"}
  //         </p>
  //       </div>
  //     </div>
  //   );
  // }
  //
  //

  // Step 4: Level detection
  if (capturedImage) {
    return (
      <div className="space-y-4 relative">
        {capturedImage && (
          <ResultView
            capturedImage={capturedImage}
            isDetectingBottle={isDetectingBottle}
            bottleDetected={bottleDetected}
            liquidLevel={liquidLevel}
            onReset={resetCapture}
          />
        )}

        {bottleDetected && liquidLevel && (
          <Button
            type="button"
            variant="secondary"
            size="lg"
            onClick={handleLevelDetected}
            className="w-full"
          >
            Use This Measurement
          </Button>
        )}

        <canvas ref={canvasRef} className="hidden" />
      </div>
    );
  }

  if (step === 4 && actionType === "broken") {
    return <div>HOla</div>;
  }

  // Step 2: Bottle info and start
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

      {/* Camera View */}
      {captureMode && (
        <>
          <CameraView
            videoRef={videoRef}
            onStopCamera={stopCamera}
            onCapturePhoto={capturePhoto}
          />
          <canvas ref={canvasRef} className="hidden" />
        </>
      )}

      {/* Confirm Buttons */}
      {!captureMode && !capturedImage && (
        <>
          {/* Bottle Info */}
          <div className="bg-white border border-blue-200 rounded-xl p-4">
            <h3 className="text-lg font-bold text-blue-900 mb-2">
              Bottle Information
            </h3>
            <div className="space-y-2">
              <div className="">
                <img src={inventory.bottle.photo} className="mx-auto" />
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
                  {StatusInventory[inventory.status].replace("_", " ")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-700">Station:</span>
                <span className="font-medium text-blue-900">
                  {inventory.station.type || "N/A"}
                </span>
              </div>
            </div>
          </div>
          <Button
            type="button"
            variant="primary"
            size="lg"
            loading={loadingCheckin}
            onClick={() => {
              handleStartLevelDetection();
            }}
            className="w-full"
            disabled={loadingCheckin || loadingBroken}
          >
            {loadingCheckin ? (
              <>
                <FaSpinner className="animate-spin mr-2" />
                Processing Checkin...
              </>
            ) : (
              "Confirm Checkin"
            )}
          </Button>

          <Button
            type="button"
            variant="danger"
            size="lg"
            loading={loadingBroken}
            onClick={() => {
              setActionType("broken");
              setStep(4);
            }}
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
        </>
      )}
    </div>
  );
}
