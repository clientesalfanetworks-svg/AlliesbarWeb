import React, { useState } from 'react';
import { useInventoryLabelManager } from '@/hooks/useInventoryLabelManager';
import InventoryLabelHeader from './InventoryLabelHeader';
import InventoryLabelSearch from './InventoryLabelSearch';
import InventoryLabelGrid from './InventoryLabelGrid';
import InventoryLabelTable from './InventoryLabelTable';
import InventoryLabelPagination from './InventoryLabelPagination';
import InventoryLabelDetailModal from './InventoryLabelDetailModal';
import ExportInventoryLabelsButton from './ExportInventoryLabelsButton';
import { FaSync } from 'react-icons/fa';
import type { LabelInventory } from '@/core/models/labelInventory';
import Loader from '../ui/Loader';

const InventoryLabelManager: React.FC = () => {
  const manager = useInventoryLabelManager();
  const [isSynchronizing, setIsSynchronizing] = useState(false);
  const [selectedLabel, setSelectedLabel] = useState<LabelInventory | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openLabelDetail = (label: LabelInventory) => {
    setSelectedLabel(label);
    setIsModalOpen(true);
  };
  const closeModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedLabel(null), 300);
  };
  const handleSynchronizeLabels = async () => {
    if (isSynchronizing) return;
    setIsSynchronizing(true);
    try {
      await manager.synchronizeInventories();
      await manager.refreshData();
    } catch (error) {
      console.error('Error synchronizing inventory labels:', error);
    } finally {
      setIsSynchronizing(false);
    }
  };
  const {
    isLoading,
    error,
    viewType,
    labels,
    filteredCount,
    totalCount,
    refreshData,
  } = manager;
  if (isLoading) return <Loader />;
  if (error) {
    return (
      <div className="text-center p-8">
        <p className="text-red-500 mb-4">{error}</p>
        <button onClick={refreshData} className="px-4 py-2 bg-accent text-white rounded-md hover:bg-accent-dark transition-colors">Retry</button>
      </div>
    );
  }
  return (
    <div className="bg-white rounded-lg shadow-md">
      {/* Header with view controllers and synchronization */}
      <div className="border-b border-gray-200">
        <div className="p-4 flex flex-col sm:flex-row justify-between items-center">
          <div className="flex-1 mb-3 sm:mb-0">
            <InventoryLabelHeader
              viewType={viewType}
              setViewType={manager.setViewType}
              filteredCount={filteredCount}
              totalCount={totalCount}
            />
          </div>
          <div className="flex items-center space-x-2">
            <ExportInventoryLabelsButton 
              labels={labels}
              isLoading={isLoading || isSynchronizing}
            />
            <button 
              className={`
                flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200
                ${isSynchronizing || isLoading
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }
              `}
              onClick={handleSynchronizeLabels} 
              title="Synchronize Labels"
              disabled={isSynchronizing || isLoading}
            >
              <FaSync className={`mr-1.5 h-3.5 w-3.5 ${isSynchronizing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">
                {isSynchronizing ? 'Synchronizing...' : 'Synchronize'}
              </span>
            </button>
          </div>
        </div>
      </div>
      {/* Search and filters */}
      <div className="p-4 border-b border-gray-200">
        <InventoryLabelSearch
          searchTerm={manager.searchTerm}
          setSearchTerm={manager.setSearchTerm}
          statusFilter={manager.statusFilter}
          setStatusFilter={manager.setStatusFilter}
          statuses={manager.statuses}
          sortOption={manager.sortOption}
          setSortOption={manager.setSortOption}
        />
      </div>
      {/* Main content */}
      {labels.length === 0 ? (
        <div className="text-center py-12 px-4">
          <p className="text-gray-500 text-lg">No labels found matching your search criteria.</p>
        </div>
      ) : (
        <div className="p-4">
          {viewType === 'grid' ? (
            <InventoryLabelGrid 
              labels={labels} 
              onLabelClick={openLabelDetail} 
            />
          ) : (
            <InventoryLabelTable 
              labels={labels} 
              sortOption={manager.sortOption}
              setSortOption={manager.setSortOption}
              onLabelClick={openLabelDetail}
            />
          )}
        </div>
      )}
      {/* Pagination */}
      <div className="p-4 border-t border-gray-200">
        <InventoryLabelPagination
          currentPage={manager.currentPage}
          totalPages={manager.totalPages}
          setCurrentPage={manager.setCurrentPage}
          itemsPerPage={manager.itemsPerPage}
          setItemsPerPage={manager.setItemsPerPage}
        />
      </div>
      {/* Details modal */}
      <InventoryLabelDetailModal 
        isOpen={isModalOpen}
        onClose={closeModal}
        label={selectedLabel}
      />
    </div>
  );
};

export default InventoryLabelManager;
