import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { userService } from '@/services/user';
import type { User, CreateUserDto, UpdateUserDto, Status } from '@/core/models/user';

// Definir la forma del contexto
interface UserContextType {
    users: User[];
    currentUser: User | null;
    isLoading: boolean;
    error: string | null;
    clearMessages: () => void;
    successMessage?: string | null;
    fetchUsers: () => Promise<void>;
    fetchUserById: (id: number) => Promise<void>;
    createUser: (userData: CreateUserDto) => Promise<User>;
    updateUser: (id: number, userData: UpdateUserDto) => Promise<User>;
    deleteUser: (id: number) => Promise<void>;
    registerWebAuthnCredential: (userId: number, credentialData: any) => Promise<User>;
    changeUserStatus: (userId: number, status: Status) => Promise<User>;
    clearError: () => void;
}

// Crear el contexto con un valor inicial
const UserContext = createContext<UserContextType | undefined>(undefined);

// Proveedor del contexto
export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [users, setUsers] = useState<User[]>([]);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    // Cargar usuarios al inicializar
    useEffect(() => {
        fetchUsers();
    }, []);

    // Función para obtener todos los usuarios
    const fetchUsers = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const fetchedUsers = await userService.getUsers();
            setUsers(fetchedUsers);
        } catch (err) {
            setError('Error al obtener usuarios');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    // Función para obtener un usuario por ID
    const fetchUserById = async (id: number) => {
        setIsLoading(true);
        setError(null);
        try {
            const user = await userService.getUserById(id);
            if (!user) {
                setError(`Usuario con ID ${id} no encontrado`);
                setCurrentUser(null);
                return;
            }

            setSuccessMessage('User fetched successfully');
            setCurrentUser(user);
        } catch (err) {
            setError(`Error al obtener el usuario con ID ${id}`);
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    // Función para crear un usuario
    const createUser = async (userData: CreateUserDto): Promise<User> => {
        setIsLoading(true);
        setError(null);
        try {
            const newUser = await userService.createUser(userData);
            setSuccessMessage('User created successfully');
            setUsers(prevUsers => [...prevUsers, newUser]);
            return newUser;
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al crear el usuario');
            console.error(err);
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    // Función para actualizar un usuario
    const updateUser = async (id: number, userData: UpdateUserDto): Promise<User> => {
        setIsLoading(true);
        setError(null);
        try {
            const updatedUser = await userService.updateUser(id, userData);
            setSuccessMessage('User updated successfully');
            setUsers(prevUsers =>
                prevUsers.map(user => user.id === id ? updatedUser : user)
            );
            if (currentUser?.id === id) {
                setCurrentUser(updatedUser);
            }
            return updatedUser;
        } catch (err: any) {
            setError(err.response?.data?.message || `Error al actualizar el usuario con ID ${id}`);
            console.error(err);
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    // Función para eliminar un usuario
    const deleteUser = async (id: number): Promise<void> => {
        setIsLoading(true);
        setError(null);
        try {
            await userService.deleteUser(id);
            setSuccessMessage('User deleted successfully');
            setUsers(prevUsers => prevUsers.filter(user => user.id !== id));
            if (currentUser?.id === id) {
                setCurrentUser(null);
            }
        } catch (err: any) {
            setError(err.response?.data?.message || `Error al eliminar el usuario con ID ${id}`);
            console.error(err);
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    // Función para registrar credencial WebAuthn
    const registerWebAuthnCredential = async (userId: number, credentialData: any): Promise<User> => {
        setIsLoading(true);
        setError(null);
        try {
            const updatedUser = await userService.registerWebAuthnCredential(userId, credentialData);
            setUsers(prevUsers =>
                prevUsers.map(user => user.id === userId ? updatedUser : user)
            );
            if (currentUser?.id === userId) {
                setCurrentUser(updatedUser);
            }
            return updatedUser;
        } catch (err: any) {
            setError(err.response?.data?.message || `Error al registrar credencial biométrica`);
            console.error(err);
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    // Función para cambiar el status de un usuario
    const changeUserStatus = async (userId: number, status: Status): Promise<User> => {
        setIsLoading(true);
        setError(null);
        try {
            const updatedUser = await userService.changeStatus(userId, status);
            setUsers(prevUsers =>
                prevUsers.map(user => user.id === userId ? updatedUser : user)
            );
            if (currentUser?.id === userId) {
                setCurrentUser(updatedUser);
            }
            return updatedUser;
        } catch (err: any) {
            setError(err.response?.data?.message || `Error al cambiar el status del usuario`);
            console.error(err);
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    // Función para limpiar errores
    const clearError = () => setError(null);

    // Función para limpiar mensajes
    const clearMessages = () => {
        setError(null);
        setSuccessMessage(null);
    };


    // Valor del contexto que se proporcionará
    const value = {
        users,
        currentUser,
        isLoading,
        error,
        fetchUsers,
        fetchUserById,
        createUser,
        updateUser,
        deleteUser,
        registerWebAuthnCredential,
        changeUserStatus,
        clearError,
        successMessage,
        clearMessages
    };

    return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

// Hook personalizado para usar el contexto
export const useUserContext = () => {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUserContext debe ser usado dentro de un UserProvider');
    }
    return context;
};