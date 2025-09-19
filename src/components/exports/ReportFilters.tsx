import React from 'react';
import { FaTimes } from 'react-icons/fa';
import { ReportType } from '@/hooks/useReportsExports';

interface ReportFiltersProps {
  reportType: ReportType;
  currentFilters: any;
  dateRange: { start?: Date; end?: Date };
  onFilterChange: (filterUpdates: any) => void;
  onDateRangeChange: (start?: Date, end?: Date) => void;
  isLoading: boolean;
  isSuperAdmin?: boolean;
  userClientId?: string | number | null;
}

export const ReportFilters: React.FC<ReportFiltersProps> = ({
  reportType,
  currentFilters,
  dateRange,
  onFilterChange,
  onDateRangeChange,
  isLoading,
  isSuperAdmin = false,
  userClientId = null,
}) => {
  const [invoiceInput, setInvoiceInput] = React.useState<string>(currentFilters?.invoice_number || "");
  const [searchInput, setSearchInput] = React.useState<string>(currentFilters?.search || "");

  // Keep local inputs in sync if currentFilters updates externally
  React.useEffect(() => {
    setInvoiceInput(currentFilters?.invoice_number || "");
  }, [currentFilters?.invoice_number]);

  React.useEffect(() => {
    setSearchInput(currentFilters?.search || "");
  }, [currentFilters?.search]);

  const renderInventoryFilters = () => (
    <div className="space-y-4">
      {/* Status filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
        <select
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          value={currentFilters.status || ""}
          onChange={(e) => onFilterChange({ status: e.target.value || undefined })}
          disabled={isLoading}
        >
          <option value="">All Statuses</option>
          <option value="NEW">New</option>
          <option value="COURTESY">Courtesy</option>
          <option value="CHECK_IN">Checked In</option>
          <option value="CHECK_OUT">Checked Out</option>
          <option value="BROKEN">Broken</option>
        </select>
      </div>

      {/* Search filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
        <input
          type="text"
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          placeholder="Search by bottle name, brand..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === 'Enter') {
              onFilterChange({ search: searchInput.trim() || undefined });
            }
          }}
          disabled={isLoading}
        />
      </div>

      {/* Search button */}
      <div className="flex gap-2">
        <button
          className="bg-accent text-white px-4 py-2 rounded-lg text-sm disabled:opacity-70"
          onClick={() => onFilterChange({ search: searchInput.trim() || undefined })}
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

  const renderInvoiceFilters = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Invoice Number</label>
        <div className="flex gap-2">
          <input
            type="text"
            className="flex-1 bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
            placeholder="Enter invoice number (e.g. F12345)"
            value={invoiceInput}
            onChange={(e) => setInvoiceInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                onFilterChange({ invoice_number: invoiceInput.trim() || undefined });
              }
            }}
            disabled={isLoading}
          />
          <button
            className="bg-accent text-white px-3 py-2 rounded-lg text-sm disabled:opacity-70"
            onClick={() => onFilterChange({ invoice_number: invoiceInput.trim() || undefined })}
            disabled={isLoading || invoiceInput.trim() === ""}
          >
            Search
          </button>
          <button
            className="flex items-center px-3 py-2 text-sm text-gray-600 hover:text-gray-800"
            onClick={() => {
              setInvoiceInput("");
              onFilterChange({ invoice_number: undefined });
            }}
            disabled={isLoading}
          >
            <FaTimes />
          </button>
        </div>
      </div>
    </div>
  );

  const renderDateRangeFilters = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full min-w-0">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
          <input
            type="date"
            className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
            value={dateRange.start ? dateRange.start.toISOString().split("T")[0] : ""}
            onChange={(e) => {
              const date = e.target.value ? new Date(e.target.value) : undefined;
              onDateRangeChange(date, dateRange.end);
            }}
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
          <input
            type="date"
            className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
            value={dateRange.end ? dateRange.end.toISOString().split("T")[0] : ""}
            onChange={(e) => {
              const date = e.target.value ? new Date(e.target.value) : undefined;
              onDateRangeChange(dateRange.start, date);
            }}
            min={dateRange.start ? dateRange.start.toISOString().split("T")[0] : ""}
            disabled={isLoading}
          />
        </div>
      </div>

      {(dateRange.start || dateRange.end) && (
        <button
          className="flex items-center text-sm text-accent hover:text-accent-dark"
          onClick={() => onDateRangeChange(undefined, undefined)}
          disabled={isLoading}
        >
          <FaTimes className="mr-1" /> Clear dates
        </button>
      )}
    </div>
  );

  const renderClientFilters = () => (
    <div className="space-y-4">
      {/* Client search */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Search Clients</label>
        <input
          type="text"
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          placeholder="Search by client name, email..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === 'Enter') {
              onFilterChange({ search: searchInput.trim() || undefined });
            }
          }}
          disabled={isLoading}
        />
      </div>

      {/* Search button */}
      <div className="flex gap-2">
        <button
          className="bg-accent text-white px-4 py-2 rounded-lg text-sm disabled:opacity-70"
          onClick={() => onFilterChange({ search: searchInput.trim() || undefined })}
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

  const renderPqrFilters = () => (
    <div className="space-y-4">
      {/* PQR Type filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">PQR Type</label>
        <select
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          value={currentFilters.type || ""}
          onChange={(e) => onFilterChange({ type: e.target.value || undefined })}
          disabled={isLoading}
        >
          <option value="">All Types</option>
          <option value="PETICION">Petition</option>
          <option value="QUEJA">Complaint</option>
          <option value="RECLAMO">Claim</option>
        </select>
      </div>

      {/* Status filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
        <select
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          value={currentFilters.status || ""}
          onChange={(e) => onFilterChange({ status: e.target.value || undefined })}
          disabled={isLoading}
        >
          <option value="">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      {/* Search filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
        <input
          type="text"
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          placeholder="Search by subject, description..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === 'Enter') {
              onFilterChange({ search: searchInput.trim() || undefined });
            }
          }}
          disabled={isLoading}
        />
      </div>

      {/* Search button */}
      <div className="flex gap-2">
        <button
          className="bg-accent text-white px-4 py-2 rounded-lg text-sm disabled:opacity-70"
          onClick={() => onFilterChange({ search: searchInput.trim() || undefined })}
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

  const renderCatalogFilters = () => (
    <div className="space-y-4">
      {/* Category filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
        <select
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          value={currentFilters.category || ""}
          onChange={(e) => onFilterChange({ category: e.target.value || undefined })}
          disabled={isLoading}
        >
          <option value="">All Categories</option>
          <option value="WHISKY">Whisky</option>
          <option value="VODKA">Vodka</option>
          <option value="RUM">Rum</option>
          <option value="TEQUILA">Tequila</option>
          <option value="GIN">Gin</option>
          <option value="BRANDY">Brandy</option>
          <option value="LIQUEUR">Liqueur</option>
          <option value="WINE">Wine</option>
          <option value="BEER">Beer</option>
          <option value="OTHER">Other</option>
        </select>
      </div>

      {/* Brand search */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
        <input
          type="text"
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          placeholder="Search by bottle name, brand..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === 'Enter') {
              onFilterChange({ search: searchInput.trim() || undefined });
            }
          }}
          disabled={isLoading}
        />
      </div>

      {/* Search button */}
      <div className="flex gap-2">
        <button
          className="bg-accent text-white px-4 py-2 rounded-lg text-sm disabled:opacity-70"
          onClick={() => onFilterChange({ search: searchInput.trim() || undefined })}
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

  const getFilterContent = () => {
    switch (reportType) {
      case ReportType.INVENTORY:
        return renderInventoryFilters();
      case ReportType.INVOICE:
        return renderInvoiceFilters();
      case ReportType.INCOMING:
        return renderDateRangeFilters();
      case ReportType.CLIENT:
        return renderClientFilters();
      case ReportType.PQR:
        return renderPqrFilters();
      case ReportType.CATALOG:
        return renderCatalogFilters();
      default:
        return <div className="text-gray-500 text-sm">No filters available for this report type.</div>;
    }
  };

  return (
    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-4 w-full min-w-0">
      <h2 className="text-lg font-medium text-gray-700 mb-4">Report Filters</h2>
      {getFilterContent()}
    </div>
  );
};