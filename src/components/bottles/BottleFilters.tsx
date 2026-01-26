import { useEffect, useState } from "react";
import { FaFilter, FaTimes } from "react-icons/fa";
import Search from "../ui/Search";
import type { FilterClientBottle, CategoryBottleClient, ColorClient } from "@/core/models/bottle";
import { bottleTypeCategories, bottleCategories, bottleColors } from "@/core/models/bottle";

interface BottleFiltersProps {
  initialFilters?: Partial<FilterClientBottle>;
  onApply: (filters: Partial<FilterClientBottle>) => void;
  onReset?: () => void;
}

export default function BottleFilters({ initialFilters, onApply, onReset }: BottleFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [search, setSearch] = useState<string>(initialFilters?.search ?? "");
  const [brand, setBrand] = useState<string>(initialFilters?.brand ?? "");
  const [type, setType] = useState<string | undefined>(initialFilters?.type ?? "");
  const [category, setCategory] = useState<string | undefined>(initialFilters?.category ?? "");
  const [color, setColor] = useState<string | undefined>(initialFilters?.color ?? "");

  useEffect(() => {
    setSearch(initialFilters?.search ?? "");
    setBrand(initialFilters?.brand ?? "");
    setType(initialFilters?.type ?? "");
    setCategory(initialFilters?.category ?? "");
    setColor(initialFilters?.color ?? "");
  }, [initialFilters]);

  const apply = () => {
    const payload: Partial<FilterClientBottle> = {};
    if (search.trim()) payload.search = search.trim();
    if (brand.trim()) payload.brand = brand.trim();
    if (type) payload.category = (type as CategoryBottleClient) || undefined;
    if (category) payload.category = (category as CategoryBottleClient) || undefined;
    if (color) payload.color = (color as ColorClient) || undefined;
    onApply(payload);
  };

  const reset = () => {
    setSearch("");
    setBrand("");
    setType("");
    setCategory("");
    setColor("");
    onReset && onReset();
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-gray-100">
      <div className="flex flex-col lg:flex-row gap-4 items-center">
        <Search
          value={search}
          onChange={(v) => setSearch(v)}
          placeholder="Search by name, brand or barcode..."
        />

        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setShowAdvanced((s) => !s)}
            className={`flex items-center px-4 py-3 rounded-lg font-medium transition-all ${
              showAdvanced ? "bg-accent text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            <FaFilter className="mr-2" />
            Filters
          </button>

          <button
            onClick={apply}
            className="flex items-center px-4 py-3 bg-accent text-white rounded-lg hover:opacity-95 transition"
          >
            Apply
          </button>

          <button
            onClick={reset}
            className="flex items-center px-4 py-3 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
            title="Reset Filters"
          >
            <FaTimes className="mr-2" />
            Reset
          </button>
        </div>
      </div>

      {showAdvanced && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Brand */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Brand</label>
              <input
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg"
                placeholder="Brand"
              />
            </div>

            {/* Type */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg"
              >
                <option value="">All Types</option>
                {Object.entries(bottleTypeCategories).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg"
              >
                <option value="">All Categories</option>
                {Object.entries(bottleCategories).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            {/* Color */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Color</label>
              <select
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg"
              >
                <option value="">Any Color</option>
                {Object.entries(bottleColors).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}