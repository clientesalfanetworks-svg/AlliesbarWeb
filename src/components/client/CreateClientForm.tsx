import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { FloatingInput } from "@/components/ui/FloatingInput";
import { Button } from "@/components/ui/Button";
import { COUNTRIES } from "@/data/countries";
import { Select } from "@/components/ui/Select";
import { FaUserTie, FaImage } from "react-icons/fa";
import ImageView from "@/components/ui/ImageView";

export interface CreateClientFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  initialData?: any;
  loading?: boolean;
}

const paymentMethods = [
  { value: "CASH", label: "Cash" },
  { value: "CARD", label: "Card" },
  { value: "TRANSFER", label: "Transfer" },
];

function formatDate(dateStr?: string) {
  if (!dateStr) return "";
  return dateStr.split("T")[0];
}
function formatTime(timeStr?: string) {
  if (!timeStr) return "";
  // If format is "23:59:59", take only "23:59"
  return timeStr.length > 5 ? timeStr.slice(0, 5) : timeStr;
}

const getInitialFormData = (data?: any) => ({
  name: data?.name || "",
  email: data?.email || "",
  country_code: data?.country_code || "MX",
  whatsapp: data?.whatsapp || "",
  address: data?.address || "",
  logo: data?.logo || "",
  username: data?.username || "",
  password: data?.password || "",
  city: data?.city || "",
  validity_date: formatDate(data?.validity_date),
  validity_time: formatTime(data?.validity_time),
  method_payment: data?.method_payment || "CASH",
  date_payment: formatDate(data?.date_payment),
});

export const CreateClientForm: React.FC<CreateClientFormProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
}) => {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState,
    getFieldState,
  } = useForm({
    defaultValues: getInitialFormData(initialData),
  });

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  // Solo resetea el formulario cuando cambian los datos iniciales o se abre/cierra el modal
  useEffect(() => {
    reset(getInitialFormData(initialData));
  }, [initialData, open, reset]);

  // Solo actualiza el preview del logo cuando cambia el archivo
  useEffect(() => {
    if (logoFile) {
      const url = URL.createObjectURL(logoFile);
      setLogoPreview(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setLogoPreview(initialData?.logo || null);
    }
  }, [logoFile, initialData]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-lg mx-2 overflow-y-auto max-h-[95vh]">
        {/* Improved Header */}
        <div className="bg-navy-700 text-white p-6 rounded-t-lg flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg flex items-center justify-center">
              {logoFile ? (
                // local file preview (blob URL)
                <img
                  src={logoPreview!}
                  alt="Logo"
                  className="w-10 h-10 rounded-lg object-cover"
                />
              ) : logoPreview ? (
                // server image path -> let ImageView fetch it (calls API)
                <ImageView
                  src={logoPreview}
                  alt="Logo"
                  className="w-10 h-10 rounded-lg object-cover"
                />
              ) : (
                <FaUserTie className="text-2xl" />
              )}
            </div>
            <div>
              <h2 className="text-2xl font-bold">
                {initialData ? "Edit Client" : "Add Client"}
              </h2>
              <p className="text-white/80 text-sm">
                {initialData
                  ? "Modify client data."
                  : "Complete all fields to register a new client."}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            disabled={loading}
            aria-label="Close"
          >
            <span className="text-xl font-bold">&times;</span>
          </button>
        </div>
        {/* Form */}
        <div className="p-4 sm:p-6">
          <form
            onSubmit={handleSubmit((formData) =>
              onSubmit({ ...formData, logoFile })
            )}
            className="space-y-3"
          >
            <FloatingInput
              id={`name-${open ? "modal" : "form"}`}
              label="Name"
              registration={register("name", { required: true })}
              required
              error={getFieldState("name", formState).error}
              value={watch("name")}
            />
            {!initialData && (
              <FloatingInput
                id={`email-${open ? "modal" : "form"}`}
                label="Email"
                registration={register("email", { required: true })}
                required
                error={getFieldState("email", formState).error}
                type="email"
                value={watch("email")}
              />
            )}
            <Select
              name="country_code"
              value={watch("country_code")}
              onChange={(e) => setValue("country_code", e.target.value)}
              options={COUNTRIES.filter(
                (country, idx, arr) =>
                  arr.findIndex((c) => c.value === country.value) === idx
              ).map((c) => ({ value: c.value, label: c.title }))}
              required
            />
            <FloatingInput
              id="whatsapp"
              label="WhatsApp"
              registration={register("whatsapp", { required: true })}
              required
              error={getFieldState("whatsapp", formState).error}
            />
            <FloatingInput
              id="address"
              label="Address"
              registration={register("address", { required: true })}
              required
              error={getFieldState("address", formState).error}
            />
            <div>
              <label className="block text-sm font-medium mb-1">Logo</label>
              <div
                className="flex flex-col items-center justify-center border-2 border-dashed border-accent rounded-2xl p-4 cursor-pointer bg-gray-50 hover:bg-gray-100 transition"
                onClick={() => document.getElementById("logo-upload")?.click()}
              >
                {logoPreview ? (
                  logoFile ? (
                    <img
                      src={logoPreview}
                      alt="Logo preview"
                      className="w-24 h-24 object-cover rounded-xl mb-2"
                    />
                  ) : (
                    <ImageView
                      src={logoPreview}
                      alt="Logo preview"
                      className="w-24 h-24 object-cover rounded-xl mb-2"
                    />
                  )
                ) : (
                  <div className="flex flex-col items-center">
                    <FaImage className="text-4xl text-accent mb-2" />
                    <span className="text-gray-500 text-sm">
                      Click to upload logo
                    </span>
                  </div>
                )}
                <input
                  id="logo-upload"
                  name="logo"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                />
              </div>
            </div>
            {initialData && (
              <FloatingInput
                id="username"
                label="Username"
                registration={register("username", { required: true })}
                required
                error={getFieldState("username", formState).error}
              />
            )}
            <FloatingInput
              id={`city-${open ? "modal" : "form"}`}
              label="City"
              registration={register("city", { required: true })}
              required
              error={getFieldState("city", formState).error}
              value={watch("city")}
            />
            <FloatingInput
              id="validity_date"
              label="Validity Date"
              registration={register("validity_date", { required: true })}
              required
              error={getFieldState("validity_date", formState).error}
              type="date"
            />
            <FloatingInput
              id="validity_time"
              label="Validity Time"
              registration={register("validity_time", { required: true })}
              required
              error={getFieldState("validity_time", formState).error}
              type="time"
              min={"00:00"}
              max={"23:59"}
            />
            <Select
              name="method_payment"
              value={watch("method_payment")}
              onChange={(e) => setValue("method_payment", e.target.value)}
              options={paymentMethods}
              required
              registration={register("method_payment", { required: true })}
            />
            <FloatingInput
              id="date_payment"
              label="Payment Date"
              registration={register("date_payment", { required: true })}
              required
              error={getFieldState("date_payment", formState).error}
              type="date"
            />
            <div className="flex flex-col sm:flex-row justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="secondary"
                onClick={onClose}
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
                {loading ? "Saving..." : "Save"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
