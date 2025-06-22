interface CameraControlsProps {
  onStopCamera: () => void;
  onCapturePhoto: () => void;
}

const CameraControls = ({ onStopCamera, onCapturePhoto }: CameraControlsProps) => {
  return (
    <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4">
      <button 
        onClick={onStopCamera}
        className="bg-white/20 hover:bg-white/30 w-12 h-12 rounded-full flex items-center justify-center backdrop-blur-sm"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
        </svg>
      </button>
      
      <button 
        onClick={onCapturePhoto}
        className="bg-white w-16 h-16 rounded-full flex items-center justify-center"
      >
        <div className="bg-blue-600 w-14 h-14 rounded-full"></div>
      </button>
    </div>
  );
};

export default CameraControls;