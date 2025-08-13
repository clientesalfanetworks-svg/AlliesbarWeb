import { useEffect, useRef } from "react";
import { IoClose, IoCalendarOutline } from "react-icons/io5";
import { MdCategory } from "react-icons/md";
import {
  FaWineBottle,
  FaGlobe,
  FaPalette,
  FaBarcode,
  FaBuilding,
} from "react-icons/fa";
import { GiWineGlass } from "react-icons/gi";
import { FaDollarSign } from "react-icons/fa";
import { BsChatDots, BsReplyFill } from "react-icons/bs";
import { usePqr } from "@/context/PqrContext";

// Define status colors and labels
type StatusType = "PENDING" | "RESOLVED" | "CLOSED" | "INPROGRESS";

const statusColors: Record<StatusType, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  RESOLVED: "bg-green-100 text-green-800",
  CLOSED: "bg-gray-100 text-gray-800",
  INPROGRESS: "bg-blue-100 text-blue-800",
};

interface Props {
  pqrId: number;
  onClose: () => void;
}

const PqrDetailsModal = ({ pqrId, onClose }: Props) => {
  const modalContentRef = useRef<HTMLDivElement>(null);
  const { getPqrById, currentPqr, loading } = usePqr();

  // Corregido para evitar el bucle infinito
  useEffect(() => {
    // Solo obtener datos si pqrId cambia o en el montaje inicial
    const fetchData = async () => {
      try {
        await getPqrById(pqrId);
      } catch (error) {
        console.error("Error fetching PQR:", error);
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

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-lg">
          <p className="text-lg">Loading PQR details...</p>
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
            <span
              className={`inline-flex items-center px-2 py-1 rounded-full text-sm font-medium ${
                statusColors[currentPqr.status as StatusType] ||
                "bg-gray-100 text-gray-800"
              }`}
            >
              {currentPqr.status}
            </span>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-colors"
            >
              <IoClose size={24} />
            </button>
          </div>
        </div>

        {/* Content - CORRECTED: Inside the main container */}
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
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Status:</span>
                    <span
                      className={`font-medium ${
                        statusColors[currentPqr.status as StatusType]
                          ?.replace("bg-", "text-")
                          .replace("-100", "-600") || ""
                      }`}
                    >
                      {currentPqr.status}
                    </span>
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

            {/* Column 2: Bottle Info */}
            <div className="space-y-4">
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <h4 className="text-md font-semibold text-gray-800 mb-3 flex items-center">
                  <FaWineBottle className="mr-2 text-amber-600" />
                  Bottle Information
                </h4>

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
    </div>
  );
};

export default PqrDetailsModal;
