import { useState, useEffect, useRef } from "react";
import { jwtDecode } from "jwt-decode";
import type { UserInfo } from "../core/models/types";
import type { Permission } from "@/core/models/permission";

export const useUser = () => {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [permissions, setPermissions] = useState<Omit<Permission, "id" | "description">[]>([]);
  const permissionsRef = useRef<typeof permissions>(permissions);
  const [loading, setLoading] = useState(false);
  const [administrador, setAdministrador] = useState(false);
  const [statusSubscription, setStatusSubscription] = useState<string | null>(null);

  const initializeUser = () => {
    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      if (token) {
        try {
          const decoded = jwtDecode<UserInfo>(token);
          setUser(decoded);
          
          // Validar que roles exista y sea un array antes de procesarlo
          const permissions = (decoded?.roles && Array.isArray(decoded.roles))
            ? decoded.roles.map(role => role.permissions).flat() as Permission[]
            : [];
          
          permissionsRef.current = permissions;
          setPermissions(permissions);
          setStatusSubscription(decoded.statusSubscription || null);
          
          // name administrador, super administrador hacerlo boolean
          const roleName = (decoded?.roles && Array.isArray(decoded.roles) && decoded.roles.length > 0)
            ? decoded.roles[0]?.name || ""
            : "";
          
          if (roleName.toLowerCase() === "administrator") {
            setAdministrador(true);
          }
        } catch (error) {
          localStorage.removeItem("token");
          setUser(null);
          permissionsRef.current = [];
          setPermissions([]);
        }
      } else {
        setUser(null);
        permissionsRef.current = [];
        setPermissions([]);
      }
    } catch (error) {
      setUser(null);
      permissionsRef.current = [];
      setPermissions([]);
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

  const hasPermision = (requiredPermission: Omit<Permission, "id" | "description">) => {
    return permissionsRef.current.some(p => p.action === requiredPermission.action && p.resource === requiredPermission.resource);
  }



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
    administrador,
    statusSubscription,
    ...getUserNames(),
    loading,
    hasPermision
  };
};