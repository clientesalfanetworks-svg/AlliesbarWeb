import { useState } from 'react';
import { FaWineBottle, FaEdit, FaTrash, FaEye, FaTag } from 'react-icons/fa';
import { MdLiquor } from 'react-icons/md';

 interface BottleCardProps {
  id?: string;
  name: string;
  brand: string;
  type: string;
  milliliters: number;
  retailPrice: number;
  photo?: string;
  cost: number;
  status: "IN_STOCK" | "LOW" | "EMPTY";
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onView?: (id: string) => void;
}

export default function BottleCard({
  id = '1',
  name,
  brand,
  type,
  milliliters,
  retailPrice,
  // cost,
  photo,
  status,
  onEdit,
  onDelete,
  onView
}: BottleCardProps) {
  const [imageError, setImageError] = useState(false);

  const getStatusColor = () => {
    switch (status) {
      case 'IN_STOCK': return 'bg-green-500';
      case 'LOW': return 'bg-amber-500';
      case 'EMPTY': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'IN_STOCK': return 'Full';
      case 'LOW': return 'Partial';
      case 'EMPTY': return 'Empty';
      default: return 'Unknown';
    }
  };

  return (
    <div className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-accent/30 transform hover:scale-[1.02]">
      {/* Status Badge */}
      <div className="absolute top-3 right-3 z-10">
        <span className={`px-2 py-1 text-xs font-semibold text-white rounded-full ${getStatusColor()}`}>
          {getStatusText()}
        </span>
      </div>

      {/* Image Container */}
      <div className="relative h-48 bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center overflow-hidden">
        {photo && !imageError ? (
          <img 
            src={photo} 
            alt={name}
            className="h-40 w-auto object-contain group-hover:scale-110 transition-transform duration-300"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="flex flex-col items-center text-gray-400">
            <FaWineBottle className="text-6xl mb-2" />
            <span className="text-sm font-medium">No Image</span>
          </div>
        )}
        
        {/* Overlay with quick actions */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <div className="flex space-x-2">
            <button
              onClick={() => onView?.(id)}
              className="p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
              title="View Details"
            >
              <FaEye />
            </button>
            <button
              onClick={() => onEdit?.(id)}
              className="p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
              title="Edit"
            >
              <FaEdit />
            </button>
            <button
              onClick={() => onDelete?.(id)}
              className="p-2 bg-red-500/80 backdrop-blur-sm rounded-full text-white hover:bg-red-600/80 transition-colors"
              title="Delete"
            >
              <FaTrash />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Brand */}
        <div className="flex items-center mb-2">
          <FaTag className="text-accent mr-2 text-sm" />
          <span className="text-xs font-medium text-accent uppercase tracking-wide">{brand}</span>
        </div>

        {/* Name */}
        <h3 className="text-lg font-bold text-primary mb-1 line-clamp-2 group-hover:text-accent transition-colors">
          {name}
        </h3>

        {/* Type & Specs */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-secondary font-medium">{type}</span>
          <div className="flex items-center text-xs text-secondary">
            <MdLiquor className="mr-1" />
            {milliliters}ml
          </div>
        </div>

        {/* Price & Actions */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-2xl font-bold text-primary">${retailPrice.toFixed(2)}</span>
          
          </div>
          <button
            onClick={() => onView?.(id)}
            className="px-4 py-2 bg-accent-gradient text-dark font-semibold rounded-lg 
                     hover:shadow-lg hover:scale-105 transform transition-all duration-200"
          >
            View
          </button>
        </div>
      </div>
    </div>
  );
}