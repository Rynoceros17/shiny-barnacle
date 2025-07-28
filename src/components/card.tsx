
'use client';
import React from 'react';
import { CardData } from '@/lib/cards';
import { Swords, Zap, Shield } from 'lucide-react';


interface CardProps {
  data: CardData;
  onCardClick: (card: CardData) => void;
  playerElixir: number;
}

const rarityColor: Record<CardData['rarity'], string> = {
    common: 'bg-gray-200 border-gray-400 text-black',
    rare: 'bg-orange-200 border-orange-400 text-black',
    epic: 'bg-purple-300 border-purple-500 text-black',
    legendary: 'bg-yellow-300 border-yellow-500 text-black'
}

const Card = ({ data, onCardClick, playerElixir }: CardProps) => {
  const canAfford = playerElixir >= data.elixir;

  const getIcon = () => {
    switch (data.type) {
      case 'troop': return <Swords size={32} />;
      case 'spell': return <Zap size={32} />;
      case 'building': return <Shield size={32} />;
      default: return null;
    }
  }

  const handleClick = () => {
    if (canAfford) {
      onCardClick(data);
    }
  }

  return (
    <div
      onClick={handleClick}
      className={`w-20 h-28 rounded-lg p-1.5 flex flex-col items-center justify-between relative ${rarityColor[data.rarity]} border-2 shadow-md transition-all ${canAfford ? 'cursor-pointer hover:scale-105' : 'opacity-50 grayscale'}`}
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
