import React, { useState, useEffect } from "react";
import { FaTimes, FaCheckCircle, FaChevronLeft, FaChevronRight } from "react-icons/fa";

interface BottleItem {
  id: number;
  bottle: {
    name: string;
    brand: string;
    photo?: string;
    milliliters: number;
  };
  status: string;
  lastUseML: number;
  station?: {
    type: string;
  };
}

interface BottleSelectionModalProps {
  open: boolean;
  onClose: () => void;
  items?: BottleItem[];
  bottles?: any[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  } | null;
  onConfirm?: (selectedIds: number[]) => void;
  onConfirmSelection?: (selectedIds: number[]) => void;
  onPageChange: (page: number) => void;
  loading?: boolean;
  mode?: 'transfer' | 'empty'; // Agregar modo para cambiar el texto
}

const BottleSelectionModal: React.FC<BottleSelectionModalProps> = ({
  open,
  onClose,
  items,
  bottles,
  pagination,
  onConfirm,
  onConfirmSelection,
  onPageChange,
  loading = false,
  mode = 'transfer', // Default a transfer
}) => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [selectAllPages, setSelectAllPages] = useState(false);

  // Unificar items y bottles
  const bottleItems = items || bottles || [];

  // Limpiar selecciones cuando cambie el modo, se abra o se cierre el modal
  useEffect(() => {
    if (open) {
      // Limpiar al abrir
      setSelectedIds([]);
      setSelectAllPages(false);
    } else {
      // Limpiar al cerrar (después de un pequeño delay para evitar parpadeos)
      const timer = setTimeout(() => {
        setSelectedIds([]);
        setSelectAllPages(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [open, mode]);

  if (!open) return null;

  // Textos según el modo
  const modeText = mode === 'empty' ? 'Mark as Empty' : 'Transfer';

  const toggleSelection = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
    // Si desmarcas algo, desactivar "select all pages"
    if (selectAllPages && selectedIds.includes(id)) {
      setSelectAllPages(false);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === bottleItems.length && bottleItems.length > 0) {
      // Deseleccionar todos de esta página
      const currentPageIds = bottleItems.map((item: any) => item.id);
      setSelectedIds((prev) => prev.filter(id => !currentPageIds.includes(id)));
    } else {
      // Seleccionar todos de esta página
      const currentPageIds = bottleItems.map((item: any) => item.id);
      setSelectedIds((prev) => {
        const newIds = [...prev];
        currentPageIds.forEach(id => {
          if (!newIds.includes(id)) {
            newIds.push(id);
          }
        });
        return newIds;
      });
    }
    setSelectAllPages(false);
  };

  const isPageFullySelected = () => {
    if (bottleItems.length === 0) return false;
    return bottleItems.every((item: any) => selectedIds.includes(item.id));
  };

  const handleConfirm = () => {
    const callback = onConfirmSelection || onConfirm;
    if (!callback) return;
    
    if (selectAllPages) {
      // Si seleccionó todas las páginas, pasar un indicador especial
      callback([-1]); // -1 indica "todas las botellas"
    } else {
      callback(selectedIds);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header con gradiente azul brillante */}
        <div className="relative h-24 bg-navy-700  overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-between px-6">
            <div>
              <h2 className="text-xl font-bold text-white">
                Select Bottles to {modeText}
              </h2>
              <p className="text-sm text-white/90 mt-1">
                {pagination?.totalItems || 0} bottles found • {selectedIds.length} selected
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-white hover:bg-white/20 rounded-full transition-colors"
            >
              <FaTimes className="text-xl" />
            </button>
          </div>
        </div>

        {/* Select All Options */}
        <div className="p-4 bg-accent/5 border-b border-accent/10 space-y-2">
          <label className="flex items-center space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isPageFullySelected()}
              onChange={toggleSelectAll}
              className="w-4 h-4 text-accent rounded focus:ring-accent"
            />
            <span className="text-sm font-medium text-gray-800">
              Select all on this page ({bottleItems.length})
            </span>
          </label>

          {pagination && pagination.totalPages > 1 && (
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={selectAllPages}
                onChange={(e) => {
                  setSelectAllPages(e.target.checked);
                  if (e.target.checked) {
                    setSelectedIds(bottleItems.map((item: any) => item.id));
                  }
                }}
                className="w-4 h-4 text-accent rounded focus:ring-accent"
              />
              <span className="text-sm font-medium text-gray-800">
                Select all bottles ({pagination?.totalItems || 0}) across all pages
              </span>
            </label>
          )}
        </div>

        {/* Bottles List */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
            </div>
          ) : bottleItems.length > 0 ? (
            <div className="space-y-2">
              {bottleItems.map((item: any) => (
                <div
                  key={item.id}
                  onClick={() => toggleSelection(item.id)}
                  className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedIds.includes(item.id)
                      ? "border-accent bg-accent/5"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex-shrink-0 mr-4">
                    {selectedIds.includes(item.id) ? (
                      <FaCheckCircle className="text-2xl text-accent" />
                    ) : (
                      <div className="w-6 h-6 border-2 border-gray-300 rounded-full"></div>
                    )}
                  </div>

                  {item.bottle.photo && (
                    <img
                      src={item.bottle.photo}
                      alt={item.bottle.name}
                      className="w-16 h-16 object-cover rounded mr-4"
                    />
                  )}

                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">
                      {item.bottle.name}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {item.bottle.brand} • {item.bottle.milliliters}ml
                    </p>
                    <div className="flex items-center space-x-4 mt-1">
                      <span className="text-xs text-gray-500">ID: {item.id}</span>
                      <span className="text-xs text-gray-500">
                        Status: {item.status}
                      </span>
                      {item.station && (
                        <span className="text-xs text-gray-500">
                          Station: {item.station.type}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              No bottles found
            </div>
          )}
        </div>

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t bg-gray-50">
            <button
              onClick={() => onPageChange(pagination.currentPage - 1)}
              disabled={!pagination.hasPreviousPage || loading}
              className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              <FaChevronLeft />
              <span>Previous</span>
            </button>

            <span className="text-sm text-gray-600">
              Page {pagination.currentPage} of {pagination.totalPages}
            </span>

            <button
              onClick={() => onPageChange(pagination.currentPage + 1)}
              disabled={!pagination.hasNextPage || loading}
              className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              <span>Next</span>
              <FaChevronRight />
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-4 border-t">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={(selectedIds.length === 0 && !selectAllPages) || loading}
            className="px-6 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {modeText} {selectAllPages ? (pagination?.totalItems || 0) : selectedIds.length} Bottle
            {(selectAllPages ? (pagination?.totalItems || 0) : selectedIds.length) !== 1 ? "s" : ""}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BottleSelectionModal;
