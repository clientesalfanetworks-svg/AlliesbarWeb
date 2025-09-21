import React, { type ReactNode } from 'react';

interface InventoryLabelHeaderProps {
  title: string;
  count: number;
  totalCount: number;
  rightContent?: ReactNode;
}

const InventoryLabelHeader: React.FC<InventoryLabelHeaderProps> = ({
  title,
  count,
  totalCount,
  rightContent
}) => {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 p-4 border-b border-gray-200">
      <div>
        <h1 className="text-xl font-bold text-gray-800">{title}</h1>
        <p className="text-sm text-gray-500">
          Showing {count} of {totalCount} labels
        </p>
      </div>

      {rightContent && <div>{rightContent}</div>}
    </div>
  );
};

export default InventoryLabelHeader;
