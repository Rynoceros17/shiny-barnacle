
'use client';
import React from 'react';
import { useDrag } from 'react-dnd';
import { CardData } from '@/lib/cards';
import { Gem, Droplet } from 'lucide-react';

interface CardProps {
  data: CardData;
}

const rarityColor: Record<CardData['rarity'], string> = {
    common: 'bg-gray-200 border-gray-400',
    rare: 'bg-orange-200 border-orange-400',
    epic: 'bg-purple-300 border-purple-500',
    legendary: 'bg-yellow-300 border-yellow-500'
}

const Card = ({ data }: CardProps) => {
   const [{ isDragging }, drag] = useDrag(() => ({
    type: 'card',
    item: { card: data },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  return (
    <div
      ref={drag}
      style={{ opacity: isDragging ? 0.5 : 1 }}
      className={`w-20 h-28 rounded-lg p-1.5 flex flex-col items-center relative cursor-grab ${rarityColor[data.rarity]} border-2 shadow-md`}
    >
        <div className="absolute top-0 left-0.5 bg-blue-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center border-2 border-white">
          {data.elixir}
        </div>
      
        <div className="text-center mt-2">
            <div className="w-16 h-16 bg-gray-300 rounded-md mb-1 flex items-center justify-center">
                 <p className="text-xs text-gray-600 p-1">{data.name}</p>
            </div>
            <p className="text-xs font-semibold truncate w-full">{data.name}</p>
        </div>
    </div>
  );
};

export default Card;
