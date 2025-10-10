import React, { useState } from "react";
import { FaFilter, FaTimes } from "react-icons/fa";
import { TbBottleFilled } from "react-icons/tb";

export interface FilterConfig {
  key: string;
  type: "input" | "select" | "date" | "daterange" | "toggle" | "levelIndicator";
  label: string;
  placeholder?: string;
  options?: { value: string | number; label: string }[];
  icon?: React.ReactNode;
  width?: string;
  validation?: (value: any) => boolean;
  transform?: (value: any) => any;
  defaultValue?: any;
  description?: string;
  levelColor?: string; 
  levelIcon?: React.ReactNode; 
}

export interface HeaderFiltersProps<T = Record<string, any>> {
  filters: T;
  onFiltersChange: (filters: Partial<T>) => void;
  onApplyFilters?: () => void;
  onReset?: () => void;
  filterConfigs: FilterConfig[];
  searchConfig?: {
    key: keyof T;
    placeholder?: string;
    icon?: React.ReactNode;
    width?: string;
  };
  sortConfig?: {
    key: keyof T;
    options: { value: string; label: string }[];
    defaultValue?: string;
    width?: string;
  };
  loading?: boolean;
  className?: string;
  showExpandedByDefault?: boolean;
  hideToggle?: boolean;
  applyOnChange?: boolean; // Si true, aplica filtros automáticamente sin botón
}

