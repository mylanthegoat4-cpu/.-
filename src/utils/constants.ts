import { AirplaneSkin, UpgradeItem, Achievement } from '../types';

export const INITIAL_SKINS: AirplaneSkin[] = [
  {
    id: 'classic-liner',
    name: 'Boeing 767 Commercial Airliner',
    price: 0,
    unlocked: true,
    color: '#E0E7FF',
    accentColor: '#1D4ED8',
    wingColor: '#93C5FD',
    contrailColor: 'rgba(255, 255, 255, 0.6)',
    description: 'Standard massive wide-body commercial passenger jet airliner with twin turbofans.',
    speedModifier: 1.0,
    liftModifier: 1.0
  },
  {
    id: 'vintage-prop',
    name: 'Airbus A320 Passenger Jet',
    price: 150,
    unlocked: false,
    color: '#F1F5F9',
    accentColor: '#DC2626',
    wingColor: '#CBD5E1',
    contrailColor: 'rgba(220, 38, 38, 0.6)',
    description: 'Highly popular commercial short-to-medium range airliner. Very responsive elevator flaps.',
    speedModifier: 0.95,
    liftModifier: 1.15
  },
  {
    id: 'stealth-arrow',
    name: 'Boeing 747 Jumbo Jetliner',
    price: 400,
    unlocked: false,
    color: '#0F172A',
    accentColor: '#38BDF8',
    wingColor: '#334155',
    contrailColor: 'rgba(56, 189, 248, 0.5)',
    description: 'The iconic "Queen of the Skies" commercial double-deck long-haul passenger airplane.',
    speedModifier: 1.1,
    liftModifier: 0.95
  },
  {
    id: 'gold-lux',
    name: 'Supersonic Concorde Airliner',
    price: 1000,
    unlocked: false,
    color: '#FBBF24',
    accentColor: '#B45309',
    wingColor: '#F59E0B',
    contrailColor: 'rgba(251, 191, 36, 0.8)',
    description: 'Ultra-luxurious commercial supersonic transport jet. Generates elevated shockwave momentum points.',
    speedModifier: 1.05,
    liftModifier: 1.05
  },
  {
    id: 'rainbow-glider',
    name: 'Airbus A380 Superjumbo Jet',
    price: 2500,
    unlocked: false,
    color: '#EC4899',
    accentColor: '#8B5CF6',
    wingColor: '#06B6D4',
    contrailColor: 'rgba(236, 72, 153, 0.8)',
    description: 'The world\'s largest passenger airliner with full-length double decks and massive jet engines.',
    speedModifier: 1.0,
    liftModifier: 1.2
  }
];

