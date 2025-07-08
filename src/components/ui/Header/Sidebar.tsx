import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FaChevronDown,
  FaChevronRight,
  FaHome,
  FaBoxOpen,
  FaWineBottle,
  FaTag,
  FaUsers,
  FaServer,
  FaCalendarAlt,
  FaBell,
  FaCog,
  FaFileExport,
  FaChartBar,
  FaThLarge,
  FaUsersCog,
  FaChartPie,
} from "react-icons/fa";
import { TbRulerMeasure2 } from "react-icons/tb";
import type { IconType } from "react-icons";

// Definir interfaces para los tipos
interface MenuItem {
  name: string;
  path: string;
  icon?: IconType; // Tipo para permitir cualquier icono de react-icons
}

interface MenuSection {
  title: string;
  icon?: IconType; // Icono opcional para la sección
  items: MenuItem[];
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

// Función para obtener el icono correspondiente a cada elemento del menú
const getMenuItemIcon = (name: string): IconType => {
  const iconMap: Record<string, IconType> = {
    Dashboard: FaHome,
    Inventory: FaBoxOpen,
    "Bottle reading": FaWineBottle,
    Labels: FaTag,
    Users: FaUsers,
    Stations: FaServer,
    Events: FaCalendarAlt,
    Alerts: FaBell,
    Settings: FaCog,
    Exports: FaFileExport,
    Analytics: FaChartBar,
  };

  return iconMap[name] || FaHome;
};

// Componente para cada sección del menú
const MenuSectionComponent = ({
  section,
  currentPath,
}: {
  section: MenuSection;
  currentPath: string;
}) => {
  const [isExpanded, setIsExpanded] = useState(
    // Expandir automáticamente si algún elemento de la sección está activo
    section.items.some((item) => item.path === currentPath)
  );
  const SectionIcon = section.icon || FaChevronRight;

  return (
    <div className="mb-4">
      {/* Encabezado de la sección desplegable */}
      <button
        className="flex items-center justify-between w-full px-4 py-3 text-left text-white 
                 bg-primary-800/50 hover:bg-primary-600 transition-all rounded-lg mb-1
                 border-l-4 border-amber-400"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center space-x-2">
          <SectionIcon className="text-amber-400" />
          <span className="font-semibold text-md">{section.title}</span>
        </div>
        {isExpanded ? (
          <FaChevronDown className="text-sm text-amber-400" />
        ) : (
          <FaChevronRight className="text-sm text-amber-400" />
        )}
      </button>

      {/* Lista de elementos que se muestra/oculta */}
      <div
        className={`overflow-hidden transition-all duration-300 ${
          isExpanded ? "max-h-[500px]" : "max-h-0"
        }`}
      >
        <div className="pl-4 ml-2 mt-2 space-y-1">
          {section.items.map((item, index) => {
            // Obtener el icono para este elemento del menú
            const Icon = item.icon || getMenuItemIcon(item.name);

            return (
              <Link
                key={index}
                to={item.path}
                className={`flex items-center px-4 py-2.5 rounded-lg transition-all
                ${
                  currentPath === item.path
                    ? "bg-amber-500 text-white shadow-md transform scale-[1.02]"
                    : "text-white/90 hover:bg-primary-600 hover:text-white hover:shadow"
                }`}
              >
                {/* Icono a la izquierda */}
                <Icon
                  className={`mr-3 ${
                    currentPath === item.path ? "text-white" : "text-amber-400"
                  }`}
                />

                {/* Nombre del elemento */}
                <span className="font-medium">{item.name}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const location = useLocation();
  const currentPath = location.pathname;

  // Opciones del menú lateral con iconos
  const menuSections: MenuSection[] = [
    {
      title: "Main",
      icon: FaThLarge, // Icono de cuadrícula para la sección principal
      items: [
        { name: "Dashboard", path: "/dashboard", icon: FaHome },
        { name: "Inventory", path: "/inventory", icon: FaBoxOpen },
        { name: "Bottle reading", path: "/bottle-reading", icon: TbRulerMeasure2},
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

  return (
    <>
      {/* Backdrop para dispositivos móviles */}
      {isOpen && (
        <div className="fixed inset-0 z-30 md:hidden" onClick={onClose}></div>
      )}
      {/* Sidebar - Posicionado debajo del header, SIN BORDE LATERAL */}
      <aside
        className={`fixed top-16 left-0 h-[calc(100%-4rem)] w-64 bg-primary-gradient text-white z-40 
               transition-transform transform duration-300 ease-in-out
               ${isOpen ? "translate-x-0" : "-translate-x-full"}
               shadow-lg shadow-black/20`}
      >
        {/* Contenido del sidebar con secciones - SCROLL PERSONALIZADO */}
        <div 
          className="px-3 py-3 overflow-y-auto h-full"
          style={{
            scrollbarWidth: 'thin',
            scrollbarColor: '#fcd34d #092360', // Color de thumb y track (amber y azul)
            msOverflowStyle: 'none' // Para Internet Explorer
          }}
        >
          {menuSections.map((section, index) => (
            <MenuSectionComponent
              key={index}
              section={section}
              currentPath={currentPath}
            />
          ))}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;