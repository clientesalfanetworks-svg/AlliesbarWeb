import { useState } from "react";
import {  FaPlus, FaSearch, FaServer } from "react-icons/fa";

interface StationsHeaderProps {
  onAdd: () => void;
  onSearch?: (term: string) => void;
  totalStations?: number;
}

export function StationsHeader({ onAdd, onSearch, totalStations }: StationsHeaderProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    onSearch && onSearch(e.target.value);
  };

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-lg mb-6 border border-gray-100 overflow-hidden">
      {/* Header with new palette colors */}
      <div className="bg-navy-700 text-white p-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center">
            <div className="bg-white/20 p-2 rounded-lg mr-3">
              <FaServer className="text-xl" />
            </div>
            <h1 className="text-xl font-bold">Station Management</h1>
          </div>
          <button
            onClick={onAdd}
            className="bg-amber-400 hover:bg-amber-500 text-black px-4 py-2 rounded-lg shadow-sm flex items-center transition-all duration-200 transform hover:scale-105 w-full sm:w-auto justify-center sm:justify-start"
          >
            <FaPlus className="mr-2" />
            <span>Add Station</span>
          </button>
        </div>
      </div>
      {/* Optional search and counter */}
      {(onSearch || typeof totalStations === 'number') && (
        <div className="p-4 flex flex-col md:flex-row justify-between items-center gap-4">
          {onSearch && (
            <div className="relative w-full md:w-96">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaSearch className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search stations..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-[#092360] focus:border-[#092360]"
              />
            </div>
          )}
          {typeof totalStations === 'number' && (
            <div className="text-[#092360] text-sm bg-amber-400/20 px-3 py-1 rounded-lg border border-[#fcd34d]/50">
              <span className="font-medium">{totalStations}</span> {totalStations === 1 ? 'station found' : 'stations found'}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
