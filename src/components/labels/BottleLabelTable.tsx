import React, { useState } from 'react';
import { FaSort, FaSortUp, FaSortDown, FaQrcode, FaEye } from 'react-icons/fa';
import type { BottleLabel } from '@/core/models/labelBottle'; 
import type { SortOption, SortField } from '@/hooks/useBottleLabelManager';

interface BottleLabelTableProps {
  labels: BottleLabel[];
  sortOption: SortOption;
  setSortOption: (option: SortOption) => void;
  onLabelClick: (label: BottleLabel) => void;
}

const BottleLabelTable: React.FC<BottleLabelTableProps> = ({ 
  labels, 
  sortOption, 
  setSortOption,
  onLabelClick
}) => {
  // Estado para rastrear imágenes que fallan
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [failedQRs, setFailedQRs] = useState<Record<string, boolean>>({});
  
  
  const handleSort = (field: SortField) => {
    if (sortOption.field === field) {
      setSortOption({
        field,
        direction: sortOption.direction === 'asc' ? 'desc' : 'asc'
      });
    } else {
      setSortOption({
        field,
        direction: 'asc'
      });
    }
  };

  // Renderizar icono de ordenamiento
  const renderSortIcon = (field: SortField) => {
    if (sortOption.field !== field) {
      return <FaSort className="ml-1 text-gray-400" />;
    }
    return sortOption.direction === 'asc' ? 
      <FaSortUp className="ml-1 text-accent" /> : 
      <FaSortDown className="ml-1 text-accent" />;
  };
  
  // Manejadores de errores y carga de imágenes
  const handleImageError = (id: string) => {
    setFailedImages(prev => ({ ...prev, [id]: true }));
  };
  
  const handleQRError = (id: string) => {
    setFailedQRs(prev => ({ ...prev, [id]: true }));
  };
  
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              QR Code
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <button 
                className="flex items-center" 
                onClick={() => handleSort('name')}
              >
                Name {renderSortIcon('name')}
              </button>
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <button 
                className="flex items-center" 
                onClick={() => handleSort('brand')}
              >
                Brand {renderSortIcon('brand')}
              </button>
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <button 
                className="flex items-center" 
                onClick={() => handleSort('category')}
              >
                Category {renderSortIcon('category')}
              </button>
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <button 
                className="flex items-center" 
                onClick={() => handleSort('price')}
              >
                Price {renderSortIcon('price')}
              </button>
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Image
            </th>
            <th scope="col" className="relative px-6 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {labels.map((label) => {
            const imageId = `img-${label.id}-${label.bottle.id}`;
            const qrId = `qr-${label.id}`;
            
            return (
              <tr key={label.id} className="hover:bg-gray-50">
                {/* QR Code */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="h-12 w-12 flex-shrink-0">
                    {label.QR && !failedQRs[qrId] ? (
                      <img 
                        className="h-12 w-12" 
                        src={label.QR} 
                        alt="QR Code" 
                        onError={() => handleQRError(qrId)}
                      />
                    ) : (
                      <div className="h-12 w-12 bg-gray-100 flex items-center justify-center text-gray-400">
                        <FaQrcode className="w-6 h-6" />
                      </div>
                    )}
                  </div>
                </td>
                
                {/* Name */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    {label.bottle.name}
                  </div>
                </td>
                
                {/* Brand */}
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {label.bottle.brand}
                </td>
                
                {/* Category */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                    {label.bottle.category}
                  </span>
                </td>
                
                {/* Price */}
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-accent">
                  ${label.bottle.retailPrice.toFixed(2)}
                </td>
                
                {/* Bottle image */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded">
                    {label.bottle.photo && !failedImages[imageId] ? (
                      <img 
                        className="h-12 w-12 object-cover" 
                        src={label.bottle.photo} 
                        alt={label.bottle.name} 
                        onError={() => handleImageError(imageId)}
                      />
                    ) : (
                      <div className="h-12 w-12 bg-gray-200 flex items-center justify-center text-gray-500 text-xs">
                        <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </div>
                </td>
                
                {/* Actions */}
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button
                    onClick={() => onLabelClick(label)}
                    className="text-accent hover:text-accent-dark transition-colors flex items-center"
                  >
                    <FaEye className="mr-1" />
                    View details
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default BottleLabelTable;