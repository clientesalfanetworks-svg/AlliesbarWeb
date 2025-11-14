import { useState, useEffect } from "react";
import { FaPlus, FaSearch, FaEye, FaEdit, FaRegEdit } from "react-icons/fa";
import { Toast } from "@/components/ui/Toast";
import { DataTable } from "@/components/ui/tables/DataTable";
import Header from "@/components/ui/Header";
import { useRoles } from "@/context/RoleContext";
import {
  type Role,
  type Permission,
  getScopeColor,
  RoleScope,
} from "@/core/models/role";
import type { FilterConfig } from "@/components/ui/HeaderFilter";
import HeaderFilters from "@/components/ui/HeaderFilter";
import RoleDetailsModal from "@/components/roles/RolesModal";
import { getScopeIcon } from "@/lib/utils/role";
import { useUser } from "@/hooks/useUser";
import { IoMdEye } from "react-icons/io";

export default function Roles() {
  const {
    roles,
    fetchRoles,
    loading,
    error,
    clearMessages,
    successMessage,
    createRole,
    updateRole,
    currentFilters,
    updateFilters,
    fetchPaginatedRoles,
    pagination,
  } = useRoles();

  const { hasPermision } = useUser();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [currentRole, setCurrentRole] = useState<Role | null>(null);

  // ⬅️ AGREGAR ESTE useEffect PARA CARGAR LOS DATOS AL INICIO
  useEffect(() => {
    fetchPaginatedRoles(currentFilters);
  }, []); // Array vacío para que solo se ejecute al montar el componente

  const applyFilters = () => {
    fetchPaginatedRoles();
  };

  const resetFilters = () => {
    updateFilters({
      search: "",
      isActive: undefined,
      scope: undefined,
      page: 1,
      limit: 10,
    });
    fetchPaginatedRoles();
  };

  const handleFiltersChange = (newFilters: any) => {
    // Reset page to 1 when filters change
    updateFilters({ ...newFilters, page: 1 });
  };

  // Función para agrupar permisos por recurso
  const groupPermissionsByResource = (permissions: Permission[]) => {
    return permissions.reduce((acc, permission) => {
      if (!acc[permission.resource]) {
        acc[permission.resource] = [];
      }
      acc[permission.resource].push(permission);
      return acc;
    }, {} as Record<string, Permission[]>);
  };

  // Componente para mostrar permisos de forma compacta
  const PermissionsBadge = ({ permissions }: { permissions: Permission[] }) => {
    const activePermissions = permissions.filter((p) => p.isActive);
    const groupedPermissions = groupPermissionsByResource(activePermissions);
    const resourceCount = Object.keys(groupedPermissions).length;

    if (resourceCount === 0) {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
          No permissions
        </span>
      );
    }

    return (
      <div className="flex flex-wrap gap-1">
        {Object.entries(groupedPermissions)
          .slice(0, 3)
          .map(([resource, perms]) => (
            <span
              key={resource}
              className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-accent-100 text-accent-800 border border-accent-200"
              title={`${resource}: ${perms.map((p) => p.action).join(", ")}`}
            >
              {resource} ({perms.length})
            </span>
          ))}
        {resourceCount > 3 && (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
            +{resourceCount - 3} more
          </span>
        )}
      </div>
    );
  };

  // Renderizado personalizado para el modo grid
  const renderRoleGridItem = (role: Role) => (
    <div
      key={role.id}
      className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-all duration-200 cursor-pointer group"
      onClick={() => {
        setCurrentRole(role);
        setIsDetailsModalOpen(true);
      }}
    >
      {/* Header con scope */}
      <div
        className={`px-6 py-4 border-b ${getScopeColor(
          role.scope
        )} border-opacity-50`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {getScopeIcon(role.scope)}
            <span className="font-semibold text-sm uppercase tracking-wide">
              {role.scope}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">#{role.id}</span>
            <div
              className={`w-3 h-3 rounded-full ${
                role.isActive ? "bg-green-500" : "bg-gray-400"
              }`}
            />
          </div>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="p-6">
        <div className="mb-4">
          <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-accent transition-colors">
            {role.name}
          </h3>
          {role.description && (
            <p className="text-sm text-gray-600 line-clamp-2">
              {role.description}
            </p>
          )}
        </div>

        {/* Estadísticas de permisos */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              Permissions
            </span>
            <span className="text-sm font-bold text-accent">
              {role.permissions.filter((p) => p.isActive).length} active
            </span>
          </div>
          <PermissionsBadge permissions={role.permissions} />
        </div>

        {/* Footer con fechas */}
        <div className="pt-4 border-t border-gray-100">
          <div className="flex justify-between items-center text-xs text-gray-500">
            <span>
              Created: {new Date(role.createdAt).toLocaleDateString()}
            </span>
            <span>
              Updated: {new Date(role.updatedAt).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>

      {/* Botones de acción (aparecen en hover) */}
      <div className="px-6 pb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <div className="flex justify-end space-x-2">
          <button
            className="flex items-center space-x-1 bg-accent hover:bg-accent-dark text-white rounded-lg px-3 py-2 text-sm transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              setCurrentRole(role);
              setIsDetailsModalOpen(true);
            }}
          >
            <FaEye />
            <span>View</span>
          </button>
          <button
            className="flex items-center space-x-1 bg-blue-500 hover:bg-blue-600 text-white rounded-lg px-3 py-2 text-sm transition-colors"
            onClick={() => {
              setCurrentRole(role);
              setIsEditModalOpen(true);
            }}
          >
            <FaEdit />
            <span>Edit</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Configuración de columnas para la vista de tabla
  const columns = [
    {
      key: "id",
      title: "ID",
      width: "60px",
    },
    {
      key: "name",
      title: "Role Name",
      render: (role: Role) => (
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg ${getScopeColor(role.scope)} border`}>
            {getScopeIcon(role.scope)}
          </div>
          <div>
            <div className="font-semibold text-gray-900">{role.name}</div>
            {role.description && (
              <div className="text-sm text-gray-500 line-clamp-1">
                {role.description}
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      key: "scope",
      title: "Scope",
      render: (role: Role) => (
        <span
          className={`px-3 py-1 rounded-full text-sm font-medium border ${getScopeColor(
            role.scope
          )}`}
        >
          {role.scope}
        </span>
      ),
    },
    {
      key: "permissions",
      title: "Permissions",
      render: (role: Role) => (
        <div className="space-y-1">
          <PermissionsBadge permissions={role.permissions} />
          <div className="text-xs text-gray-500">
            {role.permissions.filter((p) => p.isActive).length} of{" "}
            {role.permissions.length} active
          </div>
        </div>
      ),
    },
    {
      key: "isActive",
      title: "Status",
      render: (role: Role) => (
        <span
          className={`px-3 py-1 rounded-full text-sm font-medium ${
            role.isActive
              ? "bg-green-100 text-green-800 border border-green-200"
              : "bg-gray-100 text-gray-800 border border-gray-200"
          }`}
        >
          {role.isActive ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      key: "createdAt",
      title: "Created",
      render: (role: Role) => (
        <div className="text-sm">
          <div className="text-gray-900">
            {new Date(role.createdAt).toLocaleDateString()}
          </div>
          <div className="text-gray-500">
            {new Date(role.createdAt).toLocaleTimeString()}
          </div>
        </div>
      ),
    },
  ];

  // Configuración de filtros
  const roleFilterConfigs: FilterConfig[] = [
    {
      key: "scope",
      type: "select",
      label: "Scope",
      placeholder: "All scopes",
      options: [
        { value: RoleScope.GLOBAL, label: "Global" },
        { value: RoleScope.REGIONAL, label: "Regional" },
        { value: RoleScope.STATION, label: "Station" },
      ],
      width: "w-full",
    },
    {
      key: "isActive",
      type: "select",
      label: "Status",
      placeholder: "All statuses",
      options: [
        { value: "true", label: "Active" },
        { value: "false", label: "Inactive" },
      ],
      width: "w-full",
    },
  ];

  const handleRoleCreate = async (data: Partial<Role>) => {
    const formattedData = {
      name: data.name || "",
      description: data.description || "",
      scope: data.scope || "GLOBAL",
      permissions: data.permissions?.map((p) => ({ id: p.id })),
    };

    try {
      await createRole(formattedData);
      fetchRoles();
    } catch (error) {
      console.error("Error creating role:", error);
    }
  };

  // Datos de resumen
  const summaryData = [
    {
      title: "Total Roles",
      value: roles.length,
      color: "text-gray-800",
    },
    {
      title: "Active Roles",
      value: roles.filter((role) => role.isActive).length,
      color: "text-green-600",
    },
    {
      title: "Global Roles",
      value: roles.filter((role) => role.scope === "GLOBAL").length,
      color: "text-red-600",
    },
    {
      title: "Total Permissions",
      value: roles.reduce(
        (total, role) =>
          total + role.permissions.filter((p) => p.isActive).length,
        0
      ),
      color: "text-blue-600",
    },
  ];

  const handleRoleUpdate = async (updatedRole: Partial<Role>) => {
    setIsEditModalOpen(true);
    const addPermissions = (updatedRole.permissions || [])
      .filter(
        (p) =>
          p.isActive && !currentRole?.permissions.some((cp) => cp.id === p.id)
      )
      .map((p) => ({ id: p.id }));
    const removePermissions = (currentRole?.permissions || [])
      .filter((cp) => !updatedRole.permissions?.some((p) => p.id === cp.id))
      .map((p) => ({ id: p.id }));
    const formattedData = {
      name: updatedRole.name || currentRole?.name || "",
      description: updatedRole.description || currentRole?.description || "",
      scope: updatedRole.scope || currentRole?.scope || "GLOBAL",
      addPermissions,
      removePermissions,
    };

    if (currentRole?.id) {
      await updateRole(currentRole?.id, formattedData);

      fetchRoles();
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        <Header
          title="Roles & Permissions"
          buttons={
            [
              hasPermision({ action: "create", resource: "role" }) && (
                <button
                  key="Roles"
                  onClick={() => setIsAddModalOpen(true)}
                  className="bg-accent hover:bg-accent-dark text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                >
                  <FaPlus />
                  <span>Add Rol</span>
                </button>
              ),
            ].filter(Boolean) as React.ReactElement[]
          }
          filters={
            <HeaderFilters
              filters={currentFilters}
              onFiltersChange={handleFiltersChange}
              onApplyFilters={applyFilters}
              onReset={resetFilters}
              filterConfigs={roleFilterConfigs}
              searchConfig={{
                key: "search",
                placeholder: "Search roles, permissions...",
                icon: <FaSearch />,
              }}
              loading={loading}
              applyOnChange={false}
            />
          }
        />

        <DataTable
          data={roles}
          columns={columns}
          loading={loading}
          error={error || undefined}
          onRowClick={(role) => {
            setCurrentRole(role);
            setIsDetailsModalOpen(true);
          }}
          renderGridItem={renderRoleGridItem}
          summaryData={summaryData}
          initialViewMode="grid"
          emptyStateMessage="No roles found. Create your first role to get started."
          actions={[
            {
              label: "View Details",
              onClick: (item) => {
                setCurrentRole(item);
                setIsDetailsModalOpen(true);
              },
              icon: IoMdEye,
            },
            {
              label: "Edit Role",
              onClick: (r) => {
                setCurrentRole(r);
                setIsEditModalOpen(true);
              },
              icon: FaRegEdit,
            },
          ]}
          pagination={pagination}
          onPageChange={(page) => {
            const newFilters = { ...currentFilters, page };
            updateFilters(newFilters);
            fetchPaginatedRoles(newFilters);
          }}
        />

        {/* Modals aquí */}
        {isDetailsModalOpen && currentRole && (
          <RoleDetailsModal
            role={currentRole}
            onClose={() => setIsDetailsModalOpen(false)}
            mode="view"
          />
        )}
        {isAddModalOpen && (
          <RoleDetailsModal
            onClose={() => setIsAddModalOpen(false)}
            mode="create"
            onSave={handleRoleCreate}
          />
        )}

        {isEditModalOpen && currentRole && (
          <RoleDetailsModal
            role={currentRole}
            onClose={() => {
              setIsEditModalOpen(false);
              setIsDetailsModalOpen(false);
            }}
            mode="edit"
            onSave={handleRoleUpdate}
          />
        )}

        {/* Toasts */}
        {error && (
          <Toast type="error" message={error} onClose={clearMessages} />
        )}

        {successMessage && (
          <Toast
            type="success"
            message={successMessage}
            onClose={clearMessages}
          />
        )}
      </div>
    </div>
  );
}
