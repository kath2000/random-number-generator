import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, HelpCircle, RefreshCw } from 'lucide-react';
import { playClick, playFlip, playSuccess } from '../utils/sound';

interface CoinFlipperProps {
  onGenerate: (results: string[], title: string, summary: string) => void;
  mute: boolean;
}

export default function CoinFlipperComponent({ onGenerate, mute }: CoinFlipperProps) {
  const [coinCount, setCoinCount] = useState(1);
  const [headsLabel, setHeadsLabel] = useState('Heads');
  const [tailsLabel, setTailsLabel] = useState('Tails');
  const [isFlipping, setIsFlipping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // States to hold flip outcomes
  const [activeFlips, setActiveFlips] = useState<'heads' | 'tails'[]>([]);
  const [stats, setStats] = useState<{ heads: number; tails: number } | null>(null);

  // Trigger Coin Flipping
  const handleFlip = () => {
    if (isFlipping) return;
    if (coinCount < 1 || coinCount > 100) {
      setError('You can flip between 1 and 100 coins at a time.');
      return;
    }

    if (!mute) playClick();
    setError(null);
    setIsFlipping(true);

    // Audio swoop
    if (!mute) playFlip();

    // Trigger spinning animation for 800ms
    setTimeout(() => {
      // Calculate definitive random coin outcomes
      const outcomes: ('heads' | 'tails')[] = [];
      let headsCount = 0;
      let tailsCount = 0;

      for (let i = 0; i < coinCount; i++) {
        const side = Math.random() < 0.5 ? 'heads' : 'tails';
        outcomes.push(side);
        if (side === 'heads') headsCount++;
        else tailsCount++;
      }

      setActiveFlips(outcomes);
      setStats({ heads: headsCount, tails: tailsCount });
      setIsFlipping(false);
      if (!mute) playSuccess();

      // Send outcome list (using the user's custom labels)
      const mappedResults = outcomes.map((side) => (side === 'heads' ? headsLabel : tailsLabel));
      const titleText = `Flipped ${coinCount} Coin${coinCount > 1 ? 's' : ''}`;
      const summaryText = `${headsLabel}: ${headsCount} (${((headsCount / coinCount) * 100).toFixed(0)}%) | ${tailsLabel}: ${tailsCount} (${((tailsCount / coinCount) * 100).toFixed(0)}%)`;

      onGenerate(mappedResults, titleText, summaryText);
    }, 900);
  };

  const total = stats ? stats.heads + stats.tails : 0;
  const headsPct = total > 0 ? Math.round((stats!.heads / total) * 100) : 0;
  const tailsPct = total > 0 ? Math.round((stats!.tails / total) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Configuration Header */}
      <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
        <HelpCircle className="w-5 h-5 text-indigo-600" />
        <h3 className="text-md font-semibold text-slate-800 font-display">Coin Flip Sandbox</h3>
      </div>

      {/* Basic Options */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
        <div>
          <label htmlFor="coin-count-input" className="block text-xs font-medium text-slate-500 mb-1.5">Number of Coins</label>
          <input
            id="coin-count-input"
            type="number"
            min="1"
            max="100"
            disabled={isFlipping}
            value={coinCount}
            onChange={(e) => setCoinCount(Math.min(100, Math.max(1, parseInt(e.target.value, 10) || 1)))}
            className="w-full px-3 py-2 bg-white text-slate-800 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm font-mono"
          />
        </div>

        <div>
          <label htmlFor="heads-label" className="block text-xs font-medium text-slate-500 mb-1.5">Heads Label</label>
          <input
            id="heads-label"
            type="text"
            maxLength={12}
            disabled={isFlipping}
            value={headsLabel}
            onChange={(e) => setHeadsLabel(e.target.value || 'Heads')}
            className="w-full px-3 py-2 bg-white text-slate-800 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
          />
        </div>

        <div>
          <label htmlFor="tails-label" className="block text-xs font-medium text-slate-500 mb-1.5">Tails Label</label>
          <input
            id="tails-label"
            type="text"
            maxLength={12}
            disabled={isFlipping}
            value={tailsLabel}
            onChange={(e) => setTailsLabel(e.target.value || 'Tails')}
            className="w-full px-3 py-2 bg-white text-slate-800 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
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
        onClick={handleFlip}
        disabled={isFlipping}
        className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-2 disabled:bg-indigo-400 disabled:cursor-not-allowed group cursor-pointer"
      >
        {isFlipping ? (
          <>
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Flipping Coins in Air...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4 group-hover:animate-bounce" />
            <span>Flip Coin{coinCount > 1 ? 's' : ''} ({coinCount})</span>
          </>
        )}
      </button>

      {/* Single Large Interactive Flip Showcase */}
      {coinCount === 1 && (
        <div className="flex flex-col items-center justify-center py-6 bg-slate-50 border border-slate-100 rounded-2xl">
          <motion.div
            style={{ perspective: 600 }}
            animate={
              isFlipping
                ? { rotateY: [0, 360, 720, 1080, 1440], y: [0, -100, 0] }
                : { rotateY: 0, y: 0 }
            }
            transition={{
              duration: 0.9,
              ease: 'easeInOut',
            }}
            className="w-24 h-24 cursor-pointer select-none relative"
            onClick={handleFlip}
          >
            {/* The Coin Graphic */}
            <div
              className={`w-full h-full rounded-full border-4 flex flex-col items-center justify-center font-display font-extrabold text-2xl shadow-md select-none transition-all duration-300 ${
                activeFlips[0] === 'tails'
                  ? 'bg-gradient-to-br from-slate-100 to-slate-300 text-slate-700 border-slate-400'
                  : 'bg-gradient-to-br from-amber-100 to-amber-300 text-amber-700 border-amber-400'
              }`}
            >
              <div className="w-20 h-20 rounded-full border border-dashed flex items-center justify-center select-none border-current">
                {activeFlips[0] === 'tails' ? 'T' : 'H'}
              </div>
            </div>
          </motion.div>
          <div className="mt-4 text-center">
            <span className="text-2xs font-semibold uppercase tracking-wider text-slate-400">
              {isFlipping ? 'In Midair...' : 'Single Flip Outcome'}
            </span>
            <div className="font-display font-bold text-lg text-slate-800 mt-0.5">
              {isFlipping ? '...' : activeFlips[0] === 'tails' ? tailsLabel : headsLabel}
            </div>
          </div>
        </div>
      )}

      {/* Multi Coin Outcomes Grid */}
      {coinCount > 1 && (activeFlips.length > 0 || isFlipping) && (
        <div className="p-6 bg-slate-50 border border-slate-100 rounded-2xl">
          <span className="text-2xs font-semibold uppercase tracking-wider text-slate-400 block mb-4">
            {isFlipping ? 'Flipping Live...' : '🪙 Flip Results Matrix'}
          </span>

          <div className="flex flex-wrap justify-center gap-3.5 max-h-48 overflow-y-auto p-1">
            <AnimatePresence mode="popLayout">
              {isFlipping
                ? Array.from({ length: coinCount }).map((_, idx) => (
                    <motion.div
                      key={`midair-${idx}`}
                      animate={{ rotateY: 360, scale: [1, 1.1, 1] }}
                      transition={{ repeat: Infinity, duration: 0.4 }}
                      className="w-11 h-11 rounded-full bg-slate-100 border-2 border-slate-300 text-slate-400 flex items-center justify-center font-bold text-xs"
                    >
                      ?
                    </motion.div>
                  ))
                : activeFlips.map((side, idx) => (
                    <motion.div
                      key={`${idx}-${side}`}
                      initial={{ scale: 0.5, y: 15, opacity: 0 }}
                      animate={{ scale: 1, y: 0, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 25, delay: idx * 0.015 }}
                      className={`w-11 h-11 rounded-full border-2 flex items-center justify-center font-display font-extrabold text-sm shadow-xs ${
                        side === 'tails'
                          ? 'bg-slate-50 border-slate-300 text-slate-600'
                          : 'bg-amber-50 border-amber-300 text-amber-700'
                      }`}
                    >
                      {side === 'tails' ? 'T' : 'H'}
                    </motion.div>
                  ))}
            </AnimatePresence>
          </div>

          {/* Quick Statistics Distribution Panel */}
          {stats && !isFlipping && (
            <div className="mt-5 pt-4 border-t border-slate-200/50 space-y-3">
              <span className="text-3xs font-bold text-slate-400 uppercase tracking-wider">
                Distribution analytics
              </span>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-2.5 bg-white border border-slate-100 rounded-xl">
                  <span className="text-3xs font-medium text-slate-400 block">{headsLabel}</span>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className="text-md font-bold text-amber-600 font-mono">{stats.heads}</span>
                    <span className="text-3xs text-slate-400">({headsPct}%)</span>
                  </div>
                </div>

                <div className="p-2.5 bg-white border border-slate-100 rounded-xl">
                  <span className="text-3xs font-medium text-slate-400 block">{tailsLabel}</span>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className="text-md font-bold text-slate-600 font-mono">{stats.tails}</span>
                    <span className="text-3xs text-slate-400">({tailsPct}%)</span>
                  </div>
                </div>
              </div>

              {/* Stacked bar visual representation */}
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden flex">
                <div style={{ width: `${headsPct}%` }} className="h-full bg-amber-400 transition-all duration-500" />
                <div style={{ width: `${tailsPct}%` }} className="h-full bg-slate-400 transition-all duration-500" />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
