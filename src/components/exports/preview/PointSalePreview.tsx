import React from 'react';
import type { PointSale } from '@/core/models/point-sale';

interface Props { items: PointSale[] }

export const PointSalePreview: React.FC<Props> = ({ items }) => {
  return (
    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 w-full min-w-0">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Point Sale Preview</h2>

      {items.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white text-sm border-collapse shadow-sm">
            <thead>
              <tr className="bg-slate-800">
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">ID</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">Client</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">Payment</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">Total</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">Tax</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">Station</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">User</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">Date</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">Bottles</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">Cocktails</th>
              </tr>
            </thead>
            <tbody>
              {items.slice(0, 5).map((p, idx) => (
                <tr
                  key={p.id}
                  className={`
                    ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                    hover:bg-accent/10
                  `}
                >
                  <td className="px-4 py-3 text-sm text-gray-800 border-b border-gray-100">{p.id}</td>
                  <td className="px-4 py-3 text-sm text-gray-800 border-b border-gray-100">{p.client || 'N/A'}</td>
                  <td className="px-4 py-3 text-sm text-gray-800 border-b border-gray-100">{p.payment_method || 'N/A'}</td>
                  <td className="px-4 py-3 text-sm text-gray-800 border-b border-gray-100">${p.total?.toFixed(2) ?? '0.00'}</td>
                  <td className="px-4 py-3 text-sm text-gray-800 border-b border-gray-100">{p.tax > 0 ? 'Yes' : 'No'}</td>
                  <td className="px-4 py-3 text-sm text-gray-800 border-b border-gray-100">{p.id_station ?? 'N/A'}</td>
                  <td className="px-4 py-3 text-sm text-gray-800 border-b border-gray-100">{p.user?.name || 'N/A'}</td>
                  <td className="px-4 py-3 text-sm text-gray-800 border-b border-gray-100">{p.cretedAt ? new Date(p.cretedAt).toLocaleDateString() : 'N/A'}</td>
                  <td className="px-4 py-3 text-sm text-gray-800 border-b border-gray-100">
                    {p.DetailtPointSaleInventory?.length
                      ? p.DetailtPointSaleInventory.map(d => d.inventor?.bottle?.name).filter(Boolean).join(', ')
                      : '—'}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-800 border-b border-gray-100">
                    {p.DetailtPointSaleCocktail?.length
                      ? p.DetailtPointSaleCocktail.map(d => d.cocktailMenu?.name).filter(Boolean).join(', ')
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {items.length > 5 && (
            <p className="text-center text-sm text-gray-500 mt-3">
              Showing 5 of <span className="font-medium text-gray-700">{items.length}</span> sales. Export to see all data.
            </p>
          )}
        </div>
      ) : (
        <p className="text-gray-500">No sales to preview.</p>
      )}
    </div>
  );
};