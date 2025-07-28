
'use client';

import { useState } from 'react';
import Battlefield from '@/components/battlefield';
import Card from '@/components/card';
import { CardData } from '@/lib/cards';

export default function Home() {
  const [hand, setHand] = useState<CardData[]>([]);
  const [handleCardPlay, setHandleCardPlay] = useState<(card: CardData) => void>(() => () => {});
  const [playerElixir, setPlayerElixir] = useState(0);

  return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-gray-800 p-4">
        <div className="text-center mb-4">
          <h1 className="text-4xl font-bold text-white">Clash Prototype</h1>
          <p className="text-yellow-400">Click a card to deploy troops!</p>
        </div>
        <Battlefield 
          setHand={setHand} 
          setHandleCardPlay={setHandleCardPlay}
          setPlayerElixir={setPlayerElixir}
        />
        {/* Player Hand */}
        <div className="w-full flex justify-center items-center gap-2 px-4 py-4 bg-gray-900 rounded-b-lg" style={{maxWidth: 400}}>
            {hand.map(card => (
                <Card 
                  key={card.id} 
                  data={card} 
                  onCardClick={handleCardPlay}
                  playerElixir={playerElixir}
                />
            ))}
        </div>
      </main>
  );
}
