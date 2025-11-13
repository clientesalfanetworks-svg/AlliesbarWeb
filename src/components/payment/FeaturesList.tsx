import { FaCheckCircle, FaUsers } from "react-icons/fa";

export const FeaturesList = () => {
  return (
    <ul className="space-y-4 mb-8">
      <li className="flex items-start">
        <div className="bg-navy-500/30 backdrop-blur-sm rounded-full p-1 mr-3 mt-0.5 border border-navy-400/30">
          <FaCheckCircle className="text-amber-400 text-lg" />
        </div>
        <div>
          <span className="text-white font-semibold">
            Unlimited inventory tracking
          </span>
          <p className="text-white/60 text-sm">
            No limits on bottles or products
          </p>
        </div>
      </li>
      <li className="flex items-start">
        <div className="bg-navy-500/30 backdrop-blur-sm rounded-full p-1 mr-3 mt-0.5 border border-navy-400/30">
          <FaCheckCircle className="text-amber-400 text-lg" />
        </div>
        <div>
          <span className="text-white font-semibold">Real-time sales reports</span>
          <p className="text-white/60 text-sm">Live analytics and insights</p>
        </div>
      </li>
      <li className="flex items-start">
        <div className="bg-navy-500/30 backdrop-blur-sm rounded-full p-1 mr-3 mt-0.5 border border-navy-400/30">
          <FaCheckCircle className="text-amber-400 text-lg" />
        </div>
        <div>
          <span className="text-white font-semibold">
            Multi-station management
          </span>
          <p className="text-white/60 text-sm">Control all your locations</p>
        </div>
      </li>
      <li className="flex items-start">
        <div className="bg-navy-500/30 backdrop-blur-sm rounded-full p-1 mr-3 mt-0.5 border border-navy-400/30">
          <FaCheckCircle className="text-amber-400 text-lg" />
        </div>
        <div>
          <span className="text-white font-semibold">QR code label printing</span>
          <p className="text-white/60 text-sm">Professional bottle labels</p>
        </div>
      </li>
      <li className="flex items-start">
        <div className="bg-navy-500/30 backdrop-blur-sm rounded-full p-1 mr-3 mt-0.5 border border-navy-400/30">
          <FaCheckCircle className="text-amber-400 text-lg" />
        </div>
        <div>
          <span className="text-white font-semibold">
            Priority customer support
          </span>
          <p className="text-white/60 text-sm">24/7 assistance</p>
        </div>
      </li>
      <li className="flex items-start">
        <div className="bg-amber-500/30 backdrop-blur-sm rounded-full p-1 mr-3 mt-0.5 border border-amber-400/30">
          <FaUsers className="text-amber-300 text-lg" />
        </div>
        <div>
          <span className="text-white font-semibold">Unlimited team members</span>
          <p className="text-white/60 text-sm">Add as many users as you need</p>
        </div>
      </li>
    </ul>
  );
};