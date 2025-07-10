import React, { useState, useRef } from 'react';
import { FaQrcode, FaEye } from 'react-icons/fa';
import type { BottleLabel } from '@/core/models/labelBottle'; 

interface BottleLabelGridProps {
  labels: BottleLabel[];
  onLabelClick: (label: BottleLabel) => void;
}

const BottleLabelGrid: React.FC<BottleLabelGridProps> = ({ labels, onLabelClick }) => {
  // Estado para rastrear imágenes que fallan
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [failedQRs, setFailedQRs] = useState<Record<string, boolean>>({});
  
  // Usar useRef para mantener una cache de imágenes ya cargadas correctamente
  const imageCache = useRef<Record<string, string>>({});
  const qrCache = useRef<Record<string, string>>({});
  
  // Manejar errores de carga de imagen
  const handleImageError = (id: string) => {
    setFailedImages(prev => ({
      ...prev,
      [id]: true
    }));
  };
  
  // Manejar errores de carga de QR
  const handleQRError = (id: string) => {
    setFailedQRs(prev => ({
      ...prev,
      [id]: true
    }));
  };
  
  // Manejar carga exitosa de imagen
  const handleImageLoad = (id: string, src: string) => {
    imageCache.current[id] = src;
  };
  
  // Manejar carga exitosa de QR
  const handleQRLoad = (id: string, src: string) => {
    qrCache.current[id] = src;
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {labels.map((label) => {
        const imageId = `img-${label.id}-${label.bottle.id}`;
        const qrId = `qr-${label.id}`;
        const bottlePhoto = label.bottle.photo;
        const qrCode = label.QR;
        
        return (
          <div 
            key={label.id} 
            className="relative bg-white rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-xl hover:scale-[1.02]"
          >
            {/* QR Code as main image */}
            <div className="relative aspect-square bg-white flex items-center justify-center p-4 border-b">
              {qrCode && !failedQRs[qrId] ? (
                <img 
                  src={qrCode} 
                  alt={`QR Code for ${label.bottle.name}`}
                  className="max-w-full max-h-full object-contain"
                  onError={() => handleQRError(qrId)}
                  onLoad={() => handleQRLoad(qrId, qrCode)}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100 rounded-lg">
                  <FaQrcode className="w-16 h-16 text-gray-300" />
                  <p className="mt-2 text-gray-400 text-sm">QR not available</p>
                </div>
              )}
              
              {/* Category badge */}
              <div className="absolute top-3 left-3">
                <span className="px-2 py-1 bg-blue-500 text-white text-xs font-semibold rounded-full">
                  {label.bottle.category}
                </span>
              </div>
            </div>
            
            {/* Bottle information */}
            <div className="p-4">
              <h3 className="font-bold text-xl text-gray-800 mb-1 line-clamp-1" title={label.bottle.name}>
                {label.bottle.name}
              </h3>
              
              <p className="text-sm text-gray-500 mb-3">
                {label.bottle.brand} {label.bottle.milliliters && `• ${label.bottle.milliliters}ml`}
              </p>
              
              <div className="flex justify-between items-center">
                <div className="flex-1">
                  <p className="text-xs text-gray-500 uppercase">Price</p>
                  <p className="text-xl font-bold text-accent">
                    ${label.bottle.retailPrice.toFixed(2)}
                  </p>
                </div>
                
                <div className="flex gap-2">
                  <button 
                    onClick={() => onLabelClick(label)}
                    className="flex items-center justify-center p-2 rounded-full bg-accent text-white hover:bg-accent-dark transition-colors"
                    title="View details"
                  >
                    <FaEye className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              {/* Mini bottle image */}
              <div className="mt-4 flex items-center border-t border-gray-100 pt-4">
                <div className="w-12 h-12 mr-3 rounded overflow-hidden bg-gray-50">
                  {bottlePhoto && !failedImages[imageId] ? (
                    <img 
                      src={bottlePhoto} 
                      alt={label.bottle.name} 
                      className="w-full h-full object-cover"
                      onError={() => handleImageError(imageId)}
                      onLoad={() => handleImageLoad(imageId, bottlePhoto)}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100">
                      <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-xs text-gray-500">ID: {label.bottle.id}</p>
                  <p className="text-xs text-gray-400 truncate" title={label.bottle.barcode}>
                    {label.bottle.barcode || "No code"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default BottleLabelGrid;