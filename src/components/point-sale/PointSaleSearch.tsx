import React from "react";
import { FaSearch, FaTimes, FaDollarSign, FaCreditCard, FaServer, FaCalendar } from "react-icons/fa";
import { PaymentMethod, PaymentMethodLabels } from "@/core/models/point-sale";
import type { Station } from "@/core/models/station";

interface PointSaleSearchProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  paymentMethodFilter: string;
  setPaymentMethodFilter: (value: string) => void;
  minTotal: number;
  maxTotal: number;
  setMinTotal: (value: number) => void;
  setMaxTotal: (value: number) => void;
  taxPresent: boolean | undefined;
  setTaxPresent: (value: boolean | undefined) => void;
  stationId: number | undefined;
  setStationId: (value: number | undefined) => void;
  dateFrom: string;
  setDateFrom: (value: string) => void;
  dateTo: string;
  setDateTo: (value: string) => void;
  sortOption: string;
  setSortOption: (value: string) => void;
  stations: Station[];
}

const PointSaleSearch: React.FC<PointSaleSearchProps> = ({
  searchTerm,
  setSearchTerm,
  paymentMethodFilter,
  setPaymentMethodFilter,
  minTotal,
  maxTotal,
  setMinTotal,
  setMaxTotal,
  taxPresent,
  stationId,
  setStationId,
  dateFrom,
  setDateFrom,
  dateTo,
  setDateTo,
  setTaxPresent,
  sortOption,
  setSortOption,
  stations,
}) => {
  const hasActiveFilters =
    searchTerm ||
    paymentMethodFilter ||
    minTotal > 0 ||
    maxTotal < 10000 ||
    taxPresent !== undefined ||
    stationId !== undefined ||
    dateFrom ||
    dateTo;

  const clearFilters = () => {
    setSearchTerm("");
    setPaymentMethodFilter("");
    setMinTotal(0);
    setMaxTotal(10000);
    setTaxPresent(undefined);
    setStationId(undefined);
    setDateFrom("");
    setDateTo("");
  };

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FaSearch className="text-gray-400" size={16} />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by client name, ID..."
            className="block w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-navy-500 transition-colors"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
            >
              <FaTimes size={16} />
            </button>
          )}
        </div>

        {/* Sort */}
        <select
          value={sortOption}
          onChange={(e) => setSortOption(e.target.value)}
          className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-navy-500 bg-white min-w-[200px]"
        >
          <option value="date-desc">Latest First</option>
          <option value="date-asc">Oldest First</option>
          <option value="total-desc">Highest Total</option>
          <option value="total-asc">Lowest Total</option>
          <option value="client-asc">Client A-Z</option>
          <option value="client-desc">Client Z-A</option>
        </select>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Payment Method Filter */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            <FaCreditCard className="inline mr-1.5 text-gray-400" size={14} />
            Payment Method
          </label>
          <select
            value={paymentMethodFilter}
            onChange={(e) => setPaymentMethodFilter(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-navy-500 bg-white"
          >
            <option value="">All Methods</option>
            {Object.values(PaymentMethod).map((method) => (
              <option key={method} value={method}>
                {PaymentMethodLabels[method]}
              </option>
            ))}
          </select>
        </div>

        {/* Tax Present Filter */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            <FaDollarSign className="inline mr-1.5 text-gray-400" size={14} />
            Tax Status
          </label>
          <select
            value={
              taxPresent === undefined ? "" : taxPresent ? "true" : "false"
            }
            onChange={(e) => {
              const value = e.target.value;
              setTaxPresent(value === "" ? undefined : value === "true");
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-navy-500 bg-white"
          >
            <option value="">All</option>
            <option value="true">With Tax</option>
            <option value="false">No Tax</option>
          </select>
        </div>

        {/* Station Filter */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            <FaServer className="inline mr-1.5 text-gray-400" size={14} />
            Outlet / Station
          </label>
          <select
            value={stationId ?? ""}
            onChange={(e) => {
              const value = e.target.value;
              setStationId(value === "" ? undefined : Number(value));
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-navy-500 bg-white"
          >
            <option value="">All Stations</option>
            {stations.map((station) => (
              <option key={station.id} value={station.id}>
                {station.type}
              </option>
            ))}
          </select>
        </div>

        {/* Min Total */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            <FaDollarSign className="inline mr-1.5 text-gray-400" size={14} />
            Min Total
          </label>
          <input
            type="number"
            min="0"
            step="10"
            value={minTotal}
            onChange={(e) => setMinTotal(Number(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-navy-500"
            placeholder="$0"
          />
        </div>

        {/* Max Total */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            <FaDollarSign className="inline mr-1.5 text-gray-400" size={14} />
            Max Total
          </label>
          <input
            type="number"
            min="0"
            step="10"
            value={maxTotal}
            onChange={(e) => setMaxTotal(Number(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-navy-500"
            placeholder="$10000"
          />
        </div>

        {/* Date From */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            <FaCalendar className="inline mr-1.5 text-gray-400" size={14} />
            Date From
          </label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-navy-500"
          />
        </div>

        {/* Date To */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            <FaCalendar className="inline mr-1.5 text-gray-400" size={14} />
            Date To
          </label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-navy-500"
          />
        </div>
      </div>

      {/* Clear Filters */}
      {hasActiveFilters && (
        <div className="flex justify-end">
          <button
            onClick={clearFilters}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <FaTimes size={14} />
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
};

export default PointSaleSearch;