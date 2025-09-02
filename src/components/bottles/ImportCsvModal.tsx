import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  FaTimes,
  FaFileImport,
  FaUpload,
  FaSpinner,
} from "react-icons/fa";
import { useBottlesCatalog } from "@/context/BottlesCatalogProvider";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";
import CsvPreview from "./CsvPreview";

interface ImportCsvModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ImportCsvModal: React.FC<ImportCsvModalProps> = ({ isOpen, onClose }) => {
  const { importFromCsv, getSyncStatus, refreshData } = useBottlesCatalog();
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const TOAST_DURATION = 4000; // ms - mantener en sync con el Toast visual
  const [toast, setToast] = useState<{
    message: string;
    type?: "success" | "error";
    visible: boolean;
  }>({
    message: "",
    type: undefined,
    visible: false,
  });
  const [errors, setErrors] = useState<Array<{ row: number; error: string }>>(
    []
  );
  const [localLoading, setLocalLoading] = useState(false);
  const [serverMessage, setServerMessage] = useState<{
    text: string;
    type?: "success" | "error";
  } | null>(null);
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [importStatus, setImportStatus] = useState<
    "idle" | "importing" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");
  const [currentImportId, setCurrentImportId] = useState<string | null>(null);
  const [importResults, setImportResults] = useState<any | null>(null);
  const pollingIntervalRef = useRef<number | null>(null);

