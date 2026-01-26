import React from "react";
import type { BaseFilterProps } from "../types/filterTypes";
import type { Station } from "@/core/models/station";
import { bottleTypeCategories } from "@/core/models/bottle";

interface UsageFiltersProps extends BaseFilterProps {
  startDate?: string;
  setStartDate?: (value: string) => void;
  endDate?: string;
  setEndDate?: (value: string) => void;
  stations?: Station[];
}

export const UsageFilters: React.FC<UsageFiltersProps> = ({
  currentFilters,
  onFilterChange,
  isLoading,
  startDate = "",
  setStartDate,
  endDate = "",
  setEndDate,
  stations = [],
}) => {
  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (setStartDate) setStartDate(value);
    onFilterChange({ start_date: value || undefined });
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (setEndDate) setEndDate(value);
    onFilterChange({ end_date: value || undefined });
  };

  const handleStationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    onFilterChange({ id_station: value ? Number(value) : undefined });
  };

  const handleBottleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    onFilterChange({ category: value || undefined });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Date Range */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Date
          </label>
          <input
            type="date"
            value={startDate}
            onChange={handleStartDateChange}
            disabled={isLoading}
            className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            End Date
          </label>
          <input
            type="date"
            value={endDate}
            onChange={handleEndDateChange}
            disabled={isLoading}
            className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        {/* Station Filter */}
        {stations.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Station
            </label>
            <select
              value={currentFilters?.id_station || ""}
              onChange={handleStationChange}
              disabled={isLoading}
              className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
            >
              <option value="">All Stations</option>
              {stations.map((station) => (
                <option key={station.id} value={station.id}>
                  {station.type}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Bottle Category Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Bottle Category
          </label>
          <select
            value={currentFilters?.category || ""}
            onChange={handleBottleTypeChange}
            disabled={isLoading}
            className="w-full px-3 py-2 border border-gray-300 text-black rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
          >
            <option value="">All Categories</option>
            {Object.entries(bottleTypeCategories).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-xs text-gray-500 mt-2">
        Filter by date range, station, or bottle category to refine usage report results.
      </p>
    </div>
  );
};
