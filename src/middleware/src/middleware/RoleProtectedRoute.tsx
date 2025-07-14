import { Navigate } from 'react-router-dom';
import { useUser } from '@/hooks/useUser';
import { UserRole } from '@/core/models/user';
import { useEffect, useState } from 'react';

interface RoleProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
  redirectTo?: string;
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
  allowedRoles,
  redirectTo = '/dashboard'
}) => {
  const { user } = useUser();
  const [isInitialized, setIsInitialized] = useState(false);
  
  useEffect(() => {
    // Dar tiempo para que useUser se inicialice
    const timer = setTimeout(() => {
      setIsInitialized(true);
    }, 100);
    
    return () => clearTimeout(timer);
  }, []);
  
  if (!isInitialized) {
    return <LoadingScreen />;
  }
  
  if (!user) {
    return <Navigate to="/" replace />;
  }

  const userRole = user.role as UserRole;
  const hasAccess = allowedRoles.includes(userRole);

  if (!hasAccess) {
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
};

export default RoleProtectedRoute;
export { UserRole };