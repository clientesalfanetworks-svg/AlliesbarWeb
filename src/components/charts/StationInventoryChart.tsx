import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Line
} from "recharts";

interface StationData {
  name: string;
  bottles: number;
  fill: string;
}

interface StationInventoryChartProps {
  data: StationData[];
  originalData: { station: string, bottleCount: number }[];
}

const StationInventoryChart: React.FC<StationInventoryChartProps> = ({ data, originalData }) => {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-100 overflow-visible">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-gray-800">
            Inventory by Station
          </h3>
          <div className="bg-blue-50 text-xs px-2 py-1 rounded-full text-blue-600 font-medium">
            0 stations
          </div>
        </div>
        
        <div className="h-72 flex items-center justify-center text-sm text-slate-500 bg-slate-50 rounded-md">
          <div className="text-center">
            <div className="mb-2 text-slate-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p>No station data to display</p>
            <p className="text-xs mt-1 text-slate-400">Add stations to see data here</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-100 overflow-visible">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-gray-800">
          Inventory by Station
        </h3>
        <div className="bg-blue-50 text-xs px-2 py-1 rounded-full text-blue-600 font-medium">
          {data.length} stations
        </div>
      </div>
      
      <div className="w-full h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart 
            data={data}
            margin={{ top: 10, right: 30, left: 0, bottom: 5 }}
          >
            <defs>
              <linearGradient id="colorBottles" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 12, fill: '#6b7280' }}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 12, fill: '#6b7280' }}
              width={40}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: '#fff',
                border: 'none',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                padding: '10px'
              }}
              formatter={(value) => [`${value} bottles`, 'Inventory']}
              animationDuration={300}
            />
            <Area 
              type="monotone" 
              dataKey="bottles" 
              stroke="#3b82f6" 
              strokeWidth={3}
              fill="url(#colorBottles)" 
              animationDuration={1500}
              animationEasing="ease-out"
            />
            
            {/* Puntos para mayor claridad visual */}
            <Line 
              type="monotone" 
              dataKey="bottles" 
              stroke="#3b82f6" 
              strokeWidth={0} 
              dot={{
                stroke: '#3b82f6',
                strokeWidth: 2,
                r: 6,
                fill: '#ffffff'
              }}
              activeDot={{
                r: 8,
                stroke: '#3b82f6',
                strokeWidth: 2,
                fill: '#ffffff'
              }}
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {originalData.slice(0, 4).map((station, idx) => (
          <div 
            key={station.station} 
            className="bg-white p-4 rounded-lg shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center mb-2">
              <div className="w-2 h-2 rounded-full bg-blue-500 mr-2"></div>
              <div className="text-sm font-medium text-slate-700 truncate">
                {station.station}
              </div>
            </div>
            <div className="text-lg font-bold text-slate-800 mb-2">
              {station.bottleCount}
              <span className="text-xs font-normal text-slate-500 ml-1">bottles</span>
            </div>
            <div 
              className="w-full h-2 mt-2 rounded-full bg-slate-100 overflow-hidden"
            >
              <div 
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-600" 
                style={{ 
                  width: `${Math.min(100, (station.bottleCount / (Math.max(...originalData.map(s => s.bottleCount)) || 1)) * 100)}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StationInventoryChart;