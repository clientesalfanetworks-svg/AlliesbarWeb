import React from "react";
import { FaSearch, FaCocktail } from "react-icons/fa";
import type { Cocktail } from "@/core/models/cocktail";
import Loader from "@/components/ui/Loader";

interface CocktailsStepProps {
  cocktails: Cocktail[];
  loading: boolean;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedCocktails: Array<{ id_cocktail: number; quantity: number }>;
  onQuantityChange: (cocktailId: number, quantity: number) => void;
  isEditMode: boolean;
}

export const CocktailsStep: React.FC<CocktailsStepProps> = ({
  cocktails,
  loading,
  searchTerm,
  onSearchChange,
  selectedCocktails,
  onQuantityChange,
  isEditMode,
}) => {
  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="text-center mb-8">
        <h4 className="text-3xl font-bold text-gray-900 mb-2">
          {isEditMode ? "Manage Cocktails" : "Choose Cocktails"}
        </h4>
        <p className="text-gray-600">
          {isEditMode ? "Adjust cocktail quantities" : "Select cocktails and their quantities"}
        </p>
      </div>

      <div className="mb-6">
        <div className="relative">
          <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg" />
          <input
            type="text"
            placeholder="Search cocktails..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-navy-500 focus:border-navy-500 text-lg"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[500px] overflow-y-auto pr-2">
        {loading ? (
          <div className="col-span-full flex justify-center py-12">
            <Loader />
          </div>
        ) : cocktails.length === 0 ? (
          <div className="col-span-full text-center py-16 text-gray-500">
            <FaCocktail className="text-6xl mx-auto mb-4 text-gray-300" />
            <p className="text-xl">No cocktails found</p>
          </div>
        ) : (
          cocktails.map((cocktail) => {
            const quantity = selectedCocktails.find((c) => c.id_cocktail === cocktail.id)?.quantity || 0;
            return (
              <div
                key={cocktail.id}
                className={`border-2 rounded-xl p-5 transition-all bg-white ${
                  quantity > 0
                    ? "border-amber-500 shadow-lg"
                    : "border-gray-200 hover:border-amber-300 hover:shadow-md"
                }`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-amber-100 rounded-xl">
                    <FaCocktail className="text-amber-600 text-xl" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-lg text-gray-900 truncate">{cocktail.name}</div>
                    <div className="text-sm font-semibold text-amber-600">
                      ${cocktail.price_sale?.toFixed(2)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-center gap-3 bg-gray-50 rounded-xl p-3">
                  <button
                    onClick={() => onQuantityChange(cocktail.id, quantity - 1)}
                    className="w-10 h-10 bg-white border-2 border-gray-300 rounded-xl hover:bg-gray-100 hover:border-gray-400 flex items-center justify-center font-bold text-lg transition-all"
                  >
                    -
                  </button>
                  <span className="w-16 text-center font-bold text-2xl text-gray-900">{quantity}</span>
                  <button
                    onClick={() => onQuantityChange(cocktail.id, quantity + 1)}
                    className="w-10 h-10 bg-navy-700 text-white rounded-xl hover:bg-navy-800 flex items-center justify-center font-bold text-lg transition-all shadow-md"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};