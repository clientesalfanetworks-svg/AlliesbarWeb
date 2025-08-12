import React from 'react';

interface InventoryLevelCardProps {
  title: string;
  percentage: number;
  status: 'Good' | 'Low' | 'Critical';
  lastUpdated: string;
  className?: string;
}

const InventoryLevelCard: React.FC<InventoryLevelCardProps> = ({
  title,
  percentage,
  status,
  lastUpdated,
  className,
}) => {
  // Definir colores basados en el estado
  const statusColors = {
    Good: {
      badge: 'bg-green-500 text-white',
      bar: 'bg-green-500',
    },
    Low: {
      badge: 'bg-red-500 text-white',
      bar: 'bg-red-500',
    },
    Critical: {
      badge: 'bg-orange-500 text-white',
      bar: 'bg-orange-500',
    },
  };

  // Calcular altura de la barra de porcentaje
  const barHeight = `${percentage}%`;

  return (
    <div className={`bg-white rounded-lg shadow-sm p-5 ${className}`}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-gray-800">{title}</h3>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[status].badge}`}>
          {status}
        </span>
      </div>

      <div className="flex items-end">
        <div className="w-12 h-32 bg-gray-100 rounded-lg overflow-hidden relative">
          <div
            className={`absolute bottom-0 w-full ${statusColors[status].bar}`}
            style={{ height: barHeight }}
          ></div>
        </div>
        <div className="ml-4">
          <p className="text-3xl font-bold">{percentage}%</p>
          <p className="text-xs text-gray-500 mt-1">Last updated: {lastUpdated}</p>
        </div>
      </div>
    </div>
  );
};

export default InventoryLevelCard;