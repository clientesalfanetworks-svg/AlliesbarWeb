// filepath: /home/andresdev/utils/repos/AlliesBar/AlliesBarWeb/src/components/labels/ExportLabelsButton.tsx
import React from 'react';
import { FaFileDownload } from 'react-icons/fa';
import type { BottleLabel } from '@/core/models/labelBottle';
import { labelExportService } from '@/services/labelExportService';
import { Link } from 'react-router-dom';

interface ExportLabelsButtonProps {
  labels: BottleLabel[];
  isLoading: boolean;
}

const ExportLabelsButton: React.FC<ExportLabelsButtonProps> = ({ 
  labels,
  isLoading
}) => {
  const handleExport = () => {
    if (labels.length === 0 || isLoading) return;
    
    // Use the export service to print the labels
    labelExportService.printLabels(labels);
  };

  return (
    <div className="flex items-center space-x-1">
      <button
        className={`
          flex items-center px-3 py-1.5 rounded-l-md text-sm font-medium transition-all duration-200
          ${isLoading || labels.length === 0
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-green-600 text-white hover:bg-green-700'
          }
        `}
        onClick={handleExport}
        title="Export Labels"
        disabled={isLoading || labels.length === 0}
      >
        <FaFileDownload className="mr-1.5 h-3.5 w-3.5" />
        <span className="hidden sm:inline">Export Labels</span>
      </button>
      
      {/* Link to advanced export page */}
      <Link
        to="/exports"
        className={`
          px-2 py-1.5 rounded-r-md text-sm transition-all duration-200 border-l
          ${isLoading
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200'
            : 'bg-green-700 text-white hover:bg-green-800 border-green-800'
          }
        `}
        title="Advanced Export Options"
      >
        <span>⋯</span>
      </Link>
    </div>
  );
};

export default ExportLabelsButton;
