import { useEffect, useState } from "react";
import { useBottlesCatalog } from "@/context/BottlesCatalogProvider";
import { FaPlus, FaWineBottle, FaSearch, FaSync, FaFileImport } from "react-icons/fa";
import CreateBottleForm from "@/components/bottles/CreateBottleForm";
import ImportCsvModal from "@/components/bottles/ImportCsvModal";
import BottleCard from "@/components/ui/BottleCard";
import Loader from "@/components/ui/Loader";

const Catalog = () => {
  const { 
    bottles, 
    loading, 
    error, 
    successMessage, 
    refreshData, 
    clearMessages 
  } = useBottlesCatalog();
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filtrar botellas por búsqueda
  const filteredBottles = bottles.filter(bottle =>
    bottle.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    bottle.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    bottle.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Manejar refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshData();
    setIsRefreshing(false);
  };

  // Limpiar mensajes después de un tiempo
  useEffect(() => {
    if (successMessage || error) {
      const timer = setTimeout(() => {
        clearMessages();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, error, clearMessages]);

  if (loading){
    return <Loader />
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Container principal con padding responsive */}
      <div className="px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header responsive */}
          <div className="mb-6 sm:mb-8">
            {/* Título y acciones principales */}
            <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 mb-4">
              {/* Título */}
              <div className="flex items-center space-x-2 sm:space-x-3">
                <FaWineBottle className="text-primary-600 text-xl sm:text-2xl flex-shrink-0" />
                <h1 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-gray-800 leading-tight">
                  Bottle Catalog
                </h1>
              </div>
              
              {/* Botones de acción */}
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <button
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="flex items-center justify-center space-x-2 drop-shadow-lg px-3 py-2 sm:px-4 sm:py-2 rounded-md transition-colorstext-sm hover:bg-red-50 disabled:opacity-50 hover:cursor-pointer"
                >
                  <FaSync className={`text-sm ${isRefreshing ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
              
                <button
                  onClick={() => setIsImportModalOpen(true)}
                  className="flex items-center justify-center space-x-2 drop-shadow-lg px-3 py-2 sm:px-4 sm:py-2 rounded-md transition-colors text-sm bg-white border border-gray-200 hover:bg-gray-50"
                >
                  <FaFileImport className="text-sm" />
                  <span>Import CSV</span>
                </button>
               
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="flex items-center justify-center space-x-2 drop-shadow-lg bg-accent text-white px-3 py-2 sm:px-4 sm:py-2 rounded-md hover:bg-accent-dark transition-colors text-sm hover:cursor-pointer"
                >
                  <FaPlus className="text-sm" />
                  <span>New Bottle</span>
                </button>
              </div>
            </div>

            {/* Barra de búsqueda responsive */}
            <div className="relative w-full sm:max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaSearch className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search bottles..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-9 sm:pl-10 pr-3 py-2 sm:py-2.5 text-sm sm:text-base border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>

          {/* Mensajes responsive */}
          {error && (
            <div className="mb-4 p-3 sm:p-4 bg-red-100 border border-red-400 text-red-700 rounded text-sm sm:text-base">
              {error}
            </div>
          )}
          {successMessage && (
            <div className="mb-4 p-3 sm:p-4 bg-green-100 border border-green-400 text-green-700 rounded text-sm sm:text-base">
              {successMessage}
            </div>
          )}
          
          {/* Estadísticas responsive */}
          <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-white rounded-lg shadow-sm">
            <p className="text-xs sm:text-sm text-gray-600">
              Showing {filteredBottles.length} of {bottles.length} bottles
            </p>
          </div>

          {/* Contenido principal */}
          {filteredBottles.length === 0 ? (
            <div className="text-center py-8 sm:py-12">
              <FaWineBottle className="mx-auto text-gray-400 text-4xl sm:text-5xl md:text-6xl mb-3 sm:mb-4" />
              <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2 px-4">
                {searchTerm ? "No se encontraron botellas" : "No hay botellas disponibles"}
              </h3>
              <p className="text-sm sm:text-base text-gray-500 mb-4 px-4">
                {searchTerm 
                  ? "Intenta con otros términos de búsqueda" 
                  : "Comienza creando tu primera botella"}
              </p>
              {!searchTerm && (
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="flex items-center justify-center space-x-2 mx-auto bg-accent text-white px-4 py-2 sm:px-6 sm:py-3 rounded-md hover:bg-accent-dark transition-colors text-sm sm:text-base"
                >
                  <FaPlus />
                  <span>Create first bottle</span>
                </button>
              )}
            </div>
          ) : (
            /* Grid responsive para las botellas */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 sm:gap-4 md:gap-6">
              {filteredBottles.map((bottle) => (
                <BottleCard key={bottle.id} bottle={bottle} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal responsive */}
      <CreateBottleForm 
        onClose={() => setIsCreateModalOpen(false)} 
        isOpen={isCreateModalOpen} 
      />
      <ImportCsvModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
      />
    </div>
  );
};

export default Catalog;