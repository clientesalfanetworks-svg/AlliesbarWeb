import { FaCheck, FaTrash, FaWineBottle, FaCheckDouble } from "react-icons/fa";

interface PendingLoad {
  id_bottle: string;
  id_station: number;
  quantity: number;
  sale_price: number;
  cost: number;
  id_supplier: string;
  invoice_number: string;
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
}

export default function PendingLoadsModal({
  open,
  onClose,
  pendingLoads,
  stations,
  suppliers,
  onConfirmLoad,
  onCancelLoad,
  onConfirmAll, // Nueva prop
  loading = false,
}: Props) {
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

              {pendingLoads.map((load, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-lg p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center">
                      <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-sm font-medium">
                        Bottle #{index + 1}
                      </span>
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
              ))}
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
    </div>
  );
}