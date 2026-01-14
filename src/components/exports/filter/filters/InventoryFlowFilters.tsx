import React from "react";
import type { Station } from "@/core/models/station";

interface InventoryFlowFiltersProps {
  currentFilters: any;
  onFilterChange: (filterUpdates: any) => void;
  isLoading: boolean;
  startDate: string;
  setStartDate: (date: string) => void;
  endDate: string;
  setEndDate: (date: string) => void;
  stations: Station[];
}

export const InventoryFlowFilters: React.FC<InventoryFlowFiltersProps> = ({
  currentFilters,
  onFilterChange,
  isLoading,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  stations,
}) => {
  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setStartDate(value);
    onFilterChange({ discharge_date: value || undefined });
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEndDate(value);
    onFilterChange({ discharge_date_end: value || undefined });
  };

  const handleStationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    onFilterChange({ id_station: value ? parseInt(value) : undefined });
  };

  return (
    <div className="space-y-4">
      {/* Date Range Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Start Date
          </label>
          <input
            type="date"
            value={startDate}
            onChange={handleStartDateChange}
            disabled={isLoading}
            className="w-full px-3 py-2 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            End Date
          </label>
          <input
            type="date"
            value={endDate}
            onChange={handleEndDateChange}
            disabled={isLoading}
            className="w-full px-3 py-2 text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
        </div>
      </div>

      {/* Station/Outlet Filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Filter by Outlet (Optional)
        </label>
        <select
          value={currentFilters?.id_station || ""}
          onChange={handleStationChange}
          disabled={isLoading}
          className="w-full px-3 py-2 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
        >
          <option value="">All Outlets</option>
          {stations.map((station) => (
            <option key={station.id} value={station.id}>
              {station.type || `Station ${station.id}`}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <p className="text-sm text-blue-800">
          <strong>Tip:</strong> Select a date range to see bottles received during that period.
          Optionally filter by a specific outlet to focus your analysis.
        </p>
      </div>
    </div>
  );
};
