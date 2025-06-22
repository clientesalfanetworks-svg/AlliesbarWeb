const CameraGuide = () => {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Línea horizontal central */}
      <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-white/30"></div>
      
      {/* Línea vertical central */}
      <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-white/30"></div>
      
      {/* Rectángulo guía para la botella */}
      <div className="absolute top-1/4 left-1/4 right-1/4 bottom-1/4 border-2 border-dashed border-blue-400/70 rounded-lg"></div>
      
      {/* Esquinas del marco */}
      <div className="absolute top-[20%] left-[20%] w-8 h-8 border-t-2 border-l-2 border-blue-400"></div>
      <div className="absolute top-[20%] right-[20%] w-8 h-8 border-t-2 border-r-2 border-blue-400"></div>
      <div className="absolute bottom-[20%] left-[20%] w-8 h-8 border-b-2 border-l-2 border-blue-400"></div>
      <div className="absolute bottom-[20%] right-[20%] w-8 h-8 border-b-2 border-r-2 border-blue-400"></div>
      
      {/* Texto instructivo */}
      <div className="absolute top-6 left-0 right-0 text-center">
        <p className="text-white bg-black/50 inline-block px-3 py-1 rounded-full text-sm">
          Alinea la botella dentro del marco
        </p>
      </div>
    </div>
  );
};

export default CameraGuide;