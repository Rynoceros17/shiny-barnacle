
'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Home, Shield, DollarSign, Waves, Crosshair, Target, CircleDot } from 'lucide-react';
import Link from 'next/link';

// Mock data for towers, we can expand this later
const towers = [
  { id: 'dart', name: 'Dart Monkey', icon: <Target className="w-8 h-8" />, cost: 200 },
  { id: 'tack', name: 'Tack Shooter', icon: <CircleDot className="w-8 h-8" />, cost: 360 },
  { id: 'sniper', name: 'Sniper Monkey', icon: <Crosshair className="w-8 h-8" />, cost: 400 },
];

export default function BloonsPage() {
  const [lives, setLives] = useState(20);
  const [cash, setCash] = useState(650);
  const [wave, setWave] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);

  const startGame = () => {
    setGameStarted(true);
    setWave(1);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-800 text-white p-4">
      <div className="w-full max-w-6xl flex gap-4">
        {/* Game Arena */}
        <div className="flex-grow bg-green-500 rounded-lg relative aspect-[4/3] overflow-hidden border-4 border-brown-700">
          {/* SVG Path for Bloons */}
          <svg width="100%" height="100%" viewBox="0 0 800 600" className="absolute top-0 left-0">
            <path
              d="M -50 100 Q 100 100 150 200 T 300 300 Q 400 350 500 300 T 650 200 Q 750 150 850 150"
              fill="none"
              stroke="#a0522d"
              strokeWidth="35"
              strokeLinecap="round"
            />
             <path
              d="M -50 100 Q 100 100 150 200 T 300 300 Q 400 350 500 300 T 650 200 Q 750 150 850 150"
              fill="none"
              stroke="#c27a4a"
              strokeWidth="25"
              strokeLinecap="round"
            />
          </svg>
          
           {!gameStarted && (
            <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center z-10">
              <Button size="lg" onClick={startGame} className="text-2xl px-8 py-6">
                Start Game
              </Button>
            </div>
          )}

        </div>

        {/* Right Sidebar */}
        <div className="w-48 bg-gray-700 rounded-lg p-4 flex flex-col gap-4">
          <h2 className="text-xl font-bold text-center">Towers</h2>
          {towers.map((tower) => (
            <div key={tower.id} className="bg-gray-600 p-2 rounded-lg flex flex-col items-center gap-2 cursor-pointer hover:bg-gray-500 transition-colors">
              <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center">{tower.icon}</div>
              <span className="font-semibold">{tower.name}</span>
              <div className="flex items-center gap-1">
                <DollarSign className="w-4 h-4 text-green-400" />
                <span className="text-lg font-bold">{tower.cost}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom HUD */}
      <div className="w-full max-w-6xl mt-4 bg-gray-900 p-2 rounded-lg flex justify-between items-center">
        <Link href="/" passHref>
          <Button variant="secondary">
            <Home className="mr-2" /> Back to Home
          </Button>
        </Link>
        <div className="flex items-center gap-6 text-2xl">
          <div className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-red-500" />
            <span className="font-bold">{lives}</span>
          </div>
          <div className="flex items-center gap-2">
            <DollarSign className="w-8 h-8 text-green-400" />
            <span className="font-bold">{cash}</span>
          </div>
          <div className="flex items-center gap-2">
            <Waves className="w-8 h-8 text-blue-400" />
            <span className="font-bold">Wave: {wave} / 20</span>
          </div>
        </div>
        <Button disabled={!gameStarted}>Start Next Wave</Button>
      </div>
    </div>
  );
}
