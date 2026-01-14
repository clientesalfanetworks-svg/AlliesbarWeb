import { useState, useRef, useEffect, useCallback } from 'react';
import { ReadingType } from '@/core/models/inventory';
import { useBottleClient } from '@/context/BottleClientContext';
import { useInventories } from '@/context/InventoryContext';
import { useDebouncedCallback } from 'use-debounce'; // Asegúrate de tener esta dependencia instalada
import { useSuppliers } from '@/context/SupplierContext';

export function useAddBottleModal(open: boolean, onClose: () => void) {
  // --- Supplier & Invoice states moved here ---
  const {
    suppliers,
    loading: suppliersLoading,
    fetchPaginatedSuppliers,
  } = useSuppliers();

  const [selectedSupplierId, setSelectedSupplierId] = useState<string>("");
  const [selectedStationId, setSelectedStationId] = useState<string>("");
  const [invoiceNumber, setInvoiceNumber] = useState<string>("000");
  const [supplierSearchTerm, setSupplierSearchTerm] = useState<string>("");
  const [showSupplierAlert, setShowSupplierAlert] = useState(false);
  const [showStationAlert, setShowStationAlert] = useState(false);

  const filteredSuppliers = ReactLikeSlice(suppliers);

  // small helper to avoid adding React import here - implement slice inline
  function ReactLikeSlice(list: any[]) {
    return Array.isArray(list) ? list.slice(0, 20) : [];
  }

  // Debounced supplier search
  useEffect(() => {
    const term = supplierSearchTerm.trim();
    const handler = setTimeout(() => {
      if (term.length === 0) {
        fetchPaginatedSuppliers({ search: "", page: 1, limit: 10 });
      } else {
        fetchPaginatedSuppliers({ search: term, page: 1, limit: 20 });
      }
    }, 300);
    return () => clearTimeout(handler);
  }, [supplierSearchTerm, fetchPaginatedSuppliers]);

  // initial fetch suppliers when modal opens
  useEffect(() => {
    if (open) {
      fetchPaginatedSuppliers();
    }
  }, [open, fetchPaginatedSuppliers]);

  const handleSupplierSelect = (supplierId: string) => {
    setSelectedSupplierId(supplierId);
    setShowSupplierAlert(true);
    setTimeout(() => setShowSupplierAlert(false), 2000);
  };

  const handleStationSelect = (stationId: string) => {
    setSelectedStationId(stationId);
    setShowStationAlert(true);
    setTimeout(() => setShowStationAlert(false), 2000);
  };

  const canProceedToBottleSelection = !!selectedSupplierId && !!invoiceNumber.trim() && !!selectedStationId;
  // --- end supplier/invoice moved code ---

  const { getPaginatedBottles, loading: clientLoading } = useBottleClient();
  const { createInventory, loading: invLoading, fetchInventoriesByBottle } = useInventories();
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

  // Último precio / costo conocidos para la botella seleccionada
  const [lastSalePrice, setLastSalePrice] = useState<number | null>(null);
  const [lastCost, setLastCost] = useState<number | null>(null);

  // Nuevos estados para preview de foto
  const [bottlePhotoUrl, setBottlePhotoUrl] = useState<string | null>(null);
  const [showPhotoPreview, setShowPhotoPreview] = useState(false);

  // estado para nombre de botella
  const [bottleName, setBottleName] = useState<string | null>(null);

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

  const handleBottleSelect = async (id: string) => {
    setSelectedBottleId(id);
    setShowAlert(true);

    // Reset previous values
    setLastSalePrice(null);
    setLastCost(null);
    setBottlePhotoUrl(null);
    setBottleName(null)

    try {
      if (typeof fetchInventoriesByBottle === "function") {
        const resp: any = await fetchInventoriesByBottle(Number(id), true, false);
        const items: any[] =
          (Array.isArray(resp) && resp) ||
          (Array.isArray(resp.data) && resp.data) ||
          (Array.isArray(resp.items) && resp.items) ||
          (Array.isArray(resp.inventories) && resp.inventories) ||
          (Array.isArray(resp.data?.data) && resp.data.data) ||
          [];

        if (items.length > 0) {
          const latest = items[0];
          const sale = latest.sale_price ?? latest.salePrice ?? latest.retailPrice ?? null;
          const cost = latest.cost ?? latest.current_cost ?? latest.currentCost ?? latest.costo ?? null;

          setLastSalePrice(sale !== null && sale !== "" ? Number(sale) : null);
          setLastCost(cost !== null && cost !== "" ? Number(cost) : null);

          // Siempre intentar obtener la foto desde client-bottle, no del inventario
          // porque la foto del inventario puede ser un path local que no funciona
          const bottleResp = await getPaginatedBottles({
            id: Number(id),
            page: 1,
            limit: 1,
          });

          const bottleItems = Array.isArray(bottleResp.items) ? bottleResp.items : [];
          if (bottleItems.length > 0) {
            const bottle = bottleItems[0];
            const photo = bottle.photo ?? null;
            const name = bottle.name ?? null

            if (name) {
              setBottleName(name);
            }
            if (photo) {
              setBottlePhotoUrl(photo);
            }
          }
          return;
        }

        // Si el inventario está vacío, hacer llamado a client-bottle
        const bottleResp = await getPaginatedBottles({
          id: Number(id),
          page: 1,
          limit: 1,
        });

        const bottleItems = Array.isArray(bottleResp.items) ? bottleResp.items : [];
        if (bottleItems.length > 0) {
          const bottle = bottleItems[0];
          const photo = bottle.photo ?? null;
          const name = bottle.name ?? null

          if (name) {
            setBottleName(name);
          }
          if (photo) {
            setBottlePhotoUrl(photo);
          }

          // Intentar obtener precios default del bottle si existen
          const sale = bottle.last_sale_price ?? bottle.sale_price ?? null;
          const cost = bottle.last_cost ?? bottle.cost ?? null;
          setLastSalePrice(Number.isFinite(Number(sale)) ? Number(sale) : null);
          setLastCost(Number.isFinite(Number(cost)) ? Number(cost) : null);
        }
      }
    } catch (err) {
      console.error("Error fetching bottle details:", err);
    }
  };

  const handleNextStep = () => {
    if (currentStep === 1 && selectedBottleId) {
      // Ensure we have last price/cost before opening details (covers cases where selection set id directly)
      (async () => {
        // If we don't already have lastSalePrice/lastCost, attempt to fetch them.
        if (lastSalePrice === null && lastCost === null) {
          try {
            await handleBottleSelect(selectedBottleId);
          } catch (e) {
            // ignore fetch errors, still proceed to details
          }
        }
        setCurrentStep(2);
        setDetailsOpen(true);
      })();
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
        ...(confirmationData.invoice_number && { invoice_number: confirmationData.invoice_number }),
        ...(confirmationData.id_supplier && { id_supplier: Number(confirmationData.id_supplier) }),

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
    setSelectedSupplierId("");
    setSelectedStationId("");
    setInvoiceNumber("000");
    setSupplierSearchTerm("");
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
    // reuse the same selection flow so last price/cost are fetched as well
    (async () => {
      await handleBottleSelect(bottleId);
      // Avanzar al siguiente paso (el usuario puede ver la foto con el ojo si quiere)
      setCurrentStep(2);
      setDetailsOpen(true);
    })();
  };

  const handlePhotoScanResult = async (barcode: string) => {
    // cerrar scanner y volver a modo neutral
    setPhotoScannerOpen(false);
    setMode(null);

    if (!barcode) return;

    setSearchLoading(true);
    try {
      // Buscar usando el endpoint paginado de client-bottle por barcode
      const resp = await getPaginatedBottles({
        barcode: barcode,
        activatePaginated: false,
        page: 1,
        limit: 20,
      });

      const items = Array.isArray(resp.items) ? resp.items : [];

      if (items.length > 0) {
        const found = items[0];
        // Use the unified selection flow so lastSalePrice/lastCost are fetched.
        await handleBottleSelect(String(found.id));

        // Avanzar al siguiente paso (el usuario puede ver la foto con el ojo si quiere)
        setCurrentStep(2);
        setDetailsOpen(true);
      } else {
        // sin resultados — indicar brevemente al usuario
        setShowAlert(true);
        setTimeout(() => setShowAlert(false), 2000);
      }
    } catch (err) {
      console.error("Error searching bottle by UPC:", err);
      setShowAlert(true);
      setTimeout(() => setShowAlert(false), 2000);
    } finally {
      setSearchLoading(false);
    }
  };

  // Nueva función para guardar inventario desde datos específicos
  const saveInventoryFromData = async (data: any) => {
    return await createInventory({
      id_bottle: Number(data.id_bottle),
      id_station: Number(data.id_station),
      quantity: Number(data.quantity),
      sale_price: Number(data.sale_price),
      cost: Number(data.cost),
      reading_type: ReadingType.MANUAL,
      ...(data.invoice_number && { invoice_number: data.invoice_number }),
      ...(data.id_supplier && { id_supplier: Number(data.id_supplier) }),
    });
  };

  // Agregar este useEffect para seleccionar "Generic Supplier" por defecto
  useEffect(() => {
    if (suppliers.length > 0 && !selectedSupplierId) {
      const genericSupplier = suppliers.find(
        (s) => s.name.toLowerCase().includes("generic")
      );
      if (genericSupplier) {
        setSelectedSupplierId(genericSupplier.id.toString());
      }
    }
  }, [suppliers]);

  // Reset photo preview al cerrar
  useEffect(() => {
    if (!open) {
      setBottleName(null)
      setBottlePhotoUrl(null);
      setShowPhotoPreview(false);
    }
  }, [open]);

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
    // supplier/invoice exports
    suppliers,
    suppliersLoading,
    fetchPaginatedSuppliers,
    filteredSuppliers,
    selectedSupplierId,
    setSelectedSupplierId,
    selectedStationId,
    setSelectedStationId,
    invoiceNumber,
    setInvoiceNumber,
    supplierSearchTerm,
    setSupplierSearchTerm,
    showSupplierAlert,
    showStationAlert,
    handleSupplierSelect,
    handleStationSelect,
    canProceedToBottleSelection,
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
    saveInventoryFromData, // Nueva función
    // últimos valores detectados
    lastSalePrice,
    lastCost,
    bottlePhotoUrl,
    bottleName,
    showPhotoPreview,
    setShowPhotoPreview,
  };
}
