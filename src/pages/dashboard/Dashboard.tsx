import { useEffect, useState } from 'react';
import { useInventories } from '@/context/InventoryContext';
import { StatusInventory } from '@/core/models/inventory';
import SummaryCard from '@/components/ui/cards/SummaryCard';
import InventoryLevelCard from '@/components/ui/cards/InventoryLevelCard';
import ActivityCard from '@/components/ui/cards/ActivityCard';

export default function Dashboard() {
  const { 
    inventories, 
    fetchPaginatedInventories, 
    pagination,
    loading,
    updateFilters
  } = useInventories();
  
  const [inventoryValue, setInventoryValue] = useState(0);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [bottleLevels, setBottleLevels] = useState<Record<string, any>>({});

  // Cargar datos al iniciar - solo los más recientes
  useEffect(() => {
    // Configurar filtros para obtener datos ordenados por fecha reciente
    updateFilters({
      sortBy: 'updatedAt-desc', // Ordenar por más reciente primero
      limit: 10, // Limitar a solo 10 elementos por página (como muestra la API)
      page: 1
    });
    
    // Obtener los datos filtrados
    fetchPaginatedInventories();
  }, []);

  // Actualizar cálculos cuando cambian los datos del inventario
  useEffect(() => {
    if (inventories?.length > 0) {
      calculateInventoryValue();
      generateRecentActivity();
      calculateBottleLevels();
    }
  }, [inventories]);

  // Calcular el valor total del inventario basado en los datos disponibles
  const calculateInventoryValue = () => {
    const value = inventories.reduce((sum, item) => {
      return sum + (item.sale_price || 0);
    }, 0);
    
    setInventoryValue(value);
  };

  // Generar actividad reciente basada en los datos ya cargados (que ya están ordenados)
  const generateRecentActivity = () => {
    const activities = inventories.map(item => {
      // Determinar acción basada en el estado
      let action = 'Updated';
      let actionColor = 'bg-blue-100 text-blue-800';
      let quantity = '';
      
      if (item.status === StatusInventory.NEW) {
        action = 'Restocked';
        actionColor = 'bg-green-100 text-green-800';
        quantity = `+${item.remainingML || 0}`;
      } else if (item.status === StatusInventory.CHECK_OUT) {
        action = 'Used';
        actionColor = 'bg-red-100 text-red-800';
        quantity = `-${item.lastUseML || 0}`;
      }
      
      // Formatear fecha
      const date = new Date(item.updatedAt || new Date());
      const today = new Date();
      
      let formattedDate;
      if (date.toDateString() === today.toDateString()) {
        formattedDate = `Today, ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')} ${date.getHours() >= 12 ? 'PM' : 'AM'}`;
      } else {
        formattedDate = `${date.toLocaleDateString()}, ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')} ${date.getHours() >= 12 ? 'PM' : 'AM'}`;
      }
      
      return {
        item: item.bottle?.name || `Bottle #${item.id_bottle}`,
        action,
        actionColor,
        quantity,
        user: item.user?.name || `User #${item.id_user}`,
        date: formattedDate
      };
    });
      
    setRecentActivity(activities);
  };

  // Calcular niveles de botellas agrupadas por tipo/ID
  const calculateBottleLevels = () => {
    const bottleGroups: Record<string, any> = {};
    
    // Agrupar por ID de botella ya que pueden no venir las relaciones completas
    inventories.forEach(item => {
      const bottleId = item.id_bottle;
      if (bottleId === undefined || bottleId === null) {
        // Skip items with undefined/null bottleId
        return;
      }
      const bottleIdKey = String(bottleId);
      const bottleName = item.bottle?.name || `Bottle #${bottleIdKey}`;
      
      if (!bottleGroups[bottleIdKey]) {
        bottleGroups[bottleIdKey] = {
          name: bottleName,
          totalCapacity: 0,
          remaining: 0,
          count: 0,
          lastUpdated: new Date(item.updatedAt || new Date())
        };
      }
      
      // Asumimos que cada botella tiene una capacidad estándar de 750ml si no hay datos
      const bottleCapacity = item.bottle?.milliliters || 750;
      
      bottleGroups[bottleIdKey].totalCapacity += bottleCapacity;
      bottleGroups[bottleIdKey].remaining += (item.remainingML || 0);
      bottleGroups[bottleIdKey].count += 1;
      
      // Actualizar fecha si es más reciente
      const itemDate = new Date(item.updatedAt || new Date());
      if (itemDate > bottleGroups[bottleIdKey].lastUpdated) {
        bottleGroups[bottleIdKey].lastUpdated = itemDate;
      }
    });
    
    // Convertir a porcentajes y determinar estado
    const processedLevels: Record<string, any> = {};
    
    Object.keys(bottleGroups).forEach(bottleId => {
      const { name, totalCapacity, remaining, lastUpdated } = bottleGroups[bottleId];
      const percentage = Math.round((remaining / totalCapacity) * 100);
      
      let status: 'Good' | 'Low' | 'Critical' = 'Good';
      if (percentage < 20) status = 'Critical';
      else if (percentage < 40) status = 'Low';
      
      const today = new Date();
      const formattedDate = lastUpdated.toDateString() === today.toDateString() 
        ? 'Today'
        : lastUpdated.toLocaleDateString();
      
      processedLevels[name] = {
        percentage,
        status,
        lastUpdated: formattedDate
      };
    });
    
    setBottleLevels(processedLevels);
  };

  // Contar inventarios por estado
  const getLowStockCount = () => {
    return inventories.filter(item => {
      const totalCapacity = item.bottle?.milliliters || 750;
      const percentage = (item.remainingML / totalCapacity) * 100;
      return percentage < 40; // 40% o menos se considera bajo stock
    }).length;
  };

  // Contar órdenes pendientes (elementos con CHECK_OUT)
  const getPendingOrdersCount = () => {
    return inventories.filter(item => item.status === StatusInventory.CHECK_OUT).length;
  };

  // Extraer categorías populares para mostrar niveles (hasta 3)
  const topCategories = Object.keys(bottleLevels).slice(0, 3);

  return (
    <div className="bg-gray-50 min-h-screen p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Inventory Dashboard</h1>
          <p className="text-gray-600">Welcome back to your inventory overview.</p>
        </div>
        
        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <SummaryCard 
            title="Total Inventory" 
            value={pagination.totalItems} 
            trend={{ value: "+12% from last month", isPositive: true }}
          />
          
          <SummaryCard 
            title="Low Stock Items" 
            value={getLowStockCount()} 
            subtitle="Needs attention"
          />
          
          <SummaryCard 
            title="Total Value" 
            value={`$${Number(inventoryValue).toLocaleString()}`}
            trend={{ value: "+8% from last month", isPositive: true }}
          />
          
          <SummaryCard 
            title="Pending Orders" 
            value={getPendingOrdersCount()} 
            subtitle="Processing today"
          />
        </div>
        
        {/* Bottle Inventory Levels */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Bottle Inventory Levels</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {topCategories.map(category => (
              <InventoryLevelCard 
                key={category}
                title={category}
                percentage={bottleLevels[category].percentage}
                status={bottleLevels[category].status}
                lastUpdated={bottleLevels[category].lastUpdated}
              />
            ))}
          </div>
        </div>
        
        {/* Recent Activity */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Activity</h2>
          <ActivityCard 
            title="Recent Activity"
            activities={recentActivity}
          />
        </div>

        {/* Loading indicator */}
        {loading && (
          <div className="flex justify-center my-8">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-accent"></div>
          </div>
        )}
      </div>
    </div>
  );
}