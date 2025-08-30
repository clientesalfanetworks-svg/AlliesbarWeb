import { useEffect, useState } from "react";
import { useClients } from "@/context/ClientContext";
import DataTable, { type Column } from "@/components/ui/tables/DataTable";
import { CreateClientForm } from "@/components/client/CreateClientForm";
import ClientDetailsModal from "@/components/client/ClientDetailModal";
import { ResourceFilters } from "@/components/ui/filters/ResourceFilters";
import { FaEdit, FaInfoCircle, FaKey, FaUserTie } from "react-icons/fa";
import { ChangePasswordModal } from "@/components/ui/ChangePasswordModal";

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
  const [changePasswordClient, setChangePasswordClient] = useState<any | null>(null);

  useEffect(() => {
    fetchPaginatedClients();
    // eslint-disable-next-line
  }, [
    currentFilters.page,
    currentFilters.limit,
    currentFilters.sortBy,
    currentFilters.search,
  ]);

  // Handle filter changes
  const handleFilterChange = (newFilters: any) => {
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
    if (editClient) {
      await updateClient(editClient.id, formData as any);
    } else {
      await createClient(formData as any);
    }
    setIsModalOpen(false);
    clearMessages();
    fetchPaginatedClients();
  };

  const columns: Column[] = [
    { key: "id", title: "ID", width: "60px" },
    { key: "name", title: "Name" },
    { key: "email", title: "Email" },
    { key: "city", title: "City" },
    {
      key: "actions",
      title: "Actions",
      render: (item: any) => (
        <div className="flex gap-2">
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
          <button
            className="text-yellow-600 hover:bg-yellow-100 p-2 rounded transition"
            title="Change password"
            onClick={(e) => {
              e.stopPropagation();
              setChangePasswordClient(item);
            }}
          >
            <FaKey size={18} />
          </button>
        </div>
      ),
      width: "130px",
    },
  ];

  const filterFields = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "city", label: "City" },
    {
      key: "status",
      label: "Status",
      type: "select",
      options: [
        { value: "", label: "All" },
        { value: "ACTIVE", label: "Active" },
        { value: "INACTIVE", label: "Inactive" },
      ],
    },
    { key: "search", label: "Search", placeholder: "Search..." },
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
            <p className="text-white/80 text-sm">Manage, filter and edit your clients easily.</p>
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

      {detailsClient && (
        <ClientDetailsModal
          client={detailsClient}
          onClose={() => setDetailsClient(null)}
        />
      )}

      {changePasswordClient && (
        <ChangePasswordModal
          client={changePasswordClient}
          onClose={() => setChangePasswordClient(null)}
          onSubmit={async (newPassword) => {
            await updateClient(changePasswordClient.id, { password: newPassword });
            setChangePasswordClient(null);
            fetchPaginatedClients();
          }}
        />
      )}
    </div>
  );
}