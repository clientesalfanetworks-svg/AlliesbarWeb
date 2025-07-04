import { BiometricAuthSection } from "../../components/profile/BiometricAuthSection";
import { PersonalInfoSection } from "../../components/profile/PersonalInfoSection";
import { useUser } from "../../hooks/useUser";
import { useWebAuthn } from "../../hooks/useWebAuth";

export default function Profile() {
  const { user, firstName, lastName } = useUser();
  const {
    selectedBiometric,
    registrationStatus,
    errorMessage,
    supportInfo,
    handleBiometricSelection,
    handleRegisterBiometric,
  } = useWebAuthn(user);

  return (
    <div className="p-4">
      <div className="container mx-auto p-4 max-w-4xl">
        <h1 className="text-2xl font-bold text-white mb-6">
          Perfil de Usuario
        </h1>

        <BiometricAuthSection
          selectedBiometric={selectedBiometric}
          registrationStatus={registrationStatus}
          errorMessage={errorMessage}
          supportInfo={supportInfo}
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