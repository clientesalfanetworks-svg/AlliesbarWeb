import React from "react";
import type { DateRangeFilterProps } from "../types/filterTypes";

// Helper para formatear fecha a YYYY-MM-DD sin cambiar zona horaria
const formatDateToLocal = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const DateRangeFilters: React.FC<DateRangeFilterProps> = ({
  dateRange,
  onDateRangeChange,
  isLoading,
}) => {
  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600 mb-2">
        Filter bottles received within a date range
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Start Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Date
          </label>
          <input
            type="date"
            className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
            value={
              dateRange.start
                ? formatDateToLocal(dateRange.start)
                : ""
            }
            onChange={(e) => {
              const newStart = e.target.value
                ? new Date(e.target.value + 'T00:00:00')
                : undefined;
              onDateRangeChange(newStart, dateRange.end);
            }}
            disabled={isLoading}
          />
        </div>

        {/* End Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            End Date
          </label>
          <input
            type="date"
            className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
            value={
              dateRange.end ? formatDateToLocal(dateRange.end) : ""
            }
            onChange={(e) => {
              const newEnd = e.target.value ? new Date(e.target.value + 'T00:00:00') : undefined;
              onDateRangeChange(dateRange.start, newEnd);
            }}
            disabled={isLoading}
            min={
              dateRange.start
                ? formatDateToLocal(dateRange.start)
                : undefined
            }
          />
        </div>
      </div>

      {/* Clear Button */}
      {(dateRange.start || dateRange.end) && (
        <button
          className="text-sm text-gray-600 hover:text-gray-800 hover:underline"
          onClick={() => onDateRangeChange(undefined, undefined)}
          disabled={isLoading}
        >
          Clear date range
        </button>
      )}
    </div>
  );
};