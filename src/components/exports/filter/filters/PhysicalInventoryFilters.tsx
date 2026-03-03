import React from "react";
import { FaSearch } from "react-icons/fa";
import { CategoryBottleClient, TypeBottleClient } from "@/core/models/bottle";
import type { Station } from "@/core/models/station";
import type { PhysicalInventory } from "@/core/models/physicalInventory";

interface PhysicalInventoryFiltersProps {
  currentFilters: any;
  onFilterChange: (filters: any) => void;
  isLoading: boolean;
  searchInput: string;
  setSearchInput: (value: string) => void;
  startDate: string;
  setStartDate: (value: string) => void;
  endDate: string;
  setEndDate: (value: string) => void;
  stations?: Station[];
  inventories?: PhysicalInventory[];
}

export const PhysicalInventoryFilters: React.FC<PhysicalInventoryFiltersProps> = ({
  currentFilters,
  onFilterChange,
  isLoading,
  searchInput,
  setSearchInput,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  stations = [],
  inventories = [],
}) => {
  const [inventorySearchTerm, setInventorySearchTerm] = React.useState("");
  
  // Filter inventories by search term
  const filteredInventories = inventories.filter(inv => {
    if (!inventorySearchTerm.trim()) return true;
    const searchLower = inventorySearchTerm.toLowerCase();
    return (
      inv.name?.toLowerCase().includes(searchLower) ||
      inv.date?.toLowerCase().includes(searchLower) ||
      inv.user?.name?.toLowerCase().includes(searchLower)
    );
  });
  const applyFilters = () => {
    const updates: any = {};
    if (searchInput.trim()) updates.search = searchInput.trim();
    if (startDate) updates.date_from = startDate;
    if (endDate) updates.date_to = endDate;
    if (currentFilters?.category) updates.category = currentFilters.category;
    if (currentFilters?.type) updates.type = currentFilters.type;
    if (currentFilters?.id_station) updates.id_station = currentFilters.id_station;
    if (currentFilters?.is_baseline !== undefined) updates.is_baseline = currentFilters.is_baseline;
    if (currentFilters?.id) updates.id = currentFilters.id; // Specific inventory ID
    onFilterChange(updates);
  };

  return (
    <div className="space-y-4 w-full min-w-0">
      {/* Alert: Select Specific Inventory Required */}
      <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-amber-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-amber-700">
              <strong>Required:</strong> You must select a specific Physical Inventory to export its report.
            </p>
          </div>
        </div>
      </div>

      {/* Select Specific Inventory */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <label className="block text-sm font-semibold text-blue-900 mb-2">
          📋 Select Physical Inventory *
        </label>
        <div className="space-y-2">
          <input
            type="text"
            placeholder="Search by name, date, or user..."
            value={inventorySearchTerm}
            onChange={(e) => setInventorySearchTerm(e.target.value)}
            className="w-full px-3 py-2 border border-blue-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm"
          />
          <select
            className="w-full px-3 py-2 border text-black border-blue-300 rounded-md focus:ring-blue-500 focus:border-blue-500 bg-white"
            value={currentFilters?.id || ""}
            onChange={(e) => onFilterChange({ id: e.target.value ? Number(e.target.value) : undefined })}
            disabled={isLoading}
          >
            <option value="">-- Select an inventory to export --</option>
            {filteredInventories.map((inv) => (
              <option key={inv.id} value={inv.id}>
                {inv.name} | {inv.date} {inv.time} | {inv.is_baseline ? '🏆 Baseline' : 'Regular'} | User: {inv.user?.name || 'N/A'}
              </option>
            ))}
          </select>
          {currentFilters?.id && (
            <p className="text-xs text-green-600 font-medium">
              ✓ Selected inventory ID: {currentFilters.id}
            </p>
          )}
        </div>
      </div>

      {/* Search input */}
      <div className="flex flex-col sm:flex-row gap-2 w-full min-w-0">
        <div className="relative flex-1 min-w-0">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FaSearch className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search by inventory name..."
            className="pl-10 text-black pr-3 py-2 border border-gray-300 rounded-md w-full focus:ring-amber-500 focus:border-amber-500 min-w-0"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && applyFilters()}
            disabled={isLoading}
          />
        </div>
        <button
          onClick={applyFilters}
          disabled={isLoading}
          className="px-4 py-2 bg-navy-700 text-white rounded-md disabled:bg-gray-300 disabled:cursor-not-allowed whitespace-nowrap"
        >
          Apply
        </button>
      </div>

      {/* Date range filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full min-w-0">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date From
          </label>
          <input
            type="date"
            className="w-full text-black px-3 py-2 border border-gray-300 rounded-md focus:ring-amber-500 focus:border-amber-500 min-w-0"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date To
          </label>
          <input
            type="date"
            className="w-full text-black px-3 py-2 border border-gray-300 rounded-md focus:ring-amber-500 focus:border-amber-500 min-w-0"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            disabled={isLoading}
          />
        </div>
      </div>

      {/* Station and Baseline filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full min-w-0">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Station
          </label>
          <select
            className="w-full px-3 py-2 border text-black border-gray-300 rounded-md focus:ring-amber-500 focus:border-amber-500 min-w-0"
            value={currentFilters?.id_station || ""}
            onChange={(e) =>
              onFilterChange({ id_station: e.target.value ? Number(e.target.value) : undefined })
            }
            disabled={isLoading}
          >
            <option value="">All Stations</option>
            {stations.map((station) => (
              <option key={station.id} value={station.id}>
                {station.type}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Baseline Status
          </label>
          <select
            className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:ring-amber-500 focus:border-amber-500 min-w-0"
            value={
              currentFilters?.is_baseline === undefined
                ? ""
                : currentFilters.is_baseline
                ? "true"
                : "false"
            }
            onChange={(e) => {
              const value = e.target.value;
              onFilterChange({
                is_baseline: value === "" ? undefined : value === "true",
              });
            }}
            disabled={isLoading}
          >
            <option value="">All Inventories</option>
            <option value="true">Baseline Only</option>
            <option value="false">Regular Only</option>
          </select>
        </div>
      </div>

      {/* Category and Type filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full min-w-0">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <select
            className="w-full px-3 py-2 border text-black border-gray-300 rounded-md focus:ring-amber-500 focus:border-amber-500 min-w-0"
            value={currentFilters?.category || ""}
            onChange={(e) =>
              onFilterChange({ category: e.target.value || undefined })
            }
            disabled={isLoading}
          >
            <option value="">All Categories</option>
            {Object.values(CategoryBottleClient).map((cat) => (
              <option key={cat} value={cat}>
                {cat.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Type
          </label>
          <select
            className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:ring-amber-500 focus:border-amber-500 min-w-0"
            value={currentFilters?.type || ""}
            onChange={(e) =>
              onFilterChange({ type: e.target.value || undefined })
            }
            disabled={isLoading}
          >
            <option value="">All Types</option>
            {Object.values(TypeBottleClient).map((type) => (
              <option key={type} value={type}>
                {type.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
