
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { useDrop } from 'react-dnd';

import Tower from './tower';
import Card from './card';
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

const Arena = () => {
    const [playerTowers, setPlayerTowers] = useState<TowerData[]>([]);
    const [enemyTowers, setEnemyTowers] = useState<TowerData[]>([]);
    const [elixir, setElixir] = useState(0);
    const [enemyElixir, setEnemyElixir] = useState(0);
    const [hand, setHand] = useState<CardData[]>([]);
    const [deployedTroops, setDeployedTroops] = useState<DeployedTroop[]>([]);
    const [gameOver, setGameOver] = useState<'player' | 'enemy' | null>(null);
    const [previewPosition, setPreviewPosition] = useState<{ x: number, y: number } | null>(null);

    const restartGame = useCallback(() => {
        setPlayerTowers(JSON.parse(JSON.stringify(initialPlayerTowers)));
        setEnemyTowers(JSON.parse(JSON.stringify(initialEnemyTowers)));
        setElixir(5);
        setEnemyElixir(5);
        // Shuffle deck and draw initial hand
        const shuffled = [...deck].sort(() => 0.5 - Math.random());
        setHand(shuffled.slice(0, 4));
        setDeployedTroops([]);
        setGameOver(null);
    }, []);

    useEffect(() => {
        restartGame();
    }, [restartGame]);

    const findClosestTarget = useCallback((troop: DeployedTroop, allTowers: TowerData[]) => {
        const opposingTowers = allTowers.filter(t => t.owner !== troop.owner && t.hp > 0);
        if (opposingTowers.length === 0) return null;

        let closestTower: TowerData | null = null;
        let minDistance = Infinity;

        opposingTowers.forEach(tower => {
            const towerPos = TOWER_POSITIONS[tower.id];
            const distance = Math.hypot(troop.position.x - towerPos.x, troop.position.y - towerPos.y);
            if (distance < minDistance) {
                minDistance = distance;
                closestTower = tower;
            }
        });
        return closestTower?.id || null;
    }, []);

    // Game Loop
    useEffect(() => {
        if (gameOver) return;

        const gameInterval = setInterval(() => {
            setDeployedTroops(currentTroops => {
                const allTowers = [...playerTowers, ...enemyTowers];
                return currentTroops.map(troop => {
                    let currentTargetId = troop.targetId;
                     if (!currentTargetId || !TOWER_POSITIONS[currentTargetId] || allTowers.find(t => t.id === currentTargetId && t.hp <= 0)) {
                         const newTargetId = findClosestTarget(troop, allTowers);
                         currentTargetId = newTargetId;
                         if (!newTargetId) return troop; // No valid targets left
                    }
                    
                    const targetPos = TOWER_POSITIONS[currentTargetId!];
                    const distance = Math.hypot(troop.position.x - targetPos.x, troop.position.y - targetPos.y);
                    const speed = troop.card.stats?.speed === 'fast' ? 8 : troop.card.stats?.speed === 'medium' ? 6 : 4;

                    if (distance > 40) { // Move towards target
                        const angle = Math.atan2(targetPos.y - troop.position.y, targetPos.x - troop.position.x);
                        return {
                            ...troop,
                            targetId: currentTargetId,
                            position: {
                                x: troop.position.x + Math.cos(angle) * speed,
                                y: troop.position.y + Math.sin(angle) * speed,
                            }
                        };
                    } else { // Attack target
                        const damage = troop.card.stats?.damage || 50;
                        if (troop.owner === 'player') {
                             setEnemyTowers(towers => towers.map(t => t.id === currentTargetId ? {...t, hp: Math.max(0, t.hp - damage)} : t));
                        } else {
                             setPlayerTowers(towers => towers.map(t => t.id === currentTargetId ? {...t, hp: Math.max(0, t.hp - damage)} : t));
                        }
                        return {...troop, targetId: currentTargetId};
                    }
                }).filter(troop => troop.hp > 0);
            });
        }, 500); // Troop update rate

        return () => clearInterval(gameInterval);
    }, [playerTowers, enemyTowers, findClosestTarget, gameOver]);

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
            if (enemyElixir < 3) return; // Simple check to avoid constant deployment
            const cardToPlay = deck.find(c => c.type === 'troop' && c.elixir <= enemyElixir);
            if (cardToPlay) {
                setEnemyElixir(prev => prev - cardToPlay.elixir);
                const x = Math.random() * (ARENA_WIDTH - 80) + 40;
                const y = Math.random() * (ARENA_HEIGHT / 2 - 80) + 40; // Deploy in their territory

                const newTroop: DeployedTroop = {
                    id: `troop-${Date.now()}-${Math.random()}`,
                    card: cardToPlay,
                    position: { x, y },
                    hp: cardToPlay.stats?.hitpoints || 500,
                    owner: 'enemy',
                    targetId: null, // will be found in the game loop
                };
                setDeployedTroops(prev => [...prev, newTroop]);
            }
        };

        const enemyAIInterval = setInterval(deployEnemyTroop, 4000); // Enemy tries to play a card every 4s
        
        return () => clearInterval(enemyAIInterval);
    }, [enemyElixir, gameOver]);


    const handleDrop = (card: CardData, monitor: any) => {
        if (gameOver) return;
        if (elixir >= card.elixir) {
            const offset = monitor.getClientOffset();
            const battlefieldRect = document.querySelector('.battlefield-drop-zone')?.getBoundingClientRect();
            if (!battlefieldRect) return;

            const x = offset.x - battlefieldRect.left;
            const y = offset.y - battlefieldRect.top;

            if (y < battlefieldRect.height / 2) {
                console.log("Cannot deploy on enemy territory!");
                return;
            }
            if (card.type !== 'troop') {
                console.log("Only troops can be deployed in this prototype.");
                return;
            }

            setElixir((prev) => prev - card.elixir);
            const newTroop: DeployedTroop = {
                id: `troop-${Date.now()}-${Math.random()}`,
                card,
                position: { x, y },
                hp: card.stats?.hitpoints || 500,
                owner: 'player',
                targetId: null // will be found in the game loop
            };
            setDeployedTroops((prev) => [...prev, newTroop]);
            
            // Cycle card
            setHand(prevHand => {
                const currentHandIds = prevHand.map(h => h.id);
                const availableCards = deck.filter(c => !currentHandIds.includes(c.id));
                const newCard = availableCards.length > 0 ? availableCards[Math.floor(Math.random() * availableCards.length)] : null;
                return [...prevHand.filter(c => c.id !== card.id), ...(newCard ? [newCard] : [])];
            });

        } else {
            console.log('Not enough elixir!');
        }
    };

    const [{ isOver }, drop] = useDrop(() => ({
        accept: 'card',
        drop: (item: { card: CardData }, monitor) => {
            handleDrop(item.card, monitor);
            setPreviewPosition(null);
        },
        hover: (item, monitor) => {
            const offset = monitor.getClientOffset();
            const battlefieldRect = document.querySelector('.battlefield-drop-zone')?.getBoundingClientRect();
            if (offset && battlefieldRect) {
                const x = offset.x - battlefieldRect.left;
                const y = offset.y - battlefieldRect.top;
                 if (y > battlefieldRect.height / 2) {
                     setPreviewPosition({ x, y });
                } else {
                    setPreviewPosition(null);
                }
            }
        },
        collect: (monitor) => ({
            isOver: !!monitor.isOver(),
        }),
    }));
    
    return (
        <div className="flex flex-col items-center">
            <div ref={drop} className="w-[400px] h-[700px] bg-green-700 border-4 border-yellow-600 rounded-lg relative overflow-hidden battlefield-drop-zone" style={{width: ARENA_WIDTH, height: ARENA_HEIGHT}}>
                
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

                {/* Troops */}
                <div className="absolute inset-0 pointer-events-none">
                    {deployedTroops.map(troop => (
                        <Troop key={troop.id} troopData={troop} />
                    ))}
                </div>

                {/* Placement Preview */}
                {isOver && previewPosition && (
                    <div
                        className="absolute w-12 h-12 bg-white/30 rounded-full pointer-events-none"
                        style={{
                            top: `${previewPosition.y - 24}px`,
                            left: `${previewPosition.x - 24}px`,
                        }}
                    ></div>
                )}

                {/* Elixir Bars */}
                <div className="absolute top-4 w-full px-8">
                    <ElixirBar elixir={enemyElixir} setElixir={setEnemyElixir} isEnemy />
                </div>
                <div className="absolute bottom-4 w-full px-8">
                    <ElixirBar elixir={elixir} setElixir={setElixir} />
                </div>
            </div>
            {/* Player Hand */}
            <div className="w-full flex justify-center items-center gap-2 px-4 py-4 bg-gray-900 rounded-b-lg">
                {hand.map(card => (
                    <Card key={card.id} data={card} />
                ))}
            </div>
        </div>
    );
};


const Battlefield = () => {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    if (!isClient) {
        return null; // Render nothing on the server
    }

    return (
        <DndProvider backend={HTML5Backend}>
            <Arena />
        </DndProvider>
    );
}

export default Battlefield;
