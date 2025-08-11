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
import api from "@/services/config/apiConfig";
import ImageView from "../ui/ImageView";

interface Props {
  inventory: Inventory;
  onClose: () => void;
}

const InventoryDetailsModal = ({ inventory, onClose }: Props) => {
  const modalContentRef = useRef<HTMLDivElement>(null);
  const [inventoryPhotoUrl, setInventoryPhotoUrl] = useState<string | null>(
    null,
  );
  const [bottlePhotoUrl, setBottlePhotoUrl] = useState<string | null>(null);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState(false);
  const [actions, setActions] = useState<InventoryAction[]>([]);
  const [actionsLoading, setActionsLoading] = useState(false);
  const { getInventoryActions } = useInventories();

  useEffect(() => {
    if (modalContentRef.current) {
      modalContentRef.current.scrollTop = 0;
    }
  }, []);

  // Load inventory actions
  useEffect(() => {
    const loadActions = async () => {
      setActionsLoading(true);
      try {
        const fetchedActions = await getInventoryActions(inventory.id);
        setActions(
          Array.isArray(fetchedActions) ? fetchedActions : [fetchedActions],
        );
      } catch (error) {
        console.error("Error loading actions:", error);
      } finally {
        setActionsLoading(false);
      }
    };

    loadActions();
  }, [inventory.id, getInventoryActions]);

  // Function to check if URL is external
  const isExternalUrl = (url: string): boolean => {
    return url.startsWith("http://") || url.startsWith("https://");
  };

  // Function to convert blob to data URL
  const blobToDataURL = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  // Function to fetch internal images
  const fetchInternalImage = async (
    photoPath: string,
  ): Promise<string | null> => {
    try {
      const response = await api.get(photoPath, {
        responseType: "blob",
      });

      const dataUrl = await blobToDataURL(response.data);
      return dataUrl;
    } catch (error) {
      console.error("Error fetching internal image:", error);
      return null;
    }
  };

  // Main function to get image URL
  const getImageUrl = async (photoPath: string): Promise<string | null> => {
    if (!photoPath) return null;

    if (isExternalUrl(photoPath)) {
      return photoPath;
    } else {
      return await fetchInternalImage(photoPath);
    }
  };

  // Load images when component mounts
  useEffect(() => {
    const loadImages = async () => {
      setPhotoLoading(true);
      setPhotoError(false);

      try {
        if (inventory.photo) {
          const inventoryUrl = await getImageUrl(inventory.photo);
          setInventoryPhotoUrl(inventoryUrl);
        }

        if (inventory.bottle?.photo) {
          const bottleUrl = await getImageUrl(inventory.bottle.photo);
          setBottlePhotoUrl(bottleUrl);
        }
      } catch (error) {
        console.error("Error loading images:", error);
        setPhotoError(true);
      } finally {
        setPhotoLoading(false);
      }
    };

    loadImages();
  }, [inventory.photo, inventory.bottle?.photo]);

  // Calculate liquid level percentage
  const liquidPercentage = inventory.bottle?.milliliters
    ? (inventory.remainingML / inventory.bottle.milliliters) * 100
    : 0;

  const isBroken = inventory.status === InventoryStatus.BROKEN;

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
                {inventory.bottle?.name || "Inventory Details"}
              </h3>
              <p className="text-sm opacity-75">
                {inventory.bottle?.brand} • {inventory.bottle?.category}
              </p>
            </div>
          </div>
          <div className="flex gap-5">
            {/* Status Badge */}
            <div className="text-center">
              <span
                className={`inline-flex items-center px-2 py-1 rounded-full text-sm font-medium ${statusColors[inventory.status]}`}
              >
                {statusLabels[inventory.status]}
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
                <div className="flex flex-col items-center space-y-3">
                  {/* Bottle representation */}
                  <div className="relative">
                    <div className="w-12 h-24 bg-gray-200 rounded-lg border-2 border-gray-300 relative overflow-hidden">
                      <div
                        className="absolute bottom-0 w-full bg-gradient-to-t from-blue-500 to-blue-400 transition-all duration-300"
                        style={{ height: `${liquidPercentage}%` }}
                      />
                      <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-gray-300 rounded-t-lg border border-gray-300" />
                    </div>
                  </div>

                  <div className="text-center">
                    <p className="text-sm font-semibold text-gray-800">
                      {inventory.remainingML.toFixed(2)} /{" "}
                      {inventory.bottle?.milliliters || 0} ml
                    </p>
                    <p className="text-xs text-gray-500">
                      {liquidPercentage.toFixed(1)}% left
                    </p>
                  </div>
                </div>
              )}

              {/* Photos */}
              {inventory.photo && (
                <div>
                  <h6 className="text-xs font-medium text-gray-500 mb-2">
                    Current Photo
                  </h6>
                  <ImageView
                    src={inventoryPhotoUrl}
                    alt="Current inventory"
                    className="w-full h-24 object-cover rounded-lg"
                    error={photoError}
                    setError={setPhotoError}
                    loading={photoLoading}
                  />
                </div>
              )}

              {inventory.bottle?.photo && (
                <div>
                  <h6 className="text-xs font-medium text-gray-500 mb-2">
                    Bottle Photo
                  </h6>
                  <ImageView
                    src={bottlePhotoUrl}
                    alt="Bottle"
                    className="w-full  object-cover rounded-lg h-full"
                    isBottle={true}
                    error={photoError}
                    setError={setPhotoError}
                    loading={photoLoading}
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

                {inventory.bottle && (
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Type:</span>
                      <span className="font-medium">
                        {inventory.bottle.type}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Color:</span>
                      <span className="font-medium">
                        {inventory.bottle.color}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Size:</span>
                      <span className="font-medium">
                        {inventory.bottle.milliliters} ml
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Container:</span>
                      <span className="font-medium">
                        {inventory.bottle.container}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Origin:</span>
                      <span className="font-medium">
                        {inventory.bottle.countryOfOrigin}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Station Info */}
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <h4 className="text-md font-semibold text-gray-800 mb-3 flex items-center">
                  <FiMapPin className="mr-2 text-green-600 text-sm" />
                  Station
                </h4>

                {inventory.station ? (
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between gap-1">
                      <span className="text-gray-500">Type:</span>
                      <span className="font-medium">
                        {inventory.station.type}
                      </span>
                    </div>
                    {inventory.station.shedule && (
                      <div className="flex justify-between gap-1">
                        <span className="text-gray-500">Schedule: </span>
                        <span className="font-medium text-xs">
                          {inventory.station.shedule}
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm italic">
                    No station info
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
                      {new Date(inventory.discharge_date).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Time:</span>
                    <span className="font-medium">
                      {inventory.discharge_time}
                    </span>
                  </div>
                  {inventory.bottle?.productionDate && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Production:</span>
                      <span className="font-medium">
                        {new Date(
                          inventory.bottle.productionDate,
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
                      {formatCurrency(inventory.sale_price)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Cost:</span>
                    <span className="font-medium">
                      {formatCurrency(inventory.cost)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Current Cost:</span>
                    <span className="font-medium">
                      {formatCurrency(inventory.current_cost)}
                    </span>
                  </div>
                  {inventory.bottle?.retailPrice && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Retail:</span>
                      <span className="font-medium">
                        {formatCurrency(inventory.bottle.retailPrice)}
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
                      <img src={inventory.QRCode} />
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <BiBarcode className="text-gray-600 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-gray-500">Barcode</p>
                      <p className="text-xs font-mono text-gray-800">
                        {inventory.barcode}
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
                                  action.movement_date,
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
