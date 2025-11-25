import React from "react";
import { FaTimes } from "react-icons/fa";
import type { BaseFilterProps } from "../types/filterTypes";

interface InvoiceFiltersProps extends BaseFilterProps {
  invoiceInput: string;
  setInvoiceInput: (value: string) => void;
  startDate: string;
  setStartDate: (value: string) => void;
  endDate: string;
  setEndDate: (value: string) => void;
}

export const InvoiceFilters: React.FC<InvoiceFiltersProps> = ({
  onFilterChange,
  isLoading,
  searchInput,
  setSearchInput,
  invoiceInput,
  setInvoiceInput,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  currentFilters, // ⬅️ Necesitamos currentFilters para combinar
}) => {
  return (
    <div className="space-y-4">
      {/* Invoice Number */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Invoice Number
        </label>
        <input
          type="text"
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          placeholder="Enter invoice number..."
          value={invoiceInput}
          onChange={(e) => setInvoiceInput(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === "Enter") {
              onFilterChange({
                ...currentFilters, // ⬅️ Preservar filtros existentes
                invoice_number: invoiceInput.trim() || undefined,
              });
            }
          }}
          disabled={isLoading}
        />
      </div>

      {/* Invoice Search Button */}
      <div className="flex gap-2">
        <button
          className="bg-accent text-white px-4 py-2 rounded-lg text-sm disabled:opacity-70"
          onClick={() =>
            onFilterChange({
              ...currentFilters, // ⬅️ Preservar filtros existentes
              invoice_number: invoiceInput.trim() || undefined,
            })
          }
          disabled={isLoading}
        >
          Filter by Invoice
        </button>
        {invoiceInput && (
          <button
            className="flex items-center px-3 py-2 text-sm text-gray-600 hover:text-gray-800"
            onClick={() => {
              setInvoiceInput("");
              onFilterChange({
                ...currentFilters, // ⬅️ Preservar filtros existentes
                invoice_number: undefined,
              });
            }}
            disabled={isLoading}
          >
            <FaTimes className="mr-1" /> Clear
          </button>
        )}
      </div>

      {/* Date Range */}
      <div className="grid grid-cols-2 gap-4 border-t pt-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Date
          </label>
          <input
            type="date"
            className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              onFilterChange({
                ...currentFilters, // ⬅️ Preservar filtros existentes
                start_date: e.target.value || undefined,
                end_date: endDate || undefined,
              });
            }}
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            End Date
          </label>
          <input
            type="date"
            className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              onFilterChange({
                ...currentFilters, // ⬅️ Preservar filtros existentes
                discharge_date: startDate || undefined,
                discharge_date_end: e.target.value || undefined,
              });
            }}
            disabled={isLoading}
            min={startDate}
          />
        </div>
      </div>

      {/* Search */}
      <div className="border-t pt-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Search
        </label>
        <input
          type="text"
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          placeholder="Search by bottle name, brand or supplier..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === "Enter") {
              onFilterChange({
                ...currentFilters, // ⬅️ Preservar filtros existentes
                search: searchInput.trim() || undefined,
              });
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
            onFilterChange({
              ...currentFilters, // ⬅️ Preservar filtros existentes
              search: searchInput.trim() || undefined,
            })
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
              onFilterChange({
                ...currentFilters, // ⬅️ Preservar filtros existentes
                search: undefined,
              });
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