import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { authService } from '@/services/auth';
import { useNavigate } from 'react-router-dom';
import { startAuthentication } from '@simplewebauthn/browser';

interface LoginUserDto {
    email: string;
    password: string;
}

export interface ValidOtpDto {
    email: string;
    otp: string;
}

export interface ResetPasswordDto {
    email: string;
    otp: string;
    newPassword: string;
}
// forgotPassword, validOtp, resetPassword
// Definir la forma del contexto
interface AuthContextType {
    loginUser: (data: LoginUserDto) => Promise<void>;
    loginAdmin: (data: LoginUserDto) => Promise<void>;
    forgotPassword: (email: string) => Promise<void>;
    validOtp: (data: ValidOtpDto) => Promise<void>;
    resetPassword: (data: ResetPasswordDto) => Promise<void>;
    handleBiometricLogin: () => Promise<void>;
    isBiometricLoading: boolean;
    biometricError: string | null;
    clearError: () => void;
    isLoading: boolean;
    error: string | null;
    typeError: "error" | "warning" | null;
}

// Crear el contexto con un valor inicial
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Proveedor del contexto
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [isBiometricLoading, setIsBiometricLoading] = useState(false);
    const [biometricError, setBiometricError] = useState<string | null>(null);
    const [typeError, setTypeError] = useState<"error" | "warning" | null>(null);


    // Función para autenticar al usuario normal
    const loginUser = async (data: LoginUserDto) => {
        try {
            setIsLoading(true);
            const response = await authService.login(data);
            
            // Si es error 402, redirigir directamente sin verificar token
            if (response?.statusCode === 402) {
                if (response.clientId !== undefined && response.clientId !== null) {
                    localStorage.setItem("reactivation_clientId", response.clientId.toString());
                }
                localStorage.setItem("reactivation_message", response.message ?? "");
                localStorage.setItem("plan_type", response.plan_type ?? "");
                window.location.replace("/reactivate-subscription");
                return;
            }
            
            if (!response.access_token) {
                throw new Error("Login failed: No access token received.");
            }
            setIsLoading(false);
            navigate("/dashboard");
        } catch (error: any) {
            handleLoginError(error);
        } finally {
            setIsLoading(false);
        }
    };

    const loginAdmin = async (data: LoginUserDto) => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await authService.loginAdmin(data);
            
            // Si es error 402, redirigir directamente sin verificar token
            if (response?.statusCode === 402) {
                window.location.replace("/reactivate-subscription");
                return;
            }
            
            if (!response.access_token) {
                throw new Error("Admin login failed: No access token received.");
            }
            navigate("/dashboard");
        } catch (error: any) {
            handleLoginError(error);
        } finally {
            setIsLoading(false);
        }
    };


    const forgotPassword = async (email: string) => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await authService.forgotPassword(email);
            if (response.status !== 200) {
                throw new Error("Some problem with forgot password");
            }
        } catch (error: any) {
            throw error;
        } finally {
            setIsLoading(false);
        }
    }

    const validOtp = async (data: ValidOtpDto) => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await authService.submitOtp(data);
            if (response.status !== 200) {
                throw new Error("Some problem Valid OTP");
            }
        } catch (error: any) {
            throw error;
        } finally {
            setIsLoading(false);
        }
    }

    // resetPassword: (data: ResetPasswordDto) => Promise<void>;
    const resetPassword = async (data: ResetPasswordDto) => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await authService.resetPassword(data);
            if (response.status !== 200) {
                throw new Error("Some problem Reset password");
            }
        } catch (error: any) {
            throw error;
        } finally {
            setIsLoading(false);
        }
    }


    // Función para manejar errores de login (reutilizable)
    const handleLoginError = (error: any) => {
        if (error && error.statusCode === 401) {
            setTypeError("warning");
            setError("Invalid credentials, use is not active or user not found.");
        }
        else if (error instanceof Error) {
            setTypeError("error");
            setError(error.message);
        }
        else {
            setTypeError("error");
            setError("Unknown error occurred during login.");
        }
    };





    // Nueva función para manejar la autenticación biométrica
    async function handleBiometricLogin() {
        setIsBiometricLoading(true);
        setBiometricError(null);

        try {
            // 1. Obtener desafío del servidor
            const challengeResponse = await authService.startBiometricLogin();

            // 2. Usar WebAuthn para solicitar la credencial biométrica
            const authenticationResponse = await startAuthentication({
                optionsJSON: {
                    challenge: challengeResponse.challenge,
                    allowCredentials: [], // El servidor determinará qué credenciales son válidas
                    timeout: 60000,
                    userVerification: "preferred",
                    rpId: window.location.hostname,
                },
            });


            // 3. Verificar la autenticación con el servidor
            const authResult = await authService.verifyBiometricLogin({
                challengeId: challengeResponse.challengeId,
                credentialId: authenticationResponse.id,
                clientDataJSON: authenticationResponse.response.clientDataJSON,
                authenticatorData: authenticationResponse.response.authenticatorData,
                signature: authenticationResponse.response.signature,
            });
            if (!authResult || !authResult.access_token) {
                throw new Error("Autenticación biométrica fallida: No se recibió token de acceso.");
            }
            // 4. Redirigir al dashboard
            navigate("/dashboard");
        } catch (error) {
            console.error("Error en autenticación biométrica:", error);

            // Mejorar los mensajes de error para ser más informativos
            if (error instanceof Error) {

                if (error.name === "AbortError" || error.message.includes("timeout")) {
                    setBiometricError(
                        "La autenticación fue cancelada o expiró. Inténtalo nuevamente."
                    );
                } else if (error.message.includes("available authenticator")) {
                    setBiometricError(
                        "No se encontraron credenciales biométricas registradas para este dispositivo."
                    );
                } else {
                    setBiometricError(error.message);
                }
            } else {
                setBiometricError("Error desconocido en la autenticación biométrica");
            }
        } finally {
            setIsBiometricLoading(false);
        }
    }


    // Función para limpiar errores
    const clearError = () => {
        setError(null);
        setBiometricError(null);
        setTypeError(null);
    };

    // Valor del contexto que se proporcionará
    const value = {
        loginUser,
        loginAdmin,
        handleBiometricLogin,
        isBiometricLoading,
        biometricError,
        clearError,
        isLoading,
        error,
        typeError,
        forgotPassword,
        validOtp,
        resetPassword
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Hook personalizado para usar el contexto
export const useAuthContext = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuthContext debe ser usado dentro de un AuthProvider');
    }
    return context;
};