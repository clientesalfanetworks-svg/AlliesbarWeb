import React from "react";
import { FaTimes } from "react-icons/fa";
import { StatusEvent } from "@/core/models/event";
import type { BaseFilterProps } from "../types/filterTypes";

export const EventFilters: React.FC<BaseFilterProps> = ({
  currentFilters,
  onFilterChange,
  isLoading,
  searchInput,
  setSearchInput,
}) => {
  return (
    <div className="space-y-4">
      {/* Event Type */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Event Type
        </label>
        <input
          type="text"
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          placeholder="Enter event type..."
          value={currentFilters.type || ""}
          onChange={(e) =>
            onFilterChange({ type: e.target.value || undefined })
          }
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
          value={currentFilters.status || ""}
          onChange={(e) =>
            onFilterChange({ status: e.target.value || undefined })
          }
          disabled={isLoading}
        >
          <option value="">All Statuses</option>
          <option value={StatusEvent.OPEN}>Open</option>
          <option value={StatusEvent.CLOSED}>Closed</option>
        </select>
      </div>

      {/* Location */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Location
        </label>
        <input
          type="text"
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          placeholder="Enter location..."
          value={currentFilters.location || ""}
          onChange={(e) =>
            onFilterChange({ location: e.target.value || undefined })
          }
          disabled={isLoading}
        />
      </div>

      {/* Number of People */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Number of People
        </label>
        <input
          type="number"
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          placeholder="Min number of people..."
          value={currentFilters.number_people || ""}
          onChange={(e) =>
            onFilterChange({
              number_people: e.target.value ? Number(e.target.value) : undefined,
            })
          }
          disabled={isLoading}
          min={0}
        />
      </div>

      {/* Date Range */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date From
          </label>
          <input
            type="date"
            className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
            value={currentFilters.dateFrom || ""}
            onChange={(e) =>
              onFilterChange({ dateFrom: e.target.value || undefined })
            }
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date To
          </label>
          <input
            type="date"
            className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
            value={currentFilters.dateTo || ""}
            onChange={(e) =>
              onFilterChange({ dateTo: e.target.value || undefined })
            }
            disabled={isLoading}
            min={currentFilters.dateFrom || ""}
          />
        </div>
      </div>

      {/* Time */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Time
        </label>
        <input
          type="time"
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          value={currentFilters.time || ""}
          onChange={(e) =>
            onFilterChange({ time: e.target.value || undefined })
          }
          disabled={isLoading}
        />
      </div>

      {/* Search */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Search
        </label>
        <input
          type="text"
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          placeholder="Search events..."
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