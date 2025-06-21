export interface LoginCredentials {
    email: string;
    password: string;
}

export interface AuthResponse {
    access_token: string;
    user: UserData;
    client: Client;
    statusCode: number;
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