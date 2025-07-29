
'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Home, Shield, DollarSign, Waves, Crosshair, Target, CircleDot } from 'lucide-react';
import Link from 'next/link';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { cn } from '@/lib/utils';

const ItemTypes = {
  TOWER: 'tower',
};

// Mock data for towers, we can expand this later
const towers = [
  { id: 'dart', name: 'Dart Monkey', icon: <Target className="w-8 h-8" />, cost: 200 },
  { id: 'tack', name: 'Tack Shooter', icon: <CircleDot className="w-8 h-8" />, cost: 360 },
  { id: 'sniper', name: 'Sniper Monkey', icon: <Crosshair className="w-8 h-8" />, cost: 400 },
];

const GRID_COLS = 20;
const GRID_ROWS = 15;

const DraggableTower = ({ tower }: { tower: typeof towers[0] }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: ItemTypes.TOWER,
    item: { id: tower.id, cost: tower.cost },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  return (
    <div
      ref={drag}
      style={{ opacity: isDragging ? 0.5 : 1 }}
      className="bg-gray-600 p-2 rounded-lg flex flex-col items-center gap-2 cursor-pointer hover:bg-gray-500 transition-colors"
    >
      <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center">{tower.icon}</div>
      <span className="font-semibold">{tower.name}</span>
      <div className="flex items-center gap-1">
        <DollarSign className="w-4 h-4 text-green-400" />
        <span className="text-lg font-bold">{tower.cost}</span>
      </div>
    </div>
  );
};

const GridCell = ({ x, y, onDropTower, placedTower, isPath }: { x: number; y: number; onDropTower: any; placedTower: any; isPath: boolean }) => {
  const [{ isOver, canDrop }, drop] = useDrop(() => ({
    accept: ItemTypes.TOWER,
    drop: (item: { id: string, cost: number}) => onDropTower(item, x, y),
    canDrop: () => !placedTower && !isPath,
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
      canDrop: !!monitor.canDrop(),
    }),
  }), [placedTower, isPath, onDropTower, x, y]);
  
  const getBackgroundColor = () => {
    if (isPath) return 'transparent';
    if (isOver && canDrop) return 'bg-green-500/50';
    if (!isOver && canDrop) return 'bg-gray-400/20';
    if (isOver && !canDrop) return 'bg-red-500/50';
    return 'transparent';
  };

  const towerData = placedTower ? towers.find(t => t.id === placedTower.id) : null;

  return (
    <div
      ref={drop}
      className={cn('w-full h-full border-gray-600/50 border-r border-b flex items-center justify-center', getBackgroundColor())}
      style={{ gridColumn: x + 1, gridRow: y + 1 }}
    >
        {towerData && (
            <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-white">
                {towerData.icon}
            </div>
        )}
    </div>
  );
};


