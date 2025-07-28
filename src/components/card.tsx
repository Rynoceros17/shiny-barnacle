'use client';
import React from 'react';
import { useDrag } from 'react-dnd';
import { CardData } from '@/lib/cards';
import { Swords, Zap, Shield } from 'lucide-react';


interface CardProps {
  data: CardData;
}

const rarityColor: Record<CardData['rarity'], string> = {
    common: 'bg-gray-200 border-gray-400 text-black',
    rare: 'bg-orange-200 border-orange-400 text-black',
    epic: 'bg-purple-300 border-purple-500 text-black',
    legendary: 'bg-yellow-300 border-yellow-500 text-black'
}

const Card = ({ data }: CardProps) => {
   const [{ isDragging }, drag] = useDrag(() => ({
    type: 'card',
    item: { card: data },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  const getIcon = () => {
    switch (data.type) {
      case 'troop': return <Swords size={32} />;
      case 'spell': return <Zap size={32} />;
      case 'building': return <Shield size={32} />;
      default: return null;
    }
  }

  return (
    <div
      ref={drag}
      style={{ opacity: isDragging ? 0.5 : 1 }}
      className={`w-20 h-28 rounded-lg p-1.5 flex flex-col items-center justify-between relative cursor-grab ${rarityColor[data.rarity]} border-2 shadow-md`}
    >
        <div className="absolute top-1 left-1 bg-blue-600 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center border-2 border-white z-10">
          {data.elixir}
        </div>
      
        <div className="w-full text-center">
            <div className="w-16 h-16 bg-gray-500/50 rounded-md mb-1 flex items-center justify-center mx-auto">
                 {getIcon()}
            </div>
            <p className="text-xs font-bold truncate w-full">{data.name}</p>
        </div>
        
    </div>
  );
};

export default Card;
