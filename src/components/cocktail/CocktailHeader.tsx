import React from "react";

interface CocktailHeaderProps {
  filteredCount: number;
  totalCount: number;
}

const CocktailHeader: React.FC<CocktailHeaderProps> = ({ filteredCount, totalCount }) => {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800">Cocktails</h1>
      <p className="text-sm text-gray-500 mt-1">
        {filteredCount === totalCount
          ? `Showing all ${totalCount} cocktails`
          : `Showing ${filteredCount} of ${totalCount} cocktails`}
      </p>
    </div>
  );
};

export default CocktailHeader;