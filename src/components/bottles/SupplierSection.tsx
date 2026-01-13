import { FaSearch, FaSpinner, FaFileInvoice, FaTruckLoading, FaPlus } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

interface Props {
  suppliers: any[];
  suppliersLoading: boolean;
  filteredSuppliers: any[];
  supplierSearchTerm: string;
  setSupplierSearchTerm: (v: string) => void;
  selectedSupplierId: string;
  handleSupplierSelect: (id: string) => void;
  showSupplierAlert: boolean;
  invoiceNumber: string;
  setInvoiceNumber: (v: string) => void;
}

export default function SupplierSection({
  suppliersLoading,
  filteredSuppliers,
  supplierSearchTerm,
  setSupplierSearchTerm,
  selectedSupplierId,
  handleSupplierSelect,
  showSupplierAlert,
  invoiceNumber,
  setInvoiceNumber,
}: Props) {
  const navigate = useNavigate();

  const handleCreateSupplier = () => {
    navigate('/suppliers?add=true');
  };

  return (
    <div className="space-y-6">
      <div className="border-l-4 border-[#092360] pl-3 mb-6">
        <h4 className="font-semibold text-[#092360] text-lg">Supplier & Invoice</h4>
        <p className="text-sm text-gray-500">Select supplier and enter invoice number</p>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-navy-700">
            <FaTruckLoading className="inline mr-2" />
            Search and select supplier
          </label>
          <button
            onClick={handleCreateSupplier}
            className="flex items-center gap-1 px-3 py-1.5 bg-navy-700 hover:bg-navy-800 text-white text-xs font-medium rounded-md transition-colors"
            title="Create new supplier"
          >
            <FaPlus size={10} />
            New Supplier
          </button>
        </div>
        <div className="relative">
          <span className="absolute left-3 top-2.5 text-gray-400">
            {suppliersLoading ? <FaSpinner className="animate-spin" /> : <FaSearch />}
          </span>
          <input
            type="text"
            value={supplierSearchTerm}
            onChange={(e) => setSupplierSearchTerm(e.target.value)}
            placeholder="Search by name or ID..."
            className="pl-9 pr-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-navy-700"
          />
        </div>

        <div className="max-h-40 overflow-y-auto border border-gray-200 rounded-md">
          {suppliersLoading ? (
            <div className="flex justify-center items-center py-4 text-gray-400">
              <FaSpinner className="animate-spin mr-2" /> Searching suppliers...
            </div>
          ) : filteredSuppliers.length === 0 ? (
            <div className="p-2 text-gray-400 text-sm">
              {supplierSearchTerm.length > 0 ? "No suppliers found for your search" : "Type to search for suppliers"}
            </div>
          ) : (
            filteredSuppliers.map((supplier) => (
              <button
                key={supplier.id}
                className={`w-full text-left px-3 py-2 hover:bg-navy-50 ${selectedSupplierId === String(supplier.id) ? "bg-amber-100 font-bold" : ""
                  }`}
                onClick={() => handleSupplierSelect(String(supplier.id))}
              >
                <div className="flex flex-col">
                  <span>{supplier.name}</span>
                  <span className="text-xs text-gray-500">
                    ID: {supplier.id} • {supplier.country || "No country"}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>

        {showSupplierAlert && selectedSupplierId && (
          <div className="p-2 bg-green-100 text-green-800 rounded text-sm font-medium">Supplier selected!</div>
        )}
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium text-navy-700">
          <FaFileInvoice className="inline mr-2" />
          Invoice Number
        </label>
        <input
          type="text"
          value={invoiceNumber}
          onChange={(e) => setInvoiceNumber(e.target.value)}
          placeholder="Enter invoice number..."
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-navy-700"
        />
      </div>
    </div>
  );
}