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
}

export const ReportFilters: React.FC<ReportFiltersProps> = ({
  reportType,
  currentFilters,
  dateRange,
  onFilterChange,
  onDateRangeChange,
  isLoading
}) => {
  const [invoiceInput, setInvoiceInput] = React.useState<string>(currentFilters?.invoice_number || "");

  // keep local input in sync if currentFilters updates externally
  React.useEffect(() => {
    setInvoiceInput(currentFilters?.invoice_number || "");
  }, [currentFilters?.invoice_number]);

  return (
    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-4 w-full min-w-0">
      <h2 className="text-lg font-medium text-gray-700 mb-4">Report Filters</h2>

      {reportType === ReportType.INVENTORY ? (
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
              value={currentFilters.search || ""}
              onChange={(e) => onFilterChange({ search: e.target.value || undefined })}
              disabled={isLoading}
            />
          </div>
        </div>
      ) : reportType === ReportType.INVOICE ? (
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
                disabled={isLoading}
              />
              <button
                className="bg-accent text-white px-3 py-2 rounded-lg text-sm disabled:opacity-70"
                onClick={() => onFilterChange({ invoice_number: invoiceInput ? invoiceInput.trim() : undefined })}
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
      ) : (
        // Date range picker for incoming inventory
        <div className="space-y-4">
          {/* Simple date range implementation */}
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

          {/* Clear dates button */}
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
      )}
    </div>
  );
};