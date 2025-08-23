interface DetectionResultProps {
  isDetected: boolean;
}

const DetectionResult = ({ isDetected }: DetectionResultProps) => {
  if (isDetected) {
    return (
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent flex flex-col items-center justify-end p-6">
        <div className="bg-green-500/90 rounded-full w-16 h-16 mb-3 flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-10 h-10"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m4.5 12.75 6 6 9-13.5"
            />
          </svg>
        </div>
        <p className="text-white text-xl font-bold mb-1">Bottle detected!</p>
      </div>
    );
  } else {
    return (
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent flex flex-col items-center justify-end p-6">
        <div className="bg-red-500/90 rounded-full w-16 h-16 mb-3 flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-10 h-10"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18 18 6M6 6l12 12"
            />
          </svg>
        </div>
        <p className="text-white text-xl font-bold mb-1">No bottle detected</p>
        <p className="text-white/80 text-center mb-4">Please try again</p>
      </div>
    );
  }
};

export default DetectionResult;
