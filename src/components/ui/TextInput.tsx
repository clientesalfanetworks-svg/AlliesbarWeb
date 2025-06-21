import BaseInput from "./BaseInput";

interface TextInputProps {
    label: string;
    placeholder: string;
    icon?: React.ReactNode;
    className?: string;
}

export default function TextInput({ label, placeholder, icon, className }: TextInputProps) {
    return (
        <BaseInput
            type="text"
            label={label}
            placeholder={placeholder}
            icon={icon}
            className={className}
        />
    );
}