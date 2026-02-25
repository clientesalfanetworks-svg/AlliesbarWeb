import React, { useState, useEffect } from "react";
import { FaEdit, FaTrash, FaSave, FaTimes, FaCheckCircle, FaCalendar, FaClock, FaUser, FaWineBottle, FaDollarSign, FaPlus, FaSearch, FaPrint } from "react-icons/fa";
import { MdEdit } from "react-icons/md";
import type { PhysicalInventory, PhysicalInventoryDetail } from "@/core/models/physicalInventory";
import ImageView from "@/components/ui/ImageView";
import DataTable from "@/components/ui/tables/DataTable";
import type { Column } from "@/components/ui/tables/DataTable";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { Toast } from "@/components/ui/Toast";
import { useStations } from "@/context/StationContext";
import { usePhysicalInventories } from "@/context/PhysicalInventoryContext";
import PhysicalInventoryAddBottlesModal from "@/components/inventory/PhysicalInventoryAddBottlesModal";
import { exportToPdf } from '@/lib/utils/reports/pdf';
import { useUserData } from '@/hooks/useUserData';
import { physicalInventoryService } from '@/services/physicalInventory';

interface PhysicalInventoryDetailsModalProps {
  open: boolean;
  onClose: () => void;
  inventory: PhysicalInventory | null;
  onUpdate?: (inventory: PhysicalInventory) => void;
  onDelete?: (id: number) => void;
}

