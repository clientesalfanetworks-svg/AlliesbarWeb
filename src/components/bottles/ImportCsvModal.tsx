import React, { useState } from "react";
import { FaTimes, FaFileImport, FaUpload } from "react-icons/fa";
import { useBottlesCatalog } from "@/context/BottlesCatalogProvider";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";
import CsvPreview from "./CsvPreview";

interface ImportCsvModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ImportCsvModal: React.FC<ImportCsvModalProps> = ({ isOpen, onClose }) => {
  const { importFromCsv } = useBottlesCatalog();
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const TOAST_DURATION = 4000; // ms - mantener en sync con el Toast visual
  const [toast, setToast] = useState<{ message: string; type?: "success" | "error"; visible: boolean }>({
    message: "",
    type: undefined,
    visible: false,
  });
  const [errors, setErrors] = useState<Array<{ row: number; error: string }>>([]);
  const [localLoading, setLocalLoading] = useState(false);
  const [serverMessage, setServerMessage] = useState<{ text: string; type?: "success" | "error" } | null>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    setFile(f);
    setFileName(f ? f.name : null);
    setErrors([]);
    setServerMessage(null);
  };

  const showToast = (message: string, type?: "success" | "error") => {
    setToast({ message, type, visible: true });
    setTimeout(() => setToast((t) => ({ ...t, visible: false })), TOAST_DURATION);
  };

  const handleImport = async () => {
    if (!file) {
      showToast("Please select a CSV file", "error");
      setServerMessage({ text: "Please select a CSV file", type: "error" });
      return;
    }

    try {
      setLocalLoading(true);
      setServerMessage(null);

      const result = await importFromCsv(file, { suppressGlobalMessage: true, suppressGlobalLoading: true });

      // asegurarnos de mostrar siempre el mensaje del server dentro del modal
      const msg = result.message || (result.success ? "Import completed" : "Import failed");
      setServerMessage({ text: msg, type: result.success ? "success" : "error" });

      // Mostrar toast local y NO cerrar inmediatamente: cerrar después de que se vea el toast
      if (result.success) {
        showToast(msg, "success");
        // esperar a que el toast se muestre antes de cerrar el modal
        setTimeout(() => {
          onClose();
          setFile(null);
          setFileName(null);
          setServerMessage(null);
        }, TOAST_DURATION + 300);
      } else {
        // error: mantener modal abierto, mostrar toast y listar errores
        showToast(msg, "error");
        setErrors(result.errors || []);
        // no cerrar el modal
      }
    } catch (err: any) {
      console.error("Import error:", err);
      const errMsg = err?.message || "Import failed";
      setServerMessage({ text: errMsg, type: "error" });
      showToast(errMsg, "error");
    } finally {
      setLocalLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="bg-navy-700 text-white p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <FaFileImport className="text-2xl" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Import bottles from CSV</h2>
                <p className="text-white/80 text-sm">
                  Upload a CSV file to create multiple bottles at once.
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              disabled={localLoading}
              aria-label="Close"
            >
              <FaTimes className="text-xl" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <p className="text-sm text-gray-600">
            Select a CSV file (text/csv). The server will process rows and return a result summary.
          </p>

          <div>
            <label
              htmlFor="csv-file"
              className="flex items-center gap-3 cursor-pointer border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-primary transition-colors"
            >
              <div className="p-2 bg-gray-100 rounded-md">
                <FaUpload className="text-lg text-gray-600" />
              </div>
              <div className="flex-1 text-left">
                <div className="text-sm font-medium text-gray-900">{fileName || "Click or drop a CSV file here"}</div>
                <div className="text-xs text-gray-500">Accepts .csv — up to server limits</div>
              </div>
              <input
                id="csv-file"
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          {/* CSV preview component (separate file, responsive + scroll) */}
          {file && (
            <div className="mt-3">
              <CsvPreview file={file} maxRows={8} className="w-full" onError={(e) => setServerMessage({ text: e, type: "error" })} />
            </div>
          )}

          {serverMessage && (
            <div
              className={`p-3 rounded text-sm ${
                serverMessage.type === "success"
                  ? "bg-green-50 border border-green-200 text-green-700"
                  : "bg-red-50 border border-red-200 text-red-700"
              }`}
            >
              {serverMessage.text}
            </div>
          )}

          {errors && errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 p-3 rounded text-sm text-red-700 max-h-40 overflow-auto">
              <div className="font-medium mb-2">Import errors:</div>
              <ul className="list-disc pl-5 space-y-1">
                {errors.map((err, idx) => (
                  <li key={idx}>
                    Row {err.row}: {err.error}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <Button type="button" variant="secondary" onClick={onClose} disabled={localLoading}>
              Cancel
            </Button>
            <Button type="button" variant="primary" loading={localLoading} onClick={handleImport}>
              Import CSV
            </Button>
          </div>
        </div>
      </div>

      {/* Render toast local del modal */}
      {toast.visible && (
        <Toast
          message={toast.message}
          type={toast.type || "info"}
          duration={4000}
          onClose={() => setToast((t) => ({ ...t, visible: false }))}
        />
      )}
    </div>
  );
};

export default ImportCsvModal;