import { useState, useEffect, useRef, useCallback } from "react";

// Types and Interfaces
export interface FilterOption {
  id: string;
  label: string;
  value: string;
  count?: number;
  disabled?: boolean;
}

export interface FilterProps {
  selectedFilters: string[];
  onFiltersChange: (filters: string[]) => void;
  buttonText?: string;
  className?: string;
  disabled?: boolean;
  showClearAll?: boolean;
  maxDropdownHeight?: string;
  type?: "checkbox" | "radio" | "select";
  options: FilterOption[];
  searchable?: boolean;
  maxHeight?: string;
}

const Filter: React.FC<FilterProps> = ({
  selectedFilters,
  onFiltersChange,
  buttonText = "Filtrar",
  className = "",
  disabled = false,
  showClearAll = true,
  maxDropdownHeight = "400px",
  type = "checkbox",
  searchable = true,
  maxHeight = "100rem",
  options,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        buttonRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close dropdown on escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      return () => document.removeEventListener("keydown", handleEscape);
    }
  }, [isOpen]);

  // Handle filter selection
  const handleFilterSelect = useCallback(
    (optionValue: string, type: string = "checkbox") => {
      let currentFilters = [...selectedFilters];

      if (type === "radio") {
        // For radio buttons, replace the entire array
        currentFilters = [...currentFilters, optionValue];
      } else {
        // For checkboxes, toggle the value
        const index = currentFilters.indexOf(optionValue);
        if (index > -1) {
          currentFilters = currentFilters.filter((v) => v !== optionValue);
        } else {
          currentFilters = [...currentFilters, optionValue];
        }
      }

      onFiltersChange(currentFilters);
    },
    [selectedFilters, onFiltersChange],
  );

  // Clear all filters
  const handleClearAll = useCallback(() => {
    onFiltersChange([]);
    setSearchTerm("");
  }, [onFiltersChange]);

  // Handle search within category
  const handleSearch = useCallback((term: string) => {
    setSearchTerm(term);
  }, []);

  // Filter options based on search term
  const getFilteredOptions = useCallback(
    (options: FilterOption[]) => {
      const searchTermFmt = searchTerm?.toLowerCase() || "";
      if (!searchTerm) return options;

      return options.filter((option: FilterOption) =>
        option.label.toLowerCase().includes(searchTermFmt),
      );
    },
    [searchTerm],
  );

  return (
    <div className={`relative inline-block ${className}`}>
      {/* Filter Button */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium rounded-lg
          transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2
          ${
            disabled
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
              : "bg-accent text-light hover:bg-accent-dark focus:ring-accent border-accent"
          }
          ${isOpen ? "bg-accent-dark" : ""}
        `}
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <svg
          className="w-4 h-4 mr-2"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
          />
        </svg>
        {buttonText}

        <svg
          className={`w-4 h-4 ml-2 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div
          ref={dropdownRef}
          className={`
             absolute top-full mt-2 z-50  left-1/2 transform -translate-x-1/2
            w-80 bg-light border border-secondary rounded-lg shadow-lg overflow-hidden
          `}
          style={{ maxHeight: maxDropdownHeight }}
          role="menu"
          aria-orientation="vertical"
        >
          {/* Header */}
          <div className="p-4 border-b border-secondary bg-primary-gradient">
            <div className="flex items-center justify-between">
              {showClearAll && (
                <button
                  onClick={handleClearAll}
                  className="text-xs text-accent hover:text-accent-dark transition-colors duration-200"
                  aria-label="Clear All Filters"
                >
                  Clear All
                </button>
              )}
            </div>
          </div>

          {/* Option */}
          <div className="max-h-96 overflow-y-auto">
            {/* Category Header */}
            <div className="p-3 bg-navy-50">
              {/* Search within category */}
              {searchable && (
                <div className="mt-2">
                  <input
                    type="text"
                    placeholder={`Search...`}
                    value={searchTerm}
                    onChange={(e) => handleSearch(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm border border-secondary rounded focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
                  />
                </div>
              )}
            </div>
            <div className="border-b border-secondary last:border-b-0">
              {/* Options */}
              <div
                className="p-3 space-y-2"
                style={{
                  maxHeight: maxHeight || "200px",
                  overflowY: "auto",
                }}
              >
                {options.length === 0 ? (
                  <p className="text-sm text-secondary italic">
                    No se encontraron opciones
                  </p>
                ) : (
                  getFilteredOptions(options).map((option) => {
                    const isSelected = selectedFilters.includes(option.value);
                    const inputId = `filter-${option.id}`;

                    return (
                      <label
                        key={option.id}
                        htmlFor={inputId}
                        className={`
                              flex items-center p-2 rounded cursor-pointer transition-colors duration-200
                              ${
                                option.disabled
                                  ? "opacity-50 cursor-not-allowed"
                                  : "hover:bg-navy-50"
                              }
                              ${isSelected ? "bg-accent/10" : ""}
                            `}
                      >
                        <input
                          id={inputId}
                          type={type === "radio" ? "radio" : "checkbox"}
                          name={type === "radio" ? option.id : undefined}
                          checked={isSelected}
                          disabled={option.disabled}
                          onChange={() =>
                            handleFilterSelect(option.value, type)
                          }
                          className="w-4 h-4 text-accent bg-light border-secondary rounded focus:ring-accent focus:ring-2 transition-colors duration-200"
                        />
                        <span className="ml-2 text-sm text-navy-900 flex-1">
                          {option.label}
                          {typeof option.count === "number" && (
                            <span className="ml-1 text-xs text-secondary">
                              ({option.count})
                            </span>
                          )}
                        </span>
                      </label>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Filter;
