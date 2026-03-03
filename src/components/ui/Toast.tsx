import { useEffect, useState } from "react";
import { FaCheckCircle, FaExclamationTriangle, FaInfoCircle, FaTimes } from "react-icons/fa";

interface ToastProps {
    message: string;
    type?: 'success' | 'error' | 'info' | 'warning';
    duration?: number;
    onClose?: () => void;
}

export function Toast({ message, type = 'info', duration = 5000, onClose }: ToastProps) {
    const [visible, setVisible] = useState(true);
    const [isEntering, setIsEntering] = useState(false);

    useEffect(() => {
        // Trigger enter animation
        setTimeout(() => setIsEntering(true), 50);

        const timer = setTimeout(() => {
            setIsEntering(false);
            setTimeout(() => {
                setVisible(false);
                onClose?.();
            }, 300);
        }, duration);

        return () => clearTimeout(timer);
    }, [duration, onClose]);

    const handleClose = () => {
        setIsEntering(false);
        setTimeout(() => {
            setVisible(false);
            onClose?.();
        }, 300);
    };

    if (!visible) return null;

    const getTypeStyles = () => {
        switch (type) {
            case 'success':
                return {
                    bgColor: 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-300',
                    iconColor: 'text-green-600',
                    textColor: 'text-green-900',
                    icon: <FaCheckCircle className="w-6 h-6" />,
                    accentColor: 'bg-green-500'
                };
            case 'error':
                return {
                    bgColor: 'bg-gradient-to-r from-red-50 to-rose-50 border-red-300',
                    iconColor: 'text-red-600',
                    textColor: 'text-red-900',
                    icon: <FaExclamationTriangle className="w-6 h-6" />,
                    accentColor: 'bg-red-500'
                };
            case 'warning':
                return {
                    bgColor: 'bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-300',
                    iconColor: 'text-yellow-600',
                    textColor: 'text-yellow-900',
                    icon: <FaExclamationTriangle className="w-6 h-6" />,
                    accentColor: 'bg-yellow-500'
                };
            case 'info':
            default:
                return {
                    bgColor: 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-300',
                    iconColor: 'text-blue-600',
                    textColor: 'text-blue-900',
                    icon: <FaInfoCircle className="w-6 h-6" />,
                    accentColor: 'bg-blue-500'
                };
        }
    };

    const styles = getTypeStyles();

    return (
        // Posicionado en el top center
        <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-[9999] w-96 max-w-sm mx-4">
            <div 
                className={`
                    ${styles.bgColor} 
                    border-2 rounded-xl shadow-xl backdrop-blur-sm
                    transform transition-all duration-300 ease-out
                    ${isEntering 
                        ? 'translate-y-0 opacity-100 scale-100' 
                        : '-translate-y-full opacity-0 scale-95'
                    }
                    hover:shadow-2xl
                `}
            >
               
                {/* Layout vertical: Icon y botón en la parte superior */}
                <div className="p-4">
                    {/* Header con icono y botón de cerrar */}
                    <div className="flex items-center justify-center mb-3">
                        {/* Icono con animación pulse */}
                        <div className={`
                            ${styles.iconColor} 
                            animate-pulse 
                            duration-500
                            flex-shrink-0
                        `}>
                            {styles.icon}
                        </div>
                        
                        {/* Botón de cerrar */}
                        <button
                            onClick={handleClose}
                            className={`
                                ${styles.iconColor} 
                                flex-shrink-0 
                                p-2 rounded-lg 
                                right-0 top-0 
                                absolute
                                hover:bg-white/50 
                                transition-all duration-200 
                                hover:scale-110
                                focus:outline-none focus:ring-2 focus:ring-offset-1
                                ${type === 'error' ? 'focus:ring-red-300' : 
                                  type === 'success' ? 'focus:ring-green-300' : 
                                  'focus:ring-blue-300'}
                            `}
                        >
                            <FaTimes className="w-4 h-4" />
                        </button>
                    </div>
                    
                    {/* Mensaje debajo */}
                    <div className="w-full">
                        <p className={`
                            ${styles.textColor} 
                            text-sm font-medium leading-relaxed
                            break-words text-center
                        `}>
                            {message}
                        </p>
                    </div>
                    
                    {/* Progress bar */}
                    <div className="mt-4 w-full bg-white/30 rounded-full h-1.5 overflow-hidden">
                        <div 
                            className={`
                                ${styles.accentColor} 
                                h-full rounded-full 
                                transition-all duration-300
                            `}
                            style={{
                                animation: `shrink ${duration}ms linear forwards`
                            }}
                        ></div>
                    </div>
                </div>
            </div>
            
            {/* Animation keyframes */}
            <style>{`
                @keyframes shrink {
                    from { width: 100%; }
                    to { width: 0%; }
                }
            `}</style>
        </div>
    );
}