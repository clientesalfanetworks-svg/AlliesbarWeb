import { useState, useCallback } from "react";
import { usePhysicalInventories } from "@/context/PhysicalInventoryContext";
import type {
  CreatePhysicalInventoryDto,
  UpdatePhysicalInventoryDto,
} from "@/core/models/physicalInventory";

interface ValidationErrors {
  date?: string;
  time?: string;
  quantity?: string;
  id_bottle?: string;
  cost?: string;
}

interface FormData {
  date: string;
  time: string;
  quantity: number;
  id_bottle: number | null;
  cost?: number;
}

/**
 * Hook for managing Physical Inventory form state and operations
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
    date: new Date().toISOString().split("T")[0], // YYYY-MM-DD
    time: new Date().toTimeString().slice(0, 5), // HH:mm
    quantity: 0,
    id_bottle: null,
    cost: undefined,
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

    // Bottle validation
    if (!formData.id_bottle) {
      errors.id_bottle = "Bottle selection is required";
    }

    // Quantity validation
    if (formData.quantity <= 0) {
      errors.quantity = "Quantity must be greater than 0";
    }

    // Cost validation (optional, but if provided must be >= 0)
    if (formData.cost !== undefined && formData.cost < 0) {
      errors.cost = "Cost cannot be negative";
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
      // Clear validation error for this field
      if (validationErrors[field]) {
        setValidationErrors((prev) => ({
          ...prev,
          [field]: undefined,
        }));
      }
    },
    [validationErrors]
  );

  /**
   * Reset form to initial state
   */
  const resetForm = useCallback(() => {
    setFormData({
      date: new Date().toISOString().split("T")[0],
      time: new Date().toTimeString().slice(0, 5),
      quantity: 0,
      id_bottle: null,
      cost: undefined,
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
            date: dateValue,
            time: inventory.time,
            quantity: inventory.quantity,
            id_bottle: inventory.id_bottle,
            cost: inventory.cost,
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
   */
  const handleCreate = useCallback(async () => {
    if (!validate()) {
      return false;
    }

    if (!formData.id_bottle) {
      return false;
    }

    setIsSubmitting(true);

    try {
      const payload: CreatePhysicalInventoryDto = {
        date: formData.date,
        time: formData.time,
        quantity: formData.quantity,
        id_bottle: formData.id_bottle,
        cost: formData.cost,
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
  }, [formData, validate, createPhysicalInventory, resetForm]);

  /**
   * Submit form for updating existing physical inventory
   */
  const handleUpdate = useCallback(
    async (id: number) => {
      if (!validate()) {
        return false;
      }

      if (!formData.id_bottle) {
        return false;
      }

      setIsSubmitting(true);

      try {
        const payload: UpdatePhysicalInventoryDto = {
          date: formData.date,
          time: formData.time,
          quantity: formData.quantity,
          id_bottle: formData.id_bottle,
          cost: formData.cost,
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
    resetForm,
    loadPhysicalInventory,
    handleCreate,
    handleUpdate,
    handleDelete,
    clearMessages,
  };
};
