import { useState } from "react";
import { BiometricAuthSection } from "../../components/profile/BiometricAuthSection";
import { PersonalInfoSection } from "../../components/profile/PersonalInfoSection";
import { useUser } from "../../hooks/useUser";
import { useWebAuthn } from "../../hooks/useWebAuth";
import { useUserContext } from "../../context/UserContext";

export default function Profile() {
  const { user, firstName, lastName } = useUser();
  const { registerWebAuthnCredential } = useUserContext();
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [registrationDetails, setRegistrationDetails] = useState<string>("");
  
  const {
    selectedBiometric,
    registrationStatus,
    errorMessage,
    supportInfo,
    handleBiometricSelection,
    registerWebAuthnCredential: generateWebAuthnCredential,
  } = useWebAuthn(user);

  // Comprobar si el usuario ya tiene una llave biométrica registrada
  const hasExistingBiometric = user?.byometric_key ? true : false;

  // Función modificada para manejar el registro de la credencial
  const handleRegisterBiometric = async () => {
    if (!user || !selectedBiometric) return;
    
    try {
      // 1. Generar la credencial usando WebAuthn
      const credentialData = await generateWebAuthnCredential();
      
      if (!credentialData) {
        console.error("No se pudo generar la credencial");
        return;
      }
      
      console.log("Datos de credencial para registro:", credentialData);
      
      // Determinar el tipo de dispositivo y autenticador para el nombre descriptivo
      const isMobile = supportInfo.isMobile;
      const deviceTypeDesc = isMobile ? "Móvil" : "Computadora";
      const authTypeDesc = selectedBiometric === "fingerprint" ? 
                          (isMobile ? "Huella Digital" : "Biométrico") : 
                          "Llave de Seguridad";
      
      const deviceName = `${authTypeDesc} - ${deviceTypeDesc}`;
      
      // 2. Registrar la credencial en el backend usando el contexto
      await registerWebAuthnCredential(user.sub, {
        id: credentialData.id,
        response: credentialData.response,
        authenticatorAttachment: credentialData.authenticatorAttachment || 
                               (supportInfo.isMobile && supportInfo.hasPlatformAuthenticator ? "platform" : 
                               selectedBiometric === "fingerprint" ? "platform" : "cross-platform"),
        deviceName,
        // Agregar campos adicionales con información del dispositivo
        deviceInfo: {
          isMobile: supportInfo.isMobile,
          hasPlatformAuthenticator: supportInfo.hasPlatformAuthenticator,
          isDiscoverable: credentialData.isDiscoverable || false,
          deviceType: credentialData.deviceType || 'unknown',
          userAgent: navigator.userAgent
        }
      });
      
      // 3. Guardar también en localStorage para el inicio de sesión biométrico
      try {
        localStorage.setItem("biometricKeyId", credentialData.id);
        localStorage.setItem("biometricType", selectedBiometric);
        localStorage.setItem("biometricRegisteredOn", new Date().toISOString());
      } catch (e) {
        console.warn("No se pudo guardar la llave biométrica en localStorage", e);
      }
      
      // 4. Mostrar mensaje de éxito
      setRegistrationSuccess(true);
      setRegistrationDetails(
        `Tipo: ${deviceName}, ID: ${credentialData.id.substring(0, 8)}...`
      );
      setTimeout(() => {
        setRegistrationSuccess(false);
        setRegistrationDetails("");
      }, 5000);
      
    } catch (error) {
      console.error("Error al registrar la credencial biométrica:", error);
    }
  };

  // Determinar el nombre del tipo de autenticación ya registrada (si existe)
  let biometricKeyName = "";
  if (user?.byometric_key) {
    // Aquí podrías obtener el nombre real desde algún lugar si lo tienes almacenado
    // Por ahora usamos un valor genérico según el tipo de usuario
    biometricKeyName = user.role === "admin" ? "Llave de Administrador" : "Llave de Usuario";
  }

  return (
    <div className="p-4">
      <div className="container mx-auto p-4 max-w-4xl">
        <h1 className="text-2xl font-bold text-white mb-6">
          Perfil de Usuario
        </h1>

        {registrationSuccess && (
          <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-md">
            <p className="font-medium">
              {hasExistingBiometric 
                ? '¡Llave biométrica actualizada con éxito!' 
                : '¡Credencial biométrica registrada con éxito!'}
            </p>
            {registrationDetails && (
              <p className="text-sm mt-1">{registrationDetails}</p>
            )}
          </div>
        )}

        <BiometricAuthSection
          selectedBiometric={selectedBiometric}
          registrationStatus={registrationStatus}
          errorMessage={errorMessage}
          supportInfo={supportInfo}
          hasExistingBiometric={hasExistingBiometric}
          biometricKeyName={biometricKeyName}
          onBiometricSelection={handleBiometricSelection}
          onRegister={handleRegisterBiometric}
        />

        <PersonalInfoSection
          user={user}
          firstName={firstName}
          lastName={lastName}
        />
      </div>
    </div>
  );
}