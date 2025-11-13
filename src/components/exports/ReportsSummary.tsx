import React from "react";
import {
  FaFileDownload,
  FaSyncAlt,
  FaLayerGroup,
  FaListAlt,
} from "react-icons/fa";
import {
  ReportType,
  type ExportFormat,
  type ReportGroupType,
} from "@/hooks/export/useReportsExports";

interface ReportSummaryProps {
  selectedReport: ReportType;
  exportFormat: ExportFormat;
  reportGroupType?: ReportGroupType;
  setReportGroupType?: (type: ReportGroupType) => void;
  showGroupOption?: boolean;
  itemCount: number;
  totalItems: number;
  dateRangeLabel?: string;
  onExport: () => void;
  isLoading: boolean;
  isExporting: boolean;
  error: string | null;
  onRefresh?: () => void; // opcional: forzar recarga (útil para superadmin)
}

export const ReportSummary: React.FC<ReportSummaryProps> = ({
  selectedReport,
  exportFormat,
  reportGroupType = "general",
  setReportGroupType,
  showGroupOption = false,
  itemCount,
  totalItems,
  dateRangeLabel,
  onExport,
  isLoading,
  isExporting,
  error,
  onRefresh,
}) => {
  const getReportLabel = (r: ReportType) => {
    switch (r) {
      case ReportType.INVENTORY:
        return "General Inventory";
      case ReportType.INCOMING:
        return "Incoming Bottles";
      case ReportType.INVOICE:
        return "Invoice Report";
      case ReportType.CLIENT:
        return "Client Report";
      case ReportType.PQR:
        return "Registration Request Report";
      case ReportType.CATALOG:
        return "Catalog Report";
      case ReportType.POINTSALE:
        return "Point Sale Report";
      case ReportType.EVENT:
        return "Event Report";
      case ReportType.OUTLET:
        return "Outlet Report";
      default:
        return "Report";
    }
  };

  const showRefresh =
    !!onRefresh && !isLoading && itemCount > 0 && itemCount < totalItems;

  return (
    <div className="bg-gray-50 p-2 sm:p-4 rounded-lg border border-gray-200 h-full flex flex-col w-full min-w-0">
      <h2 className="text-lg font-medium text-gray-700 mb-4">Report Summary</h2>

      <div className="flex-grow space-y-4">
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500 mb-2">
            Selected Report
          </h3>
          <p className="text-lg font-bold text-gray-800">
            {getReportLabel(selectedReport)}
          </p>
        </div>

        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500 mb-2">
            Items to Export
          </h3>
          <p className="text-2xl font-bold text-gray-800">
            {itemCount}{" "}
            <span className="text-sm text-gray-500 font-normal">
              of {totalItems}
            </span>
          </p>

          {showRefresh && (
            <div className="mt-2">
              <button
                type="button"
                className="text-xs inline-flex items-center px-2 py-1 rounded bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
                onClick={onRefresh}
              >
                <FaSyncAlt className="mr-2" />
                Force reload ({itemCount}/{totalItems})
              </button>
            </div>
          )}
        </div>

        {selectedReport === ReportType.INCOMING && dateRangeLabel && (
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <h3 className="text-sm font-medium text-gray-500 mb-2">
              Date Range
            </h3>
            <p className="text-gray-800">{dateRangeLabel}</p>
          </div>
        )}

        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500 mb-2">
            Export Format
          </h3>
          <p className="text-gray-800 flex items-center">
            <FaFileDownload className="mr-2 text-accent" />
            {exportFormat === "pdf" ? "PDF Document" : "Excel Spreadsheet"}
          </p>
        </div>

        {/* Opción de agrupamiento para PDF y Excel (eliminada restricción a PDF) */}
        {showGroupOption && setReportGroupType && (
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <h3 className="text-sm font-medium text-gray-500 mb-2">
              Report View
            </h3>

            <div className="flex gap-2 mt-2">
              <button
                type="button"
                className={`flex items-center text-xs px-3 py-2 rounded-md ${
                  reportGroupType === "general"
                    ? "bg-accent text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
                onClick={() => setReportGroupType("general")}
              >
                <FaListAlt className="mr-2" />
                Detailed
              </button>

              <button
                type="button"
                className={`flex items-center text-xs px-3 py-2 rounded-md ${
                  reportGroupType === "grouped"
                    ? "bg-accent text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
                onClick={() => setReportGroupType("grouped")}
              >
                <FaLayerGroup className="mr-2" />
                Grouped
              </button>
            </div>

            <p className="text-xs text-gray-500 mt-2">
              {reportGroupType === "general"
                ? "Show all items individually"
                : `Group items by date in ${exportFormat.toUpperCase()}`}
            </p>
          </div>
        )}
      </div>

      <div className="mt-4">
        <button
          type="button"
          className={`w-full flex items-center justify-center px-4 py-3 rounded-lg text-white font-medium ${
            isLoading || isExporting || itemCount === 0
              ? "bg-gray-300 cursor-not-allowed"
              : "bg-accent hover:bg-accent-dark"
          }`}
          onClick={onExport}
          disabled={isLoading || isExporting || itemCount === 0}
        >
          {isExporting ? (
            <>
              <FaFileDownload className="animate-pulse mr-2" />
              Exporting...
            </>
          ) : (
            <>
              <FaFileDownload className="mr-2" />
              Export{" "}
              {showGroupOption && reportGroupType === "grouped"
                ? "Grouped"
                : ""}{" "}
              Report
            </>
          )}
        </button>

        {itemCount === 0 && !isLoading && (
          <p className="text-xs text-center text-red-500 mt-2">
            No data available to export.
          </p>
        )}

        {error && (
          <p className="text-xs text-center text-red-500 mt-2">{error}</p>
        )}
      </div>
    </div>
  );
};
