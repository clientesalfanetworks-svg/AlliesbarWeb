import React from "react";
import { FaTimes } from "react-icons/fa";
import { bottleCategories, bottleTypes, StatusCount } from "@/core/models/bottle";
import type { BaseFilterProps } from "../types/filterTypes";

export const InventoryFilters: React.FC<BaseFilterProps> = ({
  currentFilters,
  onFilterChange,
  isLoading,
  searchInput,
  setSearchInput,
}) => {
  return (
    <div className="space-y-4">
      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Category
        </label>
        <select
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          value={currentFilters.category || ""}
          onChange={(e) =>
            onFilterChange({ category: e.target.value || undefined })
          }
          disabled={isLoading}
        >
          <option value="">All Categories</option>
          {Object.entries(bottleCategories).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {/* Type */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Type
        </label>
        <select
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          value={currentFilters.type || ""}
          onChange={(e) => onFilterChange({ type: e.target.value || undefined })}
          disabled={isLoading}
        >
          <option value="">All Types</option>
          {Object.entries(bottleTypes).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {/* Stock Status */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Stock Status
        </label>
        <select
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          value={currentFilters.statusCount || ""}
          onChange={(e) =>
            onFilterChange({ statusCount: e.target.value || undefined })
          }
          disabled={isLoading}
        >
          <option value="">All Statuses</option>
          <option value={StatusCount.IN_STOCK}>In Stock</option>
          <option value={StatusCount.LOW}>Low Stock</option>
          <option value={StatusCount.EMPTY}>Empty</option>
        </select>
      </div>

      {/* Search */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Search
        </label>
        <input
          type="text"
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          placeholder="Search by bottle name or brand..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === "Enter") {
              onFilterChange({ search: searchInput.trim() || undefined });
            }
          }}
          disabled={isLoading}
        />
      </div>

      {/* Search Button */}
      <div className="flex gap-2">
        <button
          className="bg-accent text-white px-4 py-2 rounded-lg text-sm disabled:opacity-70"
          onClick={() =>
            onFilterChange({ search: searchInput.trim() || undefined })
          }
          disabled={isLoading}
        >
          Search
        </button>
        {searchInput && (
          <button
            className="flex items-center px-3 py-2 text-sm text-gray-600 hover:text-gray-800"
            onClick={() => {
              setSearchInput("");
              onFilterChange({ search: undefined });
            }}
            disabled={isLoading}
          >
            <FaTimes className="mr-1" /> Clear
          </button>
        )}
      </div>
    </div>
  );
};