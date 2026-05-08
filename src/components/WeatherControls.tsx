import React from 'react';
import { Sun, Sunset, Moon, Terminal } from 'lucide-react';
import { WeatherTheme } from '../types';
import { WEATHER_CONFIGS } from '../utils/constants';

interface WeatherControlsProps {
  currentWeather: WeatherTheme;
  onChangeWeather: (weather: WeatherTheme) => void;
}

export const WeatherControls: React.FC<WeatherControlsProps> = ({
  currentWeather,
  onChangeWeather
}) => {
  const themes: { id: WeatherTheme; icon: React.ReactNode; label: string }[] = [
    { id: 'day', icon: <Sun className="w-4 h-4 text-sky-400" />, label: 'Day' },
    { id: 'sunset', icon: <Sunset className="w-4 h-4 text-orange-400" />, label: 'Sunset' },
    { id: 'night', icon: <Moon className="w-4 h-4 text-indigo-400" />, label: 'Night' },
    { id: 'cyberpunk', icon: <Terminal className="w-4 h-4 text-pink-400" />, label: 'Neon' }
  ];

  const currentInfo = WEATHER_CONFIGS[currentWeather];

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm">
      <div className="flex items-center space-x-2">
        <span className="text-xs text-slate-400 uppercase font-bold tracking-wider shrink-0">
          Metropolis Ambiance:
        </span>
        <span className={`text-xs font-semibold px-2 py-0.5 rounded ${currentInfo.bgBadge}`}>
          {currentInfo.name}
        </span>
      </div>

      {/* Toggles */}
      <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800">
        {themes.map((t) => {
          const isActive = currentWeather === t.id;
          return (
            <button
              key={t.id}
              onClick={() => onChangeWeather(t.id)}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${
                isActive 
                  ? 'bg-slate-800 text-white shadow-sm' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
