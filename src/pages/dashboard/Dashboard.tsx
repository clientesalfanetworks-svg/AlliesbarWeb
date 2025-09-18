import { useEffect, useState } from "react";
import { useInventories } from "@/context/InventoryContext";
import { InventoryStatus } from "@/core/models/inventory";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import InventoryLevelCard from "@/components/ui/cards/InventoryLevelCard";
import ActivityCard from "@/components/ui/cards/ActivityCard";
import {
  FaBoxOpen,
  FaExclamationTriangle,
  FaDollarSign,
  FaWineBottle,
  FaChartLine,
  FaSyncAlt,
} from "react-icons/fa";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import { useUser } from "@/hooks/useUser";
import { useBottlesCatalog } from "@/context/BottlesCatalogProvider";
import { useClients } from "@/context/ClientContext";
import { usePqr } from "@/context/PqrContext";

// Constantes para colores
const COLORS = {
  good: "#10b981", // Verde
  low: "#f59e0b", // Ámbar
  critical: "#ef4444", // Rojo
  blue: "#3b82f6",
  primary: "#8884d8",
  secondary: "#82ca9d",
};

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

  const {
    inventories,
    fetchPaginatedInventories,
    pagination,
    loading,
    updateFilters,
  } = useInventories();

  const [totalValue, setTotalValue] = useState(0);
  const [currentCost, setCurrentCost] = useState(0);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [bottleLevels, setBottleLevels] = useState<Record<string, any>>({});
  const [statusDistribution, setStatusDistribution] = useState<any[]>([]);
  const [bottleLevelsData, setBottleLevelsData] = useState<any[]>([]);

  useEffect(() => {
    if (userLoading) {
      return;
    }

    if (user !== null && !user.isSuperAdmin) {
      updateFilters({
        sortBy: "updatedAt-desc",
        limit: 10,
        page: 1,
      });
      fetchPaginatedInventories();
    } else if (user !== null && user.isSuperAdmin) {
      // Para super admin, limpiar los datos del dashboard
      setTotalValue(0);
      setCurrentCost(0);
      setRecentActivity([]);
      setBottleLevels({});
      setStatusDistribution([]);
      setBottleLevelsData([]);
    }
  }, [user, userLoading]);

  useEffect(() => {
    // Solo calcular si hay inventarios Y el usuario NO es super admin
    if (inventories?.length > 0 && user && !user.isSuperAdmin) {
      calculateInventoryValues();
      generateRecentActivity();
      calculateBottleLevels();
      prepareChartData();
    } else if (user?.isSuperAdmin) {
      // Si es super admin, asegurar que no hay datos mostrados
      setTotalValue(0);
      setCurrentCost(0);
      setRecentActivity([]);
      setBottleLevels({});
      setStatusDistribution([]);
      setBottleLevelsData([]);
    }
  }, [inventories, user, userLoading]);

  useEffect(() => {
    if (Object.keys(bottleLevels).length > 0 && user && !user.isSuperAdmin) {
      prepareChartData();
    }
  }, [bottleLevels, user]);

  useEffect(() => {
    if (!userLoading && user?.isSuperAdmin) {
      loadAdminDashboardData();
    }
  }, [userLoading, user?.isSuperAdmin]);

  // Preparar datos para gráficas
  const prepareChartData = () => {
    // Datos para el gráfico de distribución de estado
    let good = 0,
      low = 0,
      critical = 0;

    Object.values(bottleLevels).forEach((item) => {
      if (item.status === "Critical") critical++;
      else if (item.status === "Low") low++;
      else good++;
    });

    setStatusDistribution([
      { name: "Good level", value: good, color: COLORS.good },
      { name: "Low level", value: low, color: COLORS.low },
      { name: "Critical level", value: critical, color: COLORS.critical },
    ]);

    // Datos para el gráfico de niveles de botellas
    const bottleData = Object.keys(bottleLevels)
      .slice(0, 5)
      .map((name) => ({
        name: name.length > 15 ? name.substring(0, 15) + "..." : name,
        remaining: bottleLevels[name].remaining,
        capacity: bottleLevels[name].totalCapacity,
        percentage: bottleLevels[name].percentage,
      }));

    setBottleLevelsData(bottleData);
  };

  // Calculate both total value and current cost based on remaining liquid
  const calculateInventoryValues = () => {
    let total = 0;
    let current = 0;

    inventories.forEach((item) => {
      // Full bottle price
      const itemPrice = item.sale_price || 0;
      total += itemPrice;

      // Calculate remaining value based on percentage of liquid left
      const totalCapacity = item.bottle?.milliliters || 750;
      const remaining = item.remainingML || 0;
      const percentageRemaining = remaining / totalCapacity;
      const remainingValue = itemPrice * percentageRemaining;

      current += remainingValue;
    });

    setTotalValue(total);
    setCurrentCost(current);
  };

  // Generate recent activity based on loaded data (which is already sorted)
  const generateRecentActivity = () => {
    const activities = inventories.map((item) => {
      // Determine action based on status
      let action = "Updated";
      let actionColor = "bg-blue-100 text-blue-800";
      let quantity = "";

      if (item.status === InventoryStatus.NEW) {
        action = "Restocked";
        actionColor = "bg-green-100 text-green-800";
        quantity = `+${item.remainingML || 0}ml`;
      } else if (item.status === InventoryStatus.CHECK_OUT) {
        action = "Used";
        actionColor = "bg-red-100 text-red-800";
        quantity = `-${item.lastUseML || 0}ml`;
      }

      // Format date
      const date = new Date(item.updatedAt || new Date());
      const today = new Date();

      let formattedDate;
      if (date.toDateString() === today.toDateString()) {
        formattedDate = `Today, ${date
          .getHours()
          .toString()

          .padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")} ${
          date.getHours() >= 12 ? "PM" : "AM"
        }`;
      } else {
        formattedDate = `${date.toLocaleDateString()}, ${date
          .getHours()
          .toString()

          .padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")} ${
          date.getHours() >= 12 ? "PM" : "AM"
        }`;
      }

      return {
        item: item.bottle?.name || `Bottle #${item.id_bottle}`,
        action,
        actionColor,
        quantity,
        user: item.user?.name || `User #${item.userId}`,
        date: formattedDate,
      };
    });

    setRecentActivity(activities);
  };

  // Calculate bottle levels grouped by type/ID
  const calculateBottleLevels = () => {
    const bottleGroups: Record<string, any> = {};

    // Group by bottle ID since complete relationships may not be available
    inventories.forEach((item) => {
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
          lastUpdated: new Date(item.updatedAt || new Date()),
        };
      }

      // Assume each bottle has a standard capacity of 750ml if no data
      const bottleCapacity = item.bottle?.milliliters || 750;

      bottleGroups[bottleIdKey].totalCapacity += bottleCapacity;
      bottleGroups[bottleIdKey].remaining += item.remainingML || 0;
      bottleGroups[bottleIdKey].count += 1;

      // Update date if more recent
      const itemDate = new Date(item.updatedAt || new Date());
      if (itemDate > bottleGroups[bottleIdKey].lastUpdated) {
        bottleGroups[bottleIdKey].lastUpdated = itemDate;
      }
    });

    // Convert to percentages and determine status
    const processedLevels: Record<string, any> = {};

    Object.keys(bottleGroups).forEach((bottleId) => {
      const { name, totalCapacity, remaining, lastUpdated, count } =
        bottleGroups[bottleId];
      const percentage = Math.round((remaining / totalCapacity) * 100);

      let status: "Good" | "Low" | "Critical" = "Good";
      if (percentage < 20) status = "Critical";
      else if (percentage < 40) status = "Low";

      const today = new Date();
      const formattedDate =
        lastUpdated.toDateString() === today.toDateString()
          ? "Today"
          : lastUpdated.toLocaleDateString();

      processedLevels[name] = {
        percentage,
        status,
        lastUpdated: formattedDate,
        count,
        remaining: Math.round(remaining),
        totalCapacity: Math.round(totalCapacity),
      };
    });

    setBottleLevels(processedLevels);
  };

  // Count low stock items
  const getLowStockCount = () => {
    return inventories.filter((item) => {
      const totalCapacity = item.bottle?.milliliters || 750;
      const percentage = ((item.remainingML || 0) / totalCapacity) * 100;
      return percentage < 40; // 40% or less is considered low stock
    }).length;
  };

  // Extract popular categories to show levels (up to 3)
  const topCategories = Object.keys(bottleLevels).slice(0, 3);

  // Formateador para valores monetarios
  const formatCurrency = (value: number) =>
    `$${Math.round(value).toLocaleString()}`;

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
        console.error("Error loading Registratition request:", e);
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

  // Renderizado condicional basado en el rol del usuario
  if (user?.isSuperAdmin) {
    return (
      <div className="bg-gray-50 min-h-screen p-4 sm:p-6">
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
              title="Total Registratition request"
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
                  <h3 className="font-semibold text-gray-800">Manage Registratition request</h3>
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
    <div className="bg-gray-50 min-h-screen p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Contenido existente para usuarios normales */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Inventory Dashboard
          </h1>
          <p className="text-gray-600">
            Welcome back to your inventory overview.
          </p>
        </div>

        {/* Summary Cards with enhanced styling */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <SummaryCard
            title="Total Inventory"
            value={pagination.totalItems}
            trend={{ value: "+12% from last month", isPositive: true }}
            icon={<FaBoxOpen className="text-blue-500" size={20} />}
            className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200"
          />

          <SummaryCard
            title="Low Stock Items"
            value={getLowStockCount()}
            subtitle="Needs attention"
            icon={
              <FaExclamationTriangle className="text-amber-500" size={20} />
            }
            className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200"
          />

          <SummaryCard
            title="Total Value"
            value={formatCurrency(totalValue)}
            subtitle="Original inventory value"
            icon={<FaChartLine className="text-indigo-500" size={20} />}
            className="bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200"
          />

          <SummaryCard
            title="Current Cost"
            value={formatCurrency(currentCost)}
            subtitle={`${Math.round(
              (currentCost / totalValue) * 100 || 0
            )}% of original value`}
            icon={<FaDollarSign className="text-emerald-500" size={20} />}
            className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200"
          />
        </div>

        {/* Gráficas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Gráfico 1: Distribución de inventario por estado */}
          <div className="bg-white p-4 rounded-lg shadow-md border border-gray-100">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">
              Inventory Status
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) =>
                      percent && percent > 0
                        ? `${name}: ${(percent * 100).toFixed(0)}%`
                        : ""
                    }
                  >
                    {statusDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [`${value} botellas`, "Cantidad"]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Gráfico 2: Valor original vs Valor actual */}
          <div className="bg-white p-4 rounded-lg shadow-md border border-gray-100">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">
              Original vs Current Value
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={[
                    {
                      name: "Inventory Value",
                      original: totalValue,
                      actual: currentCost,
                    },
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="name" />
                  <YAxis
                    tickFormatter={(value) => `$${value.toLocaleString()}`}
                  />
                  <Tooltip
                    formatter={(value) => [`$${value.toLocaleString()}`]}
                  />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="original"
                    name="Valor Original"
                    stroke={COLORS.blue}
                    fill={COLORS.blue}
                    fillOpacity={0.3}
                  />
                  <Area
                    type="monotone"
                    dataKey="actual"
                    name="Original value"
                    stroke={COLORS.secondary}
                    fill={COLORS.secondary}
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Gráfico 3: Niveles de inventario de botellas */}
          <div className="bg-white p-4 rounded-lg shadow-md border border-gray-100 md:col-span-2">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">
              Inventory Levels
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={bottleLevelsData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 50 }}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis
                    dataKey="name"
                    angle={-45}
                    textAnchor="end"
                    height={70}
                    interval={0}
                  />
                  <YAxis tickFormatter={(value) => `${value}ml`} />
                  <Tooltip
                    formatter={(value, name) => {
                      return [
                        `${value}ml`,
                        name === "remaining" ? "Restante" : "Total capacity",
                      ];
                    }}
                  />
                  <Legend />
                  <Bar
                    dataKey="remaining"
                    name="Remaining Content"
                    fill={COLORS.secondary}
                  />
                  <Bar
                    dataKey="capacity"
                    name="Total capacity"
                    fill={COLORS.primary}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Bottle Inventory Levels with enhanced styling */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
            <FaWineBottle className="mr-2 text-purple-500" />
            Bottle Levels
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {topCategories.map((category) => (
              <InventoryLevelCard
                key={category}
                title={category}
                percentage={bottleLevels[category].percentage}
                status={bottleLevels[category].status}
                lastUpdated={bottleLevels[category].lastUpdated}
                count={bottleLevels[category].count}
                remaining={bottleLevels[category].remaining}
                total={bottleLevels[category].totalCapacity}
              />
            ))}
          </div>
        </div>

        {/* Recent Activity with enhanced styling */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
            <span className="w-6 h-6 bg-indigo-500 rounded-full mr-2 flex items-center justify-center">
              <span className="text-white text-xs font-bold">⚡</span>
            </span>
            Actividad Reciente
          </h2>
          <ActivityCard
            title="Activity Timeline"
            activities={recentActivity}
            className="bg-white shadow-md rounded-lg border border-gray-100 overflow-hidden"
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
