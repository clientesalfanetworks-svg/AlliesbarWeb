import React from 'react';
import { MdRestartAlt } from "react-icons/md";

interface InfoPanelProps {
  bottleDetected: boolean;
  isDetecting: boolean;
  currentFillPercentage: number;
  volumeText: string;
  showOriginalImage: boolean;
  setShowOriginalImage: (show: boolean) => void;
  userAdjustedLevel: number | null;
  resetUserAdjustedLevel: () => void;
  onReset: () => void;
}

const InfoPanel: React.FC<InfoPanelProps> = ({
  bottleDetected,
  isDetecting,
  currentFillPercentage,
  volumeText,
  showOriginalImage,
  setShowOriginalImage,
  userAdjustedLevel,
  resetUserAdjustedLevel,
  onReset
}) => {
  return (
    <div className="p-4 flex flex-col gap-4">
      {bottleDetected && !isDetecting && (
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-lg">Liquid Level</h3>
            <div className="bg-blue-600/80 px-3 py-1 rounded-full text-sm font-bold">
              {volumeText}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="w-full h-5 bg-slate-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-600 to-cyan-400" 
                style={{ width: `${currentFillPercentage}%` }}
              />
            </div>
            <span className="text-lg font-bold w-16 text-right">{currentFillPercentage}%</span>
          </div>
          
          <div className="flex justify-between mt-2">
            <label className="flex items-center gap-2 text-sm">
              <input 
                type="checkbox" 
                checked={showOriginalImage} 
                onChange={() => setShowOriginalImage(!showOriginalImage)} 
                className="rounded"
              />
              Show original image
            </label>
            
            {userAdjustedLevel !== null && (
              <button 
                className="text-sm text-cyan-400 py-1 px-3 border border-cyan-800 rounded-md"
                onClick={resetUserAdjustedLevel}
              >
                Reset
              </button>
            )}
          </div>
        </div>
      )}
      
      <button 
        onClick={onReset} 
        className="py-2 px-4 bg-slate-600 hover:bg-slate-700 rounded-lg flex items-center justify-center gap-2 mt-2"
      >
       <MdRestartAlt />
        Restart
      </button>
    </div>
  );
};

export default InfoPanel;