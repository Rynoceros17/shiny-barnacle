'use client';
import React from 'react';
import type { DeployedTroop } from './battlefield';
import { Swords } from 'lucide-react';

interface TroopProps {
  troopData: DeployedTroop;
}

const Troop = ({ troopData }: TroopProps) => {
  const { card, position, owner, hp } = troopData;

  // Render nothing if troop is off-screen (e.g. after being defeated)
  if (position.y < -50 || position.y > 800) return null; 

  const borderColor = owner === 'player' ? 'border-blue-700' : 'border-red-700';
  const healthPercentage = (hp / (card.stats?.hitpoints || 1)) * 100;

  return (
    <div
      className="absolute transition-all duration-100 ease-linear flex flex-col items-center"
      style={{ 
          top: `${position.y}px`, 
          left: `${position.x}px`, 
          transform: `translateX(-50%) translateY(-50%)` 
      }}
    >
        <div className="bg-gray-800 w-10 h-1.5 rounded-sm border border-black mb-1">
            <div className="bg-green-500 h-full rounded-sm" style={{width: `${healthPercentage}%`}}></div>
        </div>
        <div className={`w-12 h-12 bg-gray-400/50 backdrop-blur-sm rounded-full flex items-center justify-center border-4 ${borderColor} shadow-lg`}>
            <Swords className={owner === 'player' ? 'text-blue-200' : 'text-red-200'}/>
        </div>
        <p className="text-white text-[10px] bg-black/50 px-1 rounded-sm">{card.name}</p>
    </div>
  );
};

export default Troop;
