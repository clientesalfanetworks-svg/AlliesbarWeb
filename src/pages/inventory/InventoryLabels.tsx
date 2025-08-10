import { useEffect, useState, useCallback, useMemo } from "react";
import { useInventories } from "@/context/InventoryContext";
import { useParams, Link } from "react-router-dom";
import {
  FaWineBottle,
  FaQrcode,
  FaBarcode,
  FaArrowLeft,
  FaEye,
} from "react-icons/fa";
import {
  InventoryStatus,
  statusColors,
  statusLabels,
  readingLabels,
  type Inventory,
} from "@/core/models/inventory";
import ViewMode from "@/components/ui/viewMode";
import Filter from "@/components/ui/Filter";
import { MdLiquor, MdCalendarToday, MdAccessTime } from "react-icons/md";
import Loader from "@/components/ui/Loader";
import DataTable from "@/components/ui/tables/DataTable";
import type { Column } from "@/components/ui/tables/DataTable";

const InventoryLabels = () => {
  const { inventories, loading, error, fetchInventoriesByBottle } =
    useInventories();
  const { idBottle } = useParams<{ idBottle: string }>();
  const [dataFetched, setDataFetched] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);

  // Usar useCallback para asegurar que la función no cambie en cada renderizado
  const loadData = useCallback(() => {
    if (idBottle && !dataFetched) {
      fetchInventoriesByBottle(Number(idBottle));
      setDataFetched(true);
    }
  }, [idBottle, fetchInventoriesByBottle, dataFetched]);

  // Solo ejecutar la carga de datos una vez cuando el componente se monte o cuando idBottle cambie
  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredInventories = useMemo(() => {
    if (!inventories) return [];

    return inventories?.filter((inv) => {
      if (selectedFilters.length === 0) return true;
      return (
        // inv.bottle?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        // inv.bottle?.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        // inv.barcode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        // inv.QRCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        selectedFilters.includes(inv.status)
      );
    });
  }, [selectedFilters, inventories]);

  // Define las columnas para la tabla
  // Define a type for inventory items (adjust fields as needed)
  type InventoryItem = {
    status: keyof typeof statusLabels;
    bottle?: {
      name?: string;
      brand?: string;
      milliliters?: number;
      category?: string;
    };
    photo?: string;
    remainingML?: number;
    salePrice?: number;
    dischargeDate?: string;
    dischargeTime?: string;
    readingType?: keyof typeof readingLabels;
    currentCost?: number;
    id?: number;
    barcode?: string;
    QRCode?: string;
  };

  const columns: Column[] = [
    {
      key: "bottle",
      title: "Bottle",
      render: (item: Inventory) => (
        <div className="flex items-center">
          <div className="flex-shrink-0 h-10 w-10 bg-gray-100 rounded flex items-center justify-center">
            {item.photo ? (
              <img
                src={item.photo}
                alt={item.bottle?.name}
                className="h-10 w-10 object-contain"
              />
            ) : (
              <FaWineBottle className="text-gray-400" />
            )}
          </div>
          <div className="ml-4">
            <div className="text-sm font-medium text-gray-900">
              {item.bottle?.name}
            </div>
            <div className="text-xs text-gray-500">{item.bottle?.brand}</div>
          </div>
        </div>
      ),
    },
    {
      key: "status",
      title: "Status",
      render: (item: Inventory) => (
        <span
          className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColors[item.status]}`}
        >
          {statusLabels[item.status]}
        </span>
      ),
    },
    {
      key: "remainingML",
      title: "Remaining",
      render: (item) => (
        <div className="flex items-center">
          <div className="w-16 bg-gray-200 rounded-full h-2.5">
            <div
              className="bg-accent h-2.5 rounded-full"
              style={{
                width: `${item.bottle?.milliliters ? (item.remainingML / item.bottle.milliliters) * 100 : 0}%`,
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
      key: "salePrice",
      title: "Sale Price",
      render: (item) => <span>${item.salePrice || "N/A"}</span>,
    },
    {
      key: "discharge",
      title: "Discharge",
      render: (item) => (
        <span>
          {item.dischargeDate || "N/A"} {item.dischargeTime || ""}
        </span>
      ),
    },
    {
      key: "readingType",
      title: "Reading",
      render: (item: InventoryItem) => (
        <span>
          {item.readingType ? readingLabels[item.readingType] : "N/A"}
        </span>
      ),
    },
  ];

  // Renderiza un elemento de grid personalizado
  const renderGridItem = (inventory: InventoryItem) => (
    <div
      key={inventory.id}
      className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow"
    >
      {/* Cabecera con color según estado */}
      <div className={`py-2 px-4 ${statusColors[inventory.status]}`}>
        <div className="flex justify-between items-center">
          <span className="font-medium text-sm">
            {statusLabels[inventory.status]}
          </span>
          <span className="text-xs"># {inventory.id}</span>
        </div>
      </div>

      {/* Información principal con imagen */}
      <div className="flex p-4 border-b">
        <div className="w-1/3 flex justify-center items-center">
          <div className="h-24 w-24 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
            {inventory.photo ? (
              <img
                src={inventory.photo}
                alt={inventory.bottle?.name}
                className="h-full w-full object-contain"
              />
            ) : (
              <FaWineBottle className="text-gray-400 text-3xl" />
            )}
          </div>
        </div>
        <div className="w-2/3 pl-3">
          <h3 className="font-bold text-lg text-gray-800 line-clamp-1">
            {inventory.bottle?.name}
          </h3>
          <p className="text-sm text-gray-600">{inventory.bottle?.brand}</p>

          <div className="mt-2 grid grid-cols-2 gap-2">
            <div className="flex items-center">
              <MdLiquor className="text-accent mr-1" />
              <span className="text-sm">{inventory.bottle?.milliliters}ml</span>
            </div>
            <div className="flex items-center">
              <MdLiquor className="text-green-600 mr-1" />
              <span className="text-sm">{inventory.remainingML}ml</span>
            </div>
          </div>
        </div>
      </div>

      {/* Detalles secundarios */}
      <div className="p-4">
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
          <div>
            <p className="text-gray-500 text-xs">Sale Price</p>
            <p className="font-semibold">${inventory.salePrice || "N/A"}</p>
          </div>
          <div>
            <p className="text-gray-500 text-xs">Current Cost</p>
            <p className="font-semibold">${inventory.currentCost || "N/A"}</p>
          </div>
          <div className="flex items-center">
            <MdCalendarToday className="text-gray-500 mr-1" />
            <span>{inventory.dischargeDate || "N/A"}</span>
          </div>
          <div className="flex items-center">
            <MdAccessTime className="text-gray-500 mr-1" />
            <span>{inventory.dischargeTime || "N/A"}</span>
          </div>
        </div>

        {/* Botón de detalles */}
        <div className="mt-4 flex justify-end">
          <button className="flex items-center space-x-1 bg-accent hover:bg-accent-dark text-white rounded-lg px-3 py-2 text-sm transition-colors">
            <FaEye />
            <span>Details</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Maneja el clic en una fila
  const handleRowClick = (item: any) => {
    console.log("Clicked item:", item);
    // Navegar a detalles o abrir modal
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Encabezado con navegación y título */}
        <div className="mb-6">
          <div className="flex items-center mb-4">
            <Link
              to="/inventory"
              className="mr-3 text-gray-600 hover:text-accent transition-colors"
            >
              <FaArrowLeft className="text-lg" />
            </Link>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800">
              Inventory Items
            </h1>
          </div>

          {/* Info de la botella seleccionada */}
          {inventories && inventories.length > 0 && (
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-4 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center mb-3 sm:mb-0">
                <FaWineBottle className="text-accent text-2xl mr-3" />
                <div>
                  <h2 className="font-semibold text-lg text-gray-800">
                    {inventories[0].bottle?.name}
                  </h2>
                  <p className="text-sm text-gray-600">
                    {inventories[0].bottle?.brand} •{" "}
                    {inventories[0].bottle?.category}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <div className="flex items-center bg-gray-100 px-3 py-1 rounded-lg">
                  <FaBarcode className="text-gray-500 mr-2" />
                  <span className="text-sm font-medium">
                    {inventories[0].barcode}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Barra de búsqueda y controles */}
        {
          // <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
          //   <div className="relative w-full sm:w-64">
          //     <input
          //       type="text"
          //       placeholder="Search inventory..."
          //       value={searchTerm}
          //       onChange={(e) => setSearchTerm(e.target.value)}
          //       className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
          //     />
          //     <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
          //       <svg
          //         className="w-4 h-4 text-gray-400"
          //         fill="none"
          //         stroke="currentColor"
          //         viewBox="0 0 24 24"
          //         xmlns="http://www.w3.org/2000/svg"
          //       >
          //         <path
          //           strokeLinecap="round"
          //           strokeLinejoin="round"
          //           strokeWidth={2}
          //           d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          //         />
          //       </svg>
          //     </div>
          //   </div>
          //   <div className="flex items-center space-x-2">
          //     <Filter
          //       options={[
          //         ...Object.entries(statusLabels).map(([key, value]) => {
          //           return {
          //             id: key,
          //             label: value,
          //             value: key,
          //           };
          //         }),
          //       ]}
          //       onFiltersChange={(filterToSet) => {
          //         setSelectedFilters(filterToSet);
          //       }}
          //       selectedFilters={selectedFilters}
          //       buttonText="Filter by status"
          //       type="checkbox"
          //     />
          //   </div>
          //   <div className="flex items-center space-x-2 bg-white rounded-lg border border-gray-200 p-1">
          //     <ViewMode setViewType={setActiveTab} viewType={activeTab} />
          //   </div>
          // </div>
          // {/* Información de conteo */}
          // {inventories && inventories.length > 0 && (
          //   <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6">
          //     <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          //       <div className="text-center">
          //         <p className="text-sm text-gray-500">Total Items</p>
          //         <p className="text-2xl font-bold text-gray-800">
          //           {inventories.length}
          //         </p>
          //       </div>
          //       <div className="text-center">
          //         <p className="text-sm text-gray-500">Available</p>
          //         <p className="text-2xl font-bold text-green-600">
          //           {
          //             inventories.filter(
          //               (i) =>
          //                 i.status === StatusInventory.NEW ||
          //                 i.status === StatusInventory.CHECK_IN,
          //             ).length
          //           }
          //         </p>
          //       </div>
          //       <div className="text-center">
          //         <p className="text-sm text-gray-500">Checked Out</p>
          //         <p className="text-2xl font-bold text-yellow-600">
          //           {
          //             inventories.filter(
          //               (i) => i.status === StatusInventory.CHECK_OUT,
          //             ).length
          //           }
          //         </p>
          //       </div>
          //       <div className="text-center">
          //         <p className="text-sm text-gray-500">Other</p>
          //         <p className="text-2xl font-bold text-gray-600">
          //           {
          //             inventories.filter(
          //               (i) =>
          //                 ![
          //                   StatusInventory.NEW,
          //                   StatusInventory.CHECK_IN,
          //                   StatusInventory.CHECK_OUT,
          //                 ].includes(i.status),
          //             ).length
          //           }
          //         </p>
          //       </div>
          //     </div>
          //   </div>
          // )}
        }

        {/* Estado de carga */}
        {/* Información de conteo (ahora se manejará dentro del DataTable) */}

        {/* Estado de carga y tabla de datos */}
        {loading ? (
          <Loader />
        ) : (
          <DataTable
            data={inventories || []}
            columns={columns}
            loading={loading}
            error={error ?? undefined}
            onRowClick={handleRowClick}
            emptyStateMessage="There are no inventory items for this bottle yet"
            searchPlaceholder="Search inventory..."
            initialViewMode="grid"
            renderGridItem={renderGridItem}
          />
        )}
      </div>
    </div>
  );
};

export default InventoryLabels;
