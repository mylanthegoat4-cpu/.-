import { useState, useEffect, useCallback, useTransition } from 'react';
import { GameMode, WeatherTheme, AirplaneSkin, UpgradeItem, Achievement, FlightLog, GameStats } from './types';
import { INITIAL_SKINS, INITIAL_UPGRADES, INITIAL_ACHIEVEMENTS } from './utils/constants';
import { setAudioMuted } from './utils/audio';

import { Navbar } from './components/Navbar';
import { WeatherControls } from './components/WeatherControls';
import { GameCanvas } from './components/GameCanvas';
import { HangarShop } from './components/HangarShop';
import { Dashboard } from './components/Dashboard';
import { TutorialModal } from './components/TutorialModal';

import { Play, ShoppingCart, Award, Gift, Sparkles, RefreshCcw, Flame, ShieldAlert } from 'lucide-react';

export default function App() {
  // Persistence state loaders
  const loadState = <T,>(key: string, defaultVal: T): T => {
    try {
      const saved = localStorage.getItem(`aero_wings_${key}`);
      return saved ? JSON.parse(saved) : defaultVal;
    } catch {
      return defaultVal;
    }
  };

  const saveState = <T,>(key: string, val: T) => {
    try {
      localStorage.setItem(`aero_wings_${key}`, JSON.stringify(val));
    } catch {}
  };

  // State
  const [coins, setCoins] = useState<number>(() => loadState('coins', 250)); // start with 250 bonus coins for fun testing!
  const [activeMode, setActiveMode] = useState<GameMode>('classic');
  const [weather, setWeather] = useState<WeatherTheme>('day');
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(false);
  const [, startTransition] = useTransition();

  // Tab navigation
  const [activeTab, setActiveTab] = useState<'flight' | 'hangar' | 'registry'>('flight');

  // Tutorial / manual instructions
  const [tutorialOpen, setTutorialOpen] = useState<boolean>(true); // show on very first load

  // Inventory & Customizer
  const [skins, setSkins] = useState<AirplaneSkin[]>(() => loadState('skins', INITIAL_SKINS));
  const [selectedSkinId, setSelectedSkinId] = useState<string>(() => loadState('selected_skin', 'classic-liner'));
  const [upgrades, setUpgrades] = useState<UpgradeItem[]>(() => loadState('upgrades', INITIAL_UPGRADES));

  // Registry data
  const [stats, setStats] = useState<GameStats>(() => loadState('stats', {
    highScoreClassic: 0,
    highScoreHardcore: 0,
    highScoreTimeAttack: 0,
    totalFlights: 0,
    totalTowersCleared: 0,
    totalCoinsCollected: 0,
    totalDistanceMeters: 0,
    playTimeSeconds: 0
  }));

  const [logs, setLogs] = useState<FlightLog[]>(() => loadState('logs', []));
  const [achievements, setAchievements] = useState<Achievement[]>(() => loadState('achievements', INITIAL_ACHIEVEMENTS));

  // Live Toast Notifications
  const [notification, setNotification] = useState<string | null>('Welcome Captain! Tap Spacebar or Click to boost upward.');

  // Auto-hide notification timer
  useEffect(() => {
    if (notification) {
      const t = setTimeout(() => setNotification(null), 5000);
      return () => clearTimeout(t);
    }
  }, [notification]);

  const triggerNotify = (msg: string) => {
    setNotification(msg);
  };

  // Sync to localstorage whenever critical stats update
  useEffect(() => { saveState('coins', coins); }, [coins]);
  useEffect(() => { saveState('skins', skins); }, [skins]);
  useEffect(() => { saveState('selected_skin', selectedSkinId); }, [selectedSkinId]);
  useEffect(() => { saveState('upgrades', upgrades); }, [upgrades]);
  useEffect(() => { saveState('stats', stats); }, [stats]);
  useEffect(() => { saveState('logs', logs); }, [logs]);
  useEffect(() => { saveState('achievements', achievements); }, [achievements]);

  // Derived selected skin object safely
  const currentSkin = skins.find((s) => s.id === selectedSkinId) || skins[0];

  // Helper to add coins directly
  const handleAddCoins = useCallback((amount: number) => {
    setCoins((prev) => {
      const next = prev + amount;
      setStats((st) => ({ ...st, totalCoinsCollected: st.totalCoinsCollected + amount }));
      return next;
    });
  }, []);

  // Check achievements dynamically
  const triggerAchievementCheck = useCallback((actionId: string, customProgressAmount?: number) => {
    setAchievements((prevAch) => {
      let updatedAny = false;
      const next = prevAch.map((ach) => {
        if (ach.unlocked) return ach;

        let newProg = ach.progress;

        if (ach.id === actionId) {
          if (customProgressAmount !== undefined) {
            newProg = Math.max(newProg, customProgressAmount);
          } else {
            newProg += 1;
          }

          if (newProg !== ach.progress) {
            updatedAny = true;
          }

          if (newProg >= ach.maxProgress && ach.progress < ach.maxProgress) {
            triggerNotify(`🏆 Trophy Unlocked: ${ach.title}! Claim your bonus bounty in the Registry.`);
          }
        }
        return { ...ach, progress: Math.min(newProg, ach.maxProgress) };
      });

      return updatedAny ? next : prevAch;
    });
  }, []);

  // Handle Game Over submit
  const handleGameOverSubmit = useCallback((scoreCleared: number, sessionCoinsGathered: number) => {
    // 1. Log flight statistics
    const flightDate = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const newLog: FlightLog = {
      id: `log_${performance.now()}`,
      date: flightDate,
      score: scoreCleared,
      coinsEarned: sessionCoinsGathered,
      mode: activeMode,
      planeUsed: currentSkin.name
    };

    setLogs((prev) => [newLog, ...prev].slice(0, 15)); // keep last 15 attempts

    // 2. Update stats and high scores
    setStats((prev) => {
      let nextClassic = prev.highScoreClassic;
      let nextHardcore = prev.highScoreHardcore;
      let nextTimeAttack = prev.highScoreTimeAttack;

      if (activeMode === 'classic' && scoreCleared > prev.highScoreClassic) {
        nextClassic = scoreCleared;
        triggerNotify(`👑 Amazing! New Classic High Score: ${scoreCleared}!`);
      } else if (activeMode === 'hardcore' && scoreCleared > prev.highScoreHardcore) {
        nextHardcore = scoreCleared;
        triggerNotify(`🔥 Hardcore Supreme! New Record: ${scoreCleared}!`);
      } else if (activeMode === 'time_attack' && scoreCleared > prev.highScoreTimeAttack) {
        nextTimeAttack = scoreCleared;
        triggerNotify(`⏱️ Sprint Apex! New Record: ${scoreCleared}!`);
      }

      return {
        ...prev,
        highScoreClassic: nextClassic,
        highScoreHardcore: nextHardcore,
        highScoreTimeAttack: nextTimeAttack,
        totalFlights: prev.totalFlights + 1,
        totalTowersCleared: prev.totalTowersCleared + scoreCleared,
        totalDistanceMeters: prev.totalDistanceMeters + Math.floor(scoreCleared * 140 + 250)
      };
    });

  }, [activeMode, currentSkin.name]);

  // Hangar Actions
  const handleSelectSkin = (id: string) => {
    setSelectedSkinId(id);
    triggerNotify(`✈️ Cockpit customized. Piloting ${skins.find((s) => s.id === id)?.name}.`);
  };

  const handleBuySkin = (id: string, price: number) => {
    if (coins < price) {
      triggerNotify('❌ Insufficient aviation coin funds.');
      return;
    }
    setCoins((prev) => prev - price);
    setSkins((prev) =>
      prev.map((s) => (s.id === id ? { ...s, unlocked: true } : s))
    );
    setSelectedSkinId(id);
    triggerNotify('🎉 Aircraft unlocked successfully! Ready for take-off.');
    triggerAchievementCheck('buy_skin');
  };

  const handleBuyUpgrade = (id: string, cost: number) => {
    if (coins < cost) {
      triggerNotify('❌ Insufficient aviation coin funds.');
      return;
    }
    setCoins((prev) => prev - cost);
    setUpgrades((prev) =>
      prev.map((u) => (u.id === id ? { ...u, level: u.level + 1 } : u))
    );
    const item = upgrades.find((u) => u.id === id);
    triggerNotify(`🛠️ Premium Avionics upgraded: ${item?.name} is now level ${item ? item.level + 1 : 2}!`);
  };

  // Dashboard claim reward
  const handleClaimAchievementReward = (id: string, rewardCoins: number) => {
    handleAddCoins(rewardCoins);
    setAchievements((prev) =>
      prev.map((ach) => (ach.id === id ? { ...ach, unlocked: true } : ach))
    );
    triggerNotify(`💰 Collected +${rewardCoins} coin bounty reward! Keep ascending.`);
  };

  // Toggle Audio helper
  const handleToggleAudio = () => {
    const nextMuted = !isAudioMuted;
    setIsAudioMuted(nextMuted);
    setAudioMuted(nextMuted);
    triggerNotify(nextMuted ? '🔇 Audio muted.' : '🔊 Offline sound synth active.');
  };

  // Cheat developer tool to allow fast testing of expensive items
  const handleCheatCoins = () => {
    handleAddCoins(500);
    triggerNotify('⚡ Admin Air Force Bonus: +500 shiny airborne coins granted!');
  };

  // Reset entire saved game
  const handleResetSaveData = () => {
    if (window.confirm('Are you absolutely certain you wish to wipe all saved records, coins, and high scores?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950 pb-16">
      
      {/* 1. TOP NAV HEADER */}
      <Navbar
        currentCoins={coins}
        selectedSkin={currentSkin}
        stats={stats}
        onOpenTutorial={() => setTutorialOpen(true)}
        isAudioMuted={isAudioMuted}
        onToggleAudio={handleToggleAudio}
      />

      {/* 2. LIVE TOAST BAR */}
      {notification && (
        <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 text-slate-950 font-bold py-2 px-4 text-center text-xs sticky top-16 z-40 shadow-md animate-fade-in flex items-center justify-center space-x-2">
          <Sparkles className="w-4 h-4 shrink-0 animate-spin-slow" />
          <span>{notification}</span>
          <button 
            onClick={() => setNotification(null)}
            className="ml-2 bg-slate-950/20 hover:bg-slate-950/40 px-1.5 py-0.5 rounded text-[10px] uppercase font-black tracking-tighter"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 3. MAIN INTERACTIVE CONTENT GRID */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        
        {/* MODE SELECTOR & AMBIENT CONTROLS BAR */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          
          {/* Flight Mode selector tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider shrink-0 flex items-center gap-1">
              ✈️ Flight Mode:
            </span>
            <div className="grid grid-cols-2 sm:flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1">
              
              <button
                onClick={() => startTransition(() => setActiveMode('classic'))}
                className={`px-3 py-2 text-xs font-bold rounded-lg transition flex items-center justify-center space-x-1 ${
                  activeMode === 'classic' 
                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-sm' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Classic</span>
              </button>

              <button
                onClick={() => startTransition(() => setActiveMode('time_attack'))}
                className={`px-3 py-2 text-xs font-bold rounded-lg transition flex items-center justify-center space-x-1 ${
                  activeMode === 'time_attack' 
                    ? 'bg-gradient-to-r from-amber-600 to-amber-500 text-white shadow-sm' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <span>⏱️ Sprint</span>
              </button>

              <button
                onClick={() => startTransition(() => setActiveMode('hardcore'))}
                className={`px-3 py-2 text-xs font-bold rounded-lg transition flex items-center justify-center space-x-1 ${
                  activeMode === 'hardcore' 
                    ? 'bg-gradient-to-r from-red-600 to-red-500 text-white shadow-sm font-black animate-pulse' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <Flame className="w-3 h-3 text-amber-300 fill-current" />
                <span>Hardcore</span>
              </button>

              <button
                onClick={() => startTransition(() => setActiveMode('zen'))}
                className={`px-3 py-2 text-xs font-bold rounded-lg transition flex items-center justify-center space-x-1 ${
                  activeMode === 'zen' 
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-sm' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <ShieldAlert className="w-3 h-3 text-emerald-300" />
                <span>Sandbox</span>
              </button>

            </div>
          </div>

          {/* Ambient weather theme switch */}
          <WeatherControls
            currentWeather={weather}
            onChangeWeather={(w) => startTransition(() => setWeather(w))}
          />

        </div>

        {/* PRIMARY MAIN PILOT GAMEBOARD SECTION */}
        <div className="grid grid-cols-1 gap-6">
          
          <div className="bg-gradient-to-b from-slate-900 to-slate-950 p-4 sm:p-6 rounded-3xl border border-slate-800 shadow-2xl relative">
            
            {/* Quick banner notice */}
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800/80">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-slate-300">
                  Skyline Airspace Deck active
                </span>
              </div>
              
              {/* Cheat coin adder trigger for convenient review */}
              <button
                onClick={handleCheatCoins}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-400 rounded text-[10px] font-mono border border-slate-700 transition"
                title="Add instant coins for fast premium testing"
              >
                🎁 +500 Coin Airdrop Cheat
              </button>
            </div>

            {/* FULLY FUNCTIONAL HTML5 CANVAS FLIGHT OBSTACLE GAME */}
            <GameCanvas
              mode={activeMode}
              weather={weather}
              selectedSkin={currentSkin}
              upgrades={upgrades}
              onAddCoins={handleAddCoins}
              onGameOverSubmit={handleGameOverSubmit}
              onTriggerAchievementCheck={triggerAchievementCheck}
            />

            {/* Custom gameplay details block */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-4 gap-2 text-center text-xs">
              <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/60">
                <span className="text-slate-500 font-bold block uppercase text-[9px]">Spires / Antennas</span>
                <span className="text-slate-300 font-medium">Clear carefully</span>
              </div>
              <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/60">
                <span className="text-slate-500 font-bold block uppercase text-[9px]">Powerups Spawn</span>
                <span className="text-blue-400 font-medium">Float in sky</span>
              </div>
              <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/60">
                <span className="text-slate-500 font-bold block uppercase text-[9px]">Continuous Audio</span>
                <span className="text-emerald-400 font-medium">Synth oscillators</span>
              </div>
              <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/60">
                <span className="text-slate-500 font-bold block uppercase text-[9px]">Token Magnet</span>
                <span className="text-amber-400 font-medium">Upgradable range</span>
              </div>
            </div>

          </div>

        </div>

        {/* PERSISTENT SECTION SELECTOR BAR */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-2 flex items-center justify-center space-x-2 sm:space-x-4 shadow-sm">
          
          <button
            onClick={() => setActiveTab('flight')}
            className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center space-x-2 ${
              activeTab === 'flight'
                ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <Play className="w-4 h-4 text-sky-400 shrink-0 fill-current" />
            <span>Active Command Deck</span>
          </button>

          <button
            onClick={() => setActiveTab('hangar')}
            className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center space-x-2 ${
              activeTab === 'hangar'
                ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <ShoppingCart className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Hangar Fleet & Upgrades</span>
          </button>

          <button
            onClick={() => setActiveTab('registry')}
            className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center space-x-2 ${
              activeTab === 'registry'
                ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <Award className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Registry & Trophies</span>
          </button>

        </div>

        {/* TABPED VIEWPORT AREAS */}
        <div className="mt-6">
          {activeTab === 'flight' && (
            <div className="bg-slate-900/40 rounded-2xl p-6 border border-slate-800/80 text-center space-y-3">
              <h3 className="text-lg font-bold text-amber-400 flex items-center justify-center gap-2">
                <Gift className="w-5 h-5" /> Aviation Pro Tips
              </h3>
              <p className="text-xs text-slate-300 max-w-2xl mx-auto leading-relaxed">
                Successfully navigating past the twin towers or triggering massive structural shockwaves yields points. Watch out for <strong className="text-red-400">burning towers</strong> — they are charred, engulfed in flames, and will eventually <strong className="text-amber-400">collapse</strong> with flying debris! Collect floating yellow coins to amass spending tokens. Equip the <strong>Supersonic Concorde Airliner</strong> or upgrade your <strong>Corporate Sponsoring</strong> level to speed up continuous token generation!
              </p>
              <div className="pt-2">
                <button
                  onClick={() => setActiveTab('hangar')}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs text-white rounded-lg transition border border-slate-700 font-bold inline-flex items-center gap-2"
                >
                  Explore Aircraft Shop &rarr;
                </button>
              </div>
            </div>
          )}

          {activeTab === 'hangar' && (
            <HangarShop
              currentCoins={coins}
              skins={skins}
              selectedSkinId={selectedSkinId}
              upgrades={upgrades}
              onSelectSkin={handleSelectSkin}
              onBuySkin={handleBuySkin}
              onBuyUpgrade={handleBuyUpgrade}
            />
          )}

          {activeTab === 'registry' && (
            <Dashboard
              stats={stats}
              logs={logs}
              achievements={achievements}
              onClaimAchievementReward={handleClaimAchievementReward}
            />
          )}
        </div>

        {/* FOOTER & DANGEROUS CONTROLS */}
        <footer className="mt-12 pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div>
            <p><strong>Aero Wings Challenge</strong> — Fully customized skyline arcade canvas powered by React & Web Audio API.</p>
            <p className="text-[10px] text-slate-600 mt-1">Navigate twin tower block gaps safely without crashing. Unlimited practice available in Sandbox Mode.</p>
          </div>

          <button
            onClick={handleResetSaveData}
            className="px-3 py-1.5 bg-red-950/40 hover:bg-red-900/50 text-red-400 rounded-md border border-red-900/40 transition shrink-0 flex items-center gap-1 text-[10px]"
          >
            <RefreshCcw className="w-3 h-3" /> Factory Wipe Save
          </button>
        </footer>

      </main>

      {/* 4. INTERACTIVE INITIAL POPUP INSTRUCTION MANUAL */}
      <TutorialModal
        isOpen={tutorialOpen}
        onClose={() => setTutorialOpen(false)}
      />

    </div>
  );
}
