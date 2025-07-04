import React from 'react';

interface TextInputProps {
  name: string;
  value: string | number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: 'text' | 'email' | 'url' | 'number';
  required?: boolean;
  min?: string | number;
  max?: string | number;
  step?: string | number;
  disabled?: boolean;
  className?: string;
}

export const TextInput: React.FC<TextInputProps> = ({
  name,
  value,
  onChange,
  placeholder,
  type = 'text',
  required = false,
  min,
  max,
  step,
  disabled = false,
  className = ""
}) => {
  return (
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      className={`
        w-full px-4 py-3 border border-gray-300 rounded-lg
        focus:ring-2 focus:ring-accent/20 focus:border-accent
        hover:border-gray-400 transition-all duration-200
        disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed
        text-sm placeholder-gray-400
        ${className}
      `}
    />
  );
};