import React from "react";
import type { PaginatedPqrQuery } from "@/core/models/pqr";
import SelectFilter from "./SelectFilter";
import { FaSearch } from "react-icons/fa";
import InputFilter from "./InputFilter";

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

const PqrFilters: React.FC<PqrFiltersProps> = ({
  filters,
  onFiltersChange,
  loading,
}) => {
  return (
    <form className="flex flex-wrap gap-4 items-end bg-white p-4 rounded-lg shadow-sm">
      <InputFilter
        label="Search"
        placeholder="Bottle, UPC..."
        value={filters.search || ""}
        onChange={(v) => onFiltersChange({ search: v })}
        disabled={loading}
        icon={<FaSearch />}
        className="w-64"
      />

      <SelectFilter
        label="Status"
        value={filters.status || ""}
        options={statusOptions}
        onChange={(v) => onFiltersChange({ status: v })}
        disabled={loading}
        className=""
      />

      <InputFilter
        label="UPC"
        placeholder="UPC code"
        value={filters.upc || ""}
        onChange={(v) => onFiltersChange({ upc: v })}
        disabled={loading}
        className="w-40"
      />

      {/* placeholder para botones/acciones (ej. limpiar) */}
      <div className="ml-auto">
        <button
          type="button"
          onClick={() => onFiltersChange({ search: "", upc: "", status: "" })}
          className="text-sm text-gray-600 hover:text-gray-900"
          disabled={loading}
        >
          Clear
        </button>
      </div>
    </form>
  );
};

export default PqrFilters;
