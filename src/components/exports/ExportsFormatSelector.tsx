import React from 'react';
import { FaFileDownload } from 'react-icons/fa';
import type { ExportFormat } from '@/hooks/useReportsExports';

interface ExportFormatSelectorProps {
  exportFormat: ExportFormat;
  onFormatChange: (format: ExportFormat) => void;
}

export const ExportFormatSelector: React.FC<ExportFormatSelectorProps> = ({ 
  exportFormat, 
  onFormatChange 
}) => {
  return (
    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 w-full min-w-0">
      <h2 className="text-lg font-medium text-gray-700 mb-4">Export Format</h2>

      <div className="flex flex-col sm:flex-row gap-4 w-full min-w-0">
        <button
          type="button"
          className={`w-full sm:flex-1 flex items-center justify-center px-4 py-3 rounded-lg ${
            exportFormat === "pdf"
              ? "bg-accent text-white"
              : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
          }`}
          onClick={() => onFormatChange("pdf")}
        >
          <FaFileDownload className="mr-2" />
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
          <FaFileDownload className="mr-2" />
          Export as Excel
        </button>
      </div>
    </div>
  );
};