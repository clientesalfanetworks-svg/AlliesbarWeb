import { FaSpinner } from "react-icons/fa";
import ImageView from "@/components/ui/ImageView";

interface RecentBottle {
  id: number;
  bottle?: {
    name?: string;
    brand?: string;
    milliliters?: number;
    photo?: string | null;
  };
  station?: {
    name: string;
  };
  updatedAt: string;
}

interface RecentBottlesCardProps {
  bottles: RecentBottle[];
  loading: boolean;
  mode: 'transfer' | 'empty';
}

export default function RecentBottlesCard({ bottles, loading, mode }: RecentBottlesCardProps) {
  const title = mode === 'transfer' ? 'Recent Transfers' : 'Recent Empty Bottles';
  const emptyMessage = mode === 'transfer' ? 'transfers' : 'empty bottles';

  return (
    <div className="mt-6 bg-white rounded-2xl shadow-2xl overflow-hidden">
      {/* Header with gradient background */}
      <div className="relative h-20 bg-navy-700">
        <div className="absolute inset-0 backdrop-blur-sm bg-black/10 flex items-center justify-between px-4">
          <h3 className="text-lg font-semibold text-white">
            {title}
          </h3>
          {loading && (
            <FaSpinner className="text-white animate-spin" />
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {bottles.length > 0 ? (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {bottles.map((inventory) => (
              <div
                key={inventory.id}
                className="flex items-center justify-between p-3 bg-accent/5 rounded-lg hover:bg-accent/10 transition-colors border border-gray-200"
              >
                <div className="flex items-center space-x-3">
                  {inventory.bottle?.photo ? (
                    <ImageView
                      src={inventory.bottle.photo}
                      alt={inventory.bottle.name || 'Bottle'}
                      className="w-12 h-12 object-contain rounded-full"
                      isBottle={true}
                    />
                  ) : (
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                      <span className="text-gray-400 text-xs">No image</span>
                    </div>
                  )}
                  <div>
                    <p className="font-medium text-gray-800">
                      {inventory.bottle?.name || 'Unknown Bottle'}
                    </p>
                    <p className="text-sm text-gray-600">
                      ID: {inventory.id} • {inventory.bottle?.brand || ''} • {inventory.bottle?.milliliters}ml
                    </p>
                    {inventory.station && (
                      <p className="text-xs text-accent">
                        Station: {inventory.station.name}
                      </p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-600">
                    {new Date(inventory.updatedAt).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(inventory.updatedAt).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          !loading && (
            <p className="text-gray-500 text-center py-4">
              No recent {emptyMessage} found
            </p>
          )
        )}
      </div>
    </div>
  );
}
