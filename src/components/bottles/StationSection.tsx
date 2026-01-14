import { FaServer } from "react-icons/fa";

interface Props {
  stations: any[];
  selectedStationId: string;
  handleStationSelect: (id: string) => void;
  showStationAlert: boolean;
}

export default function StationSection({
  stations,
  selectedStationId,
  handleStationSelect,
  showStationAlert,
}: Props) {
  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-navy-700">
        <FaServer className="inline mr-2" />
        Select Station/Outlet
      </label>

      <div className="max-h-40 overflow-y-auto border border-gray-200 rounded-md">
        {stations.length === 0 ? (
          <div className="p-2 text-gray-400 text-sm">
            No stations available
          </div>
        ) : (
          stations.map((station) => (
            <button
              key={station.id}
              className={`w-full text-left px-3 py-2 hover:bg-navy-50 transition-colors ${
                selectedStationId === String(station.id)
                  ? "bg-amber-100 font-bold"
                  : ""
              }`}
              onClick={() => handleStationSelect(String(station.id))}
            >
              <div className="flex flex-col">
                <span>{station.name}</span>
                <span className="text-xs text-gray-500">
                  ID: {station.id}
                  {station.location && ` • ${station.location}`}
                </span>
              </div>
            </button>
          ))
        )}
      </div>

      {showStationAlert && selectedStationId && (
        <div className="p-2 bg-green-100 text-green-800 rounded text-sm font-medium">
          Station selected!
        </div>
      )}
    </div>
  );
}
