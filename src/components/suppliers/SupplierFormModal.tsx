import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import type { Supplier, CreateSupplier, UpdateSupplier } from "@/core/models/suppliers";
import { FloatingInput } from "@/components/ui/FloatingInput";
import { Button } from "@/components/ui/Button";
import { FaTimes, FaBuilding } from "react-icons/fa";

interface SupplierFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateSupplier | UpdateSupplier) => Promise<void>;
  supplier?: Supplier | null;
  loading?: boolean;
}

const getInitialFormData = (supplier?: Supplier | null) => ({
  name: supplier?.name || "",
  person_contact: supplier?.person_contact || "",
  email: supplier?.email || "",
  phone: supplier?.phone || "",
  address: supplier?.address || "",
  country: supplier?.country || "",
  city: supplier?.city || "",
  rfc_nif: supplier?.rfc_nif || "",
  status: supplier?.status ?? true,
});

const SupplierFormModal: React.FC<SupplierFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  supplier,
  loading = false,
}) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const isEditing = !!supplier;

  // Configurar react-hook-form
  const { 
    register, 
    handleSubmit: hookFormSubmit, 
    reset, 
    formState: { errors } 
  } = useForm<CreateSupplier>({
    defaultValues: getInitialFormData(supplier),
    mode: "onSubmit",
    reValidateMode: "onChange"
  });

  // Control animations and reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true);
      document.body.style.overflow = 'hidden';
      reset(getInitialFormData(supplier));
    } else {
      setIsAnimating(false);
      document.body.style.overflow = '';
    }
    
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, supplier, reset]);

  // NOTE: removed click-outside listener so modal only closes via X or Cancel

  const handleClose = () => {
    if (loading) return;
    setIsAnimating(false);
    setTimeout(() => onClose(), 200);
  };

  const processForm = async (data: CreateSupplier) => {
    try {
      await onSubmit(data);
      handleClose();
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };

  if (!isOpen && !isAnimating) return null;

  return (
    <div className={`fixed inset-0 bg-black/50 flex items-center justify-center z-50 transition-opacity duration-300 ${
      isAnimating ? 'opacity-100' : 'opacity-0'
    }`}>
      <div 
        ref={modalRef}
        className={`w-full max-w-2xl mx-2 bg-white rounded-lg shadow-lg transition-all duration-300 overflow-hidden ${
          isAnimating ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
      >
        {/* Header */}
        <div className="bg-navy-700 text-white p-6 rounded-t-lg flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <FaBuilding className="text-2xl" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">
                {isEditing ? "Edit Supplier" : "Create Supplier"}
              </h2>
              <p className="text-white/80 text-sm">
                {isEditing 
                  ? "Modify supplier details and information." 
                  : "Complete all fields to create a new supplier."}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            disabled={loading}
            aria-label="Close"
          >
            <FaTimes className="text-xl" />
          </button>
        </div>

        {/* Form */}
        <div className="p-4 sm:p-6 max-h-[80vh] overflow-y-auto">
          <form onSubmit={hookFormSubmit(processForm)} className="space-y-4">
            
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FloatingInput
                id="supplier-name"
                label="Company Name"
                required
                error={errors.name}
                registration={register("name", { 
                  required: "Company name is required",
                  minLength: { value: 2, message: "Name must be at least 2 characters" }
                })}
              />

              <FloatingInput
                id="supplier-contact"
                label="Contact Person"
                error={errors.person_contact}
                registration={register("person_contact")}
              />
            </div>

            {/* Contact Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FloatingInput
                id="supplier-email"
                label="Email"
                type="email"
                required
                error={errors.email}
                registration={register("email", { 
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Invalid email format"
                  }
                })}
              />

              <FloatingInput
                id="supplier-phone"
                label="Phone"
                type="tel"
                required
                error={errors.phone}
                registration={register("phone", { 
                  required: "Phone is required",
                  minLength: { value: 10, message: "Phone must be at least 10 digits" }
                })}
              />
            </div>

            {/* Location Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FloatingInput
                id="supplier-country"
                label="Country"
                required
                error={errors.country}
                registration={register("country", { 
                  required: "Country is required",
                  minLength: { value: 2, message: "Country must be at least 2 characters" }
                })}
              />

              <FloatingInput
                id="supplier-city"
                label="City"
                error={errors.city}
                registration={register("city")}
              />
            </div>

            {/* RFC/NIF */}
            <FloatingInput
              id="supplier-rfc"
              label="RFC/NIF/Tax ID"
              error={errors.rfc_nif}
              registration={register("rfc_nif")}
            />

            {/* Address */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Address
              </label>
              <textarea
                {...register("address")}
                rows={3}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-accent focus:border-accent resize-none"
                placeholder="Full address..."
              />
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-6 border-t border-gray-200">
              <Button
                type="button"
                variant="secondary"
                onClick={handleClose}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={loading}
                disabled={loading}
              >
                {loading ? "Processing..." : isEditing ? "Update Supplier" : "Create Supplier"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SupplierFormModal;