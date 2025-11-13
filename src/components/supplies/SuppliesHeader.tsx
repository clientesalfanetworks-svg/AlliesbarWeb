import React from "react";

interface SuppliesHeaderProps {
  filteredCount: number;
  totalCount: number;
}

const SuppliesHeader: React.FC<SuppliesHeaderProps> = ({ filteredCount, totalCount }) => {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800">Supplies</h1>
      <p className="text-sm text-gray-500 mt-1">
        {filteredCount === totalCount
          ? `Showing all ${totalCount} supplies`
          : `Showing ${filteredCount} of ${totalCount} supplies`}
      </p>
    </div>
  );
};

export default SuppliesHeader;