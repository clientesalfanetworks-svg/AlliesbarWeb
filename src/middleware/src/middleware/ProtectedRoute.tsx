import { useState, useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { authService } from "@/services/auth";
import { usePhysicalInventoriesOptional } from "@/context/PhysicalInventoryContext";

// Componente de carga mientras verificamos la autenticación
const LoadingScreen = () => (
  <div className="min-h-screen bg-primary-gradient flex items-center justify-center">
    <div className="bg-white p-6 rounded-lg shadow-xl">
      <div className="flex items-center space-x-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-amber-500"></div>
        <span className="text-gray-700 text-lg">
          Verificando autenticación...
        </span>
      </div>
    </div>
  </div>
);

interface ProtectedRouteProps {
  allowedRoles?: string[]; // Roles permitidos para acceder a la ruta
}

/**
 * Componente que protege las rutas que requieren autenticación
 * Verifica que el usuario esté autenticado y opcionalmente que tenga el rol requerido
 */
const ProtectedRoute = ({ allowedRoles }: ProtectedRouteProps) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const location = useLocation();
  const physicalInventoryContext = usePhysicalInventoriesOptional();
  const requiresPhysicalInventory = physicalInventoryContext?.requiresPhysicalInventory || false;
  const isInitializing = physicalInventoryContext?.initializing ?? false;

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Validar el token contra el servidor
        const validationResult = await authService.validateToken();

        if (validationResult.isValid && validationResult.user) {

          setIsAuthenticated(true);
          setUserRole(validationResult.user.role);
        } else {

          setIsAuthenticated(false);
          setUserRole(null);
        }
      } catch (error: any) {
        console.error("Error al verificar autenticación:", error);
        
        // Si es error 402, redirigir a reactivación sin recargar
        if (error?.status === 402) {
          window.location.replace("/reactivate-subscription");
          return;
        }
        
        setIsAuthenticated(false);
        setUserRole(null);
      }
    };

    checkAuth();
  }, []);

  // Mientras verificamos autenticación, mostramos pantalla de carga
  // Solo esperamos initializing si el contexto está disponible
  if (isAuthenticated === null || (physicalInventoryContext && isInitializing)) {
    return <LoadingScreen />;
  }

  // Si no está autenticado, redirigir al login
  if (!isAuthenticated) {
  

    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // If requires physical inventory and not already on that page, redirect
  if (requiresPhysicalInventory && location.pathname !== "/physical-inventory") {
    return <Navigate to="/physical-inventory" replace />;
  }

  // Si hay roles permitidos y el usuario no tiene uno de ellos
  if (
    allowedRoles &&
    allowedRoles.length > 0 &&
    userRole &&
    !allowedRoles.includes(userRole)
  ) {

    // Redirigir a una página de acceso denegado o al dashboard
    return <Navigate to="/access-denied" replace />;
  }

  // Si todo está bien, renderizar las rutas hijas
  return <Outlet />;
};

export default ProtectedRoute;
