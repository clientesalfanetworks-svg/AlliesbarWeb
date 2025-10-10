import React, { useRef, useEffect } from 'react';

export interface StatusData {
  name: string;
  value: number;
  bottles: number;
  percentage: number;
  color: string;
}

interface StationStatusData {
  id_station: number;
  station: string;
  levelDistribution: StatusData[];
  goodLevelCount: number;
  lowLevelCount: number;
  criticalLevelCount: number;
  bottleCount: number;
}

interface StatusDistributionPreviewProps {
  statusData: StatusData[];
  stationData: StationStatusData[];
  onStatusClick?: (status: string | undefined) => void;
  onStationStatusClick?: (stationId: number, status: string) => void;
  className?: string;
  title?: string;
  showZeroValues?: boolean;
  selectedStatus?: string;
  onClose: () => void;
}

const StatusDistributionPreview: React.FC<StatusDistributionPreviewProps> = ({
  statusData,
  stationData,
  onStatusClick,
  onStationStatusClick,
  className = "",
  title = "Inventory by Status",
  showZeroValues = false,
  selectedStatus,
  onClose,
}) => {
  const previewRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (previewRef.current && !previewRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onClose]);
  
  // Filter status with non-zero values if showZeroValues is false
  const filteredStatusData = statusData.filter(status => 
    showZeroValues || status.bottles > 0
  );

  // Filter stations with relevant data for the selected status
  const filteredStationData = stationData.filter(station => {
    if (selectedStatus) {
      const relevantStatus = station.levelDistribution.find(s => s.name === selectedStatus);
      return relevantStatus && (showZeroValues || relevantStatus.value > 0);
    }
    return station.goodLevelCount > 0 || station.lowLevelCount > 0 || station.criticalLevelCount > 0;
  });

  // If nothing to show, return null
  if (filteredStatusData.length === 0) {
    return null;
  }

  // Function to get status count for a station based on status name
  const getStatusCount = (station: StationStatusData, statusName: string): number => {
    switch(statusName) {
      case "Good level": return station.goodLevelCount;
      case "Low level": return station.lowLevelCount;
      case "Critical level": return station.criticalLevelCount;
      default: return 0;
    }
  };

  // Function to navigate to inventory filtered by status
  const navigateToInventoryWithStatusFilter = (status: string) => {
    // Map status names to filter values
    const statusFilterMap: Record<string, string> = {
      "Good level": "good",
      "Low level": "low",
      "Critical level": "critical"
    };
    
    const statusFilter = statusFilterMap[status];
    if (statusFilter) {
      window.location.href = `/inventory?mode=status-filter&status=${statusFilter}`;
    }
  };

  // Function to navigate to inventory filtered by station and status
  const navigateToInventoryWithStationStatusFilter = (stationId: number, status: string) => {
    // Map status names to filter values
    const statusFilterMap: Record<string, string> = {
      "Good level": "good",
      "Low level": "low",
      "Critical level": "critical"
    };
    
    const statusFilter = statusFilterMap[status];
    if (statusFilter) {
      window.location.href = `/inventory?mode=station-status-filter&stationId=${stationId}&status=${statusFilter}`;
    }
  };
  
  return (
    <div 
      ref={previewRef}
      className={`bg-white rounded-lg shadow-xl border border-gray-200 p-4 ${className} animate-fade-in`}
      style={{ zIndex: 50, position: 'relative', width: '280px' }}
    >
      <div className="flex justify-between items-center mb-3 pb-2 border-b border-gray-200">
        <h4 className="text-sm font-semibold text-gray-700 flex items-center">
          {selectedStatus ? (
            <>
              <div 
                className="w-3 h-3 rounded-full mr-2" 
                style={{ 
                  backgroundColor: statusData.find(s => s.name === selectedStatus)?.color || '#ccc' 
                }} 
              />
              {selectedStatus}
            </>
          ) : (
            <>
              <svg className="w-4 h-4 mr-2 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 2a8 8 0 100 16 8 8 0 000-16zm0 14a6 6 0 110-12 6 6 0 010 12z" clipRule="evenodd" />
                <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
              {title}
            </>
          )}
        </h4>
        <button 
          className="text-gray-400 hover:text-gray-600 transition-colors" 
          onClick={(e) => {
            e.stopPropagation();
            if (selectedStatus) {
              // Si hay un status seleccionado, volvemos a la vista general
              onStatusClick?.(undefined);
            } else {
              // Si estamos en la vista general, cerramos
              onClose();
            }
          }}
          aria-label={selectedStatus ? "Back" : "Close"}
        >
          {selectedStatus ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          )}
        </button>
      </div>

      {!selectedStatus ? (
        // Vista general: mostrar todos los estados
        <div className="space-y-3">
          {filteredStatusData.map((status) => (
            <div 
              key={status.name}
              onClick={(e) => {
                e.stopPropagation();
                if (onStatusClick) {
                  onStatusClick(status.name);
                } else {
                  navigateToInventoryWithStatusFilter(status.name);
                }
              }}
              className="cursor-pointer group hover:bg-gray-50 p-2 rounded-md transition-colors"
            >
              <div className="flex justify-between items-center mb-1">
                <div className="flex items-center">
                  <div 
                    className="w-3 h-3 rounded-full mr-2" 
                    style={{ backgroundColor: status.color }}
                  />
                  <span className="text-sm font-medium text-gray-700 group-hover:text-indigo-600">
                    {status.name}
                  </span>
                </div>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">
                  {status.bottles}
                </span>
              </div>
              
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full"
                  style={{ 
                    width: `${status.percentage}%`, 
                    backgroundColor: status.color 
                  }}
                />
              </div>
              <div className="flex justify-between items-center mt-1">
                <span className="text-xs text-gray-500">{status.percentage}%</span>
                <span className="text-xs font-medium text-indigo-600 group-hover:underline">
                  View details
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        // Vista de estaciones para un estado específico
        <div className="space-y-4 max-h-64 overflow-auto pr-1">
          {filteredStationData.length === 0 ? (
            <div className="text-center py-3 text-gray-500 text-sm">
              No stations with {selectedStatus} inventory found
            </div>
          ) : (
            <>
              <div className="text-xs text-gray-500 mb-2">
                Showing {filteredStationData.length} station{filteredStationData.length !== 1 ? 's' : ''} with {selectedStatus}
              </div>
              
              {filteredStationData.map((station) => {
                const count = getStatusCount(station, selectedStatus);
                const relevantStatus = station.levelDistribution.find(s => s.name === selectedStatus);
                const percentage = relevantStatus?.percentage || 0;
                const color = relevantStatus?.color || "#cccccc";
                
                if (!showZeroValues && count === 0) return null;
                
                return (
                  <div 
                    key={station.id_station}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onStationStatusClick) {
                        onStationStatusClick(station.id_station, selectedStatus);
                      } else {
                        navigateToInventoryWithStationStatusFilter(station.id_station, selectedStatus);
                      }
                    }}
                    className="cursor-pointer group hover:bg-gray-50 p-3 rounded-md transition-colors border border-gray-100"
                  >
                    {/* Station header */}
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-800 group-hover:text-indigo-600 truncate max-w-[150px]" title={station.station}>
                        {station.station}
                      </span>
                      <div className="flex items-center">
                        <div className="text-xs bg-gray-100 px-1.5 py-0.5 rounded mr-1.5">
                          {station.bottleCount} total
                        </div>
                      </div>
                    </div>
                    
                    {/* Selected status highlight */}
                    <div className="mb-2 flex items-center justify-between bg-gray-50 p-2 rounded">
                      <div className="flex items-center">
                        <div 
                          className="w-3 h-3 rounded-full mr-2" 
                          style={{ backgroundColor: color }}
                        />
                        <span className="text-sm font-medium" style={{ color }}>
                          {selectedStatus}
                        </span>
                      </div>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{
                        backgroundColor: `${color}20`,
                        color: color
                      }}>
                        {count}
                      </span>
                    </div>
                    
                    {/* Progress bar */}
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-500"
                        style={{ 
                          width: `${percentage}%`, 
                          backgroundColor: color
                        }}
                      />
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-xs text-gray-500">{percentage}% of station</span>
                      <span className="text-xs font-medium group-hover:underline" style={{ color }}>
                        View details
                      </span>
                    </div>
                    
                    {/* Other status counts */}
                    <div className="mt-3 pt-2 border-t border-gray-100">
                      <div className="text-xs text-gray-500 mb-1">Other levels in this station:</div>
                      <div className="flex flex-wrap gap-2">
                        {station.levelDistribution
                          .filter(s => s.name !== selectedStatus && (showZeroValues || s.value > 0))
                          .map(s => (
                            <div 
                              key={s.name} 
                              className="flex items-center text-xs px-2 py-1 rounded"
                              style={{ backgroundColor: `${s.color}10` }}
                            >
                              <div 
                                className="w-2 h-2 rounded-full mr-1.5" 
                                style={{ backgroundColor: s.color }}
                              />
                              <span style={{ color: s.color }}>{s.name}: {s.value}</span>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      )}
      
      <div 
        className="mt-3 pt-2 border-t border-gray-200 text-xs text-center text-indigo-600 font-medium hover:underline cursor-pointer"
        onClick={(e) => {
          e.stopPropagation();
          // Si hay un status seleccionado, filtramos por él
          if (selectedStatus) {
            const statusFilterMap: Record<string, string> = {
              "Good level": "good",
              "Low level": "low",
              "Critical level": "critical"
            };
            const statusFilter = statusFilterMap[selectedStatus];
            window.location.href = `/inventory?mode=status-filter&status=${statusFilter}`;
          } else {
            // Si no, vamos al inventario general
            window.location.href = '/inventory';
          }
        }}
      >
        See full inventory
      </div>

      <div 
        className="absolute bottom-[-8px] right-4 w-4 h-4 bg-white transform rotate-45 border-r border-b border-gray-200"
        style={{ zIndex: -1 }}
      ></div>
    </div>
  );
};

export default StatusDistributionPreview;