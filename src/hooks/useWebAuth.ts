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
    hasPlatformAuthenticator: false,
    isMobile: false // Nueva propiedad para detectar dispositivos móviles
  });

  // Función para detectar si estamos en un dispositivo móvil
  const detectMobileDevice = () => {
    const userAgent = navigator.userAgent || navigator.vendor;
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
  };

  // Verificación de soporte WebAuthn al cargar
  useEffect(() => {
    checkWebAuthnSupport();
  }, []);

  // Verificación de soporte WebAuthn
  const checkWebAuthnSupport = async () => {
    const isMobile = detectMobileDevice();
    
    const info: WebAuthnSupportInfo = {
      supported: false,
      secureContext: window.isSecureContext,
      available: false,
      simulationMode: false,
      hasPlatformAuthenticator: false,
      isMobile: isMobile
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
        
        // Log de depuración para verificar la detección en móviles
        console.log(`Dispositivo móvil detectado: ${isMobile}, Autenticador de plataforma disponible: ${hasPlatformAuth}`);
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

      // En dispositivos móviles, priorizamos autenticadores de plataforma para ambos tipos de selección
      let authenticatorAttachment: 'platform' | 'cross-platform' | undefined;
      
      if (supportInfo.isMobile) {
        // En dispositivos móviles con capacidad biométrica, siempre usar 'platform'
        authenticatorAttachment = supportInfo.hasPlatformAuthenticator ? 'platform' : undefined;
      } else {
        // En computadoras, usar según selección
        authenticatorAttachment = selectedBiometric === "fingerprint" ? 'platform' : 'cross-platform';
      }
      
      console.log(`Configurando registro biométrico - Móvil: ${supportInfo.isMobile}, Tipo: ${selectedBiometric}, Autenticador: ${authenticatorAttachment}`);
      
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
          displayName: user.name || user.email,
        },
        pubKeyCredParams: [
          { alg: -7, type: 'public-key' as const }, // ES256
          { alg: -257, type: 'public-key' as const }, // RS256
        ],
        timeout: 60000,
        attestation: 'none' as const,
        authenticatorSelection: {
          authenticatorAttachment, // Puede ser undefined para permitir cualquier tipo en móviles
          userVerification: 'preferred' as const,
          requireResidentKey: supportInfo.isMobile && supportInfo.hasPlatformAuthenticator, // Requerimos resident key en móviles con biométrico
        },
        extensions: {
          credProps: true, // Solicitar información sobre las propiedades de la credencial
        },
      };

      console.log("Iniciando registro con opciones:", JSON.stringify(registrationOptions, null, 2));
      
      // Registrar credencial usando la biblioteca
      const attestationResponse = await startRegistration({
        optionsJSON: registrationOptions
      });
      
      console.log("Respuesta de registro recibida:", attestationResponse);
      
      // Verificar si la credencial se registró exitosamente como discoverable credential (resident key)
      let isDiscoverable = false;
      try {
        // @ts-ignore - El tipo puede no estar definido correctamente en los tipos de la librería
        if (attestationResponse.clientExtensionResults?.credProps?.rk === true) {
          isDiscoverable = true;
          console.log("Credencial registrada como discoverable (resident key)");
        }
      } catch (e) {
        console.warn("No se pudo determinar si la credencial es discoverable", e);
      }
      
      // Incluir información adicional para el backend
      const enhancedResponse = {
        ...attestationResponse,
        deviceType: supportInfo.isMobile ? 'mobile' : 'desktop',
        isDiscoverable,
        authenticatorType: authenticatorAttachment || 'auto'
      };
      
      setRegistrationStatus("success");
      setTimeout(() => {
        setRegistrationStatus("idle");
      }, 3000);
      
      return enhancedResponse;
      
    } catch (error) {
      setRegistrationStatus("error");
      
      console.error("Error detallado de registro WebAuthn:", error);
      
      if (error instanceof Error) {
        // Mensajes más amigables para errores comunes
        if (error.message.includes('The operation either timed out')) {
          setErrorMessage('La operación ha expirado. Intenta nuevamente.');
        } else if (error.message.includes('already registered')) {
          setErrorMessage('Esta credencial ya está registrada.');
        } else if (error.message.includes('platform authenticator') || 
                  error.message.includes('not allowed by the user agent')) {
          if (supportInfo.isMobile) {
            setErrorMessage('No se pudo acceder al sensor biométrico de tu dispositivo. Verifica que tengas configurada una huella digital en tu dispositivo y que hayas dado permiso a la aplicación.');
          } else {
            setErrorMessage('Este dispositivo no tiene capacidades biométricas o no están disponibles. Por favor, elige la opción "Llave de Dispositivo" o intenta desde otro dispositivo.');
          }
        } else if (supportInfo.isMobile && error.message.includes('abort')) {
          setErrorMessage('Proceso cancelado. En algunos dispositivos móviles, debes mantener presionado el sensor de huella por más tiempo.');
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