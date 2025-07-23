import { useState, useMemo } from 'react';
import { FaWineBottle, FaSync } from 'react-icons/fa';
import BottleCard from "@/components/ui/BottleCard";
import BottleFilters from "@/components/bottles/BottleFilters"
import { useBottles } from '@/context/BottlesContext';
import { Toast } from '@/components/ui/Toast';
import { useNavigate } from 'react-router-dom';
import ViewMode from '@/components/ui/viewMode';
import type { ViewType } from '@/lib/constants/ui';
import Search from '@/components/ui/Search';
import Table, { type TableColumn } from '@/components/ui/Table';
import type { Bottle } from '@/core/models/bottle';


export default function Inventory() {
  const {
    bottles,
    loading,
    error,
    successMessage,
    clearMessages
  } = useBottles();
  const [viewType, setViewType] = useState<ViewType>('grid');

  const navigate = useNavigate();


  const [filters, setFilters] = useState({
    search: '',
    type: '',
    status: '',
    priceRange: [0, 1000] as [number, number],
    sortBy: 'name'
  });

  // Filtrar y ordenar botellas
  const filteredBottles = useMemo(() => {
    let filtered = bottles.filter(bottle => {
      const matchesSearch = bottle.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        bottle.brand.toLowerCase().includes(filters.search.toLowerCase());
      const matchesType = !filters.type || bottle.type === filters.type;
      const matchesStatus = !filters.status || bottle.status === filters.status;

      return matchesSearch && matchesType && matchesStatus;
    });

    // Ordenar
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'price':
          return a.retailPrice - b.retailPrice;
        case 'price-desc':
          return b.retailPrice - a.retailPrice;
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return filtered;
  }, [bottles, filters]);

  const resetFilters = () => {
    setFilters({
      search: '',
      type: '',
      status: '',
      priceRange: [0, 1000],
      sortBy: 'name'
    });
  };

  const tableColumns: TableColumn<Bottle>[] = [
    {
      header: 'Name',
      field: 'name',
      sortable: true,
      render: (bottle) => (
        <div className="text-sm font-medium text-gray-900">
          {bottle.name}
        </div>
      )
    },
    {
      header: 'Brand',
      field: 'brand',
      sortable: true,
      render: (bottle) => (
        <div className="text-sm text-gray-500">
          {bottle.brand}
        </div>
      )
    },
    {
      header: 'Category',
      field: 'category',
      sortable: true,
      render: (bottle) => (
        <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
          {bottle.category}
        </span>
      )
    },
    {
      header: 'Price',
      field: 'retailPrice',
      sortable: true,
      render: (bottle) => (
        <div className="text-sm font-medium text-accent">
          ${bottle.retailPrice.toFixed(2)}
        </div>
      )
    },
    {
      header: 'Image',
      field: 'photo',
      render: (bottle) => (
        <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded">
          {bottle.photo ? (
            <img 
              className="h-12 w-12 object-cover" 
              src={bottle.photo} 
              alt={bottle.name} 
            />
          ) : (
            <div className="h-full w-full bg-gray-200 flex items-center justify-center">
              <FaWineBottle className="text-gray-400" />
            </div>
          )}
        </div>
      )
    }
  ];




  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold text-navy-700 mb-2">
                Bottle Inventory
              </h1>
              <p className="text-lg text-secondary">
                Manage and track your alcohol inventory
              </p>
            </div>

            <div className="flex items-center gap-3">


            </div>

            <ViewMode
              viewType={viewType}
              setViewType={setViewType}
            />
          </div>
        </div>

        {/* Filters
        <BottleFilters
          filters={filters}
          onFiltersChange={setFilters}
          onReset={resetFilters}
        /> */}
        <div>
          <Search
            value={filters.search}
            onChange={(value) => setFilters({ ...filters, search: value })}
            placeholder="Search bottles..."
          />
         </div> 

        {/* Loading Overlay */}
        {loading && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-8 flex flex-col items-center">
              <FaSync className="text-4xl text-primary animate-spin mb-4" />

              <p className="text-sm text-gray-500 mt-2">
                Please wait while we update your inventory
              </p>
            </div>
          </div>
        )}

        {/* Results Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-primary">
            {filteredBottles.length} Bottles Found
          </h2>
          {filters.search && (
            <p className="text-secondary">
              Showing results for "{filters.search}"
            </p>
          )}
        </div>

        {/* Bottles Grid/List */}
        {filteredBottles.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl shadow-lg">
            <FaWineBottle className="text-6xl text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No bottles found</h3>
            <p className="text-gray-500">Try adjusting your filters or add new bottles to your inventory.</p>
          </div>
        ) : viewType === 'grid' ? (
          (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredBottles.map(bottle => (
              <BottleCard
                key={bottle.id}
                bottle={bottle}
                // onEdit={(id) => handleBottleAction('edit', id)}
                // onDelete={(id) => handleBottleAction('delete', id)}
                // onView={(id) => handleBottleAction('view', id)}
                onClick={() => navigate(`/inventory/${bottle.id}`)}
              />
            ))}
          </div>
        )
        ): (
          <div className="overflow-x-auto">
            <Table<Bottle>
             data={filteredBottles}
              columns={tableColumns}
              onRowClick={(bottle) => navigate(`/inventory/${bottle.id}`)}
              isLoading={loading}
              emptyMessage="No bottles found matching your criteria."
              keyExtractor={(bottle: any) => bottle.id}
             />
          </div>
        )}
      </div>



      {/* Toast de Error */}
      {error && (
        <Toast
          type='error'
          message={error}
          onClose={clearMessages}
        />
      )}

      {/* Toast de Éxito */}
      {successMessage && (
        <Toast
          type='success'
          message={successMessage}
          onClose={clearMessages}
        />
      )}
    </div>
  );
}