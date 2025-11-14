import React, { useState, useEffect } from "react";
import { FaEdit, FaTrash, FaPlus, FaEye, FaPrint, FaDollarSign, FaCheckCircle } from "react-icons/fa";
import usePointSaleManager from "@/hooks/point-sale/usePointSaleManager";
import type { PointSale } from "@/core/models/point-sale";
import { PaymentMethodLabels } from "@/core/models/point-sale";
import AddPointSale from "./create/AddPointSale";
import PointSaleSearch from "./PointSaleSearch";
import Loader from "@/components/ui/Loader";
import DataTable from "../ui/tables/DataTable";
import { Toast } from "../ui/Toast";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import PointSaleGridItem from "./PointSaleGridItem";
import PointSaleDetail from "./PointSaleDetail";
import { useStations } from "@/context/StationContext";
import { pointSaleExportService } from "@/services/export/pointSaleExport";
import PaymentPointSale from "./PaymentPointSale";
import { buildPaymentPayload } from "./create/utils/pointSaleHelpers";

const PointSaleManager: React.FC = () => {
  const manager = usePointSaleManager();
  const { stations, fetchStations } = useStations();

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"success" | "error">("success");
  const [selectedPointSale, setSelectedPointSale] = useState<PointSale | null>(
    null
  );
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<PointSale | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [pendingPayment, setPendingPayment] = useState<PointSale | null>(null);

  useEffect(() => {
    fetchStations();
    manager.refreshData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToastMessage(msg);
    setToastType(type);
  };

  const openCreate = () => {
    setSelectedPointSale(null);
    setIsEdit(false);
    setIsFormOpen(true);
  };

  const openEdit = async (pointSale: PointSale) => {
    try {
      // Fetch complete point sale details
      const fullPointSale = await manager.fetchPointSale(pointSale.id);
      setSelectedPointSale(fullPointSale);
      setIsEdit(true);
      setIsFormOpen(true);
    } catch (err) {
      console.error("Error fetching point sale:", err);
      showToast("Error loading point sale details", "error");
    }
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setTimeout(() => {
      setSelectedPointSale(null);
      setIsEdit(false);
    }, 200);
  };

  const openDetail = (pointSale: PointSale) => {
    setSelectedPointSale(pointSale);
    setIsDetailOpen(true);
  };

  const closeDetail = () => {
    setIsDetailOpen(false);
    setTimeout(() => setSelectedPointSale(null), 200);
  };

  const handlePrintReceipt = async (pointSale: PointSale) => {
    try {
      // Fetch complete point sale details if needed
      const fullPointSale = await manager.fetchPointSale(pointSale.id);
      pointSaleExportService.printReceipt(fullPointSale);
      showToast("Receipt sent to printer", "success");
    } catch (err) {
      console.error("Error printing receipt:", err);
      showToast("Error printing receipt", "error");
    }
  };

  const handleSave = async (data: any) => {
    setFormLoading(true);
    try {
      if (isEdit && selectedPointSale) {
        await manager.updatePointSale(selectedPointSale.id, data);
        showToast("Point sale updated successfully", "success");
      } else {
        const newPointSale = await manager.createPointSale(data);

        // 🔥 NUEVO: Auto-print with full data fetch
        if (newPointSale?.id) {
          setTimeout(async () => {
            try {
              const fullPointSale = await manager.fetchPointSale(
                newPointSale.id
              );

              // Validate required data before printing
              if (
                fullPointSale &&
                fullPointSale.user &&
                fullPointSale.DetailtPointSaleInventory
              ) {
                pointSaleExportService.printReceipt(fullPointSale);
                showToast("Point sale created successfully", "success");
              } else {
                console.warn(
                  "Incomplete point sale data for printing:",
                  fullPointSale
                );
                showToast(
                  "Point sale created but receipt couldn't be generated",
                  "error"
                );
              }
            } catch (err) {
              console.error("Error fetching point sale for printing:", err);
              showToast(
                "Point sale created but couldn't print receipt",
                "error"
              );
            }
          }, 500); // Increased delay to ensure modal closes
        } else {
          showToast("Point sale created successfully", "success");
        }
      }
      closeForm();
      manager.refreshData();
    } catch (err) {
      console.error("Error saving point sale:", err);
      showToast("An error occurred while saving the point sale", "error");
    } finally {
      setFormLoading(false);
    }
  };

  const initiateDelete = (pointSale: PointSale) => {
    setPendingDelete(pointSale);
    setIsConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return setIsConfirmOpen(false);
    try {
      await manager.deletePointSale(pendingDelete.id);
      showToast("Point sale deleted successfully", "success");
      manager.refreshData();
    } catch (err) {
      console.error("Error deleting point sale:", err);
      showToast("An error occurred while deleting the point sale", "error");
    } finally {
      setIsConfirmOpen(false);
      setPendingDelete(null);
    }
  };

  const openPayment = (pointSale: PointSale) => {
    if (pointSale.isPaid) {
      showToast("This sale has already been paid", "error");
      return;
    }
    setPendingPayment(pointSale);
    setIsPaymentOpen(true);
  };

  const closePayment = () => {
    setIsPaymentOpen(false);
    setTimeout(() => setPendingPayment(null), 200);
  };

  const handlePaymentSubmit = async (amountPaid: number, change: number) => {
    if (!pendingPayment) return;

    try {
      const payload = buildPaymentPayload(amountPaid, change);
      await manager.updatePointSale(pendingPayment.id, payload);
      showToast("Payment processed successfully", "success");
      closePayment();
      manager.refreshData();
    } catch (err: any) {
      console.error("Error processing payment:", err);
      const errorMessage = err?.response?.data?.message || err?.message || "Error processing payment";
      showToast(errorMessage, "error");
    }
  };

  const columns = [
    {
      key: "id",
      title: "ID",
      width: "80px",
      render: (item: PointSale) => (
        <span className="text-xs font-mono text-gray-500">#{item.id}</span>
      ),
    },
    {
      key: "client",
      title: "Client",
      render: (item: PointSale) => (
        <div className="font-medium text-gray-900">{item.client}</div>
      ),
    },
    {
      key: "payment_method",
      title: "Payment Method",
      render: (item: PointSale) => (
        <div className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
          {PaymentMethodLabels[
            item.payment_method as keyof typeof PaymentMethodLabels
          ] || item.payment_method}
        </div>
      ),
    },
    {
      key: "total",
      title: "Total",
      render: (item: PointSale) => (
        <div className="font-medium text-gray-900">
          ${typeof item.total === "number" ? item.total.toFixed(2) : "N/A"}
        </div>
      ),
    },
    {
      key: "tax",
      title: "Tax",
      render: (item: PointSale) => (
        <div className="font-medium text-gray-600">
          ${typeof item.tax === "number" ? item.tax.toFixed(2) : "N/A"}
        </div>
      ),
    },
    {
      key: "items",
      title: "Items",
      render: (item: PointSale) => {
        const bottlesCount = item.DetailtPointSaleInventory?.length || 0;
        const cocktailsCount = item.DetailtPointSaleCocktail?.length || 0;
        return (
          <div className="text-sm text-gray-600">
            {bottlesCount > 0 && (
              <span>
                {bottlesCount} bottle{bottlesCount !== 1 ? "s" : ""}
              </span>
            )}
            {bottlesCount > 0 && cocktailsCount > 0 && (
              <span className="mx-1">•</span>
            )}
            {cocktailsCount > 0 && (
              <span>
                {cocktailsCount} cocktail{cocktailsCount !== 1 ? "s" : ""}
              </span>
            )}
            {bottlesCount === 0 && cocktailsCount === 0 && (
              <span className="text-gray-400">No items</span>
            )}
          </div>
        );
      },
    },
    {
      key: "status",
      title: "Status",
      render: (item: PointSale) => (
        <div>
          {item.isPaid ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
              <FaCheckCircle size={12} />
              Paid
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
              <FaDollarSign size={12} />
              Pending
            </span>
          )}
        </div>
      ),
    },
    {
      key: "actions",
      title: "",
      width: "200px",
      render: (item: PointSale) => (
        <div className="flex justify-end space-x-2">
          {!item.isPaid && (
            <button
              onClick={() => openPayment(item)}
              className="p-1.5 text-green-600 hover:bg-green-50 rounded-md transition-colors"
              aria-label="Process Payment"
              title="Process Payment"
            >
              <FaDollarSign size={16} />
            </button>
          )}
          <button
            onClick={() => handlePrintReceipt(item)}
            className="p-1.5 text-green-600 hover:bg-green-50 rounded-md transition-colors"
            aria-label="Print Receipt"
            title="Print Receipt"
          >
            <FaPrint size={16} />
          </button>
          <button
            onClick={() => openDetail(item)}
            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
            aria-label="View"
            title="View Details"
          >
            <FaEye size={16} />
          </button>
          <button
            onClick={() => openEdit(item)}
            className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-md transition-colors"
            aria-label="Edit"
            title="Edit"
          >
            <FaEdit size={16} />
          </button>
          <button
            onClick={() => initiateDelete(item)}
            className="p-1.5 text-red-600 hover:bg-red-50 rounded-md transition-colors"
            aria-label="Delete"
            title="Delete"
          >
            <FaTrash size={16} />
          </button>
        </div>
      ),
    },
  ];

  const summaryData = [
    {
      title: "Total Sales",
      value: manager.totalCount || 0,
      color: "text-blue-600",
    },
    {
      title: "Total Revenue",
      value: `$${manager.pointSales
        .reduce((sum, sale) => sum + (sale.total || 0), 0)
        .toFixed(2)}`,
      color: "text-green-600",
    },
    {
      title: "Total Tax",
      value: `$${manager.pointSales
        .reduce((sum, sale) => sum + (sale.tax || 0), 0)
        .toFixed(2)}`,
      color: "text-amber-600",
    },
  ];

  const renderGridItem = (item: PointSale) => (
    <PointSaleGridItem
      pointSale={item}
      onDelete={initiateDelete}
      onEdit={openEdit}
      onView={openDetail}
      onPrint={handlePrintReceipt}
      onPay={openPayment}
    />
  );

  if (manager.isLoading && manager.pointSales.length === 0) {
    return <Loader />;
  }

  if (manager.error && manager.pointSales.length === 0) {
    return (
      <div className="p-6 text-center">
        <div className="text-red-500 mb-4">Error loading point sales</div>
        <p className="text-gray-700 mb-4">{manager.error}</p>
        <button
          onClick={() => manager.refreshData()}
          className="px-4 py-2 bg-navy-700 text-white rounded-lg hover:bg-navy-800"
        >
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
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Point Sales</h2>
              <p className="text-gray-600">
                Manage your point of sale transactions
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={openCreate}
                className="flex items-center space-x-2 px-4 py-2 bg-navy-700 text-white rounded-lg hover:bg-navy-800 transition-colors shadow-sm"
              >
                <FaPlus size={14} />
                <span>Add Point Sale</span>
              </button>
            </div>
          </div>

          <div>
            <PointSaleSearch
              searchTerm={manager.searchTerm}
              setSearchTerm={manager.setSearchTerm}
              paymentMethodFilter={manager.paymentMethodFilter}
              setPaymentMethodFilter={manager.setPaymentMethodFilter}
              minTotal={manager.minTotal}
              maxTotal={manager.maxTotal}
              setMinTotal={manager.setMinTotal}
              setMaxTotal={manager.setMaxTotal}
              taxPresent={manager.taxPresent}
              setTaxPresent={manager.setTaxPresent}
              sortOption={manager.sortOption}
              setSortOption={manager.setSortOption}
              dateFrom={manager.dateFrom}
              dateTo={manager.dateTo}
              setDateFrom={manager.setDateFrom}
              setDateTo={manager.setDateTo}
              stationId={manager.stationId}
              setStationId={manager.setStationId}
              stations={stations}
            />
          </div>

          <div>
            {manager.pointSales.length === 0 && !manager.isLoading ? (
              <div className="text-center py-12 bg-gray-50 rounded-lg">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 text-gray-400 mb-4">
                  <FaPlus size={24} />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No point sales found
                </h3>
                <p className="text-gray-500 mb-6 max-w-md mx-auto">
                  Get started by adding your first point sale transaction
                </p>
                <button
                  onClick={openCreate}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-navy-700 hover:bg-navy-800"
                >
                  <FaPlus className="mr-2 -ml-1" size={14} />
                  Add New Point Sale
                </button>
              </div>
            ) : (
              <DataTable
                data={manager.pointSales}
                columns={columns}
                pagination={{
                  totalItems: manager.totalCount,
                  itemsPerPage: manager.itemsPerPage,
                  currentPage: manager.currentPage,
                  totalPages: manager.totalPages,
                  hasNextPage: manager.pagination.hasNextPage,
                  hasPreviousPage: manager.pagination.hasPreviousPage,
                }}
                loading={manager.isLoading}
                error={manager.error || undefined}
                onPageChange={(page) => {
                  const newFilters = { ...manager.currentFilters, page };
                  manager.updateFilters(newFilters);
                  manager.fetchPaginatedPointSales(newFilters);
                }}
                actionColumn={false}
                initialViewMode={manager.viewType}
                onViewModeChange={(mode) => manager.setViewType(mode)}
                showViewToggle={true}
                summaryData={summaryData}
                emptyStateMessage="No point sales found"
                renderGridItem={renderGridItem}
              />
            )}
          </div>
        </div>
      </div>

      <PointSaleDetail
        isOpen={isDetailOpen}
        onClose={closeDetail}
        pointSale={selectedPointSale}
      />

      <AddPointSale
        isOpen={isFormOpen}
        onClose={closeForm}
        onSubmit={handleSave}
        editData={selectedPointSale}
        mode={isEdit ? "edit" : "create"}
        isLoading={formLoading}
      />

      <PaymentPointSale
        isOpen={isPaymentOpen}
        onClose={closePayment}
        pointSale={pendingPayment}
        onSubmit={handlePaymentSubmit}
        isLoading={formLoading}
      />

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={confirmDelete}
        message={`Are you sure you want to delete the point sale for "${pendingDelete?.client}"? This action cannot be undone.`}
      />

      {toastMessage && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={() => setToastMessage(null)}
        />
      )}
    </div>
  );
};

export default PointSaleManager;
