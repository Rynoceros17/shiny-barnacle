export const ARENA_WIDTH = 400;
export const ARENA_HEIGHT = 700;

export const TOWER_POSITIONS: Record<string, { x: number, y: number }> = {
    // Player Towers
    'p-king': { x: ARENA_WIDTH / 2, y: ARENA_HEIGHT - 70 },
    'p-crown1': { x: ARENA_WIDTH / 2 - 100, y: ARENA_HEIGHT - 170 },
    'p-crown2': { x: ARENA_WIDTH / 2 + 100, y: ARENA_HEIGHT - 170 },
    // Enemy Towers
    'e-king': { x: ARENA_WIDTH / 2, y: 70 },
    'e-crown1': { x: ARENA_WIDTH / 2 - 100, y: 170 },
    'e-crown2': { x: ARENA_WIDTH / 2 + 100, y: 170 },
}
