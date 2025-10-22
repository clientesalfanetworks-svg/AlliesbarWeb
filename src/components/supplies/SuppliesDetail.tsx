import React, { useRef, useEffect } from "react";
import { FaClock, FaTag, FaTimes } from "react-icons/fa";
import type { Supply } from "@/context/SuppliesContext";
import { TypeSuppliesOptions } from "@/core/models/supplies";

interface SuppliesDetailProps {
  isOpen: boolean;
  onClose: () => void;
  supply: Supply | null;
}

const formatDateDisplay = (d?: string | null) => {
  if (!d) return "";
  const dateOnly = d.includes("T") ? d.split("T")[0] : d;
  const dt = new Date(dateOnly);
  if (isNaN(dt.getTime())) return dateOnly;
  return dt.toLocaleDateString();
};

const SuppliesDetail: React.FC<SuppliesDetailProps> = ({
  isOpen,
  onClose,
  supply,
}) => {
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen && contentRef.current) {
      contentRef.current.scrollTop = 0;
    }
  }, [isOpen]);

  if (!isOpen || !supply) return null;

  // Calculate expiration status
  const expirationDate = new Date(supply.expiration_date);
  const today = new Date();
  const isExpired = expirationDate < today;
  const isCloseToExpire =
    !isExpired &&
    expirationDate.getTime() - today.getTime() < 7 * 24 * 60 * 60 * 1000; // 7 days

  const getExpirationBadge = () => {
    if (isExpired)
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700 border border-red-200">
          Expired
        </span>
      );
    if (isCloseToExpire)
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
          Expiring soon
        </span>
      );
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200">
        Valid
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 flex items-center justify-center p-4">
      <div
        ref={contentRef}
        className="bg-white rounded-xl shadow-2xl w-full max-w-3xl transform transition-all animate-fadeIn flex flex-col max-h-[90vh] overflow-hidden border border-gray-100"
      >
        {/* Header */}
        <div className="bg-navy-700 rounded-t-xl px-6 py-4 flex justify-between items-center text-white sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-md flex items-center justify-center">
              <FaTag className="text-lg text-amber-300" />
            </div>
            <div className="min-w-0">
              <h3 className="text-lg font-semibold truncate">Supply Details</h3>
              <p className="text-sm text-white/80 truncate">ID: {supply.id}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="inline-flex items-center gap-2 rounded-md bg-white/10 px-3 py-1.5 text-sm text-white hover:bg-white/20 transition"
              aria-label="Close"
            >
              <FaTimes />
              <span className="hidden sm:inline">Close</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Main column */}
            <div className="md:col-span-2">
              <h2 className="text-2xl font-bold mb-2 truncate">{supply.name}</h2>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-gray-50 p-4 rounded-lg flex items-start gap-3">
                  <div className="p-2 rounded-md bg-blue-50">
                    <FaTag className="text-blue-600" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs text-gray-500">Type</div>
                    <div className="inline-flex items-center mt-1 px-2 py-1 rounded-full text-sm font-semibold bg-blue-100 text-blue-800">
                      {TypeSuppliesOptions[supply.type] || supply.type}
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg flex items-start gap-3">
                  <div className="p-2 rounded-md bg-amber-50">
                    <FaClock className={`${isExpired ? "text-red-600" : isCloseToExpire ? "text-amber-600" : "text-green-600"}`} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs text-gray-500">Expiration</div>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-800 truncate">{formatDateDisplay(supply.expiration_date)}</span>
                      {getExpirationBadge()}
                    </div>
                  </div>
                </div>
              </div>

              {(supply.created_at || supply.updated_at) && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-100">
                  <h3 className="font-medium text-gray-700 mb-2">Timestamps</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-700">
                    {supply.created_at && (
                      <div className="min-w-0">
                        <div className="text-xs text-gray-500">Created</div>
                        <div className="font-medium truncate">{formatDateDisplay(supply.created_at)}</div>
                      </div>
                    )}
                    {supply.updated_at && (
                      <div className="min-w-0">
                        <div className="text-xs text-gray-500">Last Updated</div>
                        <div className="font-medium truncate">{formatDateDisplay(supply.updated_at)}</div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <aside className="bg-gray-50 p-4 rounded-lg shadow-sm border border-gray-100">
              <h3 className="font-medium text-gray-700 mb-3">Supply Information</h3>

              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex justify-between items-center">
                  <div className="text-gray-500">ID</div>
                  <div className="font-medium min-w-0 text-right truncate">{supply.id}</div>
                </div>

                <div className="flex justify-between items-center">
                  <div className="text-gray-500">Name</div>
                  <div className="font-medium min-w-0 text-right truncate">{supply.name}</div>
                </div>

                <div className="flex justify-between items-center">
                  <div className="text-gray-500">Type</div>
                  <div className="font-medium min-w-0 text-right truncate">{TypeSuppliesOptions[supply.type] || supply.type}</div>
                </div>

                <div className="flex justify-between items-center">
                  <div className="text-gray-500">Expiration Status</div>
                  <div className="font-medium min-w-0 text-right">{isExpired ? <span className="text-red-600">Expired</span> : isCloseToExpire ? <span className="text-amber-600">Expiring soon</span> : <span className="text-green-600">Valid</span>}</div>
                </div>
              </div>
            </aside>
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t flex justify-end gap-3 bg-white">
          <button
            type="button"
            className="inline-flex items-center gap-2 justify-center rounded-md border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SuppliesDetail;