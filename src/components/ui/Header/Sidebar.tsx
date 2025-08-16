import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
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
  FaChevronDown,
  FaQrcode,
} from "react-icons/fa";
import type { IconType } from "react-icons";
import { useUser } from "@/hooks/useUser";
import { UserRole } from "@/core/models/user";
import { GrShieldSecurity } from "react-icons/gr";

// Definir interfaces para los tipos
interface MenuItem {
  name: string;
  path: string;
  icon?: IconType;
  roles: UserRole[];
  children?: MenuItem[];
}

interface MenuSection {
  title: string;
  icon?: IconType;
  roles: UserRole[];
  items: MenuItem[];
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

// Función para verificar si el usuario tiene acceso
const hasAccess = (userRole: UserRole, allowedRoles: UserRole[]): boolean => {
  return allowedRoles.includes(userRole);
};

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
  userRole,
  onClose,
}: {
  section: MenuSection;
  currentPath: string;
  userRole: UserRole | undefined;
  onClose: () => void;
}) => {
  const role = userRole || UserRole.SUPER_ADMIN; // Asegurarse de que siempre haya un rol definido
  // Verificar si el usuario tiene acceso a esta sección
  if (!hasAccess(role, section.roles)) {
    return null;
  }

  // Filtrar items según el rol del usuario
  const filteredItems = section.items.filter((item) =>
    hasAccess(role, item.roles),
  );

  // Si no hay items visibles, no mostrar la sección
  if (filteredItems.length === 0) {
    return null;
  }

  const [isExpanded, setIsExpanded] = useState(
    // Expandir automáticamente si algún elemento de la sección está activo
    filteredItems.some((item) => {
      if (item.children) {
        return item.children.some((child) => child.path === currentPath);
      }
      return item.path === currentPath;
    }),
  );

  // --- FIX: Manage dropdown state for all items with children ---
  const initialDropdownState: Record<number, boolean> = {};
  filteredItems.forEach((item, idx) => {
    if (item.children) {
      const isChildActive = item.children.some(
        (child) => child.path === currentPath,
      );
      initialDropdownState[idx] = isChildActive;
    }
  });
  const [dropdownOpen, setDropdownOpen] =
    useState<Record<number, boolean>>(initialDropdownState);
  const handleDropdownToggle = (idx: number) => {
    setDropdownOpen((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const SectionIcon = section.icon || FaChevronRight;

  return (
    <div className="mb-4">
      {/* Encabezado de la sección desplegable */}
      <button
        className="flex items-center justify-between w-full px-4 py-3 text-left text-white \
                 bg-primary-800/50 hover:bg-primary-600 transition-all rounded-lg mb-1\n                 border-l-4 border-amber-400"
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
          {filteredItems.map((item, index) => {
            // Obtener el icono para este elemento del menú
            const Icon = item.icon || getMenuItemIcon(item.name);

            if (item.children) {
              // Renderizar dropdown para Labels
              const isChildActive = item.children.some(
                (child) => child.path === currentPath,
              );
              const isOpen = dropdownOpen[index] || false;
              return (
                <div key={index} className="mb-1">
                  <button
                    className={`flex items-center px-4 py-2.5 rounded-lg w-full transition-all ${
                      isChildActive
                        ? "bg-amber-500 text-white shadow-md"
                        : "text-white/90 hover:bg-primary-600 hover:text-white hover:shadow"
                    }`}
                    onClick={() => handleDropdownToggle(index)}
                  >
                    <Icon
                      className={`mr-3 ${isChildActive ? "text-white" : "text-amber-400"}`}
                    />
                    <span className="font-medium flex-1 text-left">
                      {item.name}
                    </span>
                    {isOpen ? (
                      <FaChevronDown className="ml-2 text-white" />
                    ) : (
                      <FaChevronRight className="ml-2 text-amber-400" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="ml-6 mt-1 space-y-1">
                      {item.children.map((child, cidx) => {
                        const ChildIcon =
                          child.icon || getMenuItemIcon(child.name);
                        return (
                          <Link
                            key={cidx}
                            to={child.path}
                            className={`flex items-center px-4 py-2 rounded-lg transition-all ${
                              currentPath === child.path
                                ? "bg-amber-500 text-white font-semibold"
                                : "text-white/90 hover:bg-primary-600 hover:text-white"
                            }`}
                          >
                            <ChildIcon
                              className={`mr-3 ${currentPath === child.path ? "text-white" : "text-amber-500"}`}
                            />
                            <span className="font-medium">{child.name}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={index}
                to={item.path}
                onClick={() => {
                  if (isExpanded) setIsExpanded(false);
                  onClose();
                }}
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
  const { user } = useUser();

  const userRole = useMemo(() => {
    return user?.role as UserRole | undefined;
  }, [user]);

  // Opciones del menú lateral con roles definidos
  const menuSections: MenuSection[] = [
    {
      title: "Main",
      icon: FaThLarge,
      roles: [
        UserRole.USER,
        UserRole.SUPER_ADMIN,
        UserRole.UNIVERSAL_SUPER_ADMIN,
      ],
      items: [
        {
          name: "Dashboard",
          path: "/dashboard",
          icon: FaHome,
          roles: [UserRole.USER, UserRole.SUPER_ADMIN],
        },
        {
          name: "Inventory",
          path: "/inventory",
          icon: FaBoxOpen,
          roles: [UserRole.USER, UserRole.SUPER_ADMIN],
        },
        // {
        //   name: "Bottle reading",
        //   path: "/bottle-reading",
        //   icon: TbRulerMeasure2,
        //   roles: [UserRole.USER, UserRole.SUPER_ADMIN],
        // },
        {
          name: "Catalog",
          path: "/catalog",
          icon: FaWineBottle,
          roles: [UserRole.UNIVERSAL_SUPER_ADMIN],
        },
        {
          name:"Registration Request",
          path: "/pqr",
          icon: FaUsers,
          roles: [UserRole.UNIVERSAL_SUPER_ADMIN],
        },
        {
          name: "Bottle scanner",
          path: "/checkout",
          icon: FaQrcode,
          roles: [UserRole.USER, UserRole.SUPER_ADMIN],
        },
        {
          name: "Labels",
          path: "#", // No path, acts as a parent for dropdown
          icon: FaTag,
          roles: [UserRole.SUPER_ADMIN],
          children: [
            {
              name: "Bottle Labels",
              path: "/labels", // Actual path for bottle labels
              icon: FaTag,
              roles: [UserRole.SUPER_ADMIN],
            },
            {
              name: "Inventory Labels",
              path: "/labels/inventory", // New path for inventory labels
              icon: FaTag,
              roles: [UserRole.SUPER_ADMIN],
            },
          ],
        },
      ],
    },
    {
      title: "Administration",
      icon: FaUsersCog,
      roles: [UserRole.SUPER_ADMIN],
      items: [
        {
          name: "Users",
          path: "/users",
          icon: FaUsers,
          roles: [UserRole.SUPER_ADMIN],
        },
        {
          name: "Stations",
          path: "/stations",
          icon: FaServer,
          roles: [UserRole.SUPER_ADMIN],
        },
        {
          name: "Events",
          path: "/events",
          icon: FaCalendarAlt,
          roles: [UserRole.SUPER_ADMIN],
        },
        {
          name: "Alerts",
          path: "/alerts",
          icon: FaBell,
          roles: [UserRole.SUPER_ADMIN],
        },
        {
          name: "Settings",
          path: "/settings",
          icon: FaCog,
          roles: [UserRole.UNIVERSAL_SUPER_ADMIN],
        },
        {
          name: "Roles",
          path: "/roles",
          icon: GrShieldSecurity,
          roles: [UserRole.SUPER_ADMIN],
        },
      ],
    },
    {
      title: "Reports",
      icon: FaChartPie,
      roles: [UserRole.SUPER_ADMIN],
      items: [
        {
          name: "Exports",
          path: "/exports",
          icon: FaFileExport,
          roles: [UserRole.SUPER_ADMIN, UserRole.UNIVERSAL_SUPER_ADMIN],
        },
        {
          name: "Analytics",
          path: "/analytics",
          icon: FaChartBar,
          roles: [UserRole.SUPER_ADMIN, UserRole.UNIVERSAL_SUPER_ADMIN],
        },
      ],
    },
  ];
  // Filtrar secciones según el rol del usuario
  const filteredSections = menuSections.filter((section) =>
    hasAccess(userRole || UserRole.USER, section.roles),
  );

  return (
    <>
      {/* Backdrop para dispositivos móviles */}
      {isOpen && (
        <div className="fixed inset-0 z-30 md:hidden" onClick={onClose}></div>
      )}
      {/* Sidebar - Posicionado debajo del header, SIN BORDE LATERAL */}
      <aside
        className={`fixed top-16 left-0 h-[calc(100%-4rem)] w-64 bg-navy-700 text-white z-40
               transition-transform transform duration-300 ease-in-out
               ${isOpen ? "translate-x-0" : "-translate-x-full"}
               shadow-lg shadow-black/20`}
      >
        {/* Contenido del sidebar con secciones - SCROLL PERSONALIZADO */}
        <div
          className="px-3 py-3 overflow-y-auto h-full"
          style={{
            scrollbarWidth: "thin",
            scrollbarColor: "#fcd34d #092360", // Color de thumb y track (amber y azul)
            msOverflowStyle: "none", // Para Internet Explorer
          }}
        >
          {filteredSections.map((section, index) => (
            <MenuSectionComponent
              key={index}
              section={section}
              currentPath={currentPath}
              userRole={userRole}
              onClose={onClose} // Pasar la función onClose
            />
          ))}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
