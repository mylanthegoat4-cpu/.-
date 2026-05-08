import React, { useRef, useEffect, useState, useCallback, useId } from 'react';
import { GameMode, WeatherTheme, AirplaneSkin, TowerObstacle, PowerUp, UpgradeItem, EnemyJet } from '../types';
import { WEATHER_CONFIGS } from '../utils/constants';
import {
  playThrustSound,
  playCoinSound,
  playScoreSound,
  playPowerupSound,
  playLaserSound,
  playCrashSound,
  startEngineHum,
  updateEnginePitch,
  stopEngineHum
} from '../utils/audio';
import { Trophy, Play, RotateCcw, Shield, Magnet, Clock, Zap } from 'lucide-react';

interface GameCanvasProps {
  mode: GameMode;
  weather: WeatherTheme;
  selectedSkin: AirplaneSkin;
  upgrades: UpgradeItem[];
  onAddCoins: (amount: number) => void;
  onGameOverSubmit: (score: number, coins: number) => void;
  onTriggerAchievementCheck: (action: string, count?: number) => void;
}

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 500;
const GRAVITY = 0.32;
const FLAP_LIFT = -6.8;
const TOWER_WIDTH = 80;
const TOWER_GAP = 140; // baseline height clearance gap

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  mode,
  weather,
  selectedSkin,
  upgrades,
  onAddCoins,
  onGameOverSubmit,
  onTriggerAchievementCheck
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // External unique IDs to avoid arbitrary DOM ID clash
  const uniqueWrapperId = useId();

  // Upgrades values lookup
  const getUpgradeLevel = useCallback((id: string) => {
    const item = upgrades.find((u) => u.id === id);
    return item ? item.level : 1;
  }, [upgrades]);

  // Derived attributes based on loaded shop upgrades
  const aeroUpgrade = getUpgradeLevel('aerodynamics');
  const magnetUpgrade = getUpgradeLevel('magnet_range');
  const durationUpgrade = getUpgradeLevel('powerup_duration');
  const coinMultUpgrade = getUpgradeLevel('coin_multiplier');

  // Lift modifier from skin & upgrades
  const liftStrength = FLAP_LIFT * selectedSkin.liftModifier * (1 - (aeroUpgrade - 1) * 0.03);
  const activeGravity = mode === 'hardcore' ? GRAVITY * 1.3 : GRAVITY;
  const baseScrollSpeed = mode === 'hardcore' ? 4.5 : 3.2;

  // Game live states
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'gameover'>('idle');
  const [score, setScore] = useState<number>(0);
  const [sessionCoins, setSessionCoins] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(60); // for time_attack

  // Active powerup feedback state
  const [activeShield, setActiveShield] = useState<boolean>(false);
  const [activeMagnet, setActiveMagnet] = useState<boolean>(false);
  const [activeSlowmo, setActiveSlowmo] = useState<boolean>(false);
  const [laserFiring, setLaserFiring] = useState<boolean>(false);

  // References for mutable game loop state to avoid closures issues
  const stateRef = useRef({
    state: 'idle' as 'idle' | 'playing' | 'gameover',
    score: 0,
    coins: 0,
    planeY: CANVAS_HEIGHT / 2,
    planeVY: 0,
    scrollSpeed: baseScrollSpeed,
    towers: [] as TowerObstacle[],
    coinsList: [] as { id: number; x: number; y: number; collected: boolean }[],
    powerups: [] as PowerUp[],
    particles: [] as Particle[],
    contrails: [] as Particle[],
    cloudOffsets: [0, 400, 200] as number[],
    timeAttackTimer: 60,
    lastFrameTime: 0,
    shieldActive: false,
    magnetActive: false,
    slowmoActive: false,
    powerupTimers: { shield: 0, magnet: 0, slowmo: 0 },
    laserAnim: 0, // 0 to 1
    nextTowerId: 1,
    nextCoinId: 1,
    nextPowerupId: 1,
    enemyJets: [] as EnemyJet[]
  });

  // Reset Game Function
  const initGameLoopState = useCallback(() => {
    const isZen = mode === 'zen';
    const initialShield = isZen ? true : false; // zen gets infinite shield

    stateRef.current = {
      state: 'playing',
      score: 0,
      coins: 0,
      planeY: CANVAS_HEIGHT / 2,
      planeVY: 0,
      scrollSpeed: baseScrollSpeed,
      towers: [],
      coinsList: [],
      powerups: [],
      particles: [],
      contrails: [],
      cloudOffsets: [0, 250, 550],
      timeAttackTimer: 60,
      lastFrameTime: performance.now(),
      shieldActive: initialShield,
      magnetActive: false,
      slowmoActive: false,
      powerupTimers: { shield: isZen ? 999 : 0, magnet: 0, slowmo: 0 },
      laserAnim: 0,
      nextTowerId: 1,
      nextCoinId: 1,
      nextPowerupId: 1,
      enemyJets: []
    };

    setScore(0);
    setSessionCoins(0);
    setTimeLeft(60);
    setActiveShield(initialShield);
    setActiveMagnet(false);
    setActiveSlowmo(false);
    setLaserFiring(false);

    // Generate immediate starting towers
    spawnTower(CANVAS_WIDTH + 100);
    spawnTower(CANVAS_WIDTH + 400);

    onTriggerAchievementCheck('first_flight');
    startEngineHum();
  }, [mode, baseScrollSpeed, onTriggerAchievementCheck]);

  const startGame = () => {
    initGameLoopState();
    setGameState('playing');
  };

  // Helper to trigger aircraft thrust upward
  const triggerFlap = useCallback(() => {
    if (stateRef.current.state !== 'playing') {
      if (stateRef.current.state === 'idle') {
        startGame();
      }
      return;
    }

    // Apply instant lift
    stateRef.current.planeVY = liftStrength;
    playThrustSound();

    // Spawn tiny flap puff
    for (let i = 0; i < 4; i++) {
      stateRef.current.particles.push({
        x: 150 - 15,
        y: stateRef.current.planeY + (Math.random() * 10 - 5),
        vx: -(Math.random() * 2 + 1),
        vy: Math.random() * 2 - 1,
        color: selectedSkin.contrailColor,
        size: Math.random() * 4 + 2,
        life: 0,
        maxLife: 20
      });
    }
  }, [liftStrength, selectedSkin.contrailColor, startGame]);

  // Tower spawning logic
  const spawnTower = (startX: number) => {
    const minHeight = 60;
    const currentGap = mode === 'hardcore' ? TOWER_GAP - 20 : TOWER_GAP;
    const maxTopHeight = CANVAS_HEIGHT - currentGap - minHeight;
    const topHeight = Math.floor(Math.random() * (maxTopHeight - minHeight + 1)) + minHeight;
    const bottomHeight = CANVAS_HEIGHT - topHeight - currentGap;

    // Generate lit window pattern
    const windowsCount = 18;
    const glowingWindows = Array.from({ length: windowsCount }, () => Math.random() > 0.4);

    // 30% chance a tower spawns on fire
    const isBurning = Math.random() < 0.3;
    const burningSections: ('top' | 'bottom' | 'both')[] = ['top', 'bottom', 'both'];
    const burningSection = burningSections[Math.floor(Math.random() * 3)];
    const collapseDirections: ('left' | 'right' | 'down')[] = ['left', 'right', 'down'];
    
    const newTower: TowerObstacle = {
      id: stateRef.current.nextTowerId++,
      x: startX,
      topHeight,
      bottomHeight,
      passed: false,
      hasAntenna: Math.random() > 0.3,
      glowingWindows,
      burning: isBurning,
      burningSection,
      fireIntensity: isBurning ? 0.5 + Math.random() * 0.5 : 0,
      collapsing: false,
      collapseProgress: 0,
      collapseTimer: isBurning ? 3 + Math.random() * 5 : 999, // 3-8 seconds before collapse
      collapseDirection: collapseDirections[Math.floor(Math.random() * 3)],
      debrisParticles: [],
      holes: []
    };

    stateRef.current.towers.push(newTower);

    // Chance to spawn coins in the gap
    if (Math.random() > 0.2) {
      stateRef.current.coinsList.push({
        id: stateRef.current.nextCoinId++,
        x: startX + TOWER_WIDTH / 2,
        y: topHeight + currentGap / 2 + (Math.random() * 40 - 20),
        collected: false
      });
    }

    // Chance to spawn special powerup
    if (Math.random() > 0.65 && stateRef.current.powerups.length < 2) {
      const pTypes: PowerUp['type'][] = ['shield', 'magnet', 'slowmo', 'laser'];
      const chosen = pTypes[Math.floor(Math.random() * pTypes.length)];
      
      stateRef.current.powerups.push({
        id: `p_${stateRef.current.nextPowerupId++}`,
        x: startX + TOWER_WIDTH + 80,
        y: Math.random() * (CANVAS_HEIGHT - 160) + 80,
        type: chosen,
        collected: false,
        activeTimer: 0
      });
    }
  };

  // Create explosion particles
  const triggerCrashExplosion = (px: number, py: number) => {
    playCrashSound();
    // Generate massive multiple-blast explosion with over 250 heavy fiery particles
    for (let i = 0; i < 250; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 14 + 1;
      const colors = ['#EF4444', '#DC2626', '#F97316', '#EA580C', '#FACC15', '#EAB308', '#FFFFFF', '#1F2937', '#4B5563'];
      stateRef.current.particles.push({
        x: px + (Math.random() * 30 - 15),
        y: py + (Math.random() * 30 - 15),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5, // heat rises slightly
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 16 + 4,
        life: 0,
        maxLife: Math.floor(Math.random() * 60) + 30
      });
    }

    // Additional expanding ring shockwaves and clustered sub-blasts
    for (let k = 0; k < 5; k++) {
      const subX = px + (Math.random() * 80 - 40);
      const subY = py + (Math.random() * 80 - 40);
      for (let j = 0; j < 30; j++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 8 + 2;
        stateRef.current.particles.push({
          x: subX,
          y: subY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: k % 2 === 0 ? '#EF4444' : '#F97316',
          size: Math.random() * 12 + 4,
          life: 0,
          maxLife: Math.floor(Math.random() * 40) + 15
        });
      }
    }
  };

  // Fire laser beam destruction
  const fireIncineratorLaser = () => {
    playLaserSound();
    setLaserFiring(true);
    stateRef.current.laserAnim = 1.0;

    // Destroy the immediate next tower pair completely
    stateRef.current.towers.forEach((t) => {
      if (t.x + TOWER_WIDTH > 150 && t.x < CANVAS_WIDTH) {
        // Explode the tower
        for (let py = 0; py < CANVAS_HEIGHT; py += 35) {
          triggerCrashExplosion(t.x + TOWER_WIDTH / 2, py);
        }
        // Move it offscreen safely
        t.x = -200;
        t.passed = true;
        
        // Add immediate points
        stateRef.current.score += 2;
        setScore(stateRef.current.score);
        playScoreSound();
      }
    });

    onTriggerAchievementCheck('laser_clear');

    setTimeout(() => {
      setLaserFiring(false);
    }, 600);
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        triggerFlap();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [triggerFlap]);

  // Main 60 FPS animation loop
  useEffect(() => {
    let animationFrameId: number;
    let timeIntervalId: NodeJS.Timeout;

    // 1-second interval for time attack countdown
    if (gameState === 'playing' && mode === 'time_attack') {
      timeIntervalId = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            // End time attack
            setGameState('gameover');
            stateRef.current.state = 'gameover';
            stopEngineHum();
            onGameOverSubmit(stateRef.current.score, stateRef.current.coins);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    const renderLoop = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const s = stateRef.current;
      const isZen = mode === 'zen';
      const weatherCfg = WEATHER_CONFIGS[weather];

      // Update Engine pitch dynamically
      updateEnginePitch(Math.abs(s.planeVY) / 10);

      // ----------------- PHYSICS & MOVEMENT -----------------
      if (s.state === 'playing') {
        // Apply slowmo reduction if active
        const speedMult = s.slowmoActive ? 0.5 : 1.0;
        const currentSpeed = s.scrollSpeed * speedMult;

        // Plane vertical positioning
        s.planeVY += activeGravity * speedMult;
        s.planeY += s.planeVY * speedMult;

        // Enforce roof ceiling
        if (s.planeY < 20) {
          s.planeY = 20;
          s.planeVY = 0;
        }

        // Add jet contrails continuously
        if (Math.random() > 0.3) {
          s.contrails.push({
            x: 150 - 25,
            y: s.planeY + (Math.random() * 6 - 3),
            vx: -currentSpeed - (Math.random() * 1),
            vy: (Math.random() * 0.5 - 0.25),
            color: selectedSkin.contrailColor,
            size: Math.random() * 5 + 3,
            life: 0,
            maxLife: 30
          });
        }

        // Manage Active Powerup timers
        const durationBonus = 1 + (durationUpgrade - 1) * 0.5;

        if (s.shieldActive && !isZen) {
          s.powerupTimers.shield -= 0.016;
          if (s.powerupTimers.shield <= 0) {
            s.shieldActive = false;
            setActiveShield(false);
          }
        }
        if (s.magnetActive) {
          s.powerupTimers.magnet -= 0.016;
          if (s.powerupTimers.magnet <= 0) {
            s.magnetActive = false;
            setActiveMagnet(false);
          }
        }
        if (s.slowmoActive) {
          s.powerupTimers.slowmo -= 0.016;
          if (s.powerupTimers.slowmo <= 0) {
            s.slowmoActive = false;
            setActiveSlowmo(false);
          }
        }

        // Scroll cloud background layers
        s.cloudOffsets[0] = (s.cloudOffsets[0] - 0.5 * speedMult) % CANVAS_WIDTH;
        s.cloudOffsets[1] = (s.cloudOffsets[1] - 0.8 * speedMult) % CANVAS_WIDTH;
        s.cloudOffsets[2] = (s.cloudOffsets[2] - 1.2 * speedMult) % CANVAS_WIDTH;

        // Reduce laser blast animation value
        if (s.laserAnim > 0) {
          s.laserAnim = Math.max(0, s.laserAnim - 0.05);
        }

        // Move towers and check score passes
        for (let i = s.towers.length - 1; i >= 0; i--) {
          const t = s.towers[i];
          t.x -= currentSpeed;

          // --- BURNING & COLLAPSE LOGIC ---
          if (t.burning && !t.collapsing) {
            // Countdown to collapse
            t.collapseTimer -= 0.016 * speedMult;
            // Ramp up fire intensity as collapse approaches
            t.fireIntensity = Math.min(1, 0.5 + (1 - t.collapseTimer / 8) * 0.5);
            
            // Generate fire particles continuously
            if (Math.random() > 0.3) {
              const fireColors = ['#EF4444', '#F97316', '#FACC15', '#FDE047', '#FFFFFF'];
              const spawnFire = (baseY: number, height: number) => {
                for (let f = 0; f < 3; f++) {
                  s.particles.push({
                    x: t.x + Math.random() * TOWER_WIDTH,
                    y: baseY + Math.random() * height,
                    vx: (Math.random() - 0.5) * 2,
                    vy: -(Math.random() * 3 + 1),
                    color: fireColors[Math.floor(Math.random() * fireColors.length)],
                    size: Math.random() * 8 + 3,
                    life: 0,
                    maxLife: Math.floor(Math.random() * 25) + 15
                  });
                }
              };
              if (t.burningSection === 'top' || t.burningSection === 'both') {
                spawnFire(0, t.topHeight);
              }
              if (t.burningSection === 'bottom' || t.burningSection === 'both') {
                spawnFire(CANVAS_HEIGHT - t.bottomHeight, t.bottomHeight);
              }
            }

            // Generate smoke particles
            if (Math.random() > 0.6) {
              const smokeY = t.burningSection === 'top' ? 0 : CANVAS_HEIGHT - t.bottomHeight;
              s.particles.push({
                x: t.x + Math.random() * TOWER_WIDTH,
                y: smokeY + Math.random() * 30,
                vx: (Math.random() - 0.5) * 1.5,
                vy: -(Math.random() * 2 + 0.5),
                color: '#4B5563',
                size: Math.random() * 12 + 6,
                life: 0,
                maxLife: Math.floor(Math.random() * 40) + 30
              });
            }

            // Start collapse when timer expires
            if (t.collapseTimer <= 0) {
              t.collapsing = true;
              t.collapseProgress = 0;
              playCrashSound();
              
              // Spawn massive initial collapse debris
              for (let d = 0; d < 60; d++) {
                const debrisColors = ['#94A3B8', '#64748B', '#475569', '#1E293B', '#F97316', '#EF4444'];
                t.debrisParticles.push({
                  x: t.x + Math.random() * TOWER_WIDTH,
                  y: Math.random() * CANVAS_HEIGHT,
                  vx: (Math.random() - 0.5) * 8,
                  vy: Math.random() * 4 + 2,
                  size: Math.random() * 12 + 4,
                  color: debrisColors[Math.floor(Math.random() * debrisColors.length)],
                  life: 0,
                  maxLife: Math.floor(Math.random() * 60) + 40,
                  rotation: Math.random() * Math.PI * 2,
                  rotSpeed: (Math.random() - 0.5) * 0.3
                });
              }
            }
          }

          // Update collapsing tower
          if (t.collapsing) {
            t.collapseProgress += 0.008 * speedMult;
            
            // Continue spawning debris during collapse
            if (Math.random() > 0.5 && t.collapseProgress < 0.8) {
              const debrisColors = ['#94A3B8', '#64748B', '#475569', '#F97316', '#EF4444', '#FACC15'];
              t.debrisParticles.push({
                x: t.x + Math.random() * TOWER_WIDTH,
                y: t.collapseDirection === 'down' 
                  ? Math.random() * CANVAS_HEIGHT 
                  : CANVAS_HEIGHT / 2 + (Math.random() - 0.5) * 200,
                vx: t.collapseDirection === 'left' ? -(Math.random() * 5 + 2) 
                    : t.collapseDirection === 'right' ? (Math.random() * 5 + 2) 
                    : (Math.random() - 0.5) * 6,
                vy: Math.random() * 6 + 1,
                size: Math.random() * 10 + 3,
                color: debrisColors[Math.floor(Math.random() * debrisColors.length)],
                life: 0,
                maxLife: Math.floor(Math.random() * 50) + 30,
                rotation: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.4
              });
            }

            // Fire bursts during collapse
            if (Math.random() > 0.4) {
              const fireColors = ['#EF4444', '#F97316', '#FACC15', '#FFFFFF'];
              for (let f = 0; f < 5; f++) {
                s.particles.push({
                  x: t.x + Math.random() * TOWER_WIDTH,
                  y: Math.random() * CANVAS_HEIGHT,
                  vx: (Math.random() - 0.5) * 6,
                  vy: -(Math.random() * 4),
                  color: fireColors[Math.floor(Math.random() * fireColors.length)],
                  size: Math.random() * 10 + 4,
                  life: 0,
                  maxLife: Math.floor(Math.random() * 30) + 15
                });
              }
            }

            // Update debris particles
            for (let d = t.debrisParticles.length - 1; d >= 0; d--) {
              const deb = t.debrisParticles[d];
              deb.x += deb.vx * speedMult;
              deb.y += deb.vy * speedMult;
              deb.vy += 0.15; // gravity on debris
              deb.rotation += deb.rotSpeed;
              deb.life += 1;
              if (deb.life >= deb.maxLife) {
                t.debrisParticles.splice(d, 1);
              }
            }

            // Fully collapsed - remove tower
            if (t.collapseProgress >= 1) {
              t.x = -300; // move offscreen
              t.passed = true;
            }
          }

          // Check passing bonus score
          if (!t.passed && t.x + TOWER_WIDTH < 150) {
            t.passed = true;
            s.score += 1;
            setScore(s.score);
            playScoreSound();

            // Sponsoring upgrade adds bonus coins automatically
            const coinMultiplierValue = coinMultUpgrade;
            if (coinMultiplierValue > 1) {
              const bonus = coinMultiplierValue;
              s.coins += bonus;
              setSessionCoins(s.coins);
              onAddCoins(bonus);
            }

            onTriggerAchievementCheck('dodge_10', s.score);
            if (mode === 'hardcore') {
              onTriggerAchievementCheck('hardcore_survivor', s.score);
            }
          }

          // Despawn far left towers and spawn new ones
          if (t.x + TOWER_WIDTH < -50) {
            s.towers.splice(i, 1);
            // Spawn new replacement tower at the far right
            let highestX = CANVAS_WIDTH;
            s.towers.forEach(( existing ) => {
              if (existing.x > highestX) highestX = existing.x;
            });
            spawnTower(highestX + TOWER_GAP + 120);
          }
        }

        // Move and collect coins
        const magnetPullRadius = 120 + (magnetUpgrade - 1) * 45;

        for (let i = s.coinsList.length - 1; i >= 0; i--) {
          const c = s.coinsList[i];
          c.x -= currentSpeed;

          // Magnet suction effect
          const dx = c.x - 150;
          const dy = c.y - s.planeY;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (s.magnetActive && dist < magnetPullRadius) {
            // Drag towards plane fast
            c.x -= (dx / dist) * 8;
            c.y -= (dy / dist) * 8;
          }

          // Direct collision check
          if (!c.collected && dist < 28) {
            c.collected = true;
            s.coins += 1;
            setSessionCoins(s.coins);
            onAddCoins(1);
            playCoinSound();
            onTriggerAchievementCheck('collect_50_coins', 1);

            // Pop sparkle particles
            for (let k = 0; k < 6; k++) {
              s.particles.push({
                x: c.x,
                y: c.y,
                vx: Math.random() * 4 - 2,
                vy: Math.random() * 4 - 2,
                color: '#FBBF24',
                size: Math.random() * 3 + 2,
                life: 0,
                maxLife: 15
              });
            }
          }

          if (c.x < -30 || c.collected) {
            s.coinsList.splice(i, 1);
          }
        }

        // Move and trigger powerups
        for (let i = s.powerups.length - 1; i >= 0; i--) {
          const p = s.powerups[i];
          p.x -= currentSpeed;

          const dx = p.x - 150;
          const dy = p.y - s.planeY;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (!p.collected && dist < 30) {
            p.collected = true;
            playPowerupSound();

            if (p.type === 'shield') {
              s.shieldActive = true;
              s.powerupTimers.shield = 8 * durationBonus;
              setActiveShield(true);
            } else if (p.type === 'magnet') {
              s.magnetActive = true;
              s.powerupTimers.magnet = 10 * durationBonus;
              setActiveMagnet(true);
            } else if (p.type === 'slowmo') {
              s.slowmoActive = true;
              s.powerupTimers.slowmo = 6 * durationBonus;
              setActiveSlowmo(true);
            } else if (p.type === 'laser') {
              fireIncineratorLaser();
            }
          }

          if (p.x < -40 || p.collected) {
            s.powerups.splice(i, 1);
          }
        }

        // --- HOSTILE FIGHTER JETS DOGFIGHT LOGIC ---
        if (mode === 'dogfight') {
          // Random chance to spawn hostile fast jet
          if (Math.random() > 0.98 && s.enemyJets.length < 3) {
            s.enemyJets.push({
              id: performance.now() + Math.random(),
              x: CANVAS_WIDTH + 50,
              y: Math.random() * (CANVAS_HEIGHT - 160) + 80,
              vx: -(Math.random() * 6 + 7), // extremely fast missile-like horizontal flight
              vy: (Math.random() - 0.5) * 1.5,
              active: true
            });
          }

          // Move jets and evaluate strikes
          for (let j = s.enemyJets.length - 1; j >= 0; j--) {
            const jet = s.enemyJets[j];
            jet.x += jet.vx * speedMult;
            jet.y += jet.vy * speedMult;

            // Pop fiery engine exhaust trails
            if (Math.random() > 0.3) {
              s.particles.push({
                x: jet.x + 20,
                y: jet.y,
                vx: -jet.vx * 0.2,
                vy: Math.random() - 0.5,
                color: '#EF4444',
                size: Math.random() * 5 + 2,
                life: 0,
                maxLife: 15
              });
            }

            // Direct collision check with Player plane
            const dxP = jet.x - 150;
            const dyP = jet.y - s.planeY;
            if (Math.sqrt(dxP * dxP + dyP * dyP) < 28 && jet.active) {
              jet.active = false;
              triggerCrashExplosion(jet.x, jet.y);
              triggerHitCollision(); // resolve standard shield/lethal crash
            }

            // Collision check with Twin Towers leaving massive structural holes
            s.towers.forEach((t) => {
              if (jet.x > t.x && jet.x < t.x + TOWER_WIDTH && jet.active) {
                const inTopBlock = jet.y < t.topHeight;
                const inBottomBlock = jet.y > CANVAS_HEIGHT - t.bottomHeight;
                if (inTopBlock || inBottomBlock) {
                  jet.active = false;
                  triggerCrashExplosion(jet.x, jet.y);
                  
                  if (!t.holes) t.holes = [];
                  t.holes.push({
                    x: jet.x - t.x,
                    y: jet.y,
                    radius: Math.random() * 12 + 20 // massive 20-32px structural hole crater
                  });
                }
              }
            });

            if (jet.x < -60 || !jet.active) {
              s.enemyJets.splice(j, 1);
            }
          }
        }

        // Collision Checks with Twin Towers & Ground Floor
        const planeBox = {
          left: 150 - 18,
          right: 150 + 18,
          top: s.planeY - 10,
          bottom: s.planeY + 10
        };

        // Floor collision
        if (s.planeY > CANVAS_HEIGHT - 15) {
          if (isZen) {
            s.planeY = CANVAS_HEIGHT - 15;
            s.planeVY = -4; // gentle bounce off the ground
          } else {
            triggerHitCollision();
          }
        }

        // Towers collision check
        s.towers.forEach((t) => {
          const towerLeft = t.x;
          const towerRight = t.x + TOWER_WIDTH;

          // Check horizontal bounds intersection
          if (planeBox.right > towerLeft && planeBox.left < towerRight) {
            // Check top block
            if (planeBox.top < t.topHeight) {
              triggerHitCollision(t);
            }
            // Check bottom skyscraper block
            if (planeBox.bottom > CANVAS_HEIGHT - t.bottomHeight) {
              triggerHitCollision(t);
            }
          }
        });
      }

      // Update particle lifetimes
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life += 1;
        if (p.life >= p.maxLife) {
          s.particles.splice(i, 1);
        }
      }

      for (let i = s.contrails.length - 1; i >= 0; i--) {
        const c = s.contrails[i];
        c.x += c.vx;
        c.y += c.vy;
        c.life += 1;
        if (c.life >= c.maxLife) {
          s.contrails.splice(i, 1);
        }
      }

      // Helper function to resolve hits
      function triggerHitCollision(struckTower?: TowerObstacle) {
        if (isZen) return; // Godmode safety

        if (s.shieldActive) {
          // Consume shield to absorb exactly one crash safely
          playPowerupSound();
          s.shieldActive = false;
          setActiveShield(false);
          s.powerupTimers.shield = 0;

          // Pop energy flash particles
          for (let k = 0; k < 20; k++) {
            s.particles.push({
              x: 150,
              y: s.planeY,
              vx: Math.random() * 8 - 4,
              vy: Math.random() * 8 - 4,
              color: '#38BDF8',
              size: Math.random() * 5 + 3,
              life: 0,
              maxLife: 25
            });
          }

          onTriggerAchievementCheck('use_shield');

          // Instantly destroy or bypass the colliding tower so we don't hit it again next frame
          if (struckTower) {
            struckTower.x = -200;
            struckTower.passed = true;
          } else {
            // Was the ground floor, bounce back up slightly
            s.planeY = CANVAS_HEIGHT - 60;
            s.planeVY = -5;
          }
          return;
        }

        // Lethal hit
        if (mode === 'time_attack') {
          // Instead of dying instantly, deduct 5 seconds penalty and respawn in center
          triggerCrashExplosion(150, s.planeY);
          setTimeLeft((prev) => Math.max(0, prev - 5));
          s.planeY = CANVAS_HEIGHT / 2;
          s.planeVY = 0;
          // grant brief invulnerability via instant shield
          s.shieldActive = true;
          s.powerupTimers.shield = 2; // 2 seconds flash
          setActiveShield(true);
        } else {
          // Standard end game crash
          triggerCrashExplosion(150, s.planeY);
          s.state = 'gameover';
          setGameState('gameover');
          stopEngineHum();
          onGameOverSubmit(s.score, s.coins);
        }
      }

      // ----------------- CANVAS RENDERING DRAW PHASE -----------------

      // 1. Draw atmospheric skies
      const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
      grad.addColorStop(0, weatherCfg.skyGrad[0]);
      grad.addColorStop(1, weatherCfg.skyGrad[1]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // 1.5 Draw embedded "MYLAN GAMES" Watermark proof
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.font = '900 68px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.letterSpacing = '8px';
      ctx.fillText('MYLAN GAMES', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
      ctx.restore();

      // 2. Draw ambient background distant metropolis silhouettes
      ctx.fillStyle = weatherCfg.towerAccentColor;
      ctx.beginPath();
      // Draw basic distant jagged background shapes
      const distantCount = 12;
      const step = CANVAS_WIDTH / distantCount;
      for (let i = 0; i < distantCount; i++) {
        const h = 40 + (Math.sin(i) * 20);
        ctx.rect(i * step, CANVAS_HEIGHT - h, step + 2, h);
      }
      ctx.fill();

      // 3. Draw drifting stylized clouds
      ctx.fillStyle = weatherCfg.cloudColor;
      s.cloudOffsets.forEach((offset, idx) => {
        const yPos = 80 + idx * 110;
        const size = 40 + idx * 15;
        
        ctx.beginPath();
        ctx.arc(offset, yPos, size, 0, Math.PI * 2);
        ctx.arc(offset + size * 0.6, yPos - size * 0.2, size * 0.8, 0, Math.PI * 2);
        ctx.arc(offset + size * 1.2, yPos, size * 0.9, 0, Math.PI * 2);
        ctx.fill();

        // wrap clone
        if (offset > CANVAS_WIDTH - size * 2) {
          ctx.beginPath();
          ctx.arc(offset - CANVAS_WIDTH, yPos, size, 0, Math.PI * 2);
          ctx.arc(offset - CANVAS_WIDTH + size * 0.6, yPos - size * 0.2, size * 0.8, 0, Math.PI * 2);
          ctx.arc(offset - CANVAS_WIDTH + size * 1.2, yPos, size * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // 4. Draw Incinerator Laser Beam blast if firing
      if (s.laserAnim > 0) {
        ctx.save();
        ctx.globalAlpha = s.laserAnim;
        const beamGrad = ctx.createLinearGradient(150, 0, CANVAS_WIDTH, 0);
        beamGrad.addColorStop(0, '#FFFFFF');
        beamGrad.addColorStop(0.2, '#EF4444');
        beamGrad.addColorStop(1, '#FACC15');
        
        ctx.fillStyle = beamGrad;
        ctx.fillRect(150, s.planeY - 12, CANVAS_WIDTH - 150, 24);

        // draw crackling ray lines
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(150, s.planeY);
        ctx.lineTo(CANVAS_WIDTH, s.planeY + (Math.random() * 20 - 10));
        ctx.stroke();

        ctx.restore();
      }

      // 5. Draw Twin Tower Obstacles
      s.towers.forEach((t) => {
        ctx.save();

        // Apply collapse transform
        if (t.collapsing) {
          const cp = t.collapseProgress;
          if (t.collapseDirection === 'down') {
            // Tower sinks downward and crumbles
            ctx.translate(0, cp * 200);
            ctx.scale(1 - cp * 0.3, 1 - cp * 0.5);
            ctx.globalAlpha = 1 - cp * 0.8;
          } else if (t.collapseDirection === 'left') {
            // Tower tilts and falls left
            ctx.translate(t.x + TOWER_WIDTH / 2, CANVAS_HEIGHT);
            ctx.rotate(cp * Math.PI / 3);
            ctx.translate(-(t.x + TOWER_WIDTH / 2), -CANVAS_HEIGHT);
            ctx.globalAlpha = 1 - cp * 0.6;
          } else {
            // Tower tilts and falls right
            ctx.translate(t.x + TOWER_WIDTH / 2, CANVAS_HEIGHT);
            ctx.rotate(-cp * Math.PI / 3);
            ctx.translate(-(t.x + TOWER_WIDTH / 2), -CANVAS_HEIGHT);
            ctx.globalAlpha = 1 - cp * 0.6;
          }
        }

        // Draw fire glow behind burning towers
        if (t.burning) {
          const glowIntensity = t.fireIntensity * 0.3;
          if (t.burningSection === 'top' || t.burningSection === 'both') {
            const fireGlow = ctx.createRadialGradient(
              t.x + TOWER_WIDTH / 2, t.topHeight / 2, 5,
              t.x + TOWER_WIDTH / 2, t.topHeight / 2, TOWER_WIDTH
            );
            fireGlow.addColorStop(0, `rgba(249, 115, 22, ${glowIntensity})`);
            fireGlow.addColorStop(1, 'rgba(249, 115, 22, 0)');
            ctx.fillStyle = fireGlow;
            ctx.fillRect(t.x - 30, -20, TOWER_WIDTH + 60, t.topHeight + 40);
          }
          if (t.burningSection === 'bottom' || t.burningSection === 'both') {
            const botY = CANVAS_HEIGHT - t.bottomHeight;
            const fireGlow = ctx.createRadialGradient(
              t.x + TOWER_WIDTH / 2, botY + t.bottomHeight / 2, 5,
              t.x + TOWER_WIDTH / 2, botY + t.bottomHeight / 2, TOWER_WIDTH
            );
            fireGlow.addColorStop(0, `rgba(249, 115, 22, ${glowIntensity})`);
            fireGlow.addColorStop(1, 'rgba(249, 115, 22, 0)');
            ctx.fillStyle = fireGlow;
            ctx.fillRect(t.x - 30, botY - 20, TOWER_WIDTH + 60, t.bottomHeight + 40);
          }
        }

        // Draw Top Tower block (charred if burning)
        let topColor = weatherCfg.towerBaseColor;
        if (t.burning && (t.burningSection === 'top' || t.burningSection === 'both')) {
          // Darken and char the burning section
          topColor = '#2D1B1B';
        }
        ctx.fillStyle = topColor;
        ctx.fillRect(t.x, 0, TOWER_WIDTH, t.topHeight);

        // Tower framework edge borders
        ctx.strokeStyle = t.burning && (t.burningSection === 'top' || t.burningSection === 'both') 
          ? '#4A2020' : weatherCfg.towerAccentColor;
        ctx.lineWidth = 4;
        ctx.strokeRect(t.x, 0, TOWER_WIDTH, t.topHeight);

        // Pulsing collapse warning on burning towers close to collapse
        if (t.burning && !t.collapsing && t.collapseTimer < 2) {
          const warningPulse = Math.sin(performance.now() * 0.01) * 0.5 + 0.5;
          ctx.strokeStyle = `rgba(239, 68, 68, ${warningPulse})`;
          ctx.lineWidth = 6;
          ctx.strokeRect(t.x - 2, -2, TOWER_WIDTH + 4, t.topHeight + 4);
          // Warning text
          ctx.fillStyle = `rgba(239, 68, 68, ${warningPulse})`;
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('⚠ COLLAPSING', t.x + TOWER_WIDTH / 2, t.topHeight + 15);
        }

        // Draw hanging spires/antenna if configured
        if (t.hasAntenna) {
          ctx.fillStyle = '#64748B';
          ctx.fillRect(t.x + TOWER_WIDTH / 2 - 2, t.topHeight, 4, 25);
          // Red beacon bulb (or fire if burning)
          ctx.fillStyle = (t.burning && (t.burningSection === 'top' || t.burningSection === 'both')) 
            ? '#FACC15' : '#EF4444';
          ctx.beginPath();
          ctx.arc(t.x + TOWER_WIDTH / 2, t.topHeight + 25, 4, 0, Math.PI * 2);
          ctx.fill();
        }

        // Top tower window grids
        const cols = 3;
        const winWidth = 14;
        const winHeight = 22;
        const xPad = (TOWER_WIDTH - (cols * winWidth)) / (cols + 1);
        
        for (let row = 0; row < Math.floor(t.topHeight / (winHeight + 8)); row++) {
          for (let col = 0; col < cols; col++) {
            const wx = t.x + xPad + col * (winWidth + xPad);
            const wy = row * (winHeight + 8) + 12;
            
            const isLit = t.glowingWindows[(row * cols + col) % t.glowingWindows.length];
            // Burning windows glow orange/red
            if (t.burning && (t.burningSection === 'top' || t.burningSection === 'both')) {
              ctx.fillStyle = isLit ? '#EF4444' : '#1A0A0A';
            } else {
              ctx.fillStyle = isLit ? weatherCfg.windowColorOn : weatherCfg.windowColorOff;
            }
            ctx.fillRect(wx, wy, winWidth, winHeight);
          }
        }

        // Draw Bottom Skyscraper block
        const botY = CANVAS_HEIGHT - t.bottomHeight;
        let botColor = weatherCfg.towerBaseColor;
        if (t.burning && (t.burningSection === 'bottom' || t.burningSection === 'both')) {
          botColor = '#2D1B1B';
        }
        ctx.fillStyle = botColor;
        ctx.fillRect(t.x, botY, TOWER_WIDTH, t.bottomHeight);
        ctx.strokeStyle = t.burning && (t.burningSection === 'bottom' || t.burningSection === 'both') 
          ? '#4A2020' : weatherCfg.towerAccentColor;
        ctx.strokeRect(t.x, botY, TOWER_WIDTH, t.bottomHeight);

        // Pulsing collapse warning for bottom burning section
        if (t.burning && !t.collapsing && t.collapseTimer < 2 && (t.burningSection === 'bottom' || t.burningSection === 'both')) {
          const warningPulse = Math.sin(performance.now() * 0.01) * 0.5 + 0.5;
          ctx.strokeStyle = `rgba(239, 68, 68, ${warningPulse})`;
          ctx.lineWidth = 6;
          ctx.strokeRect(t.x - 2, botY - 2, TOWER_WIDTH + 4, t.bottomHeight + 4);
        }

        // Bottom twin antenna spire alternative
        if (!t.hasAntenna) {
          ctx.fillStyle = '#94A3B8';
          ctx.fillRect(t.x + TOWER_WIDTH / 2 - 1, botY - 30, 2, 30);
        }

        // Bottom tower window grids
        for (let row = 0; row < Math.floor(t.bottomHeight / (winHeight + 8)); row++) {
          for (let col = 0; col < cols; col++) {
            const wx = t.x + xPad + col * (winWidth + xPad);
            const wy = botY + 12 + row * (winHeight + 8);
            
            const isLit = t.glowingWindows[((row + 5) * cols + col) % t.glowingWindows.length];
            if (t.burning && (t.burningSection === 'bottom' || t.burningSection === 'both')) {
              ctx.fillStyle = isLit ? '#EF4444' : '#1A0A0A';
            } else {
              ctx.fillStyle = isLit ? weatherCfg.windowColorOn : weatherCfg.windowColorOff;
            }
            ctx.fillRect(wx, wy, winWidth, winHeight);
          }
        }

        // Draw fire flames on burning sections
        if (t.burning && !t.collapsing) {
          const time = performance.now() * 0.003;
          const flameColors = ['#EF4444', '#F97316', '#FACC15', '#FDE047'];
          
          const drawFlames = (baseY: number, height: number, direction: number) => {
            for (let f = 0; f < 8; f++) {
              const fx = t.x + 5 + (f / 8) * (TOWER_WIDTH - 10);
              const flameH = (15 + Math.sin(time + f * 1.7) * 10) * t.fireIntensity;
              const flameW = 6 + Math.sin(time * 1.3 + f * 2.1) * 3;
              const fy = direction > 0 ? baseY : baseY + height;
              
              ctx.fillStyle = flameColors[f % flameColors.length];
              ctx.globalAlpha = 0.6 + Math.sin(time + f) * 0.3;
              ctx.beginPath();
              ctx.ellipse(fx, fy - direction * flameH / 2, flameW, flameH / 2, 0, 0, Math.PI * 2);
              ctx.fill();
            }
          };

          if (t.burningSection === 'top' || t.burningSection === 'both') {
            drawFlames(0, t.topHeight, -1); // flames at top edge
          }
          if (t.burningSection === 'bottom' || t.burningSection === 'both') {
            drawFlames(botY, t.bottomHeight, 1); // flames at bottom edge
          }
          ctx.globalAlpha = 1;
        }

        // Draw collapse debris particles
        if (t.collapsing && t.debrisParticles.length > 0) {
          t.debrisParticles.forEach((deb) => {
            ctx.save();
            ctx.translate(deb.x, deb.y);
            ctx.rotate(deb.rotation);
            ctx.globalAlpha = 1 - (deb.life / deb.maxLife);
            ctx.fillStyle = deb.color;
            ctx.fillRect(-deb.size / 2, -deb.size / 2, deb.size, deb.size);
            ctx.restore();
          });
        }

        // Draw impact craters / structural holes left by jets
        if (t.holes && t.holes.length > 0) {
          t.holes.forEach((h) => {
            ctx.fillStyle = '#030712'; // deep sky cutout background
            ctx.beginPath();
            ctx.arc(t.x + h.x, h.y, h.radius, 0, Math.PI * 2);
            ctx.fill();

            // Glowing red/orange molten edges around the hole
            ctx.strokeStyle = '#EA580C';
            ctx.lineWidth = 4;
            ctx.stroke();
          });
        }

        ctx.restore();
      });

      // 6. Draw Collectible Airborne Coins
      s.coinsList.forEach((c) => {
        ctx.save();
        ctx.fillStyle = '#FBBF24'; // rich gold
        ctx.beginPath();
        ctx.arc(c.x, c.y, 12, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#B45309';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Inner insignia
        ctx.fillStyle = '#D97706';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', c.x, c.y);

        ctx.restore();
      });

      // 7. Draw Special Power-Up crates
      s.powerups.forEach((p) => {
        ctx.save();
        
        // Custom halo backdrop
        let bgColor = '#3B82F6';
        let symbol = 'S';
        if (p.type === 'magnet') { bgColor = '#F59E0B'; symbol = 'M'; }
        else if (p.type === 'slowmo') { bgColor = '#8B5CF6'; symbol = 'T'; }
        else if (p.type === 'laser') { bgColor = '#EF4444'; symbol = 'L'; }

        ctx.fillStyle = bgColor;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(symbol, p.x, p.y);

        ctx.restore();
      });

      // 8. Draw jet contrails particles
      s.contrails.forEach((pt) => {
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = 1 - (pt.life / pt.maxLife);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
      });

      // 9. Draw interactive Airplane
      if (s.state !== 'gameover' || s.planeY < CANVAS_HEIGHT) {
        ctx.save();
        ctx.translate(150, s.planeY);

        // Angle tilts based on vertical velocity
        const tiltAngle = Math.max(-Math.PI / 4, Math.min(Math.PI / 4, s.planeVY * 0.08));
        ctx.rotate(tiltAngle);

        // Active energy forcefield bubble
        if (s.shieldActive) {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 32, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // Draw primary fuselage body
        ctx.fillStyle = selectedSkin.color;
        ctx.beginPath();
        // Pointy streamlined nose
        ctx.moveTo(25, 0);
        ctx.lineTo(10, -8);
        ctx.lineTo(-20, -6);
        ctx.lineTo(-24, -14); // high tail fin
        ctx.lineTo(-28, -14);
        ctx.lineTo(-24, 0);
        ctx.lineTo(-20, 6);
        ctx.lineTo(10, 6);
        ctx.closePath();
        ctx.fill();

        // Fuselage accent strip
        ctx.fillStyle = selectedSkin.accentColor;
        ctx.fillRect(-15, -2, 30, 3);

        // Main primary Wings
        ctx.fillStyle = selectedSkin.wingColor;
        ctx.beginPath();
        ctx.moveTo(-5, 0);
        ctx.lineTo(-12, -16);
        ctx.lineTo(2, -16);
        ctx.lineTo(12, 0);
        ctx.closePath();
        ctx.fill();

        // Lower secondary wing tier
        ctx.beginPath();
        ctx.moveTo(-5, 3);
        ctx.lineTo(-10, 14);
        ctx.lineTo(0, 14);
        ctx.lineTo(8, 3);
        ctx.closePath();
        ctx.fill();

        // Pilot Cockpit windshield
        ctx.fillStyle = '#93C5FD';
        ctx.beginPath();
        ctx.arc(12, -3, 4, 0, Math.PI, true);
        ctx.fill();

        // Commercial Airliner Passenger Windows along fuselage side
        ctx.fillStyle = '#FFFFFF';
        for (let wx = -12; wx <= 5; wx += 3) {
          ctx.fillRect(wx, -3, 1.5, 1.5);
        }

        // Spinning front propeller or jet intake glow
        ctx.fillStyle = '#FACC15';
        const propOffset = Math.sin(performance.now() * 0.1) * 6;
        ctx.fillRect(25, propOffset - 2, 2, 4);

        ctx.restore();
      }

      // 9.5 Draw Hostile Enemy Fighter Jets targeting player/towers
      s.enemyJets.forEach((jet) => {
        ctx.save();
        ctx.translate(jet.x, jet.y);

        // Hostile aggressive delta-wing fighter silhouette facing left
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.moveTo(-18, 0); // needle nose
        ctx.lineTo(16, -12); // upper swept wing
        ctx.lineTo(10, 0);   // fuselage center
        ctx.lineTo(16, 12);  // lower swept wing
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Glowing hostile crimson cockpit canopy
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(-4, -1, 3, 0, Math.PI, true);
        ctx.fill();

        ctx.restore();
      });

      // 10. Draw general explosion crash particles & fire/smoke
      s.particles.forEach((pt) => {
        const isSmoke = pt.color === '#4B5563';
        const alpha = isSmoke 
          ? (1 - (pt.life / pt.maxLife)) * 0.4  // smoke is more transparent
          : 1 - (pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
      });

      // 11. Draw Zen Sandbox God-Mode watermarked advisory
      if (isZen) {
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('🛡️ ZEN SANDBOX : NO COLLISION DAMAGE', CANVAS_WIDTH - 20, 30);
        ctx.restore();
      }

      // Loop iteration request
      animationFrameId = requestAnimationFrame(renderLoop);
    };

    animationFrameId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (timeIntervalId) clearInterval(timeIntervalId);
    };
  }, [gameState, weather, selectedSkin, mode, durationUpgrade, magnetUpgrade, coinMultUpgrade, activeGravity, onAddCoins, onGameOverSubmit, onTriggerAchievementCheck]);

  return (
    <div className="relative w-full max-w-4xl mx-auto flex flex-col items-center select-none">
      
      {/* High-fidelity interactive Canvas Frame */}
      <div 
        onClick={triggerFlap}
        className="relative w-full aspect-[8/5] bg-slate-950 rounded-2xl overflow-hidden border-4 border-slate-700 shadow-2xl cursor-pointer group"
      >
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="w-full h-full block object-contain"
        />

        {/* Floating status dashboard overlay */}
        <div className="absolute top-4 left-4 flex flex-col gap-2 pointer-events-none">
          
          {/* Real-time score indicator */}
          <div className="bg-slate-900/90 backdrop-blur px-4 py-2 rounded-xl border border-slate-700/80 flex items-center space-x-3 text-white shadow-md">
            <Trophy className="w-5 h-5 text-amber-400 animate-bounce" />
            <div>
              <div className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Towers Hit</div>
              <div className="text-2xl font-black font-mono leading-none">{score}</div>
            </div>
          </div>

          {/* Time Left overlay for Time Attack */}
          {mode === 'time_attack' && (
            <div className="bg-slate-900/90 backdrop-blur px-3 py-1.5 rounded-lg border border-sky-800 text-sky-300 flex items-center space-x-2">
              <Clock className="w-4 h-4 animate-spin" />
              <span className="text-xs font-mono font-bold">{timeLeft}s remaining</span>
            </div>
          )}

          {/* Live Powerup badging info overlays */}
          {activeShield && (
            <div className="bg-blue-950/90 text-blue-300 px-3 py-1 rounded-lg border border-blue-800 text-xs flex items-center gap-1.5 animate-pulse">
              <Shield className="w-3.5 h-3.5" /> <span>Shield Protected</span>
            </div>
          )}
          {activeMagnet && (
            <div className="bg-amber-950/90 text-amber-300 px-3 py-1 rounded-lg border border-amber-800 text-xs flex items-center gap-1.5 animate-pulse">
              <Magnet className="w-3.5 h-3.5" /> <span>Coil Active</span>
            </div>
          )}
          {activeSlowmo && (
            <div className="bg-purple-950/90 text-purple-300 px-3 py-1 rounded-lg border border-purple-800 text-xs flex items-center gap-1.5 animate-pulse">
              <Clock className="w-3.5 h-3.5" /> <span>Slow-Mo Steering</span>
            </div>
          )}
          {laserFiring && (
            <div className="bg-red-950 text-red-300 px-3 py-1 rounded-lg border border-red-800 text-xs flex items-center gap-1.5 animate-bounce font-bold">
              <Zap className="w-3.5 h-3.5 fill-current" /> <span>CLEARING PATH!</span>
            </div>
          )}

        </div>

        {/* Start Game prompt cover */}
        {gameState === 'idle' && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center animate-fade-in z-20">
            <div className="max-w-md space-y-4 bg-slate-900/90 p-6 rounded-2xl border border-slate-700 shadow-xl">
              <span className="px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full text-xs font-bold uppercase tracking-widest">
                Flight Deck Ready
              </span>
              <h3 className="text-2xl font-black text-white tracking-wide">
                PILOT YOUR {selectedSkin.name.toUpperCase()}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Tap the screen, hit <kbd className="px-2 py-0.5 bg-slate-950 rounded text-amber-400 font-mono font-bold">SPACEBAR</kbd>, or Left Click to thrust the plane upward. Dodge between the massive twin skyscrapers without striking the windows or spires.
              </p>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  startGame();
                }}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white font-black rounded-xl shadow-lg transition flex items-center justify-center gap-2 transform hover:scale-[1.02] active:scale-95"
              >
                <Play className="w-5 h-5 fill-current" /> LAUNCH AIRCRAFT
              </button>
            </div>
          </div>
        )}

        {/* Game Over screen cover */}
        {gameState === 'gameover' && (
          <div className="absolute inset-0 bg-red-950/80 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-fade-in z-20">
            <div className="max-w-md w-full space-y-4 bg-slate-900 p-6 rounded-2xl border border-red-500/40 shadow-2xl animate-scale-up">
              <div className="w-12 h-12 bg-red-500/20 text-red-400 rounded-full flex items-center justify-center mx-auto mb-1">
                <RotateCcw className="w-6 h-6 animate-spin" />
              </div>
              <h3 className="text-3xl font-black tracking-tight text-white uppercase">
                {mode === 'time_attack' ? 'Time Exhausted!' : 'Tower Collision!'}
              </h3>

              <div className="grid grid-cols-2 gap-3 py-2">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Towers Hit</div>
                  <div className="text-2xl font-black text-amber-400 font-mono">{score}</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Coins Gathered</div>
                  <div className="text-2xl font-black text-amber-400 font-mono">+{sessionCoins}</div>
                </div>
              </div>

              <p className="text-xs text-slate-400 italic">
                {mode === 'zen' ? 'Feel free to tweak options or pick a different air vehicle!' : 'Upgrade your air stabilizers or magnet field in the shop to fly further!'}
              </p>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  startGame();
                }}
                className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-xl shadow-xl transition flex items-center justify-center gap-2 transform hover:scale-[1.02] active:scale-95"
              >
                <RotateCcw className="w-5 h-5 stroke-[2.5]" /> FLY AGAIN
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Persistent helper bar underneath */}
      <div id={uniqueWrapperId} className="w-full mt-2 px-3 py-2 bg-slate-900/60 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
        <div>💡 <em>Controls: Click inside canvas or press Spacebar to boost wings upward.</em></div>
        <div className="flex items-center gap-2">
          <span>Current Mode: <strong className="text-sky-400 uppercase font-mono">{mode.replace('_', ' ')}</strong></span>
        </div>
      </div>

    </div>
  );
};
