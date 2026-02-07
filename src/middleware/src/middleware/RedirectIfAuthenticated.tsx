import { useState, useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { authService } from '@/services/auth';
import { usePhysicalInventoriesOptional } from '@/context/PhysicalInventoryContext';

// Componente de carga mientras verificamos la autenticación
const LoadingScreen = () => (
  <div className="min-h-screen bg-primary-gradient flex items-center justify-center">
    <div className="bg-white p-6 rounded-lg shadow-xl">
      <div className="flex items-center space-x-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-amber-500"></div>
        <span className="text-gray-700 text-lg">Verificando...</span>
      </div>
    </div>
  </div>
);

/**
 * Componente que redirige a los usuarios autenticados al dashboard
 * y permite a los usuarios no autenticados acceder al login
 */
const RedirectIfAuthenticated = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const physicalInventoryContext = usePhysicalInventoriesOptional();
  const requiresPhysicalInventory = physicalInventoryContext?.requiresPhysicalInventory || false;
  const isInitializing = physicalInventoryContext?.initializing ?? false; // Cambiar a false por defecto

  useEffect(() => {
    const checkAuth = async () => {

      try {
        // Validar el token contra el servidor
        const validationResult = await authService.validateToken();
        setIsAuthenticated(validationResult.isValid);
      } catch (error: any) {
        console.error("Error al verificar autenticación:", error);
        setIsAuthenticated(false);
      }
    };

    checkAuth();
  }, []);

  // Mientras verificamos autenticación, mostramos pantalla de carga
  // Solo esperamos initializing si el contexto está disponible
  if (isAuthenticated === null || (physicalInventoryContext && isInitializing)) {
    return <LoadingScreen />;
  }

  // Si está autenticado, redirigir según el estado de physical inventory
  if (isAuthenticated) {
    // Si requiere physical inventory, redirigir allí
    if (requiresPhysicalInventory) {
      return <Navigate to="/physical-inventory" replace />;
    }
    // Si no, redirigir al dashboard
    return <Navigate to="/dashboard" replace />;
  }

  // Si no está autenticado, mostrar el componente de login
  return <Outlet />;
};

export default RedirectIfAuthenticated;