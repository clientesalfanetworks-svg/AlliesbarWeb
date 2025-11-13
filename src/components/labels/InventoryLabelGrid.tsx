import React, { useState, useRef } from 'react';
import { FaEye, FaWineBottle, FaPrint } from 'react-icons/fa';
import type { LabelInventory } from '@/core/models/labelInventory';
import ImageView from '../ui/ImageView';
import { inventoryLabelExportService } from '@/services/export/inventoryLabelExportService';

interface InventoryLabelGridProps {
  labels: LabelInventory[];
  onLabelClick: (label: LabelInventory) => void;
  gridClassName?: string; // Para personalizar las columnas del grid
  hideViewButton?: boolean; // Para ocultar el botón de ver detalles
}

const InventoryLabelGrid: React.FC<InventoryLabelGridProps> = ({ 
  labels, 
  onLabelClick,
  gridClassName = "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
  hideViewButton = false
}) => {
  const [failedQRs, setFailedQRs] = useState<Record<string, boolean>>({});
  const qrCache = useRef<Record<string, string>>({});

  const handleQRError = (id: string) => {
    setFailedQRs(prev => ({ ...prev, [id]: true }));
  };
  
  const handleQRLoad = (id: string, src: string) => {
    qrCache.current[id] = src;
  };

  // Helper function for status classes
  const getStatusClass = (status?: string) => {
    if (!status) return 'bg-gray-100 text-gray-800';
    
    const statusMap: Record<string, string> = {
      NEW: "bg-green-100 text-green-800",
      CHECKOUT: "bg-yellow-100 text-yellow-800",
      AVAILABLE: "bg-blue-100 text-blue-800",
      BROKEN: "bg-red-100 text-red-800",
      COURTESY: "bg-purple-100 text-purple-800",
      FINISHED: "bg-gray-100 text-gray-800",
    };
    return statusMap[status] || "bg-gray-100 text-gray-800";
  };

  const getStatusLabel = (status?: string) => {
    if (!status) return 'Unknown';
    
    const statusMap: Record<string, string> = {
      NEW: "New",
      CHECKOUT: "Checked Out",
      AVAILABLE: "Available",
      BROKEN: "Broken",
      COURTESY: "Courtesy",
      FINISHED: "Finished",
    };
    return statusMap[status] || status;
  };

  return (
    <div className={`grid ${gridClassName} gap-6`}>
      {labels.map((label) => {
        const qrId = `qr-${label.id}`;
        const inventory = label.inventory;
        return (
          <div
            key={label.id}
            className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow"
          >
            <div className={`py-2 px-4 ${getStatusClass(inventory?.status)}`}>
              <div className="flex justify-between items-center">
                <span className="font-medium text-sm">
                  {getStatusLabel(inventory?.status)}
                </span>
                <span className="text-xs">#{inventory?.id}</span>
              </div>
            </div>

            <div className="flex p-4">
              <div className="w-1/3 flex justify-center items-center">
                <div className="h-16 w-16 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                  {inventory?.bottle?.photo ? (
                    <ImageView
                      src={inventory.bottle.photo}
                      alt="Bottle"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <FaWineBottle className="text-gray-400 text-2xl" />
                  )}
                </div>
              </div>
              <div className="w-2/3 pl-3">
                <h3 className="font-bold text-md text-gray-800 line-clamp-1">
                  {inventory?.bottle?.name || 'Unnamed Bottle'}
                </h3>
                <p className="text-xs text-gray-600">
                  {inventory?.bottle?.brand || ''}
                </p>
                <div className="mt-2">
                  <span className="text-sm font-medium">
                    Sale Price: ${inventory?.sale_price?.toFixed(2) || '0.00'}
                  </span>
                </div>
                <div className="mt-2">
                  <div className="flex items-center space-x-2">
                    {!hideViewButton && (
                      <button
                        onClick={(e) => { e.stopPropagation(); onLabelClick(label); }}
                        className="p-1.5 rounded-md text-accent hover:bg-accent/10"
                        title="View details"
                        aria-label={`View details for ${inventory?.bottle?.name || inventory?.id}`}
                      >
                        <FaEye />
                      </button>
                    )}
                    <button
                      onClick={(e) => { e.stopPropagation(); /* imprimir solo este item */ inventory && inventoryLabelExportService.printLabels([{ ...label } as any]); }}
                      className="p-1.5 rounded-md text-green-600 hover:bg-green-50"
                      title="Print label"
                      aria-label={`Print label ${inventory?.id}`}
                    >
                      <FaPrint />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* QR Code display */}
            <div className="p-3 border-t border-gray-200 flex justify-center">
              {label.QR && !failedQRs[qrId] ? (
                <img 
                  src={label.QR} 
                  alt="QR Code" 
                  className="h-20 w-20" 
                  onError={() => handleQRError(qrId)}
                  onLoad={() => handleQRLoad(qrId, label.QR)}
                />
              ) : (
                <div className="h-20 w-20 bg-gray-100 flex items-center justify-center rounded">
                  <span className="text-gray-400 text-xs text-center">QR Not Available</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default InventoryLabelGrid;