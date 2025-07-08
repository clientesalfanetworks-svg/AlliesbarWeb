import { useState, useRef, useEffect } from 'react';
import { FaUserCircle, FaSignOutAlt } from 'react-icons/fa';
import { useUserData } from '@/hooks/useUserData';

export default function UserMenu() {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  
  const {
    userData,
    handleLogout,
    handleViewProfile,
    getInitial,
    getDisplayName
  } = useUserData();

  // Cierre del menú al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    };

    if (userMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [userMenuOpen]);

  return (
    <div className="relative" ref={userMenuRef}>
      <div
        className="flex items-center cursor-pointer hover:bg-primary-700 py-1 px-2 rounded-lg transition-colors"
        onClick={() => setUserMenuOpen(!userMenuOpen)}
      >
        <div className="bg-white text-[#1a1a2e] rounded-full w-8 h-8 flex items-center justify-center font-medium">
          {getInitial()}
        </div>
        <span className="ml-2 hidden md:inline-block">
          {getDisplayName()}
        </span>
        <svg
          className={`w-4 h-4 ml-1 transition-transform ${
            userMenuOpen ? "transform rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M19 9l-7 7-7-7"
          ></path>
        </svg>
      </div>

      {/* Menú desplegable del usuario */}
      {userMenuOpen && (
        <div className="absolute right-0 mt-2 py-2 w-48 bg-white rounded-md shadow-xl z-20">
          <div className="px-4 py-2 border-b border-gray-100">
            <p className="text-sm text-gray-500">Conectado como</p>
            <p className="font-medium text-gray-800 truncate">
              {userData?.email || "Usuario"}
            </p>
          </div>

          <button
            onClick={() => {
              handleViewProfile();
              setUserMenuOpen(false);
            }}
            className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
          >
            <FaUserCircle className="mr-2 text-gray-500" />
            Mi perfil
          </button>

          <button
            onClick={handleLogout}
            className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-red-500"
          >
            <FaSignOutAlt className="mr-2 text-gray-500" />
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
}