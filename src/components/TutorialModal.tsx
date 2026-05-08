import React from 'react';
import { Shield, Zap, Magnet, Clock, Plane, Info, X, Play } from 'lucide-react';

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto text-slate-200 shadow-2xl">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800 sticky top-0 bg-slate-900/95 backdrop-blur z-10">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-amber-500 rounded-lg text-slate-950">
              <Info className="w-6 h-6 font-bold" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Pilot Instruction Handbook</h2>
              <p className="text-xs text-slate-400">Master skyscraper navigation and avoid high-rise collisions</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 text-sm">
          
          {/* Mission Briefing */}
          <section className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/60">
            <h3 className="text-base font-semibold text-amber-400 mb-2 flex items-center gap-2">
              <Plane className="w-4 h-4" /> Flight Briefing
            </h3>
            <p className="text-slate-300 leading-relaxed text-xs sm:text-sm">
              You are navigating a highly agile airplane through an endless metropolis skyline dominated by iconic towering twin skyscraper structures. Your objective is to pass safely through the structural clearance gaps between the top tower spires and the ground foundations while collecting floating powerups and aviation tokens.
            </p>
            <p className="text-red-400 leading-relaxed text-xs sm:text-sm mt-2 font-semibold">
              ⚠️ WARNING: Some towers are ON FIRE and will COLLAPSE! Burning towers show charred walls, orange-glowing windows, animated flames, and thick smoke. When the red "⚠ COLLAPSING" warning flashes, the tower is about to crumble — avoid the falling debris!
            </p>
          </section>

          {/* Controls */}
          <section className="space-y-3">
            <h3 className="font-semibold text-white uppercase tracking-wider text-xs text-slate-400">
              Cockpit Flight Controls
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 bg-slate-800 rounded-lg border border-slate-700 text-center">
                <div className="font-mono text-xs font-bold text-amber-400 bg-slate-950 py-1.5 px-3 rounded inline-block mb-2">
                  [SPACEBAR]
                </div>
                <p className="text-xs text-slate-300">Trigger thrust upwards</p>
              </div>
              <div className="p-3 bg-slate-800 rounded-lg border border-slate-700 text-center">
                <div className="font-mono text-xs font-bold text-sky-400 bg-slate-950 py-1.5 px-3 rounded inline-block mb-2">
                  [LEFT CLICK]
                </div>
                <p className="text-xs text-slate-300">Boost lift instantly</p>
              </div>
              <div className="p-3 bg-slate-800 rounded-lg border border-slate-700 text-center">
                <div className="font-mono text-xs font-bold text-emerald-400 bg-slate-950 py-1.5 px-3 rounded inline-block mb-2">
                  [TAP SCREEN]
                </div>
                <p className="text-xs text-slate-300">Mobile quick lift</p>
              </div>
            </div>
          </section>

          {/* Special Items */}
          <section className="space-y-3">
            <h3 className="font-semibold text-white uppercase tracking-wider text-xs text-slate-400">
              Sky Floating Power-Ups
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-start space-x-3 p-3 bg-slate-800/50 rounded-lg border border-slate-700/50">
                <div className="p-2 rounded bg-blue-500/10 text-blue-400 shrink-0 mt-0.5">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-blue-300">Energy Shield</h4>
                  <p className="text-xs text-slate-400">Protects your airplane from taking damage on exactly one skyscraper collision.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3 bg-slate-800/50 rounded-lg border border-slate-700/50">
                <div className="p-2 rounded bg-amber-500/10 text-amber-400 shrink-0 mt-0.5">
                  <Magnet className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-amber-300">Coin Magnet</h4>
                  <p className="text-xs text-slate-400">Draws all airborne shiny coins directly to your wing tips automatically.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3 bg-slate-800/50 rounded-lg border border-slate-700/50">
                <div className="p-2 rounded bg-purple-500/10 text-purple-400 shrink-0 mt-0.5">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-purple-300">Hyper Slow-Mo</h4>
                  <p className="text-xs text-slate-400">Temporarily slows the ambient speed of the wind and towers for precision steering.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3 bg-slate-800/50 rounded-lg border border-slate-700/50">
                <div className="p-2 rounded bg-red-500/10 text-red-400 shrink-0 mt-0.5">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-red-300">Incinerator Laser</h4>
                  <p className="text-xs text-slate-400">Fires a forward pulse that clears upcoming obstructions instantly.</p>
                </div>
              </div>
            </div>
          </section>

          {/* Game Modes Explanation */}
          <section className="space-y-3 border-t border-slate-800 pt-4">
            <h3 className="font-semibold text-white uppercase tracking-wider text-xs text-slate-400">
              Multiple Flight Disciplines
            </h3>
            <ul className="space-y-2 text-xs text-slate-300 list-disc list-inside">
              <li><strong className="text-sky-400">Classic Mode:</strong> Standard arcade lift rules. Pass as many twin towers as possible.</li>
              <li><strong className="text-amber-400">Time Attack:</strong> Fly fast for 60 seconds. Unlimited respawns, but crashes deduct precious time seconds!</li>
              <li><strong className="text-red-400">Hardcore Mode:</strong> Intense gravity, narrow gaps, extreme forward speed. High bonus scores.</li>
              <li><strong className="text-emerald-400">Zen Sandbox:</strong> God-mode enabled. Fly around safely with custom weather controls without taking crash damage.</li>
            </ul>
          </section>

          {/* Safe Flying Memo */}
          <div className="p-3 bg-emerald-950/40 text-emerald-300 text-xs rounded-lg border border-emerald-800/40 text-center">
            💡 <em>Tip: Upgrade your Aerodynamics and Overdrive Capacitors in the Shop to maximize continuous token gain!</em>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 flex justify-end bg-slate-900/95 sticky bottom-0">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold rounded-xl transition flex items-center gap-2 shadow-lg"
          >
            <Play className="w-4 h-4 fill-current" /> Initialize Pre-Flight
          </button>
        </div>

      </div>
    </div>
  );
};
