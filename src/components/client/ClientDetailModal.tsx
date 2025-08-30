import { IoClose } from "react-icons/io5";
import { FaUserTie } from "react-icons/fa";

export default function ClientDetailsModal({ client, onClose }: { client: any; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-auto overflow-y-auto max-h-[90vh] flex flex-col border border-accent/20">
        {/* Header */}
        <div className="bg-accent from-navy-700 to-accent/80 rounded-t-2xl px-8 py-6 flex justify-between items-center text-white sticky top-0 z-10 shadow">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <FaUserTie className="text-3xl" />
            </div>
            <div>
              <h3 className="text-2xl font-bold">{client.name}</h3>
              <p className="text-base opacity-80">{client.email}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
            aria-label="Close"
          >
            <IoClose size={28} />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* General Data */}
            <div>
              <h4 className="font-semibold text-accent mb-3 text-lg">General Data</h4>
              <div className="space-y-2 text-base">
                <div><span className="text-gray-500">ID:</span> <span className="font-semibold">{client.id}</span></div>
                <div><span className="text-gray-500">Name:</span> <span className="font-semibold">{client.name}</span></div>
                <div><span className="text-gray-500">Email:</span> <span className="font-semibold">{client.email}</span></div>
                <div><span className="text-gray-500">City:</span> <span className="font-semibold">{client.city}</span></div>
                <div><span className="text-gray-500">Address:</span> <span className="font-semibold">{client.address}</span></div>
                <div><span className="text-gray-500">WhatsApp:</span> <span className="font-semibold">{client.whatsapp}</span></div>
                <div><span className="text-gray-500">Username:</span> <span className="font-semibold">{client.username}</span></div>
                <div><span className="text-gray-500">License:</span> <span className="font-semibold">{client.license}</span></div>
                <div><span className="text-gray-500">Payment Method:</span> <span className="font-semibold">{client.method_payment}</span></div>
                <div><span className="text-gray-500">Payment Date:</span> <span className="font-semibold">{client.date_payment && new Date(client.date_payment).toLocaleDateString()}</span></div>
                <div><span className="text-gray-500">Validity Date:</span> <span className="font-semibold">{client.validity_date && new Date(client.validity_date).toLocaleDateString()}</span></div>
                <div><span className="text-gray-500">Validity Time:</span> <span className="font-semibold">{client.validity_time}</span></div>
                <div><span className="text-gray-500">DB Status:</span> <span className="font-semibold">{client.db_status}</span></div>
              </div>
            </div>
            {/* Logo & DB Data */}
            <div>
              <h4 className="font-semibold text-accent mb-3 text-lg">Logo & DB</h4>
              <div className="flex flex-col items-center gap-3">
                <div className="bg-gray-100 border border-accent/30 rounded-xl p-2">
                  <img src={client.logo} alt="Logo" className="w-28 h-28 object-contain rounded-xl" />
                </div>
                <div className="text-xs text-gray-600 break-all w-full mt-2">
                  <span className="font-semibold text-gray-700">DB Name:</span> {client.db_name}
                </div>
                <div className="text-xs text-gray-600 break-all w-full">
                  <span className="font-semibold text-gray-700">DB User:</span> {client.db_user}
                </div>
                <div className="text-xs text-gray-600 break-all w-full">
                  <span className="font-semibold text-gray-700">DB URL:</span> {client.url_db}
                </div>
              </div>
            </div>
          </div>
          {/* Supervisor Data */}
          <div className="mt-8">
            <h4 className="font-semibold text-accent mb-3 text-lg">Supervisor</h4>
            {client.super ? (
              <div className="space-y-2 text-base">
                <div><span className="text-gray-500">Name:</span> <span className="font-semibold">{client.super.name}</span></div>
                <div><span className="text-gray-500">Username:</span> <span className="font-semibold">{client.super.username}</span></div>
                <div><span className="text-gray-500">Email:</span> <span className="font-semibold">{client.super.email_personal}</span></div>
                <div><span className="text-gray-500">WhatsApp:</span> <span className="font-semibold">{client.super.whatsapp_personal}</span></div>
                <div><span className="text-gray-500">Biometric Key:</span> <span className="font-semibold">{client.super.byometric_key}</span></div>
              </div>
            ) : (
              <div className="text-gray-400 text-base italic">No supervisor assigned</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}