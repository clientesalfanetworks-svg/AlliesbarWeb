import { useState, useRef, useEffect, useCallback } from 'react';
import { ReadingType } from '@/core/models/inventory';
import { useBottleClient } from '@/context/BottleClientContext';
import { useInventories } from '@/context/InventoryContext';
import { useDebouncedCallback } from 'use-debounce'; // Asegúrate de tener esta dependencia instalada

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
  const [searchLoading, setSearchLoading] = useState(false); // Nuevo estado para indicar búsqueda en progreso

  // Cargar la página inicial cuando se abre el modal
  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const resp = await getPaginatedBottles({ page: 1, limit: 50 });
        if (!mounted) return;
        setBottles(Array.isArray(resp.items) ? resp.items : []);
      } catch (err) {
        // client context handles errors; ignore here
      }
    }
    if (open) load();
    return () => { mounted = false; };
  }, [getPaginatedBottles, open]);

  // Función debounced para buscar botellas en el servidor cuando el usuario escribe
  const debouncedSearch = useDebouncedCallback(async (term: string) => {
    if (!term || term.length < 2) return; // No buscar con términos muy cortos
    
    setSearchLoading(true);
    try {
      const response = await getPaginatedBottles({ 
        search: term, 
        page: 1, 
        limit: 20 
      });
      
      if (response && Array.isArray(response.items)) {
        setBottles(response.items);
      }
    } catch (error) {
      console.error("Error searching bottles:", error);
    } finally {
      setSearchLoading(false);
    }
  }, 300); // 300ms delay

  // Efecto para buscar cuando cambia el término de búsqueda
  useEffect(() => {
    if (searchTerm && searchTerm.length >= 2) {
      debouncedSearch(searchTerm);
    }
  }, [searchTerm, debouncedSearch]);

  // Manejador para el cambio en el input de búsqueda
  const handleSearchChange = useCallback((term: string) => {
    setSearchTerm(term);
    
    // Si se borra la búsqueda, volver a cargar las botellas iniciales
    if (!term || term.length < 2) {
      getPaginatedBottles({ page: 1, limit: 50 })
        .then(resp => setBottles(Array.isArray(resp.items) ? resp.items : []));
    }
  }, [getPaginatedBottles]);

  // No necesitamos filteredBottles ya que ahora obtenemos los resultados filtrados del servidor
  const filteredBottles = bottles;

  useEffect(() => {
    if (modalContentRef.current) {
      modalContentRef.current.scrollTop = 0;
    }
  }, [currentStep]);

  // Reset al abrir el modal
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

  const handleBottleSelect = (id: string) => {
    setSelectedBottleId(id);
    setShowAlert(true);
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
      if ('id' in (result as any)) {
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          resetAndClose();
        }, 2000);
        return result;
      }
      if (
        'inventories' in (result as any) &&
        Array.isArray((result as any).inventories) &&
        (result as any).inventories.length > 0 &&
        (result as any).inventories[0].id
      ) {
        setShowSuccess(true);
        return (result as any).inventories;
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

  const handleQrScanResult = (bottleId: string) => {
    setQrScannerOpen(false);
    setSelectedBottleId(bottleId);
    setShowAlert(true);
    setCurrentStep(2);
    setDetailsOpen(true);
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
    setSearchTerm: handleSearchChange, // Reemplazamos con la nueva función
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
    searchLoading, // Nuevo estado exportado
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
