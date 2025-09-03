import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '@/services/auth';
import type { DecodedToken } from '@/services/interfaces/DecodeTOken';

export function useUserData() {
  const [userData, setUserData] = useState<DecodedToken | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const loadUserData = async () => {
      const decoded = await authService.decodeToken();
      if (decoded) {
        setUserData(decoded);
      }
    };

    loadUserData();
  }, []);

  const handleLogout = async () => {
    try {
      await authService.logout();
      navigate('/');
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  const handleViewProfile = () => {
    navigate('/profile');
  };

  // Extraer inicial del nombre para avatar
  const getInitial = () => {
    if (userData?.name) {
      return userData.name.charAt(0).toUpperCase();
    }
    return 'U';
  };

  const getLogo = () => {
    if (userData?.clientLogo) {
      return userData.clientLogo;
    }
    return null;
  }

  // Obtener nombre para mostrar
  const getDisplayName = () => {
    if (userData?.name) {
      const names = userData.name.split(' ');
      return names[0];
    }
    return 'Usuario';
  };

  return {
    userData,
    handleLogout,
    handleViewProfile,
    getInitial,
    getDisplayName,
    getLogo
  };
}