import axios, { AxiosError } from 'axios';
import type { AuthResponse, LoginCredentials } from './interfaces/LoginCredential';

export interface AuthServiceInterface {
    axios: AxiosError;
}

class AuthService {
    private baseUrl = import.meta.env.VITE_API_URL_SERVER || 'http://localhost:3000';
    async login(credentials: LoginCredentials): Promise<AuthResponse> {
        try {
            const response = await axios.post<AuthResponse>(
                `${this.baseUrl}/auth/login`,
                credentials
            );

            if (response.data.access_token) {
                localStorage.setItem("token", response.data.access_token);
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

}
export const authService = new AuthService();