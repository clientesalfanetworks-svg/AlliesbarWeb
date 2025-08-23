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

  const hasExistingBiometric = user?.byometric_key ? true : false;

  const handleRegisterBiometric = async () => {
    if (!user || !selectedBiometric) return;

    try {
      const credentialData = await generateWebAuthnCredential();

      if (!credentialData) {
        console.error("Could not generate credential");
        return;
      }

      console.log("Credential data for registration:", credentialData);

      const isMobile = supportInfo.isMobile;
      const deviceTypeDesc = isMobile ? "Mobile" : "Computer";
      const authTypeDesc =
        selectedBiometric === "fingerprint"
          ? isMobile
            ? "Fingerprint"
            : "Biometric"
          : "Security Key";

      const deviceName = `${authTypeDesc} - ${deviceTypeDesc}`;

      await registerWebAuthnCredential(user.sub, {
        id: credentialData.id,
        response: credentialData.response,
        authenticatorAttachment:
          credentialData.authenticatorAttachment ||
          (supportInfo.isMobile && supportInfo.hasPlatformAuthenticator
            ? "platform"
            : selectedBiometric === "fingerprint"
              ? "platform"
              : "cross-platform"),
        deviceName,
        deviceInfo: {
          isMobile: supportInfo.isMobile,
          hasPlatformAuthenticator: supportInfo.hasPlatformAuthenticator,
          isDiscoverable: credentialData.isDiscoverable || false,
          deviceType: credentialData.deviceType || "unknown",
          userAgent: navigator.userAgent,
        },
      });

      try {
        localStorage.setItem("biometricKeyId", credentialData.id);
        localStorage.setItem("biometricType", selectedBiometric);
        localStorage.setItem(
          "biometricRegisteredOn",
          new Date().toISOString()
        );
      } catch (e) {
        console.warn("Could not save biometric key in localStorage", e);
      }

      setRegistrationSuccess(true);
      setRegistrationDetails(
        `Type: ${deviceName}, ID: ${credentialData.id.substring(0, 8)}...`
      );
      setTimeout(() => {
        setRegistrationSuccess(false);
        setRegistrationDetails("");
      }, 5000);
    } catch (error) {
      console.error("Error registering biometric credential:", error);
    }
  };

  let biometricKeyName = "";
  if (user?.byometric_key) {
    biometricKeyName =
      user.isSuperAdmin ? "Administrator Key" : "User Key";
  }

  return (
    <div className="p-4 bg-gray-100">
      <div className="container mx-auto p-4 max-w-4xl">
        <h1 className="text-2xl font-bold mb-6">User Profile</h1>

        {registrationSuccess && (
          <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-md">
            <p className="font-medium">
              {hasExistingBiometric
                ? "Biometric key successfully updated!"
                : "Biometric credential successfully registered!"}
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
