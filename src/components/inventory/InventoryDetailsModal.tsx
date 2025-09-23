import {
  statusLabels,
  type Inventory,
  InventoryStatus,
  readingLabels,
  statusColors,
  type InventoryAction,
} from "@/core/models/inventory";
import { useEffect, useRef, useState } from "react";
import { IoClose, IoCalendarOutline, IoPricetagOutline } from "react-icons/io5";
import { PiBeerBottleFill } from "react-icons/pi";
import { BiBarcode, BiQr } from "react-icons/bi";
import { MdBrokenImage, MdHistory } from "react-icons/md";
import {
  FiMapPin,
  FiTrendingUp,
  FiTrendingDown,
  FiRefreshCw,
} from "react-icons/fi";
import { useInventories } from "@/context/InventoryContext";
import ImageView from "../ui/ImageView";
import { bottleTypes } from "@/core/models/bottle";
import BottleLiquiImage from "../ui/bottleLiquidImage";

interface Props {
  inventory: Inventory;
  onClose: () => void;
}

const InventoryDetailsModal = ({ inventory, onClose }: Props) => {
  const modalContentRef = useRef<HTMLDivElement>(null);
  const [actions, setActions] = useState<InventoryAction[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshedMsg, setRefreshedMsg] = useState("");
  const { getInventoryActions, fecthInventory } = useInventories();

  // local copy of inventory so modal can update itself after refresh
  const [localInventory, setLocalInventory] = useState<Inventory | null>(inventory ?? null);

  // keep localInventory in sync when parent prop changes
  useEffect(() => {
    setLocalInventory(inventory ?? null);
  }, [inventory]);

  // convenient alias used throughout the component
  const inv = localInventory ?? inventory;

  useEffect(() => {
    if (modalContentRef.current) {
      modalContentRef.current.scrollTop = 0;
    }
  }, []);

  const handleRefreshById = async () => {
    setRefreshing(true);
    try {
      // Refresh both inventory and actions
      const [updated, fetchedActions] = await Promise.all([
        fecthInventory(inv.id),
        getInventoryActions(inv.id)
      ]);
      
      // update local copy so UI re-renders with fresh data
      if (updated) setLocalInventory(updated);
      
      // update actions
      if (fetchedActions) {
        setActions(Array.isArray(fetchedActions) ? fetchedActions : [fetchedActions]);
      }
      
      setRefreshedMsg("Inventory & actions refreshed");
      setTimeout(() => setRefreshedMsg(""), 2000);
    } catch (err) {
      console.error("Error refreshing inventory by id:", err);
      setRefreshedMsg("Refresh failed");
      setTimeout(() => setRefreshedMsg(""), 2000);
    } finally {
      setRefreshing(false);
    }
  };

  // Load inventory actions
  useEffect(() => {
    const loadActions = async () => {
      try {
        const fetchedActions = await getInventoryActions(inv.id);
        setActions(
          Array.isArray(fetchedActions) ? fetchedActions : [fetchedActions]
        );
      } catch (error) {
        console.error("Error loading actions:", error);
      }
    };

    if (inv && inv.id) loadActions();
  }, [inv?.id]);

  // Calculate liquid level percentage
  const liquidPercentage = inv?.bottle?.milliliters
    ? (inv.remainingML / inv.bottle.milliliters) * 100
    : 0;

  const isBroken = inv?.status === InventoryStatus.BROKEN;

  // Format currency with 2 decimals
  const formatCurrency = (value: number) => `$${value.toFixed(2)}`;

  // Get action icon
  const getActionIcon = (action: string) => {
    switch (action) {
      case "CHECK_OUT":
        return <FiTrendingDown className="text-yellow-600" />;
      case "CHECK_IN":
        return <FiTrendingUp className="text-blue-600" />;
      case "BROKEN":
        return <MdBrokenImage className="text-red-600" />;
      case "COURTESY":
        return <PiBeerBottleFill className="text-purple-600" />;
      case "NEW":
        return <FiRefreshCw className="text-green-600" />;
      default:
        return <MdHistory className="text-gray-600" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-[85vw] transform transition-all animate-fadeIn flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-navy-700 rounded-t-lg px-6 py-4 flex justify-between items-center text-white sticky top-0 z-10">
          <div className="flex items-center space-x-3">
            <PiBeerBottleFill className="text-xl" />
            <div>
              <h3 className="text-lg font-bold">
                {inv?.bottle?.name || "Inventory Details"}
              </h3>
              <p className="text-sm opacity-75">
                {inv?.bottle?.brand} • {inv?.bottle?.category}
              </p>
            </div>
          </div>
          <div className="flex gap-5 items-center">
            <button
              onClick={handleRefreshById}
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 px-3 py-2 rounded text-sm"
              disabled={refreshing}
              title="Refresh inventory by id"
            >
              <FiRefreshCw className="text-white" />
              <span className="text-xs">{refreshing ? "Refreshing..." : "Refresh"}</span>
            </button>
            {refreshedMsg && (
              <span className="text-xs text-white/90 ml-2">{refreshedMsg}</span>
            )}
            {/* Status Badge */}
            <div className="text-center">
              <span
                className={`inline-flex items-center px-2 py-1 rounded-full text-sm font-medium ${
                  statusColors[inv.status]
                }`}
              >
                {statusLabels[inv.status]}
              </span>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-colors"
            >
              <IoClose size={24} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div
          ref={modalContentRef}
          className="overflow-y-auto p-6 flex-grow"
          style={{ scrollbarWidth: "thin", scrollbarColor: "#cbd5e0 #f7fafc" }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Column 1: Visual Status & Photos */}
            <div className="space-y-4">
              {/* Bottle Visual */}
              {!isBroken && (
                <div className="flex flex-col items-center">
                  {/* Bottle representation */}
                  <BottleLiquiImage liquidPercentage={liquidPercentage} />

                  <div className="text-center">
                    <p className="text-sm font-semibold text-gray-800">
                      {inv?.remainingML?.toFixed(2) ?? "0.00"} /{" "}
                      {inv?.bottle?.milliliters || 0} ml
                    </p>
                    <p className="text-xs text-gray-500">
                      {liquidPercentage.toFixed(1)}% left
                    </p>
                  </div>
                </div>
              )}

              {/* Photos */}
              {inv.photo && (
                <div>
                  <h6 className="text-xs font-medium text-gray-500 mb-2">
                    Current Photo
                  </h6>
                  <ImageView
                    src={inv?.photo}
                    alt="Current inventory"
                    className="w-full h-24 object-cover rounded-lg"
                  />
                </div>
              )}

              {inv.bottle?.photo && (
                <div>
                  <h6 className="text-xs font-medium text-gray-500 mb-2">
                    Bottle Photo
                  </h6>
                  <ImageView
                    src={inv.bottle.photo}
                    alt="Bottle"
                    className="w-full  object-cover rounded-lg h-[40vh]"
                    isBottle={true}
                  />
                </div>
              )}
            </div>

            {/* Column 2: Bottle Info */}
            <div className="space-y-4">
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <h4 className="text-md font-semibold text-gray-800 mb-3 flex items-center">
                  <PiBeerBottleFill className="mr-2 text-amber-600 text-sm" />
                  Bottle Info
                </h4>

                {inv.bottle && (
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Type:</span>
                      <span className="font-medium">
                        {bottleTypes[inv.bottle.type]}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Color:</span>
                      <span className="font-medium">
                        {inv.bottle.color}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Size:</span>
                      <span className="font-medium">
                        {inv.bottle.milliliters} ml
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Container:</span>
                      <span className="font-medium">
                        {inv.bottle.container}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Origin:</span>
                      <span className="font-medium">
                        {inv.bottle.countryOfOrigin}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Station Info */}
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <h4 className="text-md font-semibold text-gray-800 mb-3 flex items-center">
                  <FiMapPin className="mr-2 text-green-600 text-sm" />
                  Outlet
                </h4>

                {inv.station ? (
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between gap-1">
                      <span className="text-gray-500">Type:</span>
                      <span className="font-medium">
                        {inv.station.type}
                      </span>
                    </div>
                    {inv.station.shedule && (
                      <div className="flex justify-between gap-1">
                        <span className="text-gray-500">Schedule: </span>
                        <span className="font-medium text-xs">
                          {inv.station.shedule}
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm italic">
                    No outlet info
                  </p>
                )}
              </div>

              {/* Dates */}
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <h4 className="text-md font-semibold text-gray-800 mb-3 flex items-center">
                  <IoCalendarOutline className="mr-2 text-blue-600 text-sm" />
                  Dates
                </h4>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Discharge:</span>
                    <span className="font-medium">
                      {new Date(inv.discharge_date).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Time:</span>
                    <span className="font-medium">
                      {inv.discharge_time}
                    </span>
                  </div>
                  {inv?.bottle?.productionDate && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Production:</span>
                      <span className="font-medium">
                        {new Date(
                          inv.bottle.productionDate
                        ).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Column 3: Financial & Tracking */}
            <div className="space-y-4">
              {/* Financial */}
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <h4 className="text-md font-semibold text-gray-800 mb-3 flex items-center">
                  <IoPricetagOutline className="mr-2 text-green-600 text-sm" />
                  Pricing
                </h4>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Sale Price:</span>
                    <span className="font-bold text-green-600">
                      {formatCurrency(inv?.sale_price ?? 0)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Cost:</span>
                    <span className="font-medium">
                      {formatCurrency(inv?.cost ?? 0)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Current Cost:</span>
                    <span className="font-medium">
                      {formatCurrency(inv?.current_cost ?? 0)}
                    </span>
                  </div>
                  {inv.bottle?.retailPrice && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Retail:</span>
                      <span className="font-medium">
                        {formatCurrency(inv.bottle.retailPrice)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* QR & Barcode */}
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <h4 className="text-md font-semibold text-gray-800 mb-3">
                  Tracking
                </h4>

                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <BiQr className="text-gray-600 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-gray-500">QR Code</p>
                      <img src={inv?.QRCode} />
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <BiBarcode className="text-gray-600 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-gray-500">Barcode</p>
                      <p className="text-xs font-mono text-gray-800">
                        {inv?.barcode}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Column 4: Action History */}
            <div className="space-y-4">
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <h4 className="text-md font-semibold text-gray-800 mb-3 flex items-center">
                  <MdHistory className="mr-2 text-gray-600 text-sm" />
                  Action History
                </h4>

                {actions.length > 0 ? (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {actions.map((action, index) => (
                      <div
                        key={action.id || index}
                        className="border-l-2 border-gray-200 pl-3 pb-3"
                      >
                        <div className="flex items-start space-x-2">
                          <div className="flex-shrink-0 mt-1">
                            {getActionIcon(action.action_type as string)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start">
                              <p className="text-sm font-medium text-gray-800">
                                {
                                  statusLabels[
                                    action.action_type as InventoryStatus
                                  ]
                                }
                              </p>
                              <span className="text-xs text-gray-500">
                                {new Date(
                                  action.movement_date
                                ).toLocaleDateString()}
                              </span>
                            </div>

                            {action.new_ml > 0 && (
                              <p className="text-xs text-gray-600 mt-1">
                                Level: {action.new_ml.toFixed(2)} ml
                              </p>
                            )}

                            <div className="flex items-center justify-between mt-1">
                              <span className="text-xs text-gray-500">
                                {readingLabels[action.reading_type]}
                              </span>
                              <span className="text-xs text-gray-500">
                                {action.movement_time}
                              </span>
                            </div>

                            {action.user && (
                              <p className="text-xs text-gray-500 mt-1">
                                by {action.user.name} {action.user.lastName}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm italic">
                    No actions recorded
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InventoryDetailsModal;
