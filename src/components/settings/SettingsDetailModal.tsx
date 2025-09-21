import React, { useRef, useEffect } from "react";
import { type Configuration } from "@/core/models/configuration";
import { FaTimes, FaRegCopy, FaTag, FaBox, FaReceipt } from "react-icons/fa";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  configuration: Configuration | null;
}

const SettingsDetailModal: React.FC<Props> = ({ isOpen, onClose, configuration }) => {
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen && contentRef.current) contentRef.current.scrollTop = 0;
  }, [isOpen]);

  const copyToClipboard = async (text?: string | number) => {
    if (text === undefined || text === null) return;
    try {
      await navigator.clipboard.writeText(String(text));
      // could trigger a toast here if desired
    } catch (err) {
      console.error("Copy failed", err);
    }
  };

  if (!isOpen || !configuration) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 flex items-center justify-center p-4">
      <div
        ref={contentRef}
        className="bg-white rounded-lg shadow-2xl w-full max-w-2xl transform transition-all flex flex-col max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="bg-navy-700 rounded-t-lg px-6 py-4 flex justify-between items-center text-white sticky top-0 z-10">
          <div className="flex items-center space-x-3">
            <div className="bg-white/10 p-2 rounded-md">
              <FaReceipt className="text-xl" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Configuration</h3>
              <p className="text-sm opacity-75">{configuration.name_label || "Client configuration"}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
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
            {/* Main */}
            <div className="md:col-span-2">
              <h2 className="text-2xl font-bold mb-2">{configuration.name_label || "Configuration details"}</h2>
              <p className="text-sm text-gray-500 mb-4">Edit values for this client's default behaviour.</p>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-sm text-gray-500 flex items-center gap-2">
                        <FaTag /> Beverage Tax
                      </div>
                      <div className="text-lg font-medium text-gray-800 mt-1">{configuration.beverage_tax ?? "-"}</div>
                    </div>
                    <button
                      onClick={() => copyToClipboard(configuration.beverage_tax)}
                      title="Copy beverage tax"
                      className="p-2 rounded hover:bg-gray-100 transition"
                    >
                      <FaRegCopy className="text-gray-500" />
                    </button>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-sm text-gray-500 flex items-center gap-2">
                        <FaBox /> Stock
                      </div>
                      <div className="text-lg font-medium text-gray-800 mt-1">{configuration.stock ?? "-"}</div>
                    </div>
                    <button
                      onClick={() => copyToClipboard(configuration.stock)}
                      title="Copy stock"
                      className="p-2 rounded hover:bg-gray-100 transition"
                    >
                      <FaRegCopy className="text-gray-500" />
                    </button>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg col-span-1 sm:col-span-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="text-sm text-gray-500 flex items-center gap-2">
                        <FaReceipt /> Name Label
                      </div>
                      <div className="text-lg font-medium text-gray-800 mt-1">{configuration.name_label ?? "-"}</div>
                      <div className="text-xs text-gray-400 mt-1">Used on printed documents and UI labels</div>
                    </div>
                    <button
                      onClick={() => copyToClipboard(configuration.name_label)}
                      title="Copy name label"
                      className="p-2 rounded hover:bg-gray-100 transition ml-4"
                    >
                      <FaRegCopy className="text-gray-500" />
                    </button>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg col-span-1 sm:col-span-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="text-sm text-gray-500 flex items-center gap-2">
                        <FaReceipt /> Sale Message
                      </div>
                      <div className="text-gray-800 mt-1">{configuration.message_sale ?? "-"}</div>
                      <div className="text-xs text-gray-400 mt-1">Message shown to customers after a sale</div>
                    </div>
                    <button
                      onClick={() => copyToClipboard(configuration.message_sale)}
                      title="Copy sale message"
                      className="p-2 rounded hover:bg-gray-100 transition ml-4"
                    >
                      <FaRegCopy className="text-gray-500" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <aside className="bg-gray-50 p-4 rounded-lg shadow-sm">
              <h4 className="font-semibold text-sm text-gray-700 mb-3">Info</h4>

              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">ID</span>
                  <span className="font-medium">{configuration.id ?? "-"}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Editable</span>
                  <span className="font-medium">Yes</span>
                </div>

                <div>
                  <div className="text-gray-500 text-xs">Notes</div>
                  <div className="text-sm text-gray-600 mt-1">These defaults are created when the client is onboarded. Use the edit screen to adjust values.</div>
                </div>
              </div>
            </aside>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-md bg-gray-200 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsDetailModal;