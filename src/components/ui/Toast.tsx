import { useEffect } from 'react';
import { FaCheckCircle, FaExclamationCircle, FaTimes } from 'react-icons/fa';

interface ToastProps {
  type: 'success' | 'error';
  message: string;
  onClose: () => void;
}

export function Toast({ type, message, onClose }: ToastProps) {
  // Auto-cierre después de 5 segundos
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);
    
    return () => clearTimeout(timer);
  }, [onClose]);
  
  return (
    <div className="fixed bottom-4 right-4 z-50 animate-slideInRight">
      <div 
        className={`flex items-center p-4 rounded-lg shadow-lg ${
          type === 'success' 
            ? 'bg-gradient-to-r from-green-50 to-green-100 border-l-4 border-green-500' 
            : 'bg-gradient-to-r from-red-50 to-red-100 border-l-4 border-red-500'
        }`}
      >
        <div className={`flex-shrink-0 mr-3 ${
          type === 'success' ? 'text-green-500' : 'text-red-500'
        }`}>
          {type === 'success' ? <FaCheckCircle size={20} /> : <FaExclamationCircle size={20} />}
        </div>
        <div className={`text-sm font-medium ${
          type === 'success' ? 'text-green-800' : 'text-red-800'
        }`}>
          {message}
        </div>
        <button 
          onClick={onClose} 
          className={`ml-4 text-gray-500 hover:${
            type === 'success' ? 'text-green-700' : 'text-red-700'
          }`}
        >
          <FaTimes />
        </button>
      </div>
    </div>
  );
}