import React from "react";

interface PointSaleHeaderProps {
  filteredCount: number;
  totalCount: number;
}

const PointSaleHeader: React.FC<PointSaleHeaderProps> = ({ filteredCount, totalCount }) => {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800">Sale</h1>
      <p className="text-sm text-gray-500 mt-1">
        {filteredCount === totalCount
          ? `Showing all ${totalCount} Sale`
          : `Showing ${filteredCount} of ${totalCount} Sale`}
      </p>
    </div>
  );
};

export default PointSaleHeader;