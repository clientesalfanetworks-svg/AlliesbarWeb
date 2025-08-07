import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaPlus } from 'react-icons/fa';
import DataTable from '@/components/ui/tables/DataTable'; 
import InventoryFilters from '@/components/ui/fliters/InventoryFilters';
import { useStationContext } from '@/context/StationContext';
import { useInventories } from '@/context/InventoryContext';
import { StatusInventory } from '@/core/models/inventory';
import { Toast } from '@/components/ui/Toast';

export default function Inventory() {
  const navigate = useNavigate();
  const { stations, fetchStations } = useStationContext();
  
  // Usamos el contexto de inventario para acceder a todos los métodos y estados
  const { 
    inventories, 
    pagination, 
    loading, 
    error, 
    successMessage,
    currentFilters,
    updateFilters,
    fetchPaginatedInventories,
    clearMessages
  } = useInventories();

  // Cargar datos iniciales
  useEffect(() => {
    fetchStations();
    fetchPaginatedInventories(); // Carga inicial de inventarios
  }, []);

  // Recargar cuando cambian los filtros relacionados con la paginación
  useEffect(() => {
    fetchPaginatedInventories();
  }, [currentFilters.page, currentFilters.limit, currentFilters.sortBy]);

  // Manejar cambios de filtro
  const handleFiltersChange = (newFilters: any) => {
    updateFilters(newFilters);
  };

  // Aplicar filtros (para filtros que no deben aplicarse automáticamente)
  const applyFilters = () => {
    fetchPaginatedInventories();
  };

  // Resetear filtros
  const resetFilters = () => {
    updateFilters({
      search: '',
      status: '',
      id_bottle: undefined,
      id_station: undefined,
      discharge_date: undefined,
      sortBy: 'updatedAt-desc',
      page: 1,
      limit: 10
    });
    fetchPaginatedInventories(); // Aplicar el reset inmediatamente
  };

  // Manejar cambio de página
  const handlePageChange = (page: number) => {
    updateFilters({ page });
  };

  // Definir columnas para la tabla
  const columns = [
    {
      key: 'id',
      title: 'ID',
      width: '60px'
    },
    {
      key: 'bottle',
      title: 'Bottle',
      render: (item: any) => (
        <div className="flex items-center">
          <div className="flex-shrink-0 h-10 w-10">
            {item.bottle?.photo ? (
              <img src={item.bottle.photo} alt={item.bottle.name} className="h-10 w-10 rounded-full object-cover" />
            ) : (
              <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
                {item.bottle?.name?.charAt(0) || 'B'}
              </div>
            )}
          </div>
          <div className="ml-4">
            <div className="text-sm font-medium text-gray-900">{item.bottle?.name}</div>
            <div className="text-xs text-gray-500">{item.bottle?.brand}</div>
          </div>
        </div>
      )
    },
    {
      key: 'status',
      title: 'Status',
      render: (item: any) => {
        const statusColors: Record<string, string> = {
          [StatusInventory.NEW]: "bg-green-100 text-green-800",
          [StatusInventory.CHECK_OUT]: "bg-yellow-100 text-yellow-800",
          [StatusInventory.CHECK_IN]: "bg-blue-100 text-blue-800",
          [StatusInventory.BROKEN]: "bg-red-100 text-red-800",
          [StatusInventory.COURTESY]: "bg-purple-100 text-purple-800",
          [StatusInventory.FINISHED]: "bg-gray-100 text-gray-800",
        };

        const statusLabels: Record<string, string> = {
          [StatusInventory.NEW]: "New",
          [StatusInventory.CHECK_OUT]: "Checked Out",
          [StatusInventory.CHECK_IN]: "Checked In",
          [StatusInventory.BROKEN]: "Broken",
          [StatusInventory.COURTESY]: "Courtesy",
          [StatusInventory.FINISHED]: "Finished",
        };

        return (
          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColors[item.status]}`}>
            {statusLabels[item.status]}
          </span>
        );
      }
    },
    {
      key: 'remainingML',
      title: 'Remaining',
      render: (item: any) => (
        <div className="flex items-center">
          <div className="w-16 bg-gray-200 rounded-full h-2.5">
            <div 
              className="bg-accent h-2.5 rounded-full" 
              style={{ width: `${item.bottle?.milliliters ? (item.remainingML / item.bottle.milliliters) * 100 : 0}%` }}
            ></div>
          </div>
          <span className="ml-2 text-sm text-gray-600">
            {item.remainingML}/{item.bottle?.milliliters || 0}ml
          </span>
        </div>
      )
    },
    {
      key: 'station.type',
      title: 'Station',
    },
    {
      key: 'sale_price',
      title: 'Sale Price',
      render: (item: any) => <span>${item.sale_price || 'N/A'}</span>
    },
    {
      key: 'discharge_date',
      title: 'Discharge Date',
      render: (item: any) => formatDate(item.discharge_date)
    }
  ];

  // Helper para formatear fechas
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  // Preparar datos de resumen
  const summaryData = [
    {
      title: "Total Items",
      value: pagination.totalItems,
      color: "text-gray-800"
    },
    {
      title: "Available",
      value: inventories.filter(i => 
        i.status === StatusInventory.NEW || i.status === StatusInventory.CHECK_IN
      ).length,
      color: "text-green-600"
    },
    {
      title: "Checked Out",
      value: inventories.filter(i => i.status === StatusInventory.CHECK_OUT).length,
      color: "text-yellow-600"
    },
    {
      title: "Other",
      value: inventories.filter(i => 
        ![StatusInventory.NEW, StatusInventory.CHECK_IN, StatusInventory.CHECK_OUT].includes(i.status as StatusInventory)
      ).length,
      color: "text-gray-600"
    }
  ];

  // Extraer las botellas únicas de los datos de inventario para el filtro
  const uniqueBottles = inventories
    .filter(item => item.bottle && typeof item.bottle.id === 'number') // Filtrar elementos con propiedad bottle y id definido
    .map(item => ({
      id: item.bottle!.id as number,
      name: item.bottle!.name || 'Unknown'
    }))
    .reduce((acc: {id: number, name: string}[], current) => {
      // Eliminar duplicados
      if (!acc.some(bottle => bottle.id === current.id)) {
        acc.push(current);
      }
      return acc;
    }, [])
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="bg-gray-50 min-h-screen p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
          <button
            onClick={() => navigate('/inventory/add')}
            className="bg-accent hover:bg-accent-dark text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <FaPlus />
            <span>Add Item</span>
          </button>
        </div>

        <div className="bg-white rounded-lg shadow mb-6 p-4">
          <InventoryFilters
            filters={{
              search: currentFilters.search,
              status: currentFilters.status,
              id_bottle: currentFilters.id_bottle,
              id_station: currentFilters.id_station,
              discharge_date: currentFilters.discharge_date,
              sortBy: currentFilters.sortBy
            }}
            onFiltersChange={handleFiltersChange}
            onApplyFilters={applyFilters}
            onReset={resetFilters}
            stations={stations.map(s => ({ id: s.id!, name: s.type }))}
            bottles={uniqueBottles}
            loading={loading}
          />
        </div>

        <DataTable
          data={inventories}
          columns={columns}
          pagination={pagination}
          loading={loading}
          error={error || undefined}
          onPageChange={handlePageChange}
          onRowClick={(item) => navigate(`/inventory/${item.id}`)}
          searchPlaceholder="Quick search..."
          initialViewMode="list"
          summaryData={summaryData}
        />

        {/* Toasts */}
        {error && (
          <Toast
            type='error'
            message={error}
            onClose={clearMessages}
          />
        )}
        {successMessage && (
          <Toast
            type='success'
            message={successMessage}
            onClose={clearMessages}
          />
        )}
      </div>
    </div>
  );
}