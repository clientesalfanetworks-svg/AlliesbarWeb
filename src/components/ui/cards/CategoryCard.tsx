import React from "react";

interface CategoryCardProps {
  title: string;
  totalInventory: number;
  lowStockItems: number;
  currentCost: number;
  icon: React.ReactNode;
  className?: string;
  color?: string;
}

const CategoryCard: React.FC<CategoryCardProps> = ({
  title,
  totalInventory,
  lowStockItems,
  currentCost,
  icon,
  className = "",
  color = "#4f46e5" // Indigo por defecto
}) => {
  // Calcular el porcentaje de stock bajo para la barra de progreso
  const lowStockPercentage = totalInventory > 0 
    ? Math.min(100, Math.round((lowStockItems / totalInventory) * 100))
    : 0;
  
  return (
    <div className={`bg-white p-5 rounded-lg shadow-md overflow-hidden relative ${className}`}>
      {/* Borde decorativo superior */}
      <div 
        className="absolute top-0 left-0 w-full h-1" 
        style={{ backgroundColor: color }}
      ></div>
      
      {/* Encabezado con título e icono */}
      <div className="flex justify-between items-center mb-5">
        <h3 className="text-lg font-bold text-gray-800">{title}</h3>
        <div 
          className="p-2.5 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: `${color}20` }}
        >
          <div style={{ color: color }}>{icon}</div>
        </div>
      </div>
      
      {/* Datos principales */}
      <div className="mb-4">
        <div className="flex items-baseline justify-between">
          <div className="text-sm font-medium text-gray-500">Total Inventory</div>
          <div className="text-2xl font-bold text-gray-900">{totalInventory}</div>
        </div>
        <div className="h-1 bg-gray-100 rounded-full mt-2">
          <div 
            className="h-1 rounded-full"
            style={{ 
              width: '100%',
              backgroundColor: color
            }}
          ></div>
        </div>
      </div>
      
      {/* Información sobre stock bajo */}
      <div className="mb-4">
        <div className="flex items-baseline justify-between">
          <div className="text-sm font-medium text-gray-500">Low Stock Items</div>
          <div className="text-lg font-bold text-amber-600">{lowStockItems}</div>
        </div>
        <div className="h-1 bg-gray-100 rounded-full mt-2">
          <div 
            className="h-1 rounded-full bg-amber-500"
            style={{ width: `${lowStockPercentage}%` }}
          ></div>
        </div>
      </div>
      
      {/* Información sobre costo */}
      <div>
        <div className="flex items-baseline justify-between">
          <div className="text-sm font-medium text-gray-500">Current Cost</div>
          <div className="text-lg font-bold text-emerald-600">${currentCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        </div>
        <div className="h-1 bg-gray-100 rounded-full mt-2">
          <div 
            className="h-1 rounded-full bg-emerald-500"
            style={{ width: '70%' }}
          ></div>
        </div>
      </div>
      
      {/* Efecto visual */}
      <div 
        className="absolute bottom-0 right-0 h-16 w-16 opacity-5"
        style={{ 
          backgroundColor: color,
          borderTopLeftRadius: '100%'
        }}
      ></div>
    </div>
  );
};

export default CategoryCard;