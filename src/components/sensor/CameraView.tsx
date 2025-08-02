import { useEffect } from "react";
import type { RefObject } from "react";

interface CameraViewProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  onStopCamera: () => void;
  onCapturePhoto: () => void;
}

const CameraView = ({
  videoRef,
  onStopCamera,
  onCapturePhoto,
}: CameraViewProps) => {
  // Ensure video loads and plays correctly
  useEffect(() => {
    const videoElement = videoRef.current;
    if (videoElement) {
      videoElement.onloadedmetadata = () => {
        videoElement.play().catch((err) => {
          console.error("Error playing video:", err);
        });
      };
    }
  }, [videoRef]);

  return (
    <div className="relative w-[70vw] aspect-[2/4] bg-black rounded-xl overflow-hidden">
      {/* Camera video */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-10"
      />

      {/* Guide grid */}
      <div className="absolute inset-0 pointer-events-none z-20">
        {/* Horizontal center line */}
        <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-white/30"></div>

        {/* Vertical center line */}
        <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-white/30"></div>

        {/* Bottle guide rectangle */}
        <div className="absolute top-[15%] left-1/4 right-1/4 bottom-[15%] border-2 border-dashed border-blue-400/70 rounded-lg"></div>

        {/* Frame corners */}
        <div className="absolute top-[12%] left-[22%] w-8 h-8 border-t-2 border-l-2 border-blue-400"></div>
        <div className="absolute top-[12%] right-[22%] w-8 h-8 border-t-2 border-r-2 border-blue-400"></div>
        <div className="absolute bottom-[12%] left-[22%] w-8 h-8 border-b-2 border-l-2 border-blue-400"></div>
        <div className="absolute bottom-[12%] right-[22%] w-8 h-8 border-b-2 border-r-2 border-blue-400"></div>

        {/* Instructional text */}
        <div className="absolute top-6 left-0 right-0 text-center">
          <p className="text-white bg-black/50 inline-block px-3 py-1 rounded-full text-sm font-medium">
            Align the bottle within the frame
          </p>
        </div>
      </div>

      {/* Capture controls */}
      <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4 z-30">
        <button
          onClick={onStopCamera}
          className="bg-white/20 hover:bg-white/30 w-12 h-12 rounded-full flex items-center justify-center backdrop-blur-sm"
          aria-label="Cancel"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-6 h-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18 18 6M6 6l12 12"
            />
          </svg>
        </button>

        <button
          onClick={onCapturePhoto}
          className="bg-white w-16 h-16 rounded-full flex items-center justify-center"
          aria-label="Take photo"
        >
          <div className="bg-blue-600 w-14 h-14 rounded-full"></div>
        </button>
      </div>
    </div>
  );
};

export default CameraView;
