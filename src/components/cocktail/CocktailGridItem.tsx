import React from "react";
import { FaEdit, FaTrash, FaEye, FaCocktail, FaGlassWhiskey } from "react-icons/fa";
import type { Cocktail } from "@/core/models/cocktail";
import { CategoryCocktailMenuOptions } from "@/core/models/cocktail";
import ImageView from "../ui/ImageView";

interface CocktailGridItemProps {
  cocktail: Cocktail;
  onEdit: (c: Cocktail) => void;
  onDelete: (c: Cocktail) => void;
  onView: (c: Cocktail) => void;
}

const CocktailGridItem: React.FC<CocktailGridItemProps> = ({
  cocktail,
  onEdit,
  onDelete,
  onView,
}) => {
  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-3 sm:p-5 hover:shadow-lg transition-shadow">
      <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-2 sm:gap-0 mb-3 sm:mb-4">
        <div className="flex-1 flex items-start gap-3">
          {cocktail.photo ? (
            <ImageView
              src={cocktail.photo}
              alt={cocktail.name}
              className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-md shadow-sm"
            />
          ) : (
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-100 rounded-md flex items-center justify-center text-gray-400">
              <FaCocktail className="text-xl sm:text-2xl" />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <h3 className="text-base sm:text-lg font-semibold text-gray-800 truncate">{cocktail.name}</h3>
            <div className="mt-1 sm:mt-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                {CategoryCocktailMenuOptions[cocktail.category as string] || cocktail.category || "—"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex space-x-1 sm:space-x-2 self-end sm:self-auto">
          <button
            onClick={() => onView(cocktail)}
            className="p-1.5 sm:p-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
            title="View"
          >
            <FaEye size={14} className="sm:text-base" />
          </button>
          <button
            onClick={() => onEdit(cocktail)}
            className="p-1.5 sm:p-2 text-amber-600 hover:bg-amber-50 rounded-md transition-colors"
            title="Edit"
          >
            <FaEdit size={14} className="sm:text-base" />
          </button>
          <button
            onClick={() => onDelete(cocktail)}
            className="p-1.5 sm:p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
            title="Delete"
          >
            <FaTrash size={14} className="sm:text-base" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
        <div className="p-2 sm:p-3 rounded-lg bg-gray-50">
          <div className="text-xs sm:text-sm text-gray-500">Price</div>
          <div className="font-medium text-sm sm:text-base">{typeof cocktail.price_sale === "number" ? `$${cocktail.price_sale.toFixed(2)}` : "-"}</div>
        </div>

        <div className="p-2 sm:p-3 rounded-lg bg-gray-50">
          <div className="text-xs sm:text-sm text-gray-500">Cost</div>
          <div className="font-medium text-sm sm:text-base">{typeof cocktail.cost === "number" ? `$${cocktail.cost.toFixed(2)}` : "-"}</div>
        </div>

        <div className="p-2 sm:p-3 rounded-lg bg-gray-50 col-span-2 sm:col-span-1">
          <div className="text-xs sm:text-sm text-gray-500 mb-0.5 sm:mb-1">Alcoholic</div>
          <div className="flex items-center">
            {cocktail.isAlcoholic ? (
              <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-emerald-700">
                <FaGlassWhiskey className="text-emerald-600" size={12} />
                <span>Yes</span>
              </span>
            ) : (
              <span className="inline-flex items-center text-xs sm:text-sm font-medium text-gray-600">
                No
              </span>
            )}
          </div>
        </div>
      </div>

      {cocktail.cretedAt && (
        <div className="text-xs sm:text-sm text-gray-500 mt-2 sm:mt-3">
          Added: {new Date(cocktail.cretedAt).toLocaleDateString()}
        </div>
      )}
    </div>
  );
};

export default CocktailGridItem;