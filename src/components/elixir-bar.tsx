
import React, { useEffect } from 'react';
import { Droplet } from 'lucide-react';

interface ElixirBarProps {
    elixir: number;
    setElixir: React.Dispatch<React.SetStateAction<number>>;
}

const ElixirBar = ({ elixir, setElixir }: ElixirBarProps) => {

    useEffect(() => {
        const timer = setInterval(() => {
            setElixir(prev => Math.min(10, prev + 1));
        }, 2800); // Clash Royale elixir rate is 1 per 2.8s
        return () => clearInterval(timer);
    }, [setElixir]);


  return (
    <div className="flex items-center justify-center bg-purple-900 rounded-full h-8 border-4 border-purple-500 p-1">
      <div className="flex items-center h-full">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className={`w-6 h-full transition-all duration-300 ${i < elixir ? 'bg-pink-500' : 'bg-transparent'} ${i === 0 ? 'rounded-l-md' : ''} ${i === 9 ? 'rounded-r-md' : ''} border-r border-purple-700 last:border-r-0`}></div>
        ))}
      </div>
      <Droplet className="ml-2 text-pink-400" />
      <span className="text-white font-bold text-lg ml-1">{elixir}</span>
    </div>
  );
};

export default ElixirBar;
