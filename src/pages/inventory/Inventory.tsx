import { useEffect, useState, useRef } from "react";
import { FaCalendarAlt, FaPlus, FaSearch, FaSyncAlt } from "react-icons/fa";
import DataTable from "@/components/ui/tables/DataTable";
import { useStations } from "@/context/StationContext";
import { useInventories } from "@/context/InventoryContext";
import type { Inventory } from "@/core/models/inventory";
import { InventoryStatus } from "@/core/models/inventory";
import { Toast } from "@/components/ui/Toast";
import AddBottleModal from "@/components/bottles/AddBottleModal";
import AddBottleDetailsModal from "@/components/inventory/AddBottleDetailsModal";
import InventoryDetailsModal from "@/components/inventory/InventoryDetailsModal";
import Header from "@/components/ui/Header";
import type { FilterConfig } from "@/components/ui/HeaderFilter";
import HeaderFilters from "@/components/ui/HeaderFilter";
import { useUser } from "@/hooks/useUser";
import { IoMdEye } from "react-icons/io";
import ImageView from "@/components/ui/ImageView";
import { RiFileExcel2Fill } from "react-icons/ri";
import { useCsvTemplate } from "@/hooks/useCsvTemplate";
import { useLocation } from "react-router-dom";
import { BiCheckCircle } from "react-icons/bi";
import { MdWaterDrop, MdWarning } from "react-icons/md";
import { GiWaterBottle } from "react-icons/gi";
import { MdOutlineRemoveCircleOutline } from "react-icons/md";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

