import React from 'react';
import { ReportType, type ReportGroupType } from '@/hooks/export/useReportsExports';
import { type Inventory, InventoryStatus } from '@/core/models/inventory';

interface ReportPreviewProps {
  inventories: Inventory[];
  selectedReport: ReportType;
  reportGroupType?: ReportGroupType;
}

export const ReportPreview: React.FC<ReportPreviewProps> = ({ 
  inventories, 
  selectedReport,
  reportGroupType = "general"
}) => {
  return (
    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 w-full min-w-0">
      <h2 className="text-lg font-medium text-gray-700 mb-4">
        Report Preview {reportGroupType === 'grouped' && '(Grouped)'}
      </h2>

      {inventories.length > 0 ? (
        <div className="overflow-x-auto w-full min-w-0">
          <table className="min-w-full bg-white border border-gray-200 text-xs sm:text-sm">
            <thead className="bg-gray-50">
              <tr>
                {selectedReport === ReportType.INVENTORY ? (
                  <>
                    <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Bottle
                    </th>
                    <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Brand
                    </th>
                    <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Cost
                    </th>
                    <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ML
                    </th>
                    <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Location
                    </th>
                  </>
                ) : (
                  <>
                    <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Bottle
                    </th>
                    <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Brand
                    </th>
                    <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Cost
                    </th>
                    <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Arrival Date
                    </th>
                    <th className="px-6 py-3 border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Location
                    </th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {inventories.slice(0, 5).map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  {selectedReport === ReportType.INVENTORY ? (
                    <>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.bottle?.name || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.bottle?.brand || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                          ${
                            item.status === InventoryStatus.CHECK_IN
                              ? "bg-green-100 text-green-800"
                              : item.status === InventoryStatus.CHECK_OUT
                              ? "bg-yellow-100 text-yellow-800"
                              : item.status === InventoryStatus.BROKEN
                              ? "bg-red-100 text-red-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {(item.status as string) === "ABANDONED" ? "DELETED" : item.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        ${item.cost || 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.lastUseML || 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.station?.type || "N/A"}
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {item.bottle?.name || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.bottle?.brand || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        ${item.cost || 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ""}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.station?.type || "N/A"}
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {inventories.length > 5 && (
            <p className="text-center text-sm text-gray-500 mt-3">
              Showing 5 of {inventories.length} items. Export to see all data.
            </p>
          )}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-500">No data available to preview.</p>
        </div>
      )}
    </div>
  );
};