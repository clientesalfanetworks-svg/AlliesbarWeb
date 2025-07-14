import React from 'react';
import { FaCalendar, FaCalendarAlt } from 'react-icons/fa';

interface DateInputProps {
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  min?: string;
  max?: string;
  disabled?: boolean;
  className?: string;
}

export const DateInput: React.FC<DateInputProps> = ({
  name,
  value,
  onChange,
  required = false,
  min,
  max,
  disabled = false,
  className = ""
}) => {
  return (
    <div className="relative">
      <input
        type="date"
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        min={min}
        max={max}
        disabled={disabled}
        className={`
          w-full px-4 py-3 border border-gray-300 rounded-lg
          focus:ring-2 focus:ring-accent/20 focus:border-accent
          hover:border-gray-400 transition-all duration-200
          disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed
          text-sm
          ${className}
        `}
      />
     
    </div>
  );
};