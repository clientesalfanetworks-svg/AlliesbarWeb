import axios, {AxiosError} from 'axios';
import api from './config/apiConfig';
import type {AuthResponse, LoginCredentials, ValidateTokenResponse} from './interfaces/LoginCredential';
import type {DecodedToken} from './interfaces/DecodeTOken';
import {jwtDecode} from 'jwt-decode';
import type {ResetPasswordDto, ValidOtpDto} from "@/context/AuthContext.tsx";

export interface AuthServiceInterface {
    axios: AxiosError;
}
// Interfaces para autenticación biométrica
export interface BiometricChallengeResponse {
    challengeId: string;
    challenge: string;
}

// Interfaz actualizada para adaptarse a los datos del WebAuthn
export interface BiometricVerifyRequest {
    challengeId: string;
    credentialId?: string;
    clientDataJSON?: ArrayBuffer | string;
    authenticatorData?: ArrayBuffer | string;
    signature?: ArrayBuffer | string;
    keyId?: string;
}

class AuthService {
    async login(credentials: LoginCredentials): Promise<AuthResponse> {
        try {
            const response = await api.post<AuthResponse>(
                '/auth/login',
                credentials
            );

            if (response.data.access_token) {
                localStorage.setItem("token", response.data.access_token);
                // Limpiar datos de reactivación al loguearse exitosamente
                localStorage.removeItem("reactivation_clientId");
                localStorage.removeItem("reactivation_message");
            }
            return response.data;
        } catch (error) {
            const status = (error as AxiosError).response?.data;
            if (axios.isAxiosError(error)) {
                if (error.code === "ERR_NETWORK") {
                    return Promise.reject({ code: "ERR_NETWORK" });
                }
                console.error("Error durante el login:", error);
            }
            throw status;
        }
    }

    async forgotPassword(email: string){
        try {
            return await api.post(
                '/auth/forgot-password',
                {
                    email
                }
            );
        } catch (error) {
            const status = (error as AxiosError).response?.data;
            if (axios.isAxiosError(error)) {
                if (error.code === "ERR_NETWORK") {
                    return Promise.reject({ code: "ERR_NETWORK" });
                }
                console.error("Error durante el login:", error);
            }
            throw status;
        }
    }

    async submitOtp(data: ValidOtpDto){
        try {
            return await api.post(
                '/auth/validate-otp',
                data
            );
        } catch (error) {
            const status = (error as AxiosError).response?.data;
            if (axios.isAxiosError(error)) {
                if (error.code === "ERR_NETWORK") {
                    return Promise.reject({ code: "ERR_NETWORK" });
                }
                console.error("Error durante el valid otp:", error);
            }
            throw status;
        }
    }

    async resetPassword(data: ResetPasswordDto){
        try {
            return await api.post(
                '/auth/reset-password',
                data
            );
        } catch (error) {
            const status = (error as AxiosError).response?.data;
            if (axios.isAxiosError(error)) {
                if (error.code === "ERR_NETWORK") {
                    return Promise.reject({ code: "ERR_NETWORK" });
                }
                console.error("Error durante el resetPassword:", error);
            }
            throw status;
        }
    }


    async loginAdmin(credentials: LoginCredentials): Promise<AuthResponse> {
        try {
            const response = await api.post<AuthResponse>(
                '/auth/login-super',
                credentials
            );

            if (response.data.access_token) {

                localStorage.setItem("token", response.data.access_token);
                // Limpiar datos de reactivación al loguearse exitosamente
                localStorage.removeItem("reactivation_clientId");
                localStorage.removeItem("reactivation_message");
            }
            return response.data;
        } catch (error) {
            const status = (error as AxiosError).response?.data;
            if (axios.isAxiosError(error)) {
                if (error.code === "ERR_NETWORK") {
                    return Promise.reject({ code: "ERR_NETWORK" });
                }
                console.error("Error durante el login:", error);
            }
            throw status;
        }
    }

