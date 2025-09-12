import  { useRef, useEffect } from "react";
import { FaUserTie, FaRegCopy, FaTimes, FaMapMarkerAlt, FaCalendarAlt, FaPhoneAlt, FaEnvelope, FaClock, FaDatabase } from "react-icons/fa";
import ImageView from "@/components/ui/ImageView";

const statusColors = {
  active: "bg-green-100 text-green-800",
  inactive: "bg-red-100 text-red-800",
  pending: "bg-yellow-100 text-yellow-800",
} as Record<string, string>;

const formatDateDisplay = (d?: string | null) => {
  if (!d) return "";
  const dateOnly = d.includes("T") ? d.split("T")[0] : d;
  const dt = new Date(dateOnly);
  if (isNaN(dt.getTime())) return dateOnly;
  return dt.toLocaleDateString();
};

export default function ClientDetailsModal({ client, onClose }: { client: any; onClose: () => void }) {
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = 0;
    }
  }, [client]);

  const copyToClipboard = async (text?: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      console.debug("Copied:", text);
    } catch (err) {
      console.error("Copy failed", err);
    }
  };

  if (!client) return null;

  const badgeClasses = statusColors[client.db_status?.toLowerCase()] ?? "bg-gray-100 text-gray-800";

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 flex items-center justify-center p-4">
      <div
        ref={contentRef}
        className="bg-white rounded-lg shadow-2xl w-full max-w-3xl transform transition-all animate-fadeIn flex flex-col max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="bg-navy-700 rounded-t-lg px-6 py-4 flex justify-between items-center text-white sticky top-0 z-10">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/20 rounded-lg flex items-center justify-center">
              {client.logo ? (
                <div className="w-12 h-12 rounded-lg overflow-hidden">
                  <ImageView src={client.logo} alt={`${client.name} logo`} className="w-full h-full object-cover" />
                </div>
              ) : (
                <FaUserTie className="text-2xl" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-bold">{client.name}</h3>
              <p className="text-sm opacity-75">{client.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-sm font-medium ${badgeClasses}`}>
              {client.db_status || "Unknown"}
            </span>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-colors"
              aria-label="Close"
            >
              <FaTimes size={18} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Main column */}
            <div className="md:col-span-2">
              <h2 className="text-2xl font-bold mb-2">{client.name}</h2>
              {client.license && (
                <p className="text-gray-600 mb-4">License: {client.license}</p>
              )}

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center">
                  <FaEnvelope className="text-accent mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">Email</div>
                    <div className="text-gray-800">
                      <a href={`mailto:${client.email}`} className="text-blue-600 hover:underline">
                        {client.email}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-center">
                  <FaPhoneAlt className="text-accent mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">WhatsApp</div>
                    <div className="text-gray-800">
                      <a href={`https://wa.me/${client.whatsapp}`} className="text-green-600 hover:underline">
                        {client.whatsapp}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-center">
                  <FaMapMarkerAlt className="text-accent mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">City</div>
                    <div className="text-gray-800">{client.city || "-"}</div>
                  </div>
                </div>

                <div className="flex items-center">
                  <FaUserTie className="text-accent mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">Username</div>
                    <div className="text-gray-800">{client.username || "-"}</div>
                  </div>
                </div>

                {client.address && (
                  <div className="flex items-start sm:col-span-2">
                    <FaMapMarkerAlt className="text-accent mr-3 mt-1" />
                    <div>
                      <div className="text-sm text-gray-500">Address</div>
                      <div className="text-gray-800">{client.address}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Payment & Validity Info */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center">
                  <FaCalendarAlt className="text-accent mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">Payment Date</div>
                    <div className="text-gray-800">{formatDateDisplay(client.date_payment) || "-"}</div>
                  </div>
                </div>

                <div className="flex items-center">
                  <FaClock className="text-accent mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">Validity</div>
                    <div className="text-gray-800">
                      {formatDateDisplay(client.validity_date)} {client.validity_time ? `at ${client.validity_time}` : ""}
                    </div>
                  </div>
                </div>

                <div className="flex items-center">
                  <FaDatabase className="text-accent mr-3" />
                  <div>
                    <div className="text-sm text-gray-500">Payment Method</div>
                    <div className="text-gray-800">{client.method_payment || "-"}</div>
                  </div>
                </div>
              </div>

              {/* Supervisor Data */}
              {client.super && (
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <h4 className="font-semibold text-accent mb-3">Supervisor Information</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-center">
                      <FaUserTie className="text-accent mr-3" />
                      <div>
                        <div className="text-sm text-gray-500">Name</div>
                        <div className="text-gray-800">{client.super.name}</div>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <FaEnvelope className="text-accent mr-3" />
                      <div>
                        <div className="text-sm text-gray-500">Email</div>
                        <div className="text-gray-800">{client.super.email_personal}</div>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <FaPhoneAlt className="text-accent mr-3" />
                      <div>
                        <div className="text-sm text-gray-500">WhatsApp</div>
                        <div className="text-gray-800">{client.super.whatsapp_personal}</div>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <FaDatabase className="text-accent mr-3" />
                      <div>
                        <div className="text-sm text-gray-500">Biometric Key</div>
                        <div className="text-gray-800">{client.super.byometric_key}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <aside className="bg-gray-50 p-4 rounded-lg shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <h4 className="font-semibold text-sm text-gray-700">Client Information</h4>
              </div>

              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400">ID</span>
                    <button
                      onClick={() => copyToClipboard(String(client.id))}
                      title="Copy client ID"
                      className="p-1 rounded hover:bg-gray-200 transition"
                      aria-label="Copy client id"
                    >
                      <FaRegCopy className="text-gray-500" />
                    </button>
                  </div>
                  <div className="font-medium">{client.id}</div>
                </div>

                {/* Logo Section */}
                <div className="pt-3">
                  <div className="text-xs text-gray-500 mb-2">Logo</div>
                  <div className="flex justify-center">
                    {client.logo ? (
                      <div className="w-20 h-20 bg-white rounded-lg border border-gray-200 p-1">
                        <ImageView src={client.logo} alt="Client logo" className="w-full h-full object-contain" />
                      </div>
                    ) : (
                      <div className="w-20 h-20 bg-white rounded-lg border border-gray-200 flex items-center justify-center">
                        <FaUserTie className="text-2xl text-gray-400" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Database Info */}
                <div className="pt-3 border-t border-gray-200">
                  <div className="text-xs text-gray-500 mb-1">Database Info</div>
                  <div className="text-xs break-all">
                    <div className="mb-1"><span className="font-medium">Name:</span> {client.db_name}</div>
                    <div className="mb-1"><span className="font-medium">User:</span> {client.db_user}</div>
                    <div><span className="font-medium">URL:</span> {client.url_db}</div>
                  </div>
                </div>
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
        </div>
      </div>
    </div>
  );
}