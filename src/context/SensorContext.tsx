import sensorService from "@/services/sensorService";
import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";

interface SensorContextType {
  startCamera: () => Promise<void>;
  stopCamera: () => void;
  capturePhoto: () => void;
  handleFileSelect: (file: File) => void;
  processImage: (imageDataUrl: string) => Promise<void>;
  resetCapture: () => void;
  captureMode: boolean;
  capturedImage: string | null;
  isDetectingBottle: boolean;
  bottleDetected: boolean;
  liquidLevel: any;
  cameraError: string | null;
  bottleCapacity: number;
  setBottleCapacity: React.Dispatch<React.SetStateAction<number>>;
  setCapturedImage: Dispatch<SetStateAction<string | null>>;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  readingMode: "AUTOMATIC" | "MANUAL";
  isLevelLocked: boolean;
  setIsLevelLocked: React.Dispatch<React.SetStateAction<boolean>>;
  hasUserInteracted: boolean;
  setReadingModeToManual: () => void;
  resetReadingMode: () => void;
}

// Crear el contexto
const SensorContext = createContext<SensorContextType | undefined>(undefined);

// Provider component
export function SensorProvider({ children }: { children: React.ReactNode }) {
  const [captureMode, setCaptureMode] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isDetectingBottle, setIsDetectingBottle] = useState(false);
  const [bottleDetected, setBottleDetected] = useState(false);
  const [liquidLevel, setLiquidLevel] = useState<any>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

  // Nuevos estados para el control de modo
  const [readingMode, setReadingMode] = useState<"AUTOMATIC" | "MANUAL">(
    "AUTOMATIC",
  );
  const [isLevelLocked, setIsLevelLocked] = useState(true);
  const [hasUserInteracted, setHasUserInteracted] = useState(false);

  const [bottleCapacity, setBottleCapacity] = useState<number>(1000);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (captureMode && videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream;
      videoRef.current.onloadedmetadata = () => {
        videoRef.current?.play().catch((e) => {
          console.error("Error playing video:", e);
          setCameraError("Could not play video playback.");
        });
      };
    }

    return () => {
      if (!captureMode && cameraStream) {
        cameraStream.getTracks().forEach((track) => track.stop());
        setCameraStream(null);
      }
    };
  }, [captureMode, cameraStream]);

  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [cameraStream]);

  const startCamera = async () => {
    try {
      setCameraError(null);
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError("Your browser does not support camera access.");
        return;
      }

      setCaptureMode(true);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      console.log("Stream obtained successfully.", stream);

      setCameraStream(stream);
    } catch (error) {
      console.error("Error accessing camera: ", error);
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";

      setCameraError(`could not acces to camera: ${errorMessage}`);
      alert(`Could not access to camera, check permissions`);
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
      setCameraStream(null);
    }
    setCaptureMode(false);
  };

  const handleFileSelect = (file: File) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      if (e.target && e.target.result) {
        const imageDataUrl = e.target.result as string;
        setCapturedImage(imageDataUrl);
        processImage(imageDataUrl);
      }
    };

    reader.onerror = (e) => {
      console.error("Fail to read file:", e);
      alert("Error reading image, please try again.");
    };

    reader.readAsDataURL(file);
  };

  const processImage = async (imageDataUrl: string) => {
    setIsDetectingBottle(true);

    try {
      // Usar el servicio en lugar de fetch directo
      const data = await sensorService.processImage({
        image_data: imageDataUrl,
        max_volume: bottleCapacity,
      });

      setIsDetectingBottle(false);

      if (data && data.data) {
        setBottleDetected(data.data.bottleDetected);

        // Para obtener dimensiones, usar la imagen o el video según disponibilidad
        let canvasWidth = 1280; // Valor por defecto
        let canvasHeight = 720; // Valor por defecto

        if (videoRef.current) {
          // Si hay video (captura desde cámara)
          canvasWidth = videoRef.current.videoWidth || videoRef.current.width;
          canvasHeight =
            videoRef.current.videoHeight || videoRef.current.height;
        } else if (canvasRef.current) {
          // Si no hay video pero sí canvas (archivo subido)
          canvasWidth = canvasRef.current.width;
          canvasHeight = canvasRef.current.height;
        }

        const noBgImage = data.data.noBackgroundImageBase64 || null;

        setLiquidLevel({
          levelDetected: data.data.bottleDetected,
          levelPosition: data.data.fillPercentage,
          fillPercentage: data.data.fillPercentage,
          fillLevel: data.data.volumeML,
          confidence: data.data.confidence,
          volumeML: data.data.volumeML,
          noBackgroundImage: noBgImage,
          levelLineY: data.data.levelLineY,
          bottleBounds: data.data.bottleBounds || null,
          boundingBox: {
            x: data.data.boundingBox.x1 / canvasWidth,
            y: data.data.boundingBox.y1 / canvasHeight,
            width:
              (data.data.boundingBox.x2 - data.data.boundingBox.x1) /
              canvasWidth,
            height:
              (data.data.boundingBox.y2 - data.data.boundingBox.y1) /
              canvasHeight,
          },
        });
      } else {
        console.error("Detection error:", data?.message || "Unknown error");
        setBottleDetected(false);
        setLiquidLevel(null);
      }
    } catch (error) {
      console.error("Error processing image:", error);
      setIsDetectingBottle(false);
      setBottleDetected(false);
      setLiquidLevel(null);
      alert("Error communicating with the server. Please try again.");
    }
  };

  const capturePhoto = async () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      if (ctx) {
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

        // Convert canvas to data URL
        const imageDataUrl = canvas.toDataURL("image/jpeg");
        setCapturedImage(imageDataUrl);
        setCaptureMode(false);

        // Process the cropped image
        processImage(imageDataUrl);
        stopCamera();
      } else {
        console.error("videoRef or canvasRef not available:", {
          videoRef: !!videoRef.current,
          canvasRef: !!canvasRef.current,
        });
      }
    }
  };

  const resetCapture = () => {
    setCapturedImage(null);
    setBottleDetected(false);
    setLiquidLevel(null);
    // Mantener el modo manual si el usuario ya interactuó
    if (hasUserInteracted) {
      setReadingMode("MANUAL");
    }
  };

  // Función para cambiar a modo manual cuando el usuario interactúa
  const setReadingModeToManual = () => {
    setReadingMode("MANUAL");
    setHasUserInteracted(true);
  };

  // Función para resetear el modo de lectura
  const resetReadingMode = () => {
    setReadingMode("AUTOMATIC");
    setHasUserInteracted(false);
    setIsLevelLocked(false);
  };

  const value = {
    startCamera,
    stopCamera,
    capturePhoto,
    handleFileSelect,
    processImage,
    resetCapture,
    captureMode,
    capturedImage,
    isDetectingBottle,
    bottleDetected,
    bottleCapacity,
    setBottleCapacity,
    liquidLevel,
    cameraError,
    videoRef,
    canvasRef,
    setCapturedImage,
    readingMode,
    isLevelLocked,
    setIsLevelLocked,
    hasUserInteracted,
    setReadingModeToManual,
    resetReadingMode,
  };

  return (
    <SensorContext.Provider value={value}>{children}</SensorContext.Provider>
  );
}

// Custom hook para usar este contexto
export function useSensor() {
  const context = useContext(SensorContext);
  if (!context) {
    throw new Error("useSensor must be used within a SensorProvider");
  }
  return context;
}
