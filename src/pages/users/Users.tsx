import { useState, useEffect } from "react";
import { UsersTable } from "@/components/users/UsersTable";
import { AddUserModal } from "@/components/users/AddUserModal";
import { useUserContext } from "../../context/UserContext";
import { Toast } from "@/components/ui/Toast";
import type { User, Status } from "@/core/models/user";
import { FaSearch, FaUsers } from "react-icons/fa";
import { useUser } from "@/hooks/useUser";
import Header from "@/components/ui/Header";
import HeaderFilters from "@/components/ui/HeaderFilter";
import EditUserModal from "@/components/users/EditUserModel";
import ChangePasswordModal from "@/components/users/ChangePasswordModal.tsx";

export default function Users() {
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [isEditUserModalOpen, setIsEditUserModalOpen] = useState(false);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User>();
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [toastMessage, setToastMessage] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  // const [currentFilters, setCurrentFilters] = useState<{ search: string }>({
  //   search: ""
  // })

  const { hasPermision } = useUser();

  // Usar el contexto para acceder a los datos y funciones
  const {
    users,
    isLoading,
    error,
    fetchUsers,
    createUser,
    deleteUser,
    changeUserStatus,
    clearError,
    clearMessages,
    successMessage,
    updateUser
  } = useUserContext();



  // Filtrar usuarios según el término de búsqueda
  const filteredUsers = searchTerm
    ? users.filter(
      (user) =>
        user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    : users;

  // Calcular paginación
  const totalItems = filteredUsers.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const currentUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  // Cargar usuarios al montar el componente
  useEffect(() => {
    fetchUsers();
  }, []);

  // Mostrar toast cuando hay un error
  useEffect(() => {
    if (error) {
      setToastMessage({
        type: "error",
        message: error,
      });

      // Limpiar después de mostrar
      const timer = setTimeout(() => {
        clearError();
        setToastMessage(null);
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [error, clearError]);

  const handleOpenAddUserModal = () => {
    setIsAddUserModalOpen(true);
  };

  const handleCloseAddUserModal = () => {
    setIsAddUserModalOpen(false);
  };
  const handleCloseEditUserModal = () => {
    setIsEditUserModalOpen(false);
  };

  const handleAddUser = async (userData: any) => {
    try {
      await createUser(userData);
      setIsAddUserModalOpen(false);
      setToastMessage({
        type: "success",
        message: "Usuario creado correctamente",
      });

      // Limpiar después de mostrar
      setTimeout(() => setToastMessage(null), 5000);
    } catch (error) {
      // El error ya se maneja en el contexto y se mostrará
    }
  };

  const handleDeleteUser = async (userId: number) => {
    if (window.confirm("¿Estás seguro de que deseas eliminar este usuario?")) {
      try {
        await deleteUser(userId);
        setToastMessage({
          type: "success",
          message: "Usuario eliminado correctamente",
        });

        // Ajustar página si es necesario
        if (currentUsers.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        }

        // Limpiar después de mostrar
        setTimeout(() => setToastMessage(null), 5000);
      } catch (error) {
        // El error ya se maneja en el contexto y se mostrará
      }
    }
  };

  const handleChangeStatus = async (userId: number, newStatus: Status) => {
    try {
      await changeUserStatus(userId);
      setToastMessage({
        type: "success",
        message: `Estado del usuario actualizado a "${newStatus}"`,
      });

      // Limpiar después de mostrar
      setTimeout(() => setToastMessage(null), 5000);
    } catch (error) {
      // El error ya se maneja en el contexto y se mostrará
    }
  };

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1); // Restablece a la primera página al buscar
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleEditUser = (user: User) => {
    setCurrentUser(user);
    setIsEditUserModalOpen(true);
  }

  const handleChangePassword = (user: User) => {
      setCurrentUser(user);
      setIsChangePasswordModalOpen(true);
  }



  return (
    <div className="p-4 bg-gray-50 min-h-screen">
      <div className="container mx-auto max-w-7xl">
        <Header
          title="User Management"
          buttons={[
            hasPermision({ action: "create", resource: "user" }) && (
              <button
                key="Add User"
                onClick={handleOpenAddUserModal}
                className="bg-accent hover:bg-accent-dark text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
              >
                <FaUsers />
                <span>Add User</span>
              </button>
            )
          ].filter(Boolean) as React.ReactElement[]}
          filters={
            <HeaderFilters
              filters={{
                search: searchTerm
              }}
              onFiltersChange={(e) => {
                handleSearch(e.search!)
              }}
              filterConfigs={[]}
              searchConfig={{
                key: "search",
                placeholder: "Search users...",
                icon: <FaSearch />,
              }}
            />}
        />

        <UsersTable
          users={currentUsers}
          currentPage={currentPage}
          totalPages={totalPages}
          itemsPerPage={itemsPerPage}
          totalItems={totalItems}
          isLoading={isLoading}
          onPageChange={handlePageChange}
          onDeleteUser={handleDeleteUser}
          onChangeStatus={handleChangeStatus}
          onEditUser={handleEditUser}
          onChangePassword={handleChangePassword}
        />

        <AddUserModal
          isOpen={isAddUserModalOpen}
          onClose={handleCloseAddUserModal}
          onAddUser={handleAddUser}
          isLoading={isLoading}
        />

        <EditUserModal
          isOpen={isEditUserModalOpen}
          onClose={handleCloseEditUserModal}
          user={currentUser!}
          isLoading={isLoading}
          onUpdateUser={updateUser}
        />


          <ChangePasswordModal
           isOpen={isChangePasswordModalOpen}
           onClose={() => {setIsChangePasswordModalOpen(false)}}
           onChangePassword={updateUser}
           isLoading={isLoading}
           userId={currentUser?.id!}
          />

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
