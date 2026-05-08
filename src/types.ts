export type GameMode = 'classic' | 'time_attack' | 'hardcore' | 'zen' | 'dogfight';

export type WeatherTheme = 'day' | 'sunset' | 'night' | 'cyberpunk';

export interface AirplaneSkin {
  id: string;
  name: string;
  price: number;
  unlocked: boolean;
  color: string;
  accentColor: string;
  wingColor: string;
  contrailColor: string;
  description: string;
  speedModifier: number; // visual or physics tweaks
  liftModifier: number;
}

export interface PowerUp {
  id: string;
  x: number;
  y: number;
  type: 'shield' | 'magnet' | 'slowmo' | 'laser';
  collected: boolean;
  activeTimer: number; // if active
}

export interface TowerObstacle {
  id: number;
  x: number;
  topHeight: number;
  bottomHeight: number;
  passed: boolean;
  hasAntenna: boolean; // special Twin Tower antenna feature
  glowingWindows: boolean[]; // randomized lit windows
  burning: boolean; // tower is on fire with animated flames
  burningSection: 'top' | 'bottom' | 'both'; // which part is burning
  fireIntensity: number; // 0-1 how intense the flames are
  collapsing: boolean; // tower is currently collapsing
  collapseProgress: number; // 0-1 how far along the collapse is
  collapseTimer: number; // countdown until collapse starts
  collapseDirection: 'left' | 'right' | 'down'; // which way it falls
  debrisParticles: FireDebris[]; // chunks flying off during collapse
  holes: { x: number; y: number; radius: number }[]; // collision impact craters
}

export interface EnemyJet {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  active: boolean;
}

export interface FireDebris {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  rotation: number;
  rotSpeed: number;
}

export interface UpgradeItem {
  id: string;
  name: string;
  level: number;
  maxLevel: number;
  basePrice: number;
  priceMultiplier: number;
  description: string;
  iconName: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress: number;
  maxProgress: number;
  rewardCoins: number;
}

export interface FlightLog {
  id: string;
  date: string;
  score: number;
  coinsEarned: number;
  mode: GameMode;
  planeUsed: string;
}

export interface GameStats {
  highScoreClassic: number;
  highScoreHardcore: number;
  highScoreTimeAttack: number;
  totalFlights: number;
  totalTowersCleared: number;
  totalCoinsCollected: number;
  totalDistanceMeters: number;
  playTimeSeconds: number;
}
