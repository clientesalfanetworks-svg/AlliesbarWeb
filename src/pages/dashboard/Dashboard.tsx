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
  FaDollarSign,
} from "react-icons/fa";
import { useUser } from "@/hooks/useUser";
import { useBottlesCatalog } from "@/context/BottlesCatalogProvider";
import { useClients } from "@/context/ClientContext";
import { usePqr } from "@/context/PqrContext";
import InventoryStatusChart from "@/components/charts/InventoryStatusChart";
import StationInventoryChart from "@/components/charts/StationInventoryChart";
import ParAnalysisChart from "@/components/charts/ParAnalysisChart";
import CategoryCard from "@/components/ui/cards/CategoryCard";
import PageLoader from "@/components/ui/PageLoader";
import StationDistributionPreview, {
  type StationData,
} from "@/components/inventory/StationPreview";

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

  // Implementa variables separadas de estado para cada tarjeta
  const [showInventoryPreview, setShowInventoryPreview] = useState(false);
  const [showLowStockPreview, setShowLowStockPreview] = useState(false);

  const { dashboardData, fetchDashboard, loading } = useInventories();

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
        const resp = await clientsCtx.fetchPaginatedClients?.({
          page: 1,
          limit: 1,
        });
        const respTotal = (resp as any)?.pagination?.totalItems;
        clientsTotal = String(respTotal || 0);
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

    const colors = [
      "#4f46e5",
      "#06b6d4",
      "#10b981",
      "#f59e0b",
      "#ef4444",
      "#8b5cf6",
    ];

    return dashboardData.stationInventory.map((item, index) => ({
      name: item.station,
      bottles: item.bottleCount,
      fill: colors[index % colors.length],
    }));
  };

  // Función de navegación para las estaciones
  const handleStationClick = (
    stationId: number,
    _stationName: string,
    isLowStock?: boolean
  ) => {
    // Redirigir a la página de inventario filtrada por estación usando el enfoque de 'mode'
    const lowStockParam = isLowStock ? "&lowStock=true" : "";
    window.location.href = `/inventory?mode=station-filter&stationId=${stationId}${lowStockParam}`;
  };

  // Renderizado condicional basado en el rol del usuario
  if (user?.isSuperAdmin) {
    return (
      <div className="relative bg-gray-50 min-h-screen p-4 sm:p-6">
        {/* show loader overlay while user/inventories/admin data is loading */}
        {(loading || userLoading || isLoadingAdminData) && (
          <PageLoader message="Loading dashboard..." />
        )}
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
                Admin Dashboard
              </h1>
              <p className="text-gray-600">System overview</p>
            </div>
            <button
              onClick={loadAdminDashboardData}
              disabled={isLoadingAdminData}
              className={`px-4 py-2 rounded-md text-white transition flex items-center justify-center space-x-2
                ${
                  isLoadingAdminData
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-navy-700 hover:brightness-90"
                }`}
            >
              {isLoadingAdminData ? (
                <span className="flex items-center">
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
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
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-blue-500"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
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
              <a
                href="/client"
                className="bg-white p-4 rounded-lg shadow-md border border-gray-100 hover:border-indigo-300 transition flex items-center"
              >
                <div className="bg-indigo-100 p-3 rounded-full mr-4">
                  <FaChartLine className="text-indigo-500" size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">
                    Manage Clients
                  </h3>
                  <p className="text-sm text-gray-500">
                    Manage users and companies
                  </p>
                </div>
              </a>

              <a
                href="/pqr"
                className="bg-white p-4 rounded-lg shadow-md border border-gray-100 hover:border-emerald-300 transition flex items-center"
              >
                <div className="bg-emerald-100 p-3 rounded-full mr-4">
                  <FaBoxOpen className="text-emerald-500" size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">
                    Manage Registration request
                  </h3>
                  <p className="text-sm text-gray-500">
                    Review support requests
                  </p>
                </div>
              </a>

              <a
                href="/catalog"
                className="bg-white p-4 rounded-lg shadow-md border border-gray-100 hover:border-purple-300 transition flex items-center"
              >
                <div className="bg-purple-100 p-3 rounded-full mr-4">
                  <FaWineBottle className="text-purple-500" size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">
                    Manage Bottles
                  </h3>
                  <p className="text-sm text-gray-500">
                    Manage product catalog
                  </p>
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
      {(loading || userLoading) && (
        <PageLoader message="Loading dashboard..." />
      )}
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
              ${
                isRefreshing
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-navy-700 hover:brightness-90"
              }`}
          >
            {isRefreshing ? (
              <span className="flex items-center">
                <svg
                  className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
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
            showDetails={true}
            isContentVisible={showInventoryPreview}
            onClick={() => {
              setShowInventoryPreview(!showInventoryPreview);
              setShowLowStockPreview(false); // Cerrar el otro preview
            }}
            hoverContent={
              dashboardData?.stationInventory &&
              dashboardData.stationInventory.length > 0 &&
              showInventoryPreview ? ( // Solo mostrar si showInventoryPreview es true
                <StationDistributionPreview
                  stations={dashboardData.stationInventory as StationData[]}
                  onStationClick={handleStationClick}
                  title="Inventory by Station"
                  showOnlyActive={true}
                  filterByLowStock={false}
                  onClose={() => setShowInventoryPreview(false)}
                />
              ) : undefined
            }
          />

          <SummaryCard
            title="Stations"
            value={dashboardData?.summary.stationCount || 0}
            subtitle="Active stations"
            icon={<FaWarehouse className="text-amber-500" size={20} />}
            className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200"
          />

          <SummaryCard
            title="Current Cost"
            value={(dashboardData?.summary.currentCost ?? 0).toLocaleString(
              "en-US",
              {
                style: "currency",
                currency: "USD",
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }
            )}
            subtitle="Product categories"
            icon={<FaDollarSign className="text-emerald-500" size={20} />}
            className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200"
          />

          <SummaryCard
            title="Low Stock Items"
            value={dashboardData?.summary.totalLowStockItems || 0}
            subtitle="Needs attention"
            icon={<FaExclamationTriangle className="text-red-500" size={20} />}
            className="bg-gradient-to-br from-red-50 to-red-100 border-red-200"
            showDetails={true}
            isContentVisible={showLowStockPreview}
            onClick={() => {
              setShowLowStockPreview(!showLowStockPreview);
              setShowInventoryPreview(false); // Cerrar el otro preview
            }}
            hoverContent={
              dashboardData?.stationInventory &&
              dashboardData.stationInventory.length > 0 &&
              showLowStockPreview ? ( // Solo mostrar si showLowStockPreview es true
                <StationDistributionPreview
                  stations={dashboardData.stationInventory as StationData[]}
                  onStationClick={handleStationClick}
                  title="Low Stock by Station"
                  showOnlyActive={false}
                  filterByLowStock={true}
                  onClose={() => setShowLowStockPreview(false)}
                />
              ) : undefined
            }
          />
        </div>

        {/* Inventory Status Chart */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Gráfico 1: Distribución de inventario por estado */}
          {dashboardData?.statusDistribution && (
            <InventoryStatusChart
              data={dashboardData.statusDistribution}
              stationData={dashboardData.stationInventory}
            />
          )}

          {/* Gráfico 2: Distribución por estación */}
          {dashboardData?.stationInventory && (
            <StationInventoryChart
              data={transformStationDataForChart()}
              originalData={dashboardData.stationInventory}
            />
          )}
        </div>

        {/* PAR Analysis Chart - Full Width */}
        {dashboardData?.parAnalysis && (
          <div className="grid grid-cols-1 gap-6 mb-8">
            <ParAnalysisChart data={dashboardData.parAnalysis} />
          </div>
        )}

        {/* Category Cards */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Inventory by Category
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {dashboardData?.categories && (
              <>
                <CategoryCard
                  title="Liqueur"
                  totalInventory={
                    dashboardData.categories["Liquor"]?.totalInventory || 0
                  }
                  lowStockItems={
                    dashboardData.categories["Liquor"]?.lowStockItems || 0
                  }
                  currentCost={
                    dashboardData.categories["Liquor"]?.currentCost || 0
                  }
                  icon={<FaCocktail size={22} />}
                  color="#8b5cf6" // Purple
                />

                <CategoryCard
                  title="Beer"
                  totalInventory={
                    dashboardData.categories["Beer"]?.totalInventory || 0
                  }
                  lowStockItems={
                    dashboardData.categories["Beer"]?.lowStockItems || 0
                  }
                  currentCost={
                    dashboardData.categories["Beer"]?.currentCost || 0
                  }
                  icon={<FaBeer size={22} />}
                  color="#f59e0b" // Amber
                />

                <CategoryCard
                  title="Wine"
                  totalInventory={
                    dashboardData.categories["Wine"]?.totalInventory || 0
                  }
                  lowStockItems={
                    dashboardData.categories["Wine"]?.lowStockItems || 0
                  }
                  currentCost={
                    dashboardData.categories["Wine"]?.currentCost || 0
                  }
                  icon={<FaWineGlass size={22} />}
                  color="#ef4444" // Red
                />

                <CategoryCard
                  title="Supplies"
                  totalInventory={
                    dashboardData.categories["Supplies"]?.totalInventory || 0
                  }
                  lowStockItems={
                    dashboardData.categories["Supplies"]?.lowStockItems || 0
                  }
                  currentCost={
                    dashboardData.categories["Supplies"]?.currentCost || 0
                  }
                  icon={<FaBoxes size={22} />}
                  color="#3b82f6" // Blue
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
