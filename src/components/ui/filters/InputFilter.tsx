import React from "react";

export interface InputFilterProps {
  id?: string;
  name?: string;
  label?: string;
  value?: string;
  placeholder?: string;
  type?: string;
  disabled?: boolean;
  onChange?: (value: string) => void;
  icon?: React.ReactNode;
  className?: string;
}

const InputFilter: React.FC<InputFilterProps> = ({
  id,
  name,
  label,
  value,
  placeholder,
  type = "text",
  disabled,
  onChange,
  icon,
  className = "",
}) => {
  const inputId =
    id || name || `input-${Math.random().toString(36).slice(2, 9)}`;

  return (
    <div className={`flex flex-col ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-gray-700 mb-1"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            {icon}
          </span>
        )}
        <input
          id={inputId}
          name={name}
          type={type}
          value={value ?? ""}
          placeholder={placeholder}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.value)}
          className={`w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700
            placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent
            ${icon ? "pl-10" : "pl-3"}`}
          aria-label={label || name || inputId}
        />
      </div>
    </div>
  );
};

export default InputFilter;
