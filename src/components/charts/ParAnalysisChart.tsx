import React from "react";
import {
  ResponsiveContainer,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Area,
  ComposedChart,
} from "recharts";
import {
  FaCheckCircle,
  FaExclamationTriangle,
  FaQuestionCircle,
  FaBoxes,
} from "react-icons/fa";

interface ParBottle {
  bottleId: number;
  name: string;
  category: string;
  stockUnits: number;
  avgUnitsPerDay: string;
  par7Units: string;
  coverageDays: number | null;
  parStatus: string;
}

interface ParAnalysisData {
  summary: {
    totalBottles: number;
    belowPar: number;
    onTrack: number;
    noHistory: number;
  };
  bottles: ParBottle[];
}

interface ParAnalysisChartProps {
  data: ParAnalysisData;
}

const ParAnalysisChart: React.FC<ParAnalysisChartProps> = ({ data }) => {
  if (!data || !data.bottles || data.bottles.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-100 col-span-1 lg:col-span-2">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-bold text-gray-800">
              PAR Level Analysis
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              7-day consumption tracking and inventory coverage
            </p>
          </div>
        </div>

        <div className="h-96 flex items-center justify-center text-sm text-slate-500 bg-slate-50 rounded-md">
          <div className="text-center">
            <div className="mb-2 text-slate-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-10 w-10 mx-auto"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <p>No PAR analysis data available</p>
            <p className="text-xs mt-1 text-slate-400">
              Consumption data needed for analysis
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Preparar datos para el gráfico
  const chartData = data.bottles.slice(0, 10).map((bottle) => ({
    name: bottle.name.length > 20 ? bottle.name.substring(0, 20) + "..." : bottle.name,
    stock: bottle.stockUnits,
    par: parseFloat(bottle.par7Units),
    avg: parseFloat(bottle.avgUnitsPerDay) * 7, // 7 días de promedio
    coverage: bottle.coverageDays || 0,
  }));

  // Colores para el gráfico
  const COLORS = {
    stock: "#3b82f6", // Blue
    par: "#10b981", // Green
    avg: "#f59e0b", // Amber
  };

  // Calcular estadísticas
  const avgCoverage =
    data.bottles.filter((b) => b.coverageDays !== null).length > 0
      ? (
          data.bottles
            .filter((b) => b.coverageDays !== null)
            .reduce((sum, b) => sum + (b.coverageDays || 0), 0) /
          data.bottles.filter((b) => b.coverageDays !== null).length
        ).toFixed(1)
      : "N/A";

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-100 col-span-1 lg:col-span-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h3 className="text-lg font-bold text-gray-800">
            PAR Level Analysis
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            7-day consumption tracking and inventory coverage
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-blue-50 text-xs px-3 py-1 rounded-full text-blue-600 font-medium">
            {data.summary.totalBottles} bottles tracked
          </div>
          <div className="bg-emerald-50 text-xs px-3 py-1 rounded-full text-emerald-600 font-medium">
            Avg: {avgCoverage} days coverage
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <FaBoxes className="text-blue-600 text-xl" />
            <span className="text-2xl font-bold text-blue-700">
              {data.summary.totalBottles}
            </span>
          </div>
          <p className="text-xs text-blue-600 font-medium">Total Bottles</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 border border-emerald-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <FaCheckCircle className="text-emerald-600 text-xl" />
            <span className="text-2xl font-bold text-emerald-700">
              {data.summary.onTrack}
            </span>
          </div>
          <p className="text-xs text-emerald-600 font-medium">On Track</p>
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-amber-100 border border-amber-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <FaExclamationTriangle className="text-amber-600 text-xl" />
            <span className="text-2xl font-bold text-amber-700">
              {data.summary.belowPar}
            </span>
          </div>
          <p className="text-xs text-amber-600 font-medium">Below PAR</p>
        </div>

        <div className="bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <FaQuestionCircle className="text-gray-600 text-xl" />
            <span className="text-2xl font-bold text-gray-700">
              {data.summary.noHistory}
            </span>
          </div>
          <p className="text-xs text-gray-600 font-medium">No History</p>
        </div>
      </div>

      {/* Chart */}
      <div className="w-full h-80 mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 10, right: 30, left: 0, bottom: 60 }}
          >
            <defs>
              <linearGradient id="colorStock" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={COLORS.stock} stopOpacity={0.3} />
                <stop offset="95%" stopColor={COLORS.stock} stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "#6b7280" }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "#6b7280" }}
              width={50}
              label={{
                value: "Units",
                angle: -90,
                position: "insideLeft",
                style: { fontSize: 12, fill: "#6b7280" },
              }}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{
                stroke: "#e5e7eb",
                strokeWidth: 2,
                strokeDasharray: "5 5",
              }}
            />
            <Legend
              wrapperStyle={{
                paddingTop: "20px",
                fontSize: "12px",
              }}
              iconType="line"
              formatter={(value) => {
                const labels: Record<string, string> = {
                  stock: "Current Stock",
                  par: "PAR Level (7 days)",
                  avg: "Avg Consumption (7 days)",
                };
                return labels[value] || value;
              }}
            />
            <Area
              type="monotone"
              dataKey="stock"
              fill="url(#colorStock)"
              stroke="none"
            />
            <Line
              type="monotone"
              dataKey="stock"
              stroke={COLORS.stock}
              strokeWidth={3}
              dot={{ fill: COLORS.stock, r: 5 }}
              activeDot={{ r: 7 }}
            />
            <Line
              type="monotone"
              dataKey="par"
              stroke={COLORS.par}
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ fill: COLORS.par, r: 4 }}
            />
            <Line
              type="monotone"
              dataKey="avg"
              stroke={COLORS.avg}
              strokeWidth={2}
              dot={{ fill: COLORS.avg, r: 4 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Legend Description */}
      <div className="bg-gray-50 rounded-lg p-4 text-xs text-gray-600">
        <p className="mb-2">
          <strong className="text-gray-700">How to read this chart:</strong>
        </p>
        <ul className="space-y-1 ml-4">
          <li>
            <span className="font-semibold text-blue-600">Current Stock:</span>{" "}
            Actual units available in inventory
          </li>
          <li>
            <span className="font-semibold text-emerald-600">PAR Level:</span>{" "}
            Recommended inventory level for 7 days of operation
          </li>
          <li>
            <span className="font-semibold text-amber-600">
              Avg Consumption:
            </span>{" "}
            Expected usage based on 7-day average
          </li>
        </ul>
      </div>
    </div>
  );
};

// Custom Tooltip Component
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload || !payload.length) {
    return null;
  }

  const stockData = payload.find((p: any) => p.dataKey === "stock");
  const parData = payload.find((p: any) => p.dataKey === "par");
  const avgData = payload.find((p: any) => p.dataKey === "avg");
  const coverageData = payload[0]?.payload?.coverage;

  // Determinar el estado basado en la comparación de stock y PAR
  const getStatus = () => {
    if (!parData || parData.value === 0) {
      return { status: "No History", color: "text-gray-600", bg: "bg-gray-100", icon: "⚪" };
    }
    if (stockData.value >= parData.value) {
      return { status: "On Track", color: "text-emerald-600", bg: "bg-emerald-50", icon: "✓" };
    }
    return { status: "Below PAR", color: "text-amber-600", bg: "bg-amber-50", icon: "⚠" };
  };

  const statusInfo = getStatus();

  return (
    <div className="bg-white rounded-xl shadow-2xl border border-gray-200 p-4 min-w-[280px] backdrop-blur-sm">
      {/* Header con nombre de la botella */}
      <div className="border-b border-gray-200 pb-3 mb-3">
        <h4 className="font-bold text-gray-800 text-sm leading-tight mb-1">
          {label}
        </h4>
        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${statusInfo.bg} text-xs font-semibold ${statusInfo.color}`}>
          <span>{statusInfo.icon}</span>
          <span>{statusInfo.status}</span>
        </div>
      </div>

      {/* Métricas principales */}
      <div className="space-y-3">
        {/* Stock Actual */}
        <div className="flex items-center justify-between p-2 rounded-lg bg-blue-50/50 border border-blue-100">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span className="text-xs font-medium text-gray-700">Current Stock</span>
          </div>
          <span className="text-sm font-bold text-blue-700">
            {stockData?.value?.toFixed(2) || "0"} units
          </span>
        </div>

        {/* PAR Level */}
        <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50/50 border border-emerald-100">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500 border-2 border-white shadow-sm"></div>
            <span className="text-xs font-medium text-gray-700">PAR Level</span>
          </div>
          <span className="text-sm font-bold text-emerald-700">
            {parData?.value?.toFixed(2) || "0"} units
          </span>
        </div>

        {/* Consumo Promedio */}
        <div className="flex items-center justify-between p-2 rounded-lg bg-amber-50/50 border border-amber-100">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-amber-500"></div>
            <span className="text-xs font-medium text-gray-700">Avg Consumption</span>
          </div>
          <span className="text-sm font-bold text-amber-700">
            {avgData?.value?.toFixed(2) || "0"} units
          </span>
        </div>
      </div>

      {/* Información adicional */}
      {coverageData !== null && coverageData > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-600">Coverage:</span>
            <span className="text-sm font-semibold text-gray-800">
              {coverageData.toFixed(1)} days
            </span>
          </div>
        </div>
      )}

      {/* Indicador de diferencia con PAR */}
      {parData && parData.value > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-600">vs PAR:</span>
            <span className={`text-sm font-semibold ${
              stockData.value >= parData.value ? "text-emerald-600" : "text-amber-600"
            }`}>
              {stockData.value >= parData.value ? "+" : ""}
              {(stockData.value - parData.value).toFixed(2)} units
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ParAnalysisChart;
