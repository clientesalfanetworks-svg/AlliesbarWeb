import React, { useRef, useEffect } from "react";
import { FaMapMarkerAlt, FaEnvelope, FaUser, FaBuilding, FaCalendarAlt, FaPhoneAlt, FaRegCopy, FaCity, FaIdCard } from "react-icons/fa";
import type { Supplier } from "@/core/models/suppliers";

interface SupplierDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  supplier: Supplier | null;
  onEdit?: (supplier: Supplier) => void;
}

const formatDateDisplay = (d?: string | null) => {
  if (!d) return "";
  const dateOnly = d.includes("T") ? d.split("T")[0] : d;
  const dt = new Date(dateOnly);
  if (isNaN(dt.getTime())) return dateOnly;
  return dt.toLocaleDateString();
};

const SupplierDetailModal: React.FC<SupplierDetailModalProps> = ({
  isOpen,
  onClose,
  supplier,
  onEdit,
}) => {
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen && contentRef.current) {
      contentRef.current.scrollTop = 0;
    }
  }, [isOpen]);

  const copyToClipboard = async (text?: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      console.debug("Copied:", text);
    } catch (err) {
      console.error("Copy failed", err);
    }
  };

  if (!isOpen || !supplier) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 flex items-center justify-center p-4">
      <div
        ref={contentRef}
        className="bg-white rounded-lg shadow-2xl w-full max-w-3xl transform transition-all animate-fadeIn flex flex-col max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="bg-navy-700 rounded-t-lg px-6 py-4 flex justify-between items-center text-white sticky top-0 z-10">
          <div className="flex items-center space-x-3">
            <FaBuilding className="text-xl" />
            <div>
              <h3 className="text-lg font-bold">
                {supplier.name}
              </h3>
              <p className="text-sm opacity-75">
                {supplier.country || "No location"}
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Main column */}
            <div className="md:col-span-2">
              <h2 className="text-2xl font-bold mb-2">{supplier.name}</h2>
              {supplier.person_contact && (
                <p className="text-gray-600 mb-4">Contact: {supplier.person_contact}</p>
              )}

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center">
                  <FaEnvelope className="text-accent mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">Email</div>
                    <div className="text-gray-800">
                      {supplier.email ? (
                        <a href={`mailto:${supplier.email}`} className="text-blue-600 hover:underline">
                          {supplier.email}
                        </a>
                      ) : (
                        "-"
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center">
                  <FaPhoneAlt className="text-accent mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">Phone</div>
                    <div className="text-gray-800">
                      {supplier.phone ? (
                        <a href={`tel:${supplier.phone}`} className="text-blue-600 hover:underline">
                          {supplier.phone}
                        </a>
                      ) : (
                        "-"
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center">
                  <FaMapMarkerAlt className="text-accent mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">Country</div>
                    <div className="text-gray-800">{supplier.country || "-"}</div>
                  </div>
                </div>

                <div className="flex items-center">
                  <FaCity className="text-accent mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">City</div>
                    <div className="text-gray-800">{supplier.city || "-"}</div>
                  </div>
                </div>

                {supplier.rfc_nif && (
                  <div className="flex items-center sm:col-span-2">
                    <FaIdCard className="text-accent mr-3" />
                    <div>
                      <div className="text-sm text-gray-500">RFC/NIF/Tax ID</div>
                      <div className="text-gray-800">{supplier.rfc_nif}</div>
                    </div>
                  </div>
                )}

                {supplier.address && (
                  <div className="flex items-start sm:col-span-2">
                    <FaMapMarkerAlt className="text-accent mr-3 mt-1" />
                    <div>
                      <div className="text-sm text-gray-500">Address</div>
                      <div className="text-gray-800">{supplier.address}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Timestamps */}
              {(supplier.created_at || supplier.updated_at) && (
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-500">
                    {supplier.created_at && (
                      <div className="flex items-center space-x-2">
                        <FaCalendarAlt />
                        <span>Created: {formatDateDisplay(supplier.created_at)}</span>
                      </div>
                    )}
                    {supplier.updated_at && (
                      <div className="flex items-center space-x-2">
                        <FaCalendarAlt />
                        <span>Updated: {formatDateDisplay(supplier.updated_at)}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <aside className="bg-gray-50 p-4 rounded-lg shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <h4 className="font-semibold text-sm text-gray-700">Supplier Information</h4>
              </div>

              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400">ID</span>
                    <button
                      onClick={() => copyToClipboard(String(supplier.id))}
                      title="Copy supplier ID"
                      className="p-1 rounded hover:bg-gray-200 transition"
                      aria-label="Copy supplier id"
                    >
                      <FaRegCopy className="text-gray-500" />
                    </button>
                  </div>
                  <div className="font-medium">{supplier.id}</div>
                </div>

                {supplier.person_contact && (
                  <div className="flex items-center justify-between pt-3">
                    <div className="flex items-center gap-2 text-gray-500">
                      <FaUser className="text-xs" />
                      <span>Contact</span>
                    </div>
                    <div className="font-medium text-right max-w-24 truncate" title={supplier.person_contact}>
                      {supplier.person_contact}
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t flex justify-end gap-3">
          <button
            type="button"
            className="inline-flex justify-center rounded-md border border-transparent bg-gray-200 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-300 focus:outline-none transition-colors"
            onClick={onClose}
          >
            Close
          </button>
          {onEdit && (
            <button
              type="button"
              className="inline-flex justify-center rounded-md border border-transparent bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90 focus:outline-none transition-colors"
              onClick={() => onEdit(supplier)}
            >
              Edit Supplier
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SupplierDetailModal;