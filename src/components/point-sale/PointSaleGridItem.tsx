import React from "react";
import {
  FaEdit,
  FaTrash,
  FaEye,
  FaBox,
  FaCocktail,
  FaUser,
  FaCreditCard,
  FaReceipt,
  FaPrint,
  FaDollarSign,
  FaCheckCircle,
} from "react-icons/fa";
import type { PointSale } from "@/core/models/point-sale";
import { PaymentMethodLabels } from "@/core/models/point-sale";

interface PointSaleGridItemProps {
  pointSale: PointSale;
  onEdit: (pointSale: PointSale) => void;
  onDelete: (pointSale: PointSale) => void;
  onView?: (pointSale: PointSale) => void;
  onPrint?: (pointSale: PointSale) => void;
  onPay?: (pointSale: PointSale) => void;
}

const PointSaleGridItem: React.FC<PointSaleGridItemProps> = ({
  pointSale,
  onEdit,
  onDelete,
  onView,
  onPrint,
  onPay,
}) => {
  const bottlesCount = pointSale.DetailtPointSaleInventory?.length || 0;
  const cocktailsCount = pointSale.DetailtPointSaleCocktail?.length || 0;
  const totalItems = bottlesCount + cocktailsCount;

  const getPaymentMethodColor = (method: string) => {
    switch (method) {
      case "CASH":
        return "bg-green-100 text-green-700";
      case "CREDIT_CARD":
        return "bg-blue-100 text-blue-700";
      case "DEBIT_CARD":
        return "bg-purple-100 text-purple-700";
      case "MOBILE_PAYMENT":
        return "bg-indigo-100 text-indigo-700";
      case "BANK_TRANSFER":
        return "bg-cyan-100 text-cyan-700";
      case "DIGITAL_WALLET":
        return "bg-pink-100 text-pink-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden group relative">
      {/* Header with gradient */}
      <div className="bg-gradient-to-r from-navy-600 to-navy-700 p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <FaReceipt className="text-amber-300 text-lg" />
              <span className="text-xs font-mono text-amber-200">
                Sale #{pointSale.id}
              </span>
              {pointSale.isPaid && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-500/20 rounded-full text-xs font-semibold text-green-300">
                  <FaCheckCircle className="text-xs" />
                  Paid
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-white">
              <FaUser className="text-sm" />
              <h3 className="font-bold text-lg truncate">
                {pointSale.client}
              </h3>
            </div>
          </div>
          <div className="flex gap-1">
            {onPay && !pointSale.isPaid && (
              <button
                onClick={() => onPay(pointSale)}
                className="p-2 bg-amber-500/20 hover:bg-amber-500/40 rounded-lg transition-colors"
                aria-label="Process payment"
                title="Process Payment"
              >
                <FaDollarSign className="text-amber-300 text-sm" />
              </button>
            )}
            {onPrint && (
              <button
                onClick={() => onPrint(pointSale)}
                className="p-2 bg-green-500/20 hover:bg-green-500/40 rounded-lg transition-colors"
                aria-label="Print receipt"
                title="Print Receipt"
              >
                <FaPrint className="text-green-300 text-sm" />
              </button>
            )}
            {onView && (
              <button
                onClick={() => onView(pointSale)}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                aria-label="View details"
              >
                <FaEye className="text-white text-sm" />
              </button>
            )}
            <button
              onClick={() => onEdit(pointSale)}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
              aria-label="Edit"
            >
              <FaEdit className="text-white text-sm" />
            </button>
            <button
              onClick={() => onDelete(pointSale)}
              className="p-2 bg-white/10 hover:bg-red-500/50 rounded-lg transition-colors"
              aria-label="Delete"
            >
              <FaTrash className="text-white text-sm" />
            </button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 space-y-4">
        {/* Payment & Total */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${getPaymentMethodColor(
                pointSale.payment_method
              )}`}
            >
              <FaCreditCard className="text-xs" />
              <span>
                {PaymentMethodLabels[pointSale.payment_method] ||
                  pointSale.payment_method}
              </span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-gray-900">
              ${pointSale.total.toFixed(2)}
            </div>
            {pointSale.tax > 0 && (
              <div className="text-xs text-gray-500">
                Tax: ${pointSale.tax.toFixed(2)}
              </div>
            )}
          </div>
        </div>

        {/* Items Summary */}
        <div className="grid grid-cols-2 gap-3">
          {/* Bottles */}
          <div className="bg-navy-50 rounded-lg p-3 border border-navy-100">
            <div className="flex items-center gap-2 mb-1">
              <FaBox className="text-navy-600 text-sm" />
              <span className="text-xs font-medium text-navy-700">
                Bottles
              </span>
            </div>
            <div className="text-2xl font-bold text-navy-800">
              {bottlesCount}
            </div>
            {bottlesCount > 0 && (
              <div className="mt-2 space-y-1 max-h-20 overflow-y-auto">
                {pointSale.DetailtPointSaleInventory?.slice(0, 2).map(
                  (item) => (
                    <div
                      key={item.id}
                      className="text-xs text-navy-600 truncate"
                    >
                      • {item.inventory?.bottle?.name || `Bottle #${item.id_inventory}`}
                    </div>
                  )
                )}
                {bottlesCount > 2 && (
                  <div className="text-xs text-navy-500 font-medium">
                    +{bottlesCount - 2} more
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Cocktails */}
          <div className="bg-amber-50 rounded-lg p-3 border border-amber-100">
            <div className="flex items-center gap-2 mb-1">
              <FaCocktail className="text-amber-600 text-sm" />
              <span className="text-xs font-medium text-amber-700">
                Cocktails
              </span>
            </div>
            <div className="text-2xl font-bold text-amber-800">
              {cocktailsCount}
            </div>
            {cocktailsCount > 0 && (
              <div className="mt-2 space-y-1 max-h-20 overflow-y-auto">
                {pointSale.DetailtPointSaleCocktail?.slice(0, 2).map(
                  (item) => (
                    <div
                      key={item.id}
                      className="text-xs text-amber-600 truncate"
                    >
                      • {item.cocktailMenu?.name || `Cocktail #${item.id_cocktail}`} x
                      {item.quantity}
                    </div>
                  )
                )}
                {cocktailsCount > 2 && (
                  <div className="text-xs text-amber-500 font-medium">
                    +{cocktailsCount - 2} more
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Total Items Badge */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="text-xs text-gray-500">
            {pointSale.cretedAt
              ? new Date(pointSale.cretedAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : "N/A"}
          </div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gray-100 rounded-full">
            <span className="text-xs font-semibold text-gray-700">
              {totalItems} {totalItems === 1 ? "item" : "items"}
            </span>
          </div>
        </div>
      </div>

      {/* Hover effect overlay */}
      <div className="absolute inset-0 border-2 border-navy-500 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
    </div>
  );
};

export default PointSaleGridItem;