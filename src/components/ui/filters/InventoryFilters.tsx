import React, { useState } from "react";
import { FaSearch, FaFilter, FaTimes, FaCalendarAlt } from "react-icons/fa";
import { InventoryStatus } from "@/core/models/inventory";

export interface InventoryFilterValues {
  search?: string;
  status?: string;
  id_bottle?: number;
  id_station?: number;
  discharge_date?: string;
  sortBy?: string;
  // No incluimos page y limit aquí porque son parte de la paginación, no de los filtros visibles
}

interface InventoryFiltersProps {
  filters: InventoryFilterValues;
  onFiltersChange: (filters: InventoryFilterValues) => void;
  onApplyFilters: () => void; // Añadimos una función para aplicar filtros explícitamente
  onReset: () => void;
  stations?: { id: number; name: string }[];
  bottles?: { id: number; name: string }[];
  loading?: boolean;
  className?: string;
}

const InventoryFilters: React.FC<InventoryFiltersProps> = ({
  filters,
  onFiltersChange,
  onApplyFilters,
  onReset,
  stations = [],
  bottles = [],
  loading = false,
  className = "",
}) => {
  const [filtersOpen, setFiltersOpen] = useState(false);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFiltersChange({ ...filters, search: e.target.value });
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFiltersChange({ ...filters, status: e.target.value });
  };

  const handleBottleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value ? parseInt(e.target.value) : undefined;
    onFiltersChange({ ...filters, id_bottle: value });
  };

  const handleStationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value ? parseInt(e.target.value) : undefined;
    onFiltersChange({ ...filters, id_station: value });
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFiltersChange({ ...filters, discharge_date: e.target.value });
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFiltersChange({ ...filters, sortBy: e.target.value });
  };

  const hasActiveFilters = () => {
    return Boolean(
      filters.status ||
        filters.id_bottle ||
        filters.id_station ||
        filters.discharge_date,
    );
  };

  return (
    <div className={`bg-white rounded-lg ${className}`}>
      <div className="flex flex-col lg:flex-row lg:items-center gap-4 w-full">
        {/* Search field - always visible */}
        <div className="relative flex-grow">
          <input
            type="text"
            placeholder="Search inventory..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent"
            value={filters.search || ""}
            onChange={handleSearchChange}
            // disabled={loading}
          />
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            <FaSearch />
          </div>
        </div>

        {/* Sort dropdown - always visible */}
        <div className="lg:w-48">
          <select
            className="w-full py-2 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent"
            value={filters.sortBy || "updatedAt-desc"}
            onChange={handleSortChange}
            disabled={loading}
          >
            <option value="updatedAt-desc">Newest first</option>
            <option value="updatedAt-asc">Oldest first</option>
            <option value="remainingML-desc">Most remaining</option>
            <option value="remainingML-asc">Least remaining</option>
          </select>
        </div>

        {/* Filters toggle button */}
        <button
          onClick={() => setFiltersOpen(!filtersOpen)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${
            hasActiveFilters()
              ? "bg-accent text-white border-accent"
              : "border-gray-300 text-gray-700 hover:bg-gray-100"
          }`}
          disabled={loading}
        >
          <FaFilter />
          <span>Filters</span>
          {hasActiveFilters() && (
            <span className="bg-white text-accent rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
              {Object.values(filters).filter(Boolean).length -
                (filters.search ? 1 : 0) -
                (filters.sortBy ? 1 : 0)}
            </span>
          )}
        </button>

        {/* Reset button - only if filters are active */}
        {hasActiveFilters() && (
          <button
            onClick={onReset}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
            disabled={loading}
          >
            <FaTimes />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Expanded filters */}
      {filtersOpen && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4 p-4 border-t border-gray-200">
          {/* Status filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              className="w-full py-2 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent"
              value={filters.status || ""}
              onChange={handleStatusChange}
              disabled={loading}
            >
              <option value="">All statuses</option>
              <option value={InventoryStatus.NEW}>New</option>
              <option value={InventoryStatus.CHECK_IN}>Checked In</option>
              <option value={InventoryStatus.CHECK_OUT}>Checked Out</option>
              <option value={InventoryStatus.BROKEN}>Broken</option>
              <option value={InventoryStatus.COURTESY}>Courtesy</option>
              <option value={InventoryStatus.FINISHED}>Finished</option>
            </select>
          </div>

          {/* Bottle filter - if bottles are provided */}
          {bottles.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bottle
              </label>
              <select
                className="w-full py-2 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent"
                value={filters.id_bottle || ""}
                onChange={handleBottleChange}
                disabled={loading}
              >
                <option value="">All bottles</option>
                {bottles.map((bottle) => (
                  <option key={bottle.id} value={bottle.id}>
                    {bottle.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Station filter - if stations are provided */}
          {stations.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Station
              </label>
              <select
                className="w-full py-2 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent"
                value={filters.id_station || ""}
                onChange={handleStationChange}
                disabled={loading}
              >
                <option value="">All stations</option>
                {stations.map((station) => (
                  <option key={station.id} value={station.id}>
                    {station.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Date filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Discharge Date
            </label>
            <div className="relative">
              <input
                type="date"
                className="w-full py-2 pl-10 pr-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent"
                value={filters.discharge_date || ""}
                onChange={handleDateChange}
                disabled={loading}
              />
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                <FaCalendarAlt />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Apply button */}
      {filtersOpen && (
        <div className="flex justify-end mt-4 px-4 pb-4">
          <button
            onClick={onApplyFilters}
            className="bg-accent text-white px-4 py-2 rounded-lg hover:bg-accent-dark transition-colors"
            disabled={loading}
          >
            Apply Filters
          </button>
        </div>
      )}
    </div>
  );
};

export default InventoryFilters;
