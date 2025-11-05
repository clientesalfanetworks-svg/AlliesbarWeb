import React from "react";
import { FaTimes } from "react-icons/fa";
import type { BaseFilterProps } from "../types/filterTypes";

interface InvoiceFiltersProps extends BaseFilterProps {
  invoiceInput: string;
  setInvoiceInput: (value: string) => void;
}

export const InvoiceFilters: React.FC<InvoiceFiltersProps> = ({
  onFilterChange,
  isLoading,
  searchInput,
  setSearchInput,
  invoiceInput,
  setInvoiceInput,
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
            onFilterChange({ invoice_number: invoiceInput.trim() || undefined })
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
              onFilterChange({ invoice_number: undefined });
            }}
            disabled={isLoading}
          >
            <FaTimes className="mr-1" /> Clear
          </button>
        )}
      </div>

      {/* Search */}
      <div>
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