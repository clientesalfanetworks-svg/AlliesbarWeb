import { useEffect, useState, useCallback } from "react";
import { useInventories } from "@/context/InventoryContext";
import { useParams, Link } from "react-router-dom";
import { FaWineBottle, FaQrcode, FaBarcode, FaArrowLeft, FaEye } from "react-icons/fa";
import { MdLiquor, MdCalendarToday, MdAccessTime } from "react-icons/md";
import { StatusInventory, ReadingType } from "@/core/models/inventory";
import Loader from "@/components/ui/Loader";
import DataTable from "@/components/ui/tables/DataTable"; 
import type { Column } from "@/components/ui/tables/DataTable";

const statusColors = {
  [StatusInventory.NEW]: "bg-green-100 text-green-800",
  [StatusInventory.CHECK_OUT]: "bg-yellow-100 text-yellow-800",
  [StatusInventory.CHECK_IN]: "bg-blue-100 text-blue-800",
  [StatusInventory.BROKEN]: "bg-red-100 text-red-800",
  [StatusInventory.COURTESY]: "bg-purple-100 text-purple-800",
  [StatusInventory.FINISHED]: "bg-gray-100 text-gray-800",
};

const statusLabels = {
  [StatusInventory.NEW]: "New",
  [StatusInventory.CHECK_OUT]: "Checked Out",
  [StatusInventory.CHECK_IN]: "Checked In",
  [StatusInventory.BROKEN]: "Broken",
  [StatusInventory.COURTESY]: "Courtesy",
  [StatusInventory.FINISHED]: "Finished",
};

const readingLabels = {
  [ReadingType.AUTOMATIC]: "Automatic",
  [ReadingType.MANUAL]: "Manual",
};

const InventoryLabels = () => {
  const { inventories, loading, error, fetchInventoriesByBottle } = useInventories();
  const { idBottle } = useParams<{ idBottle: string }>();
  const [dataFetched, setDataFetched] = useState(false);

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
      render: (item: InventoryItem) => (
        <div className="flex items-center">
          <div className="flex-shrink-0 h-10 w-10 bg-gray-100 rounded flex items-center justify-center">
            {item.photo ? (
              <img src={item.photo} alt={item.bottle?.name} className="h-10 w-10 object-contain" />
            ) : (
              <FaWineBottle className="text-gray-400" />
            )}
          </div>
          <div className="ml-4">
            <div className="text-sm font-medium text-gray-900">{item.bottle?.name}</div>
            <div className="text-xs text-gray-500">{item.bottle?.brand}</div>
          </div>
        </div>
      )
    },
    {
      key: "status",
      title: "Status",
      render: (item: InventoryItem) => (
        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColors[item.status]}`}>
          {statusLabels[item.status]}
        </span>
      )
    },
    {
      key: "remainingML",
      title: "Remaining",
      render: (item) => (
        <div className="flex items-center">
          <div className="w-16 bg-gray-200 rounded-full h-2.5">
            <div 
              className="bg-accent h-2.5 rounded-full" 
              style={{ width: `${item.bottle?.milliliters ? (item.remainingML / item.bottle.milliliters) * 100 : 0}%` }}
            ></div>
          </div>
          <span className="ml-2 text-sm text-gray-600">
            {item.remainingML}/{item.bottle?.milliliters || 0}ml
          </span>
        </div>
      )
    },
    {
      key: "salePrice",
      title: "Sale Price",
      render: (item) => <span>${item.salePrice || "N/A"}</span>
    },
    {
      key: "discharge",
      title: "Discharge",
      render: (item) => (
        <span>{item.dischargeDate || "N/A"} {item.dischargeTime || ""}</span>
      )
    },
    {
      key: "readingType",
      title: "Reading",
      render: (item: InventoryItem) => (
        <span>{item.readingType ? readingLabels[item.readingType] : "N/A"}</span>
      )
    }
  ];

  // Renderiza un elemento de grid personalizado
  const renderGridItem = (inventory: InventoryItem) => (
    <div key={inventory.id} className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow">
      {/* Cabecera con color según estado */}
      <div className={`py-2 px-4 ${statusColors[inventory.status]}`}>
        <div className="flex justify-between items-center">
          <span className="font-medium text-sm">{statusLabels[inventory.status]}</span>
          <span className="text-xs"># {inventory.id}</span>
        </div>
      </div>
      
      {/* Información principal con imagen */}
      <div className="flex p-4 border-b">
        <div className="w-1/3 flex justify-center items-center">
          <div className="h-24 w-24 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
            {inventory.photo ? (
              <img src={inventory.photo} alt={inventory.bottle?.name} className="h-full w-full object-contain" />
            ) : (
              <FaWineBottle className="text-gray-400 text-3xl" />
            )}
          </div>
        </div>
        <div className="w-2/3 pl-3">
          <h3 className="font-bold text-lg text-gray-800 line-clamp-1">{inventory.bottle?.name}</h3>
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

  // Define la información de resumen para mostrar en la parte superior
  // const summaryData = inventories && inventories.length > 0 ? [
  //   {
  //     title: "Total Items",
  //     value: inventories.length,
  //     color: "text-gray-800"
  //   },
  //   {
  //     title: "Available",
  //     value: inventories.filter(i => i.status === StatusInventory.NEW || i.status === StatusInventory.CHECK_IN).length,
  //     color: "text-green-600"
  //   },
  //   {
  //     title: "Checked Out",
  //     value: inventories.filter(i => i.status === StatusInventory.CHECK_OUT).length,
  //     color: "text-yellow-600"
  //   },
  //   {
  //     title: "Other",
  //     value: inventories.filter(i => 
  //       ![StatusInventory.NEW, StatusInventory.CHECK_IN, StatusInventory.CHECK_OUT].includes(i.status)
  //     ).length,
  //     color: "text-gray-600"
  //   }
  // ] : [];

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
            <Link to="/inventory" className="mr-3 text-gray-600 hover:text-accent transition-colors">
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
                  <h2 className="font-semibold text-lg text-gray-800">{inventories[0].bottle?.name}</h2>
                  <p className="text-sm text-gray-600">{inventories[0].bottle?.brand} • {inventories[0].bottle?.category}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <div className="flex items-center bg-gray-100 px-3 py-1 rounded-lg">
                  <FaBarcode className="text-gray-500 mr-2" />
                  <span className="text-sm font-medium">{inventories[0].barcode}</span>
                </div>
                <div className="flex items-center bg-gray-100 px-3 py-1 rounded-lg">
                  <FaQrcode className="text-gray-500 mr-2" />
                  <span className="text-sm font-medium">{inventories[0].QRCode?.substring(0, 10)}...</span>
                </div>
              </div>
            </div>
          )}
        </div>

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