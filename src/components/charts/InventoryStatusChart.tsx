import React, { useState, useRef } from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import StatusDistributionPreview from "../inventory/StatusDistributionPreview";
import { TbHandClick } from "react-icons/tb";
import { MdAdsClick } from "react-icons/md";

interface StatusItem {
  name: string;
  value: number;
  color: string;
  bottles: number;
  percentage: string | number;
}

interface InventoryStatusChartProps {
  data: StatusItem[];
  stationData?: any[]; // Datos de estación para el preview
}

const InventoryStatusChart: React.FC<InventoryStatusChartProps> = ({
  data,
  stationData = [],
}) => {
  const [showStatusPreview, setShowStatusPreview] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string | undefined>(
    undefined
  );
  const [chartRef, setChartRef] = useState<HTMLDivElement | null>(null);
  const legendRefs = useRef<Map<string, HTMLDivElement | null>>(new Map());

  if (!data || data.length === 0) {
    return (
      <div className="h-full w-full flex items-center justify-center text-sm text-slate-500 bg-slate-50 rounded-md">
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
                d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <p>No inventory status data</p>
          <p className="text-xs mt-1 text-slate-400">
            Add items to see status distribution
          </p>
        </div>
      </div>
    );
  }

  const handleStatusClick = (status: string | undefined) => {
    // Si el estado seleccionado es el mismo, cerramos el preview
    if (status === selectedStatus) {
      setShowStatusPreview(false);
      setSelectedStatus(undefined);
    } else {
      // Si seleccionamos un nuevo estado, mostramos el preview
      setSelectedStatus(status);
      setShowStatusPreview(true);
    }
  };

  const handlePieClick = (data: any, index: number) => {
    if (data && data.name) {
      handleStatusClick(data.name);
    }
  };

  const handleStationStatusClick = (stationId: number, status: string) => {
    // Map status names to filter values
    const statusFilterMap: Record<string, string> = {
      "Good level": "good",
      "Low level": "low",
      "Critical level": "critical",
    };

    const statusFilter = statusFilterMap[status];
    if (statusFilter) {
      window.location.href = `/inventory?mode=station-status-filter&stationId=${stationId}&status=${statusFilter}`;
    }
  };

  return (
    <div
      className="relative bg-white p-6 rounded-lg shadow-lg border border-gray-100 overflow-visible"
      ref={setChartRef}
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-gray-800">Inventory Status</h3>
        <div className="bg-blue-50 text-xs px-3 py-1 rounded text-blue-600 font-medium flex items-center">
          <TbHandClick className="mr-1.5 h-3.5 w-3.5" />
          Click on legend to see distribution
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
        {/* Gráfico mejorado con efecto de sombra y tamaño consistente */}
        <div className="w-full h-64 sm:h-[220px] flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <defs>
                {data.map((entry, index) => (
                  <filter
                    key={`shadow-${index}`}
                    id={`shadow-${index}`}
                    x="-20%"
                    y="-20%"
                    width="140%"
                    height="140%"
                  >
                    <feDropShadow
                      dx="0"
                      dy="0"
                      stdDeviation="3"
                      floodColor={entry.color}
                      floodOpacity="0.3"
                    />
                  </filter>
                ))}
              </defs>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={2}
                cornerRadius={4}
                dataKey="value"
                label={({ percent }) =>
                  percent && percent > 0 ? `${Math.round(percent * 100)}%` : ""
                }
                labelLine={false}
                animationBegin={200}
                animationDuration={800}
                animationEasing="ease-out"
                onClick={handlePieClick}
                cursor="pointer"
              >
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color}
                    stroke="#ffffff"
                    strokeWidth={selectedStatus === entry.name ? 5 : 3}
                    filter={`url(#shadow-${index})`}
                    style={{
                      transform:
                        selectedStatus === entry.name
                          ? "scale(1.05)"
                          : "scale(1)",
                      transformOrigin: "center",
                      transition:
                        "transform 0.3s ease-out, stroke-width 0.2s ease",
                    }}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, name, props) => [
                  `${value} bottles (${props.payload.percentage}%)`,
                  props.payload.name,
                ]}
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                  padding: "10px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend con leyendas clickeables */}
        <div className="w-full">
          <div className="space-y-3 relative">
            {data.map((entry, index) => (
              <div
                key={entry.name}
                className={`bg-white border border-gray-100 shadow-sm rounded-lg p-3 transition-all hover:shadow-md cursor-pointer relative ${
                  selectedStatus === entry.name
                    ? "ring-2 ring-offset-1 ring-indigo-300"
                    : ""
                }`}
                style={{ borderLeft: `4px solid ${entry.color}` }}
                onClick={() => handleStatusClick(entry.name)}
                ref={(el) => {
                  legendRefs.current.set(entry.name, el);
                }}
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <span
                      className="w-3 h-3 rounded-full flex-shrink-0 mr-2"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className="font-medium text-gray-800">
                      {entry.name}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-sm font-semibold text-gray-700 mr-1">
                      {entry.percentage}%
                    </span>
                    <MdAdsClick className="h-3 w-3 text-indigo-400 animate-pulse " />
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs text-gray-500">
                    {entry.bottles} bottles
                  </span>
                  <div className="w-32 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${entry.percentage}%`,
                        backgroundColor: entry.color,
                      }}
                    />
                  </div>
                </div>

                {/* Popup para el status seleccionado */}
                {showStatusPreview && selectedStatus === entry.name && (
                  <div
                    className="absolute z-50 right-0"
                    style={{ top: "-280px" }}
                  >
                    <StatusDistributionPreview
                      statusData={data.map((item) => ({
                        ...item,
                        percentage:
                          typeof item.percentage === "string"
                            ? parseFloat(item.percentage)
                            : Number(item.percentage),
                        bottles: Number(item.bottles || 0),
                        value: Number(item.value || 0),
                      }))}
                      stationData={stationData || []}
                      onStatusClick={handleStatusClick}
                      onStationStatusClick={handleStationStatusClick}
                      title="Station Distribution"
                      selectedStatus={selectedStatus}
                      onClose={() => {
                        setShowStatusPreview(false);
                        setSelectedStatus(undefined);
                      }}
                      className="w-80"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InventoryStatusChart;
