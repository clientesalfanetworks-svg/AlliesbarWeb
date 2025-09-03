import React, { useEffect, useRef, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { type CreateEvent, StatusEvent, type UpdateEvent } from "@/core/models/event";
import { FloatingInput } from "@/components/ui/FloatingInput";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { DateInput } from "@/components/ui/DateInput";
import { FaCalendarAlt, FaTimes } from "react-icons/fa";

interface EventFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateEvent | UpdateEvent) => Promise<void>;
  initialValues?: Partial<CreateEvent>;
  isEditing?: boolean;
  loading?: boolean;
}

const formatToDateOnly = (v?: string) => {
  if (!v) return "";
  // si viene en ISO (2021-09-01T00:00:00.000Z) devolvemos YYYY-MM-DD
  if (v.includes("T")) return v.split("T")[0];
  // si ya viene en YYYY-MM-DD lo devolvemos
  return v;
};

const getInitialFormData = (values?: Partial<CreateEvent>) => ({
  type: values?.type || "",
  number_people: values?.number_people ?? 0,
  location: values?.location || "",
  date: formatToDateOnly(values?.date),
  time: values?.time || "",
  status: values?.status || StatusEvent.OPEN,
});

const EventFormModal: React.FC<EventFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialValues,
  isEditing = false,
  loading = false
}) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  // indicar si los campos deben ser requeridos
  const isRequired = !isEditing;
  
  // Configurar react-hook-form
  const { 
    register, 
    handleSubmit: hookFormSubmit, 
    reset, 
    setValue,
    control,
    formState: { errors } 
  } = useForm<CreateEvent>({
    defaultValues: getInitialFormData(initialValues),
    mode: "onSubmit",
    reValidateMode: "onChange"
  });

  // Control animations and reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true);
      document.body.style.overflow = 'hidden';
      reset(getInitialFormData(initialValues));
      // asegurar status en el form
      setValue('status', initialValues?.status ?? StatusEvent.OPEN, { shouldValidate: false, shouldDirty: false });
    } else {
      setIsAnimating(false);
      document.body.style.overflow = '';
    }
    
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, initialValues, reset, setValue]);

  // Handle click outside modal
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (modalRef.current && !modalRef.current.contains(event.target as Node) && !loading) {
        handleClose();
      }
    }
    
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, loading]);

  const handleClose = () => {
    if (loading) return;
    setIsAnimating(false);
    setTimeout(() => onClose(), 200);
  };

  const processForm = async (data: CreateEvent) => {
    try {
      // asegurar que la fecha se envíe solo como YYYY-MM-DD
      if (typeof data.date === "string" && data.date.includes("T")) {
        data.date = data.date.split("T")[0];
      }
      // por si acaso hay formatos con hora separada (trim)
      if (typeof data.date === "string") data.date = data.date.trim();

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
        className={`w-full max-w-lg mx-2 bg-white rounded-lg shadow-lg transition-all duration-300 overflow-hidden ${
          isAnimating ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
      >
        {/* Header */}
        <div className="bg-navy-700 text-white p-6 rounded-t-lg flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <FaCalendarAlt className="text-2xl" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">
                {isEditing ? "Edit Event" : "Create Event"}
              </h2>
              <p className="text-white/80 text-sm">
                {isEditing 
                  ? "Modify event details and preferences." 
                  : "Complete all fields to create a new event."}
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
        <div className="p-4 sm:p-6">
          <form onSubmit={hookFormSubmit(processForm)} className="space-y-3">
            <FloatingInput
              id="event-type"
              label="Event Type"
              required={isRequired}
              error={errors.type ? errors.type : undefined}
              registration={register("type", { required: isRequired })}
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Date</label>
                <Controller
                  control={control}
                  name="date"
                  rules={{ required: isRequired }}
                  render={({ field, fieldState }) => (
                    <DateInput
                      name={field.name}
                      value={field.value ?? ""}
                      onChange={(e) => field.onChange(e)}
                      required={isRequired}
                      className={`w-full ${fieldState.error ? "border-red-300" : ""}`}
                    />
                  )}
                />
                {errors.date && (
                  <p className="mt-1 text-sm text-red-600">Date is required</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Time</label>
                <input
                  type="time"
                  className={`w-full rounded-lg border-gray-300 focus:border-accent focus:ring-accent ${
                    errors.time ? "border-red-300" : ""
                  }`}
                  {...register("time", { required: isRequired })}
                />
                {errors.time && (
                  <p className="mt-1 text-sm text-red-600">Time is required</p>
                )}
              </div>
            </div>

            <FloatingInput
              id="event-location"
              label="Location"
              required={isRequired}
              error={errors.location ? errors.location : undefined}
              registration={register("location", { required: isRequired })}
            />

            <FloatingInput
              id="event-number-people"
              label="Number of People"
              type="number"
              required={isRequired}
              error={errors.number_people ? errors.number_people : undefined}
              registration={register("number_people", { 
                required: isRequired, 
                min: { value: 0, message: "Number of people must be positive" },
                valueAsNumber: true
              })}
              min="0"
            />

            <div>
              <label className="block text-sm font-medium mb-1">Status</label>
              <Controller
                control={control}
                name="status"
                defaultValue={initialValues?.status ?? StatusEvent.OPEN}
                render={({ field }) => (
                  <Select
                    name={field.name}
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value)}
                    options={[
                      { value: StatusEvent.OPEN, label: "Open" },
                      { value: StatusEvent.CLOSED, label: "Closed" },
                    ]}
                  />
                )}
              />
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-2 pt-4">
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
                {loading ? "Processing..." : isEditing ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EventFormModal;