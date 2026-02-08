import React from "react";
import { useReportExport, ReportType } from "@/hooks/export/useReportsExports";
import Loader from "@/components/ui/Loader";
import { useUser } from "@/hooks/useUser";
import {
  ReportTypeSelector,
  ReportFilters,
  ExportFormatSelector,
  ReportSummary,
  ReportPreview,
} from "@/components/exports";
import { ClientsPreview } from "@/components/exports/preview/ClientsPreview";
import { CatalogPreview } from "@/components/exports/preview/CatalogPreview";
import { PqrPreview } from "@/components/exports/preview/PqrPreview";
import { PointSalePreview } from "@/components/exports/preview/PointSalePreview";
import { useStations } from "@/context/StationContext";
import { EventPreview } from "@/components/exports/preview/EventPreview";
import { Outletpreview } from "@/components/exports/preview/Outletpreview";
import { UsagePreview } from "@/components/exports/preview/UsagePreview";
import { InventoryFlowPreview } from "@/components/exports/preview/InventoryFlowPreview";
import { PhysicalInventoryPreview } from "@/components/exports/preview/PhysicalInventoryPreview";

const LabelsExportPage: React.FC = () => {
  const { user } = useUser();
  const isSuperAdmin = user?.isSuperAdmin;

  const {
    loading,
    isExporting,
    error,
    inventories,
    pagination,
    selectedReport,
    setSelectedReport,
    exportFormat,
    setExportFormat,
    reportGroupType,
    setReportGroupType,
    sortDescending,
    setSortDescending,
    showGroupOption,
    dateRange,
    handleDateRangeChange,
    handleFilterChange,
    handleExport,
    currentFilters,
    getDateRangeLabel,
  } = useReportExport();

  const { stations, fetchStations } = useStations();

  React.useEffect(() => {
    fetchStations();
  }, []);

  if (loading && inventories.length === 0) {
    return <Loader />;
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-2 sm:p-4 w-full">
      <header className="mb-2 sm:mb-4">
        <h1 className="text-lg sm:text-xl font-bold text-gray-800 mb-1">
          Export Reports
        </h1>
        <p className="text-xs sm:text-sm text-gray-500">
          {isSuperAdmin
            ? "Generate administrative reports for clients, PQR, and catalog management."
            : "Generate inventory reports for tracking bottles and costs."}
        </p>
      </header>

      <div className="w-full overflow-x-auto">
        <div className="flex flex-col gap-4 mb-4 sm:mb-6 lg:grid lg:grid-cols-3 lg:gap-6 min-w-[320px]">
          <div className="flex flex-col gap-4 lg:col-span-2 w-full">
            <ReportTypeSelector
              selectedReport={selectedReport}
              onReportChange={setSelectedReport}
              isLoading={loading}
              isSuperAdmin={isSuperAdmin}
              userClientId={user?.clientId}
            />

            <ReportFilters
              reportType={selectedReport}
              currentFilters={currentFilters}
              dateRange={dateRange}
              onFilterChange={handleFilterChange}
              onDateRangeChange={handleDateRangeChange}
              isLoading={loading}
              isSuperAdmin={isSuperAdmin}
              userClientId={user?.clientId}
              stations={stations}
            />

            <ExportFormatSelector
              exportFormat={exportFormat}
              onFormatChange={setExportFormat}
              reportGroupType={reportGroupType}
              onReportGroupTypeChange={setReportGroupType}
              showGroupOption={showGroupOption}
            />

            {/* Sort Order Toggle */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <label className="text-sm font-medium text-gray-700">
                    Sort Order
                  </label>
                  <span className="text-xs text-gray-500">
                    ({sortDescending ? "Descending" : "Ascending"})
                  </span>
                </div>
                <button
                  onClick={() => setSortDescending(!sortDescending)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 ${
                    sortDescending ? "bg-amber-500" : "bg-gray-300"
                  }`}
                  disabled={loading}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      sortDescending ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
              <p className="mt-2 text-xs text-gray-500">
                {sortDescending
                  ? "Items are sorted from newest to oldest (Z-A)"
                  : "Items are sorted from oldest to newest (A-Z)"}
              </p>
            </div>
          </div>

          <div className="lg:col-span-1 w-full">
            <ReportSummary
              selectedReport={selectedReport}
              exportFormat={exportFormat}
              reportGroupType={reportGroupType}
              setReportGroupType={setReportGroupType}
              showGroupOption={showGroupOption}
              itemCount={inventories.length}
              totalItems={pagination.totalItems}
              dateRangeLabel={getDateRangeLabel()}
              onExport={handleExport}
              isLoading={loading}
              isExporting={isExporting}
              error={error}
            />
          </div>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        {selectedReport === ReportType.CLIENT ? (
          <ClientsPreview items={inventories} />
        ) : selectedReport === ReportType.CATALOG ? (
          <CatalogPreview items={inventories} />
        ) : selectedReport === ReportType.PQR ? (
          <PqrPreview items={inventories} />
        ) : selectedReport === ReportType.POINTSALE ? (
          <PointSalePreview items={inventories} />
        ) : selectedReport === ReportType.EVENT ? (
          <EventPreview items={inventories} />
        ) : selectedReport === ReportType.OUTLET ? (
          <Outletpreview items={inventories} />
        ) : selectedReport === ReportType.USAGE ? (
          <UsagePreview items={inventories} />
        ) : selectedReport === ReportType.INVENTORY_FLOW ? (
          <InventoryFlowPreview items={inventories} stations={stations} />
        ) : selectedReport === ReportType.PHYSICAL_INVENTORY ? (
          <PhysicalInventoryPreview items={inventories} />
        ) : (
          <ReportPreview
            inventories={inventories}
            selectedReport={selectedReport}
            reportGroupType={reportGroupType}
          />
        )}
      </div>
    </div>
  );
};

export default LabelsExportPage;
