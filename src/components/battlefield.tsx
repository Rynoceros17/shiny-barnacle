
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Shield, Swords } from 'lucide-react';

import Tower from './tower';
import ElixirBar from './elixir-bar';
import Troop from './troop';
import { deck, CardData } from '@/lib/cards';
import { TOWER_POSITIONS, ARENA_WIDTH, ARENA_HEIGHT } from '@/lib/constants';

export interface DeployedTroop {
  id: string;
  card: CardData;
  position: { x: number; y: number };
  hp: number;
  owner: 'player' | 'enemy';
  targetId: string | null;
}

export interface DeployedBuilding {
    id: string;
    card: CardData;
    position: { x: number, y: number };
    hp: number;
    owner: 'player' | 'enemy';
}


export interface TowerData {
    id: string;
    hp: number;
    maxHp: number;
    type: 'king' | 'crown';
    owner: 'player' | 'enemy';
}

const initialPlayerTowers: TowerData[] = [
    { id: 'p-king', hp: 2400, maxHp: 2400, type: 'king', owner: 'player' },
    { id: 'p-crown1', hp: 1400, maxHp: 1400, type: 'crown', owner: 'player' },
    { id: 'p-crown2', hp: 1400, maxHp: 1400, type: 'crown', owner: 'player' },
];

const initialEnemyTowers: TowerData[] = [
    { id: 'e-king', hp: 2400, maxHp: 2400, type: 'king', owner: 'enemy' },
    { id: 'e-crown1', hp: 1400, maxHp: 1400, type: 'crown', owner: 'enemy' },
    { id: 'e-crown2', hp: 1400, maxHp: 1400, type: 'crown', owner: 'enemy' },
];


interface BattlefieldProps {
    setHand: React.Dispatch<React.SetStateAction<CardData[]>>;
    setHandleCardPlay: React.Dispatch<React.SetStateAction<(card: CardData) => void>>;
    setPlayerElixir: React.Dispatch<React.SetStateAction<number>>;
}

