import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, List, FileText, RefreshCw, Trophy } from 'lucide-react';
import { playClick, playRollTick, playSuccess } from '../utils/sound';

interface ListShufflerProps {
  onGenerate: (results: string[], title: string, summary: string) => void;
  mute: boolean;
}

const LIST_PRESETS = [
  {
    label: '🍽️ Food Decider',
    content: 'Pizza\nSushi\nTacos\nBurgers\nThai Curry\nItalian Pasta\nSalad',
  },
  {
    label: '🔮 Magic 8-Ball',
    content: 'Yes, absolutely!\nNo, definitely not.\nAsk again later.\nHighly likely.\nConcentrate and ask again.\nMy sources say no.',
  },
  {
    label: '👥 Name Picker',
    content: 'Alex\nSarah\nMichael\nEmily\nDavid\nJessica\nJames\nChloe',
  },
  {
    label: '🎲 Priorities',
    content: 'High priority task 🔴\nMedium priority task 🟡\nLow priority task 🟢',
  },
];

export default function ListShufflerComponent({ onGenerate, mute }: ListShufflerProps) {
  const [rawText, setRawText] = useState('');
  const [mode, setMode] = useState<'shuffle' | 'pick'>('shuffle');
  const [pickCount, setPickCount] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  
  // Shuffling states
  const [currentShowcase, setCurrentShowcase] = useState<string[]>([]);
  const [finalOutput, setFinalOutput] = useState<{
    results: string[];
    isPickMode: boolean;
  } | null>(null);

  const applyPreset = (presetContent: string) => {
    if (!mute) playClick();
    setRawText(presetContent.trim());
    setError(null);
    setFinalOutput(null);
  };

  const handleAction = () => {
    if (isRolling) return;
    if (!mute) playClick();

    // Parse items (split by lines, remove empty lines)
    const items = rawText
      .split('\n')
      .map((x) => x.trim())
      .filter((x) => x.length > 0);

    if (items.length < 2) {
      setError('Please enter at least 2 items (one per line) to shuffle or draw.');
      return;
    }

    if (mode === 'pick' && (pickCount < 1 || pickCount > items.length)) {
      setError(`Draw count must be between 1 and the total number of items (${items.length}).`);
      return;
    }

    setError(null);
    setIsRolling(true);
    setFinalOutput(null);

    // Dynamic shuffling visual sequence
    let ticks = 0;
    const maxTicks = 12;
    const delayTimes = [45, 45, 55, 55, 65, 75, 95, 115, 145, 185, 235, 300];

    const rollTick = () => {
      if (ticks < maxTicks) {
        if (!mute) playRollTick();

        // Scramble items randomly for current showcase
        const scrambled = [...items].sort(() => Math.random() - 0.5);
        if (mode === 'pick') {
          // just show a subset scramble
          setCurrentShowcase(scrambled.slice(0, pickCount));
        } else {
          setCurrentShowcase(scrambled);
        }

        ticks++;
        setTimeout(rollTick, delayTimes[ticks - 1]);
      } else {
        // Complete the operation authoritatively
        const shuffledList = [...items].sort(() => Math.random() - 0.5);
        let finalSelection: string[] = [];

        if (mode === 'pick') {
          finalSelection = shuffledList.slice(0, pickCount);
          setFinalOutput({
            results: finalSelection,
            isPickMode: true,
          });
        } else {
          finalSelection = shuffledList;
          setFinalOutput({
            results: finalSelection,
            isPickMode: false,
          });
        }

        setIsRolling(false);
        if (!mute) playSuccess();

        // Pass to history
        const titleText = mode === 'shuffle' ? 'Shuffled Custom List' : `Picked ${pickCount} Winner(s)`;
        const summaryText = mode === 'shuffle' 
          ? `Shuffled ${shuffledList.length} items.` 
          : `Selected ${pickCount} item${pickCount > 1 ? 's' : ''} from a pool of ${items.length}.`;
        
        onGenerate(finalSelection, titleText, summaryText);
      }
    };

    rollTick();
  };

  return (
    <div className="space-y-6">
      {/* Configuration Header */}
      <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
        <List className="w-5 h-5 text-indigo-600" />
        <h3 className="text-md font-semibold text-slate-800 font-display">List Input &amp; Action</h3>
      </div>

      {/* Quick presets */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-slate-500">Quick List Templates</label>
        <div className="flex flex-wrap gap-2">
          {LIST_PRESETS.map((preset) => (
            <button
              key={preset.label}
              disabled={isRolling}
              onClick={() => applyPreset(preset.content)}
              className="px-3 py-1 text-xs bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 border border-transparent hover:border-indigo-200 rounded-full font-medium text-slate-600 transition-all cursor-pointer disabled:opacity-50"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Textarea */}
      <div>
        <label htmlFor="list-textarea" className="block text-xs font-medium text-slate-500 mb-1.5">
          Enter items (One item per line)
        </label>
        <textarea
          id="list-textarea"
          rows={6}
          disabled={isRolling}
          placeholder="Enter choices here...&#10;Option A&#10;Option B&#10;Option C"
          value={rawText}
          onChange={(e) => {
            setRawText(e.target.value);
            if (error) setError(null);
          }}
          className="w-full px-3 py-2.5 bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-slate-800 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm font-sans placeholder-slate-400"
        />
      </div>

      {/* Segmented Mode & Configuration Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Action Mode</label>
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 w-full">
            <button
              type="button"
              disabled={isRolling}
              onClick={() => {
                if (!mute) playClick();
                setMode('shuffle');
                setError(null);
              }}
              className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer ${
                mode === 'shuffle'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              Shuffle Entire List
            </button>
            <button
              type="button"
              disabled={isRolling}
              onClick={() => {
                if (!mute) playClick();
                setMode('pick');
                setError(null);
              }}
              className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer ${
                mode === 'pick'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              Draw Random Item(s)
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="pick-count-input" className="block text-xs font-medium text-slate-500 mb-1.5">
            Quantity to Draw
          </label>
          <input
            id="pick-count-input"
            type="number"
            min="1"
            disabled={isRolling || mode === 'shuffle'}
            value={mode === 'shuffle' ? '' : pickCount}
            onChange={(e) => setPickCount(Math.max(1, parseInt(e.target.value, 10) || 1))}
            placeholder={mode === 'shuffle' ? 'N/A' : '1'}
            className="w-full px-3 py-2 bg-white text-slate-800 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm font-mono disabled:opacity-50 disabled:bg-slate-100 disabled:text-slate-400"
          />
        </div>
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

      {/* Action Trigger Button */}
      <button
        onClick={handleAction}
        disabled={isRolling}
        className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-2 disabled:bg-indigo-400 disabled:cursor-not-allowed group cursor-pointer"
      >
        {isRolling ? (
          <>
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Randomizing Choices...</span>
          </>
        ) : (
          <>
            {mode === 'shuffle' ? (
              <>
                <RefreshCw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
                <span>Shuffle Complete List</span>
              </>
            ) : (
              <>
                <Trophy className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span>Pick Winner(s)</span>
              </>
            )}
          </>
        )}
      </button>

      {/* Animated Live Roll Showcase */}
      {isRolling && currentShowcase.length > 0 && (
        <div className="mt-6 p-6 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col items-center justify-center">
          <label className="text-2xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
            Drawing Live...
          </label>
          <div className="flex flex-wrap justify-center gap-2 w-full">
            {currentShowcase.map((item, idx) => (
              <motion.div
                key={`${idx}-${item}`}
                className="px-4 py-2 bg-amber-50 text-amber-700 border border-amber-200 font-medium text-sm rounded-xl"
                initial={{ scale: 0.95 }}
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ repeat: Infinity, duration: 0.3 }}
              >
                {item}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Output Display */}
      {!isRolling && finalOutput && (
        <div className="mt-6 p-6 bg-slate-50 border border-slate-100 rounded-2xl">
          <div className="flex items-center justify-between mb-4 border-b border-slate-200/50 pb-2">
            <span className="text-2xs font-semibold uppercase tracking-wider text-slate-400">
              {finalOutput.isPickMode ? '🏆 Winner Selected' : '🔀 Shuffled Sequence'}
            </span>
            <span className="text-2xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
              {finalOutput.results.length} item{finalOutput.results.length > 1 ? 's' : ''}
            </span>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            <AnimatePresence mode="popLayout">
              {finalOutput.results.map((item, index) => (
                <motion.div
                  key={`${index}-${item}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className={`flex items-center gap-3 p-3 rounded-xl border ${
                    finalOutput.isPickMode
                      ? 'bg-amber-50/50 border-amber-100 text-slate-800'
                      : 'bg-white border-slate-100 text-slate-700'
                  }`}
                >
                  <span className={`w-6 h-6 flex items-center justify-center rounded-lg text-2xs font-bold ${
                    finalOutput.isPickMode
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}>
                    {index + 1}
                  </span>
                  <span className="font-medium text-sm break-all">{item}</span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