const PhysicalInventoryDetailsModal: React.FC<PhysicalInventoryDetailsModalProps> = ({
  open,
  onClose,
  inventory,
  onUpdate,
  onDelete,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditingHeader, setIsEditingHeader] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [detailsLoaded, setDetailsLoaded] = useState(false);
  
  // Paginación de detalles
  const [detailsPage, setDetailsPage] = useState(1);
  const [detailsPagination, setDetailsPagination] = useState<{
    totalItems: number;
    itemsPerPage: number;
    currentPage: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
    totalQuantity: number;
    totalCost: number;
  } | null>(null);
  
  // Editable state
  const [editedInventory, setEditedInventory] = useState<PhysicalInventory | null>(null);
  const [editingDetailId, setEditingDetailId] = useState<number | null>(null);
  const [editingDetailData, setEditingDetailData] = useState<{quantity: number, cost?: number}>({quantity: 0, cost: undefined});

  // Stations
  const { stations, fetchStations } = useStations();
  const { fetchPaginatedPhysicalInventories } = usePhysicalInventories();
  const { getLogo, getDisplayName } = useUserData();
  const [stationSearchTerm, setStationSearchTerm] = useState("");
  const [showStationDropdown, setShowStationDropdown] = useState(false);

  // Add bottles modal
  const [showAddBottlesModal, setShowAddBottlesModal] = useState(false);
  
  // Search bottles in details
  const [bottleSearchTerm, setBottleSearchTerm] = useState("");

  // Confirmation dialogs
  const [showDeleteInventoryConfirm, setShowDeleteInventoryConfirm] = useState(false);
  const [showDeleteDetailConfirm, setShowDeleteDetailConfirm] = useState(false);
  const [showSaveDetailConfirm, setShowSaveDetailConfirm] = useState(false);
  const [showSaveHeaderConfirm, setShowSaveHeaderConfirm] = useState(false);
  const [showAddBottleConfirm, setShowAddBottleConfirm] = useState(false);
  const [detailToDelete, setDetailToDelete] = useState<number | null>(null);
  const [bottleToAdd, setBottleToAdd] = useState<{ bottle: any; quantity: number; cost?: number } | null>(null);

  // Toast for errors and success
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");

  // Función para cargar detalles de una página específica
  const loadDetailsPage = async (inventoryId: number, page: number, cleanDate: string) => {
    setIsLoadingDetails(true);
    
    try {
      const response = await fetchPaginatedPhysicalInventories({ 
        id: inventoryId, 
        page: page,
        limit: 10 
      });
      
      if (response.items && response.items.length > 0) {
        const fullInventory = response.items[0];
        
        // Guardar información de paginación
        const pagination = response.pagination;
        if (pagination) {
          // Intentar obtener totalQuantity y totalCost de diferentes formas
          const totalQty = (pagination as any).totalQuantity || 0;
          const totalCst = (pagination as any).totalCost || 0;
          
          setDetailsPagination({
            totalItems: pagination.totalItems || 0,
            itemsPerPage: pagination.itemsPerPage || 10,
            currentPage: pagination.currentPage || page,
            totalPages: pagination.totalPages || 1,
            hasNextPage: pagination.hasNextPage || false,
            hasPreviousPage: pagination.hasPreviousPage || false,
            totalQuantity: totalQty,
            totalCost: totalCst,
          });
        }
        
        setEditedInventory({
          ...fullInventory,
          date: cleanDate,
          details: fullInventory.details || []
        });
        setDetailsPage(page);
      } else {
        setEditedInventory({
          id: inventoryId,
          name: inventory?.name || "",
          date: cleanDate,
          time: inventory?.time || "",
          is_baseline: inventory?.is_baseline || false,
          details: []
        } as PhysicalInventory);
      }
    } catch (err) {
      setToastMessage("Error loading inventory details");
      setToastType("error");
      setShowToast(true);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  // Initialize edited inventory when modal opens AND load full details
  useEffect(() => {
    if (inventory && open && !detailsLoaded) {
      // Limpiar fecha si tiene T00:00:00.000Z
      let cleanDate = inventory.date;
      if (cleanDate.includes('T')) {
        cleanDate = cleanDate.split('T')[0];
      }
      
      // Si el inventario no tiene detalles (viene de la lista general),
      // cargar los detalles usando el endpoint paginado con filtro id
      if (!inventory.details || inventory.details.length === 0) {
        loadDetailsPage(inventory.id, 1, cleanDate).then(() => {
          setDetailsLoaded(true);
        });
      } else {
        // Ya tiene detalles, usar directamente
        setEditedInventory({...inventory, date: cleanDate, details: inventory.details ? [...inventory.details] : []});
        
        // Calcular totales locales si ya tiene detalles
        const localTotalQuantity = inventory.details.reduce((sum, d) => sum + d.quantity, 0);
        const localTotalCost = inventory.details.reduce((sum, d) => sum + (d.total_cost || 0), 0);
        setDetailsPagination({
          totalItems: inventory.details.length,
          itemsPerPage: inventory.details.length,
          currentPage: 1,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
          totalQuantity: localTotalQuantity,
          totalCost: localTotalCost,
        });
        
        setDetailsLoaded(true);
      }
    }
  }, [inventory, open, detailsLoaded]);

  // Load stations when modal opens and reset details loaded flag when closed
  useEffect(() => {
    if (open) {
      fetchStations().catch(err => console.error("Error loading stations:", err));
    } else {
      // Reset cuando se cierra el modal
      setDetailsLoaded(false);
      setBottleSearchTerm("");
      setDetailsPage(1);
      setDetailsPagination(null);
      
      // Refrescar la lista principal silenciosamente
      if (!open) {
        fetchPaginatedPhysicalInventories().catch(err => 
          console.error("Error refrescando lista:", err)
        );
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open || !inventory || !editedInventory) return null;

  const handleDelete = async () => {
    if (!inventory.id) return;
    
    setIsDeleting(true);
    try {
      if (onDelete) {
        await onDelete(inventory.id);
        onClose();
      }
    } finally {
      setIsDeleting(false);
      setShowDeleteInventoryConfirm(false);
    }
  };

  const handleSaveChanges = async () => {
    if (!editedInventory) return;
    
    setIsSaving(true);
    try {
      // Usar el nuevo endpoint para actualizar solo el header
      await physicalInventoryService.updateHeader(editedInventory.id, {
        name: editedInventory.name,
        date: editedInventory.date,
        time: editedInventory.time,
        is_baseline: editedInventory.is_baseline,
        id_station: editedInventory.id_station,
      });
      
      setIsEditingHeader(false);
      setShowSaveHeaderConfirm(false);
      setToastMessage("Header updated successfully");
      setToastType("success");
      setShowToast(true);
      
      // Recargar datos actualizados
      await loadDetailsPage(editedInventory.id, detailsPage, editedInventory.date);
    } catch (error: any) {
      console.error("Error saving header:", error);
      const message = error?.response?.data?.message || error?.message || "Failed to save header";
      setToastMessage(message);
      setToastType("error");
      setShowToast(true);
      setShowSaveHeaderConfirm(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateHeader = (field: keyof PhysicalInventory, value: any) => {
    if (!editedInventory) return;
    setEditedInventory({...editedInventory, [field]: value});
  };

  const handleAddBottle = async (bottle: any, quantity: number, cost?: number) => {
    // Guardar datos y mostrar confirmación
    setBottleToAdd({ bottle, quantity, cost });
    setShowAddBottleConfirm(true);
    
    // Return a promise that resolves when the bottle is confirmed
    return new Promise<void>((resolve, reject) => {
      // Store resolve/reject for later use
      (window as any).__addBottleResolve = resolve;
      (window as any).__addBottleReject = reject;
    });
  };

  // Direct add bottle without confirmation - for batch operations
  const handleAddBottleDirect = async (bottle: any, quantity: number, cost?: number) => {
    if (!editedInventory) throw new Error("No inventory selected");

    try {
      await physicalInventoryService.addBottle(editedInventory.id, {
        id_bottle: bottle.id,
        quantity: quantity,
        cost: cost,
      });

      // Recargar datos actualizados silently
      await loadDetailsPage(editedInventory.id, detailsPage, editedInventory.date);
    } catch (error: any) {
      console.error("Error adding bottle:", error);
      throw error; // Re-throw to let caller handle
    }
  };

  const handleAddBottleConfirm = async () => {
    if (!editedInventory || !bottleToAdd) return;

    setIsSaving(true);
    try {
      // Usar el nuevo endpoint para agregar botella
      await physicalInventoryService.addBottle(editedInventory.id, {
        id_bottle: bottleToAdd.bottle.id,
        quantity: bottleToAdd.quantity,
        cost: bottleToAdd.cost,
      });

      setShowAddBottleConfirm(false);
      setBottleToAdd(null);
      // Don't close the add bottles modal - let user continue adding
      // setShowAddBottlesModal(false);
      setToastMessage("Bottle added successfully");
      setToastType("success");
      setShowToast(true);

      // Recargar datos actualizados
      await loadDetailsPage(editedInventory.id, detailsPage, editedInventory.date);
      
      // Resolve the promise
      if ((window as any).__addBottleResolve) {
        (window as any).__addBottleResolve();
        delete (window as any).__addBottleResolve;
      }
    } catch (error: any) {
      console.error("Error adding bottle:", error);
      const message = error?.response?.data?.message || error?.message || "Failed to add bottle";
      setToastMessage(message);
      setToastType("error");
      setShowToast(true);
      setShowAddBottleConfirm(false);
      setBottleToAdd(null);
      
      // Reject the promise
      if ((window as any).__addBottleReject) {
        (window as any).__addBottleReject(error);
        delete (window as any).__addBottleReject;
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveDetailConfirm = async () => {
    if (!editedInventory || editingDetailId === null) return;
    
    setIsSaving(true);
    try {
      // Usar el nuevo endpoint para actualizar el detalle
      await physicalInventoryService.updateDetail(editingDetailId, {
        quantity: editingDetailData.quantity,
        cost: editingDetailData.cost,
      });

      setEditingDetailId(null);
      setShowSaveDetailConfirm(false);
      setToastMessage("Detail updated successfully");
      setToastType("success");
      setShowToast(true);

      // Recargar datos actualizados
      await loadDetailsPage(editedInventory.id, detailsPage, editedInventory.date);
    } catch (error: any) {
      console.error("Error saving detail:", error);
      const message = error?.response?.data?.message || error?.message || "Failed to save changes";
      setToastMessage(message);
      setToastType("error");
      setShowToast(true);
      setShowSaveDetailConfirm(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteDetailConfirm = async () => {
    if (!editedInventory || detailToDelete === null) return;
    
    setIsSaving(true);
    try {
      // Usar el nuevo endpoint para eliminar el detalle
      await physicalInventoryService.removeDetail(detailToDelete);

      setDetailToDelete(null);
      setShowDeleteDetailConfirm(false);
      setToastMessage("Item deleted successfully");
      setToastType("success");
      setShowToast(true);

      // Recargar datos actualizados
      await loadDetailsPage(editedInventory.id, detailsPage, editedInventory.date);
    } catch (error: any) {
      console.error("Error deleting detail:", error);
      const message = error?.response?.data?.message || error?.message || "Failed to delete item";
      setToastMessage(message);
      setToastType("error");
      setShowToast(true);
      setShowDeleteDetailConfirm(false);
      setDetailToDelete(null);
    } finally {
      setIsSaving(false);
    }
  };


  // Filter bottles by search term
  const filteredDetails = editedInventory.details?.filter(detail => {
    if (!bottleSearchTerm.trim()) return true;
    const searchLower = bottleSearchTerm.toLowerCase();
    return (
      detail.bottle?.name?.toLowerCase().includes(searchLower) ||
      detail.bottle?.brand?.toLowerCase().includes(searchLower) ||
      detail.bottle?.category?.toLowerCase().includes(searchLower) ||
      detail.bottle?.barcode?.toLowerCase().includes(searchLower)
    );
  }) || [];

  // Define columns for DataTable
  const columns: Column[] = [
    {
      key: "bottle",
      title: "Bottle",
      render: (detail: PhysicalInventoryDetail) => (
        <div className="flex items-center gap-3">
          {detail.bottle?.photo && (
            <ImageView
              src={detail.bottle.photo}
              alt={detail.bottle.name || "Bottle"}
              className="h-12 w-12 rounded-lg object-cover flex-shrink-0"
              isBottle
            />
          )}
          <div className="min-w-0 flex-1">
            <p 
              className="font-medium text-gray-900 truncate" 
              title={detail.bottle?.name || "N/A"}
            >
              {detail.bottle?.name || "N/A"}
            </p>
            <p className="text-sm text-gray-500 truncate">
              {detail.bottle?.brand || "N/A"} • {detail.bottle?.category || "N/A"}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "quantity",
      title: "Quantity",
      render: (detail: PhysicalInventoryDetail) => {
        if (editingDetailId === detail.id) {
          return (
            <input
              type="number"
              min="0"
              value={editingDetailData.quantity}
              onChange={(e) => setEditingDetailData({...editingDetailData, quantity: Number(e.target.value)})}
              className="w-24 px-2 py-1 border border-blue-500 rounded focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
          );
        }
        return <span className="font-semibold text-gray-900">{detail.quantity}</span>;
      },
    },
    {
      key: "cost",
      title: "Unit Cost",
      render: (detail: PhysicalInventoryDetail) => {
        if (editingDetailId === detail.id) {
          return (
            <input
              type="number"
              min="0"
              step="0.01"
              value={editingDetailData.cost || ""}
              onChange={(e) => setEditingDetailData({...editingDetailData, cost: e.target.value ? Number(e.target.value) : undefined})}
              className="w-24 px-2 py-1 border border-blue-500 rounded focus:ring-2 focus:ring-blue-500"
              placeholder="Optional"
            />
          );
        }
        return (
          <span className="text-gray-700">
            {detail.cost != null ? `$${detail.cost.toFixed(2)}` : "-"}
          </span>
        );
      },
    },
    {
      key: "total_cost",
      title: "Total Cost",
      render: (detail: PhysicalInventoryDetail) => (
        <span className="font-semibold text-gray-900">
          {detail.total_cost != null ? `$${detail.total_cost.toFixed(2)}` : "-"}
        </span>
      ),
    },
    {
      key: "actions",
      title: "Actions",
      render: (detail: PhysicalInventoryDetail) => {
        const isThisRowEditing = editingDetailId === detail.id;
        const isAnotherRowEditing = editingDetailId !== null && !isThisRowEditing;

        return (
          <div className="flex items-center gap-2">
            {/* Edit/Cancel button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (isThisRowEditing) {
                  // Cancelar edición
                  setEditingDetailId(null);
                  setEditingDetailData({quantity: 0, cost: undefined});
                } else if (!isAnotherRowEditing) {
                  // Iniciar edición
                  setEditingDetailId(detail.id || null);
                  setEditingDetailData({
                    quantity: detail.quantity,
                    cost: detail.cost
                  });
                }
              }}
              className={`text-xl ${isAnotherRowEditing ? 'text-gray-300 cursor-not-allowed' : 'text-accent hover:text-accent-dark'} transition-colors`}
              disabled={isAnotherRowEditing}
              title={isThisRowEditing ? "Cancel" : "Edit"}
            >
              {isThisRowEditing ? <FaTimes /> : <FaEdit />}
            </button>

            {/* Save button - solo visible cuando se está editando este row */}
            {isThisRowEditing && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowSaveDetailConfirm(true);
                }}
                className="text-xl text-green-600 hover:text-green-700 transition-colors"
                title="Save"
              >
                <FaSave />
              </button>
            )}

            {/* Delete button - solo visible cuando NO se está editando ningún row */}
            {!isThisRowEditing && !isAnotherRowEditing && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (detail.id) {
                    setDetailToDelete(detail.id);
                    setShowDeleteDetailConfirm(true);
                  }
                }}
                className="text-xl text-red-600 hover:text-red-700 transition-colors"
                title="Delete"
              >
                <FaTrash />
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-[#092360] rounded-t-lg px-6 py-4 flex justify-between items-center text-white">
          <div className="flex items-center gap-3 flex-1">
            <FaWineBottle className="text-2xl" />
            <div className="flex-1">
              {isEditingHeader ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editedInventory.name || ""}
                    onChange={(e) => handleUpdateHeader("name", e.target.value)}
                    className="px-2 py-1 rounded text-gray-900 text-lg font-bold w-full max-w-md"
                  />
                  <button
                    onClick={() => setIsEditingHeader(false)}
                    className="text-white hover:text-gray-200 p-1"
                    title="Cancel"
                  >
                    <FaTimes />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold">{editedInventory.name || "Physical Inventory"}</h3>
                  <button
                    onClick={() => setIsEditingHeader(true)}
                    className="bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-lg flex items-center gap-2 transition-colors text-sm font-semibold"
                    title="Edit header information"
                  >
                    <MdEdit />
                    <span>Edit</span>
                  </button>
                </div>
              )}
              <p className="text-sm text-blue-200">
                Inventory Details • {detailsPagination?.totalItems || 0} total items
                {detailsPagination && detailsPagination.totalPages > 1 && 
                  ` • Page ${detailsPagination.currentPage} of ${detailsPagination.totalPages}`
                }
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 transition-colors text-2xl"
          >
            ×
          </button>
        </div>

        {/* Editing Mode Banner */}
        {isEditingHeader && (
          <div className="bg-amber-50 border-l-4 border-amber-500 px-6 py-3 flex items-center gap-3">
            <MdEdit className="text-amber-600 text-xl" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-amber-900">Edit Mode Active</p>
              <p className="text-xs text-amber-700">You are currently editing the inventory header. Click "Save Changes" when finished.</p>
            </div>
            <button
              onClick={() => setIsEditingHeader(false)}
              className="text-amber-600 hover:text-amber-700 text-sm font-medium"
            >
              Exit Edit Mode
            </button>
          </div>
        )}

        {/* Info Section - Editable */}
        <div className={`px-6 py-4 bg-gray-50 border-b ${isEditingHeader ? 'border-amber-300 border-2' : 'border-gray-200'}`}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Date */}
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-3 rounded-lg">
                <FaCalendar className="text-[#092360]" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500 uppercase font-medium">Date</p>
                {isEditingHeader ? (
                  <input
                    type="date"
                    value={editedInventory.date}
                    onChange={(e) => handleUpdateHeader("date", e.target.value)}
                    className="text-sm font-semibold text-gray-900 border border-blue-500 rounded px-1"
                  />
                ) : (
                  <p className="text-sm font-semibold text-gray-900">{editedInventory.date}</p>
                )}
              </div>
            </div>

            {/* Time */}
            <div className="flex items-center gap-3">
              <div className="bg-purple-100 p-3 rounded-lg">
                <FaClock className="text-purple-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500 uppercase font-medium">Time</p>
                {isEditingHeader ? (
                  <input
                    type="time"
                    value={editedInventory.time}
                    onChange={(e) => handleUpdateHeader("time", e.target.value)}
                    className="text-sm font-semibold text-gray-900 border border-blue-500 rounded px-1"
                  />
                ) : (
                  <p className="text-sm font-semibold text-gray-900">{editedInventory.time}</p>
                )}
              </div>
            </div>

            {/* User */}
            <div className="flex items-center gap-3">
              <div className="bg-green-100 p-3 rounded-lg">
                <FaUser className="text-green-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-medium">Created By</p>
                <p className="text-sm font-semibold text-gray-900">
                  {inventory.user?.name || "N/A"}
                </p>
              </div>
            </div>

            {/* Baseline Badge */}
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-lg ${editedInventory.is_baseline ? "bg-amber-100" : "bg-gray-100"}`}>
                <FaCheckCircle className={editedInventory.is_baseline ? "text-amber-600" : "text-gray-400"} />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500 uppercase font-medium">Status</p>
                {isEditingHeader ? (
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editedInventory.is_baseline}
                      onChange={(e) => handleUpdateHeader("is_baseline", e.target.checked)}
                      className="h-4 w-4 text-amber-600 focus:ring-amber-500 border-gray-300 rounded"
                    />
                    <span className={`text-sm font-semibold ${editedInventory.is_baseline ? "text-amber-600" : "text-gray-600"}`}>
                      Baseline
                    </span>
                  </label>
                ) : (
                  <p className={`text-sm font-semibold ${editedInventory.is_baseline ? "text-amber-600" : "text-gray-600"}`}>
                    {editedInventory.is_baseline ? "Baseline" : "Regular"}
                  </p>
                )}
              </div>
            </div>

            {/* Station Selector */}
            <div className="flex items-center gap-3">
              <div className="bg-indigo-100 p-3 rounded-lg">
                <FaWineBottle className="text-indigo-600" />
              </div>
              <div className="flex-1 relative">
                <p className="text-xs text-gray-500 uppercase font-medium">Station</p>
                {isEditingHeader ? (
                  <>
                    <input
                      type="text"
                      value={stationSearchTerm || (editedInventory.id_station ? stations.find(s => s.id === editedInventory.id_station)?.type : "All Stations")}
                      onChange={(e) => setStationSearchTerm(e.target.value)}
                      onFocus={() => setShowStationDropdown(true)}
                      onBlur={() => setTimeout(() => setShowStationDropdown(false), 200)}
                      placeholder="Search station..."
                      className="text-sm font-semibold text-gray-900 border border-blue-500 rounded px-1 w-full"
                    />
                    {showStationDropdown && (
                      <div className="absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                        <div
                          onClick={() => {
                            handleUpdateHeader("id_station", undefined);
                            setStationSearchTerm("All Stations");
                            setShowStationDropdown(false);
                          }}
                          className="p-2 hover:bg-gray-100 cursor-pointer border-b"
                        >
                          <p className="text-sm font-medium">All Stations</p>
                        </div>
                        {stations
                          .filter(station => 
                            !stationSearchTerm || 
                            station.type.toLowerCase().includes(stationSearchTerm.toLowerCase())
                          )
                          .map((station) => (
                            <div
                              key={station.id}
                              onClick={() => {
                                handleUpdateHeader("id_station", station.id);
                                setStationSearchTerm(station.type);
                                setShowStationDropdown(false);
                              }}
                              className="p-2 hover:bg-gray-100 cursor-pointer"
                            >
                              <p className="text-sm font-medium">{station.type}</p>
                            </div>
                          ))}
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-sm font-semibold text-gray-900">
                    {editedInventory.id_station ? stations.find(s => s.id === editedInventory.id_station)?.type || "Unknown" : "All Stations"}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Search and Quick Print */}
        <div className="px-4 md:px-6 py-3 bg-white border-b border-gray-200">
          <div className="flex flex-col md:flex-row gap-3 items-start md:items-center">
            {/* Search Bottles */}
            <div className="relative flex-1 w-full">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={bottleSearchTerm}
                onChange={(e) => setBottleSearchTerm(e.target.value)}
                placeholder="Search bottles by name, brand, category, or barcode..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
            </div>
            
            {/* Quick Print Button */}
            <button
              onClick={async () => {
                if (!inventory) return;
                try {
                  setIsLoadingDetails(true);
                  
                  const response = await fetchPaginatedPhysicalInventories({ 
                    id: inventory.id,
                    activatePaginated: false // false trae todos los detalles sin paginar
                  });
                  
                  if (response.items && response.items.length > 0) {
                    const fullInventory = response.items[0];
                    
                    // Mapear datos al formato esperado por el PDF
                    const pdfData = fullInventory.details?.map((detail: any) => ({
                      "Bottle": detail.bottle?.name || "N/A",
                      "Brand": detail.bottle?.brand || "N/A",
                      "Category": detail.bottle?.category || "N/A",
                      "Type": detail.bottle?.type || "N/A",
                      "Quantity": detail.quantity || 0,
                      "Unit Cost": detail.cost != null ? `$${detail.cost.toFixed(2)}` : "-",
                      "Total Cost": detail.total_cost != null ? `$${detail.total_cost.toFixed(2)}` : "-",
                    })) || [];
                    
                    // Calcular totales
                    const totalQuantity = fullInventory.details?.reduce((sum: number, d: any) => sum + d.quantity, 0) || 0;
                    const totalCost = fullInventory.details?.reduce((sum: number, d: any) => sum + (d.total_cost || 0), 0) || 0;
                    
                    // Información adicional para el encabezado
                    const extraHeaderInfo = [
                      { label: "Date:", value: new Date(fullInventory.date).toLocaleDateString() },
                      { label: "Time:", value: fullInventory.time || "N/A" },
                      { label: "Created by:", value: fullInventory.user?.name || "N/A" },
                      { label: "Station:", value: fullInventory.id_station ? (stations.find(s => s.id === fullInventory.id_station)?.type || "Unknown") : "All Stations" },
                      { label: "Total Items:", value: fullInventory.details?.length || 0 },
                      { label: "Total Quantity:", value: totalQuantity },
                      { label: "Total Cost:", value: `$${totalCost.toFixed(2)}` },
                    ];
                    
                    // Generar y descargar PDF con el nombre del inventario
                    await exportToPdf(
                      pdfData,
                      fullInventory.name || "Physical Inventory",
                      {
                        getLogo,
                        getDisplayName,
                        groupType: 'general'
                      },
                      extraHeaderInfo
                    );
                  }
                } catch (err) {
                  console.error("Error generando PDF:", err);
                  setToastMessage("Error generating PDF report");
                  setToastType("error");
                  setShowToast(true);
                } finally {
                  setIsLoadingDetails(false);
                }
              }}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors text-sm whitespace-nowrap"
            >
              <FaPrint />
              <span>Quick Print PDF</span>
            </button>
          </div>
        </div>

        {/* Totals Section */}
        <div className="px-4 md:px-6 py-3 bg-blue-50 border-b border-blue-100">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 md:gap-6">
              <div className="flex items-center gap-2">
                <FaWineBottle className="text-[#092360]" />
                <span className="text-xs md:text-sm text-gray-600">Total Items:</span>
                <span className="text-base md:text-lg font-bold text-[#092360]">{detailsPagination?.totalItems}</span>
              </div>
              <div className="flex items-center gap-2">
                <FaDollarSign className="text-green-600" />
                <span className="text-xs md:text-sm text-gray-600">Total Cost:</span>
                <span className="text-base md:text-lg font-bold text-green-600">
                  ${detailsPagination?.totalCost.toFixed(2) || 0}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 w-full md:w-auto">
              <button
                onClick={() => setShowAddBottlesModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 md:px-4 py-1.5 md:py-2 rounded-lg flex items-center gap-1.5 md:gap-2 transition-colors text-sm md:text-base justify-center"
              >
                <FaPlus className="text-sm md:text-base" />
                <span className="whitespace-nowrap">Add Bottles</span>
              </button>
              {onUpdate && (
                <button
                  onClick={() => setShowSaveHeaderConfirm(true)}
                  disabled={isSaving}
                  className="bg-green-600 hover:bg-green-700 text-white px-3 md:px-4 py-1.5 md:py-2 rounded-lg flex items-center gap-1.5 md:gap-2 transition-colors disabled:bg-green-400 text-sm md:text-base flex-1 md:flex-initial justify-center"
                >
                  <FaSave className="text-sm md:text-base" />
                  <span className="whitespace-nowrap">{isSaving ? "Saving..." : "Save Header"}</span>
                </button>
              )}
              {onDelete && (
                <button
                  onClick={() => setShowDeleteInventoryConfirm(true)}
                  disabled={isDeleting || isSaving}
                  className="bg-red-600 hover:bg-red-700 text-white px-3 md:px-4 py-1.5 md:py-2 rounded-lg flex items-center gap-1.5 md:gap-2 transition-colors disabled:bg-red-400 text-sm md:text-base justify-center"
                >
                  <FaTrash className="text-sm md:text-base" />
                  <span className="whitespace-nowrap">{isDeleting ? "Deleting..." : "Delete"}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Details Table */}
        <div className="flex-1 overflow-auto p-6">
          {isLoadingDetails ? (
            <div className="flex flex-col items-center justify-center h-64">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-500">Loading inventory details...</p>
            </div>
          ) : editedInventory.details && editedInventory.details.length > 0 ? (
            <>
              {filteredDetails.length > 0 ? (
                <DataTable
                  columns={columns}
                  data={filteredDetails}
                  showViewToggle={false}
                  showDefaultViewButton={false}
                  actionColumn={false}
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                  <FaSearch className="text-6xl mb-4 opacity-20" />
                  <p className="text-lg font-medium">No bottles found matching "{bottleSearchTerm}"</p>
                  <button
                    onClick={() => setBottleSearchTerm("")}
                    className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Clear search
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-gray-400">
              <FaWineBottle className="text-6xl mb-4 opacity-20" />
              <p className="text-lg font-medium">No items in this inventory</p>
            </div>
          )}
        </div>

        {/* Pagination Controls */}
        {detailsPagination && detailsPagination.totalPages > 1 && !bottleSearchTerm && (
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Showing {((detailsPagination.currentPage - 1) * detailsPagination.itemsPerPage) + 1} to {Math.min(detailsPagination.currentPage * detailsPagination.itemsPerPage, detailsPagination.totalItems)} of {detailsPagination.totalItems} items
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    if (inventory && detailsPagination.hasPreviousPage) {
                      let cleanDate = inventory.date;
                      if (cleanDate.includes('T')) {
                        cleanDate = cleanDate.split('T')[0];
                      }
                      loadDetailsPage(inventory.id, detailsPage - 1, cleanDate);
                    }
                  }}
                  disabled={!detailsPagination.hasPreviousPage || isLoadingDetails}
                  className="px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium text-gray-700"
                >
                  Previous
                </button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: detailsPagination.totalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => {
                        if (inventory && page !== detailsPage) {
                          let cleanDate = inventory.date;
                          if (cleanDate.includes('T')) {
                            cleanDate = cleanDate.split('T')[0];
                          }
                          loadDetailsPage(inventory.id, page, cleanDate);
                        }
                      }}
                      disabled={isLoadingDetails}
                      className={`px-3 py-2 rounded-lg text-sm font-medium ${
                        page === detailsPage
                          ? 'bg-blue-600 text-white'
                          : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => {
                    if (inventory && detailsPagination.hasNextPage) {
                      let cleanDate = inventory.date;
                      if (cleanDate.includes('T')) {
                        cleanDate = cleanDate.split('T')[0];
                      }
                      loadDetailsPage(inventory.id, detailsPage + 1, cleanDate);
                    }
                  }}
                  disabled={!detailsPagination.hasNextPage || isLoadingDetails}
                  className="px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium text-gray-700"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Bottles Modal */}
      <PhysicalInventoryAddBottlesModal
        open={showAddBottlesModal}
        onClose={() => setShowAddBottlesModal(false)}
        onAddBottle={handleAddBottle}
        onAddBottleDirect={handleAddBottleDirect}
        existingBottleIds={editedInventory?.details?.map(d => d.id_bottle) || []}
      />

      {/* Confirm Dialogs */}
      <ConfirmDialog
        isOpen={showDeleteInventoryConfirm}
        title="Delete Inventory"
        message="Are you sure you want to delete this entire physical inventory? This action cannot be undone."
        confirmText="Yes, Delete"
        cancelText="Cancel"
        onConfirm={handleDelete}
        onClose={() => setShowDeleteInventoryConfirm(false)}
        type="danger"
        isLoading={isDeleting}
      />

      <ConfirmDialog
        isOpen={showDeleteDetailConfirm}
        title="Remove Item"
        message="Are you sure you want to remove this item from the inventory? This change will be saved immediately."
        confirmText="Yes, Remove"
        cancelText="Cancel"
        onConfirm={handleDeleteDetailConfirm}
        onClose={() => {
          setShowDeleteDetailConfirm(false);
          setDetailToDelete(null);
        }}
        type="danger"
        isLoading={isSaving}
      />

      <ConfirmDialog
        isOpen={showSaveDetailConfirm}
        title="Save Changes"
        message="Save the changes to this item? The inventory will be updated immediately."
        confirmText="Save"
        cancelText="Cancel"
        onConfirm={handleSaveDetailConfirm}
        onClose={() => setShowSaveDetailConfirm(false)}
        type="info"
        isLoading={isSaving}
      />

      <ConfirmDialog
        isOpen={showSaveHeaderConfirm}
        title="Save Header Changes"
        message="Are you sure you want to save changes to the inventory header (name, date, time, station, baseline)?"
        confirmText="Yes, Save"
        cancelText="Cancel"
        onConfirm={handleSaveChanges}
        onClose={() => setShowSaveHeaderConfirm(false)}
        type="info"
        isLoading={isSaving}
      />

      {/* Add Bottle Confirmation */}
      <ConfirmDialog
        isOpen={showAddBottleConfirm}
        title="Add Bottle"
        message={`Add ${bottleToAdd?.bottle?.name} (Qty: ${bottleToAdd?.quantity}, Cost: $${bottleToAdd?.cost?.toFixed(2) || '0.00'}) to this inventory?`}
        confirmText="Yes, Add"
        cancelText="Cancel"
        onConfirm={handleAddBottleConfirm}
        onClose={() => {
          setShowAddBottleConfirm(false);
          setBottleToAdd(null);
        }}
        type="info"
        isLoading={isSaving}
      />

      {/* Toast */}
      {showToast && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={() => setShowToast(false)}
        />
      )}
    </div>
  );
};

export default PhysicalInventoryDetailsModal;
