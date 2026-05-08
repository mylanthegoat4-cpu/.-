import React from 'react';
import { AirplaneSkin, UpgradeItem } from '../types';
import { Plane, Lock, CheckCircle2, ChevronUp, Zap, Wind, Magnet, Coins } from 'lucide-react';

interface HangarShopProps {
  currentCoins: number;
  skins: AirplaneSkin[];
  selectedSkinId: string;
  upgrades: UpgradeItem[];
  onSelectSkin: (id: string) => void;
  onBuySkin: (id: string, price: number) => void;
  onBuyUpgrade: (id: string, cost: number) => void;
}

export const HangarShop: React.FC<HangarShopProps> = ({
  currentCoins,
  skins,
  selectedSkinId,
  upgrades,
  onSelectSkin,
  onBuySkin,
  onBuyUpgrade
}) => {
  // Helper to render proper icon component based on upgrade string
  const renderUpgradeIcon = (name: string) => {
    switch (name) {
      case 'Wind': return <Wind className="w-5 h-5 text-sky-400" />;
      case 'Magnet': return <Magnet className="w-5 h-5 text-amber-400" />;
      case 'Zap': return <Zap className="w-5 h-5 text-purple-400" />;
      case 'Coins': return <Coins className="w-5 h-5 text-emerald-400" />;
      default: return <ChevronUp className="w-5 h-5 text-blue-400" />;
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* SECTION 1: AIRCRAFT SKINS */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-blue-600/20 text-blue-400 rounded-lg">
            <Plane className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Hangar Fleet Vehicles</h2>
            <p className="text-xs text-slate-400">Unlock advanced aerodynamic jets to modify lift physics and visual contrails</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {skins.map((skin) => {
            const isSelected = skin.id === selectedSkinId;
            const canAfford = currentCoins >= skin.price;

            return (
              <div
                key={skin.id}
                className={`flex flex-col justify-between p-4 rounded-xl border transition-all ${
                  isSelected 
                    ? 'bg-slate-800/80 border-amber-500/80 shadow-md ring-1 ring-amber-500/50' 
                    : skin.unlocked
                      ? 'bg-slate-900 border-slate-700/80 hover:border-slate-600'
                      : 'bg-slate-950/60 border-slate-900 opacity-80'
                }`}
              >
                <div>
                  {/* Top Header of item */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <span 
                        className="w-4 h-4 rounded-full border border-white/20 inline-block shadow-sm"
                        style={{ backgroundColor: skin.color }}
                      />
                      <h3 className="font-bold text-sm text-white truncate max-w-[140px]">{skin.name}</h3>
                    </div>

                    {isSelected && (
                      <span className="flex items-center gap-1 bg-amber-500/10 text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-500/20 uppercase tracking-tight">
                        <CheckCircle2 className="w-3 h-3" /> Active
                      </span>
                    )}
                  </div>

                  {/* Physics Spec Stats */}
                  <div className="grid grid-cols-2 gap-2 my-2 bg-slate-950/50 p-2 rounded-lg text-[11px] text-slate-400 font-mono">
                    <div>
                      <span>Lift Thrust: </span>
                      <strong className={skin.liftModifier > 1 ? 'text-emerald-400 font-bold' : 'text-slate-300'}>
                        {Math.round(skin.liftModifier * 100)}%
                      </strong>
                    </div>
                    <div>
                      <span>Speed Tier: </span>
                      <strong className={skin.speedModifier > 1 ? 'text-sky-400 font-bold' : 'text-slate-300'}>
                        {Math.round(skin.speedModifier * 100)}%
                      </strong>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed my-2 line-clamp-2">
                    {skin.description}
                  </p>
                </div>

                {/* Purchase / Action Buttons */}
                <div className="mt-4 pt-3 border-t border-slate-800/80">
                  {skin.unlocked ? (
                    <button
                      onClick={() => onSelectSkin(skin.id)}
                      disabled={isSelected}
                      className={`w-full py-2 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1 ${
                        isSelected
                          ? 'bg-slate-800 text-amber-500 cursor-default'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white'
                      }`}
                    >
                      {isSelected ? 'Currently Piloting' : 'Equip Aircraft'}
                    </button>
                  ) : (
                    <button
                      onClick={() => onBuySkin(skin.id, skin.price)}
                      disabled={!canAfford}
                      className={`w-full py-2 text-xs font-bold rounded-lg transition flex items-center justify-center gap-2 ${
                        canAfford
                          ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-sm'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <Lock className="w-3 h-3" />
                      <span>Unlock for {skin.price} Coins</span>
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: SPEC UPGRADES */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-amber-500/20 text-amber-400 rounded-lg">
            <ChevronUp className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Continuous Avionics Upgrades</h2>
            <p className="text-xs text-slate-400">Boost token income, extend forcefields, and refine navigation controls permanently</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {upgrades.map((up) => {
            const isMax = up.level >= up.maxLevel;
            const currentCost = Math.floor(up.basePrice * Math.pow(up.priceMultiplier, up.level - 1));
            const canAfford = currentCoins >= currentCost && !isMax;

            return (
              <div
                key={up.id}
                className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 flex flex-col justify-between space-y-3"
              >
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-slate-900 rounded-lg shrink-0 mt-0.5 border border-slate-800">
                    {renderUpgradeIcon(up.iconName)}
                  </div>
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-sm text-white">{up.name}</h4>
                      <span className="text-xs font-mono font-bold text-amber-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                        Lvl {up.level}/{up.maxLevel}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-normal">{up.description}</p>
                  </div>
                </div>

                {/* Live progress segment bar */}
                <div>
                  <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mb-3">
                    <div 
                      className="bg-amber-500 h-full transition-all duration-300"
                      style={{ width: `${(up.level / up.maxLevel) * 100}%` }}
                    />
                  </div>

                  {/* Buy specific level trigger */}
                  <button
                    onClick={() => onBuyUpgrade(up.id, currentCost)}
                    disabled={!canAfford || isMax}
                    className={`w-full py-2 text-xs font-bold rounded-lg transition flex items-center justify-center gap-2 ${
                      isMax 
                        ? 'bg-slate-900 text-slate-500 cursor-default' 
                        : canAfford
                          ? 'bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white shadow-sm'
                          : 'bg-slate-900 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {isMax ? (
                      <span>MAXIMUM SPEC ACHIEVED</span>
                    ) : (
                      <>
                        <ChevronUp className="w-4 h-4" />
                        <span>Upgrade for {currentCost} Coins</span>
                      </>
                    )}
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
};