export default function Inventory() {
  const { stations, fetchStations } = useStations();

  const {
    inventories,
    pagination,
    loading,
    error,
    successMessage,
    currentFilters,
    updateFilters,
    fetchPaginatedInventories,
    clearMessages,
    abandonedInventory,
  } = useInventories();

  const { hasPermision, administrador } = useUser();

  const location = useLocation();

  // --- MODAL STATE PARA AGREGAR INVENTARIO ---
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState<
    "select" | "details" | "final" | null
  >(null);
  const [selectedBottleId, setSelectedBottleId] = useState<number | null>(null);
  const [detailsData, setDetailsData] = useState<any>(null);
  const [currentInventory, setCurrentInventory] = useState<Inventory | null>(
    null
  );
  const [showAbandonConfirm, setShowAbandonConfirm] = useState(false);
  const [inventoryToAbandon, setInventoryToAbandon] = useState<number | null>(null);
  const [showQrButton, setShowQrButton] = useState(true); // Estado para controlar la visibilidad del botón QR

  // Usar un ref para evitar cargas duplicadas
  const initialLoadDone = useRef(false);

  // Usamos un ref adicional para controlar si los filtros se acaban de inicializar
  const filtersJustInitialized = useRef(false);

  // Abrir flujo de agregar
  const handleOpenAddModal = () => {
    setModalStep("select");
    setIsAddModalOpen(true);
    setSelectedBottleId(null);
    setDetailsData(null);
    fetchStations();
  };

  // Cerrar todos los modales
  const handleCloseAllModals = () => {
    setIsAddModalOpen(false);
    setModalStep(null);
    setSelectedBottleId(null);
    setDetailsData(null);
    setShowQrButton(true); // Resetear al cerrar
    fetchPaginatedInventories();
  };

  // Siguiente paso desde detalles
  const handleDetailsNext = (data: any) => {
    setDetailsData(data);
    setModalStep("final");
  };

  // Handler para abandonar botella
  const handleAbandonBottle = (inventoryId: number) => {
    setInventoryToAbandon(inventoryId);
    setShowAbandonConfirm(true);
  };

  const confirmAbandonBottle = async () => {
    if (inventoryToAbandon) {
      try {
        await abandonedInventory(inventoryToAbandon);
        setShowAbandonConfirm(false);
        setInventoryToAbandon(null);
      } catch (error) {
        console.error("Error abandoning bottle:", error);
      }
    }
  };

  const cancelAbandonBottle = () => {
    setShowAbandonConfirm(false);
    setInventoryToAbandon(null);
  };

  // Placeholder para el paso final
  const FinalStepModal = ({
    open,
    onClose,
  }: {
    open: boolean;
    onClose: () => void;
  }) =>
    open ? (
      <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-2xl w-full max-w-md flex flex-col items-center p-8">
          <h2 className="text-lg font-bold text-navy-700 mb-4">
            Final Step (Placeholder)
          </h2>
          <pre className="bg-gray-100 rounded p-2 w-full text-xs mb-4 text-left overflow-x-auto">
            {JSON.stringify(detailsData, null, 2)}
          </pre>
          <button
            onClick={onClose}
            className="bg-navy-700 text-white px-4 py-2 rounded hover:bg-navy-800"
          >
            Close
          </button>
        </div>
      </div>
    ) : null;

  useEffect(() => {
    // Solo cargar estaciones una vez
    if (!initialLoadDone.current) {
      fetchStations();
      initialLoadDone.current = true;

      // Verificar si se deben aplicar filtros de paginación por defecto
      if (!currentFilters.activatePaginated) {
        filtersJustInitialized.current = true;
        updateFilters({ page: 1, limit: 10 });
        // No hacemos fetchPaginatedInventories() aquí porque el siguiente efecto lo hará
      } else {
        // Si ya tenemos filtros activos, hacemos la llamada inicial aquí
        fetchPaginatedInventories();
      }
    }
  }, []);

  // Este efecto se ejecutará cuando los filtros cambien
  useEffect(() => {
    // Solo ejecutar si ya se ha completado la carga inicial
    if (initialLoadDone.current) {
      // Si los filtros acaban de ser inicializados en el efecto anterior,
      // marcamos que ya no es el caso y hacemos la llamada
      if (filtersJustInitialized.current) {
        filtersJustInitialized.current = false;
        fetchPaginatedInventories();
      }
      // Si los filtros cambian por otra razón (no la inicialización)
      else if (currentFilters.activatePaginated) {
        fetchPaginatedInventories();
      }
    }
  }, [
    currentFilters.page,
    currentFilters.limit,
    currentFilters.sortBy,
    currentFilters.search,
    currentFilters.activatePaginated,
  ]);

  // Modifica este efecto que maneja los parámetros de la URL
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    if (searchParams.get("openAddBottle") === "true") {
      // Leer el parámetro scanqr o scanqrWN
      const scanQrParam = searchParams.get("scanqr");
      const scanQrWNParam = searchParams.get("scanqrWN");
      // Mostrar QR solo si ambos parámetros son null o true
      const shouldShowQr = (scanQrParam === null || scanQrParam === "true") && 
                           (scanQrWNParam === null || scanQrWNParam === "true");
      setShowQrButton(shouldShowQr);
      
      // Limpiar el parámetro de la URL ANTES de abrir el modal para evitar bucles
      const newSearchParams = new URLSearchParams(location.search);
      newSearchParams.delete("openAddBottle");
      newSearchParams.delete("scanqr");
      newSearchParams.delete("scanqrWN");
      const newSearch = newSearchParams.toString();
      const newPath = newSearch
        ? `${location.pathname}?${newSearch}`
        : location.pathname;

      // Reemplazar la URL sin el parámetro, sin añadir una nueva entrada al historial
      window.history.replaceState({}, "", newPath);
      
      // Abrir el modal después de limpiar la URL
      handleOpenAddModal();
    }
  }, [location.search]); // Solo location.search como dependencia

  // Efecto separado para manejar filtros de Dashboard
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);

    // Manejar filtro de estación desde el Dashboard
    if (searchParams.get("mode") === "station-filter") {
      const stationId = searchParams.get("stationId");
      const lowStockParam = searchParams.get("lowStock");
      const statusParam = searchParams.get("status");

      // Determinar si debemos aplicar el filtro lowStock
      const applyLowStock = lowStockParam === "true";

      // Preparamos los nuevos filtros
      const newFilters: any = {
        page: 1,
        limit: 10,
      };

      // Añadir filtro de estación si existe
      if (stationId) {
        newFilters.id_station = parseInt(stationId);
      }

      // Añadir filtro lowStock si está activo
      if (applyLowStock) {
        newFilters.lowStock = true;
      }

      // Determinar qué estado de nivel aplicar
      if (statusParam) {
        switch (statusParam) {
          case "good":
            newFilters.goodLevel = true;
            break;
          case "low":
            newFilters.lowLevel = true;
            break;
          case "critical":
            newFilters.criticalLevel = true;
            break;
        }
      }

      // Actualizamos los filtros y llamamos a fetchPaginatedInventories
      updateFilters(newFilters);
      fetchPaginatedInventories(newFilters);

      // Opcional: actualizar la URL para quitar los parámetros de filtro
      const newPath = location.pathname;
      window.history.replaceState({}, "", newPath);
    }
    // Verificar si hay un filtro de lowStock directo (sin station-filter)
    else if (searchParams.get("lowStock") === "true") {
      // Aplicar solo el filtro de lowStock
      const newFilters = {
        page: 1,
        limit: 10,
        lowStock: true,
      };

      // Actualizamos los filtros
      updateFilters(newFilters);

      // Llamamos a fetchPaginatedInventories inmediatamente
      fetchPaginatedInventories(newFilters);

      // Opcional: actualizar la URL
      const newPath = location.pathname;
      window.history.replaceState({}, "", newPath);
    }
  }, [location.search]);

  const applyFilters = () => {
    fetchPaginatedInventories();
  };

  const resetFilters = () => {
    updateFilters({
      search: "",
      status: "",
      id_bottle: undefined,
      id_station: undefined,
      discharge_date: undefined,
      page: 1,
      limit: 10,
    });
    fetchPaginatedInventories();
  };

  const handlePageChange = (page: number) => {
    updateFilters({ page });
    fetchPaginatedInventories({ ...currentFilters, page });
  };

  const columns = [
    {
      key: "id",
      title: "ID",
      width: "60px",
    },
    {
      key: "bottle",
      title: "Bottle",
      render: (item: any) => (
        <div className="flex items-center">
          <div className="flex-shrink-0 h-10 w-10">
            <ImageView
              key={`table-${item.id || item.bottle?.id}-${item.bottle?.photo}`}
              src={item.bottle?.photo ?? null}
              alt={item.bottle?.name ?? "Bottle"}
              className="h-10 w-10 rounded-full object-cover border border-gray-200"
              isBottle
            />
          </div>
          <div className="ml-4">
            <div className="text-sm font-medium text-gray-900">
              {item.bottle?.name || "Unknown Bottle"}
            </div>
            <div className="text-xs text-gray-500">
              {item.bottle?.brand || "No brand"}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "status",
      title: "Status",
      render: (item: any) => {
        const statusColors: Record<string, string> = {
          [InventoryStatus.NEW]: "bg-green-100 text-green-800",
          [InventoryStatus.CHECK_OUT]: "bg-yellow-100 text-yellow-800",
          [InventoryStatus.CHECK_IN]: "bg-blue-100 text-blue-800",
          [InventoryStatus.BROKEN]: "bg-red-100 text-red-800",
          [InventoryStatus.COURTESY]: "bg-purple-100 text-purple-800",
          [InventoryStatus.FINISHED]: "bg-gray-100 text-gray-800",
        };

        const statusLabels: Record<string, string> = {
          [InventoryStatus.NEW]: "New",
          [InventoryStatus.CHECK_OUT]: "Transfered",
          [InventoryStatus.CHECK_IN]: "Checked In",
          [InventoryStatus.BROKEN]: "Broken",
          [InventoryStatus.COURTESY]: "Courtesy",
          [InventoryStatus.FINISHED]: "Finished",
        };

        return (
          <span
            className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
              statusColors[item.status]
            }`}
          >
            {statusLabels[item.status]}
          </span>
        );
      },
    },
    {
      key: "remainingML",
      title: "Remaining",
      render: (item: any) => (
        <div className="flex items-center">
          <div className="w-16 bg-gray-200 rounded-full h-2.5">
            <div
              className="bg-accent h-2.5 rounded-full"
              style={{
                width: `${
                  item.bottle?.milliliters
                    ? (item.remainingML / item.bottle.milliliters) * 100
                    : 0
                }%`,
              }}
            ></div>
          </div>
          <span className="ml-2 text-sm text-gray-600">
            {item.remainingML}/{item.bottle?.milliliters || 0}ml
          </span>
        </div>
      ),
    },
    {
      key: "station.type",
      title: "Outlet",
    },
    {
      key: "sale_price",
      title: "Sale Price",
      render: (item: any) => <span>${item.sale_price || "N/A"}</span>,
    },
    {
      key: "discharge_date",
      title: "Discharge Date",
      render: (item: any) => formatDate(item.discharge_date),
    },
  ];

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  };

  const summaryData = [
    {
      title: "Total Bottles",
      value: pagination.totalBottles,
      color: "text-gray-800",
    },
    {
      title: "Available",
      value: pagination.available,
      color: "text-green-600",
    },
    {
      title: "Transfered",
      value: pagination.checkout,
      color: "text-yellow-600",
    },
    {
      title: "Other",
      value: pagination.others,
      color: "text-gray-600",
    },
  ];

  const uniqueBottles = inventories
    .filter((item) => item.bottle && typeof item.bottle.id === "number")
    .map((item) => ({
      id: item.bottle!.id as number,
      name: item.bottle!.name || "Unknown",
    }))
    .reduce((acc: { id: number; name: string }[], current) => {
      if (!acc.some((bottle) => bottle.id === current.id)) {
        acc.push(current);
      }
      return acc;
    }, [])
    .sort((a, b) => a.name.localeCompare(b.name));

  // Añadir el nuevo filtro lowStock a la lista de configuraciones de filtro
  const inventoryFilterConfigs: FilterConfig[] = [
    // Los filtros existentes...
    {
      key: "status",
      type: "select",
      label: "Status",
      placeholder: "All statuses",
      options: [
        { value: InventoryStatus.NEW, label: "New" },
        { value: InventoryStatus.CHECK_IN, label: "Checked In" },
        { value: InventoryStatus.CHECK_OUT, label: "Transfered" },
        { value: InventoryStatus.BROKEN, label: "Broken" },
        { value: InventoryStatus.COURTESY, label: "Courtesy" },
        { value: InventoryStatus.FINISHED, label: "Finished" },
      ],
      width: "w-full",
    },
    // Otros filtros existentes...
    {
      key: "id_bottle",
      type: "select",
      label: "Bottle",
      placeholder: "All bottles",
      options: uniqueBottles.map((bottle) => ({
        value: bottle.id,
        label: bottle.name,
      })),
      width: "w-full",
      transform: (value: string) => (value ? parseInt(value) : undefined),
    },
    {
      key: "id_station",
      type: "select",
      label: "Outlet",
      placeholder: "All Outlet",
      options: stations.map((station) => ({
        value: station.id!,
        label: station.type,
      })),
      width: "w-full",
      transform: (value: string) => (value ? parseInt(value) : undefined),
    },
    {
      key: "discharge_date",
      type: "date",
      label: "Discharge Date",
      icon: <FaCalendarAlt />,
      width: "w-full",
    },
    {
      key: "goodLevel",
      type: "levelIndicator",
      label: "Good Level",
      description: "Show bottles with good inventory level",
      levelColor: "green",
      levelIcon: <BiCheckCircle className="h-4 w-4" />,
      defaultValue: false,
      width: "w-full",
    },
    {
      key: "lowLevel",
      type: "levelIndicator",
      label: "Low Level",
      description: "Show bottles with low inventory level",
      levelColor: "yellow",
      levelIcon: <MdWaterDrop className="h-4 w-4" />,
      defaultValue: false,
      width: "w-full",
    },
    {
      key: "criticalLevel",
      type: "levelIndicator",
      label: "Critical Level",
      description: "Show bottles with critical inventory level",
      levelColor: "red",
      levelIcon: <MdWarning className="h-4 w-4" />,
      defaultValue: false,
      width: "w-full",
    },
    {
      key: "lowStock",
      type: "levelIndicator", // Cambiamos de toggle a levelIndicator para consistencia
      label: "Low Stock Only",
      description: "Show only items with low stock levels",
      levelColor: "blue",
      levelIcon: <GiWaterBottle className="h-4 w-4" />,
      defaultValue: false,
      width: "w-full",
    },
  ];

  const handleFiltersChange = (newFilters: any) => {
    // Reset page to 1 when filters change
    const deleteFilterFalseValues = (obj: any) => {
      const cleanedObj: any = {};
      Object.keys(obj).forEach((key) => {
        if (obj[key] !== false && obj[key] !== "" && obj[key] !== null) {
          cleanedObj[key] = obj[key];
        }
      });
      return cleanedObj;
    };
    const newFiltersCleaned = deleteFilterFalseValues(newFilters);
    updateFilters({ ...newFiltersCleaned, page: 1 });
  };

  const downloadTemplate = useCsvTemplate();

  return (
    <div className="bg-gray-50 min-h-screen p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        <Header
          title="Inventory"
          buttons={
            [
              <button
                onClick={() => fetchPaginatedInventories()}
                title="Refresh table"
                className="inline-flex items-center px-3 py-2 border border-gray-200 rounded-md bg-white hover:bg-gray-50 text-sm text-gray-700 cursor-pointer"
              >
                <FaSyncAlt className="mr-2" />
                Refresh
              </button>,

              <button
                key="download-template"
                onClick={() => downloadTemplate()}
                title="Download CSV template"
                className="bg-green-600 hover:bg-accent-dark text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
              >
                {/* icon reuse */}
                <RiFileExcel2Fill className="mr-2" />
                Template
              </button>,

              hasPermision({ action: "create", resource: "inventory" }) && (
                <button
                  key="add-bottle"
                  onClick={handleOpenAddModal}
                  className="bg-accent hover:bg-accent-dark text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                >
                  <FaPlus />
                  <span>Receiving</span>
                </button>
              ),
            ].filter(Boolean) as React.ReactElement[]
          }
          filters={
            <HeaderFilters
              filters={{
                search: currentFilters.search,
                status: currentFilters.status,
                id_bottle: currentFilters.id_bottle,
                id_station: currentFilters.id_station,
                discharge_date: currentFilters.discharge_date,
                sortBy: currentFilters.sortBy,
                // Solo incluyo los filtros de nivel que existen en currentFilters
                ...(currentFilters.goodLevel !== undefined
                  ? { goodLevel: currentFilters.goodLevel }
                  : {}),
                ...(currentFilters.lowLevel !== undefined
                  ? { lowLevel: currentFilters.lowLevel }
                  : {}),
                ...(currentFilters.criticalLevel !== undefined
                  ? { criticalLevel: currentFilters.criticalLevel }
                  : {}),
                ...(currentFilters.lowStock !== undefined
                  ? { lowStock: currentFilters.lowStock }
                  : {}),
              }}
              onFiltersChange={handleFiltersChange}
              onApplyFilters={applyFilters}
              onReset={resetFilters}
              filterConfigs={inventoryFilterConfigs}
              searchConfig={{
                key: "search",
                placeholder: "Search inventory...",
                icon: <FaSearch />,
              }}
              sortConfig={{
                key: "sortBy",
                options: [
                  { value: "updatedAt-desc", label: "Newest first" },
                  { value: "updatedAt-asc", label: "Oldest first" },
                  { value: "remainingML-desc", label: "Most remaining" },
                  { value: "remainingML-asc", label: "Least remaining" },
                ],
                defaultValue: "updatedAt-desc",
              }}
              loading={loading}
              applyOnChange={false}
            />
          }
        />

        <DataTable
          data={inventories}
          columns={columns}
          pagination={pagination}
          loading={loading}
          error={error || undefined}
          onPageChange={handlePageChange}
          onRowClick={(item) => {
            setCurrentInventory(item);
            setIsDetailsModalOpen(true);
          }}
          // searchPlaceholder="Quick search..."
          initialViewMode="list"
          summaryData={summaryData}
          actions={[
            {
              label: "View Details",
              onClick: (item) => {
                setCurrentInventory(item);
                setIsDetailsModalOpen(true);
              },
              icon: IoMdEye,
            },
            ...(administrador
              ? [
                  {
                    label: "Mark as Deleted",
                    onClick: (item: Inventory) => handleAbandonBottle(item.id!),
                    icon: MdOutlineRemoveCircleOutline
                  },
                ]
              : []),
          ]}
        />

        {/* --- MODALS PARA AGREGAR INVENTARIO --- */}
        {isAddModalOpen && modalStep === "select" && (
          <AddBottleModal
            open={isAddModalOpen}
            onClose={handleCloseAllModals}
            onBottleSelected={(bottleId: string) => {
              setSelectedBottleId(Number(bottleId));
              setModalStep("details");
            }}
            stations={stations.map((s) => ({ id: s.id!, name: s.type }))}
            showQrButton={showQrButton}
          />
        )}
        {isAddModalOpen && modalStep === "details" && selectedBottleId && (
          <AddBottleDetailsModal
            open={isAddModalOpen}
            onClose={handleCloseAllModals}
            idBottle={selectedBottleId.toString()}
            stations={stations.map((s) => ({ id: s.id!, name: s.type }))}
            onNext={handleDetailsNext}
          />
        )}
        {isAddModalOpen && modalStep === "final" && (
          <FinalStepModal
            open={isAddModalOpen}
            onClose={handleCloseAllModals}
          />
        )}

        {isDetailsModalOpen && (
          <InventoryDetailsModal
            inventory={currentInventory!}
            onClose={() => {
              setIsDetailsModalOpen(false);
            }}
          />
        )}

        {/* Confirm Dialog para abandonar botella */}
        <ConfirmDialog
          isOpen={showAbandonConfirm}
          title="Delete Bottle"
          message="Are you sure you want to mark this bottle as deleted? This action cannot be undone."
          confirmText="Yes, Delete"
          cancelText="Cancel"
          onConfirm={confirmAbandonBottle}
          onClose={cancelAbandonBottle}
          type="danger"
          isLoading={loading}
        />

        {/* Toasts */}
        {error && (
          <Toast type="error" message={error} onClose={clearMessages} />
        )}
        {successMessage && (
          <Toast
            type="success"
            message={successMessage}
            onClose={clearMessages}
          />
        )}
      </div>
    </div>
  );
}
