import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { FloatingInput } from "@/components/ui/FloatingInput";
import type { CreateConfiguration } from "@/core/models/configuration";
import { FaTimes, FaSave } from "react-icons/fa";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Partial<CreateConfiguration>) => Promise<void>;
  initialValues?: Partial<CreateConfiguration & { id?: number }>;
  loading?: boolean;
}

const SettingsFormModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSubmit,
  initialValues = {},
  loading = false,
}) => {
  const { register, handleSubmit, reset, formState } = useForm<Partial<CreateConfiguration>>({
    defaultValues: initialValues || {},
    mode: "onSubmit",
  });

  const [isAnimating, setIsAnimating] = useState(false);
  const modalRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true);
      document.body.style.overflow = "hidden";
      reset(initialValues || {});
    } else {
      setIsAnimating(false);
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, initialValues, reset]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (modalRef.current && !modalRef.current.contains(e.target as Node) && !loading) {
        handleClose();
      }
    }
    if (isOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, loading]);

  const handleClose = () => {
    if (loading) return;
    setIsAnimating(false);
    setTimeout(onClose, 180);
  };

  const submit = async (data: Partial<CreateConfiguration>) => {
    await onSubmit(data);
  };

  if (!isOpen && !isAnimating) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 transition-opacity ${
        isAnimating ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        ref={modalRef}
        className={`w-full max-w-3xl bg-white rounded-lg shadow-2xl overflow-hidden transform transition-all ${
          isAnimating ? "scale-100 opacity-100" : "scale-95 opacity-0"
        }`}
      >
        {/* Header */}
        <div className="bg-navy-700 px-6 py-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-2 rounded-md">
              <FaSave className="text-lg" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">
                {initialValues?.id ? "Edit Configuration" : "Configuration"}
              </h3>
              <p className="text-sm opacity-80">Adjust the default values ​​for this client</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {initialValues?.id && (
              <div className="text-sm bg-gray-100 text-gray-800 px-2 py-1 rounded-md">#{initialValues.id}</div>
            )}
            <button onClick={handleClose} className="text-white hover:text-gray-200" aria-label="Close">
              <FaTimes />
            </button>
          </div>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit(submit)} className="p-6 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Main */}
            <div className="md:col-span-2 space-y-4">
              <FloatingInput
                id="beverage_tax"
                label="Beverage Tax"
                registration={register("beverage_tax")}
                error={formState.errors?.beverage_tax as any}
                placeholder="e.g. 18%"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FloatingInput
                  id="stock"
                  label="Stock"
                  type="number"
                  registration={register("stock", { valueAsNumber: true })}
                  error={formState.errors?.stock as any}
                  placeholder="0"
                />
                <FloatingInput
                  id="name_label"
                  label="Name Label"
                  registration={register("name_label")}
                  error={formState.errors?.name_label as any}
                  placeholder="Etiqueta estándar"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Sale Message</label>
                <textarea
                  {...register("message_sale")}
                  rows={4}
                  className="w-full p-3 border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="Gracias por su compra"
                />
                <p className="text-xs text-gray-400 mt-1">Message shown to the customer after the sale</p>
              </div>
            </div>

            {/* Sidebar */}
            <aside className="bg-gray-50 p-4 rounded-lg shadow-sm">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">Configuration Info</h4>

              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">ID</span>
                  <span className="font-medium">{initialValues?.id ?? "-"}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-gray-500">Status</span>
                  <span className="font-medium">Editable</span>
                </div>

                <div className="pt-3">
                  <div className="text-gray-500 text-xs">Note</div>
                  <div className="text-sm text-gray-600 mt-1">These settings are generated when the client is created. They can only be edited from here.</div>
                </div>
              </div>
            </aside>
          </div>

          {/* Footer actions */}
          <div className="flex justify-end gap-2 pt-6">
            <Button type="button" variant="secondary" onClick={handleClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={loading} disabled={loading}>
              Save changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettingsFormModal;