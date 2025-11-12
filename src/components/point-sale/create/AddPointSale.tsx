import React, { useState, useEffect } from "react";
import { useStations } from "@/context/StationContext";
import { useInventories } from "@/context/InventoryContext";
import type { CreatePointSaleDTO, UpdatePointSaleDTO, PointSale } from "@/core/models/point-sale";
import { InventoryStatus } from "@/core/models/inventory";
import QrScannerModal from "@/components/ui/QrScanner";
import { Toast } from "@/components/ui/Toast";
import { usePointSaleForm } from "@/hooks/point-sale/usePointSaleForm"; 
import { usePointSaleSteps } from "@/hooks/point-sale/usePointSaleSteps";
import { usePointSaleSearch } from "@/hooks/point-sale/usePointSaleSearch";
import { StationStep } from "./steps/StationStep";
import { InventoryStep } from "./steps/InventoryStep";
import { CocktailsStep } from "./steps/CocktailsStep";
import { DetailsStep } from "./steps/DetailsStep";
import { ReviewStep } from "./steps/ReviewStep";
import { PointSaleHeader } from "./components/PointSaleHeader";
import { PointSaleSidebar } from "./components/PointSaleSiderbar"; 
import { PointSaleNavigation } from "./components/PointSaleNavigation";
import { PointSaleFooter } from "./components/PointSaleFooter";
import { buildCreatePayload, buildUpdatePayload } from "./utils/pointSaleHelpers";
interface AddPointSaleProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreatePointSaleDTO | UpdatePointSaleDTO) => Promise<void>;
  isLoading?: boolean;
  editData?: PointSale | null;
  mode?: "create" | "edit";
  onSuccess?: (pointSale: PointSale) => void; // 🔥 NUEVO: Callback con la venta creada
}

