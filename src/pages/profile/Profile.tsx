import { useState, useEffect } from "react";
import { BiometricAuthSection } from "../../components/profile/BiometricAuthSection";
import { PersonalInfoSection } from "../../components/profile/PersonalInfoSection";
import { useUser } from "../../hooks/useUser";
import { useWebAuthn } from "../../hooks/useWebAuth";
import { useUserContext } from "../../context/UserContext";
import ChangePasswordModal from "@/components/users/ChangePasswordModal";
import ClientInfoSection from "../../components/profile/ClientInfoModal";
import { FaKey, FaBan } from "react-icons/fa";
import { paymentsService } from "../../services/paymentService";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { Toast } from "../../components/ui/Toast";

export default function Profile() {
  const { user, firstName, lastName, administrador, statusSubscription } = useUser();
  const [subscriptionStatus, setSubscriptionStatus] = useState<string | null>(statusSubscription);
  const { registerWebAuthnCredential, fetchUserById, updateUser } = useUserContext();
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [registrationDetails, setRegistrationDetails] = useState<string>("");
  const [clientData, setClientData] = useState<{
    method_payment?: string;
    date_payment?: string;
    validity_date?: string;
    validity_time?: string;
  } | null>(null);
  // Change password modal state
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null);
  const {
    selectedBiometric,
    registrationStatus,
    errorMessage,
    supportInfo,
    handleBiometricSelection,
    registerWebAuthnCredential: generateWebAuthnCredential,
  } = useWebAuthn(user);

  const hasExistingBiometric = user?.byometric_key ? true : false;

  // Si el contexto no tiene el usuario completo, obtener id del token y traer solo ese user.
  useEffect(() => {
    // Solo pedir el user si hay sub (evita bucle si ya hay un objeto con id)
    if (!user?.sub) return;

    fetchUserById(user.sub)
      .then((res) => {
        const c = res?.client ?? null;
        if (!c) {
          setClientData(null);
          return;
        }
        // excluir id y mantener solo los campos que necesitas
        const { id: _ignore, ...rest } = c;
        setClientData({
          method_payment: rest.method_payment,
          date_payment: rest.date_payment,
          validity_date: rest.validity_date,
          validity_time: rest.validity_time,
        });
      })
      .catch((e) => console.error("Error fetching user for profile:", e));
  }, [user?.sub]);

  const handleRegisterBiometric = async () => {
    if (!user || !selectedBiometric) return;

    try {
      const credentialData = await generateWebAuthnCredential();

      if (!credentialData) {
        console.error("Could not generate credential");
        return;
      }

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
        localStorage.setItem("biometricRegisteredOn", new Date().toISOString());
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
    biometricKeyName = user.isSuperAdmin ? "Administrator Key" : "User Key";
  }

  // open/close modal
  const openChangePasswordModal = () => setIsChangePasswordModalOpen(true);
  const closeChangePasswordModal = () => setIsChangePasswordModalOpen(false);

  // wrapper con la firma que espera ChangePasswordModal:
  // (idUser: number, userData: UpdateUserDto) => void
  const handleChangePasswordSubmit = async (idUser: number, userData: { password?: string }) => {
    if (!idUser || !userData?.password) return;
    try {
      setIsChangingPassword(true);
      await updateUser(idUser, { password: userData.password });
      closeChangePasswordModal();
    } catch (err) {
      console.error("Error updating password:", err);
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleCancelSubscription = async () => {
    try {
      setIsCancelling(true);
      setShowConfirmDialog(false);
      const result: any = await paymentsService.cancelSubscription();
      
      // Verificar si es un error (status 400+)
      if (result.statusCode && result.statusCode >= 400) {
        setToast({ message: result.message || "Failed to cancel subscription", type: 'error' });
        return;
      }
      
      if (result.success) {
        setSubscriptionStatus('CANCELLED');
        setToast({ message: result.message, type: 'success' });
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || "Failed to cancel subscription";
      setToast({ message: errorMessage, type: 'error' });
    } finally {
      setIsCancelling(false);
    }
  };

  // fuente de datos del cliente: preferir clientData (fetched) o fallback a user.client
  const client = clientData ?? user?.client;
  return (
    <>
      <div className="p-4 bg-gray-100">
        <div className="container mx-auto p-4 max-w-4xl">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold">User Profile</h1>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={openChangePasswordModal}
                className="px-3 py-1 rounded-md bg-yellow-500 hover:bg-yellow-600 text-white text-sm flex items-center gap-2"
              >
                <FaKey className="w-4 h-4" />
                <span>Change password</span>
              </button>
              {administrador && subscriptionStatus !== 'CANCELLED' && (
                <button
                  type="button"
                  onClick={() => setShowConfirmDialog(true)}
                  disabled={isCancelling}
                  className="px-3 py-1 rounded-md bg-red-500 hover:bg-red-600 text-white text-sm flex items-center gap-2 disabled:opacity-50"
                >
                  <FaBan className="w-4 h-4" />
                  <span>{isCancelling ? "Cancelling..." : "Cancel Subscription"}</span>
                </button>
              )}
            </div>
          </div>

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

          <PersonalInfoSection user={user} firstName={firstName} lastName={lastName} />

          {/* client info inline (estilo PersonalInfoSection) */}
          {client && <ClientInfoSection client={client} />}

          {/* Change password modal (usa la API que tiene tu modal) */}
          {user?.sub && (
            <ChangePasswordModal
              // si tu modal usa `isOpen/onClose/onChangePassword/isLoading/userId` (como en tu ejemplo), esta llamada funcionará
              isOpen={isChangePasswordModalOpen}
              onClose={closeChangePasswordModal}
              onChangePassword={handleChangePasswordSubmit}
              isLoading={isChangingPassword}
              userId={user.sub}
            />
          )}
        </div>
      </div>

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={showConfirmDialog}
        title="Cancel Subscription"
        message="Are you sure you want to cancel your subscription? This action cannot be undone."
        confirmText="Yes, Cancel"
        cancelText="No, Keep It"
        type="danger"
        isLoading={isCancelling}
        onConfirm={handleCancelSubscription}
        onClose={() => setShowConfirmDialog(false)}
      />

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </>
  );
}
