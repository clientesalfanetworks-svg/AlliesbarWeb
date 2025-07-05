import type {
  BiometricType,
  RegistrationStatus,
  WebAuthnSupportInfo,
} from "@/core/models/types";
import { IoIosFingerPrint, IoMdCheckmarkCircle } from "react-icons/io";
import { FaUsb, FaInfoCircle, FaSpinner, FaKey, FaSyncAlt } from "react-icons/fa";

interface BiometricAuthSectionProps {
  selectedBiometric: BiometricType;
  registrationStatus: RegistrationStatus;
  errorMessage: string;
  supportInfo: WebAuthnSupportInfo;
  hasExistingBiometric: boolean;
  biometricKeyName?: string;
  onBiometricSelection: (type: BiometricType) => void;
  onRegister: () => void;
}

export function BiometricAuthSection({
  selectedBiometric,
  registrationStatus,
  errorMessage,
  supportInfo,
  hasExistingBiometric,
  biometricKeyName,
  onBiometricSelection,
  onRegister,
}: BiometricAuthSectionProps) {
  return (
    <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-lg p-6 mb-6 border border-gray-100">
      {/* Cabecera y notificaciones existentes */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-lg text-white">
            <IoIosFingerPrint className="text-xl" />
          </div>
          Autenticación Biométrica
        </h2>
        {hasExistingBiometric && (
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-green-100 text-green-800 text-sm font-medium">
            <IoMdCheckmarkCircle className="mr-1" /> Activa
          </span>
        )}
      </div>

      {/* Notificaciones y selectores existentes */}
      {hasExistingBiometric && (
        <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-lg shadow-sm">
          <div className="flex items-start">
            <FaInfoCircle className="text-blue-500 mt-1 mr-3 text-xl flex-shrink-0" />
            <div>
              <p className="text-blue-800 font-medium">
                Ya tienes una llave biométrica registrada
                {biometricKeyName ? `: ${biometricKeyName}` : ""}.
              </p>
              <p className="text-sm text-blue-600 mt-1">
                Si actualizas tu llave biométrica, la anterior dejará de
                funcionar.
              </p>
            </div>
          </div>
        </div>
      )}

      {!supportInfo.supported && (
        <div className="bg-gradient-to-r from-yellow-50 to-amber-50 text-yellow-800 p-4 rounded-lg mb-6 border border-yellow-200 shadow-sm">
          <div className="flex items-center">
            <FaInfoCircle className="text-yellow-500 mr-3 text-xl flex-shrink-0" />
            <p>
              {supportInfo.reason ||
                "Tu navegador no soporta autenticación biométrica."}
            </p>
          </div>
        </div>
      )}

      <div className="mb-6">
        <h3 className="text-lg font-medium text-gray-700 mb-4">
          Selecciona un método de autenticación:
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Opciones existentes */}
          {/* ... */}
          
          {/* Opción de Huella Digital */}
          <button
            className={`relative overflow-hidden group rounded-xl transition-all duration-300 ${
              !supportInfo.hasPlatformAuthenticator
                ? "opacity-60 cursor-not-allowed"
                : "hover:shadow-md transform hover:-translate-y-1"
            } ${
              selectedBiometric === "fingerprint"
                ? "border-2 border-primary-500 bg-gradient-to-br from-primary-50 to-blue-50 shadow-md"
                : "border border-gray-200 bg-white hover:border-primary-300"
            }`}
            onClick={() =>
              supportInfo.hasPlatformAuthenticator &&
              onBiometricSelection("fingerprint")
            }
            disabled={!supportInfo.hasPlatformAuthenticator}
          >
            <div className="p-6 flex flex-col items-center justify-center relative z-10">
              <div
                className={`mb-3 p-4 rounded-full ${
                  selectedBiometric === "fingerprint"
                    ? "bg-gradient-to-br from-primary-500 to-blue-600"
                    : "bg-gradient-to-br from-gray-100 to-gray-200 group-hover:from-primary-100 group-hover:to-blue-200"
                }`}
              >
                <IoIosFingerPrint
                  className={`text-4xl ${
                    selectedBiometric === "fingerprint"
                      ? "text-white"
                      : "text-gray-600 group-hover:text-primary-600"
                  }`}
                />
              </div>

              <h4
                className={`text-lg font-semibold ${
                  selectedBiometric === "fingerprint"
                    ? "text-primary-700"
                    : "text-gray-700 group-hover:text-primary-700"
                }`}
              >
                Huella Digital
              </h4>

              <p className="text-sm text-gray-500 mt-1 text-center">
                Usa la biometría integrada en tu dispositivo
              </p>

              {!supportInfo.hasPlatformAuthenticator && (
                <span className="mt-2 px-3 py-1 bg-red-100 text-red-600 text-xs font-medium rounded-full inline-block">
                  No disponible en este dispositivo
                </span>
              )}
            </div>

            {/* Efecto de selección */}
            {selectedBiometric === "fingerprint" && (
              <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-primary-500 to-blue-600"></div>
            )}
          </button>

          {/* Opción de Llave de Dispositivo */}
          <button
            className={`relative overflow-hidden group rounded-xl transition-all duration-300 hover:shadow-md transform hover:-translate-y-1 ${
              selectedBiometric === "device"
                ? "border-2 border-primary-500 bg-gradient-to-br from-primary-50 to-blue-50 shadow-md"
                : "border border-gray-200 bg-white hover:border-primary-300"
            }`}
            onClick={() => onBiometricSelection("device")}
          >
            <div className="p-6 flex flex-col items-center justify-center relative z-10">
              <div
                className={`mb-3 p-4 rounded-full ${
                  selectedBiometric === "device"
                    ? "bg-gradient-to-br from-primary-500 to-blue-600"
                    : "bg-gradient-to-br from-gray-100 to-gray-200 group-hover:from-primary-100 group-hover:to-blue-200"
                }`}
              >
                <FaUsb
                  className={`text-3xl ${
                    selectedBiometric === "device"
                      ? "text-white"
                      : "text-gray-600 group-hover:text-primary-600"
                  }`}
                />
              </div>

              <h4
                className={`text-lg font-semibold ${
                  selectedBiometric === "device"
                    ? "text-primary-700"
                    : "text-gray-700 group-hover:text-primary-700"
                }`}
              >
                Llave de Seguridad
              </h4>

              <p className="text-sm text-gray-500 mt-1 text-center">
                Usa un dispositivo de seguridad externo
              </p>
            </div>

            {/* Efecto de selección */}
            {selectedBiometric === "device" && (
              <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-primary-500 to-blue-600"></div>
            )}
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="bg-gradient-to-r from-red-50 to-pink-50 text-red-700 p-4 rounded-lg mb-6 border border-red-200 shadow-sm">
          <div className="flex items-center">
            <FaInfoCircle className="text-red-500 mr-3 text-xl flex-shrink-0" />
            <p>{errorMessage}</p>
          </div>
        </div>
      )}

      {/* BOTÓN CORREGIDO: Cambiamos los colores y añadimos iconos de react-icons */}
      <button
        className={`w-full py-3 px-4 rounded-lg font-medium text-center transition-all duration-300 shadow-sm flex items-center justify-center ${
          !selectedBiometric || registrationStatus === "registering"
            ? "bg-gray-300 cursor-not-allowed text-gray-500"
            : hasExistingBiometric
            ? "bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white hover:shadow-md"
            : "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white hover:shadow-md"
        }`}
        disabled={!selectedBiometric || registrationStatus === "registering"}
        onClick={onRegister}
      >
        {registrationStatus === "registering" ? (
          <>
            <FaSpinner className="animate-spin mr-2 text-lg" />
            <span className="ml-1">Registrando...</span>
          </>
        ) : hasExistingBiometric ? (
          <>
            <FaSyncAlt className="mr-2 text-lg" />
            <span className="ml-1">Actualizar llave biométrica</span>
          </>
        ) : (
          <>
            <FaKey className="mr-2 text-lg" />
            <span className="ml-1">Registrar llave biométrica</span>
          </>
        )}
      </button>

      {registrationStatus === "success" && (
        <div className="mt-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 rounded-lg border border-green-200 shadow-sm flex items-center">
          <IoMdCheckmarkCircle className="text-green-500 mr-3 text-xl flex-shrink-0" />
          <p>¡Llave biométrica registrada con éxito!</p>
        </div>
      )}
    </div>
  );
}