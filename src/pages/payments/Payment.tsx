import { useSearchParams } from "react-router-dom";
import {
  FaCreditCard,
  FaRocket,
  FaShieldAlt,
  FaSpinner,
  FaSync,
} from "react-icons/fa";
import { usePayment } from "@/hooks/usePayment";
import CopaIcon from "@/components/icons/CopaIcon";
import { FeaturesGrid } from "@/components/payment/FeaturesGrid";
import { TrustBadges } from "@/components/payment/TrustBadges";
import { FeaturesList } from "@/components/payment/FeaturesList";
import { NewClientForm } from "@/components/payment/NewClientForm";
import SuccessPayment from "@/components/payment/SuccessPayment";

export default function Payment() {
  const [searchParams] = useSearchParams();

  const {
    loading,
    isNewClient,
    setIsNewClient,
    planType,
    setPlanType,
    error,
    formData,
    handleInputChange,
    handleSubmit,
  } = usePayment();

  // Check for payment status
  const sessionId = searchParams.get("session_id");
  const canceled = searchParams.get("canceled");

  // If session_id exists, show success component
  if (sessionId) {
    return <SuccessPayment />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 relative overflow-hidden">
      {/* Decorative Background Circles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-navy-500/30 rounded-full blur-3xl"></div>
        <div className="absolute top-20 -left-32 w-80 h-80 bg-amber-500/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] bg-navy-600/40 rounded-full blur-3xl"></div>
        <div className="absolute bottom-40 -right-20 w-72 h-72 bg-amber-600/25 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-navy-400/20 rounded-full blur-3xl"></div>
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Payment Canceled Alert */}
        {canceled && (
          <div className="bg-amber-500/20 backdrop-blur-sm border-b border-amber-400/30 py-4">
            <div className="container mx-auto px-4">
              <div className="flex items-center justify-center text-amber-200">
                <FaShieldAlt className="mr-2" />
                <span className="font-medium">
                  Payment was canceled. You can try again whenever you're ready.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Header with Logo */}
        <div className="bg-navy-900/40 backdrop-blur-sm py-12">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-center mb-6">
              <CopaIcon
                color="#FFFF"
                className="h-30 w-auto object-contain filter drop-shadow-2xl"
              />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-center mb-4 bg-gradient-to-r from-white via-amber-200 to-white bg-clip-text text-transparent">
              Start Your Free Trial
            </h1>
            <p className="text-xl text-center text-white/80 max-w-2xl mx-auto leading-relaxed">
              Professional inventory management for your bar. Cancel anytime, no
              questions asked.
            </p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12">
          <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* Pricing Card */}
            <div className="bg-white/10 backdrop-blur-md rounded-lg border border-white/20 shadow-2xl overflow-hidden">
              {/* Plan Selection Toggle */}
              <div className="bg-gradient-to-r from-navy-700/80 to-navy-900/80 backdrop-blur-sm p-6 border-b border-white/10">
                <div className="flex gap-4">
                  <button
                    onClick={() => setPlanType('monthly')}
                    className={`flex-1 py-3 px-4 rounded-lg font-bold transition-all ${
                      planType === 'monthly'
                        ? 'bg-amber-500 text-navy-900 shadow-lg'
                        : 'bg-white/5 text-white/60 hover:bg-white/10'
                    }`}
                  >
                    <div className="text-lg">Monthly</div>
                    <div className="text-sm mt-1">$250/month</div>
                  </button>
                  <button
                    onClick={() => setPlanType('yearly')}
                    className={`flex-1 py-3 px-4 rounded-lg font-bold transition-all relative ${
                      planType === 'yearly'
                        ? 'bg-amber-500 text-navy-900 shadow-lg'
                        : 'bg-white/5 text-white/60 hover:bg-white/10'
                    }`}
                  >
                    <div className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                      SAVE 5%
                    </div>
                    <div className="text-lg">Annual</div>
                    <div className="text-sm mt-1">$2,850/year</div>
                  </button>
                </div>
              </div>

              {/* Price Header */}
              <div className="bg-gradient-to-r from-navy-600/80 to-navy-800/80 backdrop-blur-sm p-8 text-white border-b border-white/10">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-3xl font-bold">
                    {planType === 'monthly' ? 'Monthly Plan' : 'Annual Plan'}
                  </h2>
                  <div className="bg-amber-500 text-navy-900 px-4 py-1 rounded-full text-sm font-bold shadow-lg">
                    {planType === 'monthly' ? 'BEST VALUE' : 'SAVE 5%'}
                  </div>
                </div>
                <div className="flex items-baseline mb-4">
                  <span className="text-6xl font-bold">
                    {planType === 'monthly' ? '$250' : '$2,850'}
                  </span>
                  <span className="text-3xl ml-2 text-white/80">
                    /{planType === 'monthly' ? 'month' : 'year'}
                  </span>
                </div>
                {planType === 'yearly' && (
                  <div className="flex items-center text-green-300 text-sm mb-2">
                    <span>Equivalent to $237.50/month - Save $150 yearly!</span>
                  </div>
                )}
                <div className="flex items-center text-amber-300 text-sm">
                  <FaSync className="mr-2" />
                  <span>
                    Auto-renews {planType === 'monthly' ? 'monthly' : 'yearly'} • Cancel anytime
                  </span>
                </div>
              </div>

              {/* Features and Form */}
              <div className="p-8">
                <h3 className="text-xl font-bold text-white mb-6">
                  Everything Included:
                </h3>

                <FeaturesList />

                {/* Toggle for New Client */}
                <div className="mb-6 p-4 bg-white/5 backdrop-blur-sm rounded-lg border border-white/10">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isNewClient}
                      onChange={(e) => setIsNewClient(e.target.checked)}
                      className="w-5 h-5 text-amber-500 rounded focus:ring-amber-400 bg-white/20"
                    />
                    <span className="ml-3 text-white font-medium">
                      I'm a new client
                    </span>
                  </label>
                </div>

                <NewClientForm
                  isNewClient={isNewClient}
                  formData={formData}
                  handleInputChange={handleInputChange}
                />

                {error && (
                  <div className="mb-4 p-4 bg-red-500/20 backdrop-blur-sm border border-red-400/30 rounded-lg text-red-200 text-sm flex items-start">
                    <FaShieldAlt className="mt-0.5 mr-2 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-navy-900 py-4 px-6 rounded-lg transition-all font-bold text-lg shadow-2xl hover:shadow-amber-500/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center group"
                >
                  {loading ? (
                    <>
                      <FaSpinner className="animate-spin mr-2 text-xl" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <FaCreditCard className="mr-3 text-xl group-hover:scale-110 transition-transform" />
                      Subscribe Now
                      <FaRocket className="ml-3 text-xl group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>

                <div className="mt-6 flex items-center justify-center text-sm text-white/60">
                  <FaShieldAlt className="text-amber-400 mr-2" />
                  <span>Secure payment powered by Stripe</span>
                </div>

                {/* Button to go to login */}
                <div className="mt-8 flex justify-center">
                  <button
                    onClick={() =>
                      (window.location.href = "http://smart.alliesbar.com/")
                    }
                    className="bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-navy-900 py-3 px-8 rounded-lg transition-all font-bold shadow-xl hover:shadow-amber-500/50"
                  >
                    Go to ladding page
                  </button>
                </div>
              </div>
            </div>

            {/* Features Grid & Trust Badges */}
            <div className="space-y-6">
              <FeaturesGrid />
              <TrustBadges />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
