import React from 'react';

interface UsageItem {
  totalBottlesUsed: number;
  bottle: any;
  totalCost: number;
  countNew: number;
  countTransferred: number;
}

interface Props {
  items: UsageItem[];
}

export const UsagePreview: React.FC<Props> = ({ items }) => {
  return (
    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 w-full min-w-0">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">
        Top 10 Most Consumed Bottles
      </h2>

      {items.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white text-sm border-collapse shadow-sm">
            <thead>
              <tr className="bg-slate-800">
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">
                  Rank
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">
                  Quantity
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">
                  Bottle Name
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">
                  Total Cost
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">
                  New
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">
                  Transferred
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr
                  key={idx}
                  className={`
                    ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                    hover:bg-accent/10
                  `}
                >
                  <td className="px-4 py-3 text-sm font-semibold text-gray-800 border-b border-gray-100">
                    #{idx + 1}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-800 border-b border-gray-100">
                    {item.totalBottlesUsed || 0}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-800 border-b border-gray-100">
                    {typeof item.bottle === 'object' && item.bottle !== null && 'name' in item.bottle
                      ? item.bottle.name
                      : typeof item.bottle === 'string'
                        ? item.bottle
                        : 'N/A'}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-800 border-b border-gray-100">
                    ${item.totalCost?.toFixed(2) || '0.00'}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-800 border-b border-gray-100">
                    {item.countNew || 0}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-800 border-b border-gray-100">
                    {item.countTransferred || 0}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {items.length === 10 && (
            <p className="text-center text-sm text-gray-500 mt-3">
              Showing top <span className="font-medium text-gray-700">10</span> most consumed bottles.
            </p>
          )}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-500">No usage data available to preview.</p>
        </div>
      )}
    </div>
  );
};
