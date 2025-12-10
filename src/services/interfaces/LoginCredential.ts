export interface LoginCredentials {
    email: string;
    password: string;
}

export interface AuthResponse {
    access_token: string;
    user: UserData;
    client: Client;
    statusCode: number;
    clientId?: number;
    message?: string;
    plan_type?: string;
}

export interface UserData {
    id: string;
    name?: string;
    lastName?: string;
    email?: string;
    role?: string;
}

export interface Client {
    id: string;
    name: string;
}

// Interfaz para la respuesta de validación del token
export interface ValidateTokenResponse {
  isValid: boolean;
  user?: {
    id: number;
    email: string;
    name: string;
    lastName: string;
    role: string;
  };
  client?: {
    id: number;
    name: string;
  };
  message?: string;
  error?: string;
  statusCode?: number;
}