const Arena = ({ setHand, setHandleCardPlay, setPlayerElixir }: BattlefieldProps) => {
    const [playerTowers, setPlayerTowers] = useState<TowerData[]>([]);
    const [enemyTowers, setEnemyTowers] = useState<TowerData[]>([]);
    const [elixir, setElixir] = useState(0);
    const [enemyElixir, setEnemyElixir] = useState(0);
    const [localHand, setLocalHand] = useState<CardData[]>([]);
    const [deployedTroops, setDeployedTroops] = useState<DeployedTroop[]>([]);
    const [deployedBuildings, setDeployedBuildings] = useState<DeployedBuilding[]>([]);
    const [gameOver, setGameOver] = useState<'player' | 'enemy' | null>(null);

    const restartGame = useCallback(() => {
        setPlayerTowers(JSON.parse(JSON.stringify(initialPlayerTowers)));
        setEnemyTowers(JSON.parse(JSON.stringify(initialEnemyTowers)));
        setElixir(5);
        setEnemyElixir(5);
        
        const shuffled = [...deck].sort(() => 0.5 - Math.random());
        const newHand = shuffled.slice(0, 4);
        setLocalHand(newHand);
        setHand(newHand);
        
        setDeployedTroops([]);
        setDeployedBuildings([]);
        setGameOver(null);
    }, [setHand]);

    useEffect(() => {
        restartGame();
    }, [restartGame]);

    useEffect(() => {
        setPlayerElixir(elixir);
    }, [elixir, setPlayerElixir]);
    
    const findClosestTarget = useCallback((troop: DeployedTroop, allTowers: TowerData[], allTroops: DeployedTroop[], allBuildings: DeployedBuilding[]) => {
        const opposingOwner = troop.owner === 'player' ? 'enemy' : 'player';
        
        const opposingTowers = allTowers.filter(t => t.owner === opposingOwner && t.hp > 0);
        const opposingTroops = allTroops.filter(t => t.owner === opposingOwner && t.hp > 0);
        const opposingBuildings = allBuildings.filter(b => b.owner === opposingOwner && b.hp > 0);
        
        const targets = [
            ...opposingTowers.map(t => ({id: t.id, position: TOWER_POSITIONS[t.id], hp: t.hp})),
            ...opposingTroops.map(t => ({id: t.id, position: t.position, hp: t.hp})),
            ...opposingBuildings.map(b => ({id: b.id, position: b.position, hp: b.hp}))
        ];

        if (targets.length === 0) return null;

        let closestTarget: {id: string, position: {x: number, y: number}} | null = null;
        let minDistance = Infinity;

        targets.forEach(target => {
            const distance = Math.hypot(troop.position.x - target.position.x, troop.position.y - target.position.y);
            if (distance < minDistance) {
                minDistance = distance;
                closestTarget = target;
            }
        });
        return closestTarget?.id || null;
    }, []);

    // Game Loop
    useEffect(() => {
        if (gameOver) return;

        const gameInterval = setInterval(() => {
            setDeployedTroops(currentTroops => {
                if (currentTroops.length === 0) return [];
                
                const allTowers = [...playerTowers, ...enemyTowers];
                const allBuildings = [...deployedBuildings];

                let newTroops: DeployedTroop[] = JSON.parse(JSON.stringify(currentTroops));

                // Process attacks first
                newTroops.forEach(attacker => {
                    const targetEntity = [...allTowers.map(t => ({...t, position: TOWER_POSITIONS[t.id]})), ...newTroops, ...allBuildings].find(t => t.id === attacker.targetId);
                    if (!targetEntity) return;

                    const distance = Math.hypot(attacker.position.x - targetEntity.position.x, attacker.position.y - targetEntity.position.y);
                    
                    if (distance <= 40) { // In attack range
                        const damage = attacker.card.stats?.damage || 50;

                        const targetTroop = newTroops.find(t => t.id === attacker.targetId);
                        if (targetTroop) {
                            targetTroop.hp = Math.max(0, targetTroop.hp - damage);
                        } else {
                            const targetTower = enemyTowers.find(t => t.id === attacker.targetId) || playerTowers.find(t => t.id === attacker.targetId);
                            const targetBuilding = deployedBuildings.find(b => b.id === attacker.targetId);

                             if (targetTower) {
                                if (attacker.owner === 'player') setEnemyTowers(towers => towers.map(t => t.id === attacker.targetId ? { ...t, hp: Math.max(0, t.hp - damage) } : t));
                                else setPlayerTowers(towers => towers.map(t => t.id === attacker.targetId ? { ...t, hp: Math.max(0, t.hp - damage) } : t));
                            } else if (targetBuilding) {
                                setDeployedBuildings(buildings => buildings.map(b => b.id === attacker.targetId ? { ...b, hp: Math.max(0, b.hp - damage) } : b));
                            }
                        }
                    }
                });

                // Then process movement
                 newTroops.forEach(troop => {
                    let currentTargetId = troop.targetId;
                    const currentTarget = [...allTowers, ...newTroops, ...allBuildings].find(t => t.id === currentTargetId);

                    if (!currentTargetId || !currentTarget || currentTarget.hp <= 0) {
                        const newTargetId = findClosestTarget(troop, allTowers, newTroops, allBuildings);
                        troop.targetId = newTargetId;
                        currentTargetId = newTargetId;
                    }

                    if (!currentTargetId) return;

                    const targetEntity = [...allTowers.map(t => ({...t, position: TOWER_POSITIONS[t.id]})), ...newTroops, ...allBuildings].find(t => t.id === currentTargetId);
                    if (!targetEntity) return;
                    
                    const targetPos = targetEntity.position;
                    const distance = Math.hypot(troop.position.x - targetPos.x, troop.position.y - targetPos.y);
                    const speed = troop.card.stats?.speed === 'fast' ? 8 : troop.card.stats?.speed === 'medium' ? 6 : 4;
    
                    if (distance > 40) { // Move towards target
                        const angle = Math.atan2(targetPos.y - troop.position.y, targetPos.x - troop.position.x);
                        troop.position.x += Math.cos(angle) * speed;
                        troop.position.y += Math.sin(angle) * speed;
                    }
                });

                setDeployedBuildings(b => b.filter(building => building.hp > 0));
                return newTroops.filter(troop => troop.hp > 0);
            });
        }, 500); // Game update rate

        return () => clearInterval(gameInterval);
    }, [deployedTroops, playerTowers, enemyTowers, deployedBuildings, findClosestTarget, gameOver]);


     // Check for game over
    useEffect(() => {
        if (playerTowers.some(t => t.type === 'king' && t.hp <= 0)) {
            setGameOver('enemy');
        } else if (enemyTowers.some(t => t.type === 'king' && t.hp <= 0)) {
            setGameOver('player');
        }
    }, [playerTowers, enemyTowers]);
    
    // Enemy AI Logic
    useEffect(() => {
        if (gameOver) return;
        
        const deployEnemyTroop = () => {
            if (enemyElixir < 3) return; 
            const cardToPlay = deck.filter(c => c.type === 'troop')[Math.floor(Math.random() * deck.filter(c => c.type === 'troop').length)];

            if (cardToPlay && cardToPlay.elixir <= enemyElixir) {
                setEnemyElixir(prev => prev - cardToPlay.elixir);
                const x = Math.random() * (ARENA_WIDTH - 80) + 40;
                
                if (cardToPlay.type === 'troop') {
                    const y = Math.random() * (ARENA_HEIGHT / 2 - 80) + 40;
                    const newTroop: DeployedTroop = {
                        id: `troop-${Date.now()}-${Math.random()}`,
                        card: cardToPlay,
                        position: { x, y },
                        hp: cardToPlay.stats?.hitpoints || 500,
                        owner: 'enemy',
                        targetId: null,
                    };
                    setDeployedTroops(prev => [...prev, newTroop]);
                }
            }
        };

        const enemyAIInterval = setInterval(deployEnemyTroop, 4000);
        
        return () => clearInterval(enemyAIInterval);
    }, [enemyElixir, gameOver]);

    const handleCardPlay = useCallback((card: CardData) => {
        if (gameOver || elixir < card.elixir) {
            console.log(gameOver ? "Game is over!" : "Not enough elixir!");
            return;
        }

        const { x, y } = TOWER_POSITIONS['p-king'];
        console.log(`Player played ${card.name}`);

        setElixir((prev) => prev - card.elixir);

        if (card.type === 'troop') {
            const newTroop: DeployedTroop = {
                id: `troop-${Date.now()}-${Math.random()}`,
                card,
                position: { x, y: y - 50 }, // Deploy in front of king tower
                hp: card.stats?.hitpoints || 500,
                owner: 'player',
                targetId: null
            };
            setDeployedTroops((prev) => [...prev, newTroop]);
        } else if (card.type === 'building') {
            const newBuilding: DeployedBuilding = {
                id: `building-${Date.now()}-${Math.random()}`,
                card,
                position: { x, y: y- 50 },
                hp: card.stats?.hitpoints || 500,
                owner: 'player',
            };
            setDeployedBuildings((prev) => [...prev, newBuilding]);
        } else if (card.type === 'spell') {
            const spellDamage = card.stats?.damage || 0;
            const spellRadius = 75;

            setDeployedTroops(troops => troops.map(troop => {
                if (troop.owner === 'enemy') {
                    const distance = Math.hypot(x - troop.position.x, y - troop.position.y);
                    if (distance <= spellRadius) {
                        return { ...troop, hp: Math.max(0, troop.hp - spellDamage) };
                    }
                }
                return troop;
            }).filter(t => t.hp > 0));

            setEnemyTowers(towers => towers.map(tower => {
                const towerPos = TOWER_POSITIONS[tower.id];
                const distance = Math.hypot(x - towerPos.x, y - towerPos.y);
                if (distance <= spellRadius) {
                    return { ...tower, hp: Math.max(0, tower.hp - spellDamage) };
                }
                return tower;
            }));
        }

        const newHand = (() => {
            const currentHandIds = localHand.map(h => h.id);
            const availableCards = deck.filter(c => !currentHandIds.includes(c.id));
            const newCard = availableCards.length > 0 ? availableCards[Math.floor(Math.random() * availableCards.length)] : null;
            return [...localHand.filter(c => c.id !== card.id), ...(newCard ? [newCard] : [])];
        })();
        setLocalHand(newHand);
        setHand(newHand);
    }, [elixir, gameOver, localHand, setHand]);
    
    useEffect(() => {
        setHandleCardPlay(() => handleCardPlay);
    }, [handleCardPlay, setHandleCardPlay]);


    return (
        <div className="w-[400px] h-[700px] bg-green-700 border-4 border-yellow-600 rounded-lg relative overflow-hidden" style={{width: ARENA_WIDTH, height: ARENA_HEIGHT}}>
            
            {gameOver && (
                <div className="absolute inset-0 bg-black bg-opacity-70 flex flex-col items-center justify-center z-50">
                    <h2 className="text-5xl font-bold text-white mb-4">{gameOver === 'player' ? 'You Win!' : 'You Lose!'}</h2>
                    <button onClick={restartGame} className="px-6 py-2 bg-yellow-500 text-black font-bold rounded-lg hover:bg-yellow-400">
                        Play Again
                    </button>
                </div>
            )}

            {/* Enemy Side */}
            {enemyTowers.map(tower => (
                <Tower key={tower.id} data={tower} position={TOWER_POSITIONS[tower.id]} />
            ))}
            
            {/* River */}
            <div className="absolute top-1/2 left-0 w-full h-1 bg-blue-500 -translate-y-1/2"></div>
            <div className="absolute top-1/2 left-8 w-16 h-8 bg-yellow-600 -translate-y-1/2 rounded-b-md border-4 border-yellow-700 border-t-0" style={{left: ARENA_WIDTH/2 - 120}}></div>
            <div className="absolute top-1/2 right-8 w-16 h-8 bg-yellow-600 -translate-y-1/2 rounded-b-md border-4 border-yellow-700 border-t-0" style={{right: ARENA_WIDTH/2 - 120}}></div>


            {/* Player Side */}
            {playerTowers.map(tower => (
                <Tower key={tower.id} data={tower} position={TOWER_POSITIONS[tower.id]} />
            ))}

            {/* Deployed Items */}
            <div className="absolute inset-0 pointer-events-none">
                {deployedTroops.map(troop => (
                    <Troop key={troop.id} troopData={troop} />
                ))}
                 {deployedBuildings.map(building => (
                    <div key={building.id} className="absolute flex flex-col items-center" style={{top: `${building.position.y}px`, left: `${building.position.x}px`, transform: `translateX(-50%) translateY(-50%)`}}>
                       <div className="w-16 h-16 bg-orange-800 border-4 border-orange-950 rounded-md flex items-center justify-center">
                            <Shield size={32} className="text-white"/>
                       </div>
                        <div className="bg-gray-800 w-12 h-2 rounded-sm border border-black mt-1">
                             <div className="bg-green-500 h-full rounded-sm" style={{width: `${(building.hp / (building.card.stats?.hitpoints || 500)) * 100}%`}}></div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Elixir Bars */}
            <div className="absolute top-4 w-full px-8">
                <ElixirBar elixir={enemyElixir} setElixir={setEnemyElixir} isEnemy />
            </div>
            <div className="absolute bottom-4 w-full px-8">
                <ElixirBar elixir={elixir} setElixir={setElixir} />
            </div>
        </div>
    );
};


const Battlefield = ({ setHand, setHandleCardPlay, setPlayerElixir }: { setHand: React.Dispatch<React.SetStateAction<CardData[]>>, setHandleCardPlay: React.Dispatch<React.SetStateAction<(card: CardData) => void>>, setPlayerElixir: React.Dispatch<React.SetStateAction<number>>}) => {
    const [isClient, setIsClient] = useState(false);
    useEffect(() => {
        setIsClient(true);
    }, []);

    return isClient ? <Arena setHand={setHand} setHandleCardPlay={setHandleCardPlay} setPlayerElixir={setPlayerElixir}/> : <div className="w-[400px] h-[700px] bg-green-700 border-4 border-yellow-600 rounded-lg relative overflow-hidden" style={{width: ARENA_WIDTH, height: ARENA_HEIGHT}}></div>;
}


export default Battlefield;
