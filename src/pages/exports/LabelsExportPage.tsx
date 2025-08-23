import React, { useState } from 'react';
import { useBottleLabelManager } from '@/hooks/useBottleLabelManager';
import { labelExportService } from '@/services/labelExportService';
import { FaFileDownload, FaPrint, FaFilter, FaCheck } from 'react-icons/fa';
import Loader from '../../components/ui/Loader';

const LabelsExportPage: React.FC = () => {
  const manager = useBottleLabelManager();
  const [isExporting, setIsExporting] = useState(false);
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  const [selectedPaperSize, setSelectedPaperSize] = useState<'58mm' | '80mm'>('58mm');
  const [exportFormat, setExportFormat] = useState<'print' | 'pdf'>('print');
  
  const { 
    isLoading, 
    error, 
    labels,
    filteredCount,
    totalCount,
    searchTerm,
    setSearchTerm,
    categoryFilter,
    setCategoryFilter,
    categories
  } = manager;

  const handleExport = async () => {
    if (labels.length === 0 || isLoading || isExporting) return;
    
    setIsExporting(true);
    
    try {
      if (exportFormat === 'print') {
        // Use the export service to print the labels
        labelExportService.printLabels(labels);
      } else {
        // For PDF export, you could implement PDF generation in the future
        // For now, we'll just use the print functionality
        labelExportService.printLabels(labels);
      }
    } catch (error) {
      console.error("Error exporting labels:", error);
    } finally {
      setIsExporting(false);
    }
  };
  
  if (isLoading) {
    return <Loader />;
  }
  
  if (error) {
    return (
      <div className="text-center p-8">
        <p className="text-red-500 mb-4">{error}</p>
      </div>
    );
  }
  
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Export Bottle Labels</h1>
        <p className="text-gray-500">
          Export and print labels for your bottles based on your filter criteria.
        </p>
      </header>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="col-span-1 md:col-span-2">
          {/* Search and filters */}
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-4">
            <h2 className="text-lg font-medium text-gray-700 mb-4">Filter Labels</h2>
            
            <div className="space-y-4">
              {/* Search input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Search
                </label>
                <input
                  type="text"
                  className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
                  placeholder="Search by name, brand, barcode..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              {/* Category filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="">All categories</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          
          {/* Export options */}
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-700">Export Options</h2>
              
              <button 
                type="button"
                className="text-sm text-accent flex items-center"
                onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
              >
                {showAdvancedOptions ? 'Hide' : 'Show'} Advanced Options
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              {/* Basic options */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Export Format
                </label>
                <div className="flex space-x-2">
                  <button
                    type="button"
                    className={`flex items-center justify-center px-4 py-2 rounded-lg flex-1 ${
                      exportFormat === 'print' 
                        ? 'bg-accent text-white'
                        : 'bg-white border border-gray-300 text-gray-700'
                    }`}
                    onClick={() => setExportFormat('print')}
                  >
                    <FaPrint className="mr-2" />
                    Print
                  </button>
                  <button
                    type="button"
                    className={`flex items-center justify-center px-4 py-2 rounded-lg flex-1 ${
                      exportFormat === 'pdf'
                        ? 'bg-accent text-white'
                        : 'bg-white border border-gray-300 text-gray-700'
                    }`}
                    onClick={() => setExportFormat('pdf')}
                  >
                    <FaFileDownload className="mr-2" />
                    PDF
                  </button>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Label Size
                </label>
                <div className="flex space-x-2">
                  <button
                    type="button"
                    className={`flex items-center justify-center px-4 py-2 rounded-lg flex-1 ${
                      selectedPaperSize === '58mm'
                        ? 'bg-accent text-white'
                        : 'bg-white border border-gray-300 text-gray-700'
                    }`}
                    onClick={() => setSelectedPaperSize('58mm')}
                  >
                    58mm
                    {selectedPaperSize === '58mm' && <FaCheck className="ml-2" />}
                  </button>
                  <button
                    type="button"
                    className={`flex items-center justify-center px-4 py-2 rounded-lg flex-1 ${
                      selectedPaperSize === '80mm'
                        ? 'bg-accent text-white'
                        : 'bg-white border border-gray-300 text-gray-700 opacity-50 cursor-not-allowed'
                    }`}
                    onClick={() => setSelectedPaperSize('80mm')}
                    disabled={true}
                  >
                    80mm (Coming Soon)
                  </button>
                </div>
              </div>
            </div>
            
            {/* Advanced options */}
            {showAdvancedOptions && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <h3 className="text-sm font-medium text-gray-700 mb-2">Advanced Options</h3>
                
                <p className="text-sm text-gray-500 mb-4">
                  Additional export options will be available soon.
                </p>
              </div>
            )}
          </div>
        </div>
        
        {/* Preview and export button */}
        <div className="col-span-1">
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 h-full flex flex-col">
            <h2 className="text-lg font-medium text-gray-700 mb-4">Summary</h2>
            
            <div className="flex-grow space-y-4">
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <h3 className="text-sm font-medium text-gray-500 mb-2">Selected Labels</h3>
                <p className="text-2xl font-bold text-gray-800">
                  {filteredCount} <span className="text-sm text-gray-500 font-normal">of {totalCount}</span>
                </p>
              </div>
              
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <h3 className="text-sm font-medium text-gray-500 mb-2">Filters Applied</h3>
                <div className="space-y-2">
                  {searchTerm && (
                    <div className="flex items-center text-sm">
                      <FaFilter className="text-gray-400 mr-2" />
                      <span className="text-gray-700">Search: <strong>{searchTerm}</strong></span>
                    </div>
                  )}
                  
                  {categoryFilter && (
                    <div className="flex items-center text-sm">
                      <FaFilter className="text-gray-400 mr-2" />
                      <span className="text-gray-700">Category: <strong>{categoryFilter}</strong></span>
                    </div>
                  )}
                  
                  {!searchTerm && !categoryFilter && (
                    <p className="text-sm text-gray-500">No filters applied</p>
                  )}
                </div>
              </div>
            </div>
            
            <div className="mt-4">
              <button
                type="button"
                className={`w-full flex items-center justify-center px-4 py-3 rounded-lg text-white font-medium ${
                  isLoading || isExporting || labels.length === 0
                    ? 'bg-gray-300 cursor-not-allowed'
                    : 'bg-accent hover:bg-accent-dark'
                }`}
                onClick={handleExport}
                disabled={isLoading || isExporting || labels.length === 0}
              >
                {isExporting ? (
                  <>
                    <FaFileDownload className="animate-pulse mr-2" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <FaFileDownload className="mr-2" />
                    Export {filteredCount} Labels
                  </>
                )}
              </button>
              
              {labels.length === 0 && (
                <p className="text-xs text-center text-red-500 mt-2">
                  No labels match your filter criteria.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Label preview */}
      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
        <h2 className="text-lg font-medium text-gray-700 mb-4">Label Preview</h2>
        
        <div className="p-4 bg-white rounded-lg border border-dashed border-gray-300 flex flex-col items-center justify-center">
          {labels.length > 0 ? (
            <div className="w-full max-w-xs">
              <div className="border border-gray-200 rounded-lg p-4 mb-2">
                <div className="flex items-center mb-3">
                  <div className="w-6 h-6 bg-gray-800 text-white rounded-full flex items-center justify-center text-sm mr-2">1</div>
                  <div>
                    <div className="text-xs font-bold uppercase">SERIAL NUMBER</div>
                    <div className="text-sm">SN: {labels[0].bottle.id || 'N/A'}</div>
                  </div>
                </div>
                
                <div className="flex items-center mb-3">
                  <div className="w-6 h-6 bg-gray-800 text-white rounded-full flex items-center justify-center text-sm mr-2">2</div>
                  <div>
                    <div className="text-xs font-bold uppercase">TYPE & BRAND</div>
                    <div className="text-sm">{labels[0].bottle.type || 'N/A'} {labels[0].bottle.brand || ''}</div>
                  </div>
                </div>
                
                <div className="flex items-center mb-3">
                  <div className="w-6 h-6 bg-gray-800 text-white rounded-full flex items-center justify-center text-sm mr-2">3</div>
                  <div>
                    <div className="text-xs font-bold uppercase">LOCATION</div>
                    <div className="text-sm">{labels[0].bottle.manufacture || 'N/A'}</div>
                  </div>
                </div>
                
                <div className="flex">
                  <div className="w-6 h-6 bg-gray-800 text-white rounded-full flex items-center justify-center text-sm mr-2">4</div>
                  <div>
                    <div className="text-xs font-bold uppercase mb-1">QR CODE</div>
                    <div className="flex">
                      <div className="w-16 h-16 bg-gray-100 flex items-center justify-center mr-2">
                        {labels[0].QR ? (
                          <img src={labels[0].QR} alt="QR Code" className="w-full h-full object-contain" />
                        ) : (
                          <div className="text-[8px] text-gray-400">QR not available</div>
                        )}
                      </div>
                      <div className="text-[10px] flex flex-col justify-center">
                        <div>SN: {labels[0].bottle.id || 'N/A'}</div>
                        <div>{labels[0].bottle.type || 'N/A'} {labels[0].bottle.brand || ''}</div>
                        <div>{labels[0].bottle.manufacture || 'N/A'}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <p className="text-xs text-gray-500 text-center">Preview shows what your labels will look like</p>
            </div>
          ) : (
            <p className="text-gray-500">No labels available to preview.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default LabelsExportPage;
