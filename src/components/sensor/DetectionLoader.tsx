const DetectionLoader = () => {
  return (
    <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center">
      <div className="w-16 h-16 border-4 rounded-full spinner-accent animate-spin mb-4"></div>
      <p className="text-white text-lg">Scanning...</p>
    </div>
  );
};

export default DetectionLoader;