import { Navigate } from 'react-router-dom';
import { useUser } from '@/hooks/useUser';
import { UserRole } from '@/core/models/user';
import { useEffect, useState } from 'react';

interface RoleProtectedRouteProps {
  children: React.ReactNode;
  allowedPermissions: { action: string; resource: string }[];
  redirectTo?: string;
  requireAll?: boolean; // Nueva prop para requerir todos los permisos
}

// Componente de carga
const LoadingScreen = () => (
  <div className="min-h-screen bg-primary-gradient flex items-center justify-center">
    <div className="bg-white p-6 rounded-lg shadow-xl">
      <div className="flex items-center space-x-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-amber-500"></div>
        <span className="text-gray-700 text-lg">Verificando permisos...</span>
      </div>
    </div>
  </div>
);

const RoleProtectedRoute: React.FC<RoleProtectedRouteProps> = ({
  children,
  allowedPermissions,
  redirectTo = '/dashboard',
  requireAll = false // Por defecto solo requiere uno
}) => {
  const { user, loading } = useUser(); // Asume que useUser tiene loading state
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Aumentar el tiempo de espera para la inicialización
    const timer = setTimeout(() => {
      setIsInitialized(true);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  // Mostrar loading mientras se inicializa o mientras useUser está cargando
  if (!isInitialized || loading) {
    return <LoadingScreen />;
  }

  // Si después de inicializar no hay usuario, redirigir al login
  if (!user) {
    return <Navigate to="/" replace />;
  }

  // Verificar permisos
  const userPermissions = user.roles?.flatMap(role => role.permissions) || [];


  let hasAccess = allowedPermissions.length === 0 || (requireAll
    ? allowedPermissions.every(allowed =>
      userPermissions.some(permission =>
        permission.action === allowed.action && permission.resource === allowed.resource
      )
    )
    : allowedPermissions.some(allowed =>
      userPermissions.some(permission =>
        permission.action === allowed.action && permission.resource === allowed.resource
      )
    ));

  if (user?.isSuperAdmin) {
    hasAccess = true;
  }

  if (!hasAccess) {
    return <Navigate to={redirectTo} replace />;
  }


  return <>{children}</>;
};

export default RoleProtectedRoute;
export { UserRole };