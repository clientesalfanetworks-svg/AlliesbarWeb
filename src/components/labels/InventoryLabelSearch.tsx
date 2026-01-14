import React, { useState, useEffect } from 'react';
import { FaSearch, FaFilter, FaSortAmountDown, FaSortAmountUpAlt } from 'react-icons/fa';
import { type SortOption } from '@/hooks/useInventoryLabelManager'; // Importar el tipo desde el hook

interface InventoryLabelSearchProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  statusFilter: string;
  setStatusFilter: (status: string) => void;
  invoiceFilter?: string;
  setInvoiceFilter?: (invoice: string) => void;
  statuses: string[];
  sortOption: SortOption;
  setSortOption: (option: SortOption) => void;
}

const InventoryLabelSearch: React.FC<InventoryLabelSearchProps> = ({
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
  invoiceFilter = '',
  setInvoiceFilter,
  statuses,
  sortOption,
  setSortOption,
}) => {
  // Recuperar el estado de showFilters desde localStorage
  const [showFilters, setShowFilters] = useState(() => {
    const saved = localStorage.getItem('inventoryLabelShowFilters');
    return saved === 'true';
  });
  const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm);
  const [localInvoiceFilter, setLocalInvoiceFilter] = useState(invoiceFilter);

  // Guardar el estado de showFilters en localStorage cuando cambie
  useEffect(() => {
    localStorage.setItem('inventoryLabelShowFilters', String(showFilters));
  }, [showFilters]);

  // Sincronizar el valor local con el prop
  useEffect(() => {
    setLocalSearchTerm(searchTerm);
  }, [searchTerm]);

  useEffect(() => {
    setLocalInvoiceFilter(invoiceFilter);
  }, [invoiceFilter]);

  // Implementar debounce para la búsqueda
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearchTerm !== searchTerm) {
        setSearchTerm(localSearchTerm);
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [localSearchTerm, searchTerm, setSearchTerm]);

  // Implementar debounce para filtro de factura
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localInvoiceFilter !== invoiceFilter && setInvoiceFilter) {
        setInvoiceFilter(localInvoiceFilter);
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [localInvoiceFilter, invoiceFilter, setInvoiceFilter]);

  const handleSortChange = (field: 'bottleName' | 'status' | 'salePrice' | 'stationId') => {
    if (sortOption.field === field) {
      setSortOption({
        field: field,
        direction: sortOption.direction === 'asc' ? 'desc' : 'asc'
      });
    } else {
      setSortOption({
        field: field,
        direction: 'asc'
      });
    }
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    // Aplicar el filtro de estado inmediatamente
    setStatusFilter(e.target.value);
  };

  return (
    <div className="space-y-4">
      {/* Main search bar */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <FaSearch className="w-4 h-4 text-gray-500" />
        </div>
        <input
          type="text"
          className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full pl-10 p-2.5"
          placeholder="Search by name, brand, barcode..."
          value={localSearchTerm}
          onChange={(e) => setLocalSearchTerm(e.target.value)}
        />
      </div>
      {/* Filter and sort buttons */}
      <div className="flex flex-wrap gap-2 justify-between">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium bg-gray-100 hover:bg-gray-200 rounded-lg"
        >
          <FaFilter className="text-gray-600" />
          <span>{showFilters ? 'Hide filters' : 'Show filters'}</span>
        </button>
        <div className="flex flex-wrap gap-2">
          <div className="text-sm text-gray-500 self-center mr-1">Sort by:</div>
          {[
            { field: 'bottleName' as const, label: 'Name' },
            { field: 'status' as const, label: 'Status' },
            { field: 'salePrice' as const, label: 'Sale Price' },
            { field: 'stationId' as const, label: 'Station' },
          ].map((option) => (
            <button
              key={option.field}
              onClick={() => handleSortChange(option.field)}
              className={`flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-lg ${
                sortOption.field === option.field 
                  ? 'bg-accent text-white' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <span>{option.label}</span>
              {sortOption.field === option.field && (
                sortOption.direction === 'asc' 
                  ? <FaSortAmountUpAlt /> 
                  : <FaSortAmountDown />
              )}
            </button>
          ))}
        </div>
      </div>
      {/* Additional filters (expandable) */}
      {showFilters && (
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 mt-2">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Status filter */}
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-900">
                Status
              </label>
              <select
                className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
                value={statusFilter}
                onChange={handleStatusChange}
              >
                <option value="">All statuses</option>
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            {/* Invoice Number filter */}
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-900">
                Invoice Number
              </label>
              <input
                type="text"
                className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
                placeholder="Enter invoice number..."
                value={localInvoiceFilter}
                onChange={(e) => setLocalInvoiceFilter(e.target.value)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryLabelSearch;