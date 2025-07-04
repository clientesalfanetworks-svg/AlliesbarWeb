import { useState, useEffect } from "react";
import { startRegistration } from '@simplewebauthn/browser';
import type { BiometricType, RegistrationStatus, UserInfo, WebAuthnSupportInfo } from "../core/models/types";

export const useWebAuthn = (user: UserInfo | null) => {
  const [selectedBiometric, setSelectedBiometric] = useState<BiometricType>(null);
  const [registrationStatus, setRegistrationStatus] = useState<RegistrationStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [supportInfo, setSupportInfo] = useState<WebAuthnSupportInfo>({
    supported: false,
    secureContext: false,
    available: false,
    simulationMode: false,
    hasPlatformAuthenticator: false
  });

  // Verificación de soporte WebAuthn
  useEffect(() => {
    checkWebAuthnSupport();
  }, []);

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

  // Verificación de soporte WebAuthn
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

  // Generar un desafío aleatorio para WebAuthn
  const generateChallenge = (): string => {
    const array = new Uint8Array(32);
    window.crypto.getRandomValues(array);
    
    // Convertir a string base64 y formatear para URL
    return btoa(String.fromCharCode(...Array.from(array)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');
  };

  // Registrar una credencial WebAuthn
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

  const handleBiometricSelection = (type: BiometricType) => {
    setSelectedBiometric(type);
    setRegistrationStatus("idle");
    setErrorMessage("");
  };

  const handleRegisterBiometric = () => {
    if (!selectedBiometric) return;
    registerWebAuthnCredential();
  };

  return {
    selectedBiometric,
    registrationStatus,
    errorMessage,
    supportInfo,
    handleBiometricSelection,
    handleRegisterBiometric,
  };
};