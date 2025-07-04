import { useState, useEffect } from "react";
import { FaFingerprint, FaExclamationTriangle, FaInfoCircle, FaLaptop } from "react-icons/fa";
import { jwtDecode } from "jwt-decode";
import { startRegistration } from '@simplewebauthn/browser';

interface UserInfo {
  sub: number;
  email: string;
  name: string;
  role: string;
  clientId: number;
  iat: number;
  exp: number;
}

interface WebAuthnSupportInfo {
  supported: boolean;
  secureContext: boolean;
  reason?: string;
  available: boolean;
  simulationMode: boolean;
  hasPlatformAuthenticator: boolean;
}

export default function Profile() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [selectedBiometric, setSelectedBiometric] = useState<
    "device" | "fingerprint" | null
  >(null);
  const [registrationStatus, setRegistrationStatus] = useState<
    "idle" | "registering" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [supportInfo, setSupportInfo] = useState<WebAuthnSupportInfo>({
    supported: false,
    secureContext: false,
    available: false,
    simulationMode: false,
    hasPlatformAuthenticator: false
  });

  // Función para simular un registro WebAuthn
  const simulateWebAuthnRegistration = async () => {
    return new Promise((resolve) => {
      console.log("Simulando registro WebAuthn...");
      setTimeout(() => {
        resolve({
          id: "simulated-credential-" + Math.random().toString(36).substring(2, 15),
          rawId: btoa(Math.random().toString()),
          response: {
            attestationObject: "simulated-attestation-" + Date.now(),
            clientDataJSON: "simulated-client-data-" + Date.now()
          },
          type: "public-key",
          authenticatorAttachment: selectedBiometric === "device" ? "cross-platform" : "platform"
        });
      }, 2000);
    });
  };

  useEffect(() => {
    // Recuperar y decodificar el token JWT
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decoded = jwtDecode<UserInfo>(token);
        setUser(decoded);
      } catch (error) {
        console.error("Error al decodificar el token:", error);
      }
    }
    
    // Verificación completa de soporte WebAuthn
    checkWebAuthnSupport();
  }, []);

  // Verificación más completa del soporte de WebAuthn
  const checkWebAuthnSupport = async () => {
    const info: WebAuthnSupportInfo = {
      supported: false,
      secureContext: window.isSecureContext,
      available: false,
      simulationMode: false,
      hasPlatformAuthenticator: false
    };

    // Verificar si estamos en un contexto seguro (HTTPS o localhost)
    if (!info.secureContext) {
      info.reason = "No estás en un contexto seguro (HTTPS). WebAuthn requiere HTTPS excepto en localhost.";
      setSupportInfo(info);
      return;
    }

    // Verificar si PublicKeyCredential está disponible
    if (typeof window.PublicKeyCredential === 'undefined') {
      info.reason = "Tu navegador no soporta WebAuthn (PublicKeyCredential no está disponible).";
      setSupportInfo(info);
      return;
    }

    // Verificar si navigator.credentials está disponible
    if (!navigator.credentials) {
      info.reason = "Tu navegador no soporta la API Credentials.";
      setSupportInfo(info);
      return;
    }

    // Verificar si el dispositivo tiene autenticadores de plataforma (biometría)
    try {
      if (window.PublicKeyCredential && 
          typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function') {
        const hasPlatformAuth = await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
        info.hasPlatformAuthenticator = hasPlatformAuth;
      }
    } catch (error) {
      console.error("Error al verificar autenticadores de plataforma:", error);
    }

    // Todo parece estar bien, pero seguimos en modo simulación para desarrollo
    info.supported = true;
    info.available = true;
    // info.simulationMode = true; // Descomentar para activar simulación
    setSupportInfo(info);
    
    console.log("Estado de WebAuthn:", info);
  };

  const handleBiometricSelection = (type: "device" | "fingerprint") => {
    setSelectedBiometric(type);
    setRegistrationStatus("idle");
    setErrorMessage("");
  };

  // Función para generar un desafío aleatorio de 32 bytes en base64
  const generateChallenge = (): string => {
    const array = new Uint8Array(32);
    window.crypto.getRandomValues(array);
    
    // Convertir a string base64 y formatear para URL
    return btoa(String.fromCharCode(...Array.from(array)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');
  };

  const registerWebAuthnCredential = async () => {
    if (!user) {
      setErrorMessage("Información de usuario no disponible");
      setRegistrationStatus("error");
      return;
    }

    setRegistrationStatus("registering");

    try {
      let attestationResponse;
      
      if (supportInfo.simulationMode) {
        // Usar el modo simulado
        console.log("Usando modo simulado para WebAuthn");
        attestationResponse = await simulateWebAuthnRegistration();
      } else {
        // Implementación real de WebAuthn
        if (!supportInfo.supported) {
          throw new Error(supportInfo.reason || "WebAuthn no es compatible con este navegador");
        }
        
        // Generar opciones de registro localmente
        const challenge = generateChallenge();
        
        const domainName = window.location.hostname;
        const rpId = domainName.includes(':') ? 'localhost' : domainName;
        
        // Determinar tipo de autenticador basado en la selección
        const authenticatorAttachment = 
          selectedBiometric === "fingerprint" 
            ? 'platform' 
            : 'cross-platform';
        
        // Opciones para WebAuthn
        const registrationOptions = {
          challenge,
          rp: {
            name: 'Allies Bar',
            id: rpId,
          },
          user: {
            id: btoa(user.email).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''),
            name: user.email,
            displayName: user.name,
          },
          pubKeyCredParams: [
            { alg: -7, type: 'public-key' as const }, // ES256
            { alg: -257, type: 'public-key' as const }, // RS256
          ],
          timeout: 60000,
          attestation: 'none' as const,
          authenticatorSelection: {
            authenticatorAttachment: authenticatorAttachment as 'platform' | 'cross-platform',
            userVerification: 'preferred' as const,
            requireResidentKey: false,
          },
        };

        console.log("Iniciando registro WebAuthn con opciones:", registrationOptions);

        // Registrar credencial usando la biblioteca
        attestationResponse = await startRegistration({
          optionsJSON: registrationOptions
        });
      }
      
      console.log("CREDENTIAL CAPTURED:", attestationResponse);
      
      // Aquí normalmente enviarías la credencial al backend
      // await sendCredentialToServer(attestationResponse);
      
      setRegistrationStatus("success");
      setTimeout(() => {
        setRegistrationStatus("idle");
      }, 3000);
      
    } catch (error) {
      console.error("Error al registrar la credencial:", error);
      setRegistrationStatus("error");
      
      if (error instanceof Error) {
        // Mensajes más amigables para errores comunes
        if (error.message.includes('The operation either timed out')) {
          setErrorMessage('La operación ha expirado. Intenta nuevamente.');
        } else if (error.message.includes('already registered')) {
          setErrorMessage('Esta credencial ya está registrada.');
        } else if (error.message.includes('platform authenticator') || 
                  error.message.includes('not allowed by the user agent')) {
          setErrorMessage('Este dispositivo no tiene capacidades biométricas o no están disponibles. Por favor, elige la opción "Llave de Dispositivo" o intenta desde otro dispositivo.');
        } else {
          setErrorMessage(error.message);
        }
      } else {
        setErrorMessage('Error desconocido durante el registro');
      }
    }
  };

  const handleRegisterBiometric = () => {
    if (!selectedBiometric) return;
    registerWebAuthnCredential();
  };

  // Extraer nombre y apellido del campo name del JWT
  const fullName = user?.name || "";
  const nameParts = fullName.split(" ");
  const firstName = nameParts[0] || "";
  const lastName = nameParts.slice(1).join(" ") || "";

  return (
    <div className="p-4">
      <div className="container mx-auto p-4 max-w-4xl">
        <h1 className="text-2xl font-bold text-white mb-6">
          Perfil de Usuario
        </h1>

        {/* Sección de Identificación Biométrica */}
        <div className="bg-white rounded-lg shadow-md mb-6 overflow-hidden">
          <div className="bg-primary-800 text-white p-3 flex items-center">
            <span className="text-lg font-medium">
              Autenticación de Dispositivo
            </span>
          </div>

          <div className="p-4">
            {supportInfo.simulationMode && (
              <div className="text-blue-600 text-sm mb-4 bg-blue-50 p-4 rounded flex items-start">
                <FaInfoCircle className="text-blue-600 mr-2 mt-1 flex-shrink-0" />
                <div>
                  <p className="font-bold mb-1">Modo Simulación Activo</p>
                  <p>La autenticación biométrica real está desactivada en el entorno de desarrollo. 
                     Se utilizará una simulación para probar el flujo de registro.</p>
                </div>
              </div>
            )}

            {!supportInfo.supported && !supportInfo.simulationMode && (
              <div className="text-red-500 text-sm mb-4 bg-red-50 p-4 rounded flex items-start">
                <FaExclamationTriangle className="text-red-500 mr-2 mt-1 flex-shrink-0" />
                <div>
                  <p className="font-bold mb-1">WebAuthn no disponible</p>
                  <p>{supportInfo.reason || "Tu navegador no soporta autenticación WebAuthn."}</p>
                  {!supportInfo.secureContext && (
                    <p className="mt-2">
                      <strong>Sugerencia:</strong> WebAuthn requiere HTTPS. Prueba acceder a esta página 
                      usando https:// o a través de localhost.
                    </p>
                  )}
                </div>
              </div>
            )}
            
            <p className="text-sm text-gray-600 mb-4">Selecciona un método de autenticación:</p>

            <div className="flex justify-around mb-6">
              {/* Opción de Llave de Dispositivo */}
              <div
                className={`flex flex-col items-center cursor-pointer p-4 rounded-lg ${
                  selectedBiometric === "device"
                    ? "bg-blue-100 border-2 border-blue-500"
                    : ""
                }`}
                onClick={() => handleBiometricSelection("device")}
              >
                <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center mb-3">
                  <FaLaptop className="text-blue-500 text-3xl" />
                </div>
                <span className="text-sm text-gray-700">
                  Llave de Dispositivo
                </span>
                <span className="text-xs text-gray-500 text-center mt-1">
                  Compatible con todos los dispositivos
                </span>
              </div>

              {/* Opción de Huella Digital - solo visible si el dispositivo lo soporta */}
              <div
                className={`flex flex-col items-center cursor-pointer p-4 rounded-lg ${
                  !supportInfo.hasPlatformAuthenticator && !supportInfo.simulationMode ? "opacity-50 pointer-events-none" : ""
                } ${
                  selectedBiometric === "fingerprint"
                    ? "bg-blue-100 border-2 border-blue-500"
                    : ""
                }`}
                onClick={() => supportInfo.hasPlatformAuthenticator || supportInfo.simulationMode ? 
                  handleBiometricSelection("fingerprint") : null}
              >
                <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center mb-3">
                  <FaFingerprint className="text-blue-500 text-3xl" />
                </div>
                <span className="text-sm text-gray-700">
                  Huella Digital
                </span>
                <span className="text-xs text-gray-500 text-center mt-1">
                  {supportInfo.hasPlatformAuthenticator || supportInfo.simulationMode ? 
                    "Requiere sensor biométrico" : 
                    "No disponible en este dispositivo"}
                </span>
              </div>
            </div>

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
                onClick={handleRegisterBiometric}
              >
                {registrationStatus === "registering"
                  ? "Registrando..."
                  : "Registrar Ahora"}
              </button>
            </div>
          </div>
        </div>

        {/* Información Personal - sin cambios */}
        <div className="bg-white rounded-lg shadow-md mb-6 overflow-hidden">
          <div className="bg-primary-800 text-white p-3 flex items-center">
            <span className="text-lg font-medium">Información Personal</span>
          </div>
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="text-sm text-gray-600">
              <p className="font-medium mb-1">Nombre:</p>
              <p className="border p-2 rounded">{firstName}</p>
            </div>
            <div className="text-sm text-gray-600">
              <p className="font-medium mb-1">Apellidos:</p>
              <p className="border p-2 rounded">{lastName}</p>
            </div>
            <div className="text-sm text-gray-600">
              <p className="font-medium mb-1">Email:</p>
              <p className="border p-2 rounded">{user?.email || ""}</p>
            </div>
            <div className="text-sm text-gray-600">
              <p className="font-medium mb-1">Rol:</p>
              <p className="border p-2 rounded">{user?.role || ""}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}