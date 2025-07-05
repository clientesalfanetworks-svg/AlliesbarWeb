export interface DecodedToken {
    sub: number;       // ID de usuario
    email: string;     // Email del usuario
    name: string;      // Nombre del usuario
    role: string;      // Rol del usuario
    clientId?: number; // ID del cliente (opcional)
    iat: number;       // Issued at (tiempo de emisión)
    exp: number;       // Expiration time (tiempo de expiración)
    [key: string]: any; // Permite campos adicionales
}