import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Dices, RefreshCw, Plus, Minus, Trash2 } from 'lucide-react';
import { DiceType, DiceGroup } from '../types';
import { playClick, playRollTick, playSuccess } from '../utils/sound';

interface DiceRollerProps {
  onGenerate: (results: number[], title: string, summary: string) => void;
  mute: boolean;
}

const DICE_SPECS: { type: DiceType; label: string; color: string; hoverColor: string; activeColor: string }[] = [
  { type: 4, label: 'D4 (Tetrahedron)', color: 'bg-red-50/75 border-red-200 text-red-700', hoverColor: 'hover:bg-red-50', activeColor: 'bg-red-100 text-red-800' },
  { type: 6, label: 'D6 (Cube)', color: 'bg-amber-50/75 border-amber-200 text-amber-700', hoverColor: 'hover:bg-amber-50', activeColor: 'bg-amber-100 text-amber-800' },
  { type: 8, label: 'D8 (Octahedron)', color: 'bg-emerald-50/75 border-emerald-200 text-emerald-700', hoverColor: 'hover:bg-emerald-50', activeColor: 'bg-emerald-100 text-emerald-800' },
  { type: 10, label: 'D10 (Decahedron)', color: 'bg-cyan-50/75 border-cyan-200 text-cyan-700', hoverColor: 'hover:bg-cyan-50', activeColor: 'bg-cyan-100 text-cyan-800' },
  { type: 12, label: 'D12 (Dodecahedron)', color: 'bg-indigo-50/75 border-indigo-200 text-indigo-700', hoverColor: 'hover:bg-indigo-50', activeColor: 'bg-indigo-100 text-indigo-800' },
  { type: 20, label: 'D20 (Icosahedron)', color: 'bg-fuchsia-50/75 border-fuchsia-200 text-fuchsia-700', hoverColor: 'hover:bg-fuchsia-50', activeColor: 'bg-fuchsia-100 text-fuchsia-800' },
  { type: 100, label: 'D100 (Percentile)', color: 'bg-slate-100/75 border-slate-200 text-slate-700', hoverColor: 'hover:bg-slate-50', activeColor: 'bg-slate-200 text-slate-800' },
];

const DICE_PRESETS = [
  { label: '🎲 Single D6', setup: [{ type: 6, count: 1 }] },
  { label: '🎲 Yahtzee (5x D6)', setup: [{ type: 6, count: 5 }] },
  { label: '⚔️ D&D Attack (1x D20)', setup: [{ type: 20, count: 1 }] },
  { label: '🧙 Spell Cast (4x D8)', setup: [{ type: 8, count: 4 }] },
  { label: '📊 Percentile (1x D100)', setup: [{ type: 100, count: 1 }] },
];

