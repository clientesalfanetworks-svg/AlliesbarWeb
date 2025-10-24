import React, { useState, useEffect } from "react";
import {
  FaTimes,
  FaQrcode,
  FaSearch,
  FaPlus,
  FaCocktail,
  FaBox,
  FaUser,
  FaCreditCard,
  FaShoppingCart,
  FaEdit,
  FaTrash,
} from "react-icons/fa";
import { useStations } from "@/context/StationContext";
import { useInventories } from "@/context/InventoryContext";
import { useCocktails } from "@/context/CocktailContext";
import type {
  CreatePointSaleDTO,
  UpdatePointSaleDTO,
  PointSaleCocktailDto,
  PointSaleInventoryDto,
  PointSaleCocktailDtoUpdate,
  PointSaleInventoryDtoUpdate,
  PointSale,
} from "@/core/models/point-sale";
import { PaymentMethod, PaymentMethodLabels } from "@/core/models/point-sale";
import { InventoryStatus, type Inventory } from "@/core/models/inventory";
import type { Cocktail } from "@/core/models/cocktail";
import QrScannerModal from "@/components/ui/QrScanner";
import Loader from "@/components/ui/Loader";
import { Status } from "@/core/models/user";
import { Toast } from "../ui/Toast"; 

interface AddPointSaleProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreatePointSaleDTO | UpdatePointSaleDTO) => Promise<void>;
  isLoading?: boolean;
  editData?: PointSale | null; // Datos para editar
  mode?: "create" | "edit"; // Modo del modal
}

type Step = "station" | "inventory" | "cocktails" | "details" | "review";

