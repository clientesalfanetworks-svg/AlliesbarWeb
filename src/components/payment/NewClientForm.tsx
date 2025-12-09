import { motion, AnimatePresence } from "framer-motion";

interface NewClientFormProps {
  isNewClient: boolean;
  formData: {
    name: string;
    email: string;
    country_code: string;
    whatsapp: string;
    address: string;
    city: string;
  };
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const NewClientForm = ({
  isNewClient,
  formData,
  handleInputChange,
}: NewClientFormProps) => {
  return (
    <AnimatePresence>
      {isNewClient && (
        <motion.div
          initial={{ opacity: 0, height: 0, y: -20 }}
          animate={{ opacity: 1, height: "auto", y: 0 }}
          exit={{ opacity: 0, height: 0, y: -20 }}
          transition={{
            duration: 0.5,
            ease: "easeInOut",
            height: { duration: 0.4 },
          }}
          className="overflow-hidden mb-6"
        >
          <div className="space-y-4 p-6 bg-white/5 backdrop-blur-sm rounded-lg border border-white/10">
            <h4 className="font-bold text-white mb-4">Your Information</h4>
            
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Business Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 text-white placeholder-white/40 transition-all"
                required
                placeholder="Enter your business name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Email *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 text-white placeholder-white/40 transition-all"
                required
                placeholder="your@email.com"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Country Code
                </label>
                <input
                  type="text"
                  name="country_code"
                  value={formData.country_code}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 text-white placeholder-white/40 transition-all"
                  placeholder="+1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Phone Number*
                </label>
                <input
                  type="text"
                  name="whatsapp"
                  value={formData.whatsapp}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 text-white placeholder-white/40 transition-all"
                  required
                  placeholder="1234567890"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Address
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 text-white placeholder-white/40 transition-all"
                placeholder="Your business address"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                City *
              </label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 text-white placeholder-white/40 transition-all"
                required
                placeholder="Your city"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};