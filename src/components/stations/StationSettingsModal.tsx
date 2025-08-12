import { useState, useEffect } from "react";
import { IoClose, IoSearch } from "react-icons/io5";
import { FaSave, FaCog, FaSpinner } from "react-icons/fa";
import { MdLocalBar } from "react-icons/md";
import type { Station } from "@/core/models/station";
import { useStations } from "@/context/StationContext";

interface StationSettingsModalProps {
  station: Station;
  onClose: () => void;
  onSave: (stockData: any[]) => void;
  isLoading?: boolean;
}

interface BottleStock {
  id: number;
  id_bottle_client: number;
  min_stock: number;
  bottleClient: {
    name: string;
    photo?: string; // url of photo can be empty
  };
}

export function StationSettingsModal({
  station,
  onClose,
  onSave,
  isLoading = false,
}: StationSettingsModalProps) {
  const [stockSettings, setStockSettings] = useState<BottleStock[]>([]);
  const [originalSettings, setOriginalSettings] = useState<BottleStock[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isFetching, setIsFetching] = useState(true);
  const { fetchBottleSettingsById, updateStationStock } = useStations();

  useEffect(() => {
    fetchBottleStocks();
  }, [station.id]);

  const fetchBottleStocks = async () => {
    if (!station.id) {
      console.error("Not found station id");
      return;
    }
    try {
      setIsFetching(true);
      const settings = await fetchBottleSettingsById(station.id);
      setStockSettings(settings);
      setOriginalSettings(settings); // Guardar valores originales
    } catch (error) {
      console.error("Error fetching bottle stocks:", error);
    } finally {
      setIsFetching(false);
    }
  };

  const filteredBottles = stockSettings.filter((setting) =>
    setting.bottleClient.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleStockChange = (bottleStockId: number, minStock: number) => {
    setStockSettings((prev) =>
      prev.map((setting) =>
        setting.id === bottleStockId
          ? { ...setting, min_stock: minStock }
          : setting,
      ),
    );
  };

  const handleSubmit = async () => {
    try {
      // Solo enviar las configuraciones que realmente cambiaron
      const changedSettings = stockSettings
        .filter((setting) => {
          const original = originalSettings.find(
            (orig) => orig.id === setting.id,
          );
          return original && original.min_stock !== setting.min_stock;
        })
        .map((setting) => ({
          id: setting.id,
          min_stock: setting.min_stock,
        }));

      if (changedSettings.length === 0) {
        onClose(); // No hay cambios, solo cerrar
        return;
      }

      await updateStationStock(station.id!, { data: changedSettings });
      onSave(changedSettings);
      onClose();
    } catch (error) {
      console.error("Error updating stock:", error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-md sm:max-w-lg md:max-w-2xl transform transition-all animate-fadeIn flex flex-col max-h-[95vh] sm:max-h-[90vh]">
        {/* Header */}
        <div className="bg-navy-700 rounded-t-lg px-3 sm:px-4 py-3 flex justify-between items-center text-white sticky top-0 z-10">
          <div className="flex-1">
            <h3 className="text-base sm:text-lg font-bold flex items-center">
              <FaCog className="mr-2 text-sm sm:text-base" />
              <span className="truncate">Stock Settings</span>
            </h3>
            <p className="text-xs sm:text-sm text-blue-200 truncate">
              {station.type}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 transition-colors ml-2 p-1"
          >
            <IoClose size={20} className="sm:hidden" />
            <IoClose size={24} className="hidden sm:block" />
          </button>
        </div>

        {/* Search */}
        <div className="p-3 sm:p-4 border-b bg-gray-50">
          <div className="relative">
            <IoSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm" />
            <input
              type="text"
              placeholder="Search bottles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#092360] focus:border-transparent"
            />
          </div>
          {filteredBottles.length > 0 && (
            <p className="text-xs text-gray-500 mt-2">
              {filteredBottles.length} bottle
              {filteredBottles.length !== 1 ? "s" : ""} found
            </p>
          )}
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto flex-grow">
          {isFetching ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <FaSpinner className="animate-spin text-2xl text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-500">Loading bottles...</p>
              </div>
            </div>
          ) : filteredBottles.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-4">
              <MdLocalBar className="text-4xl text-gray-300 mb-3" />
              <p className="text-sm text-gray-500 text-center">
                {searchTerm
                  ? "No bottles found matching your search."
                  : "No bottles configured for this station."}
              </p>
            </div>
          ) : (
            <div className="p-3 sm:p-4 space-y-3">
              {filteredBottles.map((bottle) => (
                <div key={bottle.id} className="">
                  <div className="flex items-center gap-3">
                    {/* Bottle Image */}
                    <div className="flex-shrink-0">
                      {bottle.bottleClient.photo ? (
                        <img
                          src={bottle.bottleClient.photo}
                          alt={bottle.bottleClient.name}
                          className="w-10 h-10 sm:w-12 sm:h-12 object-cover "
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = "none";
                            target.nextElementSibling?.classList.remove(
                              "hidden",
                            );
                          }}
                        />
                      ) : null}
                      <div
                        className={`w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center ${bottle.bottleClient.photo ? "hidden" : ""}`}
                      >
                        <MdLocalBar className="text-blue-600 text-lg sm:text-xl" />
                      </div>
                    </div>

                    {/* Bottle Info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 text-sm sm:text-base truncate">
                        {bottle.bottleClient.name}
                      </p>
                    </div>

                    {/* Min Stock Input */}
                    <div className="flex-shrink-0 w-20 sm:w-24">
                      <label className="block text-xs text-gray-600 mb-1 text-center">
                        Min Stock
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="999"
                        value={bottle.min_stock}
                        onChange={(e) =>
                          handleStockChange(
                            bottle.id, // FIX: usar bottle.id en lugar de bottle.bottle_id
                            Math.max(0, parseInt(e.target.value) || 0),
                          )
                        }
                        className="w-full px-2 py-1.5 text-sm text-center border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#092360] focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-3 sm:px-4 py-3 bg-gray-50 border-t border-gray-200 rounded-b-lg sticky bottom-0">
          <div className="flex gap-2 sm:gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isLoading || isFetching}
              className="flex-1 bg-amber-400 hover:bg-amber-500 text-black font-medium py-2.5 px-4 rounded-lg shadow-sm flex items-center justify-center transition-colors disabled:opacity-70 disabled:cursor-not-allowed text-sm"
            >
              {isLoading ? (
                <>
                  <FaSpinner className="animate-spin mr-2 text-sm" />
                  Saving...
                </>
              ) : (
                <>
                  <FaSave className="mr-2 text-sm" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
