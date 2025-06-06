import React from 'react';
import type { BottleLimits as BottleLimitsType } from '@/lib/hooks/sensor/useLiquidLevel';


interface BottleLimitsProps {
  bottleLimits: BottleLimitsType;
}

const BottleLimits: React.FC<BottleLimitsProps> = ({ bottleLimits }) => {
  return (
    <>
      {/* Línea de límite superior (debajo de la tapa) */}
      <div 
        className="absolute left-0 right-0 border-t border-dashed border-yellow-400/40 z-30 pointer-events-none"
        style={{ 
          top: `${bottleLimits.topLimit * 100}%`,
        }}
      />
      
      {/* Línea de límite inferior (base) */}
      <div 
        className="absolute left-0 right-0 border-t border-dashed border-yellow-400/40 z-30 pointer-events-none"
        style={{ 
          top: `${(1 - bottleLimits.bottomLimit) * 100}%`,
        }}
      />
    </>
  );
};

export default BottleLimits;