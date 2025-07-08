import { useNotificationContext } from '@/context/NotificationContext';

export function useNotifications() {
    const {
        notifications,
        fetchNotifications,
        updateNotification,
        clearNotification,
        isLoading,
    } = useNotificationContext();


    // Calcular número de notificaciones no leídas
    const unreadNotifications = notifications.filter(
        (notification) => notification.status !== 'READ'
    ).length;

    // Manejar lectura de una notificación
    const handleMarkAsRead = async (id: number) => {
        try {
            await updateNotification(id, { status: 'READ' });
        } catch (error) {
            console.error('Error al marcar como leída:', error);
        }
    };

    // Manejar eliminación de una notificación
    const handleClearNotification = async (id: number) => {
        try {
            await clearNotification(id);
        } catch (error) {
            console.error('Error al eliminar notificación:', error);
        }
    };

    // Marcar todas las notificaciones como leídas
    const markAllAsRead = async () => {
        try {
            for (const notification of notifications) {
                if (notification.status !== 'READ') {
                    await updateNotification(notification.id, { status: 'READ' });
                }
            }
        } catch (error) {
            console.error('Error al marcar todas como leídas:', error);
        }
    };

    return {
        notifications,
        unreadNotifications,
        fetchNotifications,
        handleMarkAsRead,
        handleClearNotification,
        markAllAsRead,
        isLoading,
    };
}