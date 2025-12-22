import React, { useState, useRef, useEffect } from "react";
import { FaArrowLeft, FaSave, FaSpinner } from "react-icons/fa";

interface Station {
  id: number;
  name: string;
}

interface AddBottleDetailsModalProps {
  open: boolean;
  onClose: () => void;
  idBottle: string;
  stations: Station[];
  onNext: (data: {
    id_bottle: string;
    reading_type: "MANUAL";
    id_station: number;
    quantity: number;
    sale_price: number;
    cost: number;
    invoice_number?: string;
    id_supplier?: number;
  }) => void;
  isLoading?: boolean;
  initialData?: any; // Nuevo: datos iniciales para rellenar el formulario
  // nueva prop para bloquear selección de estación
  lockedStation?: boolean;
  lockedStationId?: number | string | undefined;
}

const AddBottleDetailsModal: React.FC<AddBottleDetailsModalProps> = ({
  open,
  onClose,
  idBottle,
  stations,
  onNext,
  isLoading = false,
  initialData,
  lockedStation = false,
}) => {
  const [idStation, setIdStation] = useState<number | "">(
    initialData?.id_station ?? ""
  );
  const [quantity, setQuantity] = useState(
    initialData?.quantity?.toString() ?? ""
  );
  const [salePrice, setSalePrice] = useState(
    initialData?.sale_price?.toString() ?? ""
  );

  const [supplierId, setSupplierId] = useState(
    initialData?.id_supplier?.toString() ?? ""
  );
  const [invoiceNumber, setInvoiceNumber] = useState(
    initialData?.invoice_number?.toString() ?? ""
  );
  const [cost, setCost] = useState(initialData?.cost?.toString() ?? "");
  const [errors, setErrors] = useState({
    idStation: "",
    quantity: "",
    salePrice: "",
    cost: "",
    invoiceNumber: "",
    id_supplier: "",
  });
  const modalContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (modalContentRef.current) {
      modalContentRef.current.scrollTop = 0;
    }

    if (initialData) {
      setIdStation(initialData.id_station ?? "");
      setQuantity(initialData.quantity?.toString() ?? "");
      setSalePrice(initialData.sale_price?.toString() ?? "");
      setCost(initialData.cost?.toString() ?? "");
      setSupplierId(initialData.id_supplier?.toString() ?? "");
      setInvoiceNumber(initialData.invoice_number?.toString() ?? "");
    }
  }, [open, initialData]);

  useEffect(() => {
    if (!initialData?.id_station && stations.length > 0) {
      const mainStore = stations.find(
        (station) => station.name.toLowerCase().trim() === "main storage"
      );
      if (mainStore) {
        setIdStation(mainStore.id);
      }
    }
  }, [stations, initialData]);

  const validate = () => {
    let valid = true;
    const newErrors = {
      idStation: "",
      quantity: "",
      salePrice: "",
      cost: "",
      invoiceNumber: "",
      id_supplier: "",
    };
    if (idStation === "") {
      newErrors.idStation = "Selecciona una estación";
      valid = false;
    }
    if (!quantity || Number(quantity) < 1) {
      newErrors.quantity = "Cantidad requerida";
      valid = false;
    }
    if (!salePrice || Number(salePrice) < 0) {
      newErrors.salePrice = "Precio de venta requerido";
      valid = false;
    }
    if (!cost || Number(cost) < 0) {
      newErrors.cost = "Costo requerido";
      valid = false;
    }
    setErrors(newErrors);
    return valid;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onNext({
        id_bottle: idBottle,
        reading_type: "MANUAL",
        id_station: Number(idStation),
        quantity: Number(quantity),
        sale_price: Number(salePrice),
        cost: Number(cost),
        invoice_number: invoiceNumber,
        id_supplier: Number(supplierId),
      });
    }
  };

  const handleChange =
    (setter: any, field: keyof typeof errors) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setter(e.target.value);
      if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
    };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-md transform transition-all animate-fadeIn flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-navy-700 rounded-t-lg px-4 py-3 flex justify-between items-center text-white sticky top-0 z-10">
          <h3 className="text-lg font-bold flex items-center">
            Bottle Details
          </h3>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 transition-colors"
          >
            &times;
          </button>
        </div>
        {/* Step indicator (always step 2/2) */}
        <div className="px-6 pt-4 pb-0 sticky top-[52px] bg-white z-10 border-b border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <span className="w-8 h-8 rounded-full flex items-center justify-center bg-[#092360] text-white">
                1
              </span>
              <div className="mx-2 h-1 w-12 bg-gray-200 relative overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 bg-[#092360] transition-all duration-300 ease-in-out"
                  style={{ width: "100%" }}
                ></div>
              </div>
              <span className="w-8 h-8 rounded-full flex items-center justify-center bg-[#092360] text-white">
                2
              </span>
            </div>
            <div className="text-sm text-gray-500 font-medium">Step 2 of 2</div>
          </div>
        </div>
        {/* Scrollable content */}
        <div
          ref={modalContentRef}
          className="overflow-y-auto p-6 flex-grow relative"
          style={{ scrollbarWidth: "thin", scrollbarColor: "#cbd5e0 #f7fafc" }}
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="border-l-4 border-[#092360] pl-3 mb-6">
              <h4 className="font-semibold text-[#092360] text-lg">
                Inventory Information
              </h4>
              <p className="text-sm text-gray-500">
                Fill in the details to add the bottle to inventory
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-navy-700 mb-1">
                Station <span className="text-red-500">*</span>
              </label>
              <select
                value={idStation}
                onChange={handleChange(setIdStation, "idStation")}
                disabled={lockedStation}
                className={`w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-navy-700 ${
                  errors.idStation
                    ? "border-red-500 bg-red-50"
                    : "border-gray-300"
                } ${
                  lockedStation
                    ? "bg-gray-100 text-gray-600 cursor-not-allowed"
                    : "focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                }`}
                required
              >
                <option value="">Select a station...</option>
                {stations.map((station) => (
                  <option key={station.id} value={station.id}>
                    {station.name}
                  </option>
                ))}
              </select>
              {lockedStation && (
                <input type="hidden" name="id_station" value={idStation} />
              )}
              {errors.idStation && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.idStation === "Selecciona una estación"
                    ? "Please select a station"
                    : errors.idStation}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-navy-700 mb-1">
                Quantity <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={handleChange(setQuantity, "quantity")}
                className={`w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-navy-700 ${
                  errors.quantity
                    ? "border-red-500 bg-red-50"
                    : "border-gray-300"
                }`}
                required
              />
              {errors.quantity && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.quantity === "Cantidad requerida"
                    ? "Quantity required"
                    : errors.quantity}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-navy-700 mb-1">
                Sale Price <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                value={salePrice}
                onChange={handleChange(setSalePrice, "salePrice")}
                className={`w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-navy-700 ${
                  errors.salePrice
                    ? "border-red-500 bg-red-50"
                    : "border-gray-300"
                }`}
                required
              />
              {errors.salePrice && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.salePrice === "Precio de venta requerido"
                    ? "Sale price required"
                    : errors.salePrice}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-navy-700 mb-1">
                Cost <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                value={cost}
                onChange={handleChange(setCost, "cost")}
                className={`w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-navy-700 ${
                  errors.cost ? "border-red-500 bg-red-50" : "border-gray-300"
                }`}
                required
              />
              {errors.cost && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.cost === "Costo requerido"
                    ? "Cost required"
                    : errors.cost}
                </p>
              )}
            </div>
          </form>
        </div>
        {/* Sticky footer navigation */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg flex justify-between sticky bottom-0">
          <button
            type="button"
            onClick={onClose}
            className="bg-white border border-gray-300 hover:bg-gray-100 text-gray-800 font-medium py-2 px-6 rounded-lg shadow-sm flex items-center transition-colors min-w-[120px] justify-center"
          >
            <FaArrowLeft className="mr-2" />
            Undo
          </button>
          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="bg-navy-700 hover:bg-navy-800 text-white font-medium py-2 px-6 rounded-lg shadow-sm flex items-center transition-colors min-w-[160px] justify-center disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
          >
            {isLoading ? (
              <>
                <FaSpinner className="animate-spin mr-2" />
                Saving...
              </>
            ) : (
              <>
                <FaSave className="mr-2" />
                Save and Continue
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddBottleDetailsModal;