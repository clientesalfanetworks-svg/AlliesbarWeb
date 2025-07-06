import React from 'react';
import { FaExclamationTriangle, FaInfoCircle } from "react-icons/fa";
import type { RegistrationStatus } from '../../core/models/types';

interface StatusMessageProps {
  registrationStatus: RegistrationStatus;
  errorMessage: string;
  isSimulationMode: boolean;
  isSupportedWebAuthn: boolean;
  isSecureContext: boolean;
  supportReason?: string;
}

export const StatusMessage: React.FC<StatusMessageProps> = ({
  registrationStatus,
  errorMessage,
  isSimulationMode,
  isSupportedWebAuthn,
  isSecureContext,
  supportReason
}) => {
  return (
    <>
      {isSimulationMode && (
        <div className="text-blue-600 text-sm mb-4 bg-blue-50 p-4 rounded flex items-start">
          <FaInfoCircle className="text-blue-600 mr-2 mt-1 flex-shrink-0" />
          <div>
            <p className="font-bold mb-1">Modo Simulación Activo</p>
            <p>La autenticación biométrica real está desactivada en el entorno de desarrollo. 
               Se utilizará una simulación para probar el flujo de registro.</p>
          </div>
        </div>
      )}

      {!isSupportedWebAuthn && !isSimulationMode && (
        <div className="text-red-500 text-sm mb-4 bg-red-50 p-4 rounded flex items-start">
          <FaExclamationTriangle className="text-red-500 mr-2 mt-1 flex-shrink-0" />
          <div>
            <p className="font-bold mb-1">WebAuthn no disponible</p>
            <p>{supportReason || "Tu navegador no soporta autenticación WebAuthn."}</p>
            {!isSecureContext && (
              <p className="mt-2">
                <strong>Sugerencia:</strong> WebAuthn requiere HTTPS. Prueba acceder a esta página 
                usando https:// o a través de localhost.
              </p>
            )}
          </div>
        </div>
      )}

      {registrationStatus === "error" && (
        <div className="text-red-500 text-sm mb-4 bg-red-50 p-2 rounded">
          {errorMessage}
        </div>
      )}

      {registrationStatus === "success" && (
        <div className="text-green-500 text-sm mb-4 bg-green-50 p-2 rounded">
          ¡Autenticación registrada con éxito!
        </div>
      )}
    </>
  );
};