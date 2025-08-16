import React, { type ReactNode } from "react";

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
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  value,
  subtitle,
  trend,
  icon,
  className = "",
}) => {
  return (
    <div className={`p-4 rounded-lg shadow-sm border ${className || "bg-white border-gray-100"}`}>
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-gray-700 font-semibold">{title}</h3>
        {icon && <div className="p-2 rounded-md">{icon}</div>}
      </div>

      <div className="flex flex-col">
        <div className="text-2xl font-bold text-gray-800">{value}</div>
        
        {trend && (
          <div
            className={`text-xs ${
              trend.isPositive ? "text-green-600" : "text-red-600"
            } mt-1 font-medium`}
          >
            {trend.isPositive ? "↑ " : "↓ "}
            {trend.value}
          </div>
        )}

        {subtitle && <div className="text-sm text-gray-500 mt-1">{subtitle}</div>}
      </div>
    </div>
  );
};

export default SummaryCard;