const HeaderFilters = <T extends Record<string, any>>({
  filters,
  onFiltersChange,
  onApplyFilters,
  onReset,
  filterConfigs,
  searchConfig,
  sortConfig,
  loading = false,
  className = "",
  showExpandedByDefault = false,
  hideToggle = false,
  applyOnChange = false,
}: HeaderFiltersProps<T>) => {
  const [filtersOpen, setFiltersOpen] = useState(showExpandedByDefault);

  const handleFilterChange = (key: string, value: any, config?: FilterConfig) => {
    // Preserve undefined (used to mean "not set") and avoid transforming/validating it.
    let processedValue = value;

    // Apply transformation only when value is not undefined
    if (value !== undefined && config?.transform) {
      processedValue = config.transform(value);
    }

    // Apply validation only when value is not undefined
    if (value !== undefined && config?.validation && !config.validation(processedValue)) {
      return;
    }

    const newFilters = { ...filters, [key]: processedValue };
    onFiltersChange(newFilters);

    // Auto-apply if enabled
    if (applyOnChange && onApplyFilters) {
      setTimeout(() => onApplyFilters(), 100);
    }
  };

  const hasActiveFilters = () => {
    return filterConfigs.some(config => {
      const value = filters[config.key];
      // Consideramos false como NO activo para evitar warnings y para tu lógica
      return value !== undefined && value !== "" && value !== null && value !== false;
    });
  };

  const getActiveFiltersCount = () => {
    return filterConfigs.filter(config => {
      const value = filters[config.key];
      return value !== undefined && value !== "" && value !== null && value !== false;
    }).length;
  };

  const renderFilterInput = (config: FilterConfig) => {
    // NO forzamos un booleano por defecto aquí; gestionamos por tipo en cada case
    const rawValue = filters[config.key];
    const inputId = `filter-${config.key}`;

    switch (config.type) {
      case "input": {
        const value = (typeof rawValue === "string" || typeof rawValue === "number") ? String(rawValue) : "";
        return (
          <div className={`flex flex-col ${config.width || ""}`}>
            <label htmlFor={inputId} className="text-sm font-medium text-gray-700 mb-1">
              {config.label}
            </label>
            <div className="relative">
              {config.icon && (
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  {config.icon}
                </span>
              )}
              <input
                id={inputId}
                type="text"
                value={value}
                placeholder={config.placeholder}
                onChange={(e) => handleFilterChange(config.key, e.target.value, config)}
                disabled={loading}
                className={`w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700
                  placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent
                  ${config.icon ? "pl-10" : "pl-3"}`}
              />
            </div>
          </div>
        );
      }

      case "select": {
        const value = (typeof rawValue === "string" || typeof rawValue === "number") ? String(rawValue) : "";
        return (
          <div className={`flex flex-col ${config.width || ""}`}>
            <label htmlFor={inputId} className="text-sm font-medium text-gray-700 mb-1">
              {config.label}
            </label>
            <select
              id={inputId}
              value={value}
              onChange={(e) => handleFilterChange(config.key, e.target.value, config)}
              disabled={loading}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
            >
              <option value="">{config.placeholder || `All ${config.label.toLowerCase()}`}</option>
              {config.options?.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        );
      }

      case "date": {
        const value = (typeof rawValue === "string") ? rawValue : "";
        return (
          <div className={`flex flex-col ${config.width || ""}`}>
            <label htmlFor={inputId} className="text-sm font-medium text-gray-700 mb-1">
              {config.label}
            </label>
            <div className="relative">
              {config.icon && (
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  {config.icon}
                </span>
              )}
              <input
                id={inputId}
                type="date"
                value={value}
                onChange={(e) => handleFilterChange(config.key, e.target.value, config)}
                disabled={loading}
                className={`w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700
                  focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent
                  ${config.icon ? "pl-10" : "pl-3"}`}
              />
            </div>
          </div>
        );
      }

      case "daterange": {
        const from = (rawValue && typeof rawValue.from === "string") ? rawValue.from : "";
        const to = (rawValue && typeof rawValue.to === "string") ? rawValue.to : "";
        return (
          <div className={`flex flex-col ${config.width || ""}`}>
            <label className="text-sm font-medium text-gray-700 mb-1">
              {config.label}
            </label>
            <div className="flex gap-2">
              <input
                type="date"
                value={from}
                onChange={(e) => handleFilterChange(config.key, { ...rawValue, from: e.target.value }, config)}
                disabled={loading}
                className="flex-1 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                placeholder="From"
              />
              <input
                type="date"
                value={to}
                onChange={(e) => handleFilterChange(config.key, { ...rawValue, to: e.target.value }, config)}
                disabled={loading}
                className="flex-1 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                placeholder="To"
              />
            </div>
          </div>
        );
      }

      case "toggle": {
        // Tratar undefined como false (no usar defaultValue aquí)
        const isActive = !!rawValue;
        return (
          <div className={`flex flex-col ${config.width || ""}`}>
            <label htmlFor={inputId} className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">{config.label}</span>
              <div className="relative inline-block w-12 align-middle select-none">
                <input
                  id={inputId}
                  type="checkbox"
                  checked={isActive}
                  // si está activo -> desactivar => enviar undefined
                  // si está inactivo -> activar => enviar true
                  onChange={() => handleFilterChange(config.key, isActive ? undefined : true, config)}
                  disabled={loading}
                  className="sr-only"
                />
                <div className={`block w-12 h-6 rounded-full transition-colors ${isActive ? 'bg-accent' : 'bg-gray-300'}`}></div>
                <div 
                  className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform transform ${isActive ? 'translate-x-6' : ''}`}
                ></div>
              </div>
            </label>
            {config.description && (
              <p className="text-xs text-gray-500 mt-1">{config.description}</p>
            )}
          </div>
        );
      }

      case "levelIndicator": {
        // Tratar undefined como false (no usar defaultValue aquí)
        const isActive = !!rawValue;
        const levelColors = {
          green: { bg: "bg-emerald-50", border: "border-emerald-200", fill: "bg-emerald-500", text: "text-emerald-700" },
          yellow: { bg: "bg-amber-50", border: "border-amber-200", fill: "bg-amber-500", text: "text-amber-700" },
          red: { bg: "bg-red-50", border: "border-red-200", fill: "bg-red-500", text: "text-red-700" },
          blue: { bg: "bg-blue-50", border: "border-blue-200", fill: "bg-blue-500", text: "text-blue-700" },
          default: { bg: "bg-gray-50", border: "border-gray-200", fill: "bg-gray-500", text: "text-gray-700" },
        };
        
        const levelColor = config.levelColor ? 
          (levelColors[config.levelColor as keyof typeof levelColors] || levelColors.default) : 
          levelColors.default;
        
        return (
          <div className={`flex flex-col ${config.width || "w-full"}`}>
            <button
              type="button"
              // si está activo -> desactivar => enviar undefined
              // si está inactivo -> activar => enviar true
              onClick={() => handleFilterChange(config.key, isActive ? undefined : true, config)}
              disabled={loading}
              className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all duration-200 ${
                isActive 
                  ? `${levelColor.bg} ${levelColor.border} shadow-sm`
                  : 'bg-white border-gray-200 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center">
                <div className={`
                  mr-3 h-9 w-9 rounded-lg flex items-center justify-center
                  ${isActive ? levelColor.fill : 'bg-gray-200'}
                  transition-colors duration-300
                `}>
                  {config.levelIcon ? (
                    <div className="text-white">{config.levelIcon}</div>
                  ) : (
                    <TbBottleFilled className="h-5 w-5 text-white" />
                  )}
                </div>
                <div className="flex flex-col">
                  <span className={`font-medium text-sm ${isActive ? levelColor.text : 'text-gray-700'}`}>
                    {config.label}
                  </span>
                  {config.description && (
                    <span className="text-xs text-gray-500">{config.description}</span>
                  )}
                </div>
              </div>
              
              <div className="flex items-center">
                <div className="mr-3 flex items-center">
                  <span className={`text-xs ${isActive ? levelColor.text : 'text-gray-500'}`}>
                    {isActive ? 'On' : 'Off'}
                  </span>
                </div>
                <div className="relative inline-block w-10 align-middle select-none">
                  <input
                    id={inputId}
                    type="checkbox"
                    checked={isActive}
                    onChange={() => handleFilterChange(config.key, isActive ? undefined : true, config)}
                    disabled={loading}
                    className="sr-only"
                  />
                  <div className={`block w-10 h-5 rounded-full transition-colors ${isActive ? levelColor.fill : 'bg-gray-300'}`}></div>
                  <div 
                    className={`absolute left-0.5 top-0.5 bg-white w-4 h-4 rounded-full transition-transform transform ${isActive ? 'translate-x-5' : ''}`}
                  ></div>
                </div>
              </div>
            </button>
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div className={`bg-white rounded-lg ${className}`}>
      <div className="flex flex-col lg:flex-row lg:items-center gap-4 w-full">
        {/* Search field - if configured */}
        {searchConfig && (
          <div className="relative flex-grow">
            <input
              type="text"
              placeholder={searchConfig.placeholder || "Search..."}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent"
              value={filters[searchConfig.key] ?? ""}
              onChange={(e) => handleFilterChange(searchConfig.key as string, e.target.value)}
            />
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              {searchConfig.icon}
            </div>
          </div>
        )}

        {/* Sort dropdown - if configured */}
        {sortConfig && (
          <div className={sortConfig.width || "lg:w-48"}>
            <select
              className="w-full py-2 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent"
              value={filters[sortConfig.key] ?? sortConfig.defaultValue ?? ""}
              onChange={(e) => handleFilterChange(sortConfig.key as string, e.target.value)}
              disabled={loading}
            >
              {sortConfig.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Filters toggle button - if not hidden and has filter configs */}
        {!hideToggle && filterConfigs.length > 0 && (
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${hasActiveFilters()
              ? "bg-accent text-white border-accent"
              : "border-gray-300 text-gray-700 hover:bg-gray-100"
              }`}
            disabled={loading}
          >
            <FaFilter />
            <span>Filters</span>
            {hasActiveFilters() && (
              <span className="bg-white text-accent rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                {getActiveFiltersCount()}
              </span>
            )}
          </button>
        )}

        {/* Reset button - only if filters are active and onReset is provided */}
        {hasActiveFilters() && onReset && (
          <button
            onClick={onReset}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
            disabled={loading}
          >
            <FaTimes />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Expanded filters */}
      {(filtersOpen || hideToggle) && filterConfigs.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-4 p-4 border-t border-gray-200">
          {filterConfigs.map((config) => (
            <div key={config.key}>
              {renderFilterInput(config)}
            </div>
          ))}
        </div>
      )}

      {/* Apply button - only if onApplyFilters is provided and not auto-applying */}
      {(filtersOpen || hideToggle) && onApplyFilters && !applyOnChange && filterConfigs.length > 0 && (
        <div className="flex justify-end mt-4 px-4 pb-4">
          <button
            onClick={onApplyFilters}
            className="bg-accent text-white px-4 py-2 rounded-lg hover:bg-accent-dark transition-colors"
            disabled={loading}
          >
            Apply Filters
          </button>
        </div>
      )}
    </div>
  );
};

export default HeaderFilters;