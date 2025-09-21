import { useEffect, useState } from "react";
import { useClients } from "@/context/ClientContext";
import DataTable, { type Column } from "@/components/ui/tables/DataTable";
import { CreateClientForm } from "@/components/client/CreateClientForm";
import ClientDetailsModal from "@/components/client/ClientDetailModal";
import { ResourceFilters } from "@/components/ui/filters/ResourceFilters";
import { FaEdit, FaInfoCircle, FaUserTie } from "react-icons/fa";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Toast } from "@/components/ui/Toast";

export default function ClientPage() {
  const {
    clients,
    pagination,
    loading,
    error,
    successMessage,
    currentFilters,
    updateFilters,
    fetchPaginatedClients,
    createClient,
    updateClient,
    clearMessages,
  } = useClients();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editClient, setEditClient] = useState<any | null>(null);
  const [detailsClient, setDetailsClient] = useState<any | null>(null);
  const [confirmStatus, setConfirmStatus] = useState<{
    client: any;
    nextStatus: string;
  } | null>(null);
  const [toast, setToast] = useState<{ message: string; type?: string } | null>(
    null
  );

  useEffect(() => {
    fetchPaginatedClients();
    // eslint-disable-next-line
  }, [
    currentFilters.page,
    currentFilters.limit,
    currentFilters.sortBy,
    currentFilters.search,
    currentFilters.name,     // Add these filter dependencies
    currentFilters.email,    // Add these filter dependencies
    currentFilters.city,     // Add these filter dependencies
    currentFilters.status,   // Add these filter dependencies
  ]);

  // Handle filter changes
  const handleFilterChange = (newFilters: any) => {
    // Reset page to 1 when filters change
    updateFilters({ ...currentFilters, ...newFilters, page: 1 });
  };

  // Handle page changes
  const handlePageChange = (page: number) => {
    updateFilters({ ...currentFilters, page });
  };

  const handleAddClient = () => {
    setEditClient(null);
    setIsModalOpen(true);
  };

  const handleEditClient = (client: any) => {
    setEditClient(client);
    setIsModalOpen(true);
  };

  const handleSubmitClient = async (data: any) => {
    const { logoFile, logo, ...rest } = data;
    const formData = new FormData();
    Object.entries(rest).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });
    if (logoFile) {
      formData.append("logo", logoFile);
    }
    try {
      if (editClient) {
        await updateClient(editClient.id, formData as any);
        setToast({
          message: "Client updated successfully",
          type: "success",
        });
      } else {
        const created = await createClient(formData as any);
        setToast({
          message: `Client "${created.name}" created successfully`,
          type: "success",
        });
      }
      setIsModalOpen(false); // Solo cerrar si fue exitoso
      clearMessages();
      fetchPaginatedClients();
    } catch (err: any) {
      console.error("Error submitting client:", err);
      setToast({
        message: err?.message || "Error creating client",
        type: "error",
      });
      // NO cerrar el modal aquí
    }
  };

  function handleSliderClick(item: any) {
    setConfirmStatus({
      client: item,
      nextStatus: item.statusClient === "ACTIVE" ? "INACTIVE" : "ACTIVE",
    });
  }

  async function handleConfirmStatus() {
    if (confirmStatus) {
      const formData = new FormData();
      formData.append("statusClient", confirmStatus.nextStatus);
      await updateClient(confirmStatus.client.id, formData as any);
      fetchPaginatedClients();
      setConfirmStatus(null);
    }
  }

  const columns: Column[] = [
    { key: "id", title: "ID", width: "60px" },
    { key: "name", title: "Name" },
    { key: "email", title: "Email" },
    { key: "city", title: "City" },
    {
      key: "actions",
      title: "Actions",
      render: (item: any) => (
        <div className="flex gap-2 items-center">
          <button
            className="text-accent hover:bg-accent/10 p-2 rounded transition"
            title="Edit"
            onClick={(e) => {
              e.stopPropagation();
              handleEditClient(item);
            }}
          >
            <FaEdit size={18} />
          </button>
          <button
            className="text-blue-600 hover:bg-blue-100 p-2 rounded transition"
            title="Details"
            onClick={(e) => {
              e.stopPropagation();
              setDetailsClient(item);
            }}
          >
            <FaInfoCircle size={18} />
          </button>
          {/* Native slider switch */}
          <label className="relative inline-flex items-center cursor-pointer ml-2">
            <input
              type="checkbox"
              checked={item.statusClient === "ACTIVE"}
              onChange={(e) => {
                e.stopPropagation();
                handleSliderClick(item);
              }}
              className="sr-only peer"
            />
            <div
              className={`w-11 h-6 rounded-full transition-all duration-300
              ${item.statusClient === "ACTIVE" ? "bg-green-500" : "bg-gray-300"}
              peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-accent`}
            ></div>
            <div
              className={`absolute left-1 top-1 w-4 h-4 rounded-full bg-white transition-all duration-300
              ${item.statusClient === "ACTIVE" ? "translate-x-5" : ""}
            `}
            ></div>
          </label>
        </div>
      ),
      width: "180px",
    },
  ];

  const filterFields = [
    { key: "name", label: "Name",},
    { key: "email", label: "Email", },
    { key: "city", label: "City",},
    {
      key: "status",
      label: "Status", 
      type: "select" as const,
      options: [
        { value: "", label: "All Status" },
        { value: "ACTIVE", label: "Active" },
        { value: "INACTIVE", label: "Inactive" },
      ],
    },
    { 
      key: "search", 
      label: "Global Search", 
    },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto py-6 md:bg-accent">
      <div className="bg-accent from-navy-700 to-accent/80 rounded-xl shadow-lg px-6 py-5 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-white/20 rounded-lg">
            <FaUserTie className="text-3xl text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Client Management</h1>
            <p className="text-white/80 text-sm">
              Manage, filter and edit your clients easily.
            </p>
          </div>
        </div>
        <button
          className="bg-white/20 text-white px-6 py-2 rounded-lg shadow hover:bg-accent/90 transition font-semibold cursor-pointer"
          onClick={handleAddClient}
        >
          + Add Client
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl shadow p-6 mb-6">
        <ResourceFilters
          filters={currentFilters}
          onChange={handleFilterChange}
          fields={filterFields}
          loading={loading}
        />
      </div>

      {successMessage && (
        <div className="bg-green-100 text-green-700 p-2 rounded mb-2">
          {successMessage}
        </div>
      )}
      {error && (
        <div className="bg-red-100 text-red-700 p-2 rounded mb-2">{error}</div>
      )}

      <DataTable
        data={clients}
        columns={columns}
        pagination={pagination}
        loading={loading}
        onPageChange={handlePageChange}
        emptyStateMessage="No clients registered"
        initialViewMode="list"
        actionColumn={false}
      />

      <CreateClientForm
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmitClient}
        initialData={editClient}
        loading={loading}
      />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type as any}
          onClose={() => setToast(null)}
        />
      )}

      {detailsClient && (
        <ClientDetailsModal
          client={detailsClient}
          onClose={() => setDetailsClient(null)}
        />
      )}

      {confirmStatus && (
        <ConfirmModal
          message={
            confirmStatus.nextStatus === "ACTIVE"
              ? "Do you want to activate this client?"
              : "Do you want to deactivate this client?"
          }
          onConfirm={handleConfirmStatus}
          onCancel={() => setConfirmStatus(null)}
        />
      )}
    </div>
  );
}
