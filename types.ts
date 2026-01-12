
export interface CarStats {
  id: string;
  name: string;
  maxSpeed: number;
  acceleration: number;
  laneChangeSpeed: number;
  jumpForce: number;
  level: number;
  color: string;
  unlocked: boolean;
  cost: number;
}

export interface MapData {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  obstacleType: 'cactus' | 'barrier' | 'rock' | 'cyber';
  description: string;
}

export interface GameState {
  score: number;
  currency: number;
  highScore: number;
  selectedCarId: string;
  selectedMapId: string;
  carStats: Record<string, CarStats>;
}

export enum GameStatus {
  SPLASH = 'SPLASH',
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  GARAGE = 'GARAGE',
  MAP_SELECT = 'MAP_SELECT',
  GAME_OVER = 'GAME_OVER'
}

export type ObstacleType = 'STATIC' | 'MOVING' | 'DESTRUCTIBLE' | 'MEME';
