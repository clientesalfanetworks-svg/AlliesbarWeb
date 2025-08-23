import React from 'react';

interface BottleLabelHeaderProps {
  filteredCount: number;
  totalCount: number;
}

const BottleLabelHeader: React.FC<BottleLabelHeaderProps> = ({
  filteredCount,
  totalCount,
}) => {
  return (
    <div className="p-4">
      <h1 className="text-xl font-bold text-gray-800">Bottle Labels</h1>
      <p className="text-sm text-gray-500">
        Showing {filteredCount} of {totalCount} labels
      </p>
    </div>
  );
};

export default BottleLabelHeader;