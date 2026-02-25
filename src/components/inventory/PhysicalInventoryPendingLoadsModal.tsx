import { FaCheck, FaTrash, FaWineBottle, FaCheckDouble, FaEye } from "react-icons/fa";
import { useState, useEffect, useRef } from "react";
import { useBottleClient } from "@/context/BottleClientContext";
import ImageView from "@/components/ui/ImageView";

interface PendingLoad {
  date: string;
  time: string;
  quantity: number;
  id_bottle: number;
  cost?: number;
  bottleName?: string;
  bottlePhoto?: string;
}

interface BottleData {
  photo?: string;
  name?: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  pendingLoads: PendingLoad[];
  onConfirmLoad: (index: number) => void;
  onCancelLoad: (index: number) => void;
  onConfirmAll: () => void;
  loading?: boolean;
  selectedIndex?: number | null;
}

export default function PhysicalInventoryPendingLoadsModal({
  open,
  onClose,
  pendingLoads,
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
            id: bottleId,
            page: 1, 
            limit: 1 
          });
          
          if (response.items && response.items.length > 0) {
            const bottle = response.items[0];
            dataMap[bottleId.toString()] = {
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, pendingLoads.length]);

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

  return (
    <>
      <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
          {/* Header */}
          <div className="bg-[#092360] rounded-t-lg px-6 py-4 flex justify-between items-center text-white">
            <h3 className="text-xl font-bold flex items-center">
              <FaWineBottle className="mr-3" />
              Pending Counts ({pendingLoads.length})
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
                <p>No pending counts</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Botón Confirm All */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-green-800">
                        Confirm All Counts
                      </h4>
                      <p className="text-sm text-green-700">
                        Save all {pendingLoads.length} pending count{pendingLoads.length !== 1 ? 's' : ''} at once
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
                  const bottleData = bottleDataMap[load.id_bottle.toString()];
                  const isSelected = selectedIndex === index;
                  
                  return (
                  <div
                    key={index}
                    ref={isSelected ? selectedBottleRef : null}
                    className={`border rounded-lg p-4 transition-all ${
                      isSelected 
                        ? 'bg-blue-50 border-[#092360] border-2 shadow-lg' 
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          isSelected 
                            ? 'bg-[#092360] text-white' 
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          Count #{index + 1}
                        </span>
                        
                        {isSelected && (
                          <span className="text-xs font-medium text-blue-700 bg-blue-200 px-2 py-1 rounded-full">
                            Selected
                          </span>
                        )}
                        
                        {/* Preview button si hay foto */}
                        {(bottleData?.photo || load.bottlePhoto) && (
                          <button
                            onClick={() => setPreviewBottle({ 
                              photo: bottleData?.photo || load.bottlePhoto!, 
                              name: bottleData?.name || load.bottleName || `Bottle ${load.id_bottle}` 
                            })}
                            className="text-[#092360] hover:text-blue-600 transition-colors p-1.5 hover:bg-blue-100 rounded-full"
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
                    {(bottleData || load.bottleName || load.bottlePhoto) && (
                      <div className="mb-4 p-3 bg-white rounded-lg border border-gray-200">
                        <div className="flex items-center gap-3">
                          {(bottleData?.photo || load.bottlePhoto) && (
                            <ImageView
                              src={bottleData?.photo || load.bottlePhoto!}
                              alt={bottleData?.name || load.bottleName || 'Bottle'} 
                              className="w-16 h-16 object-contain rounded"
                              isBottle
                            />
                          )}
                          {(bottleData?.name || load.bottleName) && (
                            <div className="flex-1">
                              <p className="font-medium text-gray-800">{bottleData?.name || load.bottleName}</p>
                              <p className="text-xs text-gray-500">ID: {load.id_bottle}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-600">Date:</span>
                          <span className="text-gray-900">{new Date(load.date).toLocaleDateString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-600">Time:</span>
                          <span className="text-gray-900">{load.time}</span>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-600">Quantity:</span>
                          <span className="text-gray-900 font-semibold">{load.quantity}</span>
                        </div>
                        {load.cost !== undefined && load.cost > 0 && (
                          <div className="flex justify-between">
                            <span className="font-medium text-gray-600">Cost:</span>
                            <span className="text-gray-900 font-semibold">${load.cost.toFixed(2)}</span>
                          </div>
                        )}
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
                  Total counts pending: {pendingLoads.length}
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
      </div>

      {/* Bottle Preview Modal */}
      {previewBottle && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75" onClick={() => setPreviewBottle(null)}>
          <div className="relative max-w-4xl max-h-[90vh] p-4">
            <button
              onClick={() => setPreviewBottle(null)}
              className="absolute top-2 right-2 bg-white rounded-full p-2 hover:bg-gray-100 z-10"
            >
              <FaEye />
            </button>
            <ImageView
              src={previewBottle.photo}
              alt={previewBottle.name || "Bottle"}
              className="max-w-full max-h-[85vh] object-contain"
              isBottle
            />
            <div className="mt-4 text-center text-white">
              <h3 className="text-xl font-bold">{previewBottle.name}</h3>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