  // Monitorear estado de importación
  // Función para resetear completamente el estado del modal
  const resetModalState = useCallback(() => {
    setFile(null);
    setFileName(null);
    setErrors([]);
    setServerMessage(null);
    setImporting(false);
    setProgress(0);
    setImportStatus("idle");
    setMessage("");
    setCurrentImportId(null);
    setImportResults(null);
    
    // Limpiar también el polling interval si existe
    if (pollingIntervalRef.current) {
      window.clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
  }, []);

  const monitorImportStatus = useCallback(
    async (importId: string) => {
      // Limpiar polling previo si existe
      if (pollingIntervalRef.current) {
        window.clearInterval(pollingIntervalRef.current);
      }

      setImporting(true);
      setImportStatus("importing");
      setCurrentImportId(importId);
      setProgress(0);
      setMessage("Processing import. This process may take several minutes..");

      const pollInterval = 3000; // 3 segundos
      const maxTimeout = 15 * 60 * 1000; // 15 minutos
      let elapsed = 0;
      let consecutiveErrors = 0;
      const maxErrors = 5;

      const poller = window.setInterval(async () => {
        try {
          const status = await getSyncStatus(importId);
          consecutiveErrors = 0;

          // Actualizar progreso desde servidor
          if (typeof status?.progress === "number") {
            setProgress(Math.min(100, status.progress));
          } else {
            // Incrementar progreso si el servidor no proporciona un valor
            setProgress((prev) => Math.min(95, prev + 3));
          }

          // Guardar resultados
          if (status?.results) {
            setImportResults(status.results);
            const total = status.results.total || 0;
            const imported =
              status.results.imported || status.results.created || 0;
            const skipped = status.results.skipped || 0;

            setMessage(
              `Importación en proceso: ${imported} botellas importadas de ${total} (${skipped} omitidas)`
            );
          }

          // Comprobar estado para completar o fallar
          const s = String(status?.status || "").toUpperCase();

          if (s === "COMPLETED" || s === "DONE" || s === "FINISHED") {
            window.clearInterval(poller);
            pollingIntervalRef.current = null;

            setProgress(100);
            setImportStatus("success");

            // Formatear mensaje de éxito con conteos disponibles
            let successMessage = "Importación completada con éxito";
            if (status.results) {
              const r = status.results;
              const created = r.imported ?? r.created ?? 0;
              const total = r.total ?? 0;
              successMessage = `Importación exitosa: ${created} de ${total} botellas importadas`;
            }

            setMessage(successMessage);
            showToast(successMessage, "success");

            // Refrescar datos después de importación exitosa
            await refreshData();

            setTimeout(() => {
              if (isOpen) {
                resetModalState();
                onClose();
              }
            }, 3000);

            setImporting(false);
            return;
          } else if (s === "FAILED" || s === "ERROR") {
            window.clearInterval(poller);
            pollingIntervalRef.current = null;

            const errorMsg = status.message || "Error en la importación";
            setImportStatus("error");
            setMessage(errorMsg);
            showToast(errorMsg, "error");

            setImporting(false);
            return;
          } else if (s === "QUEUED" || s === "PENDING") {
            setMessage("Importación en cola, esperando inicio...");
          } else if (s === "PROCESSING" || s === "IN_PROGRESS") {
            if (!message.includes("proceso")) {
              setMessage(`Processing import (${status.progress || 0}%)...`);
            }
          }
        } catch (err) {
          consecutiveErrors++;
          console.error("Error al consultar estado de importación:", err);

          if (consecutiveErrors >= maxErrors) {
            window.clearInterval(poller);
            pollingIntervalRef.current = null;

            setImportStatus("error");
            setMessage("Error al monitorear la importación");
            showToast("Error al monitorear la importación", "error");

            setImporting(false);
            return;
          }
        }

        elapsed += pollInterval;
        if (elapsed >= maxTimeout) {
          window.clearInterval(poller);
          pollingIntervalRef.current = null;

          setImportStatus("error");
          setMessage("Tiempo de monitoreo de importación agotado");
          showToast("Tiempo de monitoreo de importación agotado", "error");

          setImporting(false);
        }
      }, pollInterval);

      pollingIntervalRef.current = poller;
    },
    [getSyncStatus, isOpen, onClose, refreshData, resetModalState]
  );

  // Limpiar el intervalo de polling al desmontar
  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        window.clearInterval(pollingIntervalRef.current);
      }
    };
  }, []);

  // Limpiar la animación de progreso cuando cambia importStatus
  useEffect(() => {
    let progressInterval: number | null = null;

    // Si no hay un importId activo, usamos la animación local
    if (importStatus === "importing" && !currentImportId) {
      // Progreso inicial rápido hasta 30%
      setProgress(10);

      // Luego avance más lento y predecible
      const steps = [
        { target: 30, delay: 1000 },
        { target: 50, delay: 3000 },
        { target: 70, delay: 5000 },
        { target: 85, delay: 8000 },
        { target: 95, delay: 12000 },
      ];

      let currentStep = 0;

      progressInterval = window.setInterval(() => {
        if (currentStep < steps.length) {
          setProgress(steps[currentStep].target);
          currentStep++;
        }
      }, 3000);
    }

    // Limpieza al desmontar o cambiar el estado
    return () => {
      if (progressInterval) {
        clearInterval(progressInterval);
      }
    };
  }, [importStatus, currentImportId]);

  // Handler para cerrar el modal que incluye la limpieza de estado
  const handleClose = useCallback(() => {
    // Si estamos en medio de una importación, solo minimizamos
    if (importing && importStatus === "importing") {
      onClose();
      return;
    }
    
    // De lo contrario, limpiamos y cerramos
    resetModalState();
    onClose();
  }, [importing, importStatus, onClose, resetModalState]);

  // Efecto para limpiar el estado cuando el modal se abre (isOpen cambia de false a true)
  useEffect(() => {
    if (isOpen) {
      // Si el modal se está abriendo y no hay una importación en curso
      // limpiamos el estado para empezar fresco
      if (!importing) {
        resetModalState();
      }
    }
  }, [isOpen, importing, resetModalState]);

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
    setTimeout(
      () => setToast((t) => ({ ...t, visible: false })),
      TOAST_DURATION
    );
  };

  const handleImport = async () => {
    if (!file) {
      showToast("Por favor seleccione un archivo CSV", "error");
      setServerMessage({
        text: "Por favor seleccione un archivo CSV",
        type: "error",
      });
      return;
    }

    setLocalLoading(true);
    setImporting(true);
    setImportStatus("importing");
    setProgress(0);
    setMessage(
      "Iniciando importación. Esto puede tardar varios minutos para archivos grandes."
    );
    setServerMessage(null);
    setErrors([]);

    try {
      const response = await importFromCsv(file, {
        suppressGlobalMessage: true,
        suppressGlobalLoading: true,
      });

      // Verificar si la importación fue exitosa
      if (response.success) {
        // Extraer importId para monitoreo - revisar todas las posibles ubicaciones del ID
        const importId = response.jobId;

        if (importId) {
          // Iniciar monitoreo de importación
          setServerMessage({
            text: `Import started successfully (ID: ${importId}). Monitoring progress...`,
            type: "success",
          });

          // Iniciar monitoreo con polling
          monitorImportStatus(importId);
        } else {
          console.warn(
            "No se pudo extraer el ID de importación de la respuesta:",
            response
          );
          // Si no hay importId, asumimos importación sincrónica
          setProgress(100);
          setImportStatus("success");
          setMessage(
            `Importación exitosa: ${
              response.totalProcessed || 0
            } botellas importadas.`
          );

          setTimeout(() => {
            resetModalState();
            onClose();
          }, 3000);

          setImporting(false);
        }
      } else {
        // Manejar error en la respuesta
        setImportStatus("error");
        setMessage(
          response.message ||
            "Error al importar. Verifique el formato del archivo."
        );

        if (response.errors && response.errors.length > 0) {
          setErrors(response.errors);
        }
      }
    } catch (error: any) {
      console.error("Error importing bottles:", error);
      setImportStatus("error");
      setMessage(
        error?.response?.data?.message ||
          "Error al importar. Intente nuevamente."
      );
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
              onClick={handleClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              disabled={localLoading || (importing && importStatus !== "error")}
              aria-label="Close"
            >
              <FaTimes className="text-xl" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <p className="text-sm text-gray-600">
            Select a CSV file (text/csv). The server will process rows and
            return a result summary.
          </p>

          <div>
            <label
              htmlFor="csv-file"
              className={`flex items-center gap-3 cursor-pointer border-2 border-dashed rounded-lg p-4 transition-colors ${
                importing || localLoading
                  ? "border-gray-200 bg-gray-50 cursor-not-allowed"
                  : "border-gray-300 hover:border-primary"
              }`}
            >
              <div className="p-2 bg-gray-100 rounded-md">
                <FaUpload className="text-lg text-gray-600" />
              </div>
              <div className="flex-1 text-left">
                <div className="text-sm font-medium text-gray-900">
                  {fileName || "Click or drop a CSV file here"}
                </div>
                <div className="text-xs text-gray-500">
                  Accepts .csv — up to server limits
                </div>
              </div>
              <input
                id="csv-file"
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileChange}
                className="hidden"
                disabled={importing || localLoading}
              />
            </label>
          </div>

          {/* CSV preview component (separate file, responsive + scroll) */}
          {file && !importing && (
            <div className="mt-3">
              <CsvPreview
                file={file}
                maxRows={8}
                className="w-full"
                onError={(e) => setServerMessage({ text: e, type: "error" })}
              />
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

          {importStatus === "importing" && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <FaSpinner className="animate-spin text-blue-600 mr-2" />
                  <span className="font-medium text-blue-800">
                    Importing data...
                  </span>
                </div>
                <div className="text-sm text-blue-700">{progress}%</div>
              </div>

              {/* Barra de progreso con valor real */}
              <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>

              <p className="text-sm text-blue-700 mt-3 text-center">
                {message ||
                  "Processing CSV file. This may take several minutes depending on file size."}
                <br />
                {currentImportId && (
                  <span className="text-xs text-blue-500 font-light mt-1 block">
                    Import ID: {currentImportId}
                  </span>
                )}
              </p>

              {importResults && (
                <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-blue-700 bg-blue-100/60 p-2 rounded-md">
                  <div>
                    Processed:{" "}
                    <span className="font-semibold">
                      {importResults.total ?? 0}
                    </span>
                  </div>
                  <div>
                    Imported:{" "}
                    <span className="font-semibold">
                      {importResults.imported ?? importResults.created ?? 0}
                    </span>
                  </div>
                  {importResults.skipped !== undefined && (
                    <div>
                      Skipped:{" "}
                      <span className="font-semibold">
                        {importResults.skipped}
                      </span>
                    </div>
                  )}
                  {importResults.errors && importResults.errors.length > 0 && (
                    <div className="col-span-2 text-xs text-red-700 mt-1">
                      {importResults.errors[0]}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {importStatus === "success" && (
            <div className="mt-4 p-4 bg-green-50 rounded-lg">
              <div className="flex items-center mb-3">
                <svg
                  className="h-5 w-5 text-green-500 mr-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                <span className="font-medium text-green-800">
                  Import successful
                </span>
              </div>
              <p className="text-sm text-green-700">{message}</p>
            </div>
          )}

          {importStatus === "error" && (
            <div className="mt-4 p-4 bg-red-50 rounded-lg">
              <div className="flex items-center mb-3">
                <svg
                  className="h-5 w-5 text-red-500 mr-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
                <span className="font-medium text-red-800">Import failed</span>
              </div>
              <p className="text-sm text-red-700">{message}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <Button
              type="button"
              variant="secondary"
              onClick={handleClose}
              disabled={
                localLoading || (importing && importStatus === "importing")
              }
            >
              {importStatus === "importing" ? "Minimize" : "Cancel"}
            </Button>

            {importStatus === "idle" && (
              <Button
                type="button"
                variant="primary"
                loading={localLoading}
                onClick={handleImport}
                disabled={!file || importing}
              >
                Import CSV
              </Button>
            )}

            {importStatus === "error" && (
              <Button
                type="button"
                variant="primary"
                onClick={() => {
                  setImportStatus("idle");
                  setProgress(0);
                  setMessage("");
                  setImportResults(null);
                }}
              >
                Try Again
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Toast flotante para notificaciones */}
      {toast.visible && (
        <Toast
          message={toast.message}
          type={toast.type || "info"}
          duration={4000}
          onClose={() => setToast((t) => ({ ...t, visible: false }))}
        />
      )}

      {/* Indicador minimizado cuando se está importando pero se cierra el modal */}
      {importing && !isOpen && (
        <div
          onClick={onClose}
          className="fixed bottom-4 right-4 z-50 bg-blue-600 text-white shadow-lg rounded-full h-12 px-4 flex items-center cursor-pointer hover:bg-blue-700 transition-colors"
        >
          <FaSpinner className="animate-spin mr-2" />
          <span className="font-medium">Importing CSV ({progress}%)</span>
        </div>
      )}
    </div>
  );
};

export default ImportCsvModal;
