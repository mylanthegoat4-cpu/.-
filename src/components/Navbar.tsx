import React from 'react';
import { Plane, Coins, Volume2, VolumeX, Trophy } from 'lucide-react';
import { AirplaneSkin, GameStats } from '../types';

interface NavbarProps {
  currentCoins: number;
  selectedSkin: AirplaneSkin;
  stats: GameStats;
  onOpenTutorial: () => void;
  isAudioMuted: boolean;
  onToggleAudio: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentCoins,
  selectedSkin,
  stats,
  onOpenTutorial,
  isAudioMuted,
  onToggleAudio
}) => {
  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={onOpenTutorial}>
          <div className="p-2 bg-blue-600 rounded-lg shadow-inner flex items-center justify-center animate-pulse">
            <Plane className="w-6 h-6 text-white transform -rotate-45" />
          </div>
          <div>
            <h1 className="font-black text-lg tracking-wider bg-gradient-to-r from-blue-400 via-sky-200 to-amber-300 bg-clip-text text-transparent">
              AERO WINGS
            </h1>
            <p className="text-xs text-slate-400 hidden sm:block tracking-tight">Skyline Twin Tower Challenge</p>
          </div>
        </div>

        {/* Info indicators */}
        <div className="flex items-center space-x-2 sm:space-x-4">
          
          {/* Active Aircraft Badge */}
          <div className="hidden md:flex items-center space-x-2 px-3 py-1 bg-slate-800 rounded-full border border-slate-700">
            <span 
              className="w-3 h-3 rounded-full inline-block shadow-sm"
              style={{ backgroundColor: selectedSkin.color }}
            />
            <span className="text-xs font-medium text-slate-300 truncate max-w-[120px]">
              {selectedSkin.name}
            </span>
          </div>

          {/* High Score Widget */}
          <div className="flex items-center space-x-1 px-3 py-1 bg-slate-800/80 rounded-lg border border-slate-700 text-amber-400" title="Classic High Score">
            <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
            <span className="text-xs font-bold font-mono">
              Best: {Math.max(stats.highScoreClassic, stats.highScoreHardcore, stats.highScoreTimeAttack)}
            </span>
          </div>

          {/* Coins Vault */}
          <div className="flex items-center space-x-1.5 px-3 py-1 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/30">
            <Coins className="w-4 h-4 text-amber-400 shrink-0 animate-spin-slow" />
            <span className="text-sm font-extrabold font-mono tracking-tight">{currentCoins}</span>
          </div>

          {/* Tutorial / Help Trigger */}
          <button
            onClick={onOpenTutorial}
            className="px-3 py-1 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-md transition border border-slate-600 shrink-0"
          >
            How to Play
          </button>

          {/* Audio toggle */}
          <button
            onClick={onToggleAudio}
            className={`p-2 rounded-lg transition border shrink-0 ${
              isAudioMuted 
                ? 'bg-red-950/40 text-red-400 border-red-800/60 hover:bg-red-900/40' 
                : 'bg-emerald-950/40 text-emerald-400 border-emerald-800/60 hover:bg-emerald-900/40'
            }`}
            title={isAudioMuted ? 'Unmute game sounds' : 'Mute game sounds'}
          >
            {isAudioMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>

        </div>
      </div>
    </header>
  );
};
