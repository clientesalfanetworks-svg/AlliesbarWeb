import React, { useState } from 'react';
import { FaSort, FaSortUp, FaSortDown, FaQrcode, FaEye } from 'react-icons/fa';
import type { LabelInventory } from '@/core/models/labelInventory';
// Define SortOption type here if not exported from elsewhere
type SortOption = {
  field: string;
  direction: 'asc' | 'desc';
};

interface InventoryLabelTableProps {
  labels: LabelInventory[];
  sortOption: SortOption;
  setSortOption: (option: SortOption) => void;
  onLabelClick: (label: LabelInventory) => void;
}

const InventoryLabelTable: React.FC<InventoryLabelTableProps> = ({ 
  labels, 
  sortOption, 
  setSortOption,
  onLabelClick
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [failedQRs, setFailedQRs] = useState<Record<string, boolean>>({});

  const handleSort = (field: string) => {
    if (sortOption.field === field) {
      setSortOption({
        field: field as any,
        direction: sortOption.direction === 'asc' ? 'desc' : 'asc'
      });
    } else {
      setSortOption({
        field: field as any,
        direction: 'asc'
      });
    }
  };

  const renderSortIcon = (field: string) => {
    if (sortOption.field !== field) {
      return <FaSort className="ml-1 text-gray-400" />;
    }
    return sortOption.direction === 'asc' ? 
      <FaSortUp className="ml-1 text-accent" /> : 
      <FaSortDown className="ml-1 text-accent" />;
  };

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
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">QR Code</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <button className="flex items-center" onClick={() => handleSort('bottleName')}>
                Name {renderSortIcon('bottleName')}
              </button>
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <button className="flex items-center" onClick={() => handleSort('status')}>
                Status {renderSortIcon('status')}
              </button>
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <button className="flex items-center" onClick={() => handleSort('salePrice')}>
                Sale Price {renderSortIcon('salePrice')}
              </button>
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <button className="flex items-center" onClick={() => handleSort('stationId')}>
                Station {renderSortIcon('stationId')}
              </button>
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Image</th>
            <th className="relative px-6 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {labels.map((label) => {
            const inventory = label.inventory;
            const bottle = inventory.bottle;
            const imageId = `img-${label.id}-${inventory.id}`;
            const qrId = `qr-${label.id}`;
            // Safe access for bottlePhoto
            const bottlePhoto = inventory.photo || (bottle && bottle.photo) || '';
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
                    {bottle?.name || `Inventory #${inventory.id}`}
                  </div>
                </td>
                {/* Status */}
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {inventory.status}
                </td>
                {/* Sale Price */}
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-accent">
                  ${inventory.sale_price ? inventory.sale_price.toFixed(2) : 'N/A'}
                </td>
                {/* Station */}
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {inventory.station?.type}
                </td>
                {/* Inventory image */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded">
                    {bottlePhoto && !failedImages[imageId] ? (
                      <img 
                        className="h-12 w-12 object-cover" 
                        src={bottlePhoto} 
                        alt={bottle?.name || 'Inventory'} 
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

export default InventoryLabelTable;
