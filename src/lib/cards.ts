export interface CardData {
  id: string;
  name: string;
  elixir: number;
  type: 'troop' | 'spell' | 'building';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  description: string;
  stats: {
    hitpoints?: number;
    damage?: number;
    // Troops move at different speeds. Units: pixels per game tick.
    speed?: 'slow' | 'medium' | 'fast';
  };
  image: string;
}

export const deck: CardData[] = [
  {
    id: 'knight',
    name: 'Knight',
    elixir: 3,
    type: 'troop',
    rarity: 'common',
    description: 'A tough melee fighter. A defensive powerhouse!',
    stats: {
      hitpoints: 1452,
      damage: 167,
      speed: 'medium',
    },
    image: '/cards/knight.png',
  },
  {
    id: 'archer',
    name: 'Archers',
    elixir: 3,
    type: 'troop',
    rarity: 'common',
    description: 'A pair of lightly armored ranged attackers. They help deal with minions and support tanks.',
    stats: {
      hitpoints: 254,
      damage: 86,
      speed: 'medium',
    },
     image: '/cards/archers.png',
  },
  {
    id: 'giant',
    name: 'Giant',
    elixir: 5,
    type: 'troop',
    rarity: 'rare',
    description: 'Slow but durable, the Giant is a tank that goes straight for buildings.',
    stats: {
      hitpoints: 3344,
      damage: 211,
      speed: 'slow',
    },
    image: '/cards/giant.png',
  },
   {
    id: 'fireball',
    name: 'Fireball',
    elixir: 4,
    type: 'spell',
    rarity: 'rare',
    description: 'A fiery explosion that deals area damage. Great for clearing swarms or finishing towers.',
    stats: {
      damage: 572,
    },
    image: '/cards/fireball.png',
  },
  {
    id: 'arrows',
    name: 'Arrows',
    elixir: 3,
    type: 'spell',
    rarity: 'common',
    description: 'A shower of arrows that covers a wide area, perfect for taking out groups of small troops.',
    stats: {
      damage: 243
    },
    image: '/cards/arrows.png'
  },
  {
    id: 'pekka',
    name: 'P.E.K.K.A',
    elixir: 7,
    type: 'troop',
    rarity: 'epic',
    description: 'A heavy-hitting, slow-moving melee fighter. Deals massive damage.',
    stats: {
      hitpoints: 3458,
      damage: 678,
      speed: 'slow',
    },
    image: '/cards/pekka.png'
  },
  {
    id: 'wizard',
    name: 'Wizard',
    elixir: 5,
    type: 'troop',
    rarity: 'rare',
    description: 'Shoots fireballs from his hands. A master of area damage.',
    stats: {
      hitpoints: 598,
      damage: 234,
      speed: 'medium',
    },
    image: '/cards/wizard.png'
  },
  {
    id: 'cannon',
    name: 'Cannon',
    elixir: 3,
    type: 'building',
    rarity: 'common',
    description: 'A defensive building that shoots at ground troops. A great distraction.',
     stats: {
      hitpoints: 742,
      damage: 127,
    },
    image: '/cards/cannon.png',
  }
];

export const allCards: CardData[] = [...deck];
