interface BaseInputProps {
    label: string;
    placeholder: string;
    type?: string;
    icon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    className?: string;
}

export default function BaseInput({ 
    label, 
    placeholder, 
    type = "text", 
    icon, 
    rightIcon, 
    className = "" 
}: BaseInputProps) {
    return (
        <div className="mb-4">
            <label className="block text-sm font-semibold text-secondary mb-2">
                {label}
            </label>
            <div className="relative">
                <input
                    type={type}
                    placeholder={placeholder}
                    className={`w-full p-3 ${icon ? 'pl-10' : 'pl-3'} ${rightIcon ? 'pr-10' : 'pr-3'} border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary border-gray-300 transition-all ${className} focus:outline-0 focus:border-amber-200 focus:ring-amber-400`}
                />
                {icon && (
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3">
                        {icon}
                    </div>
                )}
                {rightIcon && (
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                        {rightIcon}
                    </div>
                )}
            </div>
        </div>
    );
}