import StartScreen from "../../components/sensor/Start";
import CameraView from "../../components/sensor/CameraView";
import ResultView from "../../components/sensor/ResultView";
import { useSensor } from "@/context/SensorContext";

export default function Sensor() {
  const {
    captureMode,
    capturedImage,
    handleFileSelect,
    startCamera,
    resetCapture,
    bottleDetected,
    capturePhoto,
    stopCamera,
    isDetectingBottle,
    cameraError,
    bottleCapacity,
    setBottleCapacity,
    liquidLevel,
    videoRef,
    canvasRef,
  } = useSensor();

  return (
    <div className="text-white p-4 flex flex-col items-center">
      <main className="w-full max-w-md flex flex-col items-center">
        {!captureMode && !capturedImage && (
          <StartScreen
            onStartCamera={startCamera}
            onFileSelect={handleFileSelect}
            cameraError={cameraError}
            bottleCapacity={bottleCapacity}
            setBottleCapacity={setBottleCapacity}
          />
        )}

        {captureMode && (
          <CameraView
            videoRef={videoRef}
            onStopCamera={stopCamera}
            onCapturePhoto={capturePhoto}
          />
        )}

        {capturedImage && (
          <ResultView
            capturedImage={capturedImage}
            isDetectingBottle={isDetectingBottle}
            bottleDetected={bottleDetected}
            liquidLevel={liquidLevel}
            onReset={resetCapture}
            setLevel={setBottleCapacity}
          />
        )}

        {/* Hidden canvas to capture the image */}
        <canvas ref={canvasRef} className="hidden"></canvas>
      </main>
    </div>
  );
}
