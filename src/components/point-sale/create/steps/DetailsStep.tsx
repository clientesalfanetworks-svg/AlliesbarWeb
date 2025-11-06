import React from "react";
import { FaUser, FaCreditCard, FaBox, FaCocktail, FaTrash } from "react-icons/fa";
import { PaymentMethod, PaymentMethodLabels } from "@/core/models/point-sale";
import type { PointSale, PointSaleCocktailDto } from "@/core/models/point-sale";

interface DetailsStepProps {
  clientName: string;
  onClientNameChange: (value: string) => void;
  paymentMethod: PaymentMethod;
  onPaymentMethodChange: (value: PaymentMethod) => void;
  isTax: boolean;
  onTaxChange: (value: boolean) => void;
  isEditMode: boolean;
  selectedBottles: number[];
  selectedCocktails: PointSaleCocktailDto[];
  editData?: PointSale | null;
  onRemoveBottle?: (id: number) => void;
  onRemoveCocktail?: (id: number) => void;
}

export const DetailsStep: React.FC<DetailsStepProps> = ({
  clientName,
  onClientNameChange,
  paymentMethod,
  onPaymentMethodChange,
  isTax,
  onTaxChange,
  isEditMode,
  selectedBottles,
  selectedCocktails,
  editData,
  onRemoveBottle,
  onRemoveCocktail,
}) => {
  const uniqueSelectedBottles = Array.from(new Set(selectedBottles));

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h4 className="text-3xl font-bold text-gray-900 mb-2">
          {isEditMode ? "Update Sale Details" : "Finalize Sale"}
        </h4>
        <p className="text-gray-600">
          {isEditMode ? "Modify client information and payment details" : "Enter client information and payment details"}
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-8 space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            <FaUser className="inline mr-2 text-navy-700" />
            Client Name *
          </label>
          <input
            type="text"
            value={clientName}
            onChange={(e) => onClientNameChange(e.target.value)}
            placeholder="Enter client name"
            className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-navy-500 focus:border-navy-500 text-lg"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            <FaCreditCard className="inline mr-2 text-navy-700" />
            Payment Method *
          </label>
          <select
            value={paymentMethod}
            onChange={(e) => onPaymentMethodChange(e.target.value as PaymentMethod)}
            className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-navy-500 focus:border-navy-500 text-lg"
          >
            {Object.entries(PaymentMethodLabels).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-bold text-lg text-gray-900 mb-1">Include Tax (IVA)</div>
              <div className="text-sm text-gray-600">Apply tax to this sale</div>
            </div>
            <button
              type="button"
              onClick={() => onTaxChange(!isTax)}
              className={`relative inline-flex h-8 w-16 items-center rounded-full transition-colors duration-200 ${
                isTax ? "bg-navy-700" : "bg-gray-300"
              }`}
            >
              <span
                className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-lg transition-transform duration-200 ${
                  isTax ? "translate-x-8" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>
        </div>

        {isEditMode && (
          <div className="space-y-4 pt-4 border-t">
            {uniqueSelectedBottles.length > 0 && (
              <div>
                <h5 className="font-semibold text-gray-900 mb-3 flex items-center">
                  <FaBox className="mr-2 text-navy-700" />
                  Selected Bottles ({uniqueSelectedBottles.length})
                </h5>
                <div className="space-y-2">
                  {uniqueSelectedBottles.map((id) => {
                    const inv = editData?.DetailtPointSaleInventory?.find((i) => i.id_inventory === id)?.inventory;
                    return (
                      <div key={id} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                        <span className="text-sm font-medium text-gray-900">
                          {inv?.bottle?.name || `Bottle #${id}`}
                        </span>
                        {onRemoveBottle && (
                          <button
                            onClick={() => onRemoveBottle(id)}
                            className="text-red-600 hover:text-red-700 transition-colors"
                          >
                            <FaTrash />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {selectedCocktails.length > 0 && (
              <div>
                <h5 className="font-semibold text-gray-900 mb-3 flex items-center">
                  <FaCocktail className="mr-2 text-amber-600" />
                  Selected Cocktails ({selectedCocktails.length})
                </h5>
                <div className="space-y-2">
                  {selectedCocktails.map((c) => {
                    const cocktail = editData?.DetailtPointSaleCocktail?.find((ct) => ct.id_cocktail === c.id_cocktail)?.cocktailMenu;
                    return (
                      <div key={c.id_cocktail} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                        <div className="flex-1">
                          <span className="text-sm font-medium text-gray-900">
                            {cocktail?.name || `Cocktail #${c.id_cocktail}`}
                          </span>
                          <span className="ml-2 text-xs text-gray-600">x{c.quantity}</span>
                        </div>
                        {onRemoveCocktail && (
                          <button
                            onClick={() => onRemoveCocktail(c.id_cocktail)}
                            className="text-red-600 hover:text-red-700 transition-colors"
                          >
                            <FaTrash />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};