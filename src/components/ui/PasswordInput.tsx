import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import BaseInput from "./BaseInput";

interface PasswordInputProps {
    label: string;
    placeholder: string;
    icon?: React.ReactNode;
    className?: string;
}

export default function PasswordInput({ label, placeholder, icon, className }: PasswordInputProps) {
    const [showPassword, setShowPassword] = useState(false);

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const eyeIcon = (
        <button 
            type="button" 
            onClick={togglePasswordVisibility}
            className="text-secondary hover:text-primary transition-colors cursor-pointer"
        >
            {showPassword ? (
                <FaEyeSlash className="w-5 h-5" />
            ) : (
                <FaEye className="w-5 h-5" />
            )}
        </button>
    );

    return (
        <BaseInput
            type={showPassword ? "text" : "password"}
            label={label}
            placeholder={placeholder}
            icon={icon}
            rightIcon={eyeIcon}
            className={className}
        />
    );
}