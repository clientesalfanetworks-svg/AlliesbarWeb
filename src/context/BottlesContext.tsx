import React, { createContext, useContext, useEffect, useState } from "react";
import type { Bottle } from "@/core/models/bottle";
import { bottlesService } from "@/services/bottlesService";

interface BottlesContextType {
  bottles: Bottle[];
  loading: boolean;
  error: string | null;
  refreshData: () => Promise<void>;
  createBottle: (user: Omit<Bottle, "id">) => Promise<void>;
//   updateUser: (user: User) => Promise<void>;
//   deleteUser: (userId: number) => Promise<void>;
//   changePassword: (dni: string, newPassword: string) => Promise<void>;
}

// Crear el contexto
export const BottlesContext = createContext<BottlesContextType | undefined>(undefined);

// Provider component
export function BottlesProvider({ children }: { children: React.ReactNode }) {
  const [bottles, setBottles] = useState<Bottle[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cargar usuarios
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await bottlesService.getBottles();
      console.log("Bottles fetched successfully!!!:", data);

      const bottlesApi = data.data || [];
    
      setBottles(bottlesApi);
      setError(null);
    } catch (err) {
      setError("Error al cargar los usuarios");
      console.error("Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  };

  // Crear botella
  const createBottle = async (bottleData: Omit<Bottle, "id">) => {
    setLoading(true);
    try {
      const newBottle = await bottlesService.createBottle(bottleData);
      setBottles(prev => [...prev, newBottle]);
      setError(null);
    } catch (err) {
      setError("Error al agregar el usuario");
      console.error("Error adding user:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

//   // Actualizar usuario
//   const updateUser = async (userData: User) => {
//     setLoading(true);
//     try {
//       const updatedUser = await userService.updateUser(userData);
//       setUsers(prev => prev.map(user => 
//         user.id === updatedUser.id ? updatedUser : user
//       ));
//       setError(null);
//     } catch (err) {
//       setError("Error al actualizar el usuario");
//       console.error("Error updating user:", err);
//       throw err;
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Eliminar usuario
//   const deleteUser = async (userId: number) => {
//     setLoading(true);
//     try {
//       await userService.deleteUser(userId);
//       setUsers(prev => prev.filter(user => user.id !== userId));
//       setError(null);
//     } catch (err) {
//       setError("Error al eliminar el usuario");
//       console.error("Error deleting user:", err);
//       throw err;
//     } finally {
//       setLoading(false);
//     }
//   };

  // Refrescar datos
  const refreshData = async () => {
    await fetchUsers();
  };

  // Efecto para cargar los usuarios al montar el componente
  useEffect(() => {
    fetchUsers();
  }, []);

  const value = {
    bottles,
    loading,
    error,
    refreshData,
    createBottle
  };

  return (
    <BottlesContext.Provider value={value}>
      {children}
    </BottlesContext.Provider>
  );
}

// Custom hook para usar este contexto
export function useBottles() {
  const context = useContext(BottlesContext);
  if (!context) {
    throw new Error("useUsers must be used within a UsersProvider");
  }
  return context;
}
