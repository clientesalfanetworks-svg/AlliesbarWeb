import React from 'react';
import type { ViewType } from '@/hooks/useInventoryLabelManager';
import { FaTable, FaThLarge } from 'react-icons/fa';

interface InventoryLabelHeaderProps {
  viewType: ViewType;
  setViewType: (type: ViewType) => void;
  filteredCount: number;
  totalCount: number;
}

const InventoryLabelHeader: React.FC<InventoryLabelHeaderProps> = ({ 
  viewType, 
  setViewType, 
  filteredCount, 
  totalCount 
}) => {
  return (
    <div className="flex justify-between items-center p-4 border-b border-gray-200 gap-2">
      <div>
        <h1 className="text-xl font-bold text-gray-800">Inventory Labels</h1>
        <p className="text-sm text-gray-500">
          Showing {filteredCount} of {totalCount} labels
        </p>
      </div>
      <div className="flex space-x-2">
        <button
          onClick={() => setViewType('grid')}
          className={`p-2 rounded-md ${
            viewType === 'grid' 
              ? 'bg-accent text-white' 
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
          title="Grid view"
        >
          <FaThLarge />
        </button>
        <button
          onClick={() => setViewType('table')}
          className={`p-2 rounded-md ${
            viewType === 'table' 
              ? 'bg-accent text-white' 
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
          title="Table view"
        >
          <FaTable />
        </button>
      </div>
    </div>
  );
};

export default InventoryLabelHeader;