export default function BloonsPage() {
  const [lives, setLives] = useState(20);
  const [cash, setCash] = useState(650);
  const [wave, setWave] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [placedTowers, setPlacedTowers] = useState<{ [key: string]: { id: string, x: number, y: number} }>({});

    // Corrected path coordinates based on the SVG and a 20x15 grid
    const pathCoords = [
        // Path starts from off-screen left, enters at row 2
        {x: 0, y: 2}, {x: 1, y: 2}, {x: 2, y: 2}, {x: 3, y: 2},
        // Down
        {x: 3, y: 3}, {x: 3, y: 4},
        // Right
        {x: 4, y: 4}, {x: 5, y: 4}, {x: 6, y: 4},
        // Down
        {x: 6, y: 5}, {x: 6, y: 6}, {x: 6, y: 7},
        // Left
        {x: 5, y: 7}, {x: 4, y: 7},
        // Down
        {x: 4, y: 8}, {x: 4, y: 9},
        // Right
        {x: 5, y: 9}, {x: 6, y: 9}, {x: 7, y: 9}, {x: 8, y: 9}, {x: 9, y: 9}, {x: 10, y: 9},
        // Up
        {x: 10, y: 8}, {x: 10, y: 7}, {x: 10, y: 6},
        // Right
        {x: 11, y: 6}, {x: 12, y: 6}, {x: 13, y: 6},
        // Down
        {x: 13, y: 7}, {x: 13, y: 8}, {x: 13, y: 9}, {x: 13, y: 10}, {x: 13, y: 11},
        // Left
        {x: 12, y: 11}, {x: 11, y: 11}, {x: 10, y: 11}, {x: 9, y: 11},
        // Down
        {x: 9, y: 12}, {x: 9, y: 13},
        // Right and exit
        {x: 10, y: 13}, {x: 11, y: 13}, {x: 12, y: 13}, {x: 13, y: 13}, {x: 14, y: 13}, {x: 15, y: 13}, {x: 16, y: 13}, {x: 17, y: 13}, {x: 18, y: 13}, {x: 19, y: 13}, {x: 20, y: 13},
  ];

  const pathSet = new Set(pathCoords.map(p => `${p.x},${p.y}`));


  const handleDropTower = (tower: { id: string, cost: number }, x: number, y: number) => {
    const key = `${x},${y}`;
    if (cash >= tower.cost && !placedTowers[key] && !pathSet.has(key)) {
      setCash(prev => prev - tower.cost);
      setPlacedTowers(prev => ({ ...prev, [key]: { id: tower.id, x, y } }));
    } else {
        console.log("Cannot place tower here. Not enough cash, location is occupied or it's on the path.");
    }
  };


  const startGame = () => {
    setGameStarted(true);
    setWave(1);
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-800 text-white p-4">
        <div className="w-full max-w-7xl flex gap-4">
          {/* Game Arena */}
          <div className="flex-grow bg-green-500 rounded-lg relative aspect-video overflow-hidden border-4 border-yellow-700">
            {/* SVG Path for Bloons */}
             <svg width="100%" height="100%" viewBox="0 0 800 600" className="absolute top-0 left-0 pointer-events-none">
                <path
                d="M -20 100 L 140 100 C 160 100, 180 120, 180 140 L 180 180 C 180 200, 200 220, 220 220 L 300 220 C 320 220, 340 240, 340 260 L 340 340 C 340 360, 320 380, 300 380 L 220 380 C 200 380, 180 400, 180 420 L 180 460 C 180 480, 200 500, 220 500 L 460 500 C 480 500, 500 480, 500 460 L 500 340 C 500 320, 520 300, 540 300 L 620 300 C 640 300, 660 320, 660 340 L 660 500 C 660 520, 640 540, 620 540 L 420 540 C 400 540, 380 560, 380 580 L 380 620 C 380 640, 400 660, 420 660 L 820 660"
                transform="scale(1.0, 0.9) translate(0, -50)"
                fill="none"
                stroke="#a0522d"
                strokeWidth="35"
                strokeLinecap="round"
                />
                 <path
                d="M -20 100 L 140 100 C 160 100, 180 120, 180 140 L 180 180 C 180 200, 200 220, 220 220 L 300 220 C 320 220, 340 240, 340 260 L 340 340 C 340 360, 320 380, 300 380 L 220 380 C 200 380, 180 400, 180 420 L 180 460 C 180 480, 200 500, 220 500 L 460 500 C 480 500, 500 480, 500 460 L 500 340 C 500 320, 520 300, 540 300 L 620 300 C 640 300, 660 320, 660 340 L 660 500 C 660 520, 640 540, 620 540 L 420 540 C 400 540, 380 560, 380 580 L 380 620 C 380 640, 400 660, 420 660 L 820 660"
                transform="scale(1.0, 0.9) translate(0, -50)"
                fill="none"
                stroke="#c27a4a"
                strokeWidth="25"
                strokeLinecap="round"
                />
            </svg>

            <div className="absolute inset-0 grid" style={{gridTemplateColumns: `repeat(${GRID_COLS}, 1fr)`, gridTemplateRows: `repeat(${GRID_ROWS}, 1fr)`}}>
                 {Array.from({ length: GRID_ROWS }).flatMap((_, y) => 
                    Array.from({ length: GRID_COLS }).map((_, x) => (
                        <GridCell 
                            key={`${x},${y}`}
                            x={x} 
                            y={y}
                            isPath={pathSet.has(`${x},${y}`)}
                            onDropTower={handleDropTower}
                            placedTower={placedTowers[`${x},${y}`]}
                        />
                    ))
                )}
            </div>
            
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
              <DraggableTower key={tower.id} tower={tower} />
            ))}
          </div>
        </div>

        {/* Bottom HUD */}
        <div className="w-full max-w-7xl mt-4 bg-gray-900 p-2 rounded-lg flex justify-between items-center">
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
    </DndProvider>
  );
}
 