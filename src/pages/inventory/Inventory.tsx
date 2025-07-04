import { useState, useMemo } from 'react';
import { FaPlus, FaDownload, FaWineBottle } from 'react-icons/fa';
import BottleCard from "@/components/ui/BottleCard";
import BottleFilters from "@/components/bottles/BottleFilters"
import { useBottles } from '@/context/BottlesContext';
import CreateBottleForm from '@/components/bottles/CreateBottleForm';

export default function Inventory() {
  // const [bottles] = useState(mockBottles);
  const { bottles } = useBottles();
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    status: '',
    priceRange: [0, 1000] as [number, number],
    sortBy: 'name'
  });
  const [isCreateBottle, setIsCreateBottle] = useState(false);


  // Filtrar y ordenar botellas
  const filteredBottles = useMemo(() => {
    let filtered = bottles.filter(bottle => {
      const matchesSearch = bottle.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        bottle.brand.toLowerCase().includes(filters.search.toLowerCase());
      const matchesType = !filters.type || bottle.type === filters.type;
      const matchesStatus = !filters.status || bottle.status === filters.status;
      // const matchesPrice = bottle.retailPrice >= filters.priceRange[0] && // bottle.retailPrice <= filters.priceRange[1];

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

  const handleBottleAction = (action: string, id: string) => {
    console.log(`${action} bottle with id: ${id}`);
    // Implementar acciones aquí
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold text-primary mb-2">
                Bottle Inventory
              </h1>
              <p className="text-lg text-secondary">
                Manage and track your alcohol inventory
              </p>
            </div>

            <div className="flex items-center gap-3">


              {/* Action Buttons */}
              <button className="flex items-center px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors">
                <FaDownload className="mr-2" />
                Export
              </button>

              <button className="flex items-center px-6 py-2 bg-accent-gradient text-dark font-semibold rounded-lg hover:shadow-lg hover:scale-105 transform transition-all duration-200"
              onClick={() => setIsCreateBottle(true)} title="Add Bottle"
              >
                <FaPlus className="mr-2" />
                Add Bottle
              </button>
            </div>
          </div>
        </div>


        {/* Filters */}
        <BottleFilters
          filters={filters}
          onFiltersChange={setFilters}
          onReset={resetFilters}
        />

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
        ) : (
          <div className=
            "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {filteredBottles.map(bottle => (
              <>
                <BottleCard
                  key={bottle.id}
                  {...bottle}
                  onEdit={(id) => handleBottleAction('edit', id)}
                  onDelete={(id) => handleBottleAction('delete', id)}
                  onView={(id) => handleBottleAction('view', id)}
                />
              </>
            ))}
          </div>
        )}
      </div>

      <CreateBottleForm isOpen={isCreateBottle} onClose={() => setIsCreateBottle(false)} onSuccess={() => setIsCreateBottle(false)} />
    </div>
  );
}