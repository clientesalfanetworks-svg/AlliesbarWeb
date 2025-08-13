import { useEffect, useState } from "react";
import DataTable from "@/components/ui/tables/DataTable";
import { Toast } from "@/components/ui/Toast";
import type { PaginatedPqrQuery } from "@/core/models/pqr";
import PqrFilters from "@/components/ui/fliters/PqrFilters";
import { usePqr } from "@/context/PqrContext";
import PqrDetailsModal from "@/components/pqr/PqrDetail";

export default function Pqr() {
  const { pqrs, loading, error, fetchPaginatedPqrs, clearMessages } = usePqr();
  const [selectedPqrId, setSelectedPqrId] = useState<number | null>(null);
  const [pagination, setPagination] = useState<any>(null);
  const [filters, setFilters] = useState<PaginatedPqrQuery>({
    page: 1,
    limit: 10,
    search: "",
    status: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      clearMessages();
      // Limpia los filtros vacíos
      const cleanedFilters = { ...filters };
      if (!cleanedFilters.search) delete cleanedFilters.search;
      if (!cleanedFilters.status || cleanedFilters.status === "")
        delete cleanedFilters.status;
      try {
        const res = await fetchPaginatedPqrs(cleanedFilters);
        setPagination(res.pagination);
      } catch {}
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.page, filters.limit, filters.search, filters.status]);

  const handleFiltersChange = (newFilters: Partial<PaginatedPqrQuery>) => {
    setFilters({ ...filters, ...newFilters, page: 1 });
  };

  const handlePageChange = (page: number) => {
    setFilters({ ...filters, page });
  };

  const columns = [
    { key: "id", title: "ID", width: "60px" },
    { key: "bottle_name", title: "Bottle" },
    { key: "bottle_brand", title: "Brand" },
    { key: "bottle_type", title: "Type" },
    { key: "bottle_category", title: "Category" },
    { key: "upc", title: "UPC" },
    { key: "status", title: "Status" },
    { key: "message", title: "Message" },
    {
      key: "createdAt",
      title: "Created",
      render: (item: any) => new Date(item.createdAt).toLocaleString(),
    },
    { key: "client.name", title: "Client" },
  ];

  const handleRowClick = (pqr: any) => {
    setSelectedPqrId(pqr.id);
  };

  return (
    <div className="bg-gray-50 min-h-screen p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          PQRS Management
        </h1>
        <div className="bg-white rounded-lg shadow mb-6 p-4">
          <PqrFilters
            filters={filters}
            onFiltersChange={handleFiltersChange}
            loading={loading}
          />
        </div>
        <DataTable
          data={pqrs}
          columns={columns}
          pagination={pagination}
          loading={loading}
          error={error || undefined}
          onPageChange={handlePageChange}
          searchPlaceholder="Quick search PQRS..."
          initialViewMode="list"
          emptyStateMessage="No PQRS found"
          onRowClick={handleRowClick} // Añade el manejador de click
        />
        {error && (
          <Toast type="error" message={error} onClose={clearMessages} />
        )}

        {/* Renderiza el modal cuando hay un PQR seleccionado */}
        {selectedPqrId && (
          <PqrDetailsModal
            pqrId={selectedPqrId}
            onClose={() => setSelectedPqrId(null)}
          />
        )}
      </div>
    </div>
  );
}
