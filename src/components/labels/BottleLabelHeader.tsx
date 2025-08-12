import React from 'react';
import ViewMode from '../ui/viewMode';
import type { ViewType } from '@/lib/constants/ui';

interface BottleLabelHeaderProps {
  viewType: ViewType;
  setViewType: (type: ViewType) => void;
  filteredCount: number;
  totalCount: number;
}

const BottleLabelHeader: React.FC<BottleLabelHeaderProps> = ({ 
  viewType, 
  setViewType, 
  filteredCount, 
  totalCount 
}) => {
  return (
    <div className="flex justify-between items-center p-4 border-b border-gray-200 gap-2">
      <div>
        <h1 className="text-xl font-bold text-gray-800">Bottle Labels</h1>
        <p className="text-sm text-gray-500">
          Showing {filteredCount} of {totalCount} labels
        </p>
      </div>
      
     <ViewMode 
        viewType={viewType} 
        setViewType={setViewType} 
      />
    </div>
  );
};

export default BottleLabelHeader;