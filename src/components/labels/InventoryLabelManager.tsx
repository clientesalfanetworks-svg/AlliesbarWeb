import React, { useState, useEffect, useMemo } from "react";
import { useInventoryLabelManager } from "@/hooks/useInventoryLabelManager";
import InventoryLabelDetailModal from "./InventoryLabelDetailModal";
import ExportInventoryLabelsButton from "./ExportInventoryLabelsButton";
import { FaPrint, FaSync, FaWineBottle } from "react-icons/fa";
import type { LabelInventory } from "@/core/models/labelInventory";
import Loader from "../ui/Loader";
import DataTable, { type Column } from "../ui/tables/DataTable";
import InventoryLabelGrid from "./InventoryLabelGrid";
import QRCanvas from "@/lib/utils/QRcanvas";
import InventoryLabelHeader from "./InventoryLabelHeader";
import InventoryLabelSearch from "./InventoryLabelSearch";
import { inventoryLabelExportService } from "@/services/export/inventoryLabelExportService";

const InventoryLabelManager: React.FC = () => {
  const manager = useInventoryLabelManager();
  const [isSynchronizing, setIsSynchronizing] = useState(false);
  const [selectedLabel, setSelectedLabel] = useState<LabelInventory | null>(
    null
  );
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Manejar el viewMode en este componente (padre)
  const [viewMode, setViewMode] = useState<"grid" | "list">(() => {
    // Recuperar del localStorage o usar el valor predeterminado
    const savedViewMode = localStorage.getItem("inventoryLabelViewMode");
    return savedViewMode === "grid" || savedViewMode === "list"
      ? (savedViewMode as "grid" | "list")
      : "list";
  });

  // Guardar el viewMode cuando cambie
  useEffect(() => {
    localStorage.setItem("inventoryLabelViewMode", viewMode);
  }, [viewMode]);

  // Manejador para cuando DataTable cambia el modo de vista
  const handleViewModeChange = (newMode: "grid" | "list") => {
    setViewMode(newMode);
  };

  const openLabelDetail = (label: LabelInventory) => {
    setSelectedLabel(label);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedLabel(null), 300);
  };

  const handlePrintSingleLabel = (
    label: LabelInventory,
    e?: React.MouseEvent
  ) => {
    if (e) e.stopPropagation();
    if (!label || !label.inventory) {
      console.warn("Etiqueta inválida para imprimir", label);
      return;
    }
    inventoryLabelExportService.printLabels([label]);
  };

  const handleSynchronizeLabels = async () => {
    if (isSynchronizing) return;
    setIsSynchronizing(true);
    try {
      await manager.synchronizeInventories();
    } catch (error) {
      console.error("Error synchronizing inventory labels:", error);
    } finally {
      setIsSynchronizing(false);
    }
  };

  // Definir las columnas para la vista de tabla (lista)
  const columns: Column[] = [
    {
      key: "id",
      title: "ID",
      width: "70px",
    },
    {
      key: "bottle",
      title: "Bottle",
      render: (item) => (
        <div className="flex items-center">
          <div className="flex-shrink-0 mr-3">
            {item.QR ? (
              // tamaño visual 40px; canvas renderiza a DPR para máxima nitidez
              <QRCanvas src={item.QR} size={40} className=" bg-white" />
            ) : (
              <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                <FaWineBottle className="text-gray-400" />
              </div>
            )}
          </div>
          <div>
            <div className="font-medium text-gray-900">
              {item.inventory?.bottle?.name || "N/A"}
            </div>
            <div className="text-gray-500 text-sm">
              {item.inventory?.bottle?.brand || "N/A"}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "status",
      title: "Status",
      render: (item) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusClass(
            item.inventory?.status
          )}`}
        >
          {getStatusLabel(item.inventory?.status)}
        </span>
      ),
    },
    {
      key: "sale_price",
      title: "Price",
      render: (item) => (
        <div className="text-right font-medium">
          ${Number(item.inventory?.sale_price || 0).toFixed(2)}
        </div>
      ),
    },
    {
      key: "station",
      title: "Station",
      render: (item) => (
        <div className="text-sm text-gray-600">
          {item.inventory?.station?.type ||
            item.inventory?.station?.name ||
            "N/A"}
        </div>
      ),
    },
  ];

  // Generar datos de resumen para el DataTable
  const summaryData = useMemo(
    () => [
      {
        title: "Total Labels",
        value: manager.totalCount,
        color: "text-blue-600",
      },
      {
        title: "Filtered Labels",
        value: manager.filteredCount,
        color: "text-green-600",
      },
      {
        title: `${manager.statusFilter || "All"} Status`,
        value: manager.filteredCount,
        color: "text-purple-600",
      },
    ],
    [manager.totalCount, manager.filteredCount, manager.statusFilter]
  );

  // Preparar la paginación para el DataTable
  const pagination = useMemo(
    () => ({
      totalItems: manager.filteredCount,
      itemsPerPage: manager.itemsPerPage,
      currentPage: manager.currentPage,
      totalPages: manager.totalPages,
      hasNextPage: manager.currentPage < manager.totalPages,
      hasPreviousPage: manager.currentPage > 1,
    }),
    [
      manager.filteredCount,
      manager.itemsPerPage,
      manager.currentPage,
      manager.totalPages,
    ]
  );

  // Asegurar que los cambios de página se envíen correctamente al endpoint
  const handlePageChange = (page: number) => {
    manager.setCurrentPage(page);
    // Aquí se asegura que se llame a fetchPaginatedInventories con la página actualizada
  };

  // Renderizar grid item para DataTable en modo grid
  const renderGridItem = (item: LabelInventory) => {
    return (
      <div
        key={`grid-item-${item.id}`} // Añadir key única aquí
        className="cursor-pointer"
        onClick={() => openLabelDetail(item)}
      >
        {" "}
        <InventoryLabelGrid
          labels={[item]}
          onLabelClick={openLabelDetail}
          gridClassName="grid-cols-1"
          hideViewButton={true} // Para evitar duplicar el botón
        />
      </div>
    );
  };

  // Helper functions para status
  const getStatusClass = (status?: string) => {
    if (!status) return "bg-gray-100 text-gray-800";

    const statusMap: Record<string, string> = {
      NEW: "bg-green-100 text-green-800",
      CHECK_OUT: "bg-yellow-100 text-yellow-800", // Corregido
      CHECK_IN: "bg-blue-100 text-blue-800", // Añadido
      BROKEN: "bg-red-100 text-red-800",
      COURTESY: "bg-purple-100 text-purple-800",
      FINISHED: "bg-gray-100 text-gray-800",
    };
    return statusMap[status] || "bg-gray-100 text-gray-800";
  };

  const getStatusLabel = (status?: string) => {
    if (!status) return "Unknown";

    const statusMap: Record<string, string> = {
      NEW: "New",
      CHECK_OUT: "Checked Out", // Corregido
      CHECK_IN: "Checked In", // Añadido
      BROKEN: "Broken",
      COURTESY: "Courtesy",
      FINISHED: "Finished",
    };
    return statusMap[status] || status;
  };

  if (manager.isLoading && !isSynchronizing) return <Loader />;
  if (manager.error) {
    return (
      <div className="text-center p-8">
        <p className="text-red-500 mb-4">{manager.error}</p>
        <button
          onClick={manager.refreshData}
          className="px-4 py-2 bg-accent text-white rounded-md hover:bg-accent-dark transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header con controles sin botones de vista */}
      <InventoryLabelHeader
        title="Inventory Labels"
        count={manager.filteredCount}
        totalCount={manager.totalCount}
        rightContent={
          <div className="flex items-center space-x-3">
            {/* Solo botones de acción */}
            <ExportInventoryLabelsButton
              labels={manager.labels}
              isLoading={manager.isLoading || isSynchronizing}
            />
            <button
              className={`
                flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all duration-200
                ${
                  isSynchronizing || manager.isLoading
                    ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                    : "bg-accent text-white hover:bg-accent-dark"
                }
              `}
              onClick={handleSynchronizeLabels}
              title="Synchronize Labels"
              disabled={isSynchronizing || manager.isLoading}
            >
              <FaSync
                className={`mr-2 h-3.5 w-3.5 ${
                  isSynchronizing ? "animate-spin" : ""
                }`}
              />
              {isSynchronizing ? "Synchronizing..." : "Synchronize"}
            </button>
          </div>
        }
      />

      {/* Componente de búsqueda y filtros */}
      <InventoryLabelSearch
        searchTerm={manager.searchTerm}
        setSearchTerm={manager.setSearchTerm}
        statusFilter={manager.statusFilter}
        setStatusFilter={manager.setStatusFilter}
        invoiceFilter={manager.invoiceFilter}
        setInvoiceFilter={manager.setInvoiceFilter}
        statuses={[...manager.statuses]}
        sortOption={manager.sortOption}
        setSortOption={manager.setSortOption}
      />

      {/* DataTable con clave estable para mantener estado interno */}
      <DataTable
        key="inventory-data-table-stable" // Clave estable para preservar el estado interno
        data={manager.labels}
        columns={columns}
        pagination={pagination}
        loading={manager.isLoading}
        error={manager.error || undefined}
        onPageChange={handlePageChange}
        onRowClick={openLabelDetail}
        emptyStateMessage="No inventory labels found matching your criteria."
        searchPlaceholder="Search labels..."
        initialViewMode={viewMode} // Usar el viewMode almacenado
        onViewModeChange={handleViewModeChange} // Capturar cambios de modo
        summaryData={summaryData}
        renderGridItem={renderGridItem}
        showViewToggle={true} // Mostrar los controles internos del DataTable
        actions={[
          {
            label: "Print Label",
            onClick: (item: LabelInventory) => handlePrintSingleLabel(item),
            icon: FaPrint,
          },
        ]}
      />

      {/* Modal de detalle */}
      <InventoryLabelDetailModal
        isOpen={isModalOpen}
        onClose={closeModal}
        label={selectedLabel}
      />
    </div>
  );
};

export default InventoryLabelManager;
