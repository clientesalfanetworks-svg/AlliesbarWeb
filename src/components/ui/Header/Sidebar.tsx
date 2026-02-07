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
  FaTruckLoading,
  FaExternalLinkAlt,
  FaExchangeAlt,
  FaTimesCircle,
  FaSmile,
  FaRuler,
  FaCashRegister,
  FaSync,
} from "react-icons/fa";
import type { IconType } from "react-icons";
import { useUser } from "@/hooks/useUser";
import { GrShieldSecurity } from "react-icons/gr";
import type { Permission } from "@/core/models/permission";
import { MdAssistant, MdDelete, MdOutlineInventory2, MdOutlineLiquor } from "react-icons/md";
import { PiWineFill } from "react-icons/pi";
import { IoMdBeer } from "react-icons/io";
import { usePhysicalInventoriesOptional } from "@/context/PhysicalInventoryContext";

// Definir interfaces para los tipos
interface MenuItem {
  name: string;
  path?: string; // Hacer path opcional para items que solo son contenedores
  icon?: IconType;
  permissions: { action: string; resource: string; isSuperAdmin?: boolean }[];
  children?: MenuItem[];
}

interface MenuSection {
  title: string;
  icon?: IconType;
  permissions: { action: string; resource: string; isSuperAdmin?: boolean }[];
  items: MenuItem[];
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

// Función para verificar si el usuario tiene acceso
const hasAccess = (
  userPermissions: Permission[],
  allowedPermissions: {
    action: string;
    resource: string;
    isSuperAdmin?: boolean;
  }[],
  isSuperAdmin?: boolean,
): boolean => {
  // Si no hay permisos definidos (array vacío), solo permitir a usuarios NO super admin
  if (allowedPermissions.length === 0) {
    return !isSuperAdmin; // Solo usuarios regulares pueden acceder
  }

  return allowedPermissions.some((allowed) => {
    // PRIORIDAD 1: Si el permiso especifica isSuperAdmin
    if (allowed.isSuperAdmin !== undefined) {
      // Si requiere ser superAdmin (true) y el usuario ES superAdmin
      if (allowed.isSuperAdmin === true && isSuperAdmin === true) {
        return true;
      }
      // Si requiere NO ser superAdmin (false) y el usuario NO es superAdmin
      if (allowed.isSuperAdmin === false && isSuperAdmin !== true) {
        return true;
      }
      // Si no cumple la condición de superAdmin, denegar
      return false;
    }

    // PRIORIDAD 2: Si no hay especificación de isSuperAdmin, verificar permisos normales
    // Solo para usuarios NO superAdmin
    if (!isSuperAdmin) {
      return userPermissions.some(
        (user) =>
          user.action === allowed.action && user.resource === allowed.resource,
      );
    }

    // Para superAdmin sin especificación isSuperAdmin, denegar por defecto
    return false;
  });
};
// Función para verificar si una sección tiene al menos un item accesible
const sectionHasAccessibleItems = (
  section: MenuSection,
  userPermissions: Permission[],
  isSuperAdmin?: boolean,
): boolean => {
  const accessibleItems = section.items.filter((item) => {
    if (item.children) {
      const hasChildAccess = item.children.some((child) =>
        hasAccess(userPermissions, child.permissions, isSuperAdmin),
      );
      return hasChildAccess;
    }
    const access = hasAccess(userPermissions, item.permissions, isSuperAdmin);
    return access;
  });

  return accessibleItems.length > 0;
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
  userPermissions,
  isSuperAdmin,
  onClose,
  requiresPhysicalInventory,
}: {
  section: MenuSection;
  currentPath: string;
  userPermissions: Permission[];
  isSuperAdmin?: boolean;
  onClose: () => void;
  requiresPhysicalInventory: boolean;
}) => {
  // Verificar si la sección tiene permisos explícitos y si el usuario los tiene
  const sectionHasPermissions = section.permissions.length > 0;
  const hasAccessToSection = sectionHasPermissions
    ? hasAccess(userPermissions, section.permissions, isSuperAdmin)
    : true;

  // Verificar si la sección tiene items accesibles
  const hasAccessibleItems = sectionHasAccessibleItems(
    section,
    userPermissions,
    isSuperAdmin,
  );

  // Si no tiene acceso a la sección O no tiene items accesibles, no mostrar
  if (!hasAccessToSection || !hasAccessibleItems) {
    return null;
  }

  // Filtrar items según los permisos del usuario
  const filteredItems = section.items.filter((item) => {
    if (item.children) {
      return item.children.some((child) =>
        hasAccess(userPermissions, child.permissions, isSuperAdmin),
      );
    }
    return hasAccess(userPermissions, item.permissions, isSuperAdmin);
  });

  // Si después del filtrado no hay items, no mostrar la sección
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

  // Manage dropdown state for all items with children (both level 2 and level 3)
  const initialDropdownState: Record<number, boolean> = {};
  const initialNestedDropdownState: Record<string, boolean> = {};

  filteredItems.forEach((item, idx) => {
    if (item.children) {
      const isChildActive = item.children.some((child) => {
        // Check if child itself is active
        if (child.path === currentPath) return true;
        // Check if any grandchild is active
        if (child.children) {
          return child.children.some(
            (grandchild) => grandchild.path === currentPath,
          );
        }
        return false;
      });
      initialDropdownState[idx] = isChildActive;

      // Initialize nested dropdowns for children with grandchildren
      item.children.forEach((child, cidx) => {
        if (child.children) {
          const isGrandchildActive = child.children.some(
            (grandchild) => grandchild.path === currentPath,
          );
          initialNestedDropdownState[`${idx}-${cidx}`] = isGrandchildActive;
        }
      });
    }
  });

  const [dropdownOpen, setDropdownOpen] =
    useState<Record<number, boolean>>(initialDropdownState);
  const [nestedDropdownOpen, setNestedDropdownOpen] = useState<
    Record<string, boolean>
  >(initialNestedDropdownState);

  const handleDropdownToggle = (idx: number) => {
    setDropdownOpen((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleNestedDropdownToggle = (key: string) => {
    setNestedDropdownOpen((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const SectionIcon = section.icon || FaChevronRight;

  return (
    <div className="mb-4">
      {/* Encabezado de la sección desplegable */}
      <button
        className="flex items-center justify-between w-full px-4 py-3 text-left text-white \
                 bg-primary-800/50 hover:bg-primary-600 transition-all rounded-lg mb-1 border-l-4 border-amber-400"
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
          isExpanded ? "max-h-[1000px]" : "max-h-0"
        }`}
      >
        <div className="pl-4 ml-2 mt-2 space-y-1">
          {filteredItems.map((item, index) => {
            // Obtener el icono para este elemento del menú
            const Icon = item.icon || getMenuItemIcon(item.name);

            if (item.children) {
              // Filtrar hijos accesibles
              const accessibleChildren = item.children.filter((child) => {
                if (child.children) {
                  // Si el hijo tiene sus propios hijos, verificar si alguno es accesible
                  return child.children.some((grandchild) =>
                    hasAccess(
                      userPermissions,
                      grandchild.permissions,
                      isSuperAdmin,
                    ),
                  );
                }
                return hasAccess(
                  userPermissions,
                  child.permissions,
                  isSuperAdmin,
                );
              });

              // Si no hay hijos accesibles, no mostrar el item
              if (accessibleChildren.length === 0) {
                return null;
              }

              // Verificar si algún hijo o nieto está activo
              const isChildActive = accessibleChildren.some((child) => {
                if (child.path === currentPath) return true;
                if (child.children) {
                  return child.children.some(
                    (grandchild) => grandchild.path === currentPath,
                  );
                }
                return false;
              });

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
                      className={`mr-3 ${
                        isChildActive ? "text-white" : "text-amber-400"
                      }`}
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

                  {/* Nivel 2: Hijos del item */}
                  {isOpen && (
                    <div className="ml-6 mt-1 space-y-1">
                      {accessibleChildren.map((child, cidx) => {
                        const ChildIcon =
                          child.icon || getMenuItemIcon(child.name);

                        // Si el hijo tiene sus propios hijos (nivel 3)
                        if (child.children) {
                          const accessibleGrandchildren = child.children.filter(
                            (grandchild) =>
                              hasAccess(
                                userPermissions,
                                grandchild.permissions,
                                isSuperAdmin,
                              ),
                          );

                          if (accessibleGrandchildren.length === 0) {
                            return null;
                          }

                          const nestedKey = `${index}-${cidx}`;
                          const isNestedOpen =
                            nestedDropdownOpen[nestedKey] || false;
                          const isGrandchildActive =
                            accessibleGrandchildren.some(
                              (grandchild) => grandchild.path === currentPath,
                            );

                          return (
                            <div key={cidx} className="mb-1">
                              <button
                                className={`flex items-center px-4 py-2 rounded-lg w-full transition-all ${
                                  isGrandchildActive
                                    ? "bg-amber-400 text-white"
                                    : "text-white/90 hover:bg-primary-500 hover:text-white"
                                }`}
                                onClick={() =>
                                  handleNestedDropdownToggle(nestedKey)
                                }
                              >
                                <ChildIcon
                                  className={`mr-3 text-sm ${
                                    isGrandchildActive
                                      ? "text-white"
                                      : "text-amber-300"
                                  }`}
                                />
                                <span className="font-medium flex-1 text-left text-sm">
                                  {child.name}
                                </span>
                                {isNestedOpen ? (
                                  <FaChevronDown className="ml-2 text-xs" />
                                ) : (
                                  <FaChevronRight className="ml-2 text-xs text-amber-300" />
                                )}
                              </button>

                              {/* Nivel 3: Nietos (grandchildren) */}
                              {isNestedOpen && (
                                <div className="ml-6 mt-1 space-y-1">
                                  {accessibleGrandchildren.map(
                                    (grandchild, gidx) => {
                                      const GrandchildIcon =
                                        grandchild.icon ||
                                        getMenuItemIcon(grandchild.name);
                                      return (
                                        <Link
                                          key={gidx}
                                          to={grandchild.path || "#"}
                                          onClick={onClose}
                                          className={`flex items-center px-3 py-1.5 rounded-lg transition-all text-sm ${
                                            currentPath === grandchild.path
                                              ? "bg-amber-500 text-white font-semibold"
                                              : "text-white/80 hover:bg-primary-500 hover:text-white"
                                          }`}
                                        >
                                          <GrandchildIcon
                                            className={`mr-2 text-xs ${
                                              currentPath === grandchild.path
                                                ? "text-white"
                                                : "text-amber-200"
                                            }`}
                                          />
                                          <span>{grandchild.name}</span>
                                        </Link>
                                      );
                                    },
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        }

                        // Si el hijo NO tiene hijos (nivel 2 simple)
                        return (
                          <Link
                            key={cidx}
                            to={child.path || "#"}
                            onClick={onClose}
                            className={`flex items-center px-4 py-2 rounded-lg transition-all ${
                              currentPath === child.path
                                ? "bg-amber-500 text-white font-semibold"
                                : "text-white/90 hover:bg-primary-600 hover:text-white"
                            }`}
                          >
                            <ChildIcon
                              className={`mr-3 ${
                                currentPath === child.path
                                  ? "text-white"
                                  : "text-amber-500"
                              }`}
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

            // Verificar permisos para items simples
            if (!hasAccess(userPermissions, item.permissions, isSuperAdmin)) {
              return null;
            }

            // Si no, renderiza como Link normal
            return (
              <Link
                key={index}
                to={item.path || "#"}
                onClick={() => {
                  if (isExpanded) setIsExpanded(false);
                  onClose();
                }}
                className={`flex items-center px-4 py-2.5 rounded-lg transition-all ${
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
  const { user, loading } = useUser();
  const physicalInventoryContext = usePhysicalInventoriesOptional();
  const requiresPhysicalInventory = physicalInventoryContext?.requiresPhysicalInventory || false;

  const userPermissions = useMemo(() => {
    const permissions =
      (user?.roles?.map((role) => role.permissions).flat() as Permission[]) ||
      [];
    return permissions;
  }, [loading, user]);

  const isSuperAdmin = user?.isSuperAdmin;

  const dashboardItem = {
    name: "Dashboard",
    path: "/dashboard",
    icon: FaHome,
    permissions: [
      { action: "read", resource: "dashboard", isSuperAdmin: true },
      { action: "read", resource: "dashboard", isSuperAdmin: false },
    ],
  };

  // Opciones del menú lateral con permisos definidos
  const menuSections: MenuSection[] = [
    {
      title: "Main",
      icon: FaThLarge,
      permissions: [],
      items: [
        {
          name: "Receiving",
          icon: FaTruckLoading,
          permissions: [{ action: "read", resource: "inventory" }],
          children: [
            {
              name: "Receiving Liquor",
              icon: MdOutlineLiquor,
              path: "/inventory?openAddBottle=true",
              permissions: [{ action: "read", resource: "inventory" }],
            },
            {
              name: "Receiving Beer",
              icon: IoMdBeer,
              path: "/inventory?openAddBottle=true&scanqr=false",
              permissions: [{ action: "read", resource: "inventory" }],
            },
            {
              name: "Receiving Wine",
              icon: PiWineFill,
              path: "/inventory?openAddBottle=true&scanqrWN=false",
              permissions: [{ action: "read", resource: "inventory" }],
            },
          ],
        },
        {
          name: "Transfer or move",
          icon: FaExchangeAlt,
          permissions: [{ action: "read", resource: "inventory" }],
          children: [
            {
              name: "Transfer Liquor",
              icon: MdOutlineLiquor,
              path: "/checkout?mode=transfer&scanqr=true",
              permissions: [{ action: "read", resource: "inventory" }],
            },
            {
              name: "Transfer Beer",
              icon: IoMdBeer,
              path: "/checkout?mode=transfer&scanUpcBR=true",
              permissions: [{ action: "read", resource: "inventory" }],
            },
            {
              name: "Transfer Wine",
              icon: PiWineFill,
              path: "/checkout?mode=transfer&scanUpcWN=true",
              permissions: [{ action: "read", resource: "inventory" }],
            },
          ],
        },
        {
          name: "Measure",
          path: "/checkout?mode=measure",
          icon: FaRuler,
          permissions: [{ action: "read", resource: "inventory" }],
        },
        {
          name: "Empty",
          icon: MdDelete,
          permissions: [{ action: "read", resource: "inventory" }],
          children: [
            {
              name: "Empty Liquor",
              icon: MdOutlineLiquor,
              path: "/checkout?mode=empty&scanqr=true",
              permissions: [{ action: "read", resource: "inventory" }],
            },
            {
              name: "Empty Beer",
              icon: IoMdBeer,
              path: "/checkout?mode=empty&scanUpcBR=true",
              permissions: [{ action: "read", resource: "inventory" }],
            },
            {
              name: "Empty Wine",
              icon: PiWineFill,
              path: "/checkout?mode=empty&scanUpcWN=true",
              permissions: [{ action: "read", resource: "inventory" }],
            },
          ],
        },
        {
          name: "Courtesy",
          path: "/checkout?mode=courtesy",
          icon: FaSmile,
          permissions: [{ action: "courtesy", resource: "inventory" }],
        },
        {
          name: "Broken",
          path: "/checkout?mode=broken",
          icon: FaTimesCircle,
          permissions: [{ action: "read", resource: "inventory" }],
        },
        {
          name: "Inventory",
          path: "/inventory",
          icon: FaBoxOpen,
          permissions: [{ action: "read", resource: "inventory" }],
        },
        {
          name: "Catalog",
          path: "/catalog",
          icon: FaWineBottle,
          permissions: [
            { action: "read", resource: "bottle", isSuperAdmin: true },
          ],
        },
        {
          name: "Registration Request",
          path: "/pqr",
          icon: FaUsers,
          permissions: [
            { action: "read", resource: "pqr", isSuperAdmin: true },
          ],
        },
        {
          name: "Clients",
          path: "/client",
          icon: FaUsers,
          permissions: [
            { action: "read", resource: "client", isSuperAdmin: true },
          ],
        },
      ],
    },
    {
      title: "Labels",
      icon: FaTag,
      permissions: [
        { action: "read", resource: "bottle" },
        { action: "read", resource: "inventory" },
      ],
      items: [
        {
          name: "Synchronize",
          path: "/labels?sync=true",
          icon: FaSync,
          permissions: [{ action: "read", resource: "bottle" }],
        },
        {
          name: "Bottle",
          icon: FaWineBottle,
          permissions: [{ action: "read", resource: "bottle" }],
          children: [
            {
              name: "Bottle Labels",
              path: "/labels",
              icon: FaTag,
              permissions: [{ action: "read", resource: "bottle" }],
            },
            {
              name: "Inventory Labels",
              path: "/labels/inventory",
              icon: FaTag,
              permissions: [{ action: "read", resource: "inventory" }],
            },
          ],
        },
      ],
    },
    {
      title: "Administration",
      icon: FaUsersCog,
      permissions: [
        { action: "read", resource: "user" },
        { action: "read", resource: "role" },
        { action: "read", resource: "supplier" },
        { action: "read", resource: "station" },
        { action: "read", resource: "event" },
        { action: "read", resource: "configuration" },
      ],
      items: [
        {
          name: "Users",
          path: "/users",
          icon: FaUsers,
          permissions: [{ action: "read", resource: "user" }],
        },
        {
          name: "Suppliers",
          path: "/suppliers",
          icon: FaTruckLoading,
          permissions: [{ action: "read", resource: "supplier" }],
        },
        {
          name: "Outlets",
          path: "/stations",
          icon: FaServer,
          permissions: [{ action: "read", resource: "station" }],
        },
        {
          name: "Events",
          path: "/events",
          icon: FaCalendarAlt,
          permissions: [{ action: "read", resource: "event" }],
        },
        {
          name: "Settings",
          path: "/settings",
          icon: FaCog,
          permissions: [{ action: "read", resource: "configuration" }],
        },
        {
          name: "Roles",
          path: "/roles",
          icon: GrShieldSecurity,
          permissions: [
            {
              action: "read",
              resource: "role",
            },
          ],
        },
      ],
    },
    {
      title: "Point of Sale",
      icon: FaCashRegister,
      permissions: [{ action: "read", resource: "point-sale" }],
      items: [
        {
          name: "Supplies",
          path: "/supplies",
          icon: FaBoxOpen,
          permissions: [{ action: "read", resource: "supplies" }],
        },
        {
          name: "Cocktails",
          path: "/cocktail",
          icon: FaWineBottle,
          permissions: [{ action: "read", resource: "cocktail-menu" }],
        },
        {
          name: "Sales",
          path: "/sales",
          icon: FaTag,
          permissions: [{ action: "create", resource: "point-sale" }],
        },
      ],
    },
    {
      title: "Reports",
      icon: FaChartPie,
      permissions: [
        { action: "read", resource: "dashboard", isSuperAdmin: true },
        { action: "read", resource: "dashboard", isSuperAdmin: false },
      ],
      items: [
        {
          name: "Exports",
          path: "/exports",
          icon: FaFileExport,
          permissions: [
            { action: "read", resource: "dashboard", isSuperAdmin: true },
            { action: "read", resource: "dashboard", isSuperAdmin: false },
          ],
        },
      ],
    },
  ];

  // Filtrar secciones que tienen items accesibles
  const filteredSections = menuSections.filter((section) => {
    const hasItems = sectionHasAccessibleItems(
      section,
      userPermissions,
      isSuperAdmin,
    );
    return hasItems;
  });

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
            scrollbarColor: "#fcd34d #092360",
            msOverflowStyle: "none",
          }}
        >
          {/* Superadmin external link */}
          {isSuperAdmin && (
            <div className="mb-4">
              <a
                href="https://www.smart.alliesbar.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white transition"
                onClick={onClose}
              >
                <FaExternalLinkAlt className="mr-3" />
                <span className="font-medium">Smart AlliesBar</span>
              </a>
            </div>
          )}
          {hasAccess(
            userPermissions,
            dashboardItem.permissions,
            isSuperAdmin,
          ) && !requiresPhysicalInventory && (
            <Link
              to={dashboardItem.path}
              onClick={onClose}
              className={`flex items-center px-4 py-2.5 rounded-lg transition-all ${
                currentPath === dashboardItem.path
                  ? "bg-amber-500 text-white shadow-md transform scale-[1.02]"
                  : "text-white/90 hover:bg-primary-600 hover:text-white hover:shadow"
              } mb-4`}
            >
              <dashboardItem.icon
                className={`mr-3 ${
                  currentPath === dashboardItem.path
                    ? "text-white"
                    : "text-amber-400"
                }`}
              />
              <span className="font-medium">{dashboardItem.name}</span>
            </Link>
          )}
          <Link
            to="/physical-inventory"
            onClick={onClose}
            className={`flex items-center px-4 py-2.5 rounded-lg transition-all mb-4 ${
              currentPath === "/physical-inventory"
                ? "bg-amber-500 text-white shadow-md transform scale-[1.02]"
                : "text-white/90 hover:bg-primary-600 hover:text-white hover:shadow"
            }`}
          >
            <MdOutlineInventory2
              className={`mr-3 ${
                currentPath === "/physical-inventory"
                  ? "text-white"
                  : "text-amber-400"
              }`}
            />
            <span className="font-medium">Physical Inventory</span>
          </Link>

          {/* Si requiresPhysicalInventory está activo, solo mostrar Physical Inventory */}
          {!requiresPhysicalInventory && (
            <>
              {filteredSections.map((section, index) => (
                <MenuSectionComponent
                  key={index}
                  section={section}
                  currentPath={currentPath}
                  userPermissions={userPermissions}
                  isSuperAdmin={isSuperAdmin}
                  onClose={onClose}
                  requiresPhysicalInventory={requiresPhysicalInventory}
                />
              ))}

              {/* Technical Assistance - always at the end */}
              <Link
                to="/assistance"
                onClick={onClose}
                className="flex items-center px-4 py-2.5 rounded-lg transition-all text-white/90 hover:bg-primary-600 hover:text-white mt-6"
              >
                <MdAssistant className="mr-3 text-amber-400" />
                <span className="font-medium">Technical Assistance</span>
              </Link>
            </>
          )}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
