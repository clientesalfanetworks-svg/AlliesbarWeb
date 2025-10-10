import React, { useRef, useEffect } from "react";
import CopaIcon from "@/components/icons/CopaIcon";

export interface StationData {
  id_station: number;
  station: string;
  bottleCount: number;
  lowStockCount?: number; // Añadido para soporte de conteo de low stock
}

interface StationDistributionPreviewProps {
  stations: StationData[];
  onStationClick?: (
    stationId: number,
    stationName: string,
    isLowStock?: boolean
  ) => void;
  className?: string;
  title?: string;
  showOnlyActive?: boolean;
  filterByLowStock?: boolean; // Nuevo prop para filtrar por low stock
  onClose: () => void;
}

const StationDistributionPreview: React.FC<StationDistributionPreviewProps> = ({
  stations,
  onStationClick,
  className = "",
  title = "Inventory Distribution",
  showOnlyActive = true,
  filterByLowStock = false,
  onClose,
}) => {
  const previewRef = useRef<HTMLDivElement>(null);

  console.log(filterByLowStock, "ajajaj");

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        previewRef.current &&
        !previewRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  // Filter stations based on configuration
  const filteredStations = stations.filter((station) => {
    if (filterByLowStock) {
      // Si estamos filtrando por low stock, mostramos solo estaciones con lowStockCount > 0
      return station.lowStockCount && station.lowStockCount > 0;
    } else if (showOnlyActive) {
      // Si estamos mostrando solo activas, filtramos por bottleCount > 0
      return station.bottleCount > 0;
    }
    return true; // Si no hay filtros activos, mostramos todas
  });

  // If no stations to show, return null
  if (filteredStations.length === 0) {
    return null;
  }

  // Calculate total bottles (or low stock) for percentage
  const totalCount = filteredStations.reduce((sum, station) => {
    // Usamos lowStockCount o bottleCount dependiendo del filtro
    const countToUse =
      filterByLowStock && station.lowStockCount
        ? station.lowStockCount
        : station.bottleCount;
    return sum + countToUse;
  }, 0);

  // Función para navegar a la vista de inventario con el mode y stationId
  const navigateToInventoryWithFilter = (stationId: number) => {
    // Modificamos la URL para incluir lowStock=true cuando estamos en modo filterByLowStock
    if (filterByLowStock) {
      window.location.href = `/inventory?mode=station-filter&stationId=${stationId}&lowStock=true`;
    } else {
      window.location.href = `/inventory?mode=station-filter&stationId=${stationId}`;
    }
  };

  return (
    <div
      ref={previewRef}
      className={`absolute z-20 bg-white rounded-lg shadow-xl border border-gray-200 p-4 w-72 ${className} animate-fade-in`}
      style={{ top: "100%", right: 0, marginTop: "0.5rem" }}
    >
      <div className="flex justify-between items-center mb-3 pb-2 border-b border-gray-200">
        <h4 className="text-sm font-semibold text-gray-700 flex items-center">
          <CopaIcon className="text-indigo-500 mr-2" size={16} />
          {title}
        </h4>
        <button
          className="text-gray-400 hover:text-gray-600 transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          aria-label="Close"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      <div className="space-y-3 max-h-64 overflow-auto pr-1">
        {filteredStations.map((station) => {
          // Usamos lowStockCount o bottleCount dependiendo del filtro
          const countToDisplay =
            filterByLowStock && station.lowStockCount
              ? station.lowStockCount
              : station.bottleCount;

          const percentage = Math.round((countToDisplay / totalCount) * 100);

          return (
            <div
              key={station.id_station}
              onClick={(e) => {
                e.stopPropagation();
                if (onStationClick) {
                  onStationClick(
                    station.id_station,
                    station.station,
                    filterByLowStock
                  );
                } else {
                  navigateToInventoryWithFilter(station.id_station);
                }
              }}
              className="cursor-pointer group hover:bg-gray-50 p-2 rounded-md transition-colors"
            >
              <div className="flex justify-between items-center mb-1">
                <span
                  className="text-sm font-medium text-gray-700 group-hover:text-indigo-600 truncate max-w-[150px]"
                  title={station.station}
                >
                  {station.station}
                </span>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    filterByLowStock
                      ? "bg-red-100 text-red-700"
                      : "bg-indigo-100 text-indigo-700"
                  }`}
                >
                  {countToDisplay}
                </span>
              </div>

              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    filterByLowStock
                      ? "bg-gradient-to-r from-red-400 to-red-600"
                      : "bg-gradient-to-r from-indigo-400 to-indigo-600"
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <div className="flex justify-between items-center mt-1">
                <span className="text-xs text-gray-500">{percentage}%</span>
                <span
                  className={`text-xs font-medium group-hover:underline ${
                    filterByLowStock ? "text-red-600" : "text-indigo-600"
                  }`}
                >
                  View details
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div
        className="mt-3 pt-2 border-t border-gray-200 text-xs text-center text-indigo-600 font-medium hover:underline cursor-pointer"
        onClick={(e) => {
          e.stopPropagation();
          // Modificamos la URL para "See full inventory distribution" también
          if (filterByLowStock) {
            window.location.href = "/inventory?lowStock=true";
          } else {
            window.location.href = "/inventory";
          }
        }}
      >
        See full inventory distribution
      </div>
    </div>
  );
};

export default StationDistributionPreview;
