import React from "react";
import { FaSearch } from "react-icons/fa";
import { TypeSupplies, TypeSuppliesOptions } from "@/core/models/supplies";

interface SuppliesSearchProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  typeFilter: TypeSupplies | "";
  setTypeFilter: (type: TypeSupplies | "") => void;
  expirationDateRange: { start?: string; end?: string };
  setExpirationDateRange: (range: { start?: string; end?: string }) => void;
  sortOption: string;
  setSortOption: (option: string) => void;
}

const SuppliesSearch: React.FC<SuppliesSearchProps> = ({
  searchTerm,
  setSearchTerm,
  typeFilter,
  setTypeFilter,
  expirationDateRange,
  setExpirationDateRange,
}) => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
        {/* Search (span 3) */}
        <div className="md:col-span-3 flex flex-col">
          <label className="text-xs text-gray-500 mb-1">Search</label>
          <div className="relative">
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search supplies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-navy-700 focus:border-navy-700"
            />
          </div>
        </div>

        {/* Type filter (span 1) */}
        <div className="md:col-span-1 flex flex-col">
          <label className="text-xs text-gray-500 mb-1">Type</label>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as TypeSupplies | "")}
            className="w-full p-2 rounded-lg border border-gray-300 focus:ring-navy-700 focus:border-navy-700"
          >
            <option value="">All Types</option>
            {Object.entries(TypeSuppliesOptions).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* Expiration start (span 1) */}
        <div className="md:col-span-1 flex flex-col">
          <label htmlFor="expStartDate" className="text-xs text-gray-500 mb-1">
            Expires After
          </label>
          <input
            id="expStartDate"
            type="date"
            value={expirationDateRange.start || ""}
            onChange={(e) =>
              setExpirationDateRange({
                ...expirationDateRange,
                start: e.target.value || undefined,
              })
            }
            className="w-full p-2 rounded-lg border border-gray-300 focus:ring-navy-700 focus:border-navy-700"
          />
        </div>

        {/* Expiration end (span 1) */}
        <div className="md:col-span-1 flex flex-col">
          <label htmlFor="expEndDate" className="text-xs text-gray-500 mb-1">
            Expires Before
          </label>
          <input
            id="expEndDate"
            type="date"
            value={expirationDateRange.end || ""}
            onChange={(e) =>
              setExpirationDateRange({
                ...expirationDateRange,
                end: e.target.value || undefined,
              })
            }
            className="w-full p-2 rounded-lg border border-gray-300 focus:ring-navy-700 focus:border-navy-700"
          />
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div>
          <button
            onClick={() => {
              setSearchTerm("");
              setTypeFilter("");
              setExpirationDateRange({});
            }}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 text-gray-600"
          >
            Clear Filters
          </button>
        </div>
        {/* Placeholder for future actions (e.g. export, sort shortcuts) */}
        <div />
      </div>
    </div>
  );
};

export default SuppliesSearch;