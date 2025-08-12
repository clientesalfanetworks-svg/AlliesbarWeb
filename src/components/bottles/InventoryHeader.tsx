import { FaWineBottle, FaPlus } from 'react-icons/fa';
import React, { type Dispatch, type SetStateAction } from 'react';
import ViewMode from '../ui/viewMode';
import type { ViewType } from '@/lib/constants/ui';

interface InventoryHeaderProps {
  onAddBottle: () => void;
  toggleViewMode: Dispatch<SetStateAction<ViewType>>
  viewType: ViewType;
}

const InventoryHeader: React.FC<InventoryHeaderProps> = ({ onAddBottle, toggleViewMode, viewType
}) => (
  <div className="border-b border-gray-200">
    <div className="p-4 flex flex-col sm:flex-row justify-between items-center">
      <div className="flex items-center gap-3 mb-3 sm:mb-0">
        <FaWineBottle className="text-2xl text-[#092360]" />
        <div>
          <h1 className="text-xl font-bold text-navy-700">Bottle Inventory</h1>
          <p className="text-sm text-secondary">Manage and track your alcohol inventory</p>
        </div>
      </div>
      <div className="flex items-center space-x-2">
         <ViewMode
          setViewType={toggleViewMode}
          viewType={viewType}
        />
        <button
          className="bg-navy-700 text-white px-4 py-2 rounded-md font-medium shadow-sm flex items-center gap-2 hover:bg-navy-800 cursor-pointer transition-all"
          onClick={onAddBottle}
        >
          <FaPlus /> Add Bottle
        </button>
        {/* Future: Export button here */}
        {/* <button className="bg-amber-400 text-black px-4 py-2 rounded-md font-medium shadow-sm opacity-50 cursor-not-allowed" disabled>Export</button> */}
       
      </div>
    </div>
  </div>
);

export default InventoryHeader;
