import { useState, useEffect } from "react";
import { FaBars, FaBell, FaSearch } from "react-icons/fa";
import { Link } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function Header() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLargeScreen, setIsLargeScreen] = useState(false);
  const [sidebarPinned, setSidebarPinned] = useState(false);

  // Detectar tamaño de pantalla
  useEffect(() => {
    const checkScreenSize = () => {
      setIsLargeScreen(window.innerWidth >= 768);
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

    // Detectar tamaño de pantalla
  useEffect(() => {
    const checkScreenSize = () => {
      setIsLargeScreen(window.innerWidth >= 768);
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Efecto para pinear el sidebar en pantallas grandes
  useEffect(() => {
    if (isLargeScreen && isSidebarOpen) {
      setSidebarPinned(true);
    } else if (!isSidebarOpen) {
      // Cuando se cierra el sidebar, también quitamos el pin
      setSidebarPinned(false);
    }
  }, [isLargeScreen, isSidebarOpen]);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
    if (isLargeScreen) {
      setSidebarPinned(!isSidebarOpen); // Usar el nuevo valor que tendrá isSidebarOpen
    }
  };

  const closeSidebar = () => {
    // Siempre cerrar el sidebar cuando se hace clic en el botón de cierre
    setIsSidebarOpen(false);
    // Y desanclar si estamos en una pantalla grande
    if (isLargeScreen) {
      setSidebarPinned(false);
    }
  };

  // Opciones del menú lateral
  const menuOptions = [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Inventory", path: "/inventory" },
    { name: "Bottle reading", path: "/bottle-reading" },
    { name: "Labels", path: "/labels" },
    { name: "Administration", path: "/administration" },
    { name: "Users", path: "/users" },
    { name: "Stations", path: "/stations" },
    { name: "Events", path: "/events" },
    { name: "Alerts", path: "/alerts" },
    { name: "Settings", path: "/settings" },
    { name: "Reports", path: "/reports" },
    { name: "Exports", path: "/exports" },
    { name: "Analytics", path: "/analytics" },
  ];

  return (
    <div className={`${sidebarPinned && isLargeScreen ? 'md:pl-64' : ''} transition-all duration-300`}>
      <header className="bg-primary-800 text-white shadow-lg fixed top-0 left-0 right-0 z-30">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          {/* Hamburger menu */}
          <button
            className="text-white focus:outline-none hover:text-amber-400 transition-colors"
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
          >
            <FaBars className="text-xl" />
          </button>

          {/* Logo & Title */}
          <div className="flex items-center">
            <Link to="/" className="text-white flex items-center">
              <span className="font-bold text-xl mr-1">ALLIES</span>
              <span className="font-bold text-amber-400 text-xl">BAR</span>
            </Link>
            <span className="hidden sm:inline-block text-xs ml-2 text-gray-300">
              Inventory System
            </span>
          </div>

          {/* Search bar */}
          <div className="relative hidden md:flex flex-1 mx-10 max-w-md">
            <input
              type="text"
              placeholder="Search inventory..."
              className="w-full rounded-full bg-primary-700 px-4 py-2 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
          </div>

          {/* Right section - notifications & user */}
          <div className="flex items-center space-x-4">
            <button className="text-white relative hover:text-amber-400 transition-colors" aria-label="Notifications">
              <FaBell className="text-xl" />
              <span className="absolute -top-1 -right-1 bg-red-500 text-xs rounded-full w-4 h-4 flex items-center justify-center">
                2
              </span>
            </button>
            
            <div className="hidden sm:flex items-center cursor-pointer">
              <div className="bg-white text-primary-800 rounded-full w-8 h-8 flex items-center justify-center font-medium">
                A
              </div>
              <span className="ml-2 hidden md:inline-block">Admin User</span>
              <svg
                className="w-4 h-4 ml-1"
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
          </div>
        </div>
      </header>

      {/* Sidebar Component */}
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={closeSidebar} 
        menuOptions={menuOptions} 
      />

      {/* Spacer for fixed header */}
      <div className="h-16"></div>
    </div>
  );
}