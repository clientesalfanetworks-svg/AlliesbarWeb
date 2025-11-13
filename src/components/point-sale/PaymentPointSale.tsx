import React, { useState, useEffect } from "react";
import { FaTimes, FaDollarSign, FaCheckCircle, FaCalculator } from "react-icons/fa";
import type { PointSale } from "@/core/models/point-sale";

interface PaymentPointSaleProps {
  isOpen: boolean;
  onClose: () => void;
  pointSale: PointSale | null;
  onSubmit: (amountPaid: number, change: number) => Promise<void>;
  isLoading?: boolean;
}

const PaymentPointSale: React.FC<PaymentPointSaleProps> = ({
  isOpen,
  onClose,
  pointSale,
  onSubmit,
  isLoading = false,
}) => {
  const [amountPaid, setAmountPaid] = useState<string>("");
  const [change, setChange] = useState<number>(0);

  useEffect(() => {
    if (isOpen && pointSale) {
      setAmountPaid("");
      setChange(0);
    }
  }, [isOpen, pointSale]);

  useEffect(() => {
    if (pointSale && amountPaid) {
      const paid = parseFloat(amountPaid);
      if (!isNaN(paid) && paid >= pointSale.total) {
        setChange(paid - pointSale.total);
      } else {
        setChange(0);
      }
    } else {
      setChange(0);
    }
  }, [amountPaid, pointSale]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!pointSale) return;
    
    const paid = parseFloat(amountPaid);
    
    if (isNaN(paid) || paid < pointSale.total) {
      return;
    }

    await onSubmit(paid, change);
  };

  const handleQuickAmount = (amount: number) => {
    setAmountPaid(amount.toString());
  };

  if (!isOpen || !pointSale) return null;

  const isPaidEnough = parseFloat(amountPaid) >= pointSale.total;
  const quickAmounts = [
    pointSale.total,
    Math.ceil(pointSale.total / 10) * 10,
    Math.ceil(pointSale.total / 50) * 50,
    Math.ceil(pointSale.total / 100) * 100,
  ].filter((v, i, a) => a.indexOf(v) === i);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all animate-fadeIn">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-5 rounded-t-2xl">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <FaDollarSign className="text-2xl" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Process Payment</h3>
                <p className="text-white/80 text-sm">Sale #{pointSale.id} - {pointSale.client}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
              disabled={isLoading}
            >
              <FaTimes className="text-lg" />
            </button>
          </div>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Total to Pay */}
          <div className="bg-gradient-to-br from-navy-50 to-navy-100 rounded-xl p-4 border border-navy-200">
            <div className="text-sm text-navy-600 font-medium mb-1">Total to Pay</div>
            <div className="text-3xl font-bold text-navy-900">
              ${pointSale.total.toFixed(2)}
            </div>
            {pointSale.tax > 0 && (
              <div className="text-xs text-navy-500 mt-1">
                Includes tax: ${pointSale.tax.toFixed(2)}
              </div>
            )}
          </div>

          {/* Amount Paid Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <FaCalculator className="inline mr-2 text-gray-400" size={14} />
              Amount Received
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg font-semibold">
                $
              </span>
              <input
                type="number"
                step="0.01"
                min={pointSale.total}
                value={amountPaid}
                onChange={(e) => setAmountPaid(e.target.value)}
                className={`w-full pl-8 pr-4 py-3 text-lg font-semibold border-2 rounded-lg focus:ring-2 focus:ring-green-500 transition-all ${
                  amountPaid && !isPaidEnough
                    ? "border-red-300 bg-red-50"
                    : "border-gray-300 focus:border-green-500"
                }`}
                placeholder="0.00"
                required
                disabled={isLoading}
                autoFocus
              />
            </div>
            {amountPaid && !isPaidEnough && (
              <p className="mt-2 text-sm text-red-600">
                Amount must be at least ${pointSale.total.toFixed(2)}
              </p>
            )}
          </div>

          {/* Quick Amount Buttons */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quick Amounts
            </label>
            <div className="grid grid-cols-4 gap-2">
              {quickAmounts.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => handleQuickAmount(amount)}
                  className="px-3 py-2 text-sm font-medium bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
                  disabled={isLoading}
                >
                  ${amount}
                </button>
              ))}
            </div>
          </div>

          {/* Change Display */}
          {isPaidEnough && change > 0 && (
            <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl p-4 border-2 border-amber-300 animate-fadeIn">
              <div className="text-sm text-amber-700 font-medium mb-1">Change to Return</div>
              <div className="text-3xl font-bold text-amber-900">
                ${change.toFixed(2)}
              </div>
            </div>
          )}

          {isPaidEnough && change === 0 && (
            <div className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-xl p-4 border-2 border-green-300 animate-fadeIn">
              <div className="flex items-center gap-2 text-green-700">
                <FaCheckCircle />
                <span className="font-semibold">Exact Amount</span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 font-semibold transition-colors"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 font-semibold shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!isPaidEnough || isLoading}
            >
              {isLoading ? "Processing..." : "Confirm Payment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PaymentPointSale;