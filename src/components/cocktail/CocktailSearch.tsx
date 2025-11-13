import React from "react";
import { FaSearch } from "react-icons/fa";
import {
  CategoryCocktailMenu,
  CategoryCocktailMenuOptions,
} from "@/core/models/cocktail";

interface CocktailSearchProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  categoryFilter: CategoryCocktailMenu | "";
  setCategoryFilter: (c: CategoryCocktailMenu | "") => void;
  isAlcoholicFilter: boolean | "";
  setIsAlcoholicFilter: (v: boolean | "") => void;
  priceRange: { min?: number; max?: number };
  setPriceRange: (r: { min?: number; max?: number }) => void;
  sortOption: string;
  setSortOption: (opt: string) => void;
}

const CocktailSearch: React.FC<CocktailSearchProps> = ({
  searchTerm,
  setSearchTerm,
  categoryFilter,
  setCategoryFilter,
  isAlcoholicFilter,
  setIsAlcoholicFilter,
  priceRange,
  setPriceRange,
}) => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
        {/* Search (span 3) */}
        <div className="md:col-span-3 flex flex-col">
          <label className="text-xs text-gray-500 mb-1">Search</label>
          <div className="relative">
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search cocktails..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-navy-700 focus:border-navy-700"
            />
          </div>
        </div>

        {/* Category filter (span 1) */}
        <div className="md:col-span-1 flex flex-col">
          <label className="text-xs text-gray-500 mb-1">Category</label>
          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter((e.target.value as CategoryCocktailMenu) || "")
            }
            className="w-full p-2 rounded-lg border border-gray-300 focus:ring-navy-700 focus:border-navy-700"
          >
            <option value="">All Categories</option>
            {Object.entries(CategoryCocktailMenuOptions).map(
              ([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              )
            )}
          </select>
        </div>

        {/* Is Alcoholic filter (span 1) */}
        <div className="md:col-span-1 flex flex-col">
          <label className="text-xs text-gray-500 mb-1">Alcoholic</label>
          <select
            value={isAlcoholicFilter === "" ? "" : String(isAlcoholicFilter)}
            onChange={(e) => {
              const v = e.target.value;
              if (v === "") setIsAlcoholicFilter("");
              else setIsAlcoholicFilter(v === "true");
            }}
            className="w-full p-2 rounded-lg border border-gray-300 focus:ring-navy-700 focus:border-navy-700"
          >
            <option value="">All</option>
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </div>

        {/* Price min (span 1) */}
        <div className="md:col-span-1 flex flex-col">
          <label className="text-xs text-gray-500 mb-1">Price Min</label>
          <input
            type="number"
            min={0}
            step="0.01"
            value={priceRange.min ?? ""}
            onChange={(e) =>
              setPriceRange({
                ...priceRange,
                min:
                  e.target.value === ""
                    ? undefined
                    : parseFloat(e.target.value),
              })
            }
            className="w-full p-2 rounded-lg border border-gray-300 focus:ring-navy-700 focus:border-navy-700"
          />
        </div>

        {/* Price max (span 1) */}
        <div className="md:col-span-1 flex flex-col">
          <label className="text-xs text-gray-500 mb-1">Price Max</label>
          <input
            type="number"
            min={0}
            step="0.01"
            value={priceRange.max ?? ""}
            onChange={(e) =>
              setPriceRange({
                ...priceRange,
                max:
                  e.target.value === ""
                    ? undefined
                    : parseFloat(e.target.value),
              })
            }
            className="w-full p-2 rounded-lg border border-gray-300 focus:ring-navy-700 focus:border-navy-700"
          />
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div>
          <button
            onClick={() => {
              setSearchTerm("");
              setCategoryFilter("");
              setIsAlcoholicFilter("");
              setPriceRange({});
            }}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 text-gray-600"
          >
            Clear Filters
          </button>
        </div>

        <div />
      </div>
    </div>
  );
};
export default CocktailSearch;
