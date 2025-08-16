import React from "react";

interface InventoryLevelCardProps {
  title: string;
  percentage: number;
  status: "Good" | "Low" | "Critical";
  lastUpdated: string;
  count?: number;
  remaining?: number;
  total?: number;
}

const InventoryLevelCard: React.FC<InventoryLevelCardProps> = ({
  title,
  percentage,
  status,
  lastUpdated,
  count = 1,
  remaining = 0,
  total = 0
}) => {
  // Define status colors
  const statusColors = {
    Good: {
      text: "text-green-700",
      bg: "bg-green-500",
      label: "bg-green-100 text-green-800",
      ring: "ring-green-500"
    },
    Low: {
      text: "text-amber-700",
      bg: "bg-amber-500",
      label: "bg-amber-100 text-amber-800",
      ring: "ring-amber-500"
    },
    Critical: {
      text: "text-red-700",
      bg: "bg-red-500",
      label: "bg-red-100 text-red-800",
      ring: "ring-red-500"
    }
  };

  const currentColors = statusColors[status];

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-100 p-5 overflow-hidden">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-bold text-gray-800 mb-1">{title}</h3>
          <div className="text-sm text-gray-500">
            Updated: {lastUpdated}
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${currentColors.label}`}>
          {status}
        </span>
      </div>

      <div className="mb-4">
        <div className="relative h-4 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`absolute top-0 left-0 h-full ${currentColors.bg} transition-all duration-500 ease-in-out`}
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div className={`text-2xl font-bold ${currentColors.text}`}>
          {percentage}%
        </div>
        <div className="text-sm text-gray-600">
          {remaining.toLocaleString()}ml / {total.toLocaleString()}ml
          {count > 1 && <span className="ml-2">({count} bottles)</span>}
        </div>
      </div>
    </div>
  );
};

export default InventoryLevelCard;