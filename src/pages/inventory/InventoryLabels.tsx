import { useEffect, useState, useCallback } from "react";
import { useInventories } from "@/context/InventoryContext";
import { useParams, Link } from "react-router-dom";
import {
  FaWineBottle,
  FaQrcode,
  FaBarcode,
  FaArrowLeft,
  FaEye,
} from "react-icons/fa";
import { MdLiquor } from "react-icons/md";
import { StatusInventory, ReadingType } from "@/core/models/inventory";
import Loader from "@/components/ui/Loader";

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
  const { inventories, loading, error, fetchInventoriesByBottle } =
    useInventories();
  const { idBottle } = useParams<{ idBottle: string }>();
  const [activeTab, setActiveTab] = useState<"grid" | "list">("grid");
  const [searchTerm, setSearchTerm] = useState("");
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

  // Manejar inventarios vacíos de manera segura
  const filteredInventories =
    inventories?.filter(
      (inv) =>
        inv.bottle?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.bottle?.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.barcode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.QRCode?.toLowerCase().includes(searchTerm.toLowerCase()),
    ) || [];

  const renderGridView = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-6">
      {filteredInventories.map((inventory) => (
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
                {inventory.QRCode ? (
                  <img
                    src={inventory.QRCode}
                    alt={`QR Code for ${inventory.bottle?.name || "Inventory"}`}
                    className="max-w-full max-h-full object-contain"
                    // onError={() => handleQRError(qrId)}
                    // onLoad={() => handleQRLoad(qrId, qrCode)}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100 rounded-lg">
                    <FaQrcode className="w-16 h-16 text-gray-300" />
                    <p className="mt-2 text-gray-400 text-sm">
                      QR not available
                    </p>
                  </div>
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
                  <span className="text-sm">
                    {inventory.bottle?.milliliters}ml
                  </span>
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
                <p className="font-semibold">
                  ${inventory.sale_price || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-gray-500 text-xs">Current Cost</p>
                <p className="font-semibold">
                  ${inventory.current_cost.toFixed(2) || "N/A"}
                </p>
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
      ))}
    </div>
  );

  const renderListView = () => (
    <div className="mt-6 bg-white shadow-md rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Bottle
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Remaining
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Sale Price
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Discharge
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Reading
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredInventories.map((inventory) => (
              <tr key={inventory.id} className="hover:bg-gray-50">
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10 bg-gray-100 rounded flex items-center justify-center">
                      {inventory.photo ? (
                        <img
                          src={inventory.photo}
                          alt={inventory.bottle?.name}
                          className="h-10 w-10 object-contain"
                        />
                      ) : (
                        <FaWineBottle className="text-gray-400" />
                      )}
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        {inventory.bottle?.name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {inventory.bottle?.brand}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <span
                    className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColors[inventory.status]}`}
                  >
                    {statusLabels[inventory.status]}
                  </span>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="w-16 bg-gray-200 rounded-full h-2.5">
                      <div
                        className="bg-accent h-2.5 rounded-full"
                        style={{
                          width: `${inventory.bottle?.milliliters ? (inventory.remainingML / inventory.bottle.milliliters) * 100 : 0}%`,
                        }}
                      ></div>
                    </div>
                    <span className="ml-2 text-sm text-gray-600">
                      {inventory.remainingML}/
                      {inventory.bottle?.milliliters || 0}ml
                    </span>
                  </div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                  ${inventory.salePrice || "N/A"}
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                  {inventory.dischargeDate || "N/A"}{" "}
                  {inventory.dischargeTime || ""}
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                  {inventory.readingType
                    ? readingLabels[inventory.readingType]
                    : "N/A"}
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button className="text-accent hover:text-accent-dark mr-3">
                    View
                  </button>
                  <button className="text-gray-600 hover:text-gray-900">
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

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
                <div className="flex items-center bg-gray-100 px-3 py-1 rounded-lg">
                  <FaQrcode className="text-gray-500 mr-2" />
                  <span className="text-sm font-medium">
                    {inventories[0].QRCode?.substring(0, 10)}...
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Barra de búsqueda y controles */}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Search inventory..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
            />
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
              <svg
                className="w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>

          <div className="flex items-center space-x-2 bg-white rounded-lg border border-gray-200 p-1">
            <button
              className={`px-3 py-1 rounded ${activeTab === "grid" ? "bg-accent text-white" : "text-gray-600"}`}
              onClick={() => setActiveTab("grid")}
            >
              Grid
            </button>
            <button
              className={`px-3 py-1 rounded ${activeTab === "list" ? "bg-accent text-white" : "text-gray-600"}`}
              onClick={() => setActiveTab("list")}
            >
              List
            </button>
          </div>
        </div>

        {/* Información de conteo */}
        {inventories && inventories.length > 0 && (
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-sm text-gray-500">Total Items</p>
                <p className="text-2xl font-bold text-gray-800">
                  {inventories.length}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-500">Available</p>
                <p className="text-2xl font-bold text-green-600">
                  {
                    inventories.filter(
                      (i) =>
                        i.status === StatusInventory.NEW ||
                        i.status === StatusInventory.CHECK_IN,
                    ).length
                  }
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-500">Checked Out</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {
                    inventories.filter(
                      (i) => i.status === StatusInventory.CHECK_OUT,
                    ).length
                  }
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-500">Other</p>
                <p className="text-2xl font-bold text-gray-600">
                  {
                    inventories.filter(
                      (i) =>
                        ![
                          StatusInventory.NEW,
                          StatusInventory.CHECK_IN,
                          StatusInventory.CHECK_OUT,
                        ].includes(i.status),
                    ).length
                  }
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Estado de carga */}
        {loading ? (
          <Loader />
        ) : error ? (
          <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">
            {error}
          </div>
        ) : filteredInventories.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
            <FaWineBottle className="mx-auto text-gray-400 text-4xl mb-3" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No inventory items found
            </h3>
            <p className="text-gray-500 max-w-md mx-auto">
              {searchTerm
                ? "Try adjusting your search or filter criteria"
                : "There are no inventory items for this bottle yet"}
            </p>
          </div>
        ) : // Vista de grid o lista según tab activo
        activeTab === "grid" ? (
          renderGridView()
        ) : (
          renderListView()
        )}
      </div>
    </div>
  );
};

export default InventoryLabels;