export const INITIAL_UPGRADES: UpgradeItem[] = [
  {
    id: 'aerodynamics',
    name: 'Premium Airfoils',
    level: 1,
    maxLevel: 5,
    basePrice: 50,
    priceMultiplier: 1.8,
    description: 'Smooths out gravity descent rate, allowing more precision control.',
    iconName: 'Wind'
  },
  {
    id: 'magnet_range',
    name: 'Electromagnetic Coil',
    level: 1,
    maxLevel: 5,
    basePrice: 75,
    priceMultiplier: 2.0,
    description: 'Increases the capture radius of floating sky coins.',
    iconName: 'Magnet'
  },
  {
    id: 'powerup_duration',
    name: 'Overdrive Capacitors',
    level: 1,
    maxLevel: 5,
    basePrice: 100,
    priceMultiplier: 2.2,
    description: 'Extends the time duration of shields, slow-motion, and magnets.',
    iconName: 'Zap'
  },
  {
    id: 'coin_multiplier',
    name: 'Corporate Sponsoring',
    level: 1,
    maxLevel: 5,
    basePrice: 200,
    priceMultiplier: 2.5,
    description: 'Grants extra bonus coins for every single skyscraper hit.',
    iconName: 'Coins'
  }
];

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_flight',
    title: 'Rookie Captain',
    description: 'Take flight for the very first time.',
    icon: 'Plane',
    unlocked: false,
    progress: 0,
    maxProgress: 1,
    rewardCoins: 50
  },
  {
    id: 'dodge_10',
    title: 'Skyline Navigator',
    description: 'Successfully hit 10 twin tower pairs in one run.',
    icon: 'Building2',
    unlocked: false,
    progress: 0,
    maxProgress: 10,
    rewardCoins: 100
  },
  {
    id: 'collect_50_coins',
    title: 'Airway Tycoon',
    description: 'Accumulate 50 shiny airborne coins.',
    icon: 'CircleDollarSign',
    unlocked: false,
    progress: 0,
    maxProgress: 50,
    rewardCoins: 150
  },
  {
    id: 'use_shield',
    title: 'Defensive Maneuvers',
    description: 'Absorb a lethal impact using the Energy Shield power-up.',
    icon: 'ShieldAlert',
    unlocked: false,
    progress: 0,
    maxProgress: 1,
    rewardCoins: 100
  },
  {
    id: 'laser_clear',
    title: 'Airspace Cleared',
    description: 'Use the heavy laser beam to incinerate an upcoming tower path.',
    icon: 'Zap',
    unlocked: false,
    progress: 0,
    maxProgress: 1,
    rewardCoins: 200
  },
  {
    id: 'buy_skin',
    title: 'Hangar Customizer',
    description: 'Purchase a new aircraft design from the upgrade shop.',
    icon: 'Palette',
    unlocked: false,
    progress: 0,
    maxProgress: 1,
    rewardCoins: 250
  },
  {
    id: 'hardcore_survivor',
    title: 'Sonic Ace',
    description: 'Reach a score of 15 in the high-speed Hardcore Mode.',
    icon: 'Flame',
    unlocked: false,
    progress: 0,
    maxProgress: 15,
    rewardCoins: 500
  }
];

export const WEATHER_CONFIGS = {
  day: {
    name: 'Clear Blue Skies',
    skyGrad: ['#38BDF8', '#BAE6FD'],
    cloudColor: 'rgba(255, 255, 255, 0.9)',
    towerBaseColor: '#94A3B8',
    towerAccentColor: '#64748B',
    windowColorOff: '#475569',
    windowColorOn: '#FDE047',
    textColor: 'text-sky-950',
    bgBadge: 'bg-sky-100 text-sky-800'
  },
  sunset: {
    name: 'Golden Hour Sunset',
    skyGrad: ['#F97316', '#FBCFE8'],
    cloudColor: 'rgba(254, 215, 170, 0.8)',
    towerBaseColor: '#475569',
    towerAccentColor: '#334155',
    windowColorOff: '#1E293B',
    windowColorOn: '#F97316',
    textColor: 'text-amber-950',
    bgBadge: 'bg-amber-100 text-amber-800'
  },
  night: {
    name: 'Metropolis Midnight',
    skyGrad: ['#0F172A', '#1E1B4B'],
    cloudColor: 'rgba(51, 65, 85, 0.5)',
    towerBaseColor: '#1E293B',
    towerAccentColor: '#0F172A',
    windowColorOff: '#020617',
    windowColorOn: '#38BDF8', // crisp white/cyan lit windows
    textColor: 'text-indigo-100',
    bgBadge: 'bg-indigo-950 text-indigo-300'
  },
  cyberpunk: {
    name: 'Neon Grid Cyberpunk',
    skyGrad: ['#2E1065', '#04052E'],
    cloudColor: 'rgba(192, 132, 252, 0.2)',
    towerBaseColor: '#09090B',
    towerAccentColor: '#27272A',
    windowColorOff: '#18181B',
    windowColorOn: '#EC4899', // hot pink neon windows
    textColor: 'text-fuchsia-300',
    bgBadge: 'bg-fuchsia-950 text-fuchsia-300 border border-fuchsia-800'
  }
};
