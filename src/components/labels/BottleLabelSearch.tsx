import React, { useState } from 'react';
import { FaSearch, FaFilter, FaSortAmountDown, FaSortAmountUpAlt } from 'react-icons/fa';
import type { SortOption, SortField } from '@/hooks/useBottleLabelManager';

interface BottleLabelSearchProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  categoryFilter: string;
  setCategoryFilter: (category: string) => void;
  categories: string[];
  sortOption: SortOption;
  setSortOption: (option: SortOption) => void;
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
  
  // Handle sort change
  const handleSortChange = (field: SortField) => {
    if (sortOption.field === field) {
      // If we're already sorting by this field, change the direction
      setSortOption({
        field,
        direction: sortOption.direction === 'asc' ? 'desc' : 'asc'
      });
    } else {
      // If it's a new field, sort ascending by default
      setSortOption({
        field,
        direction: 'asc'
      });
    }
  };
  
  return (
    <div className="space-y-4">
      {/* Main search bar */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <FaSearch className="w-4 h-4 text-gray-500" />
        </div>
        <input
          type="text"
          className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full pl-10 p-2.5"
          placeholder="Search by name, brand, barcode..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      
      {/* Filter and sort buttons */}
      <div className="flex flex-wrap gap-2 justify-between">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium bg-gray-100 hover:bg-gray-200 rounded-lg"
        >
          <FaFilter className="text-gray-600" />
          <span>{showFilters ? 'Hide filters' : 'Show filters'}</span>
        </button>
        
        <div className="flex flex-wrap gap-2">
          <div className="text-sm text-gray-500 self-center mr-1">Sort by:</div>
          {[
            { field: 'name' as SortField, label: 'Name' },
            { field: 'brand' as SortField, label: 'Brand' },
            { field: 'price' as SortField, label: 'Price' },
            { field: 'category' as SortField, label: 'Category' },
          ].map((option) => (
            <button
              key={option.field}
              onClick={() => handleSortChange(option.field)}
              className={`flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-lg ${
                sortOption.field === option.field 
                  ? 'bg-accent text-white' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <span>{option.label}</span>
              {sortOption.field === option.field && (
                sortOption.direction === 'asc' 
                  ? <FaSortAmountUpAlt /> 
                  : <FaSortAmountDown />
              )}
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
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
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