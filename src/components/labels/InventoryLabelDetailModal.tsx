import React, { useEffect, useState } from 'react';
import { FaTimes, FaWineBottle, FaGlobe, FaCalendarAlt, FaBarcode, FaQrcode, FaTags, FaWarehouse } from 'react-icons/fa';
import type { LabelInventory } from '@/core/models/labelInventory';

interface InventoryLabelDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  label: LabelInventory | null;
}

const InventoryLabelDetailModal: React.FC<InventoryLabelDetailModalProps> = ({ isOpen, onClose, label }) => {
  const [activeTab, setActiveTab] = useState<'inventory' | 'details' | 'qr' | 'pricing'>('inventory');

  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!isOpen || !label) return null;
  const { inventory, QR } = label;
  const bottle = inventory.bottle;
  const dischargeDate = inventory.discharge_date ? new Date(inventory.discharge_date).toLocaleDateString() : 'N/A';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-modalFadeIn"
        onClick={e => e.stopPropagation()}
      >
        {/* Header with background image and glass effect */}
        <div className="relative h-32 bg-gradient-to-r from-accent to-accent-dark overflow-hidden flex-shrink-0 rounded-t-2xl">
          {inventory.photo && (
            <div className="absolute inset-0">
              <img 
                src={inventory.photo} 
                alt="" 
                className="w-full h-full object-cover opacity-20"
              />
            </div>
          )}
          <div className="absolute inset-0 backdrop-blur-sm bg-black/10 flex flex-col justify-end p-4">
            <div className="flex justify-between items-start">
              <div>
                <span className="inline-block px-3 py-1 bg-white/90 text-accent text-sm font-semibold rounded-full mb-1">
                  {inventory.status}
                </span>
                <h2 className="text-xl font-bold text-navy-700">{bottle ? bottle.name : `Inventory #${inventory.id}`}</h2>
                <p className="text-navy-700 text-sm">{bottle ? bottle.brand : ''}</p>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-full">
                <button 
                  onClick={onClose}
                  className="p-2 text-white hover:text-gray-200 transition-colors"
                  aria-label="Close"
                >
                  <FaTimes className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
        {/* Navigation tabs */}
        <div className="flex border-b flex-shrink-0">
          <button 
            className={`flex-1 py-2 px-4 font-medium text-sm transition-colors ${activeTab === 'inventory' ? 'text-accent border-b-2 border-accent' : 'text-gray-500 hover:text-accent'}`}
            onClick={() => setActiveTab('inventory')}
          >
            Inventory
          </button>
          <button 
            className={`flex-1 py-2 px-4 font-medium text-sm transition-colors ${activeTab === 'details' ? 'text-accent border-b-2 border-accent' : 'text-gray-500 hover:text-accent'}`}
            onClick={() => setActiveTab('details')}
          >
            Details
          </button>
          <button 
            className={`flex-1 py-2 px-4 font-medium text-sm transition-colors ${activeTab === 'qr' ? 'text-accent border-b-2 border-accent' : 'text-gray-500 hover:text-accent'}`}
            onClick={() => setActiveTab('qr')}
          >
            QR
          </button>
          <button 
            className={`flex-1 py-2 px-4 font-medium text-sm transition-colors ${activeTab === 'pricing' ? 'text-accent border-b-2 border-accent' : 'text-gray-500 hover:text-accent'}`}
            onClick={() => setActiveTab('pricing')}
          >
            Pricing
          </button>
        </div>
        {/* Main content - scrollable area */}
        <div className="overflow-y-auto flex-grow p-4">
          {/* Inventory info */}
          {activeTab === 'inventory' && (
            <div className="space-y-4 pb-4">
              <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center">
                  <div className="flex justify-center md:w-1/3 mb-4 md:mb-0 md:mr-4">
                    {inventory.photo ? (
                      <img 
                        src={inventory.photo} 
                        alt={bottle ? bottle.name : 'Inventory'} 
                        className="h-32 w-auto object-contain rounded-lg shadow" 
                      />
                    ) : (
                      <div className="h-32 w-32 flex items-center justify-center bg-gray-100 rounded-lg">
                        <FaWarehouse className="text-gray-300 h-10 w-10" />
                      </div>
                    )}
                  </div>
                  <div className="md:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase">Barcode</p>
                      <p className="font-medium text-xs truncate"><FaBarcode className="inline mr-1" />{inventory.barcode || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase">Station</p>
                      <p className="font-medium">{inventory.station?.type || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase">Discharge Date</p>
                      <p className="font-medium">{dischargeDate}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase">Reading Type</p>
                      <p className="font-medium">{inventory.station?.type || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase">Last Use (ml)</p>
                      <p className="font-medium">{inventory.lastUseML ?? 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase">Remaining (ml)</p>
                      <p className="font-medium">{inventory.remainingML ?? 'N/A'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          {/* Details tab */}
          {activeTab === 'details' && (
            <div className="space-y-4 pb-4">
              <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
                <h3 className="text-base font-semibold text-gray-800 mb-3 flex items-center">
                  <FaWineBottle className="mr-2 text-accent" /> Bottle Details
                </h3>
                {bottle ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase">Name</p>
                      <p className="font-medium">{bottle.name}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase">Brand</p>
                      <p className="font-medium">{bottle.brand}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase">Category</p>
                      <p className="font-medium">{bottle.category}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase">Type</p>
                      <p className="font-medium">{bottle.type}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase">Content</p>
                      <p className="font-medium">{bottle.milliliters ? `${bottle.milliliters} ml` : 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase">Color</p>
                      <p className="font-medium">{bottle.color || 'N/A'}</p>
                    </div>
                  </div>
                ) : (
                  <div className="text-gray-500">No bottle details available.</div>
                )}
              </div>
              {/* Origin and manufacturing */}
              {bottle && (
                <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
                  <h3 className="text-base font-semibold text-gray-800 mb-3 flex items-center">
                    <FaGlobe className="mr-2 text-accent" /> Origin and Manufacturing
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase">Country of origin</p>
                      <p className="font-medium flex items-center">{bottle.countryOfOrigin || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase">Manufactured in</p>
                      <p className="font-medium">{bottle.manufacture || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase">Production date</p>
                      <p className="font-medium flex items-center"><FaCalendarAlt className="mr-2 text-gray-400 text-xs" />{bottle.productionDate ? new Date(bottle.productionDate).toLocaleDateString() : 'N/A'}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          {/* QR tab */}
          {activeTab === 'qr' && (
            <div className="flex flex-col items-center justify-center py-4">
              <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm w-full max-w-md">
                <h3 className="text-center text-lg font-semibold text-gray-800 mb-4 flex items-center justify-center">
                  <FaQrcode className="mr-2 text-accent" /> QR Code
                </h3>
                <div className="flex justify-center">
                  {QR ? (
                    <img 
                      src={QR} 
                      alt="QR Code" 
                      className="h-64 w-64 object-contain rounded-lg" 
                    />
                  ) : (
                    <div className="h-64 w-64 flex items-center justify-center bg-gray-100 rounded-lg">
                      <div className="text-center">
                        <FaQrcode className="h-16 w-16 text-gray-300 mx-auto" />
                        <p className="text-gray-400 mt-2">QR not available</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          {/* Pricing tab */}
          {activeTab === 'pricing' && (
            <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
              <h3 className="text-base font-semibold text-gray-800 mb-4 flex items-center">
                <FaTags className="mr-2 text-accent" /> Pricing Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <p className="text-sm font-medium text-gray-500 uppercase mb-1">Cost Price</p>
                  <p className="text-2xl font-bold text-gray-700">${inventory.cost?.toFixed(2) ?? 'N/A'}</p>
                </div>
                <div className="bg-accent/10 rounded-lg p-4 text-center">
                  <p className="text-sm font-medium text-accent uppercase mb-1">Sale Price</p>
                  <p className="text-2xl font-bold text-accent">${inventory.sale_price?.toFixed(2) ?? 'N/A'}</p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t">
                <div className="flex justify-between items-center">
                  <p className="text-sm font-medium">Current Cost</p>
                  <p className="text-sm font-bold">${inventory.current_cost?.toFixed(2) ?? 'N/A'}</p>
                </div>
              </div>
            </div>
          )}
        </div>
        {/* Footer with actions - always visible */}
        <div className="bg-gray-50 p-3 border-t flex justify-between items-center flex-shrink-0 rounded-b-2xl">
          <p className="text-xs text-gray-500">
            ID: <span className="font-mono">{inventory.id || 'Not available'}</span>
          </p>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-accent text-white text-sm rounded-lg hover:bg-accent-dark transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default InventoryLabelDetailModal;
