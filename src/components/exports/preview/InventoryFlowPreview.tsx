import React from 'react';
import type { Inventory } from '@/core/models/inventory';
import { InventoryStatus } from '@/core/models/inventory';

interface InventoryFlowData {
  outletName: string;
  outletId: number;
  totalIncoming: number;
  totalEmpty: number;
  totalAvailable: number;
  availableBottles: Inventory[];
}

interface Props { 
  items: Inventory[];
  stations?: any[];
}

export const InventoryFlowPreview: React.FC<Props> = ({ items, stations = [] }) => {
  // Debug logs
  console.log('[InventoryFlowPreview] items:', items);
  console.log('[InventoryFlowPreview] stations:', stations);
  console.log('[InventoryFlowPreview] items length:', items?.length);
  
  // Agrupar datos por outlet/station
  const flowData: InventoryFlowData[] = React.useMemo(() => {
    console.log('[InventoryFlowPreview] Computing flowData...');
    const stationMap = new Map<number, InventoryFlowData>();

    items.forEach((inv) => {
      console.log('[InventoryFlowPreview] Processing inventory:', inv);
      const stationId = inv.id_station;
      if (!stationMap.has(stationId)) {
        const station = stations.find(s => s.id === stationId);
        stationMap.set(stationId, {
          outletName: station?.type || `Station ${stationId}`,
          outletId: stationId,
          totalIncoming: 0,
          totalEmpty: 0,
          totalAvailable: 0,
          availableBottles: [],
        });
      }

      const data = stationMap.get(stationId)!;
      
      // Contar botellas inventariadas (todas las que entraron)
      data.totalIncoming++;
      
      // Contar vacías (status FINISHED o remainingML <= 0)
      if (inv.status === InventoryStatus.FINISHED || inv.remainingML <= 0) {
        data.totalEmpty++;
      } 
      // Contar disponibles (status NEW o CHECK_IN y remainingML > 0)
      else if ((inv.status === InventoryStatus.NEW || inv.status === InventoryStatus.CHECK_IN) && inv.remainingML > 0) {
        data.totalAvailable++;
        data.availableBottles.push(inv);
      }
    });

    return Array.from(stationMap.values()).sort((a, b) => 
      a.outletName.localeCompare(b.outletName)
    );
  }, [items, stations]);

  console.log('[InventoryFlowPreview] flowData computed:', flowData);

  // Calcular totales generales
  const totals = React.useMemo(() => {
    return flowData.reduce(
      (acc, data) => ({
        incoming: acc.incoming + data.totalIncoming,
        empty: acc.empty + data.totalEmpty,
        available: acc.available + data.totalAvailable,
      }),
      { incoming: 0, empty: 0, available: 0 }
    );
  }, [flowData]);

  return (
    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 w-full min-w-0">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Inventory Flow Preview</h2>

      {flowData.length > 0 ? (
        <div className="space-y-6">
          {/* Resumen General */}
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <h3 className="text-md font-semibold text-gray-700 mb-3">Overall Summary</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                <p className="text-xs text-blue-600 font-medium mb-1">Total Incoming</p>
                <p className="text-2xl font-bold text-blue-700">{totals.incoming}</p>
              </div>
              <div className="bg-red-50 rounded-lg p-3 border border-red-200">
                <p className="text-xs text-red-600 font-medium mb-1">Empty Bottles</p>
                <p className="text-2xl font-bold text-red-700">{totals.empty}</p>
              </div>
              <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                <p className="text-xs text-green-600 font-medium mb-1">Available</p>
                <p className="text-2xl font-bold text-green-700">{totals.available}</p>
              </div>
            </div>
          </div>

          {/* Tabla por Outlet */}
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white text-sm border-collapse shadow-sm">
              <thead>
                <tr className="bg-slate-800">
                  <th className="px-4 py-3 text-left text-xs font-medium text-white uppercase">Outlet</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-white uppercase">Incoming</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-white uppercase">Empty</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-white uppercase">Available</th>
                </tr>
              </thead>
              <tbody>
                {flowData.slice(0, 5).map((data, idx) => (
                  <tr
                    key={data.outletId}
                    className={`
                      ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                      hover:bg-accent/10
                    `}
                  >
                    <td className="px-4 py-3 text-sm font-medium text-gray-800 border-b border-gray-100">
                      {data.outletName}
                    </td>
                    <td className="px-4 py-3 text-sm text-center text-blue-600 font-semibold border-b border-gray-100">
                      {data.totalIncoming}
                    </td>
                    <td className="px-4 py-3 text-sm text-center text-red-600 font-semibold border-b border-gray-100">
                      {data.totalEmpty}
                    </td>
                    <td className="px-4 py-3 text-sm text-center text-green-600 font-semibold border-b border-gray-100">
                      {data.totalAvailable}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {flowData.length > 5 && (
              <p className="text-center text-sm text-gray-500 mt-3">
                Showing 5 of <span className="font-medium text-gray-700">{flowData.length}</span> outlets. Export to see all data.
              </p>
            )}
          </div>

          {/* Vista previa de botellas disponibles (primeras 3) */}
          {flowData.some(d => d.availableBottles.length > 0) && (
            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <h3 className="text-md font-semibold text-gray-700 mb-3">Available Bottles Sample (with QR)</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-green-100">
                      <th className="px-3 py-2 text-left text-xs font-medium text-green-800 uppercase">Inv ID</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-green-800 uppercase">Bottle ID</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-green-800 uppercase">Outlet</th>
                      <th className="px-3 py-2 text-center text-xs font-medium text-green-800 uppercase">Level</th>
                      <th className="px-3 py-2 text-center text-xs font-medium text-green-800 uppercase">QR</th>
                    </tr>
                  </thead>
                  <tbody>
                    {flowData
                      .flatMap(d => d.availableBottles)
                      .slice(0, 3)
                      .map((inv, idx) => {
                        const station = stations.find(s => s.id === inv.id_station);
                        return (
                          <tr
                            key={inv.id}
                            className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                          >
                            <td className="px-3 py-2 text-sm text-gray-800 border-b border-gray-100">
                              {inv.id}
                            </td>
                            <td className="px-3 py-2 text-sm text-gray-800 border-b border-gray-100">
                              {inv.id_bottle}
                            </td>
                            <td className="px-3 py-2 text-sm text-gray-600 border-b border-gray-100">
                              {station?.type || `Station ${inv.id_station}`}
                            </td>
                            <td className="px-3 py-2 text-sm text-center border-b border-gray-100">
                              <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium">
                                {Math.round((inv.remainingML / (inv.bottle?.milliliters || 1)) * 100)}%
                              </span>
                            </td>
                            <td className="px-3 py-2 text-center border-b border-gray-100">
                              <span className="text-xs text-blue-600 font-mono">
                                QR_{inv.id}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                * QR codes will be included in the full export for all available bottles
              </p>
            </div>
          )}
        </div>
      ) : (
        <p className="text-gray-500">No inventory data to preview.</p>
      )}
    </div>
  );
};
