import {
  FaShieldAlt,
  FaClock,
  FaRocket,
  FaSync,
  FaHeadset,
} from "react-icons/fa";

export const TrustBadges = () => {
  return (
    <div className="bg-amber-500/20 backdrop-blur-md rounded-lg border border-amber-400/30 shadow-2xl p-8">
      <div className="flex items-center justify-center mb-4">
        <div className="bg-white/10 backdrop-blur-sm rounded-full p-3 shadow-lg border border-white/20">
          <FaShieldAlt className="text-4xl text-amber-400" />
        </div>
      </div>
      <h3 className="text-2xl font-bold text-center text-white mb-3">
        100% Secure & Trusted
      </h3>
      <p className="text-center text-white/80 mb-6 text-sm">
        Your payment information is encrypted with bank-level security. We never
        store your credit card details.
      </p>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center text-white/80">
          <FaClock className="text-amber-400 mr-2 flex-shrink-0" />
          <span className="text-sm font-medium">Cancel anytime</span>
        </div>
        <div className="flex items-center text-white/80">
          <FaRocket className="text-amber-400 mr-2 flex-shrink-0" />
          <span className="text-sm font-medium">Instant activation</span>
        </div>
        <div className="flex items-center text-white/80">
          <FaSync className="text-amber-400 mr-2 flex-shrink-0" />
          <span className="text-sm font-medium">Auto-renewal</span>
        </div>
        <div className="flex items-center text-white/80">
          <FaHeadset className="text-amber-400 mr-2 flex-shrink-0" />
          <span className="text-sm font-medium">24/7 Support</span>
        </div>
      </div>
    </div>
  );
};