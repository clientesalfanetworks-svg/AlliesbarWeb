import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  bottleCategories,
  bottleColors,
  bottleContainers,
  bottleTypeCategories,
} from "@/core/models/bottle";
import CountrySelector from "@/components/ui/countrySelector";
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
import { MdOutlineAttachMoney } from "react-icons/md";
import { IoIosPricetag } from "react-icons/io";
import { useBottlesCatalog } from "@/context/BottlesCatalogProvider";
import { Toast } from "../ui/Toast";

// Define dos esquemas: uno para crear y otro para editar
const bottleCreateSchema = z.object({
  name: z.string().min(1, "Name is required"),
  brand: z.string().min(1, "Brand is required"),
  type: z.string().min(1, "Type is required"),
  category: z.string().min(1, "Category is required"),
  color: z.string().min(1, "Color is required"),
  milliliters: z.number().min(1, "Volume must be greater than 0"),
  height: z.number().min(0, "Height must be greater than 0"),
  countryOfOrigin: z.string(),
  manufacture: z.string(),
  cost: z.number().min(0, "Cost cannot be negative"),
  retailPrice: z.number().min(0, "Retail price cannot be negative"),
  barcode: z.string().optional(),
  photo: z.string().optional(),
  container: z.string().optional(),
  QRCode: z.string().optional(),
  productionDate: z.string().optional(),
  id: z.number().or(z.string()).optional(),
});

type BottleFormData = z.infer<typeof bottleCreateSchema>;

interface CreateBottleFormProps {
  onClose: () => void;
  onSuccess?: (bottle: any) => void;
  isOpen: boolean;
  initialValues?: Partial<BottleFormData>;
  editMode?: boolean;
}

