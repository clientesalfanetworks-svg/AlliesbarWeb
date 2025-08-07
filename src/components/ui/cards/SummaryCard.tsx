import React from 'react';

interface SummaryCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: {
    value: string;
    isPositive?: boolean;
  };
  className?: string;
}

const SummaryCard: React.FC<SummaryCardProps> = ({ title, value, subtitle, trend, className }) => {
  return (
    <div className={`bg-white rounded-lg shadow-sm p-5 ${className}`}>
      <h3 className="text-gray-600 text-sm font-medium">{title}</h3>
      <div className="flex items-end justify-between mt-2">
        <div>
          <p className="text-3xl font-bold text-gray-800">{value}</p>
          {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
        </div>
        {trend && (
          <p className={`text-sm font-medium ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {trend.value}
          </p>
        )}
      </div>
    </div>
  );
};

export default SummaryCard;