
import { CarStats, MapData } from './types';

export const INITIAL_CURRENCY = 5000; // Increased starting cash for "High Rollers"

export const CARS: CarStats[] = [
  {
    id: 'bmw_m5',
    name: 'BMW M5 CS',
    maxSpeed: 10,
    acceleration: 0.12,
    laneChangeSpeed: 11,
    jumpForce: 10,
    level: 1,
    color: '#002244', 
    unlocked: true,
    cost: 0
  },
  {
    id: 'lamborghini_aventador',
    name: 'Lamborghini Aventador SVJ',
    maxSpeed: 13,
    acceleration: 0.2,
    laneChangeSpeed: 9,
    jumpForce: 7,
    level: 1,
    color: '#ffaa00', 
    unlocked: false,
    cost: 15000
  },
  {
    id: 'ferrari_sf90',
    name: 'Ferrari SF90 Stradale',
    maxSpeed: 14,
    acceleration: 0.22,
    laneChangeSpeed: 12,
    jumpForce: 8,
    level: 1,
    color: '#cc0000', 
    unlocked: false,
    cost: 25000
  },
  {
    id: 'mercedes_amg_one',
    name: 'Mercedes-AMG ONE',
    maxSpeed: 15,
    acceleration: 0.26,
    laneChangeSpeed: 13,
    jumpForce: 9,
    level: 1,
    color: '#888888', 
    unlocked: false,
    cost: 40000
  },
  {
    id: 'bugatti_chiron',
    name: 'Bugatti Chiron Super Sport',
    maxSpeed: 18,
    acceleration: 0.32,
    laneChangeSpeed: 8,
    jumpForce: 6,
    level: 1,
    color: '#000033', 
    unlocked: false,
    cost: 60000
  }
];

export const MAPS: MapData[] = [
  {
    id: 'cyber',
    name: 'Riyadh Night Run',
    primaryColor: '#0a0a1a',
    secondaryColor: '#050510',
    accentColor: '#00d2ff',
    obstacleType: 'cyber',
    description: 'Riyadh 2077: Drive through the neon-soaked skyline of the future capital.'
  },
  {
    id: 'desert',
    name: 'Nafud Desert Drift',
    primaryColor: '#d4a373',
    secondaryColor: '#bc6c25',
    accentColor: '#ff4d00',
    obstacleType: 'rock',
    description: 'Golden dunes and infinite horizons. High speed endurance in the deep sands.'
  },
  {
    id: 'mountain',
    name: 'Abha Cloud Path',
    primaryColor: '#2d3436',
    secondaryColor: '#1e272e',
    accentColor: '#a29bfe',
    obstacleType: 'rock',
    description: 'Taming the fog and sharp peaks of Sarawat. Precision is everything here.'
  }
];

export const UPGRADE_COSTS = {
  speed: 1200,
  acceleration: 1000,
  handling: 1100,
  jump: 800
};
