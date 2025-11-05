import React from 'react';
import { FaFilePdf, FaFileExcel, FaListAlt, FaLayerGroup } from 'react-icons/fa';
import type { ExportFormat, ReportGroupType } from '@/hooks/export/useReportsExports';

interface ExportFormatSelectorProps {
  exportFormat: ExportFormat;
  onFormatChange: (format: ExportFormat) => void;
  reportGroupType?: ReportGroupType;
  onReportGroupTypeChange?: (type: ReportGroupType) => void;
  showGroupOption?: boolean;
}

export const ExportFormatSelector: React.FC<ExportFormatSelectorProps> = ({ 
  exportFormat, 
  onFormatChange,
  reportGroupType = "general",
  onReportGroupTypeChange,
  showGroupOption = false
}) => {
  return (
    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 w-full min-w-0">
      <h2 className="text-lg font-medium text-gray-700 mb-4">Export Format</h2>

      <div className="flex flex-col sm:flex-row gap-4 w-full min-w-0 mb-3">
        <button
          type="button"
          className={`w-full sm:flex-1 flex items-center justify-center px-4 py-3 rounded-lg ${
            exportFormat === "pdf"
              ? "bg-accent text-white"
              : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
          }`}
          onClick={() => onFormatChange("pdf")}
        >
          <FaFilePdf className="mr-2" />
          Export as PDF
        </button>

        <button
          type="button"
          className={`w-full sm:flex-1 flex items-center justify-center px-4 py-3 rounded-lg ${
            exportFormat === "excel"
              ? "bg-accent text-white"
              : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
          }`}
          onClick={() => onFormatChange("excel")}
        >
          <FaFileExcel className="mr-2" />
          Export as Excel
        </button>
      </div>

      {/* Removed "exportFormat === pdf" condition to enable grouping for both formats */}
      {showGroupOption && onReportGroupTypeChange && (
        <div>
          <p className="text-sm text-gray-600 font-medium mb-2">Report Organization:</p>
          <div className="flex gap-2">
            <button
              type="button"
              className={`flex-1 flex items-center justify-center text-xs px-3 py-2 rounded-lg ${
                reportGroupType === "general"
                  ? "bg-accent text-white"
                  : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
              onClick={() => onReportGroupTypeChange("general")}
            >
              <FaListAlt className="mr-2" />
              Detailed
            </button>

            <button
              type="button"
              className={`flex-1 flex items-center justify-center text-xs px-3 py-2 rounded-lg ${
                reportGroupType === "grouped"
                  ? "bg-accent text-white"
                  : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
              onClick={() => onReportGroupTypeChange("grouped")}
            >
              <FaLayerGroup className="mr-2" />
              Grouped by Date
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            {reportGroupType === "general" 
              ? 'Shows all items individually as a flat list' 
              : `Groups items by date in ${exportFormat.toUpperCase()} format for better organization`}
          </p>
        </div>
      )}
    </div>
  );
};