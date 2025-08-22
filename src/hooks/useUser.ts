import { useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import type { UserInfo } from "../core/models/types";

export const useUser = () => {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(false);

  const initializeUser = () => {
    setLoading(true);
    
    try {
      const token = localStorage.getItem("token");

      if (token) {
        try {
          const decoded = jwtDecode<UserInfo>(token);
          setUser(decoded);
        } catch (error) {
          localStorage.removeItem("token");
          setUser(null);
        }
      } else {
        setUser(null);
      }
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    
    // Inicializar al montar
    initializeUser();

    // Escuchar cambios en localStorage
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "token") {
        initializeUser();
      }
    };

    // Escuchar eventos personalizados para cambios en el mismo tab
    const handleTokenChange = () => {
      initializeUser();
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("tokenChanged", handleTokenChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("tokenChanged", handleTokenChange);
    };
  }, []);



  // Extraer nombre y apellido del campo name del JWT
  const getUserNames = () => {
    const fullName = user?.name || "";
    const nameParts = fullName.split(" ");
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || "";

    return {
      firstName,
      lastName,
      fullName,
      hasBiometricKey: !!user?.byometric_key,
      biometricKey: user?.byometric_key
    };
  };

  return {
    user,
    ...getUserNames(),
    loading
  };
};