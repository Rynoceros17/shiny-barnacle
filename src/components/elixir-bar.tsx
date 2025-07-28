import React, { useEffect, useRef } from 'react';
import { Droplet } from 'lucide-react';

interface ElixirBarProps {
    elixir: number;
    setElixir: React.Dispatch<React.SetStateAction<number>>;
    isEnemy?: boolean;
}

const ElixirBar = ({ elixir, setElixir, isEnemy = false }: ElixirBarProps) => {
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        // Clear any existing timer before setting a new one
        if (timerRef.current) {
            clearInterval(timerRef.current);
        }

        timerRef.current = setInterval(() => {
            setElixir(prev => Math.min(10, prev + 1));
        }, 2800); // Clash Royale elixir rate is 1 per 2.8s

        // Cleanup function to clear interval on component unmount
        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        };
    }, [setElixir]);


  return (
    <div className={`flex items-center justify-center bg-purple-900/80 rounded-full h-6 border-2 border-purple-500/80 p-0.5 ${isEnemy ? 'flex-row-reverse' : ''}`}>
      <div className="flex items-center h-full">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className={`w-5 h-full transition-colors duration-300 ${i < elixir ? 'bg-pink-500' : 'bg-transparent'} ${isEnemy ? (i===0 ? 'rounded-r-sm' : '') + (i===9 ? 'rounded-l-sm' : '') : (i === 0 ? 'rounded-l-sm' : '') + (i === 9 ? 'rounded-r-sm' : '')} border-r border-purple-700/50 last:border-r-0`}></div>
        ))}
      </div>
      <Droplet className={`mx-2 ${isEnemy ? 'text-red-400' : 'text-pink-400'}`} size={16} />
      <span className="text-white font-bold text-md w-4 text-center">{elixir}</span>
    </div>
  );
};

export default ElixirBar;
