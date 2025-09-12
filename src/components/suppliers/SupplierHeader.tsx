import React from "react";

interface SupplierHeaderProps {
  filteredCount: number;
  totalCount: number;
}

const SupplierHeader: React.FC<SupplierHeaderProps> = ({ filteredCount, totalCount }) => {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800">Suppliers</h1>
      <p className="text-sm text-gray-500 mt-1">
        {filteredCount === totalCount
          ? `Showing all ${totalCount} suppliers`
          : `Showing ${filteredCount} of ${totalCount} suppliers`}
      </p>
    </div>
  );
};

export default SupplierHeader;