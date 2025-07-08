import { useState, useRef, useEffect } from 'react';
import { FaBell, FaCheckCircle, FaTrash, FaTimes } from 'react-icons/fa';
import { useNotifications } from '@/hooks/useNotifications'; 

export default function NotificationMenu() {
  const [notificationMenuOpen, setNotificationMenuOpen] = useState(false);
  const notificationMenuRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 640);
  
  const {
    notifications,
    unreadNotifications,
    fetchNotifications,
    handleMarkAsRead,
    handleClearNotification,
    markAllAsRead,
    isLoading
  } = useNotifications();

  // Función para formatear fechas de manera segura
  const formatDate = (dateString: string | number | Date | undefined | null) => {
    if (!dateString) return 'Fecha desconocida';
    
    try {
      const date = new Date(dateString);
      // Verificar si la fecha es válida
      if (isNaN(date.getTime())) {
        return 'Fecha inválida';
      }
      return date.toLocaleString();
    } catch (error) {
      console.error('Error formateando fecha:', error);
      return 'Fecha inválida';
    }
  };

  // Detectar cambios en el tamaño de pantalla
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Cierre del menú al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notificationMenuRef.current &&
        !notificationMenuRef.current.contains(event.target as Node)
      ) {
        setNotificationMenuOpen(false);
      }
    };

    if (notificationMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [notificationMenuOpen]);

  // Evitar scroll en el body cuando el modal móvil está abierto
  useEffect(() => {
    if (isMobile && notificationMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobile, notificationMenuOpen]);

  return (
    <div className="relative" ref={notificationMenuRef}>
      <button
        className="text-white relative hover:text-amber-400 transition-colors"
        aria-label="Notifications"
        onClick={() => {
          setNotificationMenuOpen(!notificationMenuOpen);
          if (!notificationMenuOpen) {
            fetchNotifications();
          }
        }}
      >
        <FaBell className="text-xl" />
        {unreadNotifications > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-xs rounded-full w-4 h-4 flex items-center justify-center">
            {unreadNotifications > 9 ? '9+' : unreadNotifications}
          </span>
        )}
      </button>

      {/* Notification dropdown menu - Desktop vs Mobile */}
      {notificationMenuOpen && (
        <>
          {/* Para dispositivos móviles: Modal de pantalla completa */}
          {isMobile ? (
            <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
              <div className="bg-white w-full h-full max-w-md max-h-full flex flex-col">
                {/* Encabezado del modal */}
                <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center bg-primary-gradient text-white">
                  <div>
                    <p className="text-base font-medium">Notificaciones</p>
                    <p className="text-xs">
                      {unreadNotifications} no leídas
                    </p>
                  </div>
                  <button
                    onClick={() => setNotificationMenuOpen(false)}
                    className="text-white hover:text-amber-400"
                  >
                    <FaTimes className="text-xl" />
                  </button>
                </div>
                
                {/* Contenido del modal */}
                <div className="flex-1 overflow-y-auto">
                  {isLoading ? (
                    <div className="p-4 text-center text-gray-500">
                      Cargando notificaciones...
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="p-4 text-center text-gray-500">
                      No hay notificaciones
                    </div>
                  ) : (
                    notifications.map((notification) => (
                      <div
                        key={notification.id ?? `notif-${Math.random()}`}
                        className={`px-4 py-4 border-b border-gray-100 ${
                          notification.status === "READ" ? 'opacity-70' : 'bg-blue-50'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="text-sm text-gray-600 mb-1">
                              {notification.message}
                            </p>
                            <p className="text-xs text-gray-400">
                              {formatDate(notification.createdAt)}
                            </p>
                          </div>
                          <div className="flex space-x-3 ml-3">
                            {notification.status !== "READ" && (
                              <button
                                onClick={() => handleMarkAsRead(notification.id)}
                                className="text-blue-500 hover:text-blue-700 p-1"
                                title="Marcar como leída"
                              >
                                <FaCheckCircle size={18} />
                              </button>
                            )}
                            <button
                              onClick={() => handleClearNotification(notification.id)}
                              className="text-red-400 hover:text-red-600 p-1"
                              title="Eliminar"
                            >
                              <FaTrash size={18} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                
                {/* Footer del modal */}
                {notifications.length > 0 && (
                  <div className="px-4 py-3 border-t border-gray-100">
                    <button 
                      className="w-full text-center py-2 text-sm text-white bg-blue-500 rounded-md hover:bg-blue-600 transition"
                      onClick={markAllAsRead}
                    >
                      Marcar todas como leídas
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Para dispositivos desktop: Dropdown tradicional */
            <div className="absolute right-0 mt-2 py-2 w-80 max-w-[calc(100vw-16px)] bg-white rounded-md shadow-xl z-20">
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-800">Notificaciones</p>
                <p className="text-xs text-gray-500">
                  {unreadNotifications} no leídas
                </p>
              </div>

              <div className="max-h-80 overflow-y-auto">
                {isLoading ? (
                  <div className="p-4 text-center text-gray-500">
                    Cargando notificaciones...
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="p-4 text-center text-gray-500">
                    No hay notificaciones
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <div
                      key={notification.id ?? `notif-${Math.random()}`}
                      className={`px-4 py-3 border-b border-gray-100 hover:bg-gray-50 ${
                        notification.status === "READ" ? 'opacity-70' : 'bg-blue-50'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <p className="text-xs text-gray-600">
                            {notification.message}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            {formatDate(notification.createdAt)}
                          </p>
                        </div>
                        <div className="flex space-x-1 ml-2">
                          {notification.status !== "READ" && (
                            <button
                              onClick={() => handleMarkAsRead(notification.id)}
                              className="text-blue-500 hover:text-blue-700 p-1"
                              title="Marcar como leída"
                            >
                              <FaCheckCircle size={14} />
                            </button>
                          )}
                          <button
                            onClick={() => handleClearNotification(notification.id)}
                            className="text-red-400 hover:text-red-600 p-1"
                            title="Eliminar"
                          >
                            <FaTrash size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
              
              {notifications.length > 0 && (
                <div className="px-4 py-2 border-t border-gray-100">
                  <button 
                    className="w-full text-center text-xs text-blue-500 hover:text-blue-700"
                    onClick={markAllAsRead}
                  >
                    Marcar todas como leídas
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}