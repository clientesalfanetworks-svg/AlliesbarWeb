import { useEffect, useState } from "react";
import { FaWineBottle, FaUser } from "react-icons/fa";
import { MdCalendarToday } from "react-icons/md";
import DataTable from "@/components/ui/tables/DataTable";
import { Toast } from "@/components/ui/Toast";
import type { PaginatedPqrQuery } from "@/core/models/pqr";
import { usePqr } from "@/context/PqrContext";
import PqrDetailsModal from "@/components/pqr/PqrDetail";
import PqrFilters from "@/components/ui/filters/PqrFilters";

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

  // Helpers para mostrar estado con estilo solo en PQRs
  const getPqrStatusClass = (status: string) => {
    if (!status) return "bg-gray-100 text-gray-800";
    if (
      status.includes("APROV") ||
      status === "APROVED" ||
      status === "APPROVED"
    )
      return "bg-green-100 text-green-800";
    if (status.includes("PEND") || status === "PENDING")
      return "bg-yellow-100 text-yellow-800";
    if (status.includes("REJ") || status === "REJECTED")
      return "bg-red-100 text-red-800";
    return "bg-gray-100 text-gray-800";
  };

  const formatDateTime = (iso?: string) =>
    iso ? new Date(iso).toLocaleString() : "-";

  const columns = [
    { key: "id", title: "ID", width: "60px" },
    {
      key: "bottle",
      title: "Bottle",
      render: (item: any) => (
        <div className="flex items-center">
          <div className="flex-shrink-0 h-10 w-10">
            {item.photo || item.bottle?.photo ? (
              <img
                src={item.photo || item.bottle?.photo}
                alt={item.bottle_name || item.bottle?.name || "Bottle"}
                className="h-10 w-10 rounded-full object-cover border border-gray-200"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = "none";
                  const placeholder = target.nextElementSibling as HTMLElement;
                  if (placeholder) placeholder.style.display = "flex";
                }}
              />
            ) : null}
            <div
              className={`h-10 w-10 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center ${item.photo || item.bottle?.photo ? "hidden" : "flex"}`}
              style={{
                display: item.photo || item.bottle?.photo ? "none" : "flex",
              }}
            >
              <FaWineBottle className="text-blue-600 text-lg" />
            </div>
          </div>
          <div className="ml-4">
            <div className="text-sm font-medium text-gray-900">
              {item.bottle_name || item.bottle?.name || "Unknown Bottle"}
            </div>
            {/* opcional: mostrar UPC o vacío */}
            <div className="text-xs text-gray-500">{item.upc || ""}</div>
          </div>
        </div>
      ),
    },
    {
      key: "upc",
      title: "UPC",
    },
    {
      key: "status",
      title: "Status",
      render: (item: any) => (
        <span
          className={`px-3 py-1 rounded-full text-sm font-medium ${getPqrStatusClass(item.status)}`}
        >
          {item.status || "-"}
        </span>
      ),
    },
    {
      key: "message",
      title: "Message",
      render: (item: any) => (
        <div className="max-w-xs text-sm text-gray-700">
          <div className="line-clamp-2">{item.message || "-"}</div>
        </div>
      ),
    },
    {
      key: "createdAt",
      title: "Created",
      render: (item: any) => formatDateTime(item.createdAt),
    },
    {
      key: "client.name",
      title: "Client",
      render: (item: any) =>
        item.client?.name ? (
          <span className="font-medium">{item.client.name}</span>
        ) : (
          "-"
        ),
    },
  ];

  const handleRowClick = (pqr: any) => {
    setSelectedPqrId(pqr.id);
  };

  // Grid card renderer exclusivo para PQRS (más visual)
  const renderPqrGridItem = (item: any) => (
    <div
      key={item.id}
      className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer"
      onClick={() => handleRowClick(item)}
    >
      <div className={`py-2 px-4 ${getPqrStatusClass(item.status)}`}>
        <div className="flex justify-between items-center">
          <span className="font-medium text-sm">{item.status || "N/A"}</span>
          <span className="text-xs text-gray-700">#{item.id}</span>
        </div>
      </div>

      <div className="flex p-4 border-b">
        <div className="w-1/3 flex justify-center items-center">
          <div className="h-24 w-24 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
            {item.photo || item.bottle?.photo ? (
              <img
                src={item.photo || item.bottle?.photo}
                alt={item.bottle_name || "Bottle"}
                className="h-full w-full object-contain"
              />
            ) : (
              <FaWineBottle className="text-gray-400 text-3xl" />
            )}
          </div>
        </div>
        <div className="w-2/3 pl-3 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-lg text-gray-800 line-clamp-1">
              {item.bottle_name || "-"}
            </h3>
            {/* removed brand/type/category as requested */}
            <p className="mt-2 text-sm text-gray-700 line-clamp-2">
              {item.message}
            </p>
          </div>
          <div className="flex items-center justify-between text-sm mt-3">
            <div className="flex items-center text-gray-600">
              <FaUser className="mr-2" />
              <span>{item.client?.name || "Guest"}</span>
            </div>
            <div className="flex items-center text-gray-600">
              <MdCalendarToday className="mr-2" />
              <span>{formatDateTime(item.createdAt)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 flex justify-end">
        <button
          className="flex items-center space-x-2 bg-accent hover:bg-accent-dark text-white rounded-lg px-3 py-2 text-sm transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            handleRowClick(item);
          }}
        >
          <span>Details</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="bg-gray-50 min-h-screen p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          Registration Request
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
          searchPlaceholder="Quick search registration request..."
          initialViewMode="grid"
          emptyStateMessage="No registration request found"
          onRowClick={handleRowClick}
          renderGridItem={renderPqrGridItem}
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
