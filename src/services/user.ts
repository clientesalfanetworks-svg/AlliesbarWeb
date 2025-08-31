import api from './config/apiConfig';
import type { CreateUserDto, UpdateUserDto, User } from '../core/models/user';
class UserService {
    // Obtener todos los usuarios
    async getUsers(): Promise<User[]> {
        try {
            const response = await api.get('/users');
            return response.data;
        } catch (error) {
            console.error('Error al obtener usuarios:', error);
            throw error;
        }
    }

    // Obtener un usuario por ID
    async getUserById(id: number): Promise<User> {
        try {
            const response = await api.get(`/users/${id}`);
            return response.data;
        } catch (error) {
            console.error(`Error al obtener el usuario con ID ${id}:`, error);
            throw error;
        }
    }

    // Crear un nuevo usuario
    async createUser(userData: CreateUserDto): Promise<User> {
        try {
            const response = await api.post('/users', userData);
            if(response.status < 200 || response.status >= 300){
                throw new Error(response.data.message);
            }
            return response.data;
        } catch (error) {
            console.error('Error al crear usuario:', error);
            throw error;
        }
    }

    // Actualizar un usuario existente
    async updateUser(id: number, userData: UpdateUserDto): Promise<User> {
        try {
            const response = await api.patch(`/users/${id}`, userData);
            return response.data;
        } catch (error) {
            console.error(`Error al actualizar el usuario con ID ${id}:`, error);
            throw error;
        }
    }

    // Eliminar un usuario
    async deleteUser(id: number): Promise<void> {
        try {
            await api.delete(`/users/${id}`);
        } catch (error) {
            console.error(`Error al eliminar el usuario con ID ${id}:`, error);
            throw error;
        }
    }

    // Registrar credencial WebAuthn para un usuario
    async registerWebAuthnCredential(userId: number, credentialData: any): Promise<User> {
        try {
            // Extraer datos relevantes
            const credentialId = credentialData.id;
            const publicKey = credentialData.response.publicKey ||
                credentialData.response.attestationObject;
            const authenticatorType = credentialData.authenticatorAttachment || 'cross-platform';
            const deviceName = credentialData.deviceName || 'Dispositivo sin nombre';

            // Crear el objeto con la estructura esperada por el backend
            const updateData: UpdateUserDto = {
                // Usar el ID de la credencial como clave biométrica principal
                byometric_key: credentialId,

                // Incluir los detalles completos en webAuthnCredential
                webAuthnCredential: {
                    publicKey: publicKey,
                    counter: 0,
                    authenticatorType: authenticatorType,
                    deviceName: deviceName
                }
            };

            // Usar el endpoint general de actualización de usuarios
            const response = await api.patch(`/users/${userId}`, updateData);
            return response.data;
        } catch (error) {
            console.error(`Error al registrar credencial WebAuthn para el usuario ${userId}:`, error);
            throw error;
        }
    }

    // Cambiar status de usuario
    async changeStatus(userId: number): Promise<User> {
        try {
            const response = await api.patch(`/users/status/${userId}`);
            return response.data;
        } catch (error) {
            console.error(`Error al cambiar status del usuario ${userId}:`, error);
            throw error;
        }
    }
}

export const userService = new UserService();