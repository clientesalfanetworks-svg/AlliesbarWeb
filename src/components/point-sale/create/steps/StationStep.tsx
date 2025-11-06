import React from "react";
import { FaBox } from "react-icons/fa";
import type { Station } from "@/core/models/station";

interface StationStepProps {
  stations: Station[];
  onSelectStation: (stationId: number) => void;
}

export const StationStep: React.FC<StationStepProps> = ({ stations, onSelectStation }) => {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h4 className="text-3xl font-bold text-gray-900 mb-2">Choose Your Station</h4>
        <p className="text-gray-600">Select the station where this sale will be processed</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {stations.map((station) => (
          <button
            key={station.id}
            onClick={() => onSelectStation(station.id)}
            className="group bg-white border-2 border-gray-200 rounded-2xl p-6 hover:border-navy-600 hover:shadow-xl transition-all transform hover:-translate-y-1"
          >
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-navy-100 to-navy-50 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:from-navy-600 group-hover:to-navy-500 transition-all">
                <FaBox className="text-navy-700 group-hover:text-white text-3xl transition-colors" />
              </div>
              <div className="font-bold text-xl text-gray-900 mb-2">{station.type}</div>
              <div className="text-sm text-gray-600">{station.days_attention}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};