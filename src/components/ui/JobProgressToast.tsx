import { useState, useEffect } from "react";
import {
  FaCheckCircle,
  FaExclamationCircle,
  FaSpinner,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import type { ResponseCreateStatusStation } from "@/core/models/station";

interface JobProgressToastProps {
  jobId: string;
  onClose: () => void;
  onJobComplete: () => void;
  fetchJobStatus: (jobId: string) => Promise<ResponseCreateStatusStation>;
  title?: string;
  showDetails?: boolean;
}

export function JobProgressToast({
  jobId,
  onClose,
  onJobComplete,
  fetchJobStatus,
  title = "Job in Progress",
  showDetails: initialShowDetails = false,
}: JobProgressToastProps) {
  const [jobStatus, setJobStatus] =
    useState<ResponseCreateStatusStation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPolling, setIsPolling] = useState(true);
  const [showDetails, setShowDetails] = useState(initialShowDetails);
  const [pollCount, setPollCount] = useState(0);

  // Poll for updates on the job status - limitado para evitar peticiones excesivas
  useEffect(() => {
    let intervalId: NodeJS.Timeout;
    let errorCount = 0; // Contador para errores consecutivos
    let localPollCount = 0; // Contador local para evitar dependencia del estado

    // Maximum number of polls (15 minutes total with 5s interval)
    const MAX_POLLS = 180;

    const checkJobStatus = async () => {
      // Stop polling if we've reached the limit or if polling should be stopped
      if (localPollCount >= MAX_POLLS || !isPolling) {
        clearInterval(intervalId);
        return;
      }

      try {
        const status = await fetchJobStatus(jobId);

        setJobStatus(status);
        localPollCount++;
        setPollCount(localPollCount);
        errorCount = 0; // Resetear el contador de errores cuando hay éxito

        // Solo detenemos el polling si el estado es específicamente 'completed' o 'failed'
        if (status.status && status.status.toLowerCase() === "completed") {
          clearInterval(intervalId);
          setIsPolling(false);

          // Si el estado es 'completed', notificar al componente padre después de un breve delay
          setTimeout(() => {
            onJobComplete();
          }, 3000);
        } else if (status.status && status.status.toLowerCase() === "failed") {
          clearInterval(intervalId);
          setIsPolling(false);
        }
      } catch (err) {
        console.error("JobProgressToast: Error fetching job status:", err);
        errorCount++; // Incrementar contador de errores consecutivos

        // Solo mostramos el error visible después de varios intentos fallidos
        if (errorCount >= 3) {
          setError("Failed to fetch job status");
        }

        // Si hay más de 5 errores consecutivos, detenemos el polling
        if (errorCount > 5) {
          clearInterval(intervalId);
          setIsPolling(false);
        }

        localPollCount++;
        setPollCount(localPollCount);
      }
    };

    // Initial check immediately on component mount
    checkJobStatus();

    // Set up polling with a 7 second interval
    intervalId = setInterval(checkJobStatus, 7000);

    // Cleanup function to clear the interval when the component unmounts
    return () => {
      clearInterval(intervalId);
    };
  }, [jobId, fetchJobStatus, onJobComplete]); // Removed isPolling and pollCount dependencies

  // Get status color based on job status
  const getStatusColor = () => {
    if (!jobStatus) return "bg-blue-500";
    if (jobStatus.status.toLowerCase() === "completed") return "bg-green-500";
    if (jobStatus.status.toLowerCase() === "failed") return "bg-red-500";
    return "bg-amber-500";
  };

  // Get status icon based on job status
  const getStatusIcon = () => {
    if (!jobStatus) return <FaSpinner className="animate-spin text-white" />;
    if (jobStatus.status.toLowerCase() === "completed")
      return <FaCheckCircle className="text-white" />;
    if (jobStatus.status.toLowerCase() === "failed")
      return <FaExclamationCircle className="text-white" />;
    return <FaSpinner className="animate-spin text-white" />;
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
      <div
        className={`bg-white rounded-lg shadow-xl w-80 overflow-hidden border-l-4 ${getStatusColor().replace(
          "bg-",
          "border-"
        )}`}
      >
        {/* Header */}
        <div className="px-4 py-3 bg-gray-50 flex justify-between items-center">
          <div className="flex items-center">
            <div
              className={`w-6 h-6 rounded-full ${getStatusColor()} flex items-center justify-center mr-2`}
            >
              {getStatusIcon()}
            </div>
            <h3 className="font-medium text-gray-800">{title}</h3>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="text-gray-500 hover:text-gray-700"
              title={showDetails ? "Hide details" : "Show details"}
            >
              {showDetails ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
            </button>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
              title="Close"
            >
              <IoClose size={16} />
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="px-4 py-2 bg-white">
          <div className="w-full bg-gray-200 rounded-full h-2 mb-1">
            <div
              className={`h-2 rounded-full ${getStatusColor()}`}
              style={{
                width: `${
                  jobStatus && typeof jobStatus.progress === "number"
                    ? jobStatus.progress > 1
                      ? Math.min(100, jobStatus.progress)
                      : Math.round(jobStatus.progress * 100)
                    : 0
                }%`,
              }}
            ></div>
          </div>
          <div className="flex justify-between text-xs text-gray-500">
            <span>
              Status:{" "}
              {jobStatus
                ? jobStatus.status
                  ? jobStatus.status.charAt(0).toUpperCase() +
                    jobStatus.status.slice(1)
                  : "Processing"
                : "Initializing..."}
            </span>
            <span>
              {jobStatus && typeof jobStatus.progress === "number"
                ? // Check if progress is already a percentage (>1) or a decimal (0-1)
                  `${
                    jobStatus.progress > 1
                      ? Math.min(100, Math.round(jobStatus.progress))
                      : Math.round(jobStatus.progress * 100)
                  }%`
                : "0%"}
            </span>
          </div>
        </div>

        {/* Expanded details */}
        {showDetails && jobStatus && (
          <div className="px-4 py-3 border-t border-gray-100 text-sm">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-gray-500">Created</p>
                <p className="font-medium">
                  {jobStatus.results?.created || 0}/
                  {jobStatus.results?.total || 100}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Failed</p>
                <p className="font-medium">{jobStatus.results?.failed || 0}</p>
              </div>
              {jobStatus.took && (
                <div className="col-span-2">
                  <p className="text-gray-500">Time Elapsed</p>
                  <p className="font-medium">{jobStatus.took}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
