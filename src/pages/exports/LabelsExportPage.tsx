import React from 'react';
import { useReportExport, ReportType } from '@/hooks/useReportsExports';
import Loader from '@/components/ui/Loader';
import { useUser } from '@/hooks/useUser';
import {
  ReportTypeSelector,
  ReportFilters,
  ExportFormatSelector,
  ReportSummary,
  ReportPreview
} from '@/components/exports';
import { ClientsPreview } from '@/components/exports/ClientsPreview';
import { CatalogPreview } from '@/components/exports/CatalogPreview';
import { PqrPreview } from '@/components/exports/PqrPreview';
import { PointSalePreview } from '@/components/exports/PointSalePreview';
import { useStations } from "@/context/StationContext";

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
    showGroupOption,
    dateRange,
    handleDateRangeChange,
    handleFilterChange,
    handleExport,
    currentFilters,
    getDateRangeLabel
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
            : "Generate inventory reports for tracking bottles and costs."
          }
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