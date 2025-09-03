import {
  FaEdit,
  FaExclamationTriangle,
  FaChevronLeft,
  FaChevronRight,
  FaClock,
  FaCalendarAlt,
  FaBoxes,
  FaEllipsisV,
} from "react-icons/fa";
import type { Station } from "@/core/models/station";
import { IoMdSettings } from "react-icons/io";
import { useState } from "react";
import { useUser } from "@/hooks/useUser";
import { MdOutlineDisabledByDefault } from "react-icons/md";

interface StationsTableProps {
  stations: Station[];
  currentPage: number;
  totalPages: number;
  itemsPerPage: number;
  totalItems: number;
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onEdit: (station: Station) => void;
  onDelete: (id: number) => void;
  onSettings: (id: Station) => void;
}

export function StationsTable({
  stations,
  currentPage,
  totalPages,
  itemsPerPage,
  totalItems,
  isLoading,
  onPageChange,
  onEdit,
  onDelete,
  onSettings,
}: StationsTableProps) {
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null);
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(startItem + itemsPerPage - 1, totalItems);
  const { hasPermision } = useUser();

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-lg mb-6 border border-gray-100 p-8 flex justify-center items-center">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#092360] mb-4"></div>
          <p className="text-gray-600">Loading stations...</p>
        </div>
      </div>
    );
  }

  const toggleDropdown = (stationId: number) => {
    setActiveDropdown(activeDropdown === stationId ? null : stationId);
  };

  // Mobile Card Component
  const StationCard = ({ station }: { station: Station }) => (
    <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 text-lg mb-1">
            {station.type}
          </h3>
          <div className="flex items-center text-sm text-gray-600 mb-2">
            <FaBoxes className="mr-2 text-xs" />
            <span>{station._count?.inventories ?? 0} items in stock</span>
          </div>
        </div>
        <div className="relative">
          <button
            onClick={() => toggleDropdown(station.id!)}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <FaEllipsisV className="text-sm" />
          </button>
          {activeDropdown === station.id && (
            <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[140px]">
              <button
                onClick={() => {
                  onEdit(station);
                  setActiveDropdown(null);
                }}
                className="w-full flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 border-b border-gray-100"
              >
                <FaEdit className="mr-3 text-[#092360]" />
                Edit
              </button>
              <button
                onClick={() => {
                  onSettings(station);
                  setActiveDropdown(null);
                }}
                className="w-full flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 border-b border-gray-100"
              >
                <IoMdSettings className="mr-3 text-orange-500" />
                Settings
              </button>
              <button
                onClick={() => {
                  if (station.id !== undefined) onDelete(station.id);
                  setActiveDropdown(null);
                }}
                className="w-full flex items-center px-4 py-3 text-sm text-red-600 hover:bg-red-50"
              >
                <MdOutlineDisabledByDefault  className="mr-3" />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center text-sm text-gray-600">
          <FaClock className="mr-2 text-xs flex-shrink-0" />
          <span className="truncate">{station.shedule}</span>
        </div>
        <div className="flex items-center text-sm text-gray-600">
          <FaCalendarAlt className="mr-2 text-xs flex-shrink-0" />
          <span className="truncate">{station.days_attention}</span>
        </div>
      </div>
    </div>
  );

  // Desktop Table Row Component
  const StationRow = ({ station, idx }: { station: Station; idx: number }) => (
    <tr key={station.id ?? `station-${idx}`} className="hover:bg-gray-50">
      <td className="px-6 py-4 whitespace-nowrap text-gray-900 font-medium">
        {station.type}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-gray-700">
        {station.shedule}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-gray-700">
        {station.days_attention}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-gray-700 text-center">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {station._count?.inventories ?? 0} bottles
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
        <div className="flex justify-end space-x-2">
          {
            hasPermision({
              action: "update",
              resource: "station"
            }) && (
              <button
                className="text-[#092360] hover:text-[#092360]/80 bg-[#092360]/10 hover:bg-[#092360]/20 p-2 rounded-lg transition-colors"
                onClick={() => onEdit(station)}
                title="Edit"
              >
                <FaEdit className="text-sm" />
              </button>
            )
          }
          {
            hasPermision({
              action: "update",
              resource: "station"
            }) && (
              <button
                className="text-orange-500 hover:text-orange-700/80 bg-orange-800/10 hover:bg-orange-800/20 p-2 rounded-lg transition-colors"
                onClick={() => onSettings(station)}
                title="Settings"
              >
                <IoMdSettings className="text-sm" />
              </button>
            )
          }

          {
            hasPermision({
              action: "delete",
              resource: "station"
            }) && station._count?.inventories === 0 && (
              <button
                className="text-red-600 hover:text-red-900 bg-red-100 hover:bg-red-200 p-2 rounded-lg transition-colors"
                onClick={() => station.id !== undefined && onDelete(station.id)}
                title="Delete"
              >
                <MdOutlineDisabledByDefault size={16} className="text-sm" />
              </button>
            )
          }

        </div>
      </td>
    </tr>
  );

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-lg mb-6 border border-gray-100 overflow-hidden">
      {/* Click outside to close dropdown */}
      {activeDropdown && (
        <div
          className="fixed inset-0 z-5"
          onClick={() => setActiveDropdown(null)}
        />
      )}

      {stations.length === 0 ? (
        <div className="p-8 text-center">
          <div className="flex flex-col items-center">
            <FaExclamationTriangle className="text-amber-400 text-4xl mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No stations found
            </h3>
            <p className="text-gray-500">
              Start by creating your first station
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Mobile View - Cards */}
          <div className="block sm:hidden">
            <div className="p-4 space-y-4">
              {stations.map((station, idx) => (
                <StationCard
                  key={station.id ?? `station-${idx}`}
                  station={station}
                />
              ))}
            </div>
          </div>

          {/* Desktop View - Table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Schedule
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Days of Attention
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Stock
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {stations.map((station, idx) => (
                  <StationRow
                    key={station.id ?? `station-${idx}`}
                    station={station}
                    idx={idx}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Pagination - Mobile Optimized */}
      {stations.length > 0 && (
        <div className="bg-gray-50 px-4 py-3 border-t border-gray-200">
          {/* Mobile Pagination */}
          <div className="flex items-center justify-between sm:hidden">
            <div className="text-sm text-gray-700">
              Page {currentPage} of {totalPages}
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentPage === 1
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-300"
                  }`}
              >
                <FaChevronLeft className="text-xs" />
              </button>
              <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentPage === totalPages
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-300"
                  }`}
              >
                <FaChevronRight className="text-xs" />
              </button>
            </div>
          </div>

          {/* Desktop Pagination */}
          <div className="hidden sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{startItem}</span> to{" "}
                <span className="font-medium">{endItem}</span> of{" "}
                <span className="font-medium">{totalItems}</span> results
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                <button
                  onClick={() => onPageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium transition-colors ${currentPage === 1
                    ? "text-gray-300 cursor-not-allowed"
                    : "text-gray-500 hover:bg-gray-50"
                    }`}
                >
                  <FaChevronLeft className="h-3 w-3" />
                </button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let page;
                  if (totalPages <= 5) {
                    page = i + 1;
                  } else if (currentPage <= 3) {
                    page = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    page = totalPages - 4 + i;
                  } else {
                    page = currentPage - 2 + i;
                  }
                  return (
                    <button
                      key={page}
                      onClick={() => onPageChange(page)}
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium transition-colors ${currentPage === page
                        ? "bg-[#092360] border-[#092360] text-white z-10"
                        : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                        }`}
                    >
                      {page}
                    </button>
                  );
                })}
                <button
                  onClick={() => onPageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium transition-colors ${currentPage === totalPages
                    ? "text-gray-300 cursor-not-allowed"
                    : "text-gray-500 hover:bg-gray-50"
                    }`}
                >
                  <FaChevronRight className="h-3 w-3" />
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
