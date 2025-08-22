import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { notificationService } from '@/services/notificationService';
import type { Notification } from '@/core/models/notification';
import { useUser } from '@/hooks/useUser';

// Definir la forma del contexto
interface NotificationContextType {
    notifications: Notification[];
    currentNotification: Notification | null;
    isLoading: boolean;
    error: string | null;
    fetchNotifications: () => Promise<void>;
    fetchNotificationById: (id: number) => Promise<void>;
    updateNotification: (id: number, notificationData: Partial<Notification>) => Promise<Notification>;
    clearNotification: (id: number) => Promise<void>;
    clearError: () => void;
}

// Crear el contexto con un valor inicial
const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Proveedor del contexto
export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [currentNotification, setCurrentNotification] = useState<Notification | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    // Obtener información del usuario
    const { user, loading: userLoading } = useUser();

 
    useEffect(() => {
  
        if (userLoading || !user) {
            return;
        }


        // Si hay usuario autenticado, cargar las notificaciones
        if (!user.isSuperAdmin) {
            fetchNotifications();
        }
    }, [user, userLoading]);

    // Función para obtener todas las notificaciones
    const fetchNotifications = async () => {
        // No hacer nada si no hay usuario autenticado
        if (!user) {
            return;
        }

        setIsLoading(true);
        setError(null);
        try {
            const fetchedNotifications = await notificationService.getNotifications();
            setNotifications(Array.isArray(fetchedNotifications) ? fetchedNotifications : [fetchedNotifications]);
        } catch (err) {
            setError('Error al obtener notificaciones');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    // Función para obtener una notificación por ID
    const fetchNotificationById = async (id: number) => {
        setIsLoading(true);
        setError(null);
        try {
            const notification = await notificationService.getNotificationById(id);
            setCurrentNotification(notification);
        } catch (err) {
            setError(`Error al obtener la notificación con ID ${id}`);
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    // Función para actualizar una notificación
    const updateNotification = async (id: number, notificationData: Partial<Notification>): Promise<Notification> => {
        setIsLoading(true);
        setError(null);
        try {
            const updatedNotification = await notificationService.updateNotification(id, notificationData);
            setNotifications(prevNotifications =>
                prevNotifications.map(notification => notification.id === id ? updatedNotification : notification)
            );
            if (currentNotification?.id === id) {
                setCurrentNotification(updatedNotification);
            }
            return updatedNotification;
        } catch (err: any) {
            setError(err.response?.data?.message || `Error al actualizar la notificación con ID ${id}`);
            console.error(err);
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    // Función para eliminar una notificación
    const clearNotification = async (id: number): Promise<void> => {
        setIsLoading(true);
        setError(null);
        try {
            await notificationService.clearNotifications(id);
            setNotifications(prevNotifications => prevNotifications.filter(notification => notification.id !== id));
            if (currentNotification?.id === id) {
                setCurrentNotification(null);
            }
        } catch (err: any) {
            setError(err.response?.data?.message || `Error al eliminar la notificación con ID ${id}`);
            console.error(err);
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    // Función para limpiar errores
    const clearError = () => setError(null);

    // Valor del contexto que se proporcionará
    const value = {
        notifications,
        currentNotification,
        isLoading,
        error,
        fetchNotifications,
        fetchNotificationById,
        updateNotification,
        clearNotification,
        clearError
    };

    return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};

// Hook personalizado para usar el contexto
export const useNotificationContext = () => {
    const context = useContext(NotificationContext);
    if (context === undefined) {
        throw new Error('useNotificationContext debe ser usado dentro de un NotificationProvider');
    }
    return context;
};