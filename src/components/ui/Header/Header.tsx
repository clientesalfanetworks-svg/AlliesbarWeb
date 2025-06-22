import { useState, useEffect, useRef } from "react";
import {
  FaBars,
  FaBell,
  FaSearch,
  FaHome,
  FaBoxOpen,
  FaWineBottle,
  FaTag,
  FaUsers,
  FaServer,
  FaCalendarAlt,
  FaCog,
  FaFileExport,
  FaChartBar,
  FaSignOutAlt,
  FaUserCircle,
  FaChartPie,
  FaUsersCog,
  FaThLarge,
} from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import type { IconType } from "react-icons";
import { authService } from "@/service/auth";
import type { DecodedToken } from "@/service/interfaces/DecodeTOken";

interface MenuItem {
  name: string;
  path: string;
  icon?: IconType;
}

interface MenuSection {
  title: string;
  icon?: IconType;
  items: MenuItem[];
}

export default function Header() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLargeScreen, setIsLargeScreen] = useState(false);
  const [sidebarPinned, setSidebarPinned] = useState(false);
  const [userData, setUserData] = useState<DecodedToken | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null); // Referencia para el menú de usuario
  const navigate = useNavigate();

  // Cargar información del usuario
  useEffect(() => {
    const loadUserData = async () => {
      const decoded = await authService.decodeToken();
      if (decoded) {
        setUserData(decoded);
      }
    };

    loadUserData();
  }, []);

  // Detectar tamaño de pantalla
  useEffect(() => {
    const checkScreenSize = () => {
      setIsLargeScreen(window.innerWidth >= 768);
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);

    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // Efecto para pinear el sidebar en pantallas grandes
  useEffect(() => {
    if (isLargeScreen && isSidebarOpen) {
      setSidebarPinned(true);
    } else if (!isSidebarOpen) {
      setSidebarPinned(false);
    }
  }, [isLargeScreen, isSidebarOpen]);

  const toggleSidebar = () => {
    const newSidebarState = !isSidebarOpen;
    setIsSidebarOpen(newSidebarState);
    if (isLargeScreen) {
      setSidebarPinned(newSidebarState);
    }
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
    setSidebarPinned(false);
  };

  // Función para manejar el cierre de sesión
  const handleLogout = async () => {
    try {
      await authService.logout();
      navigate("/");
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  };

  // Función para ver el perfil
  const handleViewProfile = () => {
    navigate("/profile");
    setUserMenuOpen(false);
  };

  // Extraer inicial del nombre para avatar
  const getInitial = () => {
    if (userData?.name) {
      return userData.name.charAt(0).toUpperCase();
    }
    return "U";
  };

  // Obtener nombre para mostrar
  const getDisplayName = () => {
    if (userData?.name) {
      // Si el nombre tiene más de un espacio, mostrar solo el primer nombre
      const names = userData.name.split(" ");
      return names[0];
    }
    return "Usuario";
  };

  // Opciones del menú lateral con iconos
  const menuSections: MenuSection[] = [
    {
      title: "Main",
      icon: FaThLarge, // Icono de cuadrícula para la sección principal
      items: [
        { name: "Dashboard", path: "/dashboard", icon: FaHome },
        { name: "Inventory", path: "/inventory", icon: FaBoxOpen },
        { name: "Bottle reading", path: "/bottle-reading", icon: FaWineBottle },
        { name: "Labels", path: "/labels", icon: FaTag },
      ],
    },
    {
      title: "Administration",
      icon: FaUsersCog, // Icono de administración de usuarios
      items: [
        { name: "Users", path: "/users", icon: FaUsers },
        { name: "Stations", path: "/stations", icon: FaServer },
        { name: "Events", path: "/events", icon: FaCalendarAlt },
        { name: "Alerts", path: "/alerts", icon: FaBell },
        { name: "Settings", path: "/settings", icon: FaCog },
      ],
    },
    {
      title: "Reports",
      icon: FaChartPie, // Icono de gráficas para reportes
      items: [
        { name: "Exports", path: "/exports", icon: FaFileExport },
        { name: "Analytics", path: "/analytics", icon: FaChartBar },
      ],
    },
  ];

  // Cerrar el menú de usuario cuando se hace clic fuera de él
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
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [userMenuOpen]);

  return (
    <div
      className={`${
        sidebarPinned && isLargeScreen ? "md:pl-64" : ""
      } transition-all duration-300`}
    >
      <header className="bg-primary-gradient text-white shadow-lg fixed top-0 left-0 right-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          {/* Hamburger menu */}
          <div className="flex items-center space-x-6">
            <button
              className="text-white focus:outline-none hover:text-amber-400 transition-colors"
              onClick={toggleSidebar}
              aria-label="Toggle sidebar"
            >
              <FaBars className="text-xl" />
            </button>

            {/* Logo & Title */}
            <div className="flex items-center">
              <Link to="/dashboard" className="text-white flex items-center">
                <span className="font-bold text-xl mr-1">ALLIES</span>
                <span className="font-bold text-amber-400 text-xl">BAR</span>
              </Link>
            </div>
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
            <button
              className="text-white relative hover:text-amber-400 transition-colors"
              aria-label="Notifications"
            >
              <FaBell className="text-xl" />
              <span className="absolute -top-1 -right-1 bg-red-500 text-xs rounded-full w-4 h-4 flex items-center justify-center">
                2
              </span>
            </button>

            {/* User menu - ahora visible en todas las pantallas */}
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
                    onClick={handleViewProfile}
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
          </div>
        </div>
      </header>

      {/* Sidebar Component */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={closeSidebar}
        menuSections={menuSections}
      />

      {/* Spacer for fixed header */}
      <div className="h-16"></div>
    </div>
  );
}
