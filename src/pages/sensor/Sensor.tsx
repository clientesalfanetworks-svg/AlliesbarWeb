import { useEffect, useRef, useState } from "react";
import SensorHeader from "../../components/sensor/Header";
import StartScreen from "../../components/sensor/Start";
import CameraView from "../../components/sensor/CameraView";
import ResultView from "../../components/sensor/ResultView";

export default function Sensor() {
    const [captureMode, setCaptureMode] = useState(false);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [isDetectingBottle, setIsDetectingBottle] = useState(false);
    const [bottleDetected, setBottleDetected] = useState(false);
    const [liquidLevel, setLiquidLevel] = useState<any>(null);
    const [cameraError, setCameraError] = useState<string | null>(null);
    const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

    const [bottleCapacity, setBottleCapacity] = useState<number>(1000);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);


    useEffect(() => {
        if (captureMode && videoRef.current && cameraStream) {
            videoRef.current.srcObject = cameraStream;
            videoRef.current.onloadedmetadata = () => {
                videoRef.current?.play().catch(e => {
                    console.error("Error playing video:", e);
                    setCameraError("Could not play video playback.");
                })
            }
        }

        return () => {
            if (!captureMode && cameraStream) {
                cameraStream.getTracks().forEach(track => track.stop());
                setCameraStream(null);
            }
        }
    }, [captureMode, cameraStream]);

    useEffect(() => {
        return () => {
            if (cameraStream) {
                cameraStream.getTracks().forEach(track => track.stop());
            }
        }
    }, [cameraStream])

    const startCamera = async () => {
        try {
            setCameraError(null);
            if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
                setCameraError("Your browser does not support camera access.");
                return;
            }

            console.log("Requesting camera access...");

            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: "environment",
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                },
                audio: false
            });

            console.log("Stream obtained successfully.", stream);

            setCameraStream(stream);

            setCaptureMode(true);
        } catch (error) {
            console.error("Error accessing camera: ", error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';

            setCameraError(`could not acces to camera: ${errorMessage}`);
            alert(`Could not access to camera, check permissions`);
        }
    }

    const stopCamera = () => {
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
            setCameraStream(null);
        }
        setCaptureMode(false);
    }

    const handleFileSelect = (file: File) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            if (e.target && e.target.result) {
                const imageDataUrl = e.target.result as string;
                setCapturedImage(imageDataUrl);
                processImage(imageDataUrl);
            }
        }

        reader.onerror = (e) => {
            console.error("Fail to read file:", e);
            alert("Error reading image, please try again.");
        }

        reader.readAsDataURL(file);
    }

    const processImage = async (imageDataUrl: string) => {
        setIsDetectingBottle(true);

        console.log("Sending image...");
        try {


            console.log("first 50 characters of image data URL:", imageDataUrl.slice(0, 50));

            // TODO configurar backend para recibir la data como es
            const body = JSON.stringify({
                image_data: imageDataUrl,
                max_volume: bottleCapacity
            });

            const response = await fetch('https://143.110.233.49:8443/api/v1/detect-liquid-level-base64', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: body
            });


            if (!response.ok) {
                console.error(`HTTP error: ${response.status}`);
                response.text().then(text => {
                    console.error(`Error response: ${text}`);
                    throw new Error(`HTTP error: ${response.status}`);
                });
            }

            const data: any = response.json();

            console.log("Backend response:", data);

            setIsDetectingBottle(false);

            if (!canvasRef || !videoRef.current) {
                console.error("Canvas ref not available");
                return;
            }

            if (response.status != 200) {
                setBottleDetected(data.data.bottleDetected);

                const canvasWidth = videoRef.current.width;
                const canvasHeight = videoRef.current.height;

                const noBgImage = data.data.noBackgroundImageBase64 || null;

                setLiquidLevel({
                    levelDetected: data.data.bottleDetected,
                    levelPosition: data.data.fillPercentage,
                    fillPercentage: data.data.fillPercentage,
                    fillLevel: `${data.data.volumeML} ml`,
                    confidence: data.data.confidence,
                    volumeML: data.data.volumeML,
                    noBackgroundImage: noBgImage,
                    levelLineY: data.data.levelLineY,
                    bottleBounds: data.data.bottleBounds || null,
                    boundingBox: {
                        x: data.data.boundingBox.x1 / canvasWidth,
                        y: data.data.boundingBox.y1 / canvasHeight,
                        width: (data.data.boundingBox.x2 - data.data.boundingBox.x1) / canvasWidth,
                        height: (data.data.boundingBox.y2 - data.data.boundingBox.y1) / canvasHeight
                    }
                })
            } else {
                console.error("Detection error:", data.message);
                setBottleDetected(false);
                setLiquidLevel(null);
            }
        } catch (error) {
            console.error("Error communicating with the backend:", error);
            setIsDetectingBottle(false);
            setBottleDetected(false);
            setLiquidLevel(null);
            alert("Error communicating with the server. Please try again.");
        }
    }


    const capturePhoto = () => {
        if (videoRef.current && canvasRef.current) {
            console.log("Capturing photo...");

            const ctx = canvasRef.current.getContext("2d");

            if (ctx) {
                canvasRef.current.width = videoRef.current.videoWidth;
                canvasRef.current.height = videoRef.current.videoHeight;

                // Draw current video frame on canvas
                ctx.drawImage(videoRef.current, 0, 0);

                // Convert canvas to data URL
                const imageDataUrl = canvasRef.current.toDataURL('image/jpeg');
                setCapturedImage(imageDataUrl);

                // Process the image using the shared function
                processImage(imageDataUrl);

                stopCamera();
            } else {
                console.error("⚠️ videoRef or canvasRef not available:", {
                    videoRef: !!videoRef.current,
                    canvasRef: !!canvasRef.current
                });
            }
        }
    }

      const resetCapture = () => {
    setCapturedImage(null);
    setBottleDetected(false);
    setLiquidLevel(null);
    // startCamera();
  };


      return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white p-4 flex flex-col items-center">
      <SensorHeader />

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
          />
        )}

        {/* Hidden canvas to capture the image */}
        <canvas ref={canvasRef} className="hidden"></canvas>
      </main>
    </div>
  );
}