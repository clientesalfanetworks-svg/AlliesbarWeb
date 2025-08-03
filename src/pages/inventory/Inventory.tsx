import { useState, useMemo } from 'react';
import { FaWineBottle, FaSync } from 'react-icons/fa';
import BottleCard from "@/components/ui/BottleCard";
import BottleFilters from "@/components/bottles/BottleFilters";
import { useBottles } from '@/context/BottlesContext';
import { Toast } from '@/components/ui/Toast';
import { useNavigate } from 'react-router-dom';
import InventoryHeader from '@/components/bottles/InventoryHeader';
import AddBottleModal from '@/components/bottles/AddBottleModal';
import { useStationContext } from '@/context/StationContext';
import AddBottleDetailsModal from '@/components/bottles/AddBottleDetailsModal';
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
  const { stations, fetchStations } = useStationContext();
  const [viewType, setViewType] = useState<ViewType>('grid');

  const navigate = useNavigate();

  // Pagination and filters
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    status: '',
    priceRange: [0, 1000] as [number, number],
    sortBy: 'name'
  });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Multi-step modal state
  const [modalStep, setModalStep] = useState<'select' | 'details' | 'final' | null>(null);
  const [selectedBottleId, setSelectedBottleId] = useState<string | null>(null);
  const [detailsData, setDetailsData] = useState<any>(null);

  // Open modal flow
  const handleOpenAddModal = () => {
    setModalStep('select');
    setIsAddModalOpen(true);
    setSelectedBottleId(null);
    setDetailsData(null);
    fetchStations();
  };

  // Close all modals
  const handleCloseAllModals = () => {
    setIsAddModalOpen(false);
    setModalStep(null);
    setSelectedBottleId(null);
    setDetailsData(null);
  };

  // Handle details next (from AddBottleDetailsModal)
  const handleDetailsNext = (data: any) => {
    setDetailsData(data);
    setModalStep('final');
  };

  // Placeholder for final step/modal
  const FinalStepModal = ({ open, onClose }: { open: boolean; onClose: () => void }) => (
    open ? (
      <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-2xl w-full max-w-md flex flex-col items-center p-8">
          <h2 className="text-lg font-bold text-navy-700 mb-4">Final Step (Placeholder)</h2>
          <pre className="bg-gray-100 rounded p-2 w-full text-xs mb-4 text-left overflow-x-auto">{JSON.stringify(detailsData, null, 2)}</pre>
          <button onClick={onClose} className="bg-navy-700 text-white px-4 py-2 rounded hover:bg-navy-800">Close</button>
        </div>
      </div>
    ) : null
  );

  // Filter and sort bottles
  const filteredBottles = useMemo(() => {
    let filtered = bottles.filter(bottle => {
      const matchesSearch = bottle.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        bottle.brand.toLowerCase().includes(filters.search.toLowerCase());
      const matchesType = !filters.type || bottle.type === filters.type;
      const matchesStatus = !filters.status || bottle.status === filters.status;
      return matchesSearch && matchesType && matchesStatus;
    });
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

  // Reset filters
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




  // Loader
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#092360] mb-4"></div>
          <p className="text-gray-600">Loading inventory...</p>
        </div>
      </div>
    );
  }

  // Error
  if (error) {
    return (
      <div className="text-center p-8">
        <p className="text-red-500 mb-4">{error}</p>
        <button 
          onClick={clearMessages}
          className="px-4 py-2 bg-accent text-white rounded-md hover:bg-accent-dark transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md">
      {/* Header with title, counter, and add button */}
      <InventoryHeader onAddBottle={handleOpenAddModal} 
        toggleViewMode={setViewType}
        viewType={viewType}
      />
      {/* Multi-step Add Bottle Modal Flow */}
      {isAddModalOpen && modalStep === 'select' && (
        <AddBottleModal
          open={isAddModalOpen}
          onClose={handleCloseAllModals}
          // Pass handler to move to next step
          onBottleSelected={(bottleId) => {
            setSelectedBottleId(bottleId);
            setModalStep('details');
          }}
          stations={stations.map(s => ({ id: s.id!, name: s.type }))}
        />
      )}
      {isAddModalOpen && modalStep === 'details' && selectedBottleId && (
        <AddBottleDetailsModal
          open={isAddModalOpen}
          onClose={handleCloseAllModals}
          idBottle={selectedBottleId}
          stations={stations.map(s => ({ id: s.id!, name: s.type }))}
          onNext={handleDetailsNext}
        />
      )}
      {isAddModalOpen && modalStep === 'final' && (
        <FinalStepModal open={isAddModalOpen} onClose={handleCloseAllModals} />
      )}
      {/* Search and filters */}
      <div className="p-4 border-b border-gray-200">
        {/* <BottleFilters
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