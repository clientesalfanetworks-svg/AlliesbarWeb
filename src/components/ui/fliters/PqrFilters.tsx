import React from "react";
import type { PaginatedPqrQuery } from "@/core/models/pqr";

export interface PqrFiltersProps {
  filters: PaginatedPqrQuery;
  onFiltersChange: (filters: Partial<PaginatedPqrQuery>) => void;
  loading?: boolean;
}

const statusOptions = [
  { value: "", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

const PqrFilters: React.FC<PqrFiltersProps> = ({ filters, onFiltersChange, loading }) => {
  return (
    <form className="flex flex-wrap gap-4 items-end">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
        <input
          type="text"
          className="border border-gray-300 rounded px-3 py-2 w-48"
          placeholder="Bottle, brand, UPC..."
          value={filters.search || ""}
          onChange={e => onFiltersChange({ search: e.target.value })}
          disabled={loading}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
        <select
          className="border border-gray-300 rounded px-3 py-2 w-32"
          value={filters.status || ""}
          onChange={e => onFiltersChange({ status: e.target.value })}
          disabled={loading}
        >
          {statusOptions.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">UPC</label>
        <input
          type="text"
          className="border border-gray-300 rounded px-3 py-2 w-32"
          placeholder="UPC code"
          value={filters.upc || ""}
          onChange={e => onFiltersChange({ upc: e.target.value })}
          disabled={loading}
        />
      </div>
      {/* Puedes agregar más filtros aquí si lo necesitas */}
    </form>
  );
};

export default PqrFilters;