import { useEffect, useState } from "react";
import { useInventories } from "@/context/InventoryContext";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import {
  FaBoxOpen,
  FaExclamationTriangle,
  FaWineBottle,
  FaChartLine,
  FaSyncAlt,
  FaWarehouse,
  FaWineGlass,
  FaBeer,
  FaCocktail,
  FaBoxes,
} from "react-icons/fa";
import {
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { useUser } from "@/hooks/useUser";
import { useBottlesCatalog } from "@/context/BottlesCatalogProvider";
import { useClients } from "@/context/ClientContext";
import { usePqr } from "@/context/PqrContext";

// Simple full-screen / container loader used while dashboard data loads
const PageLoader: React.FC<{ message?: string }> = ({ message = "Loading dashboard..." }) => (
  <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-sm">
    <div className="flex flex-col items-center">
      <svg
        className="animate-spin h-12 w-12 text-indigo-500"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
      </svg>
      <div className="mt-3 text-sm text-slate-700">{message}</div>
    </div>
  </div>
);

// Card para mostrar información de categorías
const CategoryCard: React.FC<{
  title: string;
  totalInventory: number;
  lowStockItems: number;
  currentCost: number;
  icon: React.ReactNode;
  className?: string;
}> = ({ title, totalInventory, lowStockItems, currentCost, icon, className = "" }) => (
  <div className={`bg-white p-4 rounded-lg shadow-md ${className}`}>
    <div className="flex justify-between items-start mb-4">
      <div>
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
      </div>
      <div className="bg-gray-100 p-2 rounded-full">{icon}</div>
    </div>
    <div className="space-y-3">
      <div>
        <div className="text-sm text-gray-500">Total Inventory</div>
        <div className="text-xl font-bold text-gray-900">{totalInventory}</div>
      </div>
      <div>
        <div className="text-sm text-gray-500">Low Stock Items</div>
        <div className="text-lg font-medium text-amber-600">{lowStockItems}</div>
      </div>
      <div>
        <div className="text-sm text-gray-500">Current Cost</div>
        <div className="text-lg font-medium text-emerald-600">${currentCost}</div>
      </div>
    </div>
  </div>
);

export default function Dashboard() {
  const { user, loading: userLoading } = useUser();
  const pqrCtx = usePqr();
  const clientsCtx = useClients();
  const bottlesCtx = useBottlesCatalog();

  // Estado para datos de admin
  const [adminStats, setAdminStats] = useState({
    totalClients: "—",
    activeClients: "—",
    totalPqrs: "—",
    totalBottles: "—",
  });

  const [isLoadingAdminData, setIsLoadingAdminData] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const {
    dashboardData,
    fetchDashboard,
    loading
  } = useInventories();

  // Cargar datos del dashboard cuando cambia el usuario
  useEffect(() => {
    if (userLoading) {
      return;
    }

    if (user !== null && !user.isSuperAdmin) {
      fetchDashboard();
    } else if (user !== null && user.isSuperAdmin) {
      loadAdminDashboardData();
    }
  }, [user, userLoading]);

  // Función para actualizar datos del dashboard
  const refreshDashboard = async () => {
    setIsRefreshing(true);
    try {
      await fetchDashboard();
    } finally {
      setIsRefreshing(false);
    }
  };

  // Función para cargar datos del dashboard admin
  const loadAdminDashboardData = async () => {
    if (!user?.isSuperAdmin) return;

    setIsLoadingAdminData(true);
    
    try {
      // PQRs
      let pqrsTotal = "—";
      try {
        const resp = await pqrCtx.fetchPaginatedPqrs?.({ page: 1, limit: 1 });
        const respTotal = (resp as any)?.pagination?.totalItems;
        pqrsTotal = String(respTotal || 0);
      } catch (e) {
        console.error("Error loading Registration request:", e);
      }

      // Clients
      let clientsTotal = "—";
      try {
        const resp = await clientsCtx.fetchPaginatedClients?.({ page: 1, limit: 1 });
        const respTotal = (resp as any)?.pagination?.totalItems;
        clientsTotal = String(respTotal|| 0);
      } catch (e) {
        console.error("Error loading clients:", e);
      }

      // Bottles
      let bottlesTotal = "—";
      try {
        const resp = await bottlesCtx.refreshData?.({ page: 1, limit: 1 });
        const respTotal = (resp as any)?.pagination?.totalItems;
        bottlesTotal = String(respTotal || 0);
      } catch (e) {
        console.error("Error loading bottles:", e);
      }

      setAdminStats({
        totalClients: clientsTotal,
        activeClients: clientsTotal, // same value for now
        totalPqrs: pqrsTotal,
        totalBottles: bottlesTotal,
      });
    } catch (err) {
      console.error("General error:", err);
    } finally {
      setIsLoadingAdminData(false);
    }
  };

  // Transformar datos de estaciones para el gráfico de barras
  const transformStationDataForChart = () => {
    if (!dashboardData?.stationInventory) return [];
    
    return dashboardData.stationInventory.map(item => ({
      name: item.station,
      bottles: item.bottleCount,
      fill: '#3b82f6', // Color consistente para todas las barras
    }));
  };

  // Renderizado condicional basado en el rol del usuario
  if (user?.isSuperAdmin) {
    return (
      <div className="relative bg-gray-50 min-h-screen p-4 sm:p-6">
        {/* show loader overlay while user/inventories/admin data is loading */}
        {(loading || userLoading || isLoadingAdminData) && <PageLoader message="Loading dashboard..." />}
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
                Admin Dashboard
              </h1>
              <p className="text-gray-600">
                System overview
              </p>
            </div>
            <button 
              onClick={loadAdminDashboardData}
              disabled={isLoadingAdminData}
              className={`px-4 py-2 rounded-md text-white transition flex items-center justify-center space-x-2
                ${isLoadingAdminData 
                  ? "bg-gray-400 cursor-not-allowed" 
                  : "bg-navy hover:brightness-90"
                }`}
            >
              {isLoadingAdminData ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Refreshing...</span>
                </span>
              ) : (
                <span className="flex items-center">
                  <FaSyncAlt className="mr-2" />
                  <span>Refresh data</span>
                </span>
              )}
            </button>
          </div>

          {isLoadingAdminData && (
            <div className="mb-4 bg-blue-50 text-blue-700 p-3 rounded-md flex items-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Loading system data...
            </div>
          )}

          {/* Admin Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            <SummaryCard
              title="Total Clients"
              value={adminStats.totalClients}
              subtitle="Registered clients in the system"
              icon={<FaChartLine className="text-indigo-500" size={20} />}
              className="bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200"
            />
            
            <SummaryCard
              title="Total Registration request"
              value={adminStats.totalPqrs}
              subtitle="Support requests"
              icon={<FaBoxOpen className="text-emerald-500" size={20} />}
              className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200"
            />
            
            <SummaryCard
              title="Total Bottles"
              value={adminStats.totalBottles}
              subtitle="Bottles in catalog"
              icon={<FaWineBottle className="text-purple-500" size={20} />}
              className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200"
            />
          </div>

          {/* Quick Access */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Quick Access
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <a href="/client" className="bg-white p-4 rounded-lg shadow-md border border-gray-100 hover:border-indigo-300 transition flex items-center">
                <div className="bg-indigo-100 p-3 rounded-full mr-4">
                  <FaChartLine className="text-indigo-500" size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Manage Clients</h3>
                  <p className="text-sm text-gray-500">Manage users and companies</p>
                </div>
              </a>
              
              <a href="/pqr" className="bg-white p-4 rounded-lg shadow-md border border-gray-100 hover:border-emerald-300 transition flex items-center">
                <div className="bg-emerald-100 p-3 rounded-full mr-4">
                  <FaBoxOpen className="text-emerald-500" size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Manage Registration request</h3>
                  <p className="text-sm text-gray-500">Review support requests</p>
                </div>
              </a>
              
              <a href="/catalog" className="bg-white p-4 rounded-lg shadow-md border border-gray-100 hover:border-purple-300 transition flex items-center">
                <div className="bg-purple-100 p-3 rounded-full mr-4">
                  <FaWineBottle className="text-purple-500" size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Manage Bottles</h3>
                  <p className="text-sm text-gray-500">Manage product catalog</p>
                </div>
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Dashboard normal para usuarios no superAdmin
  return (
    <div className="relative bg-gray-50 min-h-screen p-4 sm:p-6">
      {/* show loader overlay while data is loading */}
      {(loading || userLoading) && <PageLoader message="Loading dashboard..." />}
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
              Inventory Dashboard
            </h1>
            <p className="text-gray-600">
              Welcome back to your inventory overview.
            </p>
          </div>
          <button 
            onClick={refreshDashboard}
            disabled={isRefreshing}
            className={`px-4 py-2 rounded-md text-white transition flex items-center justify-center space-x-2
              ${isRefreshing 
                ? "bg-gray-400 cursor-not-allowed" 
                : "bg-navy hover:brightness-90"
              }`}
          >
            {isRefreshing ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Refreshing...</span>
              </span>
            ) : (
              <span className="flex items-center">
                <FaSyncAlt className="mr-2" />
                <span>Refresh data</span>
              </span>
            )}
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <SummaryCard
            title="Total Inventory"
            value={dashboardData?.summary.totalItems || 0}
            subtitle="Items in inventory"
            icon={<FaBoxOpen className="text-blue-500" size={20} />}
            className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200"
          />

          <SummaryCard
            title="Stations"
            value={dashboardData?.summary.stationCount || 0}
            subtitle="Active stations"
            icon={<FaWarehouse className="text-amber-500" size={20} />}
            className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200"
          />

          <SummaryCard
            title="Categories"
            value={dashboardData?.summary.totalCategories || 0}
            subtitle="Product categories"
            icon={<FaChartLine className="text-indigo-500" size={20} />}
            className="bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200"
          />

          <SummaryCard
            title="Low Stock Items"
            value={
              Object.values(dashboardData?.categories || {}).reduce(
                (total, category) => total + (category.lowStockItems || 0),
                0
              )
            }
            subtitle="Needs attention"
            icon={<FaExclamationTriangle className="text-red-500" size={20} />}
            className="bg-gradient-to-br from-red-50 to-red-100 border-red-200"
          />
        </div>

        {/* Inventory Status Chart */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Gráfico 1: Distribución de inventario por estado */}
          <div className="bg-white p-4 rounded-lg shadow-md border border-gray-100 overflow-visible">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">
              Inventory Status
            </h3>
            
            {/* Chart area with responsive legend */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              {/* ensure chart has explicit height on small screens so ResponsiveContainer can render */}
              <div className="w-full h-64 sm:h-[220px]">
                {dashboardData?.statusDistribution && dashboardData.statusDistribution.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={dashboardData.statusDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={32}
                        outerRadius={84}
                        dataKey="value"
                        label={({ percent }) =>
                          percent && percent > 0 ? `${Math.round(percent * 100)}%` : ""
                        }
                        labelLine={false}
                      >
                        {dashboardData.statusDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} stroke="#ffffff" strokeWidth={2} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value} bottles`, "Quantity"]} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-slate-500 bg-slate-50 rounded-md">
                    No data to display
                  </div>
                )}
              </div>
              
              {/* Legend */}
              <div className="w-full sm:w-56">
                {dashboardData?.statusDistribution && (
                  <ul className="flex flex-wrap sm:flex-col gap-2">
                    {dashboardData.statusDistribution.map((entry) => (
                      <li
                        key={entry.name}
                        className="flex items-center gap-3 bg-slate-50 px-3 py-2 rounded-md shadow-sm"
                      >
                        <span
                          className="w-3 h-3 rounded-full flex-shrink-0"
                          style={{ backgroundColor: entry.color }}
                        />
                        <div className="text-sm">
                          <div className="font-medium text-slate-800">{entry.name}</div>
                          <div className="text-xs text-slate-500">{entry.bottles} bottles • {entry.percentage}%</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          {/* Gráfico 2: Distribución por estación */}
          <div className="bg-white p-4 rounded-lg shadow-md border border-gray-100 overflow-visible">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">
              Inventory by Station
            </h3>
            
            <div className="w-full h-64 sm:h-[220px]">
              {dashboardData?.stationInventory && dashboardData.stationInventory.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={transformStationDataForChart()}
                    margin={{
                      top: 5,
                      right: 30,
                      left: 20,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="bottles" fill="#3b82f6" name="Bottles" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-sm text-slate-500 bg-slate-50 rounded-md">
                  No station data to display
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Category Cards */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Inventory by Category
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {dashboardData?.categories && (
              <>
                <CategoryCard
                  title="Liquor"
                  totalInventory={dashboardData.categories["Liquor"]?.totalInventory || 0}
                  lowStockItems={dashboardData.categories["Liquor"]?.lowStockItems || 0}
                  currentCost={dashboardData.categories["Liquor"]?.currentCost || 0}
                  icon={<FaCocktail className="text-purple-500" size={20} />}
                  className="border-l-4 border-purple-500"
                />
                
                <CategoryCard
                  title="Beer"
                  totalInventory={dashboardData.categories["Beer"]?.totalInventory || 0}
                  lowStockItems={dashboardData.categories["Beer"]?.lowStockItems || 0}
                  currentCost={dashboardData.categories["Beer"]?.currentCost || 0}
                  icon={<FaBeer className="text-amber-500" size={20} />}
                  className="border-l-4 border-amber-500"
                />
                
                <CategoryCard
                  title="Wine"
                  totalInventory={dashboardData.categories["Wine"]?.totalInventory || 0}
                  lowStockItems={dashboardData.categories["Wine"]?.lowStockItems || 0}
                  currentCost={dashboardData.categories["Wine"]?.currentCost || 0}
                  icon={<FaWineGlass className="text-red-500" size={20} />}
                  className="border-l-4 border-red-500"
                />
                
                <CategoryCard
                  title="Supplies"
                  totalInventory={dashboardData.categories["Supplies"]?.totalInventory || 0}
                  lowStockItems={dashboardData.categories["Supplies"]?.lowStockItems || 0}
                  currentCost={dashboardData.categories["Supplies"]?.currentCost || 0}
                  icon={<FaBoxes className="text-blue-500" size={20} />}
                  className="border-l-4 border-blue-500"
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}