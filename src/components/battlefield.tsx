
'use client';

import React, { useState, useEffect } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { useDrop } from 'react-dnd';

import Tower from './tower';
import Card from './card';
import ElixirBar from './elixir-bar';
import Troop from './troop';
import { deck, CardData } from '@/lib/cards';

interface DeployedTroop {
  id: string;
  card: CardData;
  position: { x: number; y: number };
}

const Battlefield = () => {
  const [playerTowers, setPlayerTowers] = useState([
    { id: 'p-king', hp: 2400, type: 'king' as const },
    { id: 'p-crown1', hp: 1400, type: 'crown' as const },
    { id: 'p-crown2', hp: 1400, type: 'crown' as const },
  ]);
  const [enemyTowers, setEnemyTowers] = useState([
    { id: 'e-king', hp: 2400, type: 'king' as const },
    { id: 'e-crown1', hp: 1400, type: 'crown' as const },
    { id: 'e-crown2', hp: 1400, type: 'crown' as const },
  ]);
  const [elixir, setElixir] = useState(5);
  const [hand, setHand] = useState(deck.slice(0, 4));
  const [deployedTroops, setDeployedTroops] = useState<DeployedTroop[]>([]);

  const handleDrop = (card: CardData, monitor: any) => {
    if (elixir >= card.elixir) {
      const offset = monitor.getClientOffset();
      // NOTE: This is a simplified position calculation
      const battlefieldRect = document.querySelector('.battlefield-drop-zone')?.getBoundingClientRect();
      if (!battlefieldRect) return;
      
      const x = offset.x - battlefieldRect.left;
      const y = offset.y - battlefieldRect.top;

      // Prevent dropping on enemy side for this prototype
      if (y < battlefieldRect.height / 2) {
          console.log("Cannot deploy on enemy territory!");
          return;
      }

      setElixir((prev) => prev - card.elixir);
      
      if (card.type === 'troop') {
        setDeployedTroops((prev) => [...prev, { id: crypto.randomUUID(), card, position: { x, y } }]);
      } else if (card.type === 'spell') {
         // Spell effect would be triggered here
         console.log(`Casted ${card.name}!`);
      }

      // Cycle card
      const newCard = deck.find(c => !hand.some(h => h.id === c.id));
      setHand(prev => [...prev.filter(c => c.id !== card.id), ...(newCard ? [newCard] : [])]);

    } else {
      console.log('Not enough elixir!');
    }
  };

  const [, drop] = useDrop(() => ({
    accept: 'card',
    drop: (item: { card: CardData }, monitor) => handleDrop(item.card, monitor),
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
    }),
  }));


  return (
    <DndProvider backend={HTML5Backend}>
      <div className="w-[400px] h-[700px] bg-yellow-200 border-4 border-yellow-600 rounded-lg relative overflow-hidden">
        {/* Enemy Side */}
        <div className="absolute top-8 left-1/2 -translate-x-1/2">
          <Tower data={enemyTowers[0]} />
        </div>
        <div className="absolute top-20 left-8">
          <Tower data={enemyTowers[1]} />
        </div>
        <div className="absolute top-20 right-8">
          <Tower data={enemyTowers[2]} />
        </div>
        
        {/* River */}
        <div className="absolute top-1/2 left-0 w-full h-1 bg-blue-500 -translate-y-1/2"></div>
        <div className="absolute top-1/2 left-8 w-16 h-8 bg-yellow-600 -translate-y-1/2 rounded-b-md border-4 border-yellow-700 border-t-0"></div>
        <div className="absolute top-1/2 right-8 w-16 h-8 bg-yellow-600 -translate-y-1/2 rounded-b-md border-4 border-yellow-700 border-t-0"></div>


        {/* Player Side */}
         <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
          <Tower data={playerTowers[0]} />
        </div>
        <div className="absolute bottom-20 left-8">
          <Tower data={playerTowers[1]} />
        </div>
        <div className="absolute bottom-20 right-8">
          <Tower data={playerTowers[2]} />
        </div>

        {/* Drop Zone */}
        <div ref={drop} className="absolute inset-0 battlefield-drop-zone">
           {deployedTroops.map(troop => (
               <Troop key={troop.id} card={troop.card} initialPosition={troop.position} />
           ))}
        </div>


        {/* Player Hand */}
        <div className="absolute bottom-4 w-full flex justify-center items-center gap-2 px-4">
            {hand.map(card => (
                <Card key={card.id} data={card} />
            ))}
        </div>

         {/* Elixir Bar */}
        <div className="absolute bottom-32 w-full px-8">
            <ElixirBar elixir={elixir} setElixir={setElixir} />
        </div>
      </div>
    </DndProvider>
  );
};

export default Battlefield;
