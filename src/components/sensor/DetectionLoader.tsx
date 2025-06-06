const DetectionLoader = () => {
  return (
    <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center">
      <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-white text-lg">Analyzing image...</p>
    </div>
  );
};

export default DetectionLoader;