import React from 'react';
import type { TowerData } from './battlefield';

interface TowerProps {
  data: TowerData;
  position: { x: number, y: number }
}

const Tower = ({ data, position }: TowerProps) => {
  const isKing = data.type === 'king';
  const size = isKing ? 'w-20 h-24' : 'w-16 h-20';
  const color = data.owner === 'player' ? 'bg-blue-600 border-blue-800' : 'bg-red-600 border-red-800';
  const healthPercentage = (data.hp / data.maxHp) * 100;

  return (
    <div 
        className={`${size} ${color} rounded-t-lg border-4 flex flex-col items-center justify-between p-1 absolute`}
        style={{
            left: `${position.x - (isKing ? 40: 32)}px`,
            top: `${position.y - (isKing ? 48: 40)}px`
        }}
    >
        <div className="w-full text-center">
             {isKing && <div className="text-2xl -mt-1">👑</div>}
             <p className="text-white text-xs font-bold">{data.hp} / {data.maxHp}</p>
        </div>
       
        <div className="bg-gray-800 w-full h-3 rounded-sm border-2 border-black">
             <div className="bg-green-500 h-full rounded-sm" style={{width: `${healthPercentage}%`}}></div>
        </div>
    </div>
  );
};

export default Tower;
