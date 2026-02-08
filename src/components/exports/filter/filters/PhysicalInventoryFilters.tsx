import React from "react";
import { FaSearch } from "react-icons/fa";
import { CategoryBottleClient, TypeBottleClient } from "@/core/models/bottle";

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
}) => {
  const applyFilters = () => {
    const updates: any = {};
    if (searchInput.trim()) updates.search = searchInput.trim();
    if (startDate) updates.date_from = startDate;
    if (endDate) updates.date_to = endDate;
    if (currentFilters?.category) updates.category = currentFilters.category;
    if (currentFilters?.type) updates.type = currentFilters.type;
    onFilterChange(updates);
  };

  return (
    <div className="space-y-4 w-full min-w-0">
      {/* Search input */}
      <div className="flex flex-col sm:flex-row gap-2 w-full min-w-0">
        <div className="relative flex-1 min-w-0">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FaSearch className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search by bottle name or brand..."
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
