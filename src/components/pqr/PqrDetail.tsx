import { useEffect, useRef, useState } from "react";
import { IoClose, IoCalendarOutline } from "react-icons/io5";
import { MdCategory } from "react-icons/md";
import {
  FaWineBottle,
  FaGlobe,
  FaPalette,
  FaBarcode,
  FaBuilding,
  FaPlus,
  FaEdit,
} from "react-icons/fa";
import { GiWineGlass } from "react-icons/gi";
import { FaDollarSign } from "react-icons/fa";
import { BsChatDots, BsReplyFill } from "react-icons/bs";
import { usePqr } from "@/context/PqrContext";
import CreateBottleForm from "@/components/bottles/CreateBottleForm";
import { PqrStatus } from "@/core/models/pqr";
import { Toast } from "@/components/ui/Toast";

// Define status colors and labels
type StatusType = "PENDING" | "APROVED" | "REJECTED";

const statusColors: Record<StatusType, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  APROVED: "bg-green-100 text-green-800",
  REJECTED: "bg-red-100 text-red-800",
};

// Lista de opciones para el select de estados
const statusOptions = [
  { value: PqrStatus.PENDING, label: "Pending" },
  { value: PqrStatus.APROVED, label: "Approved" },
  { value: PqrStatus.REJECTED, label: "Rejected" },
];

interface Props {
  pqrId: number;
  onClose: () => void;
}

