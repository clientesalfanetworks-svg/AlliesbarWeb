import React, { useState, useRef, useEffect } from "react";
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
  FaWineBottle,
  FaTimes,
  FaChevronRight,
} from "react-icons/fa";
import { MdAdsClick } from "react-icons/md";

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

// Status config
const STATUS_CONFIG: Record<
  string,
  {
    label: string;
    summaryKey: keyof ParAnalysisData["summary"];
    color: string;
    bgFrom: string;
    bgTo: string;
    border: string;
    text: string;
    textBold: string;
    icon: React.ReactNode;
    badge: string;
    badgeBg: string;
  }
> = {
  ON_TRACK: {
    label: "On Track",
    summaryKey: "onTrack",
    color: "#10b981",
    bgFrom: "from-emerald-50",
    bgTo: "to-emerald-100",
    border: "border-emerald-200",
    text: "text-emerald-600",
    textBold: "text-emerald-700",
    icon: <FaCheckCircle className="text-emerald-600 text-xl" />,
    badge: "✓",
    badgeBg: "bg-emerald-50",
  },
  BELOW_PAR: {
    label: "Below PAR",
    summaryKey: "belowPar",
    color: "#f59e0b",
    bgFrom: "from-amber-50",
    bgTo: "to-amber-100",
    border: "border-amber-200",
    text: "text-amber-600",
    textBold: "text-amber-700",
    icon: <FaExclamationTriangle className="text-amber-600 text-xl" />,
    badge: "⚠",
    badgeBg: "bg-amber-50",
  },
  NO_CONSUMPTION_HISTORY: {
    label: "No History",
    summaryKey: "noHistory",
    color: "#6b7280",
    bgFrom: "from-gray-50",
    bgTo: "to-gray-100",
    border: "border-gray-200",
    text: "text-gray-600",
    textBold: "text-gray-700",
    icon: <FaQuestionCircle className="text-gray-600 text-xl" />,
    badge: "⚪",
    badgeBg: "bg-gray-100",
  },
};

