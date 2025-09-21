import React from "react";
import { FaSearch, FaSpinner } from "react-icons/fa";

interface Props {
  manualSectionRef: React.RefObject<HTMLElement | null>;
  searchLoading: boolean;
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  filteredBottles: any[];
  selectedBottleId: string;
  handleBottleSelect: (id: string) => void;
  showAlert: boolean;
  canProceedToBottleSelection: boolean;
}

export default function ManualBottleSearch({
  manualSectionRef,
  searchLoading,
  searchTerm,
  setSearchTerm,
  filteredBottles,
  selectedBottleId,
  handleBottleSelect,
  showAlert,
  canProceedToBottleSelection,
}: Props) {
  if (!canProceedToBottleSelection) return null;
  return (
    <div className="mt-4" ref={manualSectionRef as any}>
      <label className="block text-sm font-medium text-navy-700 mb-1">Search and select bottle</label>
      <div className="relative mb-2">
        <span className="absolute left-3 top-2.5 text-gray-400">{searchLoading ? <FaSpinner className="animate-spin" /> : <FaSearch />}</span>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by ID, name or brand..."
          className="pl-9 pr-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-navy-700"
        />
      </div>

      <div className="max-h-40 overflow-y-auto border border-gray-200 rounded-md">
        {searchLoading ? (
          <div className="flex justify-center items-center py-4 text-gray-400">
            <FaSpinner className="animate-spin mr-2" /> Searching bottles...
          </div>
        ) : filteredBottles.length === 0 ? (
          <div className="p-2 text-gray-400 text-sm">{searchTerm.length > 0 ? "No bottles found for your search" : "Type to search for bottles"}</div>
        ) : (
          filteredBottles.map((bottle) => (
            <button
              key={bottle.id}
              className={`w-full text-left px-3 py-2 hover:bg-navy-50 ${selectedBottleId === String(bottle.id) ? "bg-amber-100 font-bold" : ""}`}
              onClick={() => handleBottleSelect(String(bottle.id) || "")}
            >
              <div className="flex flex-col">
                <span>{bottle.name} - {bottle.brand}</span>
                {bottle.id && <span className="text-xs text-gray-500">ID: {bottle.id}</span>}
              </div>
            </button>
          ))
        )}
      </div>

      {showAlert && selectedBottleId && <div className="mt-2 p-2 bg-green-100 text-green-800 rounded text-sm font-medium">Bottle selected!</div>}
    </div>
  );
}