import { useForm } from "react-hook-form";
import { FloatingInput } from "@/components/ui/FloatingInput";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import React from "react";

interface ResourceFiltersProps {
  filters: Record<string, any>;
  onChange: (newFilters: Record<string, any>) => void;
  fields: Array<{
    key: string;
    label: string;
    type?: string;
    options?: { value: string; label: string }[];
    placeholder?: string;
  }>;
  loading?: boolean;
  showReset?: boolean;
}

export const ResourceFilters: React.FC<ResourceFiltersProps> = ({
  filters,
  onChange,
  fields,
  loading = false,
  showReset = true,
}) => {
  const { register, handleSubmit, setValue, reset, watch } = useForm({
    defaultValues: filters,
  });

  // Actualiza los valores del formulario cuando cambian los filtros externos
  // (por ejemplo, al resetear desde el contexto)
  React.useEffect(() => {
    reset(filters);
  }, [filters, reset]);

  const handleFilter = (data: any) => {
    onChange(data);
  };

  const handleReset = () => {
    const emptyFilters = Object.fromEntries(fields.map(f => [f.key, ""]));
    reset(emptyFilters);
    onChange(emptyFilters);
  };

  return (
    <form
      onSubmit={handleSubmit(handleFilter)}
      className="flex flex-wrap gap-3 items-end mb-4"
    >
      {fields.map(field =>
        field.type === "select" ? (
          <Select
            key={field.key}
            name={field.key}
            value={watch(field.key)}
            onChange={e => setValue(field.key, e.target.value)}
            options={field.options || []}
            placeholder={field.placeholder}
            className="min-w-[140px]"
          />
        ) : (
          <FloatingInput
            key={field.key}
            id={field.key}
            label={field.label}
            type={field.type || "text"}
            registration={register(field.key)}
            placeholder={field.placeholder}
            className="min-w-[140px]"
          />
        )
      )}
      <Button type="submit" variant="primary" loading={loading}>
        Filtrar
      </Button>
      {showReset && (
        <Button type="button" variant="secondary" onClick={handleReset} disabled={loading}>
          Limpiar
        </Button>
      )}
    </form>
  );
};