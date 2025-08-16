import React from "react";

export interface SelectFilterProps {
  id?: string;
  name?: string;
  label?: string;
  value?: string;
  options: { value: string; label: string }[];
  disabled?: boolean;
  onChange?: (value: string) => void;
  className?: string;
}

const SelectFilter: React.FC<SelectFilterProps> = ({
  id,
  name,
  label,
  value,
  options,
  disabled,
  onChange,
  className = "",
}) => {
  const selectId = id || name || `select-${Math.random().toString(36).slice(2, 9)}`;

  return (
    <div className={`flex flex-col ${className}`}>
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}
      <select
        id={selectId}
        name={name}
        value={value ?? ""}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.value)}
        className="w-32 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
        aria-label={label || name || selectId}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default SelectFilter;