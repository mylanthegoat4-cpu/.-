import React from 'react';
import { GameStats, FlightLog, Achievement } from '../types';
import { Trophy, Award, History, BarChart3, Gift, Check, Flame, Plane, CircleDollarSign, ShieldAlert, Zap, Palette, Building2 } from 'lucide-react';

interface DashboardProps {
  stats: GameStats;
  logs: FlightLog[];
  achievements: Achievement[];
  onClaimAchievementReward: (id: string, coins: number) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  stats,
  logs,
  achievements,
  onClaimAchievementReward
}) => {
  // Map achievement icon string to proper SVG icon component
  const renderAchievementIcon = (name: string) => {
    switch (name) {
      case 'Plane': return <Plane className="w-5 h-5 text-blue-400" />;
      case 'Building2': return <Building2 className="w-5 h-5 text-sky-400" />;
      case 'CircleDollarSign': return <CircleDollarSign className="w-5 h-5 text-amber-400" />;
      case 'ShieldAlert': return <ShieldAlert className="w-5 h-5 text-emerald-400" />;
      case 'Zap': return <Zap className="w-5 h-5 text-red-400" />;
      case 'Palette': return <Palette className="w-5 h-5 text-purple-400" />;
      case 'Flame': return <Flame className="w-5 h-5 text-orange-400" />;
      default: return <Award className="w-5 h-5 text-yellow-400" />;
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-slate-200">
      
      {/* RECORD DISCIPLINE HIGH SCORES */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 p-5 rounded-2xl border border-sky-900/60 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-sky-500/10 text-sky-400 rounded-xl border border-sky-500/20">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Classic High Score</div>
            <div className="text-3xl font-black font-mono text-white mt-1">{stats.highScoreClassic}</div>
            <p className="text-[10px] text-slate-500 mt-0.5">Endless vertical flight</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-900 to-slate-950 p-5 rounded-2xl border border-amber-900/60 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Time Attack Record</div>
            <div className="text-3xl font-black font-mono text-white mt-1">{stats.highScoreTimeAttack}</div>
            <p className="text-[10px] text-slate-500 mt-0.5">60 seconds sprint mode</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-900 to-slate-950 p-5 rounded-2xl border border-red-900/60 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-red-500/10 text-red-400 rounded-xl border border-red-500/20">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Hardcore Apex</div>
            <div className="text-3xl font-black font-mono text-white mt-1">{stats.highScoreHardcore}</div>
            <p className="text-[10px] text-slate-500 mt-0.5">Increased gravity & speed</p>
          </div>
        </div>

      </section>

      {/* COMPREHENSIVE FLIGHT STATISTICS */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-purple-500/20 text-purple-400 rounded-lg shrink-0">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Pilot Lifetime Registry</h2>
            <p className="text-xs text-slate-400">Cumulative metrics logged by your flight avionics onboard computers</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          
          <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 text-center">
            <span className="text-[11px] text-slate-400 font-bold block uppercase tracking-wider mb-1">Flights Flown</span>
            <span className="text-2xl font-bold font-mono text-white">{stats.totalFlights}</span>
          </div>

          <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 text-center">
            <span className="text-[11px] text-slate-400 font-bold block uppercase tracking-wider mb-1">Towers Hit</span>
            <span className="text-2xl font-bold font-mono text-sky-400">{stats.totalTowersCleared}</span>
          </div>

          <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 text-center">
            <span className="text-[11px] text-slate-400 font-bold block uppercase tracking-wider mb-1">Coins Accumulated</span>
            <span className="text-2xl font-bold font-mono text-amber-400">{stats.totalCoinsCollected}</span>
          </div>

          <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 text-center">
            <span className="text-[11px] text-slate-400 font-bold block uppercase tracking-wider mb-1">Flight Airspace</span>
            <span className="text-2xl font-bold font-mono text-emerald-400">
              {stats.totalDistanceMeters} <span className="text-xs">m</span>
            </span>
          </div>

        </div>
      </section>

      {/* LIVE REDEEMABLE ACHIEVEMENTS CHECKLIST */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-amber-500/20 text-amber-400 rounded-lg shrink-0">
            <Gift className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Pilot Career Trophies & Coin Bounties</h2>
            <p className="text-xs text-slate-400">Accomplish targeted maneuvers to unlock bonus rewards instantly</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {achievements.map((ach) => {
            const isFinished = ach.progress >= ach.maxProgress;
            const percentage = Math.min(100, Math.round((ach.progress / ach.maxProgress) * 100));

            return (
              <div 
                key={ach.id}
                className={`p-4 rounded-xl border flex flex-col justify-between space-y-3 transition ${
                  ach.unlocked
                    ? 'bg-emerald-950/20 border-emerald-800/40 opacity-80'
                    : isFinished
                      ? 'bg-slate-800/80 border-amber-500 shadow-md ring-1 ring-amber-500/50 animate-pulse'
                      : 'bg-slate-950/60 border-slate-800'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-slate-900 rounded-lg shrink-0 border border-slate-800 mt-0.5">
                    {renderAchievementIcon(ach.icon)}
                  </div>
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-sm text-white">{ach.title}</h4>
                      {ach.unlocked ? (
                        <span className="text-xs font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800 flex items-center gap-1">
                          <Check className="w-3 h-3" /> Redeemed
                        </span>
                      ) : (
                        <span className="text-xs font-mono font-bold text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                          {ach.progress}/{ach.maxProgress}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 leading-normal">{ach.description}</p>
                  </div>
                </div>

                {/* Status or claim trigger */}
                <div>
                  {!ach.unlocked && (
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mb-3">
                      <div 
                        className={`h-full transition-all duration-500 ${isFinished ? 'bg-amber-400 animate-pulse' : 'bg-blue-500'}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  )}

                  {isFinished && !ach.unlocked ? (
                    <button
                      onClick={() => onClaimAchievementReward(ach.id, ach.rewardCoins)}
                      className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-lg shadow transition flex items-center justify-center gap-2 animate-bounce"
                    >
                      <Gift className="w-4 h-4" /> Claim +{ach.rewardCoins} Coin Bounty!
                    </button>
                  ) : ach.unlocked ? (
                    <div className="text-[11px] text-emerald-400 italic text-center py-1">
                      Bounty received successfully
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                      <span>Reward bounty: <strong className="text-amber-400 font-mono font-bold">+{ach.rewardCoins} Coins</strong></span>
                      <span>{percentage}% finished</span>
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      </section>

      {/* RECENT FLIGHT ATTEMPTS LOG */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-blue-500/20 text-blue-400 rounded-lg shrink-0">
            <History className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Recent Flight Avionics Transcripts</h2>
            <p className="text-xs text-slate-400">Chronological summary of your most recent skyline expeditions</p>
          </div>
        </div>

        {logs.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-500 italic bg-slate-950/40 rounded-xl border border-slate-800">
            No flight logs recorded yet. Take your maiden flight to establish transcript data!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">Mission Date</th>
                  <th className="p-3">Discipline Mode</th>
                  <th className="p-3">Air Vehicle</th>
                  <th className="p-3 text-right">Towers Hit</th>
                  <th className="p-3 text-right">Gathered Coins</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300 font-mono">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/40 transition">
                    <td className="p-3 whitespace-nowrap text-slate-400">{log.date}</td>
                    <td className="p-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-slate-950 font-bold uppercase text-[10px] text-sky-400">
                        {log.mode.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-3 whitespace-nowrap text-slate-200">{log.planeUsed}</td>
                    <td className="p-3 whitespace-nowrap text-right font-bold text-white text-sm">{log.score}</td>
                    <td className="p-3 whitespace-nowrap text-right text-amber-400">+{log.coinsEarned}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

    </div>
  );
};