const CreateBottleForm: React.FC<CreateBottleFormProps> = ({
  onClose,
  onSuccess,
  isOpen,
  initialValues,
  editMode = false,
}) => {
  const { createBottle, updateBottle, loading } = useBottlesCatalog();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [toastConfig, setToastConfig] = useState<{
    message: string;
    type?: "success" | "error";
    visible: boolean;
  }>({
    message: "",
    type: undefined,
    visible: false,
  });

  const validateCountry = (countryCode: any) => {
    // acepta string o objeto { value, label }
    if (!countryCode) return "US";
    if (typeof countryCode === "string") {
      return COUNTRIES.some((c) => c.value === countryCode)
        ? countryCode
        : "US";
    }
    if (typeof countryCode === "object" && "value" in countryCode) {
      const v = countryCode.value;
      return COUNTRIES.some((c) => c.value === v) ? v : "US";
    }
    return "US";
  };

  const parseContainer = (v: any) => {
    if (v === undefined || v === null) return "BOTTLE";
    if (typeof v === "string") return v;
    if (typeof v === "object" && "value" in v) return String(v.value);
    return String(v);
  };

  const defaultValues = {
    name: initialValues?.name ?? "",
    brand: initialValues?.brand ?? "",
    type: initialValues?.type ?? "DARK_BEER",
    category: initialValues?.category ?? "WHISKEY",
    color: initialValues?.color ?? "BLACK",
    milliliters: initialValues?.milliliters,
    height: initialValues?.height ?? 0.1,
    countryOfOrigin: validateCountry(initialValues?.countryOfOrigin),
    manufacture: validateCountry(initialValues?.manufacture),
    barcode: initialValues?.barcode ?? "",
    photo: initialValues?.photo ?? "",
    cost: initialValues?.cost ?? 0,
    retailPrice: initialValues?.retailPrice ?? 0,
    container: parseContainer(initialValues?.container) ?? "BOTTLE",
    QRCode: initialValues?.QRCode ?? "",
    productionDate:
      initialValues?.productionDate ?? new Date().toISOString().split("T")[0],
  };

  // Usa solo el esquema de creación para evitar problemas de tipos
  const form = useForm<BottleFormData>({
    resolver: zodResolver(bottleCreateSchema),
    defaultValues,
  });

  // Resetear formulario y estado cuando se cierre el modal
  useEffect(() => {
    if (!isOpen) {
      // reset a los valores por defecto (recalcula defaultValues basados en initialValues/undefined)
      form.reset(defaultValues);
      form.clearErrors();
      setImagePreview(null);
      setSelectedFile(null);
      const fileInput = document.getElementById("photo") as HTMLInputElement | null;
      if (fileInput) fileInput.value = "";
    } else if (isOpen && initialValues) {
      // Mover la lógica de reset AQUÍ, cuando se abre el modal
      form.reset({
        name: initialValues.name ?? "",
        brand: initialValues.brand ?? "",
        type: initialValues.type ?? "DARK_BEER",
        category: initialValues.category ?? "WHISKEY",
        color: initialValues.color ?? "BLACK",
        milliliters: initialValues.milliliters,
        height: initialValues.height ?? 0.1,
        countryOfOrigin: validateCountry(initialValues.countryOfOrigin),
        manufacture: validateCountry(initialValues.manufacture),
        barcode: initialValues.barcode ?? "",
        photo: initialValues.photo ?? "",
        cost: initialValues.cost ?? 0,
        retailPrice: initialValues.retailPrice ?? 0,
        container: parseContainer(initialValues.container) ?? "BOTTLE",
        QRCode: initialValues.QRCode ?? "",
        productionDate: initialValues.productionDate
          ? initialValues.productionDate.split("T")[0]
          : new Date().toISOString().split("T")[0],
      });

      // Si hay foto existente, mostrarla
      if (initialValues.photo && !selectedFile) {
        setImagePreview(initialValues.photo);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialValues?.id]);

  const handleCountryChange =
    (field: "countryOfOrigin" | "manufacture") => (value: string) => {
      form.setValue(field, value);
    };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validar tamaño del archivo (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setToastConfig({
          message: "El archivo es demasiado grande. Máximo 5MB.",
          type: "error",
          visible: true,
        });
        return;
      }

      // Validar tipo de archivo
      if (!file.type.startsWith("image/")) {
        setToastConfig({
          message: "Solo se permiten archivos de imagen.",
          type: "error",
          visible: true,
        });
        return;
      }

      // Guardar el archivo para enviar al servidor
      setSelectedFile(file); // Guardar el archivo real

      // Crear preview para mostrar en el UI
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImagePreview(result);
        // NO establecer photo en el formulario aquí
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImagePreview(null);
    setSelectedFile(null); // Limpiar archivo
    form.setValue("photo", "");
    // Limpiar el input file
    const fileInput = document.getElementById("photo") as HTMLInputElement;
    if (fileInput) {
      fileInput.value = "";
    }
  };

  // Función para mostrar toast
  const showToast = (message: string, type?: "success" | "error") => {
    setToastConfig({ message, type, visible: true });
    // Auto-ocultar después de 3 segundos
    setTimeout(() => {
      setToastConfig((prev) => ({ ...prev, visible: false }));
    }, 3000);
  };

  // Submit: solo requiere foto en modo crear
  const onSubmit = async (data: BottleFormData) => {
    try {
      if (editMode) {
        // En edición, no requiere foto ni ningún campo
        const payload: any = { ...defaultValues, ...data };
        // si hay un archivo nuevo, enviar el File (no base64) para que el servicio lo adjunte como multipart/form-data
    if (selectedFile) {
          payload.photo = selectedFile;
        }
        if (typeof initialValues?.id === "number") {
          await updateBottle(initialValues.id, payload as any);
        } else if (
          typeof initialValues?.id === "string" &&
          !isNaN(Number(initialValues.id))
        ) {
          await updateBottle(Number(initialValues.id), payload as any);
        } else {
          throw new Error("Invalid bottle ID for update.");
        }
        showToast("Bottle updated successfully", "success");
        if (onSuccess) onSuccess(payload);
        onClose();
        return;
      }

      // En creación, sí requiere foto
      if (!selectedFile) {
        showToast("La foto es requerida", "error");
        return;
      }
      const bottleData = { ...data, photo: selectedFile };
      const createdBottle = await createBottle(bottleData as any);
      showToast("Bottle created successfully", "success");
      if (onSuccess) onSuccess(createdBottle);
      onClose();
      form.reset();
      setImagePreview(null);
      setSelectedFile(null);
    } catch (error: any) {
      showToast(error?.message || "Error", "error");
    }
  };

  if (!isOpen) return null;

  // Transform options
  const typeOptions = Object.entries(bottleTypeCategories).map(([key, value]) => ({
    value: key,
    label: value,
  }));

  const categoryOptions = Object.entries(bottleCategories).map(
    ([key, value]) => ({
      value: key,
      label: value,
    })
  );

  const colorOptions = Object.entries(bottleColors).map(([key, value]) => ({
    value: key,
    label: value,
  }));

  const containerOptions = Object.entries(bottleContainers).map(
    ([key, value]) => ({
      value: key,
      label: value,
    })
  );

  // Handler para limitar decimales en tiempo real
  const handleNumberInput =
    (field: keyof BottleFormData) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      let value = e.target.value;

      // Si hay punto decimal, limitar a 2 decimales
      if (value.includes(".")) {
        const parts = value.split(".");
        if (parts[1] && parts[1].length > 2) {
          value = parts[0] + "." + parts[1].substring(0, 2);
          e.target.value = value;
        }
      }

      // Convertir a número y actualizar el formulario
      const numValue = parseFloat(value) || 0;
      form.setValue(field, numValue as any);
    };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="bg-navy-700 text-white p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <FaWineBottle className="text-2xl" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">
                  {editMode ? "Edit Bottle" : "Add New Bottle"}
                </h2>
                <p className="text-white/80 text-sm">
                  Create a new bottle entry for your inventory
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              disabled={loading}
            >
              <FaTimes className="text-xl" />
            </button>
          </div>
        </div>

        {/* Form */}
        <div className="p-6">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
                      onChange: handleNumberInput("milliliters"),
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
                      onChange: handleNumberInput("height"),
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

            {/* Origin Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-primary border-b border-gray-200 pb-2">
                Origin Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Country of Origin">
                  <CountrySelector
                    id="countryOfOrigin"
                    onChange={handleCountryChange("countryOfOrigin")}
                    name="countryOfOrigin"
                    selectedValue={
                      COUNTRIES.find(
                        (option) =>
                          option.value === form.watch("countryOfOrigin")
                      ) || COUNTRIES[0]
                    }
                  />
                </FormField>

                <FormField label="Manufacture">
                  <CountrySelector
                    id="manufacture"
                    onChange={handleCountryChange("manufacture")}
                    name="manufacture"
                    selectedValue={
                      COUNTRIES.find(
                        (option) => option.value === form.watch("manufacture")
                      ) || COUNTRIES[0]
                    }
                  />
                </FormField>
              </div>
            </div>

            {/* Pricing */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-primary border-b border-gray-200 pb-2">
                Pricing
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  label="Cost"
                  required
                  error={form.formState.errors.cost?.message}
                >
                  <FloatingInput
                    id="cost"
                    label=""
                    registration={form.register("cost", {
                      onChange: handleNumberInput("cost"),
                    })}
                    error={form.formState.errors.cost}
                    icon={<MdOutlineAttachMoney />}
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                  />
                </FormField>

                <FormField
                  label="Retail Price"
                  required
                  error={form.formState.errors.retailPrice?.message}
                >
                  <FloatingInput
                    id="retailPrice"
                    label=""
                    registration={form.register("retailPrice", {
                      onChange: handleNumberInput("retailPrice"),
                    })}
                    error={form.formState.errors.retailPrice}
                    type="number"
                    icon={<IoIosPricetag />}
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                  />
                </FormField>
              </div>
            </div>

            {/* Additional Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-primary border-b border-gray-200 pb-2">
                Additional Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full ">
                {/* Image Upload con Preview - Vertical */}
                <div className="md:col-span-1">
                  <FormField label="Bottle Photo">
                    <div className="space-y-2">
                      {!imagePreview && (
                        <div
                          className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-primary transition-colors cursor-pointer aspect-[3/4] flex flex-col items-center justify-center"
                          onClick={() =>
                            document.getElementById("photo")?.click()
                          }
                        >
                          <input
                            type="file"
                            id="photo"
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
                      {/* Image Preview - Vertical */}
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

                {/* Campos adicionales - Ocupa 1 columnas */}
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

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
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
                {editMode ? "Save Changes" : "Create Bottle"}
              </Button>
            </div>
          </form>
        </div>
      </div>
      {/* Renderizar el Toast cuando sea visible */}
      {toastConfig.visible && (
        <Toast message={toastConfig.message} type={toastConfig.type} />
      )}
    </div>
  );
};

export default CreateBottleForm;
