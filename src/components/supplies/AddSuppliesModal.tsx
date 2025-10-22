import React, { useEffect, useState, useRef } from "react";
import type { Supply } from "@/context/SuppliesContext";
import { TypeSupplies, TypeSuppliesOptions } from "@/core/models/supplies";
import { FaTimes, FaBoxOpen } from "react-icons/fa";

interface SuppliesFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  supply: Supply | null;
  isEditing: boolean;
  isLoading: boolean;
}

const SuppliesFormModal: React.FC<SuppliesFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  supply,
  isEditing,
  isLoading,
}) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const modalRef = useRef<HTMLDivElement | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    type: TypeSupplies.OTHERS,
    expiration_date: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true);
      document.body.style.overflow = "hidden";
    } else {
      setIsAnimating(false);
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    if (supply && isEditing) {
      const formattedDate = supply.expiration_date
        ? supply.expiration_date.split("T")[0]
        : "";

      setFormData({
        name: supply.name || "",
        type: supply.type || TypeSupplies.OTHERS,
        expiration_date: formattedDate,
      });
    } else {
      setFormData({
        name: "",
        type: TypeSupplies.OTHERS,
        expiration_date: "",
      });
    }

    setErrors({});
  }, [supply, isEditing, isOpen]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!formData.type) {
      newErrors.type = "Type is required";
    }

    if (!formData.expiration_date) {
      newErrors.expiration_date = "Expiration date is required";
    } else {
      const selectedDate = new Date(formData.expiration_date);
      if (isNaN(selectedDate.getTime())) {
        newErrors.expiration_date = "Invalid date format";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(formData);
  };

  const handleClose = () => {
    if (isLoading) return;
    setIsAnimating(false);
    setTimeout(() => onClose(), 150);
  };

  if (!isOpen && !isAnimating) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${
        isAnimating ? "opacity-100" : "opacity-0"
      } bg-black/50 transition-opacity`}
    >
      <div
        ref={modalRef}
        className={`w-full max-w-md mx-2 bg-white rounded-lg shadow-lg transform transition-all duration-200 overflow-hidden ${
          isAnimating ? "scale-100 opacity-100" : "scale-95 opacity-0"
        }`}
      >
        {/* Header con ícono y botón X */}
        <div className="bg-navy-700 text-white px-6 py-4 rounded-t-lg flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <FaBoxOpen className="text-2xl" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">
                {isEditing ? "Edit Supply" : "Add New Supply"}
              </h3>
              <p className="text-white/80 text-sm">
                {isEditing ? "Update supply details" : "Provide supply information"}
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            aria-label="Close"
            disabled={isLoading}
          >
            <FaTimes className="text-xl" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-4">
            {/* Name field */}
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Name <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-navy-700 focus:border-navy-700 ${
                  errors.name ? "border-red-500" : "border-gray-300"
                }`}
                disabled={isLoading}
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name}</p>
              )}
            </div>

            {/* Type field */}
            <div>
              <label
                htmlFor="type"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Type <span className="text-red-600">*</span>
              </label>
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-navy-700 focus:border-navy-700 ${
                  errors.type ? "border-red-500" : "border-gray-300"
                }`}
                disabled={isLoading}
              >
                {Object.entries(TypeSuppliesOptions).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              {errors.type && (
                <p className="mt-1 text-sm text-red-600">{errors.type}</p>
              )}
            </div>

            {/* Expiration date field */}
            <div>
              <label
                htmlFor="expiration_date"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Expiration Date <span className="text-red-600">*</span>
              </label>
              <input
                type="date"
                id="expiration_date"
                name="expiration_date"
                value={formData.expiration_date}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-navy-700 focus:border-navy-700 ${
                  errors.expiration_date ? "border-red-500" : "border-gray-300"
                }`}
                disabled={isLoading}
              />
              {errors.expiration_date && (
                <p className="mt-1 text-sm text-red-600">{errors.expiration_date}</p>
              )}
            </div>
          </div>

          <div className="mt-6 flex justify-end space-x-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-navy-700 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-navy-800 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? (isEditing ? "Updating..." : "Saving...") : isEditing ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SuppliesFormModal;