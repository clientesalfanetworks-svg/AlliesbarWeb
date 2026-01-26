import React, { useState } from "react";
import { useBottleClient } from "@/context/BottleClientContext";
import {
  FaBarcode,
  FaSearch,
  FaTimes,
  FaWineBottle,
  FaGlobe,
  FaPalette,
  FaDollarSign,
  FaPaperPlane,
  FaCamera,
} from "react-icons/fa";
import { MdCategory } from "react-icons/md";
import { GiWineGlass } from "react-icons/gi";
import { usePqr } from "@/context/PqrContext";
import UpcScanner from "./UpcScannerModal";

interface UpcLookupModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  onError?: (message: string) => void;
}

const UpcLookupModal: React.FC<UpcLookupModalProps> = ({
  open,
  onClose,
  onSuccess,
  onError,
}) => {
  const [upc, setUpc] = useState("");
  const [result, setResult] = useState<any>(null);

  // Estados locales para evitar depender del contexto global
  const [localLoading, setLocalLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [showScanner, setShowScanner] = useState(false); // Nuevo estado para controlar el escáner

  const { lookupUpc } = useBottleClient();
  const [pqrMessage, setPqrMessage] = useState("");
  const [sending, setSending] = useState(false);

  const { createPqr } = usePqr();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUpc(e.target.value);
    setResult(null);
    setLocalError(null);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!upc.trim()) return;

    setLocalLoading(true);
    setLocalError(null);

    try {
      const data = await lookupUpc(upc.trim(), {
        suppressGlobalLoading: true,
        suppressGlobalMessage: true,
      });

      if (!data) {
        setLocalError("No se encontró información para ese código UPC.");
      } else {
        setResult(data);
      }
    } catch (err: any) {
      console.error("Error looking up UPC:", err);
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Error buscando el UPC. Por favor intente nuevamente.";
      setLocalError(msg);
      onError?.(msg);
      setResult(null);
    } finally {
      setLocalLoading(false);
    }
  };

  // Nuevo manejador para el resultado del escáner
  const handleScanResult = (scannedUpc: string) => {
    setUpc(scannedUpc);
    setShowScanner(false);
    // Buscar automáticamente el UPC escaneado
    setTimeout(() => handleSubmit(), 300);
  };

  const handleSendPqr = async () => {
    if (!result?.data || !pqrMessage.trim()) return;
    setSending(true);
    setLocalError(null);
    try {
      const create = await createPqr({
        upc: result.data.upc,
        message: pqrMessage.trim(),
        bottle_name: result.data.name,
        bottle_brand: result.data.brand,
        bottle_type: result.data.type,
        bottle_category: result.data.category,
        bottle_volume_ml: result.data.volume_ml,
        bottle_height_cm: result.data.height_cm,
        bottle_color: result.data.color,
        bottle_country: result.data.country_of_origin,
        bottle_manufacture: result.data.manufacture,
        bottle_retail_price: result.data.retail_price,
      });

      // Handle case where createPqr returns a conflict object instead of throwing
      const createMessage =
        (create && (create.message || create?.data?.message)) || "";

      if (create?.statusCode === 409) {
        // Show error alert in modal and notify manager via onError
        const msg = createMessage || "El código de barras ya existe en el sistema.";
        setLocalError(msg);
        onError?.(msg);
        return;
      }

      // Normal success
      setPqrMessage("");
      setResult(null);
      setUpc("");
      onClose();
      if (onSuccess) onSuccess();
    } catch (err: any) {
      console.error("Error sending PQR", err);

      const status = err?.response?.status ?? err?.status;
      const message =
        err?.response?.data?.message ??
        err?.message ??
        "Error al enviar la solicitud. Por favor intente nuevamente.";

      // Treat 409 conflict as an error: show message in modal
      if (
        status === 409 ||
        /El código de barras proporcionado ya existe en el sistema/i.test(
          message
        )
      ) {
        setLocalError(message);
        onError?.(message);
      } else {
        setLocalError(message);
        onError?.(message);
      }
    } finally {
      setSending(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-md mx-auto flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-navy-700 rounded-t-lg px-6 py-4 flex justify-between items-center text-white sticky top-0 z-10">
          <div className="flex items-center space-x-3">
            <FaBarcode className="text-2xl text-white" />
            <h3 className="text-lg font-bold flex items-center gap-2">
              <FaSearch className="text-accent" />
              Search bottle by UPC
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 transition-colors"
            aria-label="Close"
          >
            <FaTimes size={22} />
          </button>
        </div>
        {/* Content */}
        <div className="overflow-y-auto p-6 flex-grow">
          {!result ? (
            <form
              className="w-full"
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmit();
              }}
            >
              <div className="flex mb-4">
                <input
                  type="text"
                  className="flex-1 border border-gray-300 rounded-l-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-accent text-lg"
                  placeholder="Enter UPC code"
                  value={upc}
                  onChange={handleInputChange}
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      if (!localLoading) handleSubmit();
                    }
                  }}
                  disabled={localLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowScanner(true)}
                  className="bg-gray-200 hover:bg-gray-300 px-4 py-3 rounded-r-lg text-gray-700"
                  title="Scan barcode"
                >
                  <FaCamera size={20} />
                </button>
              </div>
              <button
                type="button"
                onClick={() => handleSubmit()}
                className="w-full flex items-center justify-center bg-accent hover:bg-accent-dark text-white font-semibold py-3 rounded-lg transition-colors text-lg shadow"
                disabled={localLoading || !upc.trim()}
              >
                <FaSearch className="mr-2" />
                {localLoading ? "Searching..." : "Search"}
              </button>

              {localError && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm text-center rounded-md">
                  {localError}
                </div>
              )}
            </form>
          ) : (
            <div className="w-full">
              <h3 className="text-lg font-semibold text-gray-700 mb-5 flex items-center">
                <FaWineBottle className="mr-2 text-amber-600" />
                Bottle Details
              </h3>
              <div className="bg-gray-50 rounded-xl p-4 text-base mb-5 space-y-4 border border-gray-100">
                <div className="flex items-center">
                  <FaWineBottle className="text-accent mr-2" />
                  <span className="font-bold text-gray-700">Name:</span>
                  <span className="ml-2 font-semibold">
                    {result.data?.name || "-"}
                  </span>
                </div>
                <div className="flex items-center">
                  <MdCategory className="text-blue-600 mr-2" />
                  <span className="font-bold text-gray-700">Category:</span>
                  <span className="ml-2">{result.data?.category || "-"}</span>
                </div>
                <div className="flex items-center">
                  <GiWineGlass className="text-purple-600 mr-2" />
                  <span className="font-bold text-gray-700">Type:</span>
                  <span className="ml-2">{result.data?.type || "-"}</span>
                </div>
                <div className="flex items-center">
                  <FaBarcode className="text-gray-600 mr-2" />
                  <span className="font-bold text-gray-700">UPC:</span>
                  <span className="ml-2">{result.data?.upc || "-"}</span>
                </div>
                <div className="flex items-center">
                  <FaPalette className="text-pink-500 mr-2" />
                  <span className="font-bold text-gray-700">Color:</span>
                  <span className="ml-2">{result.data?.color || "-"}</span>
                </div>
                <div className="flex items-center">
                  <FaWineBottle className="text-green-600 mr-2" />
                  <span className="font-bold text-gray-700">Volume:</span>
                  <span className="ml-2">
                    {result.data?.volume_ml
                      ? `${result.data.volume_ml} ml`
                      : "-"}
                  </span>
                </div>
                <div className="flex items-center">
                  <FaGlobe className="text-indigo-600 mr-2" />
                  <span className="font-bold text-gray-700">
                    Country of Origin:
                  </span>
                  <span className="ml-2">
                    {result.data?.country_of_origin || "-"}
                  </span>
                </div>
                <div className="flex items-center">
                  <FaGlobe className="text-indigo-400 mr-2" />
                  <span className="font-bold text-gray-700">Manufacture:</span>
                  <span className="ml-2">
                    {result.data?.manufacture || "-"}
                  </span>
                </div>
                <div className="flex items-center">
                  <FaDollarSign className="text-green-700 mr-2" />
                  <span className="font-bold text-gray-700">Retail Price:</span>
                  <span className="ml-2">
                    {result.data?.retail_price || "-"}
                  </span>
                </div>
                <div className="flex items-center">
                  <FaWineBottle className="text-gray-400 mr-2" />
                  <span className="font-bold text-gray-700">Brand:</span>
                  <span className="ml-2">{result.data?.brand || "-"}</span>
                </div>
              </div>
              <textarea
                className="w-full border border-gray-300 rounded-lg px-4 py-3 mb-4 focus:outline-none focus:ring-2 focus:ring-accent text-base"
                placeholder="Write your registration request message here..."
                value={pqrMessage}
                onChange={(e) => setPqrMessage(e.target.value)}
                rows={3}
                disabled={sending}
              />
              <button
                className="w-full flex items-center justify-center bg-accent hover:bg-accent-dark text-white font-semibold py-3 rounded-lg transition-colors text-lg shadow"
                onClick={handleSendPqr}
                disabled={sending || !pqrMessage.trim()}
              >
                <FaPaperPlane className="mr-2" />
                {sending ? "Sending..." : "Send registration request"}
              </button>
              {!pqrMessage.trim() && (
                <button
                  className="w-full flex items-center justify-center bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 rounded-lg transition-colors text-lg mt-3"
                  onClick={onClose}
                >
                  Close
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Escáner de UPC (sólo se muestra cuando showScanner es true) */}
      <UpcScanner
        open={showScanner}
        onClose={() => setShowScanner(false)}
        onResult={handleScanResult}
      />
    </div>
  );
};

export default UpcLookupModal;