    /**
     * Decodifica el token JWT almacenado en localStorage
     * @returns El token decodificado o null si no hay token o es inválido
     */
    async decodeToken(): Promise<DecodedToken | null> {
        try {
            const token = localStorage.getItem("token");

            if (!token) {
                return null;
            }

            const decoded = jwtDecode<DecodedToken>(token);
            return decoded;
        } catch (error) {
            console.error("Error al decodificar el token:", error);
            return null;
        }
    }

    /**
     * Verifica si el token actual está expirado
     * @returns true si el token está expirado o no existe, false en caso contrario
     */
    async isTokenExpired(): Promise<boolean> {
        const decoded = await this.decodeToken();
        if (!decoded) {
            return true;
        }

        // Convertir a milisegundos y comparar con la hora actual
        const currentTime = Date.now() / 1000;
        return decoded.exp < currentTime;
    }

    /**
     * Valida el token contra el endpoint auth/validate-token
     * @returns Objeto con el estado de validez del token y la info del usuario
     */
    async validateToken(): Promise<ValidateTokenResponse> {
        try {
            const token = localStorage.getItem("token");


            if (!token) {
                return { isValid: false };
            }

            const response = await api.get<ValidateTokenResponse>(
                '/auth/validate-token'
            );


            return response.data;
        } catch (error) {
            console.error("Error al validar el token:", error);

            // Si es un error de autorización (401), retornamos un objeto similar al de la API
            if (axios.isAxiosError(error) && error.response?.status === 401) {
                return {
                    isValid: false,
                    message: "Token inválido o expirado",
                    error: "Unauthorized",
                    statusCode: 401
                };
            }

            // Para otros errores
            return {
                isValid: false,
                message: "Error al validar el token",
                error: "Error",
                statusCode: 500
            };
        }
    }

    // Nuevo método para iniciar login biométrico
    async startBiometricLogin(): Promise<BiometricChallengeResponse> {
        try {
            const response = await api.post<BiometricChallengeResponse>(
                '/auth/login-key/start'
            );
            return response.data;
        } catch (error) {
            console.error("Error al iniciar autenticación biométrica:", error);
            if (axios.isAxiosError(error)) {
                if (error.response) {
                    throw new Error(error.response.data.message || 'Error al iniciar autenticación biométrica');
                }
                throw new Error('No se pudo conectar con el servidor');
            }
            throw new Error('Error desconocido en la autenticación biométrica');
        }
    }

    // Nuevo método para verificar login biométrico (CORREGIR LA URL)
    async verifyBiometricLogin(verifyData: BiometricVerifyRequest): Promise<AuthResponse> {
        try {
            // Corregir la URL para que coincida con el resto del servicio (sin /api)
            const response = await api.post<AuthResponse>(
                '/auth/login-key/verify',
                verifyData
            );

            if (response.data.access_token) {
                localStorage.setItem("token", response.data.access_token);
                // Limpiar datos de reactivación al loguearse exitosamente
                localStorage.removeItem("reactivation_clientId");
                localStorage.removeItem("reactivation_message");
            }

            return response.data;
        } catch (error) {
            console.error("Error en verificación biométrica:", error);
            if (axios.isAxiosError(error)) {
                if (error.response) {
                    throw new Error(error.response.data.message || 'Credencial biométrica inválida');
                }
                throw new Error('No se pudo conectar con el servidor');
            }
            throw new Error('Error desconocido en la autenticación biométrica');
        }
    }

    saveBiometricKey(keyId: string): void {
        try {
            localStorage.setItem("biometricKeyId", keyId);
        } catch (error) {
            console.error("Error al guardar llave biométrica:", error);
        }
    }

    // Método para obtener ID de llave biométrica
    getBiometricKey(): string | null {
        return localStorage.getItem("biometricKeyId");
    }


    async logout(): Promise<void> {
        try {
            localStorage.removeItem("token");
            // Limpiar datos de reactivación al hacer logout
            localStorage.removeItem("reactivation_clientId");
            localStorage.removeItem("reactivation_message");
            localStorage.removeItem("plan_type");

        } catch (error) {
            console.error("Error durante el logout:", error);
            throw error;
        }
    }


}

export const authService = new AuthService();