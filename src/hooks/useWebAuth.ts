import { useState, useEffect } from "react";
import { startRegistration } from '@simplewebauthn/browser';
import type { BiometricType, RegistrationStatus, UserInfo, WebAuthnSupportInfo } from "../core/models/types";
import type { WebAuthnCredential } from "@/core/models/user";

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

  // Verificación de soporte WebAuthn al cargar
  useEffect(() => {
    checkWebAuthnSupport();
  }, []);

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

    // Todo parece estar bien
    info.supported = true;
    info.available = true;
    setSupportInfo(info);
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
  const registerWebAuthnCredential = async (): Promise<WebAuthnCredential | null> => {
    if (!user) {
      setErrorMessage("Información de usuario no disponible");
      setRegistrationStatus("error");
      return null;
    }

    setRegistrationStatus("registering");

    try {
      // Verificar soporte WebAuthn
      if (!supportInfo.supported) {
        throw new Error(supportInfo.reason || "WebAuthn no es compatible con este navegador");
      }
      
      // Generar opciones de registro localmente
      const challenge = generateChallenge();
      
      const domainName = window.location.hostname;
      const rpId = domainName.includes(':') ? 'localhost' : domainName;
      
      // Determinar tipo de autenticador basado en la selección
      const authenticatorAttachment = 
        selectedBiometric === "fingerprint" ? 'platform' : 'cross-platform';
      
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

      // Registrar credencial usando la biblioteca
      const attestationResponse = await startRegistration({
        optionsJSON: registrationOptions
      });
      
      setRegistrationStatus("success");
      setTimeout(() => {
        setRegistrationStatus("idle");
      }, 3000);
      
      return attestationResponse;
      
    } catch (error) {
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
      
      return null;
    }
  };

  const handleBiometricSelection = (type: BiometricType) => {
    setSelectedBiometric(type);
    setRegistrationStatus("idle");
    setErrorMessage("");
  };

  return {
    selectedBiometric,
    registrationStatus,
    errorMessage,
    supportInfo,
    handleBiometricSelection,
    registerWebAuthnCredential,
  };
};