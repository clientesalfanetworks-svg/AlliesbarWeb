import {
  FaEdit,
  FaTrash,
  FaKey,
  FaChevronLeft,
  FaChevronRight,
  FaExclamationTriangle,
} from "react-icons/fa";
import { BsToggleOff, BsToggleOn } from "react-icons/bs";
import type { User } from "@/core/models/user";
import { Status } from "@/core/models/user";

interface UsersTableProps {
  users: User[];
  currentPage: number;
  totalPages: number;
  itemsPerPage: number;
  totalItems: number;
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onDeleteUser: (userId: number) => void;
  onChangePassword: (user: User) => void;
  onEditUser: (user: User) => void;
  onChangeStatus: (userId: number, status: Status) => void;
}

export function UsersTable({
  users,
  currentPage,
  totalPages,
  itemsPerPage,
  totalItems,
  isLoading,
  onPageChange,
  onDeleteUser,
  onEditUser,
  onChangeStatus,
onChangePassword
}: UsersTableProps) {
  // Calcular el rango de elementos mostrados
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(startItem + itemsPerPage - 1, totalItems);

    function getPrimaryRoleName(roles: any): string {
        if (!roles) {
            console.log("Roles", roles)
            return "N/A";
        }
        if (Array.isArray(roles)) return roles[0].role?.name ?? "N/A";
        if (typeof roles === "object") return roles.name ?? "N/A";
        return String(roles);
    }

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-lg mb-6 border border-gray-100 p-8 flex justify-center items-center">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#092360] mb-4"></div>
          <p className="text-gray-600">Cargando usuarios...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-lg mb-6 border border-gray-100 overflow-hidden">
      {/* Tabla de usuarios */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Usuario
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Email
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Rol
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Estado
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-6 py-8 whitespace-nowrap text-sm text-gray-500 text-center"
                >
                  <div className="flex flex-col items-center">
                    <FaExclamationTriangle className="text-amber-400 text-4xl mb-2" />
                    <p>No se encontraron usuarios</p>
                  </div>
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-[#092360] rounded-full flex items-center justify-center text-white font-medium">
                        {user.name ? user.name.charAt(0).toUpperCase() : "?"}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {user.name || "Usuario sin nombre"}
                        </div>
                        {user.byometric_key && (
                          <div className="text-xs text-[#092360] flex items-center mt-1">
                            <FaKey className="mr-1" size={10} />
                            <span>Biométrico registrado</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {user.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === "admin"
                          ? "bg-[#092360] bg-opacity-10 text-[#092360]"
                          : "bg-amber-100 text-amber-800"
                        }`}
                    >
                        {getPrimaryRoleName(user.userRoles)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="flex justify-center">
                      <button
                        onClick={() =>
                          onChangeStatus(
                            user.id,
                            user.status === Status.ACTIVE ? Status.SUSPENDED : Status.ACTIVE
                          )
                        }
                        className="flex items-center group"
                      >
                        {user.status === Status.ACTIVE ? (
                          <BsToggleOn className="text-[#092360] text-2xl group-hover:text-opacity-80" />
                        ) : (
                          <BsToggleOff className="text-gray-400 text-2xl group-hover:text-gray-600" />
                        )}
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <button className="text-[#092360] hover:text-[#092360]/80 bg-[#092360]/10 hover:bg-[#092360]/20 p-2 rounded-full transition-colors" onClick={() => onEditUser(user)}>
                        <FaEdit className="text-sm" />
                      </button>
                      <button
                        onClick={() => onDeleteUser(user.id)}
                        className="text-red-600 hover:text-red-900 bg-red-100 hover:bg-red-200 p-2 rounded-full transition-colors"
                      >
                        <FaTrash className="text-sm" />
                      </button>
                      <button
                          onClick={() => onChangePassword(user)}
                          className="text-amber-600 hover:text-amber-800 bg-amber-100 hover:bg-amber-200 p-2 rounded-full transition-colors">
                        <FaKey className="text-sm" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      {users.length > 0 && (
        <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${currentPage === 1
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
            >
              Anterior
            </button>
            <button
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${currentPage === totalPages
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
            >
              Siguiente
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Mostrando <span className="font-medium">{startItem}</span> a{" "}
                <span className="font-medium">{endItem}</span> de{" "}
                <span className="font-medium">{totalItems}</span> resultados
              </p>
            </div>
            <div>
              <nav
                className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px"
                aria-label="Pagination"
              >
                <button
                  onClick={() => onPageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${currentPage === 1
                      ? "text-gray-300 cursor-not-allowed"
                      : "text-gray-500 hover:bg-gray-50"
                    }`}
                >
                  <span className="sr-only">Anterior</span>
                  <FaChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>

                {/* Generar botones de paginación dinámicamente */}
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      onClick={() => onPageChange(page)}
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${currentPage === page
                          ? "bg-[#092360] border-[#092360] text-white z-10"
                          : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                        }`}
                    >
                      {page}
                    </button>
                  )
                )}

                <button
                  onClick={() => onPageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${currentPage === totalPages
                      ? "text-gray-300 cursor-not-allowed"
                      : "text-gray-500 hover:bg-gray-50"
                    }`}
                >
                  <span className="sr-only">Siguiente</span>
                  <FaChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}