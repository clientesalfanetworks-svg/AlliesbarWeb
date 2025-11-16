import React from "react";
import { FaTimes } from "react-icons/fa";

interface StationFilterProps {
  currentFilters: {
    search?: string;
    isActive?: boolean;
  };
  onFilterChange: (filters: any) => void;
  isLoading: boolean;
  searchInput: string;
  setSearchInput: (value: string) => void;
}

export const StationFilter: React.FC<StationFilterProps> = ({
  currentFilters,
  onFilterChange,
  isLoading,
  searchInput,
  setSearchInput,
}) => {
  return (
    <div className="space-y-4">
      {/* Search */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Search
        </label>
        <input
          type="text"
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          placeholder="Search by type, schedule, days..."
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

      {/* Status */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Status
        </label>
        <select
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          value={
            currentFilters.isActive === undefined
              ? "true"
              : currentFilters.isActive
              ? "true"
              : "false"
          }
          onChange={(e) =>
            onFilterChange({
              isActive: e.target.value === "true",
            })
          }
          disabled={isLoading}
        >
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>

      {/* Search Button */}
      <div className="flex gap-2">
        <button
          className="bg-accent text-white px-4 py-2 rounded-lg text-sm disabled:opacity-70 hover:bg-accent-dark transition-colors"
          onClick={() =>
            onFilterChange({ search: searchInput.trim() || undefined })
          }
          disabled={isLoading}
        >
          Search
        </button>
        {searchInput && (
          <button
            className="flex items-center px-3 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg transition-colors"
            onClick={() => {
              setSearchInput("");
              onFilterChange({ search: undefined });
            }}
            disabled={isLoading}
          >
            <FaTimes className="mr-1" /> Clear Search
          </button>
        )}
      </div>
    </div>
  );
};