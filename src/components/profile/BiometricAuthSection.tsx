import React from 'react';
import { FaFingerprint, FaLaptop } from "react-icons/fa";
import type { BiometricType, RegistrationStatus, WebAuthnSupportInfo } from '../../core/models/types';
import { BiometricOption } from './BiometricOption';
import { StatusMessage } from './StatusMessage';

interface BiometricAuthSectionProps {
  selectedBiometric: BiometricType;
  registrationStatus: RegistrationStatus;
  errorMessage: string;
  supportInfo: WebAuthnSupportInfo;
  onBiometricSelection: (type: BiometricType) => void;
  onRegister: () => void;
}

export const BiometricAuthSection: React.FC<BiometricAuthSectionProps> = ({
  selectedBiometric,
  registrationStatus,
  errorMessage,
  supportInfo,
  onBiometricSelection,
  onRegister
}) => {
  return (
    <div className="bg-white rounded-lg shadow-md mb-6 overflow-hidden">
      <div className="bg-primary-800 text-white p-3 flex items-center">
        <span className="text-lg font-medium">
          Autenticación de Dispositivo
        </span>
      </div>

      <div className="p-4">
        <StatusMessage
          registrationStatus={registrationStatus}
          errorMessage={errorMessage}
          isSimulationMode={supportInfo.simulationMode}
          isSupportedWebAuthn={supportInfo.supported}
          isSecureContext={supportInfo.secureContext}
          supportReason={supportInfo.reason}
        />
        
        <p className="text-sm text-gray-600 mb-4">Selecciona un método de autenticación:</p>

        <div className="flex justify-around mb-6">
          {/* Opción de Llave de Dispositivo */}
          <BiometricOption 
            type="device"
            title="Llave de Dispositivo"
            description="Compatible con todos los dispositivos"
            icon={FaLaptop}
            selected={selectedBiometric === "device"}
            disabled={false}
            onSelect={onBiometricSelection}
          />

          {/* Opción de Huella Digital */}
          <BiometricOption 
            type="fingerprint"
            title="Huella Digital"
            description={supportInfo.hasPlatformAuthenticator || supportInfo.simulationMode ? 
              "Requiere sensor biométrico" : 
              "No disponible en este dispositivo"}
            icon={FaFingerprint}
            selected={selectedBiometric === "fingerprint"}
            disabled={!supportInfo.hasPlatformAuthenticator && !supportInfo.simulationMode}
            onSelect={onBiometricSelection}
          />
        </div>

        <div className="flex justify-end">
          <button
            className={`py-2 px-5 rounded-lg ${
              selectedBiometric && registrationStatus !== "registering"
                ? "bg-amber-400 hover:bg-amber-500 text-white"
                : "bg-gray-200 text-gray-500 cursor-not-allowed"
            }`}
            disabled={
              !selectedBiometric || registrationStatus === "registering"
            }
            onClick={onRegister}
          >
            {registrationStatus === "registering"
              ? "Registrando..."
              : "Registrar Ahora"}
          </button>
        </div>
      </div>
    </div>
  );
};