import React, { useState } from 'react';
import { FaQrcode, FaEye } from 'react-icons/fa';
import type { BottleLabel } from '@/core/models/labelBottle'; 
import type { SortOption, SortField } from '@/hooks/useBottleLabelManager';
import type { TableColumn } from '../ui/Table';
import Table from '../ui/Table';

interface BottleLabelTableProps {
  labels: BottleLabel[];
  isLoading?: boolean;
  sortOption: SortOption;
  setSortOption: (option: SortOption) => void;
  onLabelClick: (label: BottleLabel) => void;
}

const BottleLabelTable: React.FC<BottleLabelTableProps> = ({ 
  labels, 
  isLoading = false,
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
  
  // Manejadores de errores y carga de imágenes
  const handleImageError = (id: string) => {
    setFailedImages(prev => ({ ...prev, [id]: true }));
  };
  
  const handleQRError = (id: string) => {
    setFailedQRs(prev => ({ ...prev, [id]: true }));
  };
  
  // Definir las columnas para la tabla
  const columns: TableColumn<BottleLabel>[] = [
    {
      header: "QR Code",
      field: "QR",
      render: (label) => {
        const qrId = `qr-${label.id}`;
        return (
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
        );
      }
    },
    {
      header: "Name",
      field: "name", 
      sortable: true,
      render: (label) => (
        <div className="text-sm font-medium text-gray-900">
          {label.bottle.name}
        </div>
      )
    },
    {
      header: "Brand",
      field: "brand", 
      sortable: true,
      render: (label) => (
        <div className="text-sm text-gray-500">
          {label.bottle.brand}
        </div>
      )
    },
    {
      header: "Category",
      field: "category", 
      sortable: true,
      render: (label) => (
        <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
          {label.bottle.category}
        </span>
      )
    },
    {
      header: "Price",
      field: "price", 
      sortable: true,
      render: (label) => (
        <div className="text-sm font-medium text-accent">
          ${label.bottle.retailPrice.toFixed(2)}
        </div>
      )
    },
    {
      header: "Image",
      field: "photo",
      render: (label) => {
        const imageId = `img-${label.id}-${label.bottle.id}`;
        return (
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
        );
      }
    },
    {
      header: <span className="sr-only">Actions</span>,
      field: "actions",
      render: (label) => (
        <div className="text-right">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onLabelClick(label);
            }}
            className="text-accent hover:text-accent-dark transition-colors flex items-center justify-end w-full"
          >
            <FaEye className="mr-1" />
            View details
          </button>
        </div>
      )
    }
  ];

  return (
    <Table
      data={labels}
      columns={columns}
      keyExtractor={(label) => label.id}
      sortField={sortOption.field}
      sortDirection={sortOption.direction}
      onSort={handleSort as (field: string) => void}
      emptyMessage="No bottle labels available"
      onRowClick={onLabelClick}
      isLoading={isLoading}
    />
  );
};

export default BottleLabelTable;