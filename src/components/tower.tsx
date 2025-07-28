
import React from 'react';

interface TowerProps {
  data: {
    id: string;
    hp: number;
    type: 'king' | 'crown';
  };
}

const Tower = ({ data }: TowerProps) => {
  const isKing = data.type === 'king';
  const size = isKing ? 'w-20 h-24' : 'w-16 h-20';
  const color = 'bg-red-500 border-red-800'; // Could be blue for player

  return (
    <div className={`${size} ${color} rounded-t-lg border-4 flex flex-col items-center justify-end p-1 relative`}>
        {isKing && <div className="absolute -top-3 text-2xl">👑</div>}
        <div className="bg-red-200 w-full h-3 rounded-sm border-2 border-red-800">
             <div className="bg-green-500 h-full" style={{width: '100%'}}></div>
        </div>
        <p className="text-white text-sm font-bold">{data.hp}</p>
    </div>
  );
};

export default Tower;
