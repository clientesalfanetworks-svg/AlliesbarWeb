import React from 'react';
import { FaFilePdf } from 'react-icons/fa';
import type { LabelInventory } from '@/core/models/labelInventory';
import { inventoryLabelExportService } from '@/services/export/inventoryLabelExportService';

interface ExportInventoryLabelsButtonProps {
  labels: LabelInventory[];
  isLoading: boolean;
}

const ExportInventoryLabelsButton: React.FC<ExportInventoryLabelsButtonProps> = ({ 
  labels,
  isLoading
}) => {
  const handleExport = () => {
    if (labels.length === 0 || isLoading) return;
    inventoryLabelExportService.downloadLabelsPdf(labels);
  };

  const disabled = isLoading || labels.length === 0;

  return (
    <button
      className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${disabled ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-green-600 text-white hover:bg-green-700'}`}
      onClick={handleExport}
      title="Download Inventory Labels PDF"
      disabled={disabled}
    >
      <FaFilePdf className="mr-1.5 h-3.5 w-3.5" />
      <span className="hidden sm:inline">Export Labels</span>
    </button>
  );
};

export default ExportInventoryLabelsButton;
