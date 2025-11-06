import React from "react";
import {
  FaTimes,
  FaEdit,
  FaUser,
  FaCreditCard,
  FaReceipt,
  FaBox,
  FaCocktail,
  FaDollarSign,
  FaCalendar,
  FaHashtag,
  FaWarehouse,
} from "react-icons/fa";
import type { PointSale } from "@/core/models/point-sale";
import { PaymentMethodLabels } from "@/core/models/point-sale";

interface PointSaleDetailProps {
  isOpen: boolean;
  onClose: () => void;
  pointSale: PointSale | null;
  onEdit: (pointSale: PointSale) => void;
}

const PointSaleDetail: React.FC<PointSaleDetailProps> = ({
  isOpen,
  onClose,
  pointSale,
  onEdit,
}) => {
  if (!isOpen || !pointSale) return null;

  const bottlesCount = pointSale.DetailtPointSaleInventory?.length || 0;
  const cocktailsCount = pointSale.DetailtPointSaleCocktail?.length || 0;
  const totalItems = bottlesCount + cocktailsCount;

  const getPaymentMethodColor = (method: string) => {
    switch (method) {
      case "CASH":
        return "bg-green-100 text-green-700 border-green-200";
      case "CREDIT_CARD":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "DEBIT_CARD":
        return "bg-purple-100 text-purple-700 border-purple-200";
      case "MOBILE_PAYMENT":
        return "bg-indigo-100 text-indigo-700 border-indigo-200";
      case "BANK_TRANSFER":
        return "bg-cyan-100 text-cyan-700 border-cyan-200";
      case "DIGITAL_WALLET":
        return "bg-pink-100 text-pink-700 border-pink-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl transform transition-all animate-fadeIn flex flex-col max-h-[95vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-navy-700 to-navy-800 text-white px-8 py-6">
          <div className="flex justify-between items-start">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-white/10 rounded-xl backdrop-blur-sm">
                <FaReceipt className="text-3xl text-amber-300" />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-2xl font-bold">Point Sale Details</h3>
                  <span className="px-3 py-1 bg-white/20 rounded-full text-sm font-mono">
                    #{pointSale.id}
                  </span>
                </div>
                <p className="text-white/80 text-sm">
                  {pointSale.cretedAt
                    ? new Date(pointSale.cretedAt).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "Date not available"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onEdit(pointSale)}
                className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-colors backdrop-blur-sm"
                aria-label="Edit"
              >
                <FaEdit className="text-xl" />
              </button>
              <button
                onClick={onClose}
                className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-colors backdrop-blur-sm"
                aria-label="Close"
              >
                <FaTimes className="text-xl" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 bg-gray-50">
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Client & Payment Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Client Card */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-navy-100 rounded-lg">
                    <FaUser className="text-navy-700 text-xl" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 font-medium">Client Name</div>
                    <div className="text-xl font-bold text-gray-900">{pointSale.client}</div>
                  </div>
                </div>
              </div>

              {/* Payment Method Card */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <FaCreditCard className="text-blue-700 text-xl" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm text-gray-500 font-medium mb-2">Payment Method</div>
                    <div
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border ${getPaymentMethodColor(
                        pointSale.payment_method
                      )}`}
                    >
                      <FaCreditCard className="text-base" />
                      <span>{PaymentMethodLabels[pointSale.payment_method] || pointSale.payment_method}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Financial Summary */}
            <div className="bg-gradient-to-br from-navy-600 to-navy-700 rounded-xl shadow-lg p-6 text-white">
              <div className="flex items-center gap-3 mb-6">
                <FaDollarSign className="text-3xl text-amber-300" />
                <h4 className="text-xl font-bold">Financial Summary</h4>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
                  <div className="text-white/70 text-sm mb-1">Subtotal</div>
                  <div className="text-3xl font-bold">
                    ${(pointSale.total - pointSale.tax).toFixed(2)}
                  </div>
                </div>
                <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
                  <div className="text-white/70 text-sm mb-1">Tax (IVA)</div>
                  <div className="text-3xl font-bold text-amber-300">
                    ${pointSale.tax.toFixed(2)}
                  </div>
                </div>
                <div className="bg-amber-500 rounded-lg p-4 shadow-lg">
                  <div className="text-amber-900 text-sm mb-1 font-semibold">Total</div>
                  <div className="text-3xl font-bold text-amber-900">
                    ${pointSale.total.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>

            {/* Items Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Bottles */}
              {bottlesCount > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="bg-gradient-to-r from-navy-600 to-navy-700 px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <FaBox className="text-amber-300 text-xl" />
                        <h4 className="text-lg font-bold text-white">Bottles</h4>
                      </div>
                      <div className="px-3 py-1 bg-amber-500 rounded-full text-sm font-bold text-amber-900">
                        {bottlesCount}
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {pointSale.DetailtPointSaleInventory?.map((item, index) => (
                        <div
                          key={item.id}
                          className="flex flex-col gap-2 p-4 bg-gray-50 rounded-lg border border-gray-100 hover:border-navy-300 transition-colors"
                        >
                          <div className="flex items-center gap-4">
                            <div className="flex-shrink-0 w-10 h-10 bg-navy-100 rounded-lg flex items-center justify-center">
                              <FaBox className="text-navy-700" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-semibold text-gray-900 truncate">
                                {item.inventory?.bottle.name || `Bottle #${item.id_inventory}`}
                              </div>
                              <div className="text-sm text-gray-500">
                                {item.inventory?.bottle?.category || "N/A"} • {item.inventory?.bottle?.type || "N/A"}
                              </div>
                            </div>
                            <div className="text-xs font-semibold text-navy-600 bg-navy-50 px-3 py-1 rounded-full">
                              #{index + 1}
                            </div>
                          </div>
                          {item.inventory?.station && (
                            <div className="flex items-center gap-2 text-xs text-gray-600 bg-gray-100 px-3 py-1.5 rounded-md ml-14">
                              <FaWarehouse className="text-gray-500" />
                              <span className="font-medium">
                                {item.inventory.station.type} #{item.inventory.station.id}
                              </span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Cocktails */}
              {cocktailsCount > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="bg-gradient-to-r from-amber-500 to-amber-600 px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <FaCocktail className="text-white text-xl" />
                        <h4 className="text-lg font-bold text-white">Cocktails</h4>
                      </div>
                      <div className="px-3 py-1 bg-white/30 rounded-full text-sm font-bold text-white">
                        {pointSale.DetailtPointSaleCocktail?.reduce((sum, c) => sum + c.quantity, 0)}
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {pointSale.DetailtPointSaleCocktail?.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-4 p-3 bg-amber-50 rounded-lg border border-amber-100 hover:border-amber-300 transition-colors"
                        >
                          <div className="flex-shrink-0 w-10 h-10 bg-amber-200 rounded-lg flex items-center justify-center">
                            <FaCocktail className="text-amber-700" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-gray-900 truncate">
                              {item.cocktailMenu?.name || `Cocktail #${item.id_cocktail}`}
                            </div>
                            {item.cocktailMenu?.price_sale && (
                              <div className="text-sm text-gray-500">
                                ${item.cocktailMenu.price_sale.toFixed(2)} each
                              </div>
                            )}
                          </div>
                          <div className="text-lg font-bold text-amber-600 bg-amber-100 px-3 py-1 rounded-lg">
                            x{item.quantity}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Empty State */}
            {totalItems === 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 text-gray-400 mb-4">
                  <FaReceipt size={24} />
                </div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">No Items</h4>
                <p className="text-gray-500">This sale has no bottles or cocktails registered.</p>
              </div>
            )}

            {/* Additional Info */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gray-100 rounded-lg">
                    <FaHashtag className="text-gray-600 text-lg" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 font-medium">Total Items</div>
                    <div className="text-lg font-bold text-gray-900">{totalItems}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gray-100 rounded-lg">
                    <FaCalendar className="text-gray-600 text-lg" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 font-medium">Created At</div>
                    <div className="text-lg font-bold text-gray-900">
                      {pointSale.cretedAt
                        ? new Date(pointSale.cretedAt).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "N/A"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 border-t bg-white flex justify-between items-center">
          <button
            onClick={onClose}
            className="px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-50 font-semibold text-gray-700 transition-all"
          >
            Close
          </button>
          <button
            onClick={() => onEdit(pointSale)}
            className="px-6 py-3 bg-gradient-to-r from-navy-700 to-navy-800 text-white rounded-xl hover:from-navy-800 hover:to-navy-900 font-semibold shadow-lg transition-all flex items-center gap-2"
          >
            <FaEdit />
            <span>Edit Sale</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PointSaleDetail;