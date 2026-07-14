import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Sliders, Hash, Info, RefreshCw } from 'lucide-react';
import { ClassicConfig } from '../types';
import { playClick, playRollTick, playSuccess } from '../utils/sound';

interface ClassicGeneratorProps {
  onGenerate: (results: number[], title: string, summary: string) => void;
  mute: boolean;
}

const PRESETS = [
  { label: 'Coin (1-2)', min: 1, max: 2, count: 1 },
  { label: '6-Sided Die (1-6)', min: 1, max: 6, count: 1 },
  { label: 'Percentile (1-100)', min: 1, max: 100, count: 1 },
  { label: 'Double Digit (10-99)', min: 10, max: 99, count: 1 },
  { label: 'Mega Lottery (1-70)', min: 1, max: 70, count: 5 },
  { label: 'Power Lottery (1-26)', min: 1, max: 26, count: 1 },
];

export default function ClassicGeneratorComponent({ onGenerate, mute }: ClassicGeneratorProps) {
  const [config, setConfig] = useState<ClassicConfig>({
    min: 1,
    max: 100,
    count: 1,
    allowDuplicates: false,
    sortMode: 'none',
    exclusions: '',
  });

  const [error, setError] = useState<string | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [displayNumbers, setDisplayNumbers] = useState<number[]>([]);
  const [rollStep, setRollStep] = useState(0);

  // Apply a preset
  const applyPreset = (preset: typeof PRESETS[0]) => {
    if (!mute) playClick();
    setConfig((prev) => ({
      ...prev,
      min: preset.min,
      max: preset.max,
      count: preset.count,
    }));
    setError(null);
  };

  // Safe random number generator helper
  const getRandomInt = (min: number, max: number): number => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  };

  // Core generate routine
  const handleGenerate = () => {
    if (isRolling) return;
    if (!mute) playClick();

    // Parse inputs
    const minVal = Math.floor(config.min);
    const maxVal = Math.floor(config.max);
    const countVal = Math.floor(config.count);

    if (isNaN(minVal) || isNaN(maxVal) || isNaN(countVal)) {
      setError('Please enter valid numeric values for Range and Count.');
      return;
    }

    if (minVal > maxVal) {
      setError('Minimum value cannot be greater than maximum value.');
      return;
    }

    // Parse exclusions
    const exclSet = new Set<number>(
      config.exclusions
        .split(/[\s,;]+/)
        .map((x) => parseInt(x.trim(), 10))
        .filter((x): x is number => !isNaN(x))
    );

    // Validate if enough numbers exist for duplicate restriction
    const availableRange = maxVal - minVal + 1;
    const excludedInRange = Array.from(exclSet).filter(
      (x: number) => x >= minVal && x <= maxVal
    ).length;
    const practicalPoolSize = availableRange - excludedInRange;

    if (!config.allowDuplicates && countVal > practicalPoolSize) {
      setError(
        `Cannot generate ${countVal} unique numbers. The active pool of numbers (range minus exclusions) is only ${practicalPoolSize}.`
      );
      return;
    }

    setError(null);
    setIsRolling(true);

    // Animation variables
    let ticks = 0;
    const maxTicks = 12;
    const delayTimes = [40, 40, 50, 50, 60, 70, 90, 110, 140, 180, 230, 300];

    const rollTick = () => {
      if (ticks < maxTicks) {
        if (!mute) playRollTick();
        
        // Generate pseudo-random numbers for display shuffling effect
        const shuffleResult: number[] = [];
        for (let i = 0; i < countVal; i++) {
          shuffleResult.push(getRandomInt(minVal, maxVal));
        }
        setDisplayNumbers(shuffleResult);
        
        ticks++;
        setTimeout(rollTick, delayTimes[ticks - 1]);
      } else {
        // Complete generation with strict logic
        const finalResults: number[] = [];
        const usedSet = new Set<number>(Array.from(exclSet));

        while (finalResults.length < countVal) {
          const num = getRandomInt(minVal, maxVal);
          if (config.allowDuplicates) {
            if (!exclSet.has(num)) {
              finalResults.push(num);
            }
          } else {
            if (!usedSet.has(num)) {
              finalResults.push(num);
              usedSet.add(num);
            }
          }
        }

        // Apply sorting
        if (config.sortMode === 'asc') {
          finalResults.sort((a, b) => a - b);
        } else if (config.sortMode === 'desc') {
          finalResults.sort((a, b) => b - a);
        }

        setDisplayNumbers(finalResults);
        setIsRolling(false);
        if (!mute) playSuccess();

        // Pass to parent
        const titleText = `Range [${minVal} to ${maxVal}]`;
        const sum = finalResults.reduce((acc, curr) => acc + curr, 0);
        const avg = finalResults.length > 0 ? (sum / finalResults.length).toFixed(1) : '0';
        const summaryText = `Generated ${countVal} number${countVal > 1 ? 's' : ''}. Sum: ${sum} | Avg: ${avg}`;
        
        onGenerate(finalResults, titleText, summaryText);
      }
    };

    rollTick();
  };

  return (
    <div className="space-y-6">
      {/* Configuration Header */}
      <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
        <Sliders className="w-5 h-5 text-indigo-600" />
        <h3 className="text-md font-semibold text-slate-800 font-display">Range Configuration</h3>
      </div>

      {/* Preset Pills */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-slate-500">Quick Presets</label>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              onClick={() => applyPreset(preset)}
              disabled={isRolling}
              className="px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 border border-transparent hover:border-indigo-200 rounded-full transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="min-input" className="block text-xs font-medium text-slate-500 mb-1.5">Minimum Value</label>
          <div className="relative">
            <input
              id="min-input"
              type="number"
              value={config.min}
              disabled={isRolling}
              onChange={(e) => setConfig({ ...config, min: parseInt(e.target.value, 10) || 0 })}
              className="w-full px-3 py-2 bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-slate-800 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm font-mono"
            />
          </div>
        </div>

        <div>
          <label htmlFor="max-input" className="block text-xs font-medium text-slate-500 mb-1.5">Maximum Value</label>
          <div className="relative">
            <input
              id="max-input"
              type="number"
              value={config.max}
              disabled={isRolling}
              onChange={(e) => setConfig({ ...config, max: parseInt(e.target.value, 10) || 0 })}
              className="w-full px-3 py-2 bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-slate-800 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm font-mono"
            />
          </div>
        </div>

        <div>
          <label htmlFor="count-input" className="block text-xs font-medium text-slate-500 mb-1.5">Quantity to Generate</label>
          <div className="relative">
            <input
              id="count-input"
              type="number"
              min="1"
              max="500"
              value={config.count}
              disabled={isRolling}
              onChange={(e) => setConfig({ ...config, count: Math.min(500, Math.max(1, parseInt(e.target.value, 10) || 1)) })}
              className="w-full px-3 py-2 bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-slate-800 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm font-mono"
            />
          </div>
        </div>
      </div>

      {/* Advanced Settings */}
      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
        <div className="flex flex-wrap items-center gap-6">
          {/* Allow Duplicates Toggle */}
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <div className="relative">
              <input
                type="checkbox"
                checked={config.allowDuplicates}
                disabled={isRolling}
                onChange={(e) => {
                  if (!mute) playClick();
                  setConfig({ ...config, allowDuplicates: e.target.checked });
                }}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
            </div>
            <span className="text-xs font-medium text-slate-600">Allow Duplicates</span>
          </label>

          {/* Sort Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Sort:</span>
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
              {(['none', 'asc', 'desc'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  disabled={isRolling}
                  onClick={() => {
                    if (!mute) playClick();
                    setConfig({ ...config, sortMode: mode });
                  }}
                  className={`px-2 py-1 text-2xs font-medium capitalize rounded-md transition-all ${
                    config.sortMode === mode
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  {mode === 'none' ? 'None' : mode === 'asc' ? 'Ascending' : 'Descending'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Exclusions Input */}
        <div>
          <div className="flex items-center gap-1 mb-1.5">
            <label htmlFor="exclusions-input" className="text-xs font-medium text-slate-600">Exclude Numbers</label>
            <div className="group relative">
              <Info className="w-3.5 h-3.5 text-slate-400 cursor-pointer" />
              <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 w-48 p-2 bg-slate-800 text-white text-3xs rounded-md shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-10">
                Separate numbers by spaces or commas to prevent them from being generated.
              </div>
            </div>
          </div>
          <input
            id="exclusions-input"
            type="text"
            placeholder="e.g. 7, 13, 44"
            value={config.exclusions}
            disabled={isRolling}
            onChange={(e) => setConfig({ ...config, exclusions: e.target.value })}
            className="w-full px-3 py-2 bg-white text-slate-800 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-xs font-mono"
          />
        </div>
      </div>

      {/* Error Alert */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="p-3 bg-red-50 border border-red-200 text-red-600 text-xs rounded-xl flex items-start gap-2"
          >
            <span className="font-semibold text-red-700">Error:</span>
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Generate Trigger Button */}
      <button
        onClick={handleGenerate}
        disabled={isRolling}
        className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-2 disabled:bg-indigo-400 disabled:cursor-not-allowed group cursor-pointer"
      >
        {isRolling ? (
          <>
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Shuffling Pool...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4 group-hover:animate-bounce" />
            <span>Generate Random Numbers</span>
          </>
        )}
      </button>

      {/* Main Shuffling Showcase / Output Display */}
      {displayNumbers.length > 0 && (
        <div className="mt-6 p-6 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col items-center justify-center">
          <label className="text-2xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
            {isRolling ? 'Generating Live...' : 'Current Output'}
          </label>
          <div className="flex flex-wrap justify-center gap-2 max-h-48 overflow-y-auto p-1 w-full">
            <AnimatePresence mode="popLayout">
              {displayNumbers.map((num, idx) => (
                <motion.div
                  key={`${idx}-${num}`}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                  className={`min-w-12 h-12 px-3 flex items-center justify-center font-display font-bold text-lg rounded-xl border transition-all ${
                    isRolling
                      ? 'bg-amber-50 text-amber-600 border-amber-200'
                      : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  }`}
                >
                  {num}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
