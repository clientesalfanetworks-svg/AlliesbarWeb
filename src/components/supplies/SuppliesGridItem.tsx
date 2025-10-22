import React from "react";
import { FaEdit, FaTrash, FaEye, FaClock } from "react-icons/fa";
import type { Supply } from "@/context/SuppliesContext";
import { TypeSuppliesOptions } from "@/core/models/supplies";

interface SuppliesGridItemProps {
  supply: Supply;
  onEdit: (supply: Supply) => void;
  onDelete: (supply: Supply) => void;
  onView: (supply: Supply) => void;
}

const SuppliesGridItem: React.FC<SuppliesGridItemProps> = ({
  supply,
  onEdit,
  onDelete,
  onView,
}) => {
  // Calculate expiration status
  const expirationDate = new Date(supply.expiration_date);
  const today = new Date();
  const isExpired = expirationDate < today;
  const isCloseToExpire = !isExpired && expirationDate.getTime() - today.getTime() < 7 * 24 * 60 * 60 * 1000; // 7 days
  
  const getExpirationStatusStyles = () => {
    if (isExpired) {
      return {
        bgColor: "bg-red-100",
        textColor: "text-red-800",
        borderColor: "border-red-200"
      };
    }
    if (isCloseToExpire) {
      return {
        bgColor: "bg-amber-100",
        textColor: "text-amber-800",
        borderColor: "border-amber-200"
      };
    }
    return {
      bgColor: "bg-green-100",
      textColor: "text-green-800",
      borderColor: "border-green-200"
    };
  };

  const styles = getExpirationStatusStyles();

  return (
    <div className={`bg-white rounded-lg shadow-md border ${styles.borderColor} p-6 hover:shadow-lg transition-shadow`}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-800 mb-1">
            {supply.name}
          </h3>
          <div className="inline-flex px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            {TypeSuppliesOptions[supply.type] || supply.type}
          </div>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => onView(supply)}
            className="p-2 text-blue-600 hover:bg-navy-50 rounded-lg transition-colors"
            title="View Details"
          >
            <FaEye size={16} />
          </button>
          <button
            onClick={() => onEdit(supply)}
            className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
            title="Edit"
          >
            <FaEdit size={16} />
          </button>
          <button
            onClick={() => onDelete(supply)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete"
          >
            <FaTrash size={16} />
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <div className={`flex items-center p-3 rounded-lg ${styles.bgColor} ${styles.textColor}`}>
          <FaClock className="mr-2" />
          <div>
            <div className="font-medium">Expires on</div>
            <div className={isExpired ? "font-bold" : ""}>
              {expirationDate.toLocaleDateString()}
              {isExpired && <span> (EXPIRED)</span>}
              {isCloseToExpire && <span> (Expiring soon)</span>}
            </div>
          </div>
        </div>
        
        {supply.created_at && (
          <div className="text-sm text-gray-500 mt-2">
            Added on: {new Date(supply.created_at).toLocaleDateString()}
          </div>
        )}
      </div>
    </div>
  );
};

export default SuppliesGridItem;