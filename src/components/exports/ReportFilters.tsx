import React from "react";
import {
  FaTimes,
  FaSearch,
  FaFileAlt,
  FaTag,
  FaInfoCircle,
  FaUser,
  FaCalendarAlt,
  FaTrashAlt,
} from "react-icons/fa";
import { ReportType } from "@/hooks/useReportsExports";
import {
  bottleCategories,
  bottleTypes,
  StatusCount,
} from "@/core/models/bottle";
import { PqrStatus } from "@/core/models/pqr";
import {  PaymentMethodLabels } from "@/core/models/point-sale";
import type { Station } from "@/core/models/station";

interface ReportFiltersProps {
  reportType: ReportType;
  currentFilters: any;
  dateRange: { start?: Date; end?: Date };
  onFilterChange: (filterUpdates: any) => void;
  onDateRangeChange: (start?: Date, end?: Date) => void;
  isLoading: boolean;
  isSuperAdmin?: boolean;
  userClientId?: string | number | null;
  stations: Station[];
}

export const ReportFilters: React.FC<ReportFiltersProps> = ({
  reportType,
  currentFilters,
  dateRange,
  onFilterChange,
  onDateRangeChange,
  isLoading,
  stations,
}) => {
  const [invoiceInput, setInvoiceInput] = React.useState<string>(
    currentFilters?.invoice_number || ""
  );
  const [searchInput, setSearchInput] = React.useState<string>(
    currentFilters?.search || ""
  );

  // Keep local inputs in sync if currentFilters updates externally
  React.useEffect(() => {
    setInvoiceInput(currentFilters?.invoice_number || "");
  }, [currentFilters?.invoice_number]);

  React.useEffect(() => {
    setSearchInput(currentFilters?.search || "");
  }, [currentFilters?.search]);

  // Helper para mostrar label legible para cada filtro
  const getFilterLabel = (key: string, value: any) => {
    if (!value && value !== 0 && value !== false) return null;

    switch (key) {
      case "search":
        return `Search: "${value}"`;
      case "invoice_number":
        return `Invoice: ${value}`;
      case "category":
        return `Category: ${bottleCategories[value] || value}`;
      case "type":
        return `Type: ${bottleTypes[value] || value}`;
      case "statusCount":
        // Agregar etiquetas legibles para el stock status
        switch (value) {
          case StatusCount.IN_STOCK:
            return "Stock Status: In Stock";
          case StatusCount.LOW:
            return "Stock Status: Low Stock";
          case StatusCount.EMPTY:
            return "Stock Status: Empty";
          default:
            return `Stock Status: ${value}`;
        }
      case "status":
        if (reportType === ReportType.PQR) {
          // Safely index PqrStatus using a typed key to avoid 'any' indexing errors
          const statusKey = value as keyof typeof PqrStatus;
          const statusLabel = PqrStatus[statusKey] ?? value;
          return `Status: ${statusLabel}`;
        }
        return `Status: ${value}`;
      default:
        // Convert snake_case to Title Case
        const title = key
          .replace(/_/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());
        return `${title}: ${value}`;
    }
  };

  const clearFilter = (key: string) => {
    onFilterChange({ [key]: undefined });
    // Also clear local state if needed
    if (key === "search") setSearchInput("");
    if (key === "invoice_number") setInvoiceInput("");
  };

  const clearAllFilters = () => {
    // Clear all current filters
    const resetFilters: any = {};
    if (currentFilters) {
      Object.keys(currentFilters).forEach((key) => {
        // Don't clear pagination keys
        if (!["page", "limit", "activatePaginated"].includes(key)) {
          resetFilters[key] = undefined;
        }
      });
    }
    onFilterChange(resetFilters);
    onDateRangeChange(undefined, undefined);
    setSearchInput("");
    setInvoiceInput("");
  };

  const iconForFilter = (key: string) => {
    switch (key) {
      case "search":
        return <FaSearch className="w-3 h-3 text-slate-600" />;
      case "invoice_number":
        return <FaFileAlt className="w-3 h-3 text-slate-600" />;
      case "category":
      case "type":
        return <FaTag className="w-3 h-3 text-slate-600" />;
      case "status":
        return <FaInfoCircle className="w-3 h-3 text-slate-600" />;
      case "client":
      case "clientId":
        return <FaUser className="w-3 h-3 text-slate-600" />;
      case "date":
      case "discharge_date":
      case "discharge_date_end":
        return <FaCalendarAlt className="w-3 h-3 text-slate-600" />;
      default:
        return <FaTag className="w-3 h-3 text-slate-600" />;
    }
  };

  const renderActiveFilters = () => {
    if (!currentFilters) return null;

    const activeFilters = Object.entries(currentFilters).filter(
      ([key, value]) =>
        value !== undefined &&
        value !== null &&
        value !== "" &&
        !["page", "limit", "activatePaginated"].includes(key)
    );

    const hasDateFilter = dateRange.start || dateRange.end;

    if (activeFilters.length === 0 && !hasDateFilter) return null;

    return (
      <div className="mb-4">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          {activeFilters.map(([key, value]) => {
            const label = getFilterLabel(key, value);
            if (!label) return null;
            const Icon = iconForFilter(key);

            return (
              <span
                key={key}
                className="inline-flex items-center bg-slate-100 text-slate-800 text-sm font-medium px-3 py-1 rounded-full shadow-sm"
              >
                <span className="mr-2 -ml-0.5 flex items-center">{Icon}</span>
                <span className="truncate max-w-[12rem]">{label}</span>
                <button
                  onClick={() => clearFilter(key)}
                  disabled={isLoading}
                  aria-label={`Clear ${key}`}
                  className="ml-2 inline-flex items-center justify-center w-6 h-6 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-full transition-colors"
                >
                  <FaTimes className="w-3 h-3" />
                </button>
              </span>
            );
          })}

          {hasDateFilter && (
            <span className="inline-flex items-center bg-emerald-50 text-emerald-800 text-sm font-medium px-3 py-1 rounded-full shadow-sm">
              <FaCalendarAlt className="w-3 h-3 mr-2 text-emerald-600" />
              <span className="truncate max-w-[12rem]">
                {dateRange.start && dateRange.end
                  ? `${dateRange.start.toLocaleDateString()} - ${dateRange.end.toLocaleDateString()}`
                  : dateRange.start
                  ? `From ${dateRange.start.toLocaleDateString()}`
                  : `Until ${dateRange.end?.toLocaleDateString()}`}
              </span>
              <button
                onClick={() => onDateRangeChange(undefined, undefined)}
                disabled={isLoading}
                className="ml-2 inline-flex items-center justify-center w-6 h-6 text-emerald-500 hover:text-emerald-700 hover:bg-emerald-100 rounded-full transition-colors"
              >
                <FaTimes className="w-3 h-3" />
              </button>
            </span>
          )}
        </div>

        {(activeFilters.length > 0 || hasDateFilter) && (
          <button
            onClick={clearAllFilters}
            disabled={isLoading}
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-800 hover:underline transition-colors"
          >
            <FaTrashAlt className="w-4 h-4 mr-2 text-gray-500" /> Clear all
            filters
          </button>
        )}
      </div>
    );
  };

  const renderInventoryFilters = () => (
    <div className="space-y-4">
      {/* Status filter */}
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
          <option value="NEW">New</option>
          <option value="COURTESY">Courtesy</option>
          <option value="CHECK_IN">Checked In</option>
          <option value="CHECK_OUT">Checked Out</option>
          <option value="BROKEN">Broken</option>
        </select>
      </div>

      {/* Stock Status filter - Nuevo filtro */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Stock Status
        </label>
        <select
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          value={currentFilters.statusCount || ""}
          onChange={(e) =>
            onFilterChange({ statusCount: e.target.value || undefined })
          }
          disabled={isLoading}
        >
          <option value="">All Stock Status</option>
          <option value={StatusCount.IN_STOCK}>In Stock</option>
          <option value={StatusCount.LOW}>Low Stock</option>
          <option value={StatusCount.EMPTY}>Empty</option>
        </select>
      </div>

      {/* Category filter - Nuevo filtro agregado */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Category
        </label>
        <select
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          value={currentFilters.category || ""}
          onChange={(e) =>
            onFilterChange({ category: e.target.value || undefined })
          }
          disabled={isLoading}
        >
          <option value="">All Categories</option>
          {Object.entries(bottleCategories).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {/* Search filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Search
        </label>
        <input
          type="text"
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          placeholder="Search by bottle name, brand..."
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

      {/* Search button */}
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

  const renderInvoiceFilters = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Invoice Number
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            className="flex-1 bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
            placeholder="Enter invoice number (e.g. F12345)"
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
          <button
            className="bg-accent text-white px-3 py-2 rounded-lg text-sm disabled:opacity-70"
            onClick={() =>
              onFilterChange({
                invoice_number: invoiceInput.trim() || undefined,
              })
            }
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
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Date
          </label>
          <input
            type="date"
            className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
            value={
              dateRange.start ? dateRange.start.toISOString().split("T")[0] : ""
            }
            onChange={(e) => {
              const date = e.target.value
                ? new Date(e.target.value)
                : undefined;
              onDateRangeChange(date, dateRange.end);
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
            value={
              dateRange.end ? dateRange.end.toISOString().split("T")[0] : ""
            }
            onChange={(e) => {
              const date = e.target.value
                ? new Date(e.target.value)
                : undefined;
              onDateRangeChange(dateRange.start, date);
            }}
            min={
              dateRange.start ? dateRange.start.toISOString().split("T")[0] : ""
            }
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
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Search Clients
        </label>
        <input
          type="text"
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          placeholder="Search by client name, email..."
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

      {/* Search button */}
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

  const renderPqrFilters = () => (
    <div className="space-y-4">
      {/* Status filter */}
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
          <option value="">All Types</option>
          {Object.entries(PqrStatus).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {/* Search filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Search
        </label>
        <input
          type="text"
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          placeholder="Search by subject, description..."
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

      {/* Search button */}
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

  const renderCatalogFilters = () => (
    <div className="space-y-4">
      {/* Category filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Category
        </label>
        <select
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          value={currentFilters.category || ""}
          onChange={(e) =>
            onFilterChange({ category: e.target.value || undefined })
          }
          disabled={isLoading}
        >
          <option value="">All Categories</option>
          {Object.entries(bottleCategories).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {/* Type filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Type
        </label>
        <select
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          value={currentFilters.type || ""}
          onChange={(e) =>
            onFilterChange({ type: e.target.value || undefined })
          }
          disabled={isLoading}
        >
          <option value="">All Types</option>
          {Object.entries(bottleTypes).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {/* Brand search */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Search
        </label>
        <input
          type="text"
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          placeholder="Search by bottle name, brand..."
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

      {/* Search button */}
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

  const renderPointSaleFilters = () => (
    <div className="space-y-4">
      {/* Cliente */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Client
        </label>
        <input
          type="text"
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          placeholder="Search by client name..."
          value={currentFilters.client || ""}
          onChange={(e) =>
            onFilterChange({ client: e.target.value || undefined })
          }
          disabled={isLoading}
        />
      </div>

      {/* Método de pago */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Payment Method
        </label>
        <select
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          value={currentFilters.payment_method || ""}
          onChange={(e) =>
            onFilterChange({ payment_method: e.target.value || undefined })
          }
          disabled={isLoading}
        >
          <option value="">All Methods</option>
          {Object.entries(PaymentMethodLabels).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {/* ¿Incluye impuesto? */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Tax Included
        </label>
        <select
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          value={
            currentFilters.taxPresent === undefined
              ? ""
              : currentFilters.taxPresent
              ? "true"
              : "false"
          }
          onChange={(e) =>
            onFilterChange({
              taxPresent:
                e.target.value === "" ? undefined : e.target.value === "true",
            })
          }
          disabled={isLoading}
        >
          <option value="">All</option>
          <option value="true">With Tax</option>
          <option value="false">No Tax</option>
        </select>
      </div>

      {/* Estación */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Station
        </label>
        <select
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          value={currentFilters.id_station || ""}
          onChange={(e) =>
            onFilterChange({
              id_station: e.target.value ? Number(e.target.value) : undefined,
            })
          }
          disabled={isLoading}
        >
          <option value="">All Stations</option>
          {stations?.map((station) => (
            <option key={station.id} value={station.id}>
              {station.type}
            </option>
          ))}
        </select>
      </div>

      {/* Total mínimo */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Min Total
        </label>
        <input
          type="number"
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          placeholder="Min total"
          value={currentFilters.totalMin ?? ""}
          onChange={(e) =>
            onFilterChange({
              totalMin: e.target.value ? Number(e.target.value) : undefined,
            })
          }
          disabled={isLoading}
          min={0}
        />
      </div>

      {/* Total máximo */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Max Total
        </label>
        <input
          type="number"
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          placeholder="Max total"
          value={currentFilters.totalMax ?? ""}
          onChange={(e) =>
            onFilterChange({
              totalMax: e.target.value ? Number(e.target.value) : undefined,
            })
          }
          disabled={isLoading}
          min={0}
        />
      </div>

      {/* Buscar */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Search
        </label>
        <input
          type="text"
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
          placeholder="Search by client, bottle, cocktail..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === "Enter") {
              onFilterChange({ search: searchInput.trim() || undefined });
            }
          }}
          disabled={isLoading}
        />
        <div className="flex gap-2 mt-2">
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
      case ReportType.POINTSALE: // 👈 AGREGA ESTE CASO
        return renderPointSaleFilters();
      default:
        return (
          <div className="text-gray-500 text-sm">
            No filters available for this report type.
          </div>
        );
    }
  };

  return (
    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-4 w-full min-w-0">
      <h2 className="text-lg font-medium text-gray-700 mb-4">Report Filters</h2>
      {renderActiveFilters()}
      {getFilterContent()}
    </div>
  );
};
