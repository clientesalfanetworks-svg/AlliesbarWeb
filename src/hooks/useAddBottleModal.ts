import { useState, useRef, useEffect } from 'react';
import { ReadingType } from '@/core/models/inventory';
import { useBottleClient } from '@/context/BottleClientContext';
import { useInventories } from '@/context/InventoryContext';

export function useAddBottleModal(open: boolean, onClose: () => void) {
  const { getPaginatedBottles, loading: clientLoading } = useBottleClient();
  const { createInventory, loading: invLoading } = useInventories();
  const [bottles, setBottles] = useState<any[]>([]);

  const [mode, setMode] = useState<'qr' | 'photo' | 'manual' | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBottleId, setSelectedBottleId] = useState<string>("");
  const [showAlert, setShowAlert] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [confirmationData, setConfirmationData] = useState<any>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [qrScannerOpen, setQrScannerOpen] = useState(false);
  const [photoScannerOpen, setPhotoScannerOpen] = useState(false);
  const modalContentRef = useRef<HTMLDivElement>(null);
  const manualSectionRef = useRef<HTMLDivElement>(null);

  // fetch bottles from BottleClient when modal opens (or on mount)
  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const resp = await getPaginatedBottles({ page: 1, limit: 1000 });
        if (!mounted) return;
        setBottles(Array.isArray(resp.items) ? resp.items : []);
      } catch (err) {
        // client context handles errors; ignore here
      }
    }
    if (open) load();
    return () => { mounted = false; };
  }, [getPaginatedBottles, open]);

  // Filter bottles by id, name, or brand
  const filteredBottles = searchTerm
    ? bottles.filter(bottle => {
        const idStr = bottle.id ? String(bottle.id).toLowerCase() : "";
        return (
          idStr.includes(searchTerm.toLowerCase()) ||
          (bottle.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
          (bottle.brand || '').toLowerCase().includes(searchTerm.toLowerCase())
        );
      })
    : bottles;

  useEffect(() => {
    if (modalContentRef.current) {
      modalContentRef.current.scrollTop = 0;
    }
  }, [currentStep]);

  // Permitir cambiar de método aunque el QR esté abierto
  // Si el usuario cierra el modal QR, volvemos a la selección de método (no forzamos modo manual)
  useEffect(() => {
    if (!open) return;
    setMode(null); // Siempre inicia sin modo seleccionado
    setSearchTerm("");
    setSelectedBottleId("");
    setShowAlert(false);
    setCurrentStep(1);
    setConfirmationData(null);
    setDetailsOpen(false);
  }, [open]);

  // handleManualClick, handleQRClick, handlePhotoClick deben permitir cambiar de modo siempre
  const handleManualClick = () => {
    setMode('manual');
    setQrScannerOpen(false); // Cierra QR si estaba abierto
  };

  const handleQRClick = () => {
    setMode('qr');
    setQrScannerOpen(true);
  };

  const handlePhotoClick = () => {
    setMode('photo');
    setPhotoScannerOpen(true);
    setQrScannerOpen(false); // Cierra QR si estaba abierto
  };

  // handleBottleSelect: si selecciona una botella manualmente, no forzar el modo manual
  const handleBottleSelect = (id: string) => {
    setSelectedBottleId(id);
    setShowAlert(true);
    // No cambiar el modo aquí
  };

  const handleNextStep = () => {
    if (currentStep === 1 && selectedBottleId) {
      setCurrentStep(2);
      setDetailsOpen(true);
    }
  };
  const handlePreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setDetailsOpen(false);
      // No cambiar el modo aquí, así el usuario puede volver a elegir cualquier método
    }
  };
  const handleDetailsNext = (data: any) => {
    setConfirmationData(data);
    setDetailsOpen(false);
    setCurrentStep(3);
  };
  const handleConfirmAndSave = async () => {
    if (confirmationData) {
      const result = await createInventory({
        id_bottle: Number(confirmationData.id_bottle),
        id_station: Number(confirmationData.id_station),
        quantity: Number(confirmationData.quantity),
        sale_price: Number(confirmationData.sale_price),
        cost: Number(confirmationData.cost),
        reading_type: ReadingType.MANUAL,
      });
      if (typeof result !== 'object' || result === null) {
        resetAndClose();
        return undefined;
      }
      // Si el backend retorna un objeto con id directamente
      if ('id' in (result as any)) {
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          resetAndClose();
        }, 2000);
        return result;
      }
      // Si el backend retorna un array de inventories
      if (
        'inventories' in (result as any) &&
        Array.isArray((result as any).inventories) &&
        (result as any).inventories.length > 0 &&
        (result as any).inventories[0].id
      ) {
        setShowSuccess(true);
        // NO hagas resetAndClose aquí, solo muestra el toast
        return (result as any).inventories; // <-- retorna el array completo
      }
    }
    resetAndClose();
    return undefined;
  };
  const resetAndClose = () => {
    setCurrentStep(1);
    setSelectedBottleId("");
    setMode(null);
    setShowAlert(false);
    setConfirmationData(null);
    setDetailsOpen(false);
    onClose();
  };

  const handleQrScannerClose = () => {
    setQrScannerOpen(false);
    setMode(null); // Permite volver a elegir método
  };

  const handlePhotoScannerClose = () => {
    setPhotoScannerOpen(false);
    setMode(null);
  };

  // Cuando se escanea un QR, NO forzar el modo manual, solo seleccionar la botella y avanzar
  const handleQrScanResult = (bottleId: string) => {
    setQrScannerOpen(false);
    setSelectedBottleId(bottleId);
    setShowAlert(true);
    setCurrentStep(2);
    setDetailsOpen(true);
    // No cambiar el modo aquí, así el usuario puede volver y elegir cualquier método
  };

  const handlePhotoScanResult = (bottleId: string) => {
    setPhotoScannerOpen(false);
    setSelectedBottleId(bottleId);
    setShowAlert(true);
    setCurrentStep(2);
    setDetailsOpen(true);
  };

  return {
    mode,
    setMode,
    searchTerm,
    setSearchTerm,
    selectedBottleId,
    setSelectedBottleId,
    showAlert,
    setShowAlert,
    currentStep,
    setCurrentStep,
    confirmationData,
    setConfirmationData,
    showSuccess,
    setShowSuccess,
    totalSteps: 3,
    modalContentRef,
    detailsOpen,
    setDetailsOpen,
    manualSectionRef,
    filteredBottles,
    handleManualClick,
    handleQRClick,
    handlePhotoClick,
    handleBottleSelect,
    handleNextStep,
    handlePreviousStep,
    handleDetailsNext,
    handleConfirmAndSave,
    resetAndClose,
    loading: invLoading || clientLoading,
    qrScannerOpen,
    handleQrScanResult,
    handleQrScannerClose,
    photoScannerOpen,
    handlePhotoScanResult,
    handlePhotoScannerClose,
  };
}
