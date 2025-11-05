import React from "react";
import { FaTimes } from "react-icons/fa";
import type { BaseFilterProps } from "../types/filterTypes";

export const OutletFilters: React.FC<BaseFilterProps & { stations: any[] }> = ({
  currentFilters,
  onFilterChange,
  isLoading,
  searchInput,
  setSearchInput,
  stations,
}) => {
  return (
    <div className="space-y-4">
      {/* Station Select */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Station
        </label>
        <select
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          value={currentFilters.id_station || ""}
          onChange={(e) =>
            onFilterChange({
              id_station: e.target.value ? Number(e.target.value) : undefined,
            })
          }
          disabled={isLoading}
        >
          <option value="">All Stations</option>
          {stations.map((station) => (
            <option key={station.id} value={station.id}>
              {station.type} - {station.id}
            </option>
          ))}
        </select>
      </div>

      {/* Active Status */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Status
        </label>
        <select
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          value={
            currentFilters.isActive === undefined
              ? ""
              : currentFilters.isActive
              ? "true"
              : "false"
          }
          onChange={(e) => {
            const value = e.target.value;
            onFilterChange({
              isActive: value === "" ? undefined : value === "true",
            });
          }}
          disabled={isLoading}
        >
          <option value="">All Statuses</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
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
          placeholder="Search stations..."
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