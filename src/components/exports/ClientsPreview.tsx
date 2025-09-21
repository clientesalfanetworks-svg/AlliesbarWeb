import React from 'react';

interface Props { items: any[] }

export const ClientsPreview: React.FC<Props> = ({ items }) => {
  return (
    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 w-full min-w-0">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Clients Preview</h2>
      {items.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white text-sm border-collapse shadow-sm">
            <thead>
              <tr className="bg-slate-800">
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">ID</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">Name</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">Email</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">Phone</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-white uppercase">Address</th>
              </tr>
            </thead>
            <tbody>
              {items.slice(0, 5).map((c, idx) => (
                <tr
                  key={c.id}
                  className={`
                    ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                    hover:bg-accent/10
                  `}
                >
                  <td className="px-4 py-3 text-sm text-gray-800 border-b border-gray-100">{c.id}</td>
                  <td className="px-4 py-3 text-sm text-gray-800 border-b border-gray-100">{c.name || 'N/A'}</td>
                  <td className="px-4 py-3 text-sm text-gray-700 border-b border-gray-100">{c.email || 'N/A'}</td>
                  <td className="px-4 py-3 text-sm text-gray-700 border-b border-gray-100">{c.phone || c.whatsapp || 'N/A'}</td>
                  <td className="px-4 py-3 text-sm text-gray-700 border-b border-gray-100">{c.address || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {items.length > 5 && (
            <p className="text-center text-sm text-gray-500 mt-3">
              Showing 5 of <span className="font-medium text-gray-700">{items.length}</span> clients. Export to see all data.
            </p>
          )}
        </div>
      ) : (
        <p className="text-gray-500">No clients to preview.</p>
      )}
    </div>
  );
};