import React from 'react';

interface Props { items: any[] }

export const PqrPreview: React.FC<Props> = ({ items }) => {
  return (
    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 w-full min-w-0">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Registratition request Preview</h2>

      {items.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white text-sm border-collapse shadow-sm">
            <thead>
              <tr className="bg-slate-800">
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">ID</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">Type</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">Status</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">Subject</th>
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
                  <td className="px-4 py-3 text-sm text-gray-800 border-b border-gray-100">{p.type || 'N/A'}</td>
                  <td className="px-4 py-3 text-sm text-gray-700 border-b border-gray-100">{p.status || 'N/A'}</td>
                  <td className="px-4 py-3 text-sm text-gray-700 border-b border-gray-100">{p.subject || p.message || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {items.length > 5 && (
            <p className="text-center text-sm text-gray-500 mt-3">
              Showing 5 of <span className="font-medium text-gray-700">{items.length}</span> PQR items. Export to see all data.
            </p>
          )}
        </div>
      ) : (
        <p className="text-gray-500">No PQR items to preview.</p>
      )}
    </div>
  );
};