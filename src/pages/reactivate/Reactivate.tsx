import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  FaExclamationTriangle,
  FaRocket,
  FaSpinner,
  FaSync,
} from "react-icons/fa";
import { paymentsService } from "@/services/paymentService";
import CopaIcon from "@/components/icons/CopaIcon";
import SuccessPayment from "@/components/payment/SuccessPayment";
import { Toast } from "@/components/ui/Toast";

export default function Reactivate() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [clientId, setClientId] = useState<number | null>(null);
  const [planType, setPlanType] = useState<"monthly" | "yearly">("monthly");
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error' | 'info' | 'warning';
  } | null>(null);

  const sessionId = searchParams.get("session_id");
  if (sessionId) {
    return <SuccessPayment />;
  }
  useEffect(() => {
    // Obtener datos del localStorage
    const storedClientId = localStorage.getItem("reactivation_clientId");
    const storedMessage = localStorage.getItem("reactivation_message");
    const storedPlanType = localStorage.getItem("plan_type") as
      | "monthly"
      | "yearly"
      | null;

    if (storedClientId) {
      setClientId(parseInt(storedClientId));
    }

    if (storedMessage) {
      setMessage(storedMessage);
    } else {
      setMessage(
        "Your subscription has been cancelled. Please reactivate your plan to continue."
      );
    }

    // Establecer el plan type desde localStorage o default a monthly
    if (storedPlanType === "monthly" || storedPlanType === "yearly") {
      setPlanType(storedPlanType);
    }
  }, []);

  const handleReactivate = async () => {
    if (!clientId) {
      setToast({
        message: "Client information not found",
        type: "error"
      });
      return;
    }

    try {
      setLoading(true);
      const response = await paymentsService.reactivateSubscription(
        clientId,
        planType
      );

      if (response.checkoutUrl) {
        // Limpiar el localStorage
        localStorage.removeItem("reactivation_clientId");
        localStorage.removeItem("reactivation_message");

        // Redirigir a Stripe checkout
        window.location.href = response.checkoutUrl;
      }
    } catch (error: any) {
      console.error("Error reactivating subscription:", error);
      setToast({
        message: error?.data?.message || "Error trying to reactivate subscription",
        type: "error"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("reactivation_clientId");
    localStorage.removeItem("reactivation_message");
    localStorage.removeItem("plan_type");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 relative overflow-hidden">
      {/* Decorative Background Circles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-navy-500/30 rounded-full blur-3xl"></div>
        <div className="absolute top-20 -left-32 w-80 h-80 bg-red-500/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] bg-navy-600/40 rounded-full blur-3xl"></div>
        <div className="absolute bottom-40 -right-20 w-72 h-72 bg-red-600/25 rounded-full blur-3xl"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-12">
        <div className="max-w-2xl w-full">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <CopaIcon
              color="#FFFF"
              className="h-24 w-auto object-contain filter drop-shadow-2xl"
            />
          </div>

          {/* Main Card */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-red-600/80 to-red-800/80 backdrop-blur-sm p-8 text-white border-b border-white/10">
              <div className="flex items-center justify-center mb-4">
                <div className="bg-white/20 p-4 rounded-full">
                  <FaExclamationTriangle className="w-12 h-12 text-white" />
                </div>
              </div>
              <h1 className="text-3xl font-bold text-center mb-2">
                Subscription Cancelled
              </h1>
              <p className="text-center text-white/90 text-lg">{message}</p>
            </div>

            {/* Body */}
            <div className="p-8">
              {/* Plan Selection Toggle */}
              <div className="mb-6">
                <h3 className="text-white font-bold text-lg mb-3">
                  Select Your Plan:
                </h3>
                <div className="flex gap-4">
                  <button
                    onClick={() => setPlanType("monthly")}
                    className={`flex-1 py-4 px-4 rounded-lg font-bold transition-all ${
                      planType === "monthly"
                        ? "bg-amber-500 text-navy-900 shadow-xl scale-105"
                        : "bg-white/5 text-white/60 hover:bg-white/10 border border-white/20"
                    }`}
                  >
                    <div className="text-xl font-bold">Monthly</div>
                    <div className="text-2xl font-bold mt-2">$250</div>
                    <div className="text-sm mt-1 opacity-80">per month</div>
                  </button>
                  <button
                    onClick={() => setPlanType("yearly")}
                    className={`flex-1 py-4 px-4 rounded-lg font-bold transition-all relative ${
                      planType === "yearly"
                        ? "bg-amber-500 text-navy-900 shadow-xl scale-105"
                        : "bg-white/5 text-white/60 hover:bg-white/10 border border-white/20"
                    }`}
                  >
                    <div className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-3 py-1 rounded-full font-bold shadow-lg">
                      SAVE 5%
                    </div>
                    <div className="text-xl font-bold">Annual</div>
                    <div className="text-2xl font-bold mt-2">$2,850</div>
                    <div className="text-sm mt-1 opacity-80">per year</div>
                    <div className="text-xs mt-2 font-normal opacity-90">
                      ($237.50/month)
                    </div>
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-center text-sm text-white/60">
                  <FaSync className="mr-2 text-amber-400" />
                  <span>
                    Auto-renews {planType === "monthly" ? "monthly" : "yearly"}{" "}
                    • Cancel anytime
                  </span>
                </div>
              </div>

              <div className="bg-white/5 backdrop-blur-sm rounded-lg border border-white/10 p-6 mb-6">
                <h3 className="text-white font-bold text-xl mb-4">
                  What does this mean?
                </h3>
                <ul className="space-y-3 text-white/80">
                  <li className="flex items-start">
                    <span className="text-red-400 mr-2">•</span>
                    <span>
                      Your subscription has been cancelled and you no longer
                      have active access
                    </span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-red-400 mr-2">•</span>
                    <span>
                      You will not be able to access the system functionalities
                    </span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-amber-400 mr-2">•</span>
                    <span>
                      You can reactivate your subscription at any time
                    </span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-400 mr-2">•</span>
                    <span>
                      Your data remains secure and you can continue where you
                      left off
                    </span>
                  </li>
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="space-y-4">
                <button
                  onClick={handleReactivate}
                  disabled={loading || !clientId}
                  className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-navy-900 py-4 px-6 rounded-lg transition-all font-bold text-lg shadow-2xl hover:shadow-amber-500/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center group"
                >
                  {loading ? (
                    <>
                      <FaSpinner className="animate-spin mr-2 text-xl" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <FaRocket className="mr-3 text-xl group-hover:translate-x-1 transition-transform" />
                      Reactivate Subscription Now
                    </>
                  )}
                </button>

                <button
                  onClick={handleLogout}
                  disabled={loading}
                  className="w-full bg-white/5 hover:bg-white/10 text-white py-3 px-6 rounded-lg transition-all font-medium border border-white/20 disabled:opacity-50"
                >
                  Log Out
                </button>
              </div>

              {/* Help Text */}
              <div className="mt-8 text-center">
                <p className="text-white/60 text-sm">
                  Need help? Contact support at{" "}
                  <a
                    href="mailto:support@alliesbar.com"
                    className="text-amber-400 hover:text-amber-300 underline"
                  >
                    alliesbar@gmail.com
                  </a>
                </p>
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="mt-6 text-center">
            <p className="text-white/40 text-sm">
              By reactivating your subscription, you will be able to continue
              using all system functionalities
            </p>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          duration={5000}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
