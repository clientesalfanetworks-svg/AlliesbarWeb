import React, { useRef, useEffect } from "react";
import { FaCocktail, FaClock, FaMoneyBillWave } from "react-icons/fa";
import type { Cocktail as CocktailModel } from "@/core/models/cocktail";
import { CategoryCocktailMenuOptions } from "@/core/models/cocktail";
import ImageView from "../ui/ImageView";

interface CocktailDetailProps {
  isOpen: boolean;
  onClose: () => void;
  cocktail: CocktailModel | null;
  onEdit?: (cocktail: CocktailModel) => void;
}

const formatDateDisplay = (d?: string | null) => {
  if (!d) return "";
  const dateOnly = d.includes("T") ? d.split("T")[0] : d;
  const dt = new Date(dateOnly);
  if (isNaN(dt.getTime())) return dateOnly;
  return dt.toLocaleDateString();
};

const CocktailDetail: React.FC<CocktailDetailProps> = ({
  isOpen,
  onClose,
  cocktail,
}) => {
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen && contentRef.current) {
      contentRef.current.scrollTop = 0;
    }
  }, [isOpen]);

  if (!isOpen || !cocktail) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 flex items-center justify-center p-4">
      <div
        ref={contentRef}
        className="bg-white rounded-xl shadow-2xl w-full max-w-4xl transform transition-all animate-fadeIn flex flex-col max-h-[90vh] overflow-hidden border border-gray-100"
      >
        {/* Header (estilo original) */}
        <div className="bg-navy-700 text-white px-6 py-4 rounded-t-lg flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/10 rounded-lg flex items-center justify-center">
              <FaCocktail className="text-2xl text-amber-300" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Cocktail Details</h3>
              <p className="text-sm text-white/90">ID: {cocktail.id}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors text-sm text-white"
              aria-label="Close"
            >
              Close
            </button>
            {/* boton Edit removido a petición */}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Main column */}
            <div className="md:col-span-2">
              <div className="flex items-start gap-6">
                {cocktail.photo ? (
                  <ImageView
                    src={cocktail.photo}
                    alt={cocktail.name}
                    className="w-36 h-36 object-cover rounded-lg shadow-md border border-gray-100"
                  />
                ) : (
                  <div className="w-36 h-36 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400 border border-gray-100">
                    <FaCocktail className="text-3xl text-amber-300" />
                  </div>
                )}

                {/* aseguro que el contenedor flex pueda reducirse y permitir truncado */}
                <div className="flex-1 min-w-0">
                  <h2 className="text-2xl font-bold mb-1 text-gray-800 truncate">{cocktail.name}</h2>

                  <div className="flex items-center gap-3 mb-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-navy-50 text-navy-700 border border-navy-100">
                      {CategoryCocktailMenuOptions[cocktail.category as string] || cocktail.category}
                    </span>

                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        cocktail.status === "ACTIVE"
                          ? "bg-green-100 text-green-800 border border-green-200"
                          : "bg-gray-100 text-gray-700 border border-gray-200"
                      }`}
                    >
                      {cocktail.status ?? "UNKNOWN"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm flex items-center gap-3 min-w-0">
                      <div className="p-2 bg-amber-50 rounded-md">
                        <FaMoneyBillWave className="text-amber-500" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs text-gray-500">Price</div>
                        <div className="font-semibold text-gray-800 truncate">${cocktail.price_sale !== undefined && cocktail.price_sale !== null ? cocktail.price_sale.toFixed(2) : "-"}</div>
                      </div>
                    </div>

                    <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm flex items-center gap-3 min-w-0">
                      <div className="p-2 bg-green-50 rounded-md">
                        <FaMoneyBillWave className="text-green-600" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs text-gray-500">Cost</div>
                        <div className="font-semibold text-gray-800 truncate">${cocktail.cost !== undefined && cocktail.cost !== null ? cocktail.cost.toFixed(2) : "-"}</div>
                      </div>
                    </div>

                    <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm flex items-center gap-3 min-w-0">
                      <div className="p-2 bg-indigo-50 rounded-md">
                        <FaCocktail className="text-indigo-600" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs text-gray-500">Alcoholic</div>
                        <div className="font-semibold text-gray-800 truncate">{cocktail.isAlcoholic ? "Yes" : "No"}</div>
                      </div>
                    </div>
                  </div>

                  {(cocktail.cretedAt || cocktail.updatedAt) && (
                    <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-100">
                      <h3 className="font-medium text-gray-700 mb-2">Timestamps</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-600">
                        {cocktail.cretedAt && (
                          <div className="flex items-center gap-2">
                            <FaClock className="text-gray-400" />
                            <div>
                              <div className="text-xs text-gray-500">Created</div>
                              <div className="font-medium">{formatDateDisplay(cocktail.cretedAt)}</div>
                            </div>
                          </div>
                        )}
                        {cocktail.updatedAt && (
                          <div className="flex items-center gap-2">
                            <FaClock className="text-gray-400" />
                            <div>
                              <div className="text-xs text-gray-500">Last Updated</div>
                              <div className="font-medium">{formatDateDisplay(cocktail.updatedAt)}</div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <aside className="bg-gray-50 p-4 rounded-lg shadow-sm border border-gray-100">
              <h3 className="font-medium text-gray-700 mb-4">Cocktail Information</h3>

              <div className="space-y-4 text-sm text-gray-700">
                <div className="flex justify-between items-center gap-2">
                  <div className="text-gray-500">ID</div>
                  <div className="font-medium min-w-0 text-right truncate">{cocktail.id}</div>
                </div>

                <div className="flex justify-between items-center gap-2">
                  <div className="text-gray-500">Name</div>
                  <div className="font-medium min-w-0 text-right truncate">{cocktail.name}</div>
                </div>

                <div className="flex justify-between items-center gap-2">
                  <div className="text-gray-500">Category</div>
                  <div className="font-medium min-w-0 text-right truncate">{CategoryCocktailMenuOptions[cocktail.category as string] || cocktail.category}</div>
                </div>

                <div className="flex justify-between items-center gap-2">
                  <div className="text-gray-500">Status</div>
                  <div className="font-medium min-w-0 text-right truncate">{cocktail.status ?? "-"}</div>
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <FaClock className="text-gray-400" />
                  <span className="min-w-0 truncate">
                    {cocktail.cretedAt ? formatDateDisplay(cocktail.cretedAt) : "-"}
                  </span>
                </div>
              </div>
            </aside>
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t flex justify-end gap-3 bg-white">
          <button
            type="button"
            className="inline-flex justify-center rounded-md border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none transition-colors"
            onClick={onClose}
          >
            Close
          </button>
          {/* Edit button removed from footer también */}
        </div>
      </div>
    </div>
  );
};

export default CocktailDetail;
