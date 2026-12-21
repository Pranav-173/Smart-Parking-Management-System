import React from 'react';
import { Sun, Moon, RefreshCw } from 'lucide-react';
import { LotId } from '../types/parking';

interface NavbarProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  selectedLot: LotId;
  onSelectLot: (lot: LotId) => void;
  onResetLot: () => void;
  apiConnected: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  darkMode,
  onToggleDarkMode,
  selectedLot,
  onSelectLot,
  onResetLot,
  apiConnected,
}) => {
  return (
    <header className="h-16 px-4 md:px-6 border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between gap-4 transition-colors">
      {/* Location Selector */}
      <div className="flex items-center gap-2.5 min-w-0">
        <label
          htmlFor="lot-select"
          className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider shrink-0 hidden sm:inline"
        >
          Location
        </label>
        <select
          id="lot-select"
          value={selectedLot}
          onChange={(e) => onSelectLot(e.target.value as LotId)}
          className="text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700/80 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-slate-400 cursor-pointer max-w-[200px] sm:max-w-xs truncate transition-colors"
        >
          <option value="metro">Metro Parking</option>
          <option value="mall">Mall Parking</option>
          <option value="restaurant">Restaurant Parking</option>
        </select>

        {/* Reset button */}
        <button
          onClick={onResetLot}
          title="Reset lot layout"
          className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>

        {/* Backend status indicator */}
        <span
          className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono border ${
            apiConnected
              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-800/50'
              : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200/70 dark:border-amber-800/50'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              apiConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
            }`}
          />
          {apiConnected ? 'FastAPI Live' : 'Offline Fallback'}
        </span>
      </div>

      {/* Theme Toggle */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onToggleDarkMode}
          className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle theme"
        >
          {darkMode ? (
            <Sun className="w-4 h-4 text-slate-300" />
          ) : (
            <Moon className="w-4 h-4 text-slate-600" />
          )}
        </button>
      </div>
    </header>
  );
};