export default function DiceRollerComponent({ onGenerate, mute }: DiceRollerProps) {
  // Key state: array storing count of each dice type
  const [diceCounts, setDiceCounts] = useState<Record<DiceType, number>>({
    4: 0,
    6: 1, // default to one D6
    8: 0,
    10: 0,
    12: 0,
    20: 0,
    100: 0,
  });

  const [isRolling, setIsRolling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // States to hold rolled values
  const [activeRolls, setActiveRolls] = useState<{ type: DiceType; value: number }[]>([]);

  const changeDiceCount = (type: DiceType, delta: number) => {
    if (isRolling) return;
    if (!mute) playClick();
    setDiceCounts((prev) => {
      const current = prev[type];
      const newVal = Math.max(0, Math.min(20, current + delta)); // Cap at 20 per dice type to keep UI clean
      return { ...prev, [type]: newVal };
    });
    setError(null);
  };

  const clearAllDice = () => {
    if (isRolling) return;
    if (!mute) playClick();
    setDiceCounts({
      4: 0,
      6: 0,
      8: 0,
      10: 0,
      12: 0,
      20: 0,
      100: 0,
    });
    setActiveRolls([]);
    setError(null);
  };

  const applyPreset = (setup: { type: number; count: number }[]) => {
    if (isRolling) return;
    if (!mute) playClick();

    const cleanSetup: Record<DiceType, number> = {
      4: 0,
      6: 0,
      8: 0,
      10: 0,
      12: 0,
      20: 0,
      100: 0,
    };

    setup.forEach((s) => {
      const t = s.type as DiceType;
      cleanSetup[t] = s.count;
    });

    setDiceCounts(cleanSetup);
    setActiveRolls([]);
    setError(null);
  };

  // Safe random generator
  const getDiceRoll = (type: DiceType): number => {
    return Math.floor(Math.random() * type) + 1;
  };

  const handleRoll = () => {
    if (isRolling) return;

    // Check if any dice is selected
    const totalSelectedDice = (Object.values(diceCounts) as number[]).reduce((acc, c) => acc + c, 0);
    if (totalSelectedDice === 0) {
      if (!mute) playClick();
      setError('Please add at least one die to roll!');
      return;
    }

    if (!mute) playClick();
    setError(null);
    setIsRolling(true);

    // Build lists of dice to roll
    const diceToRoll: DiceType[] = [];
    (Object.keys(diceCounts) as unknown as DiceType[]).forEach((key) => {
      const count = diceCounts[key];
      for (let i = 0; i < count; i++) {
        diceToRoll.push(key);
      }
    });

    // Animate the rolling
    let ticks = 0;
    const maxTicks = 12;
    const delayTimes = [40, 40, 50, 50, 60, 70, 90, 110, 140, 180, 230, 300];

    const rollTick = () => {
      if (ticks < maxTicks) {
        if (!mute) playRollTick();

        // Shuffling visuals
        const mockRolls = diceToRoll.map((type) => ({
          type,
          value: getDiceRoll(type),
        }));
        setActiveRolls(mockRolls);

        ticks++;
        setTimeout(rollTick, delayTimes[ticks - 1]);
      } else {
        // Authoritative Final Roll
        const finalRolls = diceToRoll.map((type) => ({
          type,
          value: getDiceRoll(type),
        }));

        setActiveRolls(finalRolls);
        setIsRolling(false);
        if (!mute) playSuccess();

        // Calculate sum
        const sumVal = finalRolls.reduce((acc, r) => acc + r.value, 0);
        const diceSummaryText = finalRolls
          .map((r) => `D${r.type}(${r.value})`)
          .join(', ');

        const resultsArray = finalRolls.map((r) => r.value);
        const titleText = `Rolled ${finalRolls.length} Dice`;
        const summaryText = `Total Sum: ${sumVal} | Rolls: [${diceSummaryText}]`;

        // Pass back to app (storing sum + details)
        onGenerate(resultsArray, titleText, summaryText);
      }
    };

    rollTick();
  };

  const totalDiceSelected = (Object.values(diceCounts) as number[]).reduce((acc, c) => acc + c, 0);
  const totalRollSum = activeRolls.reduce((acc, r) => acc + r.value, 0);

  return (
    <div className="space-y-6">
      {/* Configuration Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Dices className="w-5 h-5 text-indigo-600" />
          <h3 className="text-md font-semibold text-slate-800 font-display">Polyhedral Dice Sandbox</h3>
        </div>
        {totalDiceSelected > 0 && (
          <button
            onClick={clearAllDice}
            disabled={isRolling}
            className="text-xs font-semibold text-slate-400 hover:text-red-500 flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {/* Preset configurations */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-slate-500">Quick Game Sets</label>
        <div className="flex flex-wrap gap-2">
          {DICE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              disabled={isRolling}
              onClick={() => applyPreset(preset.setup)}
              className="px-2.5 py-1 text-xs bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 border border-transparent hover:border-indigo-200 rounded-full font-medium text-slate-600 transition-all cursor-pointer disabled:opacity-50"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Dice Selection Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {DICE_SPECS.map((dice) => {
          const count = diceCounts[dice.type];
          return (
            <div
              key={dice.type}
              className={`p-3 rounded-2xl border transition-all flex flex-col items-center justify-between ${
                count > 0 ? dice.activeColor + ' border-indigo-300' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <span className="text-xs font-bold font-display uppercase tracking-wider">
                D{dice.type}
              </span>
              
              {/* Central design element representing a die shape */}
              <div className="my-2.5 w-10 h-10 flex items-center justify-center font-bold text-sm bg-white rounded-lg shadow-2xs border border-slate-100 font-mono">
                {count > 0 ? `${count}x` : '0'}
              </div>

              {/* Adjust counter buttons */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={isRolling || count === 0}
                  onClick={() => changeDiceCount(dice.type, -1)}
                  className="p-1 text-slate-500 hover:text-red-500 hover:bg-white rounded-md disabled:opacity-30 cursor-pointer border border-transparent hover:border-slate-100 transition-all"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  disabled={isRolling || count >= 20}
                  onClick={() => changeDiceCount(dice.type, 1)}
                  className="p-1 text-slate-500 hover:text-indigo-600 hover:bg-white rounded-md disabled:opacity-30 cursor-pointer border border-transparent hover:border-slate-100 transition-all"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Error Output */}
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

      {/* Dice Roll Trigger */}
      <button
        onClick={handleRoll}
        disabled={isRolling}
        className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-2 disabled:bg-indigo-400 disabled:cursor-not-allowed group cursor-pointer"
      >
        {isRolling ? (
          <>
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Shaking Dice Cup...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4 group-hover:animate-bounce" />
            <span>Roll Selected Dice ({totalDiceSelected})</span>
          </>
        )}
      </button>

      {/* Output Showcase */}
      {activeRolls.length > 0 && (
        <div className="mt-6 p-6 bg-slate-50 border border-slate-100 rounded-2xl">
          <div className="flex items-center justify-between mb-4 border-b border-slate-200/50 pb-2.5">
            <span className="text-2xs font-semibold uppercase tracking-wider text-slate-400">
              {isRolling ? 'Rolling...' : '🎲 Final Sum of Rolls'}
            </span>
            <span className="font-display font-bold text-xl text-indigo-700">
              {totalRollSum}
            </span>
          </div>

          <div className="flex flex-wrap justify-center gap-3 max-h-48 overflow-y-auto p-1">
            <AnimatePresence mode="popLayout">
              {activeRolls.map((roll, idx) => {
                const spec = DICE_SPECS.find((s) => s.type === roll.type);
                return (
                  <motion.div
                    key={`${idx}-${roll.type}-${roll.value}`}
                    initial={{ scale: 0.8, rotate: -15, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20, delay: idx * 0.02 }}
                    className={`w-14 h-14 p-1.5 flex flex-col items-center justify-between rounded-xl border-2 font-display text-center relative shadow-2xs ${
                      isRolling ? 'bg-amber-50 text-amber-600 border-amber-300 animate-pulse' : (spec?.color || 'bg-slate-100 text-slate-800')
                    }`}
                  >
                    <span className="text-4xs font-semibold opacity-60 absolute top-1 uppercase">
                      D{roll.type}
                    </span>
                    <span className="text-md font-extrabold mt-2.5 font-mono">
                      {roll.value}
                    </span>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
