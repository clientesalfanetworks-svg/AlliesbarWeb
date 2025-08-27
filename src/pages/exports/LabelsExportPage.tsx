import React from 'react';
import { useReportExport } from '@/hooks/useReportsExports';
import Loader from '@/components/ui/Loader';
import {
  ReportTypeSelector,
  ReportFilters,
  ExportFormatSelector,
  ReportSummary,
  ReportPreview
} from '@/components/exports';

const LabelsExportPage: React.FC = () => {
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
    dateRange,
    handleDateRangeChange,
    handleFilterChange,
    handleExport,
    currentFilters,
    getDateRangeLabel
  } = useReportExport();

  if (loading && inventories.length === 0) {
    return <Loader />;
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-2 sm:p-4 w-full">
      <header className="mb-2 sm:mb-4">
        <h1 className="text-lg sm:text-xl font-bold text-gray-800 mb-1">
          Export Inventory Reports
        </h1>
        <p className="text-xs sm:text-sm text-gray-500">
          Generate inventory reports for tracking bottles and costs.
        </p>
      </header>

      <div className="w-full overflow-x-auto">
        <div className="flex flex-col gap-4 mb-4 sm:mb-6 lg:grid lg:grid-cols-3 lg:gap-6 min-w-[320px]">
          <div className="flex flex-col gap-4 lg:col-span-2 w-full">
            <ReportTypeSelector 
              selectedReport={selectedReport}
              onReportChange={setSelectedReport}
              isLoading={loading}
            />

            <ReportFilters
              reportType={selectedReport}
              currentFilters={currentFilters}
              dateRange={dateRange}
              onFilterChange={handleFilterChange}
              onDateRangeChange={handleDateRangeChange}
              isLoading={loading}
            />

            <ExportFormatSelector
              exportFormat={exportFormat}
              onFormatChange={setExportFormat}
            />
          </div>

          <div className="lg:col-span-1 w-full">
            <ReportSummary
              selectedReport={selectedReport}
              exportFormat={exportFormat}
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
        <ReportPreview
          inventories={inventories}
          selectedReport={selectedReport}
        />
      </div>
    </div>
  );
};

export default LabelsExportPage;