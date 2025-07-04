import React from 'react';
import type { IconType } from 'react-icons';
import type { BiometricType } from '../../core/models/types';

interface BiometricOptionProps {
  type: BiometricType;
  title: string;
  description: string;
  icon: IconType;
  selected: boolean;
  disabled: boolean;
  onSelect: (type: BiometricType) => void;
}

export const BiometricOption: React.FC<BiometricOptionProps> = ({
  type,
  title,
  description,
  icon: Icon,
  selected,
  disabled,
  onSelect
}) => {
  return (
    <div
      className={`flex flex-col items-center cursor-pointer p-4 rounded-lg ${
        disabled ? "opacity-50 pointer-events-none" : ""
      } ${selected ? "bg-blue-100 border-2 border-blue-500" : ""}`}
      onClick={() => !disabled && onSelect(type)}
    >
      <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center mb-3">
        <Icon className="text-blue-500 text-3xl" />
      </div>
      <span className="text-sm text-gray-700">
        {title}
      </span>
      <span className="text-xs text-gray-500 text-center mt-1">
        {description}
      </span>
    </div>
  );
};