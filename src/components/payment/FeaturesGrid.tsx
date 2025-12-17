import {
  FaInfinity,
  FaChartBar,
  FaLayerGroup,
  FaQrcode,
  FaMobileAlt,
  FaHeadset,
} from "react-icons/fa";

const features = [
  {
    icon: <FaInfinity className="text-4xl" />,
    title: "Unlimited Inventory",
    description: "Track unlimited bottles and products",
    gradient: "from-navy-600 to-navy-800",
  },
  {
    icon: <FaChartBar className="text-4xl" />,
    title: "Real-time Analytics",
    description: "Live sales reports and insights",
    gradient: "from-amber-500 to-amber-700",
  },
  {
    icon: <FaLayerGroup className="text-4xl" />,
    title: "Multi-Station",
    description: "Manage multiple bars and stations",
    gradient: "from-navy-500 to-navy-700",
  },
  {
    icon: <FaQrcode className="text-4xl" />,
    title: "QR Labels",
    description: "Professional label printing",
    gradient: "from-amber-600 to-amber-800",
  },
  {
    icon: <FaMobileAlt className="text-4xl" />,
    title: "Mobile Ready",
    description: "Access anywhere, anytime",
    gradient: "from-navy-600 to-navy-900",
  },
  {
    icon: <FaHeadset className="text-4xl" />,
    title: "Priority Support",
    description: "24/7 dedicated assistance",
    gradient: "from-amber-500 to-amber-700",
  },
];

export const FeaturesGrid = () => {
  return (
    <div className="bg-white/10 backdrop-blur-md rounded-lg border border-white/20 shadow-2xl p-8">
      <h3 className="text-2xl font-bold text-white mb-8 text-center">
        Why Allie’s Bar stands out?
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {features.map((feature, index) => (
          <div
            key={index}
            className="group hover:scale-105 transition-transform"
          >
            <div
              className={`bg-gradient-to-br ${feature.gradient} rounded-lg p-6 text-white shadow-lg border border-white/10`}
            >
              <div className="mb-4 transform group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>
              <h4 className="font-bold text-lg mb-2">{feature.title}</h4>
              <p className="text-white/90 text-sm">{feature.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