const PqrDetailsModal = ({ pqrId, onClose }: Props) => {
  const modalContentRef = useRef<HTMLDivElement>(null);
  const { getPqrById, currentPqr, loading, updatePqr } = usePqr();
  // Estado para controlar el modal de creación de botella
  const [showBottleForm, setShowBottleForm] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Añadir estado para controlar si estamos en modo edición
  const [editMode, setEditMode] = useState(false);

  // Estado para el toast
  const [toastConfig, setToastConfig] = useState<{
    message: string;
    type?: "success" | "error";
    visible: boolean;
  }>({
    message: "",
    type: undefined,
    visible: false,
  });

  // Función para mostrar toast
  const showToast = (message: string, type?: "success" | "error") => {
    setToastConfig({ message, type, visible: true });
    // Auto-ocultar después de 3 segundos
    setTimeout(() => {
      setToastConfig((prev) => ({ ...prev, visible: false }));
    }, 3000);
  };

  // Corregido para evitar el bucle infinito
  useEffect(() => {
    // Solo obtener datos si pqrId cambia o en el montaje inicial
    const fetchData = async () => {
      try {
        await getPqrById(pqrId);
      } catch (error) {
        console.error("Error fetching PQR:", error);
        showToast("Error fetching PQR details", "error");
      }
    };

    fetchData();

    // Solo incluye pqrId como dependencia, no getPqrById
  }, [pqrId]);

  useEffect(() => {
    if (modalContentRef.current) {
      modalContentRef.current.scrollTop = 0;
    }
  }, []);

  // Función para preparar los datos iniciales para el formulario de botella
  const getInitialBottleData = () => {
    if (!currentPqr) return {};

    // Si existe el objeto bottle dentro del currentPqr, usamos esos datos
    if (currentPqr.bottle && Object.keys(currentPqr.bottle).length > 0) {
      return {
        id: currentPqr.bottle.id, // Importante para la edición
        name: currentPqr.bottle.name || "",
        brand: currentPqr.bottle.brand || "",
        type: currentPqr.bottle.type || "DARK_BEER",
        category: currentPqr.bottle.category || "WHISKEY",
        color: currentPqr.bottle.color || "BLACK",
        milliliters: currentPqr.bottle.milliliters || 750,
        height: currentPqr.bottle.height || 25,
        barcode: currentPqr.bottle.barcode || "",
        countryOfOrigin: currentPqr.bottle.countryOfOrigin || "US",
        manufacture: currentPqr.bottle.manufacture || "US",
        retailPrice: currentPqr.bottle.retailPrice || 0,
        cost: currentPqr.bottle.cost || 0,
        container: currentPqr.bottle.container || "BOTTLE",
        QRCode: currentPqr.bottle.QRCode || "",
        productionDate: currentPqr.bottle.productionDate 
          ? new Date(currentPqr.bottle.productionDate).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
        photo: currentPqr.bottle.photo || "",
      };
    }

    // Si no existe bottle, seguimos usando los datos del PQR como fallback
    console.log("Using PQR data as fallback");
    
    return {
      name: currentPqr.bottle_name || "",
      brand: currentPqr.bottle_brand || "",
      type: currentPqr.bottle_type || "DARK_BEER",
      category: currentPqr.bottle_category || "WHISKEY",
      color: currentPqr.bottle_color || "BLACK",
      milliliters: currentPqr.bottle_volume_ml || 750,
      barcode: currentPqr.upc || "",
      countryOfOrigin: currentPqr.bottle_country || "US",
      manufacture: currentPqr.bottle_manufacture || "US",
      retailPrice: currentPqr.bottle_retail_price || 0,
      // Valores por defecto para campos no presentes en PQR
      height: 25,
      cost: 0,
    };
  };

  const handleBottleCreated = async (bottle: any) => {
    // Cerrar el formulario
    setShowBottleForm(false);
    
    try {
      // Si ya estaba aprobada, mostrar mensaje de actualización
      if (currentPqr.status === PqrStatus.APROVED) {
        showToast("Bottle updated successfully", "success");
      } else {
        // Si no estaba aprobada, actualizar el estado de la PQR a APROVED
        if (currentPqr && currentPqr.id) {
          await updatePqr(currentPqr.id, { status: PqrStatus.APROVED });
          showToast("Bottle created and Registration Request approved successfully", "success");
        }
      }
      
      // Recargar los datos de la PQR para mostrar el estado actualizado
      await getPqrById(pqrId);
    } catch (error) {
      console.error("Failed to update PQR status:", error);
      showToast("Failed to update Registration Request", "error");
    }
  };

  // Modificar la función que maneja la apertura del modal
  const handleOpenBottleForm = () => {
    // Si la PQR está aprobada, activar modo edición
    setEditMode(currentPqr.status === PqrStatus.APROVED);
    setShowBottleForm(true);
  };

  // Función para manejar el cambio de estado
  const handleStatusChange = async (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const newStatus = e.target.value as PqrStatus;

    if (!currentPqr || newStatus === currentPqr.status) return;

    setUpdatingStatus(true);

    try {
      await updatePqr(currentPqr.id, { status: newStatus });

      // Mostrar mensaje según el estado seleccionado
      if (newStatus === PqrStatus.APROVED) {
        showToast("registration request approved successfully", "success");
      } else if (newStatus === PqrStatus.REJECTED) {
        showToast("registration request rejected", "error");
      } else {
        showToast(`registration request status updated to ${newStatus}`, "success");
      }

      // Recargar los datos
      await getPqrById(pqrId);
    } catch (error) {
      console.error("Failed to update PQR status:", error);
      showToast("Failed to update Registration Request status", "error");
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-lg">
          <p className="text-lg">Loading Registration Request details...</p>
        </div>
      </div>
    );
  }

  if (!currentPqr) return null;

  // Format date
  const formatDate = (dateString: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-[85vw] transform flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-navy-700 rounded-t-lg px-6 py-4 flex justify-between items-center text-white sticky top-0 z-10">
          <div className="flex items-center space-x-3">
            <FaWineBottle className="text-xl text-accent" />
            <div>
              <h3 className="text-lg font-bold">
                PQR #{currentPqr.id}: {currentPqr.bottle_name}
              </h3>
              <p className="text-sm opacity-75">
                {currentPqr.bottle_brand} • {currentPqr.bottle_category}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Mostrar solo el estado como texto, no como select */}
            <span
              className={`px-2 py-1 rounded-full text-sm font-medium ${
                statusColors[currentPqr.status as StatusType] ||
                "bg-gray-100 text-gray-800"
              }`}
            >
              {statusOptions.find(
                (option) => option.value === currentPqr.status
              )?.label || currentPqr.status}
            </span>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-colors"
            >
              <IoClose size={24} />
            </button>
          </div>
        </div>

        {/* Content - El resto del contenido permanece igual */}
        <div
          ref={modalContentRef}
          className="overflow-y-auto p-6 flex-grow"
          style={{ scrollbarWidth: "thin" }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Column 1: PQR Details */}
            <div className="space-y-4">
              {/* PQR Info */}
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <h4 className="text-md font-semibold text-gray-800 mb-3 flex items-center">
                  <BsChatDots className="mr-2 text-amber-600" />
                  PQR Message
                </h4>
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">
                    {currentPqr.message}
                  </p>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-sm items-center">
                    <span className="text-gray-500">Status:</span>
                    {/* Reemplazar el span estático con un select */}
                    <select
                      value={currentPqr.status}
                      onChange={handleStatusChange}
                      disabled={updatingStatus}
                      className={`px-2 py-1 rounded-full text-sm font-medium ${
                        statusColors[currentPqr.status as StatusType] ||
                        "bg-gray-100 text-gray-800"
                      }`}
                      style={{ paddingRight: "2rem" }}
                    >
                      {statusOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Created:</span>
                    <span className="font-medium">
                      {formatDate(currentPqr.createdAt)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Response (if any) */}
              {currentPqr.response && (
                <div className="bg-white border border-gray-200 rounded-xl p-4">
                  <h4 className="text-md font-semibold text-gray-800 mb-3 flex items-center">
                    <BsReplyFill className="mr-2 text-blue-600" />
                    Response
                  </h4>
                  <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">
                      {currentPqr.response}
                    </p>
                  </div>
                </div>
              )}

              {/* Timestamps */}
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <h4 className="text-md font-semibold text-gray-800 mb-3 flex items-center">
                  <IoCalendarOutline className="mr-2 text-gray-600" />
                  Timeline
                </h4>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Created:</span>
                    <span className="font-medium">
                      {formatDate(currentPqr.createdAt)}
                    </span>
                  </div>
                  {currentPqr.updatedAt && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Last Updated:</span>
                      <span className="font-medium">
                        {formatDate(currentPqr.updatedAt)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Columna 2 y 3 permanecen igual */}
            {/* ... */}
            {/* Column 2: Bottle Info */}
            <div className="space-y-4">
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                {/* Título con botón de crear botella */}
                <div className="flex justify-between items-center mb-3">
                  <h4 className="text-md font-semibold text-gray-800 flex items-center">
                    <FaWineBottle className="mr-2 text-amber-600" />
                    Bottle Information
                  </h4>
                  <button
                    type="button"
                    onClick={handleOpenBottleForm}
                    className={`flex items-center px-3 py-1 text-xs rounded transition-colors
                      ${currentPqr.status === PqrStatus.APROVED
                        ? "bg-blue-600 text-white hover:bg-blue-700"
                        : "bg-green-600 text-white hover:bg-green-700"}
                    `}
                  >
                    {currentPqr.status === PqrStatus.APROVED ? (
                      <>
                        <FaEdit className="mr-1" /> Edit Bottle
                      </>
                    ) : (
                      <>
                        <FaPlus className="mr-1" /> Create Bottle
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center space-x-2">
                    <FaWineBottle className="text-accent" />
                    <span className="font-bold text-gray-700">Name:</span>
                    <span className="ml-2 font-semibold">
                      {currentPqr.bottle_name || "-"}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MdCategory className="text-blue-600" />
                    <span className="font-bold text-gray-700">Category:</span>
                    <span className="ml-2">
                      {currentPqr.bottle_category || "-"}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <GiWineGlass className="text-purple-600" />
                    <span className="font-bold text-gray-700">Type:</span>
                    <span className="ml-2">
                      {currentPqr.bottle_type || "-"}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FaBarcode className="text-gray-600" />
                    <span className="font-bold text-gray-700">UPC:</span>
                    <span className="ml-2">{currentPqr.upc || "-"}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FaPalette className="text-pink-500" />
                    <span className="font-bold text-gray-700">Color:</span>
                    <span className="ml-2">
                      {currentPqr.bottle_color || "-"}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FaWineBottle className="text-green-600" />
                    <span className="font-bold text-gray-700">Volume:</span>
                    <span className="ml-2">
                      {currentPqr.bottle_volume_ml
                        ? `${currentPqr.bottle_volume_ml} ml`
                        : "-"}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FaGlobe className="text-indigo-600" />
                    <span className="font-bold text-gray-700">
                      Country of Origin:
                    </span>
                    <span className="ml-2">
                      {currentPqr.bottle_country || "-"}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FaGlobe className="text-indigo-400" />
                    <span className="font-bold text-gray-700">
                      Manufacture:
                    </span>
                    <span className="ml-2">
                      {currentPqr.bottle_manufacture || "-"}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FaDollarSign className="text-green-700" />
                    <span className="font-bold text-gray-700">
                      Retail Price:
                    </span>
                    <span className="ml-2">
                      {currentPqr.bottle_retail_price
                        ? `$${currentPqr.bottle_retail_price.toFixed(2)}`
                        : "-"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Column 3: Client Info */}
            <div className="space-y-4">
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <h4 className="text-md font-semibold text-gray-800 mb-3 flex items-center">
                  <FaBuilding className="mr-2 text-indigo-600" />
                  Client Information
                </h4>

                {currentPqr.client && (
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Name:</span>
                      <span className="font-medium">
                        {currentPqr.client.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Email:</span>
                      <span className="font-medium">
                        {currentPqr.client.email}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Phone:</span>
                      <span className="font-medium">
                        {currentPqr.client.whatsapp}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">License:</span>
                      <span className="font-medium">
                        {currentPqr.client.license}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Location:</span>
                      <span className="font-medium">
                        {currentPqr.client.city}, {currentPqr.client.address}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de creación/edición de botella */}
      {showBottleForm && (
        <CreateBottleForm
          isOpen={showBottleForm}
          onClose={() => setShowBottleForm(false)}
          onSuccess={handleBottleCreated}
          initialValues={getInitialBottleData()}
          editMode={editMode} // Pasar el modo de edición al formulario
        />
      )}

      {/* Renderizar el componente Toast cuando sea visible */}
      {toastConfig.visible && (
        <Toast message={toastConfig.message} type={toastConfig.type} />
      )}
    </div>
  );
};

export default PqrDetailsModal;
