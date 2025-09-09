import React, { useState, useMemo } from "react";
import {
  FaChevronLeft,
  FaChevronRight,
  FaEye,
} from "react-icons/fa";
import { FaWineBottle } from "react-icons/fa";
import { MdLiquor, MdCalendarToday, MdAccessTime } from "react-icons/md";
import Loader from "@/components/ui/Loader";
import ViewMode from "../viewMode";
import ImageView from "../ImageView";
import { IoMdEye } from "react-icons/io";
import Tooltip from "../Tooltip";
import type { IconType } from "react-icons";

export interface Pagination {
  totalItems: number;
  itemsPerPage: number;
  currentPage: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface Column {
  key: string;
  title: string;
  render?: (item: any) => React.ReactNode;
  sortable?: boolean;
  width?: string;
  className?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column[];
  pagination?: Pagination;
  loading?: boolean;
  error?: string;
  onPageChange?: (page: number) => void;
  renderGridItem?: (item: T) => React.ReactNode;
  onRowClick?: (item: T) => void;
  emptyStateMessage?: string;
  searchPlaceholder?: string;
  actionColumn?: boolean;
  initialViewMode?: "grid" | "list";
  viewMode?: "grid" | "list";
  onViewModeChange?: (mode: "grid" | "list") => void;
  showViewToggle?: boolean;
  summaryData?: {
    title: string;
    value: string | number;
    color?: string;
  }[];
  actions?: {
    label: string;
    onClick: (item: T) => void;
    icon: IconType;
  }[];
  // NEW: allow callers to disable DataTable's default "view" button (keeps default true)
  showDefaultViewButton?: boolean;
}

export const DataTable = <T extends Record<string, any>>({
  data,
  columns,
  pagination,
  loading = false,
  error,
  onPageChange,
  renderGridItem,
  onRowClick,
  emptyStateMessage = "No items found",
  actionColumn = true,
  initialViewMode = "list",
  viewMode: controlledViewMode,
  onViewModeChange,
  showViewToggle = true,
  summaryData,
  actions = [],
  showDefaultViewButton = true, // default true => backward compatible
}: DataTableProps<T>) => {
  const isControlled = controlledViewMode !== undefined;
  const [internalViewMode, setInternalViewMode] = useState(initialViewMode);
  const [searchTerm, setSearchTerm] = useState("");

  const effectiveViewMode = isControlled ? controlledViewMode : internalViewMode;

  const handleViewModeChange = (newMode: "grid" | "list") => {
    if (!isControlled) {
      setInternalViewMode(newMode);
    }
    if (onViewModeChange) {
      onViewModeChange(newMode);
    }
  };

  // Filter data based on search term
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return data;

    return data.filter((item) => {
      // Search through all keys that are strings
      return Object.keys(item).some((key) => {
        const value = item[key];
        if (typeof value === "string") {
          return value.toLowerCase().includes(searchTerm.toLowerCase());
        }
        if (typeof value === "object" && value !== null) {
          // Search in nested objects (like bottle, station)
          return Object.keys(value).some((nestedKey) => {
            const nestedValue = value[nestedKey];
            return (
              typeof nestedValue === "string" &&
              nestedValue.toLowerCase().includes(searchTerm.toLowerCase())
            );
          });
        }
        return false;
      });
    });
  }, [data, searchTerm]);

  const renderGridView = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-6">
      {renderGridItem
        ? filteredData.map((item) => renderGridItem(item))
        : // Default grid item rendering if custom renderer not provided
        filteredData.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => onRowClick && onRowClick(item)}
          >
            <div className={`py-2 px-4 ${getStatusClass(item.status)}`}>
              <div className="flex justify-between items-center">
                <span className="font-medium text-sm">
                  {getStatusLabel(item.status)}
                </span>
                <span className="text-xs">#{item.id}</span>
              </div>
            </div>

            <div className="flex p-4 border-b">
              <div className="w-1/3 flex justify-center items-center">
                <div className="h-24 w-24 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                  {item.photo || (item.bottle && item.bottle.photo) ? (
                    <ImageView
                      src={item.bottle && item.bottle.photo}
                      alt="Image of bottle"
                    />
                  ) : (
                    <FaWineBottle className="text-gray-400 text-3xl" />
                  )}
                </div>
              </div>
              <div className="w-2/3 pl-3">
                <h3 className="font-bold text-lg text-gray-800 line-clamp-1">
                  {item.name ||
                    (item.bottle && item.bottle.name) ||
                    "Unnamed Item"}
                </h3>
                <p className="text-sm text-gray-600">
                  {item.brand || (item.bottle && item.bottle.brand) || ""}
                </p>

                {item.bottle && item.bottle.milliliters && (
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <div className="flex items-center">
                      <MdLiquor className="text-accent mr-1" />
                      <span className="text-sm">
                        {item.bottle.milliliters}ml
                      </span>
                    </div>
                    {item.remainingML !== undefined && (
                      <div className="flex items-center">
                        <MdLiquor className="text-green-600 mr-1" />
                        <span className="text-sm">{item.remainingML}ml</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4">
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                {item.salePrice !== undefined && (
                  <div>
                    <p className="text-gray-500 text-xs">Sale Price</p>
                    <p className="font-semibold">
                      ${item.salePrice || item.sale_price || "N/A"}
                    </p>
                  </div>
                )}
                {(item.currentCost !== undefined ||
                  item.current_cost !== undefined) && (
                    <div>
                      <p className="text-gray-500 text-xs">Current Cost</p>
                      <p className="font-semibold">
                        ${item.currentCost || item.current_cost || "N/A"}
                      </p>
                    </div>
                  )}
                {(item.dischargeDate !== undefined ||
                  item.discharge_date !== undefined) && (
                    <div className="flex items-center">
                      <MdCalendarToday className="text-gray-500 mr-1" />
                      <span>
                        {formatDate(
                          item.dischargeDate || item.discharge_date,
                        ) || "N/A"}
                      </span>
                    </div>
                  )}
                {(item.dischargeTime !== undefined ||
                  item.discharge_time !== undefined) && (
                    <div className="flex items-center">
                      <MdAccessTime className="text-gray-500 mr-1" />
                      <span>
                        {item.dischargeTime || item.discharge_time || "N/A"}
                      </span>
                    </div>
                  )}
              </div>

              {/* Action buttons */}
              <div className="mt-4 flex justify-end">
                {showDefaultViewButton && onRowClick && (
                  <button
                    className="flex items-center space-x-1 bg-accent hover:bg-accent-dark text-white rounded-lg px-3 py-2 text-sm transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRowClick && onRowClick(item);
                    }}
                    aria-label="View details"
                  >
                    <FaEye />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
    </div>
  );

  const renderListView = () => (
    <div className="mt-6 bg-white shadow-md rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${column.className || ""}`}
                  style={column.width ? { width: column.width } : {}}
                >
                  {column.title}
                </th>
              ))}
              {actionColumn && (
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (actionColumn ? 1 : 0)}
                  className="px-4 py-8 text-center text-gray-500"
                >
                  {emptyStateMessage}
                </td>
              </tr>
            ) : (
              filteredData.map((item) => (
                <tr
                  key={item.id}
                  className={`hover:bg-gray-50 ${onRowClick ? "cursor-pointer" : ""}`}
                  onClick={() => onRowClick && onRowClick(item)}
                >
                  {columns.map((column) => (
                    <td
                      key={`${item.id}-${column.key}`}
                      className="px-4 py-4 whitespace-nowrap"
                    >
                      {column.render
                        ? column.render(item)
                        : renderCellValue(item, column.key)}
                    </td>
                  ))}
                  {actionColumn && (
                    <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium flex items-center justify-end space-x-2">
                      {(() => {
                        const providedActions = actions || [];
                        // detect if caller already provided a "view" action (by label or icon)
                        const hasViewAction = providedActions.some(a =>
                          (a.label && a.label.toLowerCase().includes("view")) || a.icon === IoMdEye
                        );

                        const defaultView = showDefaultViewButton && onRowClick
                          ? [{ label: "View Details", onClick: (it: any) => onRowClick && onRowClick(it), icon: IoMdEye }]
                          : [];

                        const effectiveActions = hasViewAction ? providedActions : [...defaultView, ...providedActions];

                        return effectiveActions.map((action, index) => (
                          <Tooltip key={index} text={action.label}>
                            <button
                              className="text-accent hover:text-accent-dark hover:cursor-pointer"
                              onClick={(e) => {
                                e.stopPropagation();
                                action.onClick(item);
                              }}
                            >
                              <action.icon className="text-xl" aria-label={action.label} />
                            </button>
                          </Tooltip>
                        ));
                      })()}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderPagination = () => {
    if (!pagination || pagination.totalPages <= 1) return null;

    // Mostrar máximo 5 páginas alrededor de la página actual
    const maxPageButtons = 5;
    const currentPage = pagination.currentPage;
    const totalPages = pagination.totalPages;
    
    // Calcular el rango de páginas a mostrar
    let startPage = Math.max(1, currentPage - Math.floor(maxPageButtons / 2));
    let endPage = Math.min(totalPages, startPage + maxPageButtons - 1);
    
    // Ajustar si estamos cerca del final
    if (endPage - startPage + 1 < maxPageButtons) {
      startPage = Math.max(1, endPage - maxPageButtons + 1);
    }
    
    // Crear array de páginas a mostrar
    const pages = [];
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return (
      <div className="flex items-center justify-between px-4 py-3 bg-white border-t border-gray-200 mt-4 rounded-b-lg">
        <div className="flex-1 flex justify-between sm:hidden">
          <button
            onClick={() => onPageChange && onPageChange(pagination.currentPage - 1)}
            disabled={!pagination.hasPreviousPage}
            className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
              pagination.hasPreviousPage
                ? "bg-white text-gray-700 hover:bg-gray-50"
                : "bg-gray-100 text-gray-400 cursor-not-allowed"
            }`}
          >
            Previous
          </button>
          <button
            onClick={() => onPageChange && onPageChange(pagination.currentPage + 1)}
            disabled={!pagination.hasNextPage}
            className={`ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
              pagination.hasNextPage
                ? "bg-white text-gray-700 hover:bg-gray-50"
                : "bg-gray-100 text-gray-400 cursor-not-allowed"
            }`}
          >
            Next
          </button>
        </div>
        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-gray-700">
              Showing{" "}
              <span className="font-medium">
                {(pagination.currentPage - 1) * pagination.itemsPerPage + 1}
              </span>{" "}
              to{" "}
              <span className="font-medium">
                {Math.min(
                  pagination.currentPage * pagination.itemsPerPage,
                  pagination.totalItems,
                )}
              </span>{" "}
              of <span className="font-medium">{pagination.totalItems}</span>{" "}
              results
            </p>
          </div>
          <div>
            <nav
              className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px"
              aria-label="Pagination"
            >
              {/* Botón Primera Página */}
              {startPage > 1 && (
                <button
                  onClick={() => onPageChange && onPageChange(1)}
                  className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                >
                  <span className="sr-only">First Page</span>
                  1
                </button>
              )}
              
              {/* Elipsis si no estamos cerca de la primera página */}
              {startPage > 2 && (
                <span className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                  ...
                </span>
              )}

              {/* Botón Previous */}
              <button
                onClick={() => onPageChange && onPageChange(pagination.currentPage - 1)}
                disabled={!pagination.hasPreviousPage}
                className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 text-sm font-medium ${
                  pagination.hasPreviousPage
                    ? "bg-white text-gray-500 hover:bg-gray-50"
                    : "bg-gray-100 text-gray-400 cursor-not-allowed"
                }`}
              >
                <span className="sr-only">Previous</span>
                <FaChevronLeft className="h-4 w-4" />
              </button>

              {/* Páginas numeradas (limitadas) */}
              {pages.map((page) => (
                <button
                  key={page}
                  onClick={() => onPageChange && onPageChange(page)}
                  className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                    page === pagination.currentPage
                      ? "z-10 bg-accent text-white border-accent"
                      : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                  }`}
                >
                  {page}
                </button>
              ))}

              {/* Botón Next */}
              <button
                onClick={() => onPageChange && onPageChange(pagination.currentPage + 1)}
                disabled={!pagination.hasNextPage}
                className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 text-sm font-medium ${
                  pagination.hasNextPage
                    ? "bg-white text-gray-500 hover:bg-gray-50"
                    : "bg-gray-100 text-gray-400 cursor-not-allowed"
                }`}
              >
                <span className="sr-only">Next</span>
                <FaChevronRight className="h-4 w-4" />
              </button>
              
              {/* Elipsis si no estamos cerca de la última página */}
              {endPage < totalPages - 1 && (
                <span className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                  ...
                </span>
              )}
              
              {/* Botón Última Página */}
              {endPage < totalPages && (
                <button
                  onClick={() => onPageChange && onPageChange(totalPages)}
                  className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                >
                  <span className="sr-only">Last Page</span>
                  {totalPages}
                </button>
              )}
            </nav>
          </div>
        </div>
      </div>
    );
  };

  // Helper function to render cell values based on keys (supports nested objects)
  const renderCellValue = (item: any, key: string) => {
    // Handle nested keys like "bottle.name"
    if (key.includes(".")) {
      const keys = key.split(".");
      let value = item;

      for (const k of keys) {
        if (value === null || value === undefined) return "N/A";
        value = value[k];
      }

      return value !== undefined && value !== null ? value : "N/A";
    }

    return item[key] !== undefined && item[key] !== null ? item[key] : "N/A";
  };

  // Helper functions for status colors and labels
  const getStatusClass = (status: string) => {
    const statusMap: Record<string, string> = {
      NEW: "bg-green-100 text-green-800",
      CHECK_OUT: "bg-yellow-100 text-yellow-800",
      CHECK_IN: "bg-blue-100 text-blue-800",
      BROKEN: "bg-red-100 text-red-800",
      COURTESY: "bg-purple-100 text-purple-800",
      FINISHED: "bg-gray-100 text-gray-800",
    };
    return statusMap[status] || "bg-gray-100 text-gray-800";
  };

  const getStatusLabel = (status: string) => {
    const statusMap: Record<string, string> = {
      NEW: "New",
      CHECK_OUT: "Checked Out",
      CHECK_IN: "Checked In",
      BROKEN: "Broken",
      COURTESY: "Courtesy",
      FINISHED: "Finished",
    };
    return statusMap[status] || status;
  };

  // Format date from ISO to readable format
  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    try {
      return new Date(dateString).toLocaleDateString();
    } catch (e) {
      return dateString;
    }
  };

  // Helper function to determine grid columns based on item count
  const getGridColumns = (count: number) => {
    switch (count) {
      case 1: return 'grid-cols-1';
      case 2: return 'grid-cols-2';
      case 3: return 'grid-cols-1 md:grid-cols-3';
      case 4: return 'grid-cols-2 md:grid-cols-4';
      case 5: return 'grid-cols-2 md:grid-cols-5';
      case 6: return 'grid-cols-2 md:grid-cols-3 lg:grid-cols-6';
      default: return 'grid-cols-2 md:grid-cols-4';
    }
  };

  // Helper function to get default colors for metrics
  const getDefaultColor = (index: number) => {
    const colors = [
      'text-blue-600',
      'text-green-600',
      'text-yellow-600',
      'text-purple-600',
      'text-pink-600',
      'text-red-600'
    ];
    return colors[index % colors.length];
  };

  return (
    <div className="w-full">
      {/* Summary cards */}
      {summaryData && summaryData.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6 overflow-hidden">
          <div className={`grid ${getGridColumns(summaryData.length)} divide-x divide-gray-100`}>
            {summaryData.map((item, index) => (

              <div 
                key={index} 
                className={`py-6 px-4 flex flex-col items-center justify-center transition-all duration-200 hover:bg-gray-50`}
              >
                <p className="text-sm text-gray-500 uppercase font-medium tracking-wide mb-1">{item.title}</p>
                <p className={`text-3xl font-bold ${item.color || getDefaultColor(index)}`}>
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Toolbar with search and view toggle */}
      <div className="flex flex-col sm:flex-row justify-end items-center mb-1 gap-4 ">
        {/* <div className="relative w-full sm:w-64">
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
          />
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
            <FaSearch className="w-4 h-4 text-gray-400" />
          </div>
        </div> */}

        {showViewToggle && (
          <div className="flex items-center space-x-2 bg-white rounded-lg border border-gray-200 p-1">
            <ViewMode setViewType={handleViewModeChange} viewType={effectiveViewMode} />
          </div>
        )}
      </div>

      {/* Main content */}
      {loading ? (
        <Loader />
      ) : error ? (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      ) : filteredData.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
          <FaWineBottle className="mx-auto text-gray-400 text-4xl mb-3" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No items found
          </h3>
          <p className="text-gray-500 max-w-md mx-auto">
            {searchTerm
              ? "Try adjusting your search or filter criteria"
              : emptyStateMessage}
          </p>
        </div>
      ) : effectiveViewMode === "grid" ? (
        renderGridView()
      ) : (
        renderListView()
      )}

      {/* Pagination */}
      {renderPagination()}
    </div>
  );
};

export default DataTable;