const AddPointSale: React.FC<AddPointSaleProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
  editData = null,
  mode = "create",
}) => {
  const { stations, fetchStations } = useStations();
  const {
    inventories,
    loading: inventoryLoading,
    fetchPaginatedInventories,
    updateFilters: updateInventoryFilters,
    fecthInventory
  } = useInventories();
  const {
    cocktails,
    loading: cocktailLoading,
    fetchPaginatedCocktails,
    updateFilters: updateCocktailFilters,
  } = useCocktails();

  const [currentStep, setCurrentStep] = useState<Step>("station");
  const [selectedStationId, setSelectedStationId] = useState<number | null>(null);
  const [selectedBottles, setSelectedBottles] = useState<number[]>([]);
  const [selectedCocktails, setSelectedCocktails] = useState<PointSaleCocktailDto[]>([]);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [inventorySearchTerm, setInventorySearchTerm] = useState("");
  const [cocktailSearchTerm, setCocktailSearchTerm] = useState("");
  const [stationsLoaded, setStationsLoaded] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"success" | "error" | "warning">("success");
  const [qrErrorMessage, setQrErrorMessage] = useState<string | null>(null); // 👈 AÑADIR ESTADO PARA ERROR DE QR

  // Campos del punto de venta
  const [clientName, setClientName] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [isTax, setIsTax] = useState(true);

  // Estados para tracking de cambios en modo edición
  const [originalBottles, setOriginalBottles] = useState<number[]>([]);
  const [originalCocktails, setOriginalCocktails] = useState<PointSaleCocktailDto[]>([]);
  const [deletedBottles, setDeletedBottles] = useState<number[]>([]);
  const [deletedCocktails, setDeletedCocktails] = useState<number[]>([]);

  // Cambia selectedStationId por stationId para edición
  const stationId = mode === "edit" && editData ? editData.id_station : selectedStationId;

  // Cargar datos al abrir modal
  useEffect(() => {
    if (isOpen && !stationsLoaded) {
      fetchStations();
      setStationsLoaded(true);
    }
  }, [isOpen, stationsLoaded, fetchStations]);

  // Cargar datos de edición
  useEffect(() => {
    if (isOpen && mode === "edit" && editData) {
      setClientName(editData.client);
      setPaymentMethod(editData.payment_method as PaymentMethod);
      setIsTax(editData.tax > 0);

      // Cargar botellas existentes
      const existingBottles = editData.DetailtPointSaleInventory?.map(
        (item) => item.id_inventory
      ) || [];
      setSelectedBottles(existingBottles);
      setOriginalBottles(existingBottles);

      // Cargar cocktails existentes
      const existingCocktails = editData.DetailtPointSaleCocktail?.map((item) => ({
        id_cocktail: item.id_cocktail,
        quantity: item.quantity,
      })) || [];
      setSelectedCocktails(existingCocktails);
      setOriginalCocktails(existingCocktails);

      // En modo edición, saltamos directo a detalles
      setCurrentStep("details");
    }
  }, [isOpen, mode, editData]);

  // Filtrar inventario por estación seleccionada o la del point sale en edición
  useEffect(() => {
    if ((stationId || selectedStationId) && currentStep === "inventory") {
      updateInventoryFilters({
        id_station: (stationId ?? selectedStationId) ?? undefined,
        status: InventoryStatus.NEW,
        search: inventorySearchTerm || undefined,
        page: 1,
      });
      fetchPaginatedInventories();
    }
  }, [stationId, selectedStationId, currentStep, inventorySearchTerm, mode]);

  // Cargar cocktails
  useEffect(() => {
    if (currentStep === "cocktails") {
      updateCocktailFilters({
        search: cocktailSearchTerm || undefined,
        status: Status.ACTIVE,
        page: 1,
      });
      fetchPaginatedCocktails();
    }
  }, [currentStep, cocktailSearchTerm]);

  // 👈 AÑADIR USEEFFECT PARA MOSTRAR TOAST CUANDO SE CIERRA EL MODAL POR ERROR
  useEffect(() => {
    if (qrErrorMessage) {
      setToastMessage(qrErrorMessage);
      setToastType("error");
      setQrErrorMessage(null);
    }
  }, [qrErrorMessage]);

  const handleReset = () => {
    setCurrentStep(mode === "edit" ? "details" : "station");
    setSelectedStationId(null);
    setSelectedBottles([]);
    setSelectedCocktails([]);
    setInventorySearchTerm("");
    setCocktailSearchTerm("");
    setClientName("");
    setPaymentMethod(PaymentMethod.CASH);
    setIsTax(true);
    setStationsLoaded(false);
    setOriginalBottles([]);
    setOriginalCocktails([]);
    setDeletedBottles([]);
    setDeletedCocktails([]);
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  const handleStationSelect = (stationId: number) => {
    setSelectedStationId(stationId);
    setCurrentStep("inventory");
  };

  // QR Scan validación usando stationId
  const handleQrScan = async (bottleId: string) => {
    const id = Number(bottleId);
    const inventory = await fecthInventory(id);

    if (!inventory) {
      setQrErrorMessage("Bottle not found or not available in this station");
      return;
    }
    if (inventory.status !== InventoryStatus.NEW) {
      setQrErrorMessage("This bottle is not available (status is not NEW)");
      return;
    }
    if (inventory.id_station !== stationId) {
      setQrErrorMessage("This bottle belongs to a different station");
      return;
    }
    if (selectedBottles.includes(id)) {
      setQrErrorMessage("This bottle is already selected");
      return;
    }
    setSelectedBottles([...selectedBottles, id]);
    setToastMessage(`Bottle added successfully!`);
    setToastType("success");
  };

  const toggleBottleSelection = (inventoryId: number) => {
    setSelectedBottles((prev) => {
      const isCurrentlySelected = prev.includes(inventoryId);
      
      if (isCurrentlySelected) {
        // Si estaba en la selección original, marcarlo como eliminado
        if (mode === "edit" && originalBottles.includes(inventoryId)) {
          setDeletedBottles((del) => [...del, inventoryId]);
        }
        return prev.filter((id) => id !== inventoryId);
      } else {
        // Si estaba marcado como eliminado, quitarlo de ahí
        if (mode === "edit" && deletedBottles.includes(inventoryId)) {
          setDeletedBottles((del) => del.filter((id) => id !== inventoryId));
        }
        return [...prev, inventoryId];
      }
    });
  };

  const handleCocktailQuantityChange = (cocktailId: number, quantity: number) => {
    setSelectedCocktails((prev) => {
      const existing = prev.find((c) => c.id_cocktail === cocktailId);
      
      if (existing) {
        if (quantity <= 0) {
          // Marcar como eliminado si estaba en original
          if (mode === "edit" && originalCocktails.find((c) => c.id_cocktail === cocktailId)) {
            setDeletedCocktails((del) => [...del, cocktailId]);
          }
          return prev.filter((c) => c.id_cocktail !== cocktailId);
        }
        return prev.map((c) => (c.id_cocktail === cocktailId ? { ...c, quantity } : c));
      } else if (quantity > 0) {
        // Si estaba marcado como eliminado, quitarlo de ahí
        if (mode === "edit" && deletedCocktails.includes(cocktailId)) {
          setDeletedCocktails((del) => del.filter((id) => id !== cocktailId));
        }
        return [...prev, { id_cocktail: cocktailId, quantity }];
      }
      return prev;
    });
  };

  const handleRemoveBottle = (inventoryId: number) => {
    toggleBottleSelection(inventoryId);
  };

  const handleRemoveCocktail = (cocktailId: number) => {
    handleCocktailQuantityChange(cocktailId, 0);
  };

  const handleSubmit = async () => {
    if (!clientName.trim()) return;

    if (mode === "edit" && editData) {
      // Construir payload de actualización
      const inventoriesPayload: PointSaleInventoryDtoUpdate[] = [];
      
      // Agregar eliminados
      deletedBottles.forEach((id) => {
        inventoriesPayload.push({ id_inventory: id, isDelete: true });
      });
      
      // Agregar nuevos
      selectedBottles.forEach((id) => {
        if (!originalBottles.includes(id)) {
          inventoriesPayload.push({ id_inventory: id, isDelete: false });
        }
      });

      const cocktailsPayload: PointSaleCocktailDtoUpdate[] = [];
      
      // Agregar eliminados
      deletedCocktails.forEach((id) => {
        cocktailsPayload.push({ id_cocktail: id, isDelete: true });
      });
      
      // Agregar nuevos o actualizados
      selectedCocktails.forEach((cocktail) => {
        const original = originalCocktails.find((c) => c.id_cocktail === cocktail.id_cocktail);
        if (!original || original.quantity !== cocktail.quantity) {
          cocktailsPayload.push({
            id_cocktail: cocktail.id_cocktail,
            quantity: cocktail.quantity,
            isDelete: false,
          });
        }
      });

      const updatePayload: UpdatePointSaleDTO = {
        client: clientName.trim(),
        payment_method: paymentMethod,
        isTax: isTax,
        inventories: inventoriesPayload.length > 0 ? inventoriesPayload : undefined,
        cocktails: cocktailsPayload.length > 0 ? cocktailsPayload : undefined,
      };

      await onSubmit(updatePayload);
    } else {
      // Modo creación
      const inventoriesPayload: PointSaleInventoryDto[] = selectedBottles.map((id) => ({
        id_inventory: id,
      }));

      const createPayload: CreatePointSaleDTO = {
        client: clientName.trim(),
        payment_method: paymentMethod,
        isTax: isTax,
        inventories: inventoriesPayload.length > 0 ? inventoriesPayload : undefined,
        cocktails: selectedCocktails.length > 0 ? selectedCocktails : undefined,
        id_sation: selectedStationId!,
      };

      await onSubmit(createPayload);
    }

    handleReset();
  };

  const canProceedToReview =
    (selectedBottles.length > 0 || selectedCocktails.length > 0) && clientName.trim().length > 0;

  if (!isOpen) return null;

  const stepNumber =
    currentStep === "station"
      ? 1
      : currentStep === "inventory"
      ? 2
      : currentStep === "cocktails"
      ? 3
      : currentStep === "details"
      ? 4
      : 5;

  const isEditMode = mode === "edit";

  // Antes de renderizar los items seleccionados, filtra duplicados:
  const uniqueSelectedBottles = Array.from(new Set(selectedBottles));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      {/* 👈 RESPONSIVE MOD: flex-col lg:flex-row para modal principal */}
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-7xl transform transition-all animate-fadeIn flex flex-col lg:flex-row max-h-[95vh] overflow-hidden">
        
        {/* Sidebar - Sale Summary */}
        {currentStep !== "station" && (
          // 👈 RESPONSIVE MOD: w-full en móvil, lg:w-80 en desktop, mb-4 en móvil
          <div className="w-full lg:w-80 bg-gradient-to-b from-navy-700 to-navy-900 text-white p-4 sm:p-6 overflow-y-auto mb-4 lg:mb-0 rounded-xl lg:rounded-none">
            <div className="flex items-center gap-3 mb-6">
              <FaShoppingCart className="text-2xl text-amber-300" />
              <h3 className="text-xl font-bold">Sale Summary</h3>
            </div>

            <div className="space-y-4">
              {/* Station */}
              {selectedStationId && (
                <div className="bg-white/10 rounded-lg p-3 backdrop-blur-sm">
                  <div className="text-xs text-white/70 mb-1">Station</div>
                  <div className="font-semibold">{stations.find((s) => s.id === selectedStationId)?.type}</div>
                </div>
              )}

              {/* Bottles */}
              {uniqueSelectedBottles.length > 0 && (
                <div className="bg-white/10 rounded-lg p-3 backdrop-blur-sm">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-xs text-white/70">Bottles</div>
                    <div className="bg-amber-500 text-xs px-2 py-0.5 rounded-full font-bold">
                      {uniqueSelectedBottles.length}
                    </div>
                  </div>
                  <div className="space-y-1 text-sm max-h-32 overflow-y-auto">
                    {uniqueSelectedBottles.slice(0, 3).map((id) => {
                      const inv = inventories.find((i) => i.id === id) || 
                                 editData?.DetailtPointSaleInventory?.find((i) => i.id_inventory === id)?.inventor;
                      return (
                        <div key={id} className="text-white/90 truncate">
                          • {inv?.bottle?.name || `Bottle #${id}`}
                        </div>
                      );
                    })}
                    {uniqueSelectedBottles.length > 3 && (
                      <div className="text-white/70 text-xs">+{uniqueSelectedBottles.length - 3} more</div>
                    )}
                  </div>
                </div>
              )}

              {/* Cocktails */}
              {selectedCocktails.length > 0 && (
                <div className="bg-white/10 rounded-lg p-3 backdrop-blur-sm">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-xs text-white/70">Cocktails</div>
                    <div className="bg-amber-500 text-xs px-2 py-0.5 rounded-full font-bold">
                      {selectedCocktails.reduce((sum, c) => sum + (c.quantity ?? 0), 0)}
                    </div>
                  </div>
                  <div className="space-y-1 text-sm max-h-32 overflow-y-auto">
                    {selectedCocktails.slice(0, 3).map((c) => {
                      const cocktail = cocktails.find((ct) => ct.id === c.id_cocktail) ||
                                      editData?.DetailtPointSaleCocktail?.find((ct) => ct.id_cocktail === c.id_cocktail)?.cocktailMenu;
                      return (
                        <div key={c.id_cocktail} className="text-white/90 flex justify-between">
                          <span className="truncate">• {cocktail?.name || `Cocktail #${c.id_cocktail}`}</span>
                          <span className="ml-2">x{c.quantity}</span>
                        </div>
                      );
                    })}
                    {selectedCocktails.length > 3 && (
                      <div className="text-white/70 text-xs">+{selectedCocktails.length - 3} more</div>
                    )}
                  </div>
                </div>
              )}

              {/* Client Info */}
              {clientName && (
                <div className="bg-white/10 rounded-lg p-3 backdrop-blur-sm">
                  <div className="text-xs text-white/70 mb-1">Client</div>
                  <div className="font-semibold">{clientName}</div>
                  <div className="text-xs text-white/70 mt-1">
                    {PaymentMethodLabels[paymentMethod]} • {isTax ? "With Tax" : "No Tax"}
                  </div>
                </div>
              )}

              {/* Edit Mode Indicator */}
              {isEditMode && (
                <div className="bg-amber-500/20 border border-amber-500/50 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-amber-300">
                    <FaEdit className="text-lg" />
                    <span className="text-sm font-semibold">Edit Mode</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-navy-700 to-navy-800 text-white px-4 sm:px-8 py-5">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/10 rounded-xl">
                  {isEditMode ? (
                    <FaEdit className="text-2xl text-amber-300" />
                  ) : (
                    <FaPlus className="text-2xl text-amber-300" />
                  )}
                </div>
                <div>
                  <h3 className="text-2xl font-bold">
                    {isEditMode ? "Edit Point Sale" : "New Point Sale"}
                  </h3>
                  <p className="text-sm text-white/80">
                    {isEditMode ? `Sale #${editData?.id}` : `Step ${stepNumber} of 5`}
                  </p>
                </div>
              </div>

              <button
                onClick={handleClose}
                className="p-2 hover:bg-white/20 rounded-xl transition-colors"
                aria-label="Close"
              >
                <FaTimes className="text-xl" />
              </button>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-gray-50">
            {/* Step 1: Station Selection */}
            {currentStep === "station" && !isEditMode && (
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-8">
                  <h4 className="text-3xl font-bold text-gray-900 mb-2">Choose Your Station</h4>
                  <p className="text-gray-600">Select the station where this sale will be processed</p>
                </div>
                {/* 👈 RESPONSIVE MOD: grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {stations.map((station) => (
                    <button
                      key={station.id}
                      onClick={() => handleStationSelect(station.id)}
                      className="group bg-white border-2 border-gray-200 rounded-2xl p-6 hover:border-navy-600 hover:shadow-xl transition-all transform hover:-translate-y-1"
                    >
                      <div className="text-center">
                        <div className="w-20 h-20 bg-gradient-to-br from-navy-100 to-navy-50 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:from-navy-600 group-hover:to-navy-500 transition-all">
                          <FaBox className="text-navy-700 group-hover:text-white text-3xl transition-colors" />
                        </div>
                        <div className="font-bold text-xl text-gray-900 mb-2">{station.type}</div>
                        <div className="text-sm text-gray-600">{station.days_attention}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 2: Inventory Selection */}
            {currentStep === "inventory" && (
              <div className="w-full max-w-6xl mx-auto">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                  <div>
                    <h4 className="text-3xl font-bold text-gray-900">
                      {isEditMode ? "Manage Bottles" : "Select Bottles"}
                    </h4>
                    <p className="text-gray-600 mt-1">
                      {isEditMode ? "Add or remove bottles from this sale" : "Choose the bottles for this sale"}
                    </p>
                  </div>
                  {/* 👈 Mostrar QR en ambos modos */}
                  <button
                    onClick={() => setIsQrModalOpen(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-navy-700 text-white rounded-xl hover:bg-navy-800 shadow-lg hover:shadow-xl transition-all"
                  >
                    <FaQrcode className="text-xl" />
                    <span className="font-semibold">Scan QR</span>
                  </button>
                </div>

                <div className="mb-6">
                  <div className="relative">
                    <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg" />
                    <input
                      type="text"
                      placeholder="Search bottles..."
                      value={inventorySearchTerm}
                      onChange={(e) => setInventorySearchTerm(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-navy-500 focus:border-navy-500 text-lg"
                    />
                  </div>
                </div>
                {/* 👈 RESPONSIVE MOD: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[500px] overflow-y-auto pr-2">
                  {inventoryLoading ? (
                    <div className="col-span-full flex justify-center py-12">
                      <Loader />
                    </div>
                  ) : inventories.length === 0 ? (
                    <div className="col-span-full text-center py-16 text-gray-500">
                      <FaBox className="text-6xl mx-auto mb-4 text-gray-300" />
                      <p className="text-xl">No bottles found</p>
                    </div>
                  ) : (
                    inventories.map((inventory: Inventory) => (
                      <div
                        key={inventory.id}
                        onClick={() => toggleBottleSelection(inventory.id)}
                        className={`border-2 rounded-xl p-5 cursor-pointer transition-all transform hover:scale-102 ${
                          selectedBottles.includes(inventory.id)
                            ? "border-navy-600 bg-navy-50 shadow-lg"
                            : "border-gray-200 bg-white hover:border-navy-300 hover:shadow-md"
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <div className="flex-shrink-0 pt-1">
                            <div
                              className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all ${
                                selectedBottles.includes(inventory.id)
                                  ? "bg-navy-600 border-navy-600"
                                  : "bg-white border-gray-300"
                              }`}
                            >
                              {selectedBottles.includes(inventory.id) && (
                                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path
                                    fillRule="evenodd"
                                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              )}
                            </div>
                          </div>
                          <FaBox className="text-navy-700 text-2xl flex-shrink-0 mt-1" />
                          <div className="flex-1 min-w-0">
                            <div className="font-bold text-lg text-gray-900 mb-1 truncate">
                              {inventory.bottle?.name}
                            </div>
                            <div className="text-sm text-gray-600 mb-2">
                              {inventory.bottle?.brand} • {inventory.bottle?.milliliters}ml
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-amber-500 h-2 rounded-full transition-all"
                                  style={{
                                    width: `${(inventory.lastUseML / (inventory.bottle?.milliliters || 1)) * 100}%`,
                                  }}
                                />
                              </div>
                              <span className="text-xs font-semibold text-amber-600">
                                {inventory.lastUseML}ml
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Step 3: Cocktails Selection */}
            {currentStep === "cocktails" && (
              <div className="w-full max-w-6xl mx-auto">
                <div className="text-center mb-8">
                  <h4 className="text-3xl font-bold text-gray-900 mb-2">
                    {isEditMode ? "Manage Cocktails" : "Choose Cocktails"}
                  </h4>
                  <p className="text-gray-600">
                    {isEditMode ? "Adjust cocktail quantities" : "Select cocktails and their quantities"}
                  </p>
                </div>

                <div className="mb-6">
                  <div className="relative">
                    <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg" />
                    <input
                      type="text"
                      placeholder="Search cocktails..."
                      value={cocktailSearchTerm}
                      onChange={(e) => setCocktailSearchTerm(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-navy-500 focus:border-navy-500 text-lg"
                    />
                  </div>
                </div>
                {/* 👈 RESPONSIVE MOD: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[500px] overflow-y-auto pr-2">
                  {cocktailLoading ? (
                    <div className="col-span-full flex justify-center py-12">
                      <Loader />
                    </div>
                  ) : cocktails.length === 0 ? (
                    <div className="col-span-full text-center py-16 text-gray-500">
                      <FaCocktail className="text-6xl mx-auto mb-4 text-gray-300" />
                      <p className="text-xl">No cocktails found</p>
                    </div>
                  ) : (
                    cocktails.map((cocktail: Cocktail) => {
                      const quantity =
                        selectedCocktails.find((c) => c.id_cocktail === cocktail.id)?.quantity || 0;
                      return (
                        <div
                          key={cocktail.id}
                          className={`border-2 rounded-xl p-5 transition-all bg-white ${
                            quantity > 0
                              ? "border-amber-500 shadow-lg"
                              : "border-gray-200 hover:border-amber-300 hover:shadow-md"
                          }`}
                        >
                          <div className="flex items-center gap-3 mb-4">
                            <div className="p-3 bg-amber-100 rounded-xl">
                              <FaCocktail className="text-amber-600 text-xl" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-bold text-lg text-gray-900 truncate">
                                {cocktail.name}
                              </div>
                              <div className="text-sm font-semibold text-amber-600">
                                ${cocktail.price_sale?.toFixed(2)}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center justify-center gap-3 bg-gray-50 rounded-xl p-3">
                            <button
                              onClick={() => handleCocktailQuantityChange(cocktail.id, quantity - 1)}
                              className="w-10 h-10 bg-white border-2 border-gray-300 rounded-xl hover:bg-gray-100 hover:border-gray-400 flex items-center justify-center font-bold text-lg transition-all"
                            >
                              -
                            </button>
                            <span className="w-16 text-center font-bold text-2xl text-gray-900">
                              {quantity}
                            </span>
                            <button
                              onClick={() => handleCocktailQuantityChange(cocktail.id, quantity + 1)}
                              className="w-10 h-10 bg-navy-700 text-white rounded-xl hover:bg-navy-800 flex items-center justify-center font-bold text-lg transition-all shadow-md"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* Step 4: Sale Details */}
            {currentStep === "details" && (
              <div className="w-full max-w-2xl mx-auto">
                <div className="text-center mb-8">
                  <h4 className="text-3xl font-bold text-gray-900 mb-2">
                    {isEditMode ? "Update Sale Details" : "Finalize Sale"}
                  </h4>
                  <p className="text-gray-600">
                    {isEditMode ? "Modify client information and payment details" : "Enter client information and payment details"}
                  </p>
                </div>

                <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-8 space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      <FaUser className="inline mr-2 text-navy-700" />
                      Client Name *
                    </label>
                    <input
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Enter client name"
                      className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-navy-500 focus:border-navy-500 text-lg"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      <FaCreditCard className="inline mr-2 text-navy-700" />
                      Payment Method *
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                      className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-navy-500 focus:border-navy-500 text-lg"
                    >
                      {Object.entries(PaymentMethodLabels).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-bold text-lg text-gray-900 mb-1">Include Tax (IVA)</div>
                        <div className="text-sm text-gray-600">Apply tax to this sale</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsTax(!isTax)}
                        className={`relative inline-flex h-8 w-16 items-center rounded-full transition-colors duration-200 ${
                          isTax ? "bg-navy-700" : "bg-gray-300"
                        }`}
                      >
                        <span
                          className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-lg transition-transform duration-200 ${
                            isTax ? "translate-x-8" : "translate-x-0.5"
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Mostrar items seleccionados en modo edición */}
                  {isEditMode && (
                    <div className="space-y-4 pt-4 border-t">
                      {uniqueSelectedBottles.length > 0 && (
                        <div>
                          <h5 className="font-semibold text-gray-900 mb-3 flex items-center">
                            <FaBox className="mr-2 text-navy-700" />
                            Selected Bottles ({uniqueSelectedBottles.length})
                          </h5>
                          <div className="space-y-2">
                            {uniqueSelectedBottles.map((id) => {
                              const inv = editData?.DetailtPointSaleInventory?.find((i) => i.id_inventory === id)?.inventor;
                              return (
                                <div key={id} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                                  <span className="text-sm font-medium text-gray-900">
                                    {inv?.bottle?.name || `Bottle #${id}`}
                                  </span>
                                  <button
                                    onClick={() => handleRemoveBottle(id)}
                                    className="text-red-600 hover:text-red-700 transition-colors"
                                  >
                                    <FaTrash />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {selectedCocktails.length > 0 && (
                        <div>
                          <h5 className="font-semibold text-gray-900 mb-3 flex items-center">
                            <FaCocktail className="mr-2 text-amber-600" />
                            Selected Cocktails ({selectedCocktails.length})
                          </h5>
                          <div className="space-y-2">
                            {selectedCocktails.map((c) => {
                              const cocktail = editData?.DetailtPointSaleCocktail?.find((ct) => ct.id_cocktail === c.id_cocktail)?.cocktailMenu;
                              return (
                                <div key={c.id_cocktail} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                                  <div className="flex-1">
                                    <span className="text-sm font-medium text-gray-900">
                                      {cocktail?.name || `Cocktail #${c.id_cocktail}`}
                                    </span>
                                    <span className="ml-2 text-xs text-gray-600">x{c.quantity}</span>
                                  </div>
                                  <button
                                    onClick={() => handleRemoveCocktail(c.id_cocktail)}
                                    className="text-red-600 hover:text-red-700 transition-colors"
                                  >
                                    <FaTrash />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Step 5: Review (Solo en modo creación) */}
            {currentStep === "review" && !isEditMode && (
              <div className="w-full max-w-3xl mx-auto">
                <div className="text-center mb-8">
                  <h4 className="text-3xl font-bold text-gray-900 mb-2">Review Your Sale</h4>
                  <p className="text-gray-600">Verify all information before completing</p>
                </div>

                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-navy-600 to-navy-700 text-white rounded-2xl p-6 shadow-lg">
                    <div className="font-bold text-xl mb-4">Sale Summary</div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-white/70 text-sm mb-1">Client</div>
                        <div className="font-semibold text-lg">{clientName}</div>
                      </div>
                      <div>
                        <div className="text-white/70 text-sm mb-1">Payment</div>
                        <div className="font-semibold text-lg">{PaymentMethodLabels[paymentMethod]}</div>
                      </div>
                      <div>
                        <div className="text-white/70 text-sm mb-1">Tax</div>
                        <div className="font-semibold text-lg">{isTax ? "Included" : "Not included"}</div>
                      </div>
                      <div>
                        <div className="text-white/70 text-sm mb-1">Station</div>
                        <div className="font-semibold text-lg">
                          {stations.find((s) => s.id === selectedStationId)?.type}
                        </div>
                      </div>
                    </div>
                  </div>

                  {uniqueSelectedBottles.length > 0 && (
                    <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-gray-100">
                      <div className="flex items-center gap-3 mb-4">
                        <FaBox className="text-navy-700 text-xl" />
                        <div className="font-bold text-xl text-gray-900">
                          Bottles ({uniqueSelectedBottles.length})
                        </div>
                      </div>
                      <div className="space-y-2">
                        {uniqueSelectedBottles.map((id) => {
                          const inv = inventories.find((i) => i.id === id);
                          return (
                            <div key={id} className="flex justify-between py-2 border-b border-gray-100 last:border-0">
                              <span className="font-medium text-gray-900">{inv?.bottle?.name}</span>
                              <span className="text-gray-600">{inv?.lastUseML}ml remaining</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {selectedCocktails.length > 0 && (
                    <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-gray-100">
                      <div className="flex items-center gap-3 mb-4">
                        <FaCocktail className="text-amber-600 text-xl" />
                        <div className="font-bold text-xl text-gray-900">
                          Cocktails ({selectedCocktails.length})
                        </div>
                      </div>
                      <div className="space-y-2">
                        {selectedCocktails.map((c) => {
                          const cocktail = cocktails.find((ct) => ct.id === c.id_cocktail);
                          return (
                            <div key={c.id_cocktail} className="flex justify-between py-2 border-b border-gray-100 last:border-0">
                              <span className="font-medium text-gray-900">{cocktail?.name}</span>
                              <span className="text-gray-600">Quantity: {c.quantity}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          {/* 👈 RESPONSIVE MOD: flex-col sm:flex-row, gap-4, botones w-full sm:w-auto */}
          <div className="px-4 sm:px-8 py-6 border-t bg-white flex flex-col sm:flex-row justify-between gap-4">
            <button
              onClick={() => {
                if (isEditMode) {
                  if (currentStep === "details") {
                    handleClose();
                  } else if (currentStep === "cocktails") {
                    setCurrentStep("inventory");
                  } else {
                    setCurrentStep("details");
                  }
                } else {
                  if (currentStep === "station") {
                    handleClose();
                  } else if (currentStep === "inventory") {
                    setCurrentStep("station");
                  } else if (currentStep === "cocktails") {
                    setCurrentStep("inventory");
                  } else if (currentStep === "details") {
                    setCurrentStep("cocktails");
                  } else {
                    setCurrentStep("details");
                  }
                }
              }}
              className="w-full sm:w-auto px-8 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 font-semibold text-gray-700 transition-all"
            >
              {(isEditMode && currentStep === "details") || (!isEditMode && currentStep === "station") ? "Cancel" : "Back"}
            </button>

            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              {/* Botones de editar */}
              {isEditMode && currentStep === "details" && (
                <>
                  <button
                    onClick={() => setCurrentStep("inventory")}
                    className="w-full sm:w-auto px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-semibold shadow-lg transition-all flex items-center gap-2"
                  >
                    <FaBox />
                    Manage Bottles
                  </button>
                  <button
                    onClick={() => setCurrentStep("cocktails")}
                    className="w-full sm:w-auto px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-semibold shadow-lg transition-all flex items-center gap-2"
                  >
                    <FaCocktail />
                    Manage Cocktails
                  </button>
                </>
              )}

              {/* Botón principal */}
              {(currentStep === "details" && isEditMode) || currentStep === "review" ? (
                <button
                  onClick={handleSubmit}
                  disabled={isLoading || !canProceedToReview}
                  className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-navy-700 to-navy-800 text-white rounded-xl hover:from-navy-800 hover:to-navy-900 disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow-lg transition-all"
                >
                  {isLoading ? "Saving..." : isEditMode ? "Update Sale" : "Complete Sale"}
                </button>
              ) : currentStep !== "station" && !isEditMode && (
                <button
                  onClick={() => {
                    if (currentStep === "inventory") {
                      setCurrentStep("cocktails");
                    } else if (currentStep === "cocktails") {
                      setCurrentStep("details");
                    } else if (currentStep === "details") {
                      setCurrentStep("review");
                    }
                  }}
                  disabled={
                    isLoading ||
                    (currentStep === "details" && !clientName.trim())
                  }
                  className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-navy-700 to-navy-800 text-white rounded-xl hover:from-navy-800 hover:to-navy-900 disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow-lg transition-all"
                >
                  Continue
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* QR Scanner Modal */}
      <QrScannerModal
        open={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        onResult={handleQrScan}
        matcher={/inventory\/(\d+)/}
      />

      {toastMessage && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={() => setToastMessage(null)}
        />
      )}
    </div>
  );
};

export default AddPointSale;