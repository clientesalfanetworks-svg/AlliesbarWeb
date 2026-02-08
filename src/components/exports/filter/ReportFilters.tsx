import React from "react";
import { FaTimes, FaCalendarAlt, FaTrashAlt } from "react-icons/fa";
import { ReportType } from "@/hooks/export/useReportsExports";
import type { Station } from "@/core/models/station";
import { stationService } from "@/services/station";
import { getFilterLabel } from "./utils/filterLabels";
import { iconForFilter } from "./utils/filterIcons";
import { InventoryFilters } from "./filters/InventoryFilters";
import { InvoiceFilters } from "./filters/InvoiceFilters";
import { DateRangeFilters } from "./filters/DateRangeFilters";
import { ClientFilters } from "./filters/ClientFilters";
import { PqrFilters } from "./filters/PqrFilters"; 
import { CatalogFilters } from "./filters/CatalogFilters"; 
import { PointSaleFilters } from "./filters/PointSaleFilters";
import { EventFilters } from "./filters/EventFilters";
import { OutletFilters } from "./filters/OutletFilters";
import { UsageFilters } from "./filters/UsageFilters";
import { InventoryFlowFilters } from "./filters/InventoryFlowFilters";
import { PhysicalInventoryFilters } from "./filters/PhysicalInventoryFilters";

interface ReportFiltersProps {
  reportType: ReportType;
  currentFilters: any;
  dateRange: { start?: Date; end?: Date };
  onFilterChange: (filterUpdates: any) => void;
  onDateRangeChange: (start?: Date, end?: Date) => void;
  isLoading: boolean;
  isSuperAdmin?: boolean;
  userClientId?: string | number | null;
  stations?: Station[];
}

export const ReportFilters: React.FC<ReportFiltersProps> = ({
  reportType,
  currentFilters,
  dateRange,
  onFilterChange,
  onDateRangeChange,
  isLoading,
}) => {
  const [invoiceInput, setInvoiceInput] = React.useState<string>(
    currentFilters?.invoice_number || ""
  );
  const [searchInput, setSearchInput] = React.useState<string>(
    currentFilters?.search || ""
  );
  const [allStations, setAllStations] = React.useState<Station[]>([]);
  
  // ⬅️ AGREGAR ESTOS ESTADOS PARA LAS FECHAS
  const [startDate, setStartDate] = React.useState<string>(
    currentFilters?.start_date || ""
  );
  const [endDate, setEndDate] = React.useState<string>(
    currentFilters?.end_date || ""
  );

  // Cargar todas las estaciones activas para el select
  React.useEffect(() => {
    const loadStations = async () => {
      try {
        const response = await stationService.getStations({
          isActive: true,
          page: 1,
          limit: 1000,
        });
        setAllStations(response.items as Station[]);
      } catch (error) {
        console.error("Error loading stations:", error);
      }
    };
    
    if (reportType === ReportType.OUTLET || reportType === ReportType.POINTSALE || reportType === ReportType.USAGE || reportType === ReportType.INVENTORY_FLOW) {
      loadStations();
    }
  }, [reportType]);

  // Keep local inputs in sync
  React.useEffect(() => {
    setInvoiceInput(currentFilters?.invoice_number || "");
  }, [currentFilters?.invoice_number]);

  React.useEffect(() => {
    setSearchInput(currentFilters?.search || "");
  }, [currentFilters?.search]);

  // ⬅️ AGREGAR ESTOS useEffect PARA SINCRONIZAR LAS FECHAS
  React.useEffect(() => {
    setStartDate(currentFilters?.start_date || "");
  }, [currentFilters?.start_date]);

  React.useEffect(() => {
    setEndDate(currentFilters?.end_date || "");
  }, [currentFilters?.end_date]);

  const clearFilter = (key: string) => {
    onFilterChange({ [key]: undefined });
    if (key === "search") setSearchInput("");
    if (key === "invoice_number") setInvoiceInput("");
    // ⬅️ AGREGAR LIMPIEZA DE FECHAS
    if (key === "start_date") setStartDate("");
    if (key === "end_date") setEndDate("");
  };

  const clearAllFilters = () => {
    const resetFilters: any = {};
    if (currentFilters) {
      Object.keys(currentFilters).forEach((key) => {
        if (!["page", "limit", "activatePaginated"].includes(key)) {
          resetFilters[key] = undefined;
        }
      });
    }
    onFilterChange(resetFilters);
    onDateRangeChange(undefined, undefined);
    setSearchInput("");
    setInvoiceInput("");
    // ⬅️ AGREGAR LIMPIEZA DE FECHAS
    setStartDate("");
    setEndDate("");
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
            const label = getFilterLabel(key, value, reportType);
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
            <FaTrashAlt className="w-4 h-4 mr-2 text-gray-500" /> Clear all filters
          </button>
        )}
      </div>
    );
  };

  const getFilterContent = () => {
    const baseProps = {
      currentFilters,
      onFilterChange,
      isLoading,
      searchInput,
      setSearchInput,
    };

    switch (reportType) {
      case ReportType.INVENTORY:
        return <InventoryFilters {...baseProps} />;
      case ReportType.INVOICE:
        return (
          <InvoiceFilters
            {...baseProps}
            invoiceInput={invoiceInput}
            setInvoiceInput={setInvoiceInput}
            startDate={startDate}
            setStartDate={setStartDate}
            endDate={endDate}
            setEndDate={setEndDate}
          />
        );
      case ReportType.INCOMING:
        return (
          <DateRangeFilters
            {...baseProps}
            dateRange={dateRange}
            onDateRangeChange={onDateRangeChange}
          />
        );
      case ReportType.CLIENT:
        return <ClientFilters {...baseProps} />;
      case ReportType.PQR:
        return <PqrFilters {...baseProps} />;
      case ReportType.CATALOG:
        return <CatalogFilters {...baseProps} />;
      case ReportType.POINTSALE:
        return <PointSaleFilters {...baseProps} stations={allStations} />;
      case ReportType.EVENT:
        return <EventFilters {...baseProps} />;
      case ReportType.OUTLET:
        return <OutletFilters {...baseProps} stations={allStations} />;
      case ReportType.USAGE:
        return (
          <UsageFilters
            {...baseProps}
            startDate={startDate}
            setStartDate={setStartDate}
            endDate={endDate}
            setEndDate={setEndDate}
            stations={allStations}
          />
        );
      case ReportType.INVENTORY_FLOW:
        return (
          <InventoryFlowFilters
            {...baseProps}
            startDate={startDate}
            setStartDate={setStartDate}
            endDate={endDate}
            setEndDate={setEndDate}
            stations={allStations}
          />
        );
      case ReportType.PHYSICAL_INVENTORY:
        return (
          <PhysicalInventoryFilters
            {...baseProps}
            startDate={startDate}
            setStartDate={setStartDate}
            endDate={endDate}
            setEndDate={setEndDate}
          />
        );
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