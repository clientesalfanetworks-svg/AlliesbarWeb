import React, { useState } from "react";
import { FaFilter, FaSortAmountUpAlt } from "react-icons/fa";
import Search from "../ui/Search";

interface BottleLabelSearchProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  categoryFilter?: string | undefined;
  setCategoryFilter: (category?: string) => void;
  categories: string[];
  sortOption?: string | undefined;
  setSortOption: (option?: string) => void;
}

const BottleLabelSearch: React.FC<BottleLabelSearchProps> = ({
  searchTerm,
  setSearchTerm,
  categoryFilter,
  setCategoryFilter,
  categories,
  sortOption,
  setSortOption,
}) => {
  const [showFilters, setShowFilters] = useState(false);

  const handleSortChange = (field: string) => {
    // toggle: si ya está seleccionado lo quita, si no lo selecciona
    if (sortOption === field) {
      setSortOption(undefined);
    } else {
      setSortOption(field);
    }
  };

  return (
    <div className="space-y-4">
      {/* Main search bar */}
      <Search
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="Search by name, brand, barcode..."
      />

      {/* Filter and sort buttons */}
      <div className="flex flex-wrap gap-2 justify-between">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium bg-gray-100 hover:bg-gray-200 rounded-lg"
        >
          <FaFilter className="text-gray-600" />
          <span>{showFilters ? "Hide filters" : "Show filters"}</span>
        </button>

        <div className="flex flex-wrap gap-2">
          <div className="text-sm text-gray-500 self-center mr-1">Sort by:</div>
          {[
            { field: "name", label: "Name" },
            { field: "brand", label: "Brand" },
            { field: "price", label: "Price" },
            { field: "category", label: "Category" },
          ].map((option) => (
            <button
              key={option.field}
              onClick={() => handleSortChange(option.field)}
              className={`flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-lg ${
                sortOption === option.field
                  ? "bg-accent text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              <span>{option.label}</span>
              {sortOption === option.field && <FaSortAmountUpAlt />}
            </button>
          ))}
        </div>
      </div>

      {/* Additional filters (expandable) */}
      {showFilters && (
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 mt-2">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Category filter */}
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-900">
                Category
              </label>
              <select
                className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
                value={categoryFilter || ""}
                onChange={(e) =>
                  setCategoryFilter(e.target.value ? e.target.value : undefined)
                }
              >
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BottleLabelSearch;