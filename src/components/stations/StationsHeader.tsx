import { FaPlus } from "react-icons/fa";

interface StationsHeaderProps {
  onAdd: () => void;
}

export function StationsHeader({ onAdd }: StationsHeaderProps) {
  return (
    <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-lg mb-6 overflow-hidden">
      <div className="bg-navy-700 text-white p-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">Stations Management</h1>
        <button
          className="bg-amber-400 hover:bg-amber-500 text-black px-4 py-2 rounded-lg shadow-sm flex items-center transition-all duration-200 transform hover:scale-105"
          onClick={onAdd}
        >
          <FaPlus className="mr-2" />
          Add Station
        </button>
      </div>
    </div>
  );
}
