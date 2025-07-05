import { useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import type { UserInfo } from "../core/models/types";

export const useUser = () => {
  const [user, setUser] = useState<UserInfo | null>(null);

  useEffect(() => {
    // Recuperar y decodificar el token JWT
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decoded = jwtDecode<UserInfo>(token);
        setUser(decoded);
      } catch (error) {
        console.error("Error al decodificar el token:", error);
      }
    }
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
    ...getUserNames()
  };
};