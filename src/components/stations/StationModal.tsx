import { useState, useRef, useEffect } from "react";
import { IoClose } from "react-icons/io5";
import { FaSave, FaPlus, FaSpinner } from "react-icons/fa";

interface StationModalProps {
  onClose: () => void;
  onSave: (data: any) => void;
  initialData?: any;
  isLoading?: boolean;
}

export function StationModal({ onClose, onSave, initialData, isLoading = false }: StationModalProps) {
  const [type, setType] = useState(initialData?.type || "");
  const [shedule, setShedule] = useState(initialData?.shedule || "");
  const [days_attention, setDaysAttention] = useState(initialData?.days_attention || "");
  const [errors, setErrors] = useState({
    type: "",
    shedule: "",
    days_attention: "",
  });
  const modalContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (modalContentRef.current) {
      modalContentRef.current.scrollTop = 0;
    }
  }, []);

  const validate = () => {
    let isValid = true;
    const newErrors = { ...errors };
    if (!type.trim()) {
      newErrors.type = "Type is required";
      isValid = false;
    } else {
      newErrors.type = "";
    }
    if (!shedule.trim()) {
      newErrors.shedule = "Schedule is required";
      isValid = false;
    } else {
      newErrors.shedule = "";
    }
    if (!days_attention.trim()) {
      newErrors.days_attention = "Days of attention are required";
      isValid = false;
    } else {
      newErrors.days_attention = "";
    }
    setErrors(newErrors);
    return isValid;
  };

  const handleChange = (setter: (v: string) => void, field: keyof typeof errors) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setter(e.target.value);
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSave({
        type,
        shedule,
        days_attention,
        ...(initialData?.id ? { id: initialData.id } : {})
      });
    }
  };

  // Reset form on close
  const handleClose = () => {
    setType("");
    setShedule("");
    setDaysAttention("");
    setErrors({ type: "", shedule: "", days_attention: "" });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-md transform transition-all animate-fadeIn flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-navy-700 rounded-t-lg px-4 py-3 flex justify-between items-center text-white sticky top-0 z-10">
          <h3 className="text-lg font-bold flex items-center">
            <FaPlus className="mr-2" />
            {initialData ? "Edit Station" : "Add New Station"}
          </h3>
          <button 
            onClick={handleClose}
            className="text-white hover:text-gray-200 transition-colors"
          >
            <IoClose size={24} />
          </button>
        </div>
        {/* Scrollable content */}
        <div 
          ref={modalContentRef}
          className="overflow-y-auto p-6 flex-grow relative"
          style={{ scrollbarWidth: 'thin', scrollbarColor: '#cbd5e0 #f7fafc' }}
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="border-l-4 border-[#092360] pl-3 mb-6">
              <h4 className="font-semibold text-[#092360] text-lg">Station Details</h4>
              <p className="text-sm text-gray-500">Fill in the station information</p>
            </div>
            <div>
              <label htmlFor="type" className="block text-gray-700 text-sm font-medium mb-2">
                Type <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="type"
                name="type"
                value={type}
                onChange={handleChange(setType, "type")}
                placeholder="e.g. Bar, Kitchen, etc."
                className={`shadow-sm border rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360] ${
                  errors.type ? "border-red-500 bg-red-50" : "border-gray-300"
                }`}
              />
              {errors.type && (
                <p className="text-red-500 text-xs mt-1">{errors.type}</p>
              )}
            </div>
            <div>
              <label htmlFor="shedule" className="block text-gray-700 text-sm font-medium mb-2">
                Schedule <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="shedule"
                name="shedule"
                value={shedule}
                onChange={handleChange(setShedule, "shedule")}
                placeholder="e.g. 10:00 - 18:00"
                className={`shadow-sm border rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360] ${
                  errors.shedule ? "border-red-500 bg-red-50" : "border-gray-300"
                }`}
              />
              {errors.shedule && (
                <p className="text-red-500 text-xs mt-1">{errors.shedule}</p>
              )}
            </div>
            <div>
              <label htmlFor="days_attention" className="block text-gray-700 text-sm font-medium mb-2">
                Days of Attention <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="days_attention"
                name="days_attention"
                value={days_attention}
                onChange={handleChange(setDaysAttention, "days_attention")}
                placeholder="e.g. Monday to Friday"
                className={`shadow-sm border rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360] ${
                  errors.days_attention ? "border-red-500 bg-red-50" : "border-gray-300"
                }`}
              />
              {errors.days_attention && (
                <p className="text-red-500 text-xs mt-1">{errors.days_attention}</p>
              )}
            </div>
          </form>
        </div>
        {/* Sticky footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg flex justify-end sticky bottom-0">
          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="bg-amber-400 hover:bg-amber-500 text-black font-medium py-2 px-4 rounded-lg shadow-sm flex items-center transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <FaSpinner className="animate-spin mr-2" />
                Saving...
              </>
            ) : (
              <>
                <FaSave className="mr-2" />
                {initialData ? "Save Changes" : "Create Station"}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
