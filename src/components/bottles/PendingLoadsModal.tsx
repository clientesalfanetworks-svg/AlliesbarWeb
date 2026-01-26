import { FaCheck, FaTrash, FaWineBottle, FaCheckDouble, FaEye } from "react-icons/fa";
import { useState, useEffect, useRef } from "react";
import { useBottleClient } from "@/context/BottleClientContext";
import BottlePreviewModal from "./BottlePreviewModal";

interface PendingLoad {
  id_bottle: string;
  id_station: number;
  quantity: number;
  sale_price: number;
  cost: number;
  id_supplier: string;
  invoice_number: string;
}

interface BottleData {
  photo?: string;
  name?: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  pendingLoads: PendingLoad[];
  stations: any[];
  suppliers: any[];
  onConfirmLoad: (index: number) => void;
  onCancelLoad: (index: number) => void;
  onConfirmAll: () => void; // Nueva función
  loading?: boolean;
  selectedIndex?: number | null; // Índice de la botella seleccionada
}

export default function PendingLoadsModal({
  open,
  onClose,
  pendingLoads,
  stations,
  suppliers,
  onConfirmLoad,
  onCancelLoad,
  onConfirmAll,
  loading = false,
  selectedIndex = null,
}: Props) {
  const { getPaginatedBottles } = useBottleClient();
  const [bottleDataMap, setBottleDataMap] = useState<Record<string, BottleData>>({});
  const [previewBottle, setPreviewBottle] = useState<{ photo: string; name: string } | null>(null);
  const selectedBottleRef = useRef<HTMLDivElement>(null);

  // Cargar información de las botellas
  useEffect(() => {
    if (!open || pendingLoads.length === 0) return;

    const loadBottleData = async () => {
      const uniqueBottleIds = [...new Set(pendingLoads.map(load => load.id_bottle))];
      const dataMap: Record<string, BottleData> = {};

      for (const bottleId of uniqueBottleIds) {
        try {
          const response = await getPaginatedBottles({ 
            id: parseInt(bottleId),
            page: 1, 
            limit: 1 
          });
          
          if (response.items && response.items.length > 0) {
            const bottle = response.items[0];
            dataMap[bottleId] = {
              photo: bottle.photo,
              name: bottle.name,
            };
          }
        } catch (error) {
          console.error(`Error loading bottle ${bottleId}:`, error);
        }
      }

      setBottleDataMap(dataMap);
    };

    loadBottleData();
  }, [open, pendingLoads, getPaginatedBottles]);

  // Scroll a la botella seleccionada cuando se abre el modal
  useEffect(() => {
    if (open && selectedIndex !== null && selectedBottleRef.current) {
      setTimeout(() => {
        selectedBottleRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 100);
    }
  }, [open, selectedIndex]);

  // Scroll a la botella seleccionada cuando se abre el modal
  useEffect(() => {
    if (open && selectedIndex !== null && selectedBottleRef.current) {
      setTimeout(() => {
        selectedBottleRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 100);
    }
  }, [open, selectedIndex]);

  if (!open) return null;

  const getStationName = (id: number) => {
    return stations.find(s => s.id === id)?.name || `Station ${id}`;
  };

  const getSupplierName = (id: string) => {
    return suppliers.find(s => s.id === parseInt(id))?.name || `Supplier ${id}`;
  };

  return (
    <div className="fixed inset-0 z-60 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-amber-600 rounded-t-lg px-6 py-4 flex justify-between items-center text-white">
          <h3 className="text-xl font-bold flex items-center">
            <FaWineBottle className="mr-3" />
            Pending Bottle ({pendingLoads.length})
          </h3>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 transition-colors text-2xl"
          >
            &times;
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-6 flex-grow">
          {pendingLoads.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FaWineBottle className="mx-auto text-4xl mb-4 opacity-50" />
              <p>No pending bottle</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Botón Confirm All */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-green-800">
                      Confirm All Bottle
                    </h4>
                    <p className="text-sm text-green-700">
                      Save all {pendingLoads.length} pending bottle at once
                    </p>
                  </div>
                  <button
                    onClick={onConfirmAll}
                    disabled={loading}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors disabled:opacity-50"
                  >
                    <FaCheckDouble className="mr-2" />
                    Confirm All
                  </button>
                </div>
              </div>

              {pendingLoads.map((load, index) => {
                const bottleData = bottleDataMap[load.id_bottle];
                const isSelected = selectedIndex === index;
                
                return (
                <div
                  key={index}
                  ref={isSelected ? selectedBottleRef : null}
                  className={`border rounded-lg p-4 transition-all ${
                    isSelected 
                      ? 'bg-amber-100 border-amber-500 border-2 shadow-lg' 
                      : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        isSelected 
                          ? 'bg-amber-600 text-white' 
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        Bottle #{index + 1}
                      </span>
                      
                      {isSelected && (
                        <span className="text-xs font-medium text-amber-700 bg-amber-200 px-2 py-1 rounded-full">
                          Selected
                        </span>
                      )}
                      
                      {/* Preview button si hay foto */}
                      {bottleData?.photo && (
                        <button
                          onClick={() => setPreviewBottle({ 
                            photo: bottleData.photo!, 
                            name: bottleData.name || `Bottle ${load.id_bottle}` 
                          })}
                          className="text-navy-700 hover:text-amber-600 transition-colors p-1.5 hover:bg-navy-100 rounded-full"
                          title="View bottle photo"
                        >
                          <FaEye size={16} />
                        </button>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => onConfirmLoad(index)}
                        disabled={loading}
                        className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm flex items-center transition-colors disabled:opacity-50"
                      >
                        <FaCheck className="mr-1" />
                        Confirm
                      </button>
                      <button
                        onClick={() => onCancelLoad(index)}
                        disabled={loading}
                        className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-lg text-sm flex items-center transition-colors disabled:opacity-50"
                      >
                        <FaTrash className="mr-1" />
                        Cancel
                      </button>
                    </div>
                  </div>

                  {/* Bottle Image and Name Preview */}
                  {bottleData && (bottleData.photo || bottleData.name) && (
                    <div className="mb-4 p-3 bg-white rounded-lg border border-gray-200">
                      <div className="flex items-center gap-3">
                        {bottleData.photo && (
                          <img 
                            src={bottleData.photo} 
                            alt={bottleData.name || 'Bottle'} 
                            className="w-16 h-16 object-contain rounded"
                          />
                        )}
                        {bottleData.name && (
                          <div className="flex-1">
                            <p className="font-medium text-gray-800">{bottleData.name}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Supplier:</span>
                        <span className="text-gray-900">{getSupplierName(load.id_supplier)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Invoice #:</span>
                        <span className="text-gray-900">{load.invoice_number}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Bottle ID:</span>
                        <span className="text-gray-900">{load.id_bottle}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Station:</span>
                        <span className="text-gray-900">{getStationName(load.id_station)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Quantity:</span>
                        <span className="text-gray-900">{load.quantity}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Sale Price:</span>
                        <span className="text-gray-900">${load.sale_price}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-gray-600">Cost:</span>
                      <span className="font-semibold text-gray-900">${load.cost}</span>
                    </div>
                  </div>
                </div>
              );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {pendingLoads.length > 0 && (
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">
                Total bottles pending: {pendingLoads.length}
              </span>
              <button
                onClick={onClose}
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottle Preview Modal */}
      <BottlePreviewModal
        open={!!previewBottle}
        onClose={() => setPreviewBottle(null)}
        bottlePhotoUrl={previewBottle?.photo || ""}
        bottleName={previewBottle?.name}
      />
    </div>
  );
}