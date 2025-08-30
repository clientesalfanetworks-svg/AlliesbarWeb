import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";
import { FaEye, FaEyeSlash } from "react-icons/fa";

interface FloatingInputProps {
  id: string;
  label: string;
  type?: string;
  registration: UseFormRegisterReturn;
  error?: FieldError;
  required?: boolean;
  className?: string;
  icon?: ReactNode;
  iconPosition?: "left" | "right";
  placeholder?: string;
  min?: string | number;
  max?: string | number;
  step?: string | number;
  disabled?: boolean;
  value?: string | number; // Añadimos esta prop para verificar el valor inicial
}

export function FloatingInput({
  id,
  label,
  type = "text",
  registration,
  error,
  required = false,
  className = "",
  icon,
  iconPosition = "left",
  placeholder,
  min,
  max,
  step,
  disabled = false,
  value, // Aceptamos el valor actual como prop
}: FloatingInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [hasValue, setHasValue] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Detectar valores iniciales y actualizar hasValue
  useEffect(() => {
    // Verificar el valor desde la prop o desde el DOM
    const inputElement = document.getElementById(id) as HTMLInputElement;
    const currentValue = inputElement?.value || value;
    
    // Si hay algún valor (inicial o por cambio), mover el label hacia arriba
    if (currentValue !== undefined && currentValue !== "") {
      setHasValue(true);
    }
  }, [id, value]); // Ejecutar cuando cambie value o id

  const inputType = type === "password" && showPassword ? "text" : type;
  const hasIcon = !!icon;
  const isPasswordField = type === "password";

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setHasValue(e.target.value.length > 0);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Función mejorada para validar y filtrar input numérico
  const handleNumericInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (type === "number") {
      let value = e.target.value;
      
      // Permitir valores vacíos, números, punto decimal y signo negativo
      const numericRegex = /^-?(\d+\.?\d*|\.\d+)?$/;
      
      if (value !== "" && !numericRegex.test(value)) {
        // Bloquear caracteres no numéricos
        e.preventDefault();
        return false;
      }
      
      // Si hay un valor, validar rangos
      if (value !== "") {
        const numValue = parseFloat(value);
        
        if (!isNaN(numValue)) {
          // Validar min
          if (min !== undefined && numValue < Number(min)) {
            // Opcional: puedes decidir si bloquear o permitir y mostrar error
            return false; // Para bloquear
          }
          
          // Validar max
          if (max !== undefined && numValue > Number(max)) {
            // Opcional: puedes decidir si bloquear o permitir y mostrar error
            return false; // Para bloquear
          }
        }
      }
    }
    
    return true;
  };

  // Manejar keypress para bloquear caracteres no válidos en tiempo real
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (type === "number") {
      const char = e.key;
      const currentValue = e.currentTarget.value;
      
      // Permitir teclas de control (backspace, delete, arrow keys, etc.)
      if (
        char === "Backspace" ||
        char === "Delete" ||
        char === "Tab" ||
        char === "Escape" ||
        char === "Enter" ||
        char === "ArrowLeft" ||
        char === "ArrowRight" ||
        char === "ArrowUp" ||
        char === "ArrowDown"
      ) {
        return;
      }
      
      // Permitir números
      if (/^\d$/.test(char)) {
        return;
      }
      
      // Permitir punto decimal (solo uno)
      if (char === "." && !currentValue.includes(".")) {
        return;
      }
      
      // Bloquear todo lo demás
      e.preventDefault();
    }
  };

  return (
    <div className="flex flex-col">
      <div className="relative">
        {/* Icon */}
        {hasIcon && iconPosition === "left" && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none z-10">
            {icon}
          </div>
        )}

        <input
          id={id}
          type={inputType}
          placeholder={type === "date" || type === "time" ? "" : placeholder}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          className={`
            block w-full text-sm text-gray-900 bg-transparent 
            rounded-lg border border-gray-300 appearance-none
            focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent
            hover:border-gray-400 transition-all duration-200 ease-in-out
            disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed
            ${hasIcon ? 'px-10 py-3' : 'px-4 py-3'}
            ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : ''}
            ${className}
          `}
          {...registration}
          onFocus={() => setIsFocused(true)}
          onBlur={(e) => {
            setIsFocused(false);
            setHasValue(e.target.value.length > 0);
          }}
          onKeyDown={handleKeyPress}
          onChange={(e) => {
            if (handleNumericInput(e)) {
              registration.onChange(e);
              handleChange(e);
            }
          }}
        />

        {/* Password toggle */}
        {isPasswordField && (
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none z-10"
            onClick={togglePasswordVisibility}
            tabIndex={-1}
          >
            {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
          </button>
        )}

        {/* Floating Label */}
        <label
          htmlFor={id}
          className={`
            absolute text-sm duration-300 transform pointer-events-none origin-[0]
            ${
              (type === "date" || type === "time") || isFocused || hasValue
                ? `-translate-y-5 top-2 left-2 bg-white scale-75 z-10 px-1 ${error ? "text-red-500" : required ? "text-accent" : "text-gray-600"}`
                : `top-3 ${hasIcon ? 'left-10' : 'left-4'} text-gray-500`
            }
          `}
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      </div>

      {/* Error message */}
      {error && (
        <p className="text-xs text-red-600 mt-1">{error.message}</p>
      )}
    </div>
  );
}