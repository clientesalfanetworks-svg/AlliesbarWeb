import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FaCheckCircle, FaSpinner, FaTimesCircle } from "react-icons/fa";
import { paymentsService } from "@/services/paymentService";
import type { PaymentConfirmation } from "@/core/models/payment";

export default function SuccessPayment() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const sessionId = searchParams.get("session_id");

  const [loading, setLoading] = useState(true);
  const [confirmation, setConfirmation] = useState<PaymentConfirmation | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setError("No session ID provided");
      setLoading(false);
      return;
    }

    const confirmPayment = async () => {
      try {
        const response = await paymentsService.confirmPayment(sessionId);
        setConfirmation(response);
      } catch (err: any) {
        console.error("Error confirming payment:", err);
        setError(err.response?.data?.message || "Failed to confirm payment");
      } finally {
        setLoading(false);
      }
    };

    confirmPayment();
  }, [sessionId]);

  const handleGoToClients = () => {
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-2xl p-12 max-w-md w-full text-center">
          <div className="flex justify-center mb-6">
            <FaSpinner className="text-6xl text-amber-400 animate-spin" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">
            Processing Payment
          </h2>
          <p className="text-white/70">
            Please wait while we confirm your payment...
          </p>
        </div>
      </div>
    );
  }

  if (error || !confirmation?.success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-2xl p-12 max-w-md w-full text-center">
          <div className="flex justify-center mb-6">
            <FaTimesCircle className="text-6xl text-red-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">
            Payment Failed
          </h2>
          <p className="text-white/70 mb-8">
            {error ||
              confirmation?.message ||
              "Something went wrong with your payment"}
          </p>
          <button
            onClick={() => navigate("/payment")}
            className="w-full bg-red-500 text-white py-3 px-6 rounded-lg hover:bg-red-600 transition-colors font-medium"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const validityDate = new Date(confirmation.validity_date).toLocaleDateString(
    "en-US",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 flex items-center justify-center p-4">
      <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-2xl p-12 max-w-2xl w-full">
        {/* Success Icon */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="absolute inset-0 bg-amber-400 rounded-full animate-ping opacity-25"></div>
            <FaCheckCircle className="relative text-7xl text-amber-400" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-3xl font-bold text-center text-white mb-2">
          Payment Successful! 🎉
        </h1>
        <p className="text-center text-white/70 mb-8">{confirmation.message}</p>

        {/* Payment Details */}
        <div className="bg-navy-800/50 backdrop-blur-sm rounded-xl border border-white/10 p-6 mb-8 space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-white/10">
            <span className="text-white/70 font-medium">Plan Type</span>
            <span className="text-white font-bold capitalize">
              {confirmation.plan_type}
            </span>
          </div>

          <div className="flex justify-between items-center pb-3 border-b border-white/10">
            <span className="text-white/70 font-medium">License Key</span>
            <span className="text-white font-mono text-sm bg-navy-700/50 px-3 py-1 rounded border border-white/10">
              {confirmation.license}
            </span>
          </div>

          <div className="flex justify-between items-center pb-3 border-b border-white/10">
            <span className="text-white/70 font-medium">Valid Until</span>
            <span className="text-white font-semibold">{validityDate}</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-white/70 font-medium">Status</span>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-500/20 text-green-300 border border-green-500/30">
              <span className="w-2 h-2 bg-green-400 rounded-full mr-2"></span>
              Active
            </span>
          </div>
        </div>

        {/* Important Note */}
        <div className="bg-amber-500/20 backdrop-blur-sm border border-amber-400/30 rounded-lg p-4 mb-8">
          <p className="text-sm text-amber-200">
            <strong>📧 Important:</strong> A confirmation email has been sent
            with your subscription details and license key. Please save this
            information for your records.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={handleGoToClients}
            className="flex-1 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-navy-900 py-3 px-6 rounded-lg transition-all font-bold shadow-xl hover:shadow-amber-500/50"
          >
            Go to login
          </button>
        </div>

        {/* Subscription Info */}
        <div className="mt-8 text-center text-sm text-white/60">
          <p>
            Your subscription will automatically renew on{" "}
            <strong className="text-white/80">{validityDate}</strong>
          </p>
          <p className="mt-2">
            You can manage your subscription in the client settings at any time.
          </p>
        </div>
      </div>
    </div>
  );
}
