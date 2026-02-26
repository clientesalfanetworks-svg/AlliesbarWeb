import { useState, useCallback } from "react";
import { usePhysicalInventories } from "@/context/PhysicalInventoryContext";
import type {
  CreatePhysicalInventoryDto,
  UpdatePhysicalInventoryDto,
} from "@/core/models/physicalInventory";

interface ValidationErrors {
  name?: string;
  date?: string;
  time?: string;
  details?: string;
}

interface FormData {
  name?: string;
  date: string;
  time: string;
  is_baseline: boolean;
  id_station?: number;
  details: Array<{
    id_bottle: number;
    quantity: number;
    cost?: number;
  }>;
}

/**
 * Hook for managing Physical Inventory form state and operations
 * Now supports header + details model
 */
export const usePhysicalInventory = () => {
  const {
    createPhysicalInventory,
    updatePhysicalInventory,
    deletePhysicalInventory,
    fetchPhysicalInventoryById,
    loading,
    error: contextError,
    successMessage,
    clearMessages,
  } = usePhysicalInventories();

  const [formData, setFormData] = useState<FormData>({
    name: undefined,
    date: new Date().toISOString().split("T")[0], // YYYY-MM-DD
    time: new Date().toTimeString().slice(0, 5), // HH:mm
    is_baseline: false,
    id_station: undefined,
    details: [],
  });

  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  /**
   * Validate form data
   */
  const validate = useCallback((): boolean => {
    const errors: ValidationErrors = {};

    // Date validation
    if (!formData.date) {
      errors.date = "Date is required";
    }

    // Time validation
    if (!formData.time) {
      errors.time = "Time is required";
    }

    // Details validation
    if (!formData.details || formData.details.length === 0) {
      errors.details = "At least one detail item is required";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData]);

  /**
   * Update form field
   */
  const updateField = useCallback(
    <K extends keyof FormData>(field: K, value: FormData[K]) => {
      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }));
      // Clear validation error for this field if it exists
      if (field in validationErrors) {
        setValidationErrors((prev) => ({
          ...prev,
          [field]: undefined,
        }));
      }
    },
    [validationErrors]
  );

  /**
   * Add detail to the inventory
   */
  const addDetail = useCallback((detail: { id_bottle: number; quantity: number; cost?: number }) => {
    setFormData((prev) => ({
      ...prev,
      details: [...prev.details, detail],
    }));
  }, []);

  /**
   * Remove detail from the inventory by index
   */
  const removeDetail = useCallback((index: number) => {
    setFormData((prev) => ({
      ...prev,
      details: prev.details.filter((_, i) => i !== index),
    }));
  }, []);

  /**
   * Update a specific detail by index
   */
  const updateDetail = useCallback((index: number, detail: { id_bottle: number; quantity: number; cost?: number }) => {
    setFormData((prev) => ({
      ...prev,
      details: prev.details.map((d, i) => (i === index ? detail : d)),
    }));
  }, []);

  /**
   * Set multiple details at once (useful for pending loads)
   */
  const setDetails = useCallback((details: Array<{ id_bottle: number; quantity: number; cost?: number }>) => {
    setFormData((prev) => ({
      ...prev,
      details,
    }));
  }, []);

  /**
   * Reset form to initial state
   */
  const resetForm = useCallback(() => {
    setFormData({
      name: undefined,
      date: new Date().toISOString().split("T")[0],
      time: new Date().toTimeString().slice(0, 5),
      is_baseline: false,
      details: [],
    });
    setValidationErrors({});
    clearMessages();
  }, [clearMessages]);

  /**
   * Load existing physical inventory data into form
   */
  const loadPhysicalInventory = useCallback(
    async (id: number) => {
      try {
        const inventory = await fetchPhysicalInventoryById(id);
        if (inventory) {
          // Convert date from ISO string to YYYY-MM-DD format if needed
          const dateValue = inventory.date.includes('T') 
            ? inventory.date.split('T')[0] 
            : inventory.date;
            
          setFormData({
            name: inventory.name,
            date: dateValue,
            time: inventory.time,
            is_baseline: inventory.is_baseline,
            details: inventory.details?.map(d => ({
              id_bottle: d.id_bottle,
              quantity: d.quantity,
              cost: d.cost,
            })) || [],
          });
        }
      } catch (err) {
        console.error("Error loading physical inventory:", err);
      }
    },
    [fetchPhysicalInventoryById]
  );

  /**
   * Submit form for creating new physical inventory
   * @param overrideData - Optional data to use instead of formData (useful for immediate submission)
   */
  const handleCreate = useCallback(async (overrideData?: Partial<FormData>) => {
    const dataToUse = overrideData ? { ...formData, ...overrideData } : formData;
    
    // Validate with the data we're using
    const errors: ValidationErrors = {};
    if (!dataToUse.date) {
      errors.date = "Date is required";
    }
    if (!dataToUse.time) {
      errors.time = "Time is required";
    }
    if (!dataToUse.details || dataToUse.details.length === 0) {
      errors.details = "At least one detail item is required";
    }
    
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return false;
    }

    setIsSubmitting(true);

    try {
      const payload: CreatePhysicalInventoryDto = {
        name: dataToUse.name,
        date: dataToUse.date,
        time: dataToUse.time,
        is_baseline: dataToUse.is_baseline,
        id_station: dataToUse.id_station,
        details: dataToUse.details,
      };

      const result = await createPhysicalInventory(payload);

      if (result) {
        resetForm();
        return true;
      }
      return false;
    } catch (err) {
      console.error("Error creating physical inventory:", err);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [formData, createPhysicalInventory, resetForm]);

  /**
   * Submit form for updating existing physical inventory
   */
  const handleUpdate = useCallback(
    async (id: number) => {
      if (!validate()) {
        return false;
      }

      setIsSubmitting(true);

      try {
        const payload: UpdatePhysicalInventoryDto = {
          name: formData.name,
          date: formData.date,
          time: formData.time,
          is_baseline: formData.is_baseline,
          details: formData.details,
        };

        const result = await updatePhysicalInventory(id, payload);

        if (result) {
          resetForm();
          return true;
        }
        return false;
      } catch (err) {
        console.error("Error updating physical inventory:", err);
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [formData, validate, updatePhysicalInventory, resetForm]
  );

  /**
   * Delete physical inventory record
   */
  const handleDelete = useCallback(
    async (id: number) => {
      try {
        await deletePhysicalInventory(id);
        return true;
      } catch (err) {
        console.error("Error deleting physical inventory:", err);
        return false;
      }
    },
    [deletePhysicalInventory]
  );

  return {
    formData,
    validationErrors,
    isSubmitting,
    loading,
    error: contextError,
    successMessage,
    updateField,
    addDetail,
    removeDetail,
    updateDetail,
    setDetails,
    resetForm,
    loadPhysicalInventory,
    handleCreate,
    handleUpdate,
    handleDelete,
    clearMessages,
  };
};
