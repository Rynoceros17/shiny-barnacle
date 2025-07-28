
'use client';
import React, { useState, useEffect } from 'react';
import { CardData } from '@/lib/cards';

interface TroopProps {
  card: CardData;
  initialPosition: { x: number; y: number };
}

const Troop = ({ card, initialPosition }: TroopProps) => {
  const [position, setPosition] = useState(initialPosition);

  useEffect(() => {
    // Animate troop moving up the screen
    const interval = setInterval(() => {
      setPosition(prev => ({ ...prev, y: prev.y - 5 }));
    }, 100);

    // Clean up when troop goes off-screen or is destroyed
    return () => clearInterval(interval);
  }, []);

  if (position.y < -50) return null; // Remove when off-screen

  return (
    <div
      className="absolute transition-all duration-100 ease-linear"
      style={{ top: `${position.y}px`, left: `${position.x}px` }}
    >
        <div className="w-12 h-12 bg-blue-400 rounded-full flex items-center justify-center border-4 border-blue-800 shadow-lg">
            <p className="text-white font-bold text-xs text-center">{card.name}</p>
        </div>
    </div>
  );
};

export default Troop;
