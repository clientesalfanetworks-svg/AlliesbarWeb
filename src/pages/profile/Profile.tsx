import { useState } from "react";
import { BiometricAuthSection } from "../../components/profile/BiometricAuthSection";
import { PersonalInfoSection } from "../../components/profile/PersonalInfoSection";
import { useUser } from "../../hooks/useUser";
import { useWebAuthn } from "../../hooks/useWebAuth";
import { useUserContext } from "../../context/UserContext"; // Importar el contexto

export default function Profile() {
  const { user, firstName, lastName } = useUser();
  const { registerWebAuthnCredential } = useUserContext(); // Obtener la función del contexto
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  
  const {
    selectedBiometric,
    registrationStatus,
    errorMessage,
    supportInfo,
    handleBiometricSelection,
    registerWebAuthnCredential: generateWebAuthnCredential, // Renombrar para evitar conflicto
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
      
      // 2. Registrar la credencial en el backend usando el contexto
      await registerWebAuthnCredential(user.sub, {
        id: credentialData.id,
        response: credentialData.response,
        authenticatorAttachment: credentialData.authenticatorAttachment || 
                               (selectedBiometric === "fingerprint" ? "platform" : "cross-platform"),
        deviceName: selectedBiometric === "fingerprint" ? "Huella Digital" : "Llave de Dispositivo"
      });
      
      // 3. Guardar también en localStorage para el inicio de sesión biométrico
      try {
        localStorage.setItem("biometricKeyId", credentialData.id);
      } catch (e) {
        console.warn("No se pudo guardar la llave biométrica en localStorage", e);
      }
      
      // 4. Mostrar mensaje de éxito
      setRegistrationSuccess(true);
      setTimeout(() => setRegistrationSuccess(false), 3000);
      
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
            {hasExistingBiometric 
              ? '¡Llave biométrica actualizada con éxito!' 
              : '¡Credencial biométrica registrada con éxito!'}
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
          onRegister={handleRegisterBiometric} // Usar la nueva función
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