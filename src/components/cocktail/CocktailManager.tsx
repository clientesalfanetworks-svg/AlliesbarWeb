import React, { useState, useEffect } from "react";
import { FaEdit, FaTrash, FaEye, FaPlus, FaCocktail, FaGlassWhiskey } from "react-icons/fa";
import { useCocktailManager } from "@/hooks/useCocktailManager";
import type { Cocktail } from "@/core/models/cocktail";
import { CategoryCocktailMenuOptions } from "@/core/models/cocktail";
import CocktailSearch from "./CocktailSearch";
import CocktailHeader from "./CocktailHeader";
import CocktailGridItem from "./CocktailGridItem";
import CocktailDetail from "./CocktailDetail";
import AddCocktail from "./AddCocktail";
import Loader from "@/components/ui/Loader";
import DataTable from "../ui/tables/DataTable";
import { Toast } from "../ui/Toast";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ImageView from "../ui/ImageView";

const CocktailManager: React.FC = () => {
  const manager = useCocktailManager();

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"success" | "error">("success");
  const [selectedCocktail, setSelectedCocktail] = useState<Cocktail | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Cocktail | null>(null);

  useEffect(() => {
    manager.refreshData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToastMessage(msg);
    setToastType(type);
  };

  const openDetail = (c: Cocktail) => {
    setSelectedCocktail(c);
    setIsDetailOpen(true);
  };

  const closeDetail = () => {
    setIsDetailOpen(false);
    setTimeout(() => setSelectedCocktail(null), 200);
  };

  const openCreate = () => {
    setSelectedCocktail(null);
    setIsEditing(false);
    setIsFormOpen(true);
  };

  const openEdit = async (c: Cocktail) => {
    try {
      // Fetch complete cocktail details if they're not already included
      if (!c.DetailtCocktailBottle || !c.DetailtCocktailSupplies) {
        const fullCocktail = await manager.fetchCocktail(c.id);
        setSelectedCocktail(fullCocktail);
      } else {
        setSelectedCocktail(c);
      }
      setIsEditing(true);
      setIsFormOpen(true);
    } catch (err) {
      console.error("Error fetching cocktail details:", err);
      showToast("Failed to load cocktail details", "error");
    }
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setTimeout(() => {
      setSelectedCocktail(null);
      setIsEditing(false);
    }, 200);
  };

  const handleSave = async (data: Partial<any>) => {
    setFormLoading(true);
    try {
      if (isEditing && selectedCocktail) {
        await manager.updateCocktail(selectedCocktail.id, data);
        showToast("Cocktail updated successfully", "success");
      } else {
        await manager.createCocktail(data as any);
        showToast("Cocktail created successfully", "success");
      }
      closeForm();
      manager.refreshData();
    } catch (err) {
      console.error("Error saving cocktail:", err);
      showToast("An error occurred while saving the cocktail", "error");
    } finally {
      setFormLoading(false);
    }
  };

  const initiateDelete = (c: Cocktail) => {
    setPendingDelete(c);
    setIsConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return setIsConfirmOpen(false);
    try {
      await manager.deleteCocktail(pendingDelete.id);
      showToast("Cocktail deleted successfully", "success");
      manager.refreshData();
    } catch (err) {
      console.error("Error deleting cocktail:", err);
      showToast("An error occurred while deleting the cocktail", "error");
    } finally {
      setIsConfirmOpen(false);
      setPendingDelete(null);
    }
  };

  const columns = [
    { 
      key: "id", 
      title: "ID", 
      width: "60px",
      render: (item: Cocktail) => (
        <span className="text-xs font-mono text-gray-500">{item.id}</span>
      )
    },
    {
      key: "name",
      title: "Cocktail",
      render: (item: Cocktail) => (
        <div className="flex items-center gap-3">
          {item.photo ? (
            <ImageView 
              src={item.photo} 
              alt={item.name}
              className="w-10 h-10 rounded-md object-cover border border-gray-200"
            />
          ) : (
            <div className="w-10 h-10 bg-gray-50 border border-gray-200 rounded-md flex items-center justify-center text-gray-400">
              <FaCocktail />
            </div>
          )}
          <div>
            <div className="font-medium text-gray-900">{item.name}</div>
            <div className="text-xs text-gray-500">
              {item.cretedAt ? new Date(item.cretedAt).toLocaleDateString() : ''}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "category",
      title: "Category",
      render: (item: Cocktail) => (
        <div className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 whitespace-nowrap">
          {CategoryCocktailMenuOptions[item.category as string] || item.category || "-"}
        </div>
      ),
    },
    {
      key: "price_sale",
      title: "Price",
      render: (item: Cocktail) => (
        <div className="font-medium text-gray-900">
          {typeof item.price_sale === "number" ? `$${item.price_sale.toFixed(2)}` : "-"}
        </div>
      ),
    },
    {
      key: "cost",
      title: "Cost",
      render: (item: Cocktail) => (
        <div className="font-medium text-gray-600">
          {typeof item.cost === "number" ? `$${item.cost.toFixed(2)}` : "-"}
        </div>
      ),
    },
    {
      key: "isAlcoholic",
      title: "Alcoholic",
      render: (item: Cocktail) => (
        item.isAlcoholic ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
            <FaGlassWhiskey size={12} />
            <span>Yes</span>
          </span>
        ) : (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
            No
          </span>
        )
      ),
    },
    {
      key: "actions",
      title: "",
      width: "120px",
      render: (item: Cocktail) => (
        <div className="flex justify-end space-x-2">
          <button 
            onClick={() => openDetail(item)} 
            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-colors" 
            aria-label="View"
          >
            <FaEye size={16} />
          </button>
          <button 
            onClick={() => openEdit(item)} 
            className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-md transition-colors" 
            aria-label="Edit"
          >
            <FaEdit size={16} />
          </button>
          <button 
            onClick={() => initiateDelete(item)} 
            className="p-1.5 text-red-600 hover:bg-red-50 rounded-md transition-colors" 
            aria-label="Delete"
          >
            <FaTrash size={16} />
          </button>
        </div>
      ),
    },
  ];

  const renderGridItem = (item: Cocktail) => (
    <div key={item.id} className="mb-4">
      <CocktailGridItem
        cocktail={item}
        onDelete={() => initiateDelete(item)}
        onEdit={() => openEdit(item)}
        onView={() => openDetail(item)}
      />
    </div>
  );

  if (manager.isLoading && manager.cocktails.length === 0) {
    return <Loader />;
  }

  if (manager.error && manager.cocktails.length === 0) {
    return (
      <div className="p-6 text-center">
        <div className="text-red-500 mb-4">Error loading cocktails</div>
        <p className="text-gray-700 mb-4">{manager.error}</p>
        <button onClick={() => manager.refreshData()} className="px-4 py-2 bg-navy-700 text-white rounded-lg hover:bg-navy-800">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-4">
            <CocktailHeader filteredCount={manager.filteredCount} totalCount={manager.totalCount} />
            <div className="flex items-center space-x-3">
              <button 
                onClick={openCreate} 
                className="flex items-center space-x-2 px-4 py-2 bg-navy-700 text-white rounded-lg hover:bg-navy-800 transition-colors shadow-sm"
              >
                <FaPlus size={14} />
                <span>Add Cocktail</span>
              </button>
            </div>
          </div>

          <div>
            <CocktailSearch
              searchTerm={manager.searchTerm}
              setSearchTerm={manager.setSearchTerm}
              categoryFilter={manager.categoryFilter}
              setCategoryFilter={manager.setCategoryFilter}
              isAlcoholicFilter={manager.isAlcoholicFilter}
              setIsAlcoholicFilter={manager.setIsAlcoholicFilter}
              priceRange={manager.priceRange}
              setPriceRange={manager.setPriceRange as any}
              sortOption={manager.sortOption}
              setSortOption={manager.setSortOption as any}
            />
          </div>

          <div>
            {manager.cocktails.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-lg">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 text-gray-400 mb-4">
                  <FaCocktail size={24} />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No cocktails found</h3>
                <p className="text-gray-500 mb-6 max-w-md mx-auto">
                  {manager.searchTerm || manager.categoryFilter 
                    ? "Try changing your search criteria or clear filters to see all cocktails" 
                    : "Get started by adding your first cocktail to the menu"
                  }
                </p>
                {!manager.searchTerm && !manager.categoryFilter && (
                  <button 
                    onClick={openCreate} 
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-navy-700 hover:bg-navy-800"
                  >
                    <FaPlus className="mr-2 -ml-1" size={14} />
                    Add New Cocktail
                  </button>
                )}
              </div>
            ) : (
              <div className="rounded-lg border border-gray-200 overflow-hidden">
                <DataTable
                  data={manager.cocktails}
                  columns={columns}
                  pagination={{
                    totalItems: manager.totalCount || 0,
                    itemsPerPage: manager.itemsPerPage,
                    currentPage: manager.currentPage,
                    totalPages: manager.totalPages,
                    hasNextPage: manager.currentPage < manager.totalPages,
                    hasPreviousPage: manager.currentPage > 1,
                  }}
                  loading={manager.isLoading}
                  error={manager.error || undefined}
                  onPageChange={(page) => manager.setCurrentPage(page)}
                  actionColumn={false}
                  initialViewMode={manager.viewType}
                  onViewModeChange={(mode) => manager.setViewType(mode)}
                  renderGridItem={renderGridItem}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <CocktailDetail isOpen={isDetailOpen} onClose={closeDetail} cocktail={selectedCocktail} onEdit={(c) => openEdit(c)} />

      <AddCocktail
        isOpen={isFormOpen}
        onClose={closeForm}
        onSubmit={handleSave}
        cocktail={selectedCocktail as any}
        isEditing={isEditing}
        isLoading={formLoading}
      />

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={confirmDelete}
        message={`Are you sure you want to delete the cocktail "${pendingDelete?.name}"? This action cannot be undone.`}
      />

      {toastMessage && <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage(null)} />}
    </div>
  );
};

export default CocktailManager;