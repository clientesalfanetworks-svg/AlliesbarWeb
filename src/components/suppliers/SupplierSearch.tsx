import React from "react";
import { FaSearch } from "react-icons/fa";

interface SupplierSearchProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  statusFilter: string;
  setStatusFilter: (status: "active" | "inactive" | "") => void;
  countryFilter: string;
  setCountryFilter: (country: string) => void;
  sortOption: string;
  setSortOption: (option: string) => void;
  supplierCountries: string[];
}

const SupplierSearch: React.FC<SupplierSearchProps> = ({
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
  countryFilter,
  setCountryFilter,
  sortOption,
  setSortOption,
  supplierCountries,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search box */}
        <div className="w-full md:w-1/3 relative">
          <input
            type="text"
            placeholder="Search suppliers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-accent focus:border-accent"
          />
          <FaSearch className="absolute left-3 top-3 text-gray-400" />
        </div>

        {/* Country filter */}
        <div className="w-full md:w-1/6">
          <select
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            className="w-full p-2 rounded-lg border border-gray-300 focus:ring-accent focus:border-accent"
          >
            <option value="">All Countries</option>
            {supplierCountries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </div>

        {/* Status filter */}
        <div className="w-full md:w-1/6">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "active" | "inactive" | "")}
            className="w-full p-2 rounded-lg border border-gray-300 focus:ring-accent focus:border-accent"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {/* Sort option */}
        <div className="w-full md:w-1/6">
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="w-full p-2 rounded-lg border border-gray-300 focus:ring-accent focus:border-accent"
          >
            <option value="name-asc">Name (A-Z)</option>
            <option value="name-desc">Name (Z-A)</option>
            <option value="country-asc">Country (A-Z)</option>
            <option value="country-desc">Country (Z-A)</option>
            <option value="createdAt-desc">Date (Newest)</option>
            <option value="createdAt-asc">Date (Oldest)</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="w-full flex items-end">
          <button
            onClick={() => {
              setSearchTerm("");
              setStatusFilter("");
              setCountryFilter("");
              setSortOption("name-asc");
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

export default SupplierSearch;