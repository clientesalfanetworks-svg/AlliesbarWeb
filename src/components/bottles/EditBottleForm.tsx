import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  bottleCategories,
  bottleColors,
  bottleContainers,
  bottleTypeCategories,
} from "@/core/models/bottle";
import { COUNTRIES } from "@/data/countries";
import { FormField } from "@/components/ui/FormField";
import { FloatingInput } from "@/components/ui/FloatingInput";
import { Select } from "@/components/ui/Select";
import { DateInput } from "@/components/ui/DateInput";
import { Button } from "@/components/ui/Button";
import {
  FaTimes,
  FaWineBottle,
  FaTag,
  FaBarcode,
  FaUpload,
  FaTrash,
  FaCube,
  FaRuler,
} from "react-icons/fa";
import { Toast } from "../ui/Toast";

// Reuse same schema as CreateBottleForm
const bottleSchema = z.object({
  name: z.string().min(1, "Name is required"),
  brand: z.string().min(1, "Brand is required"),
  type: z.string().min(1, "Type is required"),
  category: z.string().min(1, "Category is required"),
  color: z.string().min(1, "Color is required"),
  milliliters: z
    .number()
    .min(1, "Volume must be greater than 0")
    .transform((val) => Math.round(val * 100) / 100),
  height: z
    .number()
    .min(0.1, "Height must be greater than 0")
    .transform((val) => Math.round(val * 100) / 100),
  countryOfOrigin: z.string(),
  manufacture: z.string(),
  cost: z
    .number()
    .min(0, "Cost cannot be negative")
    .transform((val) => Math.round(val * 100) / 100),
  retailPrice: z
    .number()
    .min(0, "Retail price cannot be negative")
    .transform((val) => Math.round(val * 100) / 100),
  barcode: z.string().optional(),
  photo: z
    .string()
    .optional()
    .or(z.literal(""))
    .refine(
      (val) =>
        !val ||
        val === "" ||
        val.startsWith("/") ||
        val.startsWith("http") ||
        val.startsWith("data:"),
      { message: "Photo must be a URL or a valid path" }
    ),
  container: z.string().optional(),
  QRCode: z.string().optional(),
  productionDate: z.string().optional(),
  id: z.number().or(z.string()).optional(),
});

type BottleFormData = z.infer<typeof bottleSchema>;

interface EditBottleFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialValues: Partial<BottleFormData> & { id: number | string };
  /**
   * onUpdate receives (id, payload) and should return a Promise.
   * payload may be FormData if file present or a plain object otherwise.
   */
  onUpdate: (id: number | string, payload: any) => Promise<any>;
  loading?: boolean;
  onSuccess?: (updated: any) => void;
}

const EditBottleForm: React.FC<EditBottleFormProps> = ({
  isOpen,
  onClose,
  initialValues,
  onUpdate,
  loading = false,
  onSuccess,
}) => {
  const [imagePreview, setImagePreview] = useState<string | null>(
    initialValues?.photo || null
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [toastConfig, setToastConfig] = useState<{
    message: string;
    type?: "success" | "error";
    visible: boolean;
  }>({ message: "", type: undefined, visible: false });

  // local submitting state so the form shows loading and prevents double submits
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setImagePreview(initialValues?.photo || null);
    setSelectedFile(null);
  }, [initialValues, isOpen]);

  const validateCountry = (countryCode: string | undefined) => {
    if (
      countryCode &&
      COUNTRIES.some((country) => country.value === countryCode)
    ) {
      return countryCode;
    }
    return "US";
  };

  // Normaliza distintos formatos de fecha a "yyyy-MM-dd" para inputs <input type="date">
  const formatDateForInput = (d?: string | Date | null) => {
    const fallback = new Date().toISOString().split("T")[0];
    if (!d) return fallback;
    // ya está en yyyy-MM-dd
    if (typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
    // intentar parsear ISO / timestamps / Date strings
    const parsed =
      typeof d === "string"
        ? new Date(d)
        : d instanceof Date
        ? d
        : new Date(String(d));
    if (!isNaN(parsed.getTime())) return parsed.toISOString().split("T")[0];
    return fallback;
  };

  // Normalize initial values -> ensure numeric fields are numbers (not strings)
  const normalizedDefaults = {
    name: initialValues?.name || "",
    brand: initialValues?.brand || "",
    type: initialValues?.type || "DARK_BEER",
    category: initialValues?.category || "WHISKEY",
    color: initialValues?.color || "BLACK",
    milliliters: Number(initialValues?.milliliters),
    height: Number(initialValues?.height),
    countryOfOrigin: validateCountry(initialValues?.countryOfOrigin) || "US",
    manufacture: initialValues?.manufacture || "US",
    barcode: initialValues?.barcode || "",
    photo: initialValues?.photo || "",
    cost: Number(initialValues?.cost ?? 0),
    retailPrice: Number(initialValues?.retailPrice ?? 0),
    container: initialValues?.container || "BOTTLE",
    QRCode: initialValues?.QRCode || "",
    productionDate: formatDateForInput(initialValues?.productionDate),
  };

  const form = useForm<BottleFormData>({
    resolver: zodResolver(bottleSchema),
    defaultValues: normalizedDefaults,
  });

  // Resetear el formulario cuando cambien initialValues o se abra/cierre el modal
  useEffect(() => {
    form.reset({
      ...normalizedDefaults,
      milliliters: Number(
        initialValues?.milliliters ?? normalizedDefaults.milliliters
      ),
      height: Number(initialValues?.height ?? normalizedDefaults.height),
      cost: Number(initialValues?.cost ?? normalizedDefaults.cost),
      retailPrice: Number(
        initialValues?.retailPrice ?? normalizedDefaults.retailPrice
      ),
      productionDate: formatDateForInput(
        initialValues?.productionDate ?? normalizedDefaults.productionDate
      ),
    } as Partial<BottleFormData>);
  }, [initialValues, isOpen]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast("El archivo es demasiado grande. Máximo 5MB.", "error");
      return;
    }
    if (!file.type.startsWith("image/")) {
      showToast("Solo se permiten archivos de imagen.", "error");
      return;
    }
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setImagePreview(result);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview(null);
    setSelectedFile(null);
    form.setValue("photo", "");
    const fileInput = document.getElementById("photo-edit") as HTMLInputElement;
    if (fileInput) fileInput.value = "";
  };

  const showToast = (message: string, type?: "success" | "error") => {
    setToastConfig({ message, type, visible: true });
    setTimeout(() => setToastConfig((p) => ({ ...p, visible: false })), 3000);
  };

  const handleSubmit = async (data: BottleFormData) => {
    setIsSubmitting(true);
    try {
      // Build payload, include photoFile if new file selected
      let payload: any = {
        ...data,
        // Convertir valores numéricos a strings para el backend
        cost: String(data.cost),
        retailPrice: String(data.retailPrice),
      };

      if (selectedFile) {
        const fd = new FormData();
        Object.entries(payload).forEach(([k, v]) => {
          if (v === undefined || v === null) return;
          fd.append(k, String(v)); // Ya se están convirtiendo todos a String aquí
        });
        fd.append("photo", selectedFile);
        payload = fd;
      } else {
        // when no selectedFile, remove photo field to avoid overwriting existing url
        delete payload.photo;
      }
      if (typeof onUpdate !== "function") {
        throw new Error("onUpdate is not a function");
      }

      const resp = await onUpdate(initialValues.id, payload);

      showToast("Bottle updated", "success");
      if (onSuccess) onSuccess(resp);
      onClose();
      return resp;
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || err?.message || "Error updating bottle";
      showToast(msg, "error");
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const typeOptions = Object.entries(bottleTypeCategories).map(([key, value]) => ({
    value: key,
    label: value,
  }));
  const categoryOptions = Object.entries(bottleCategories).map(([k, v]) => ({
    value: k,
    label: v,
  }));
  const colorOptions = Object.entries(bottleColors).map(([k, v]) => ({
    value: k,
    label: v,
  }));
  const containerOptions = Object.entries(bottleContainers).map(([k, v]) => ({
    value: k,
    label: v,
  }));

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="bg-navy-700 text-white p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <FaWineBottle className="text-2xl" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Edit Bottle</h2>
                <p className="text-white/80 text-sm">Update bottle details</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg"
              disabled={loading}
            >
              <FaTimes className="text-xl" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              // Check for form validation errors
              form.trigger().then((isValid) => {
                if (isValid) {
                  // Process submission manually
                  const data = form.getValues();
                  handleSubmit(data);
                }
              });
            }}
            className="space-y-6"
          >
            {/* Reuse the same form sections as CreateBottleForm */}
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-primary border-b border-gray-200 pb-2">
                Basic Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FloatingInput
                  id="name"
                  label="Name"
                  registration={form.register("name")}
                  error={form.formState.errors.name}
                  icon={<FaTag />}
                  required
                  value={form.watch("name")}
                />
                <FloatingInput
                  id="brand"
                  label="Brand"
                  registration={form.register("brand")}
                  error={form.formState.errors.brand}
                  icon={<FaTag />}
                  required
                  value={form.watch("brand")}
                />
                <FormField label="Type" required>
                  <Select
                    name="category"
                    value={form.watch("category")}
                    onChange={(e) => form.setValue("category", e.target.value)}
                    options={typeOptions}
                    required
                  />
                </FormField>
                <FormField label="Category" required>
                  <Select
                    name="category"
                    value={form.watch("category")}
                    onChange={(e) => form.setValue("category", e.target.value)}
                    options={categoryOptions}
                    required
                  />
                </FormField>
              </div>
            </div>

            {/* Physical Properties */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-primary border-b border-gray-200 pb-2">
                Physical Properties
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  label="Volume (ml)"
                  required
                  error={form.formState.errors.milliliters?.message}
                >
                  <FloatingInput
                    id="milliliters"
                    label=""
                    type="number"
                    registration={form.register("milliliters", {
                      valueAsNumber: true,
                    })}
                    error={form.formState.errors.milliliters}
                    icon={<FaCube />}
                    min="1"
                    placeholder="750"
                  />
                </FormField>
                <FormField
                  label="Height (cm)"
                  required
                  error={form.formState.errors.height?.message}
                >
                  <FloatingInput
                    id="height"
                    label=""
                    registration={form.register("height", {
                      valueAsNumber: true,
                    })}
                    type="number"
                    error={form.formState.errors.height}
                    icon={<FaRuler />}
                    min="0.1"
                    step="0.1"
                    placeholder="25.0"
                  />
                </FormField>
                <FormField label="Color" required>
                  <Select
                    name="color"
                    value={form.watch("color")}
                    onChange={(e) => form.setValue("color", e.target.value)}
                    options={colorOptions}
                    required
                  />
                </FormField>
              </div>
            </div>

            {/* Additional fields & image upload (similar to CreateBottleForm) */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-primary border-b border-gray-200 pb-2">
                Additional Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full ">
                <div className="md:col-span-1">
                  <FormField label="Bottle Photo">
                    <div className="space-y-2">
                      {!imagePreview && (
                        <div
                          className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-primary transition-colors cursor-pointer aspect-[3/4] flex flex-col items-center justify-center"
                          onClick={() =>
                            document.getElementById("photo-edit")?.click()
                          }
                        >
                          <input
                            type="file"
                            id="photo-edit"
                            accept="image/*"
                            className="hidden"
                            onChange={handleImageUpload}
                          />
                          <div className="flex flex-col items-center space-y-2">
                            <FaUpload className="text-2xl text-gray-400" />
                            <p className="text-xs text-gray-600 text-center">
                              Click to upload
                            </p>
                            <p className="text-xs text-gray-500 text-center">
                              PNG, JPG up to 5MB
                            </p>
                          </div>
                        </div>
                      )}
                      {imagePreview && (
                        <div className="relative">
                          <div className="border border-gray-300 rounded-lg overflow-hidden aspect-[3/4]">
                            <img
                              src={imagePreview}
                              alt="Bottle Preview"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={removeImage}
                            className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-md"
                            title="Remove image"
                          >
                            <FaTrash className="text-xs" />
                          </button>
                        </div>
                      )}
                    </div>
                  </FormField>
                </div>

                <div className="md:col-span-2 flex flex-col gap-10 pt-6 h-full  w-full md:pl-20">
                  <FormField label="Container Type" required>
                    <Select
                      name="container"
                      value={form.watch("container") || "BOTTLE"}
                      onChange={(e) =>
                        form.setValue("container", e.target.value)
                      }
                      options={containerOptions}
                      required
                    />
                  </FormField>

                  <FloatingInput
                    id="barcode"
                    label="Barcode"
                    registration={form.register("barcode")}
                    icon={<FaBarcode />}
                  />

                  {/* Pricing Information */}
                  <div className="grid grid-cols-2 gap-4">
                    <FloatingInput
                      id="cost"
                      label="Cost"
                      type="number"
                      registration={form.register("cost", {
                        valueAsNumber: true,
                      })}
                      error={form.formState.errors.cost}
                      icon={<span className="text-sm font-medium">$</span>}
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                    />

                    <FloatingInput
                      id="retailPrice"
                      label="Retail Price"
                      type="number"
                      registration={form.register("retailPrice", {
                        valueAsNumber: true,
                      })}
                      error={form.formState.errors.retailPrice}
                      icon={<span className="text-sm font-medium">$</span>}
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                    />
                  </div>

                  <FormField label="Production Date">
                    <DateInput
                      name="productionDate"
                      value={form.watch("productionDate") || ""}
                      onChange={(e) =>
                        form.setValue("productionDate", e.target.value)
                      }
                    />
                  </FormField>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
              <Button
                type="button"
                variant="secondary"
                onClick={onClose}
                disabled={isSubmitting || loading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={isSubmitting || loading}
                disabled={isSubmitting || loading}
              >
                Save changes
              </Button>
            </div>
          </form>
        </div>
      </div>

      {toastConfig.visible && (
        <Toast message={toastConfig.message} type={toastConfig.type} />
      )}
    </div>
  );
};

export default EditBottleForm;