const AddPointSale: React.FC<AddPointSaleProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
  editData = null,
  mode = "create",
}) => {
  const { stations, fetchStations } = useStations();
  const { fecthInventory } = useInventories();

  // Custom hooks
  const formState = usePointSaleForm(mode, editData);
  const stepState = usePointSaleSteps(mode);
  const searchState = usePointSaleSearch(stepState.currentStep, formState.stationId);

  // Local state
  const [stationsLoaded, setStationsLoaded] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"success" | "error" | "warning">("success");
  const [qrErrorMessage, setQrErrorMessage] = useState<string | null>(null);

  // Load stations
  useEffect(() => {
    if (isOpen && !stationsLoaded) {
      fetchStations();
      setStationsLoaded(true);
    }
  }, [isOpen, stationsLoaded, fetchStations]);

  // Load edit data
  useEffect(() => {
    if (isOpen && mode === "edit" && editData) {
      stepState.goTo("details");
    }
  }, [isOpen, mode, editData]);

  // Show toast on QR error
  useEffect(() => {
    if (qrErrorMessage) {
      setToastMessage(qrErrorMessage);
      setToastType("error");
      setQrErrorMessage(null);
    }
  }, [qrErrorMessage]);

  // Handlers
  const handleReset = () => {
    formState.reset();
    stepState.reset();
    searchState.reset();
    setStationsLoaded(false);
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  const handleStationSelect = (stationId: number) => {
    formState.setSelectedStationId(stationId);
    stepState.goTo("inventory"); // 👈 Ir directo a inventory
  };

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
    if (inventory.id_station !== formState.stationId) {
      setQrErrorMessage("This bottle belongs to a different station");
      return;
    }
    if (formState.selectedBottles.includes(id)) {
      setQrErrorMessage("This bottle is already selected");
      return;
    }

    formState.toggleBottleSelection(id);
    setToastMessage("Bottle added successfully!");
    setToastType("success");
    setIsQrModalOpen(false);
  };

  const handleSubmit = async () => {
    if (!formState.canProceed) return;

    let payload: CreatePointSaleDTO | UpdatePointSaleDTO;

    if (mode === "edit" && editData) {
      payload = buildUpdatePayload(
        formState.clientName,
        formState.paymentMethod,
        formState.isTax,
        formState.selectedBottles,
        editData.DetailtPointSaleInventory?.map((i) => i.id_inventory) || [],
        formState.selectedBottles.filter(
          (id) => !editData.DetailtPointSaleInventory?.some((i) => i.id_inventory === id)
        ),
        formState.selectedCocktails.map(c => ({
          id_cocktail: c.id_cocktail,
          quantity: c.quantity ?? 0
        })),
        // 🔥 Pasar los cocktails originales con sus cantidades
        editData.DetailtPointSaleCocktail?.map((c) => ({
          id_cocktail: c.id_cocktail,
          quantity: c.quantity,
        })) || [],
        // 🔥 Calcular los cocktails eliminados
        editData.DetailtPointSaleCocktail
          ?.filter((ec) => !formState.selectedCocktails.some((c) => c.id_cocktail === ec.id_cocktail))
          .map((c) => c.id_cocktail) || []
      );
    } else {
      payload = buildCreatePayload(
        formState.clientName,
        formState.paymentMethod,
        formState.isTax,
        formState.selectedBottles,
        formState.selectedCocktails,
        formState.selectedStationId!
      );
    }

    try {
      await onSubmit(payload);
      handleReset();
    } catch (error) {
      console.error("Error submitting point sale:", error);
    }
  };

  if (!isOpen) return null;

  const isEditMode = mode === "edit";

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-7xl transform transition-all animate-fadeIn flex flex-col lg:flex-row max-h-[95vh] overflow-hidden">
        {/* Sidebar */}
        {stepState.currentStep !== "station" && (
          <PointSaleSidebar
            selectedStationId={formState.selectedStationId}
            selectedBottles={formState.selectedBottles}
            selectedCocktails={formState.selectedCocktails.map(c => ({
              id_cocktail: c.id_cocktail,
              quantity: c.quantity ?? 0
            }))}
            clientName={formState.clientName}
            paymentMethod={formState.paymentMethod}
            isTax={formState.isTax}
            isEditMode={isEditMode}
            stations={stations}
            inventories={searchState.inventories}
            cocktails={searchState.cocktails}
            editData={editData}
          />
        )}

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <PointSaleHeader
            isEditMode={isEditMode}
            stepNumber={stepState.stepNumber}
            editDataId={editData?.id}
            onClose={handleClose}
          />

          {/* 🔥 NUEVO: Navigation Tabs */}
          <PointSaleNavigation
            currentStep={stepState.currentStep}
            isEditMode={isEditMode}
            hasBottles={formState.selectedBottles.length > 0}
            hasCocktails={formState.selectedCocktails.length > 0}
            onGoToInventory={() => stepState.goTo("inventory")}
            onGoToCocktails={() => stepState.goTo("cocktails")}
            onGoToDetails={() => stepState.goTo("details")}
            stationSelected={formState.selectedStationId !== null}
          />

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-gray-50">
            {stepState.currentStep === "station" && !isEditMode && (
              <StationStep stations={stations} onSelectStation={handleStationSelect} />
            )}

            {stepState.currentStep === "inventory" && (
              <InventoryStep
                inventories={searchState.inventories}
                loading={searchState.inventoryLoading}
                searchTerm={searchState.inventorySearchTerm}
                onSearchChange={searchState.setInventorySearchTerm}
                selectedBottles={formState.selectedBottles}
                onToggleBottle={formState.toggleBottleSelection}
                onOpenQrScanner={() => setIsQrModalOpen(true)}
                isEditMode={isEditMode}
              />
            )}

            {stepState.currentStep === "cocktails" && (
              <CocktailsStep
                cocktails={searchState.cocktails}
                loading={searchState.cocktailLoading}
                searchTerm={searchState.cocktailSearchTerm}
                onSearchChange={searchState.setCocktailSearchTerm}
                selectedCocktails={formState.selectedCocktails.map(c => ({
                  id_cocktail: c.id_cocktail,
                  quantity: c.quantity ?? 0
                }))}
                onQuantityChange={formState.handleCocktailQuantityChange}
                isEditMode={isEditMode}
              />
            )}

            {stepState.currentStep === "details" && (
              <DetailsStep
                clientName={formState.clientName}
                onClientNameChange={formState.setClientName}
                paymentMethod={formState.paymentMethod}
                onPaymentMethodChange={formState.setPaymentMethod}
                isTax={formState.isTax}
                onTaxChange={formState.setIsTax}
                isEditMode={isEditMode}
                selectedBottles={formState.selectedBottles}
                selectedCocktails={formState.selectedCocktails}
                editData={editData}
                onRemoveBottle={formState.toggleBottleSelection}
                onRemoveCocktail={(id) => formState.handleCocktailQuantityChange(id, 0)}
              />
            )}

            {stepState.currentStep === "review" && !isEditMode && (
              <ReviewStep
                clientName={formState.clientName}
                paymentMethod={formState.paymentMethod}
                isTax={formState.isTax}
                selectedStationId={formState.selectedStationId}
                selectedBottles={formState.selectedBottles}
                selectedCocktails={formState.selectedCocktails}
                stations={stations}
                inventories={searchState.inventories}
                cocktails={searchState.cocktails}
              />
            )}
          </div>

          {/* Footer */}
          <PointSaleFooter
            currentStep={stepState.currentStep}
            isEditMode={isEditMode}
            isLoading={isLoading || false}
            canProceed={formState.canProceed}
            onBack={() => {
              if (
                (isEditMode && stepState.currentStep === "details") ||
                (!isEditMode && stepState.currentStep === "station")
              ) {
                handleClose();
              } else {
                stepState.goBack();
              }
            }}
            onSubmit={handleSubmit}
          />
        </div>
      </div>

      {/* QR Scanner Modal */}
      <QrScannerModal
        open={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        onResult={handleQrScan}
        matcher={/inventory\/(\d+)/}
      />

      {/* Toast */}
      {toastMessage && (
        <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage(null)} />
      )}
    </div>
  );
};

export default AddPointSale;