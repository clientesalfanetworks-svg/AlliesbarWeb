import React, { type ReactNode } from "react";
import { TbHandClick } from "react-icons/tb";

interface SummaryCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  icon?: ReactNode;
  className?: string;
  hoverContent?: React.ReactElement<{ onClose?: () => void }>;
  onClick?: () => void;
  showDetails?: boolean;
  isContentVisible?: boolean; // Nuevo prop para controlar visibilidad externamente
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  value,
  subtitle,
  trend,
  icon,
  className = "",
  hoverContent,
  onClick,
  showDetails = false,
  isContentVisible = false, // Por defecto está oculto
}) => {
  // Ya no necesitamos estado interno si lo controlamos desde fuera
  
  return (
    <div 
      className={`relative overflow-visible p-6 rounded-lg shadow-md border ${className || "bg-white border-gray-100"} ${onClick ? 'cursor-pointer hover:shadow-lg transition-shadow duration-300' : ''}`}
      onClick={onClick}
    >
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <h3 className="text-gray-600 font-medium text-sm uppercase tracking-wider mb-1">{title}</h3>
          
          <div className="flex items-baseline space-x-2 mt-2">
            <div className="text-3xl font-bold text-gray-800">{value}</div>
            
            {trend && (
              <div
                className={`flex items-center text-xs font-semibold px-2 py-0.5 rounded-full ${
                  trend.isPositive 
                    ? "bg-green-100 text-green-700" 
                    : "bg-red-100 text-red-700"
                }`}
              >
                <span className="mr-0.5">
                  {trend.isPositive 
                    ? <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 10l7-7m0 0l7 7m-7-7v18"></path>
                      </svg>
                    : <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path>
                      </svg>
                  }
                </span>
                {trend.value}
              </div>
            )}
          </div>
          
          {subtitle && (
            <div className="text-sm text-gray-500 mt-1.5">{subtitle}</div>
          )}
        </div>
        
        {icon && (
          <div className="p-3 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg shadow-sm border border-gray-200">
            {icon}
          </div>
        )}
      </div>
      
      {/* Indicador sutil de detalles disponibles */}
      {showDetails && (
        <div className="absolute top-2 right-1">
          <div className="text-indigo-400 animate-pulse">
            <TbHandClick size={20} />
          </div>
        </div>
      )}
      
      {/* Visual indicator */}
      <div className="absolute bottom-0 left-0 w-full">
        <div 
          className={`h-1 bg-gradient-to-r ${trend && trend.isPositive 
            ? "from-green-400 to-green-500" 
            : trend ? "from-red-400 to-red-500" 
            : "from-blue-400 to-blue-500"}`}
          style={{ 
            width: '40%',
            opacity: trend ? 0.7 : 0.3,
            borderTopRightRadius: '4px'
          }}
        ></div>
      </div>
      
      {/* Content that shows on click - simplificado */}
      {isContentVisible && hoverContent && React.cloneElement(hoverContent)}
    </div>
  );
};

export default SummaryCard;