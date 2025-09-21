import React from "react";
import { StatusEvent } from "@/core/models/event";
import { FaSearch } from "react-icons/fa";

interface EventSearchProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  statusFilter: string;
  setStatusFilter: (status: StatusEvent | "") => void;
  typeFilter: string;
  setTypeFilter: (type: string) => void;
  dateFromFilter: string;
  setDateFromFilter: (date: string) => void;
  dateToFilter: string;
  setDateToFilter: (date: string) => void;
  sortOption: string;
  setSortOption: (option: string) => void;
  eventTypes: string[];
}

const EventSearch: React.FC<EventSearchProps> = ({
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
  typeFilter,
  setTypeFilter,
  dateFromFilter,
  setDateFromFilter,
  dateToFilter,
  setDateToFilter,
  sortOption,
  setSortOption,
  eventTypes,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search box */}
        <div className="w-full md:w-1/3 relative">
          <input
            type="text"
            placeholder="Search events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-accent focus:border-accent"
          />
          <FaSearch className="absolute left-3 top-3 text-gray-400" />
        </div>

        {/* Type filter */}
        <div className="w-full md:w-1/6">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full p-2 rounded-lg border border-gray-300 focus:ring-accent focus:border-accent"
          >
            <option value="">All Types</option>
            {eventTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Status filter */}
        <div className="w-full md:w-1/6">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusEvent | "")}
            className="w-full p-2 rounded-lg border border-gray-300 focus:ring-accent focus:border-accent"
          >
            <option value="">All Status</option>
            <option value={StatusEvent.OPEN}>Open</option>
            <option value={StatusEvent.CLOSED}>Closed</option>
          </select>
        </div>

        {/* Sort option */}
        <div className="w-full md:w-1/6">
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="w-full p-2 rounded-lg border border-gray-300 focus:ring-accent focus:border-accent"
          >
            <option value="date-desc">Date (Newest)</option>
            <option value="date-asc">Date (Oldest)</option>
            <option value="number_people-desc">People (High)</option>
            <option value="number_people-asc">People (Low)</option>
            <option value="type-asc">Type (A-Z)</option>
            <option value="type-desc">Type (Z-A)</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        {/* Date range filters */}
        <div className="w-full md:w-1/4">
          <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
          <input
            type="date"
            value={dateFromFilter}
            onChange={(e) => setDateFromFilter(e.target.value)}
            className="w-full p-2 rounded-lg border border-gray-300 focus:ring-accent focus:border-accent"
          />
        </div>

        <div className="w-full md:w-1/4">
          <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
          <input
            type="date"
            value={dateToFilter}
            onChange={(e) => setDateToFilter(e.target.value)}
            className="w-full p-2 rounded-lg border border-gray-300 focus:ring-accent focus:border-accent"
          />
        </div>

        <div className="w-full md:w-2/4 flex items-end">
          <button
            onClick={() => {
              setSearchTerm("");
              setStatusFilter("");
              setTypeFilter("");
              setDateFromFilter("");
              setDateToFilter("");
              setSortOption("date-desc");
            }}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 text-gray-600"
          >
            Clear Filters
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventSearch;