import React, { useState } from "react";
import { useBottleClient } from "@/context/BottleClientContext";
import { FaBarcode, FaSearch, FaTimes } from "react-icons/fa";

interface UpcLookupModalProps {
  open: boolean;
  onClose: () => void;
  onResult?: (data: any) => void;
}

const UpcLookupModal: React.FC<UpcLookupModalProps> = ({ open, onClose, onResult }) => {
  const [upc, setUpc] = useState("");
  const [touched, setTouched] = useState(false);
  const { lookupUpc, loading, error, clearMessages } = useBottleClient();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUpc(e.target.value);
    setTouched(true);
    clearMessages();
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!upc.trim()) return;
    try {
      const data = await lookupUpc(upc.trim());
      if (onResult) onResult(data);
      setUpc("");
      onClose();
    } catch {
      // error handled by context
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6 relative flex flex-col items-center">
        <button
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
          onClick={onClose}
          aria-label="Close"
        >
          <FaTimes size={18} />
        </button>
        <div className="flex items-center mb-4">
          <FaBarcode className="text-accent text-2xl mr-2" />
          <h2 className="text-lg font-bold text-gray-800">Buscar botella por UPC</h2>
        </div>
        <form className="w-full" onSubmit={handleSubmit}>
          <input
            type="text"
            className="w-full border border-gray-300 rounded-lg px-4 py-2 mb-3 focus:outline-none focus:ring-2 focus:ring-accent text-lg"
            placeholder="Ingresa el código UPC"
            value={upc}
            onChange={handleInputChange}
            autoFocus
            onKeyDown={e => {
              if (e.key === "Enter") handleSubmit(e);
            }}
            disabled={loading}
          />
          <button
            type="submit"
            className="w-full flex items-center justify-center bg-accent hover:bg-accent-dark text-white font-semibold py-2 rounded-lg transition-colors text-lg"
            disabled={loading || !upc.trim()}
          >
            <FaSearch className="mr-2" />
            {loading ? "Buscando..." : "Buscar"}
          </button>
        </form>
        {error && (
          <div className="mt-3 text-red-600 text-sm text-center">{error}</div>
        )}
      </div>
    </div>
  );
};

export default UpcLookupModal;