const ParAnalysisChart: React.FC<ParAnalysisChartProps> = ({ data }) => {
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const bottleListRef = useRef<HTMLDivElement>(null);

  // Close popover on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        setSelectedStatus(null);
      }
    };
    if (selectedStatus) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [selectedStatus]);

  // Auto-scroll to bottle list when a card is clicked
  useEffect(() => {
    if (selectedStatus && bottleListRef.current) {
      setTimeout(() => {
        bottleListRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }, 100);
    }
  }, [selectedStatus]);

  if (!data || !data.bottles || data.bottles.length === 0) {
    return (
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg border border-gray-100 col-span-1 lg:col-span-2">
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

        <div className="h-64 sm:h-96 flex items-center justify-center text-sm text-slate-500 bg-slate-50 rounded-md">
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

  // Chart data — first 10 bottles only
  const chartData = data.bottles.slice(0, 10).map((bottle, idx) => ({
    index: idx + 1,
    name: bottle.name,
    fullName: bottle.name,
    stock: bottle.stockUnits,
    par: parseFloat(bottle.par7Units),
    avg: parseFloat(bottle.avgUnitsPerDay) * 7,
    coverage: bottle.coverageDays || 0,
    category: bottle.category,
    parStatus: bottle.parStatus,
  }));

  // Total current stock across ALL bottles
  const totalCurrentStock = data.bottles.reduce(
    (sum, b) => sum + b.stockUnits,
    0
  );

  // Chart colors
  const COLORS = {
    stock: "#3b82f6",
    par: "#10b981",
    avg: "#f59e0b",
  };

  // Avg coverage
  const avgCoverage =
    data.bottles.filter((b) => b.coverageDays !== null).length > 0
      ? (
          data.bottles
            .filter((b) => b.coverageDays !== null)
            .reduce((sum, b) => sum + (b.coverageDays || 0), 0) /
          data.bottles.filter((b) => b.coverageDays !== null).length
        ).toFixed(1)
      : "N/A";

  // Bottles grouped by status
  const getBottlesByStatus = (status: string): ParBottle[] => {
    if (status === "TOTAL") return data.bottles;
    return data.bottles.filter((b) => b.parStatus === status);
  };

  const handleCardClick = (status: string) => {
    setSelectedStatus(selectedStatus === status ? null : status);
  };

  // Category color helper
  const getCategoryColor = (category: string) => {
    const map: Record<string, string> = {
      WINE: "bg-red-100 text-red-700",
      BEER: "bg-amber-100 text-amber-700",
      LIQUOR: "bg-purple-100 text-purple-700",
      WHISKEY: "bg-yellow-100 text-yellow-800",
      VODKA: "bg-sky-100 text-sky-700",
      RUM: "bg-orange-100 text-orange-700",
      GIN: "bg-teal-100 text-teal-700",
      TEQUILA: "bg-lime-100 text-lime-700",
      AGUARDIENTE: "bg-rose-100 text-rose-700",
      SUPPLIES: "bg-blue-100 text-blue-700",
    };
    return map[category] || "bg-gray-100 text-gray-700";
  };

  return (
    <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg border border-gray-100 col-span-1 lg:col-span-2">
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
        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-blue-50 text-xs px-3 py-1 rounded-full text-blue-600 font-medium">
            {data.summary.totalBottles} bottles tracked
          </div>
          <div className="bg-emerald-50 text-xs px-3 py-1 rounded-full text-emerald-600 font-medium">
            Avg: {avgCoverage} days coverage
          </div>
          {data.bottles.length > 10 && (
            <div className="bg-indigo-50 text-xs px-3 py-1 rounded-full text-indigo-600 font-medium">
              Chart: top 10 of {data.bottles.length}
            </div>
          )}
        </div>
      </div>

      {/* Summary Cards — Clickable */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 mb-6">
        {/* Total / Current Stock */}
        <SummaryCardClickable
          icon={<FaBoxes className="text-blue-600 text-xl" />}
          value={totalCurrentStock}
          label="Current Stock"
          bgFrom="from-blue-50"
          bgTo="to-blue-100"
          border="border-blue-200"
          text="text-blue-600"
          textBold="text-blue-700"
          isSelected={selectedStatus === "TOTAL"}
          onClick={() => handleCardClick("TOTAL")}
        />

        {/* On Track */}
        <SummaryCardClickable
          icon={STATUS_CONFIG.ON_TRACK.icon}
          value={data.summary.onTrack}
          label="On Track"
          bgFrom={STATUS_CONFIG.ON_TRACK.bgFrom}
          bgTo={STATUS_CONFIG.ON_TRACK.bgTo}
          border={STATUS_CONFIG.ON_TRACK.border}
          text={STATUS_CONFIG.ON_TRACK.text}
          textBold={STATUS_CONFIG.ON_TRACK.textBold}
          isSelected={selectedStatus === "ON_TRACK"}
          onClick={() => handleCardClick("ON_TRACK")}
        />

        {/* Below PAR */}
        <SummaryCardClickable
          icon={STATUS_CONFIG.BELOW_PAR.icon}
          value={data.summary.belowPar}
          label="Below PAR"
          bgFrom={STATUS_CONFIG.BELOW_PAR.bgFrom}
          bgTo={STATUS_CONFIG.BELOW_PAR.bgTo}
          border={STATUS_CONFIG.BELOW_PAR.border}
          text={STATUS_CONFIG.BELOW_PAR.text}
          textBold={STATUS_CONFIG.BELOW_PAR.textBold}
          isSelected={selectedStatus === "BELOW_PAR"}
          onClick={() => handleCardClick("BELOW_PAR")}
        />

        {/* No History */}
        <SummaryCardClickable
          icon={STATUS_CONFIG.NO_CONSUMPTION_HISTORY.icon}
          value={data.summary.noHistory}
          label="No History"
          bgFrom={STATUS_CONFIG.NO_CONSUMPTION_HISTORY.bgFrom}
          bgTo={STATUS_CONFIG.NO_CONSUMPTION_HISTORY.bgTo}
          border={STATUS_CONFIG.NO_CONSUMPTION_HISTORY.border}
          text={STATUS_CONFIG.NO_CONSUMPTION_HISTORY.text}
          textBold={STATUS_CONFIG.NO_CONSUMPTION_HISTORY.textBold}
          isSelected={selectedStatus === "NO_CONSUMPTION_HISTORY"}
          onClick={() => handleCardClick("NO_CONSUMPTION_HISTORY")}
        />

        {/* Total Bottles */}
        <SummaryCardClickable
          icon={<FaWineBottle className="text-indigo-600 text-xl" />}
          value={data.summary.totalBottles}
          label="Total Bottles"
          bgFrom="from-indigo-50"
          bgTo="to-indigo-100"
          border="border-indigo-200"
          text="text-indigo-600"
          textBold="text-indigo-700"
          isSelected={false}
          onClick={() => {}}
          clickable={false}
        />

      </div>

      {/* Bottle List Popover — outside grid so it flows in the document */}
      {selectedStatus && (
        <div ref={bottleListRef}>
          <BottleListPopover
            ref={popoverRef}
            status={selectedStatus}
            bottles={getBottlesByStatus(selectedStatus)}
            onClose={() => setSelectedStatus(null)}
            getCategoryColor={getCategoryColor}
          />
        </div>
      )}

      {/* Chart */}
      <div className="w-full h-60 sm:h-72 lg:h-80 mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
          >
            <defs>
              <linearGradient id="colorStock" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor={COLORS.stock}
                  stopOpacity={0.3}
                />
                <stop
                  offset="95%"
                  stopColor={COLORS.stock}
                  stopOpacity={0.05}
                />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="index"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 13, fill: "#374151", fontWeight: 600 }}
              height={35}
              interval={0}
              tickFormatter={(value) => `${value}`}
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

      {/* Bottle Reference */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 mb-4 px-1">
        {chartData.map((item) => {
          const statusCfg = STATUS_CONFIG[item.parStatus];
          return (
            <div
              key={item.index}
              className="flex items-center gap-2 py-1 group"
            >
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-gray-100 text-[11px] font-bold text-gray-700 flex-shrink-0 group-hover:bg-indigo-100 group-hover:text-indigo-700 transition-colors">
                {item.index}
              </span>
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: statusCfg?.color || "#6b7280" }}
              />
              <span className="text-xs text-gray-700 truncate font-medium" title={item.fullName}>
                {item.fullName}
              </span>
              <span className="text-[10px] text-gray-400 flex-shrink-0 ml-auto">
                {item.stock} units
              </span>
            </div>
          );
        })}
      </div>

      {/* Legend Description */}
      <div className="bg-gray-50 rounded-lg p-3 sm:p-4 text-xs text-gray-600">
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

/* ─── Clickable Summary Card ──────────────────────────────────────────── */

interface SummaryCardClickableProps {
  icon: React.ReactNode;
  value: number;
  label: string;
  bgFrom: string;
  bgTo: string;
  border: string;
  text: string;
  textBold: string;
  isSelected: boolean;
  onClick: () => void;
  clickable?: boolean;
}

const SummaryCardClickable: React.FC<SummaryCardClickableProps> = ({
  icon,
  value,
  label,
  bgFrom,
  bgTo,
  border,
  text,
  textBold,
  isSelected,
  onClick,
  clickable = true,
}) => (
  <div
    className={`bg-gradient-to-br ${bgFrom} ${bgTo} border ${border} rounded-lg p-3 sm:p-4 transition-all duration-200
      ${
        clickable
          ? "cursor-pointer hover:shadow-md hover:scale-[1.02] active:scale-[0.98]"
          : ""
      }
      ${isSelected ? "ring-2 ring-offset-1 ring-indigo-400 shadow-md" : ""}
    `}
    onClick={clickable ? onClick : undefined}
  >
    <div className="flex items-center justify-between mb-2">
      {icon}
      <div className="flex items-center gap-1.5">
        <span className={`text-xl sm:text-2xl font-bold ${textBold}`}>{value}</span>
        {clickable && (
          <MdAdsClick
            className={`h-3.5 w-3.5 ${text} ${
              isSelected ? "" : "animate-pulse"
            }`}
          />
        )}
      </div>
    </div>
    <p className={`text-xs ${text} font-medium`}>{label}</p>
  </div>
);

/* ─── Bottle List Popover ─────────────────────────────────────────────── */

interface BottleListPopoverProps {
  status: string;
  bottles: ParBottle[];
  onClose: () => void;
  getCategoryColor: (cat: string) => string;
}

const BottleListPopover = React.forwardRef<
  HTMLDivElement,
  BottleListPopoverProps
>(({ status, bottles, onClose, getCategoryColor }, ref) => {
  const config =
    status === "TOTAL"
      ? {
          label: "All Bottles — Current Stock",
          color: "#3b82f6",
          badge: "📦",
          badgeBg: "bg-blue-50",
          text: "text-blue-600",
        }
      : STATUS_CONFIG[status] || {
          label: status,
          color: "#6b7280",
          badge: "•",
          badgeBg: "bg-gray-100",
          text: "text-gray-600",
        };

  return (
    <div
      ref={ref}
      className="z-50 mt-2 mb-4 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden"
      style={{ maxHeight: 420 }}
    >
      {/* Header */}
      <div
        className="sticky top-0 z-10 flex items-center justify-between px-4 sm:px-5 py-3 border-b border-gray-100"
        style={{ backgroundColor: `${config.color}08` }}
      >
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: config.color }}
          />
          <h4 className="text-sm font-bold text-gray-800">{config.label}</h4>
          <span className="bg-gray-100 text-gray-600 text-xs font-semibold px-2 py-0.5 rounded-full">
            {bottles.length}
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-gray-100 transition text-gray-400 hover:text-gray-600"
        >
          <FaTimes className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Table header */}
      <div className="hidden sm:grid grid-cols-12 gap-2 px-5 py-2 text-xs font-semibold text-gray-500 bg-gray-50 border-b border-gray-100">
        <span className="col-span-4">Bottle</span>
        <span className="col-span-2 text-center">Category</span>
        <span className="col-span-2 text-right">Stock</span>
        <span className="col-span-2 text-right">PAR (7d)</span>
        <span className="col-span-2 text-right">Coverage</span>
      </div>
      {/* Mobile table header */}
      <div className="grid sm:hidden grid-cols-3 gap-2 px-4 py-2 text-xs font-semibold text-gray-500 bg-gray-50 border-b border-gray-100">
        <span>Bottle</span>
        <span className="text-right">Stock</span>
        <span className="text-right">Coverage</span>
      </div>

      {/* Bottle list */}
      <div className="overflow-y-auto" style={{ maxHeight: 330 }}>
        {bottles.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-gray-400">
            <FaWineBottle className="h-8 w-8 mb-2 opacity-40" />
            <p className="text-sm">No bottles in this category</p>
          </div>
        ) : (
          bottles.map((bottle, idx) => {
            const statusCfg = STATUS_CONFIG[bottle.parStatus];
            const parVal = parseFloat(bottle.par7Units);
            const stockVsPar =
              parVal > 0 ? bottle.stockUnits - parVal : null;

            return (
              <div
                key={bottle.bottleId}
                className={`transition-colors hover:bg-gray-50 ${
                  idx !== bottles.length - 1
                    ? "border-b border-gray-50"
                    : ""
                }`}
              >
                {/* Desktop row */}
                <div className="hidden sm:grid grid-cols-12 gap-2 px-5 py-3 items-center text-sm">
                  {/* Name + status indicator */}
                  <div className="col-span-4 flex items-center gap-2 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{
                        backgroundColor: statusCfg?.color || "#6b7280",
                      }}
                    />
                    <span
                      className="truncate font-medium text-gray-800"
                      title={bottle.name}
                    >
                      {bottle.name}
                    </span>
                  </div>

                  {/* Category badge */}
                  <div className="col-span-2 flex justify-center">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${getCategoryColor(
                        bottle.category
                      )}`}
                    >
                      {bottle.category}
                    </span>
                  </div>

                  {/* Stock */}
                  <div className="col-span-2 text-right">
                    <span className="font-bold text-gray-800">
                      {bottle.stockUnits}
                    </span>
                    {stockVsPar !== null && (
                      <span
                        className={`ml-1 text-[10px] font-semibold ${
                          stockVsPar >= 0
                            ? "text-emerald-500"
                            : "text-amber-500"
                        }`}
                      >
                        {stockVsPar >= 0 ? "+" : ""}
                        {stockVsPar.toFixed(0)}
                      </span>
                    )}
                  </div>

                  {/* PAR */}
                  <div className="col-span-2 text-right text-gray-600">
                    {parVal > 0 ? parVal.toFixed(1) : "—"}
                  </div>

                  {/* Coverage */}
                  <div className="col-span-2 text-right">
                    {bottle.coverageDays !== null ? (
                      <span
                        className={`font-semibold ${
                          bottle.coverageDays >= 7
                            ? "text-emerald-600"
                            : bottle.coverageDays >= 3
                            ? "text-amber-600"
                            : "text-red-600"
                        }`}
                      >
                        {bottle.coverageDays.toFixed(1)}d
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </div>
                </div>

                {/* Mobile row */}
                <div className="grid sm:hidden grid-cols-3 gap-2 px-4 py-3 items-center text-sm">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{
                        backgroundColor: statusCfg?.color || "#6b7280",
                      }}
                    />
                    <div className="min-w-0">
                      <span
                        className="block truncate font-medium text-gray-800 text-xs"
                        title={bottle.name}
                      >
                        {bottle.name}
                      </span>
                      <span
                        className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-full ${getCategoryColor(
                          bottle.category
                        )}`}
                      >
                        {bottle.category}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-bold text-gray-800 text-xs">
                      {bottle.stockUnits}
                    </span>
                    {stockVsPar !== null && (
                      <span
                        className={`ml-0.5 text-[9px] font-semibold ${
                          stockVsPar >= 0
                            ? "text-emerald-500"
                            : "text-amber-500"
                        }`}
                      >
                        {stockVsPar >= 0 ? "+" : ""}
                        {stockVsPar.toFixed(0)}
                      </span>
                    )}
                  </div>

                  <div className="text-right">
                    {bottle.coverageDays !== null ? (
                      <span
                        className={`text-xs font-semibold ${
                          bottle.coverageDays >= 7
                            ? "text-emerald-600"
                            : bottle.coverageDays >= 3
                            ? "text-amber-600"
                            : "text-red-600"
                        }`}
                      >
                        {bottle.coverageDays.toFixed(1)}d
                      </span>
                    ) : (
                      <span className="text-gray-400 text-xs">—</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer with total */}
      <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-4 sm:px-5 py-2.5 flex items-center justify-between text-xs text-gray-600">
        <span>
          Total stock:{" "}
          <strong className="text-gray-800">
            {bottles.reduce((s, b) => s + b.stockUnits, 0)} units
          </strong>
        </span>
        <span className="flex items-center gap-1 text-indigo-500">
          <FaChevronRight className="h-2.5 w-2.5" />
          {bottles.length} bottle{bottles.length !== 1 ? "s" : ""}
        </span>
      </div>
    </div>
  );
});
BottleListPopover.displayName = "BottleListPopover";

/* ─── Custom Tooltip ──────────────────────────────────────────────────── */

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload || !payload.length) {
    return null;
  }

  const stockData = payload.find((p: any) => p.dataKey === "stock");
  const parData = payload.find((p: any) => p.dataKey === "par");
  const avgData = payload.find((p: any) => p.dataKey === "avg");
  const coverageData = payload[0]?.payload?.coverage;
  const fullName = payload[0]?.payload?.fullName || label;
  const category = payload[0]?.payload?.category;
  const index = payload[0]?.payload?.index;

  const getStatus = () => {
    if (!parData || parData.value === 0) {
      return {
        status: "No History",
        color: "text-gray-600",
        bg: "bg-gray-100",
        icon: "⚪",
      };
    }
    if (stockData.value >= parData.value) {
      return {
        status: "On Track",
        color: "text-emerald-600",
        bg: "bg-emerald-50",
        icon: "✓",
      };
    }
    return {
      status: "Below PAR",
      color: "text-amber-600",
      bg: "bg-amber-50",
      icon: "⚠",
    };
  };

  const statusInfo = getStatus();

  return (
    <div className="bg-white rounded-xl shadow-2xl border border-gray-200 p-4 min-w-[280px] backdrop-blur-sm">
      {/* Header */}
      <div className="border-b border-gray-200 pb-3 mb-3">
        <div className="flex items-center gap-2 mb-1.5">
          {index && (
            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-indigo-100 text-[11px] font-bold text-indigo-700 flex-shrink-0">
              {index}
            </span>
          )}
          <h4 className="font-bold text-gray-800 text-sm leading-tight">
            {fullName}
          </h4>
        </div>
        <div className="flex items-center gap-2">
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${statusInfo.bg} text-xs font-semibold ${statusInfo.color}`}
          >
            <span>{statusInfo.icon}</span>
            <span>{statusInfo.status}</span>
          </div>
          {category && (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
              {category}
            </span>
          )}
        </div>
      </div>

      {/* Metrics */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between p-2 rounded-lg bg-blue-50/50 border border-blue-100">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500" />
            <span className="text-xs font-medium text-gray-700">
              Current Stock
            </span>
          </div>
          <span className="text-sm font-bold text-blue-700">
            {stockData?.value ?? 0} units
          </span>
        </div>

        <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50/50 border border-emerald-100">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500" />
            <span className="text-xs font-medium text-gray-700">
              PAR Level
            </span>
          </div>
          <span className="text-sm font-bold text-emerald-700">
            {parData?.value?.toFixed(2) || "0"} units
          </span>
        </div>

        <div className="flex items-center justify-between p-2 rounded-lg bg-amber-50/50 border border-amber-100">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-amber-500" />
            <span className="text-xs font-medium text-gray-700">
              Avg Consumption
            </span>
          </div>
          <span className="text-sm font-bold text-amber-700">
            {avgData?.value?.toFixed(2) || "0"} units
          </span>
        </div>
      </div>

      {/* Coverage */}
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

      {/* vs PAR */}
      {parData && parData.value > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-600">vs PAR:</span>
            <span
              className={`text-sm font-semibold ${
                stockData.value >= parData.value
                  ? "text-emerald-600"
                  : "text-amber-600"
              }`}
            >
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
