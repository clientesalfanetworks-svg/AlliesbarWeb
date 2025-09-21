import React from "react";
import { FaEdit, FaTrash, FaEye, FaMapMarkerAlt, FaPhone, FaEnvelope } from "react-icons/fa";
import type { Supplier } from "@/core/models/suppliers";

interface SupplierGridItemProps {
  supplier: Supplier;
  onEdit: (supplier: Supplier) => void;
  onDelete: (id: number) => void;
  onView: (supplier: Supplier) => void;
}

const SupplierGridItem: React.FC<SupplierGridItemProps> = ({
  supplier,
  onEdit,
  onDelete,
  onView,
}) => {
  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-800 mb-1">
            {supplier.name}
          </h3>
          <div className="flex items-center text-sm text-gray-500 mb-2">
            <FaMapMarkerAlt className="mr-1" />
            <span>{supplier.country || "N/A"}</span>
          </div>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => onView(supplier)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="View Details"
          >
            <FaEye size={16} />
          </button>
          <button
            onClick={() => onEdit(supplier)}
            className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
            title="Edit"
          >
            <FaEdit size={16} />
          </button>
          <button
            onClick={() => onDelete(supplier.id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete"
          >
            <FaTrash size={16} />
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {supplier.person_contact && (
          <div className="text-sm text-gray-600">
            <span className="font-medium">Contact:</span> {supplier.person_contact}
          </div>
        )}
        
        {supplier.email && (
          <div className="flex items-center text-sm text-gray-600">
            <FaEnvelope className="mr-2 text-gray-400" size={12} />
            <span>{supplier.email}</span>
          </div>
        )}
        
        {supplier.phone && (
          <div className="flex items-center text-sm text-gray-600">
            <FaPhone className="mr-2 text-gray-400" size={12} />
            <span>{supplier.phone}</span>
          </div>
        )}
        
        {supplier.address && (
          <div className="text-sm text-gray-600">
            <span className="font-medium">Address:</span> {supplier.address}
          </div>
        )}
      </div>
    </div>
  );
};

export default SupplierGridItem;