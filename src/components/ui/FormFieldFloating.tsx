import React from 'react';
import { FloatingInput } from './FloatingInput';
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";
import type { ReactNode } from "react";

interface FormFieldFloatingProps {
  id: string;
  label: string;
  registration: UseFormRegisterReturn;
  error?: FieldError;
  required?: boolean;
  type?: string;
  icon?: ReactNode;
  placeholder?: string;
  min?: string | number;
  max?: string | number;
  step?: string | number;
  disabled?: boolean;
  className?: string;
}

export const FormFieldFloating: React.FC<FormFieldFloatingProps> = (props) => {
  return <FloatingInput {...props} />;
};