import { FaEdit, FaTrash } from "react-icons/fa";
import type { Station } from "@/core/models/station";

interface StationsTableProps {
  stations: Station[];
  isLoading: boolean;
  onEdit: (station: Station) => void;
  onDelete: (id: number) => void;
}

export function StationsTable({ stations, isLoading, onEdit, onDelete }: StationsTableProps) {
  return (
    <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-lg mb-6 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Shedule</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Days of Attention</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {isLoading ? (
              <tr>
                <td colSpan={4} className="text-center py-8 text-navy-700">Loading...</td>
              </tr>
            ) : stations.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-8 text-gray-400">No stations found.</td>
              </tr>
            ) : (
              stations.map((station, idx) => (
                <tr key={station.id ?? `station-${idx}`}>
                  <td className="px-6 py-4">{station.type}</td>
                  <td className="px-6 py-4">{station.shedule}</td>
                  <td className="px-6 py-4">{station.days_attention}</td>
                  <td className="px-6 py-4 text-right flex justify-end gap-2">
                    <button
                      className="text-[#092360] hover:text-[#092360]/80 bg-[#092360]/10 hover:bg-[#092360]/20 p-2 rounded-full transition-colors"
                      onClick={() => onEdit(station)}
                      title="Edit"
                    >
                      <FaEdit className="text-sm" />
                    </button>
                    <button
                      className="text-red-600 hover:text-red-900 bg-red-100 hover:bg-red-200 p-2 rounded-full transition-colors"
                      onClick={() => station.id !== undefined && onDelete(station.id)}
                      title="Delete"
                    >
                      <FaTrash className="text-sm" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
