import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HistoryItem } from '../types';
import { 
  History, Trash2, Star, Copy, Check, Download, 
  BarChart4, ArrowUpRight, ArrowDownLeft, Hash
} from 'lucide-react';
import { playClick, playTrash } from '../utils/sound';

interface HistoryComponentProps {
  history: HistoryItem[];
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  mute: boolean;
}

export default function HistoryComponent({ 
  history, 
  onToggleFavorite, 
  onDelete, 
  onClearAll,
  mute 
}: HistoryComponentProps) {
  const [filter, setFilter] = useState<'all' | 'favorites'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Copy items to clipboard
  const copyToClipboard = (item: HistoryItem) => {
    const text = item.results.join(', ');
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  // Export history to CSV
  const exportToCSV = () => {
    if (history.length === 0) return;
    if (!mute) playClick();

    const headers = ['ID', 'Timestamp', 'Mode', 'Title', 'Results', 'Summary'];
    const rows = history.map(item => [
      item.id,
      item.timestamp,
      item.mode,
      `"${item.title.replace(/"/g, '""')}"`,
      `"${item.results.join(', ')}"`,
      `"${item.summaryText.replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers, ...rows].map(e => e.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'rng_generation_history.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export history to JSON
  const exportToJSON = () => {
    if (history.length === 0) return;
    if (!mute) playClick();

    const blob = new Blob([JSON.stringify(history, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'rng_generation_history.json');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter history
  const filteredHistory = history.filter(item => {
    if (filter === 'favorites') return !!item.isFavorite;
    return true;
  });

  // Analytics calculations
  const allNumbers = history
    .filter(item => item.mode === 'classic' || item.mode === 'dice')
    .flatMap(item => item.results)
    .map(x => Number(x))
    .filter(x => !isNaN(x));

  const totalRuns = history.length;
  const maxGeneratedNum = allNumbers.length > 0 ? Math.max(...allNumbers) : '-';
  const minGeneratedNum = allNumbers.length > 0 ? Math.min(...allNumbers) : '-';

  // Count by mode
  const modeCounts = history.reduce((acc, item) => {
    acc[item.mode] = (acc[item.mode] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const totalModeRuns = Object.values(modeCounts).reduce((a, b) => a + b, 0) || 1;

  const handleClearAll = () => {
    if (!mute) playTrash();
    onClearAll();
  };

  return (
    <div className="space-y-6">
      {/* Analytics Panel */}
      {totalRuns > 0 && (
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-200/50">
            <BarChart4 className="w-4.5 h-4.5 text-indigo-600" />
            <h4 className="text-xs font-semibold text-slate-800 font-display">Session Statistics</h4>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="p-3 bg-white border border-slate-100 rounded-xl">
              <span className="text-4xs font-bold text-slate-400 uppercase tracking-wider block">Total Rolls</span>
              <span className="text-lg font-black text-slate-800 font-mono mt-0.5 block">{totalRuns}</span>
            </div>

            <div className="p-3 bg-white border border-slate-100 rounded-xl">
              <span className="text-4xs font-bold text-slate-400 uppercase tracking-wider block flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3 text-emerald-500" /> Max Value
              </span>
              <span className="text-lg font-black text-slate-800 font-mono mt-0.5 block">{maxGeneratedNum}</span>
            </div>

            <div className="p-3 bg-white border border-slate-100 rounded-xl">
              <span className="text-4xs font-bold text-slate-400 uppercase tracking-wider block flex items-center gap-1">
                <ArrowDownLeft className="w-3 h-3 text-amber-500" /> Min Value
              </span>
              <span className="text-lg font-black text-slate-800 font-mono mt-0.5 block">{minGeneratedNum}</span>
            </div>
          </div>

          {/* Mode split percentages */}
          <div className="space-y-1.5">
            <span className="text-4xs font-bold text-slate-400 uppercase tracking-wider block">Usage by Generator Mode</span>
            <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden flex">
              <div 
                style={{ width: `${((modeCounts['classic'] || 0) / totalModeRuns) * 100}%` }} 
                className="h-full bg-indigo-500 transition-all" 
                title="Classic Range"
              />
              <div 
                style={{ width: `${((modeCounts['list'] || 0) / totalModeRuns) * 100}%` }} 
                className="h-full bg-teal-500 transition-all" 
                title="List Shuffler"
              />
              <div 
                style={{ width: `${((modeCounts['dice'] || 0) / totalModeRuns) * 100}%` }} 
                className="h-full bg-amber-500 transition-all" 
                title="Dice Roller"
              />
              <div 
                style={{ width: `${((modeCounts['coin'] || 0) / totalModeRuns) * 100}%` }} 
                className="h-full bg-cyan-500 transition-all" 
                title="Coin Flipper"
              />
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-4xs text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full" /> Classic ({Math.round(((modeCounts['classic'] || 0) / totalModeRuns) * 100)}%)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-teal-500 rounded-full" /> Lists ({Math.round(((modeCounts['list'] || 0) / totalModeRuns) * 100)}%)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" /> Dice ({Math.round(((modeCounts['dice'] || 0) / totalModeRuns) * 100)}%)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full" /> Coins ({Math.round(((modeCounts['coin'] || 0) / totalModeRuns) * 100)}%)
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Main Header with Filter Toggles */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <History className="w-4.5 h-4.5 text-slate-500" />
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-display">Generation History</h3>
          </div>

          <div className="flex items-center gap-1.5">
            {totalRuns > 0 && (
              <div className="flex items-center gap-1">
                <button
                  onClick={exportToCSV}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                  title="Export as CSV"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleClearAll}
                  className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                  title="Clear All History"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Tab Filters */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <div className="inline-flex gap-1.5">
            <button
              onClick={() => { if (!mute) playClick(); setFilter('all'); }}
              className={`px-3 py-1 text-xs font-medium rounded-lg transition-all cursor-pointer ${
                filter === 'all'
                  ? 'bg-slate-100 text-slate-800 font-semibold'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              All Runs
            </button>
            <button
              onClick={() => { if (!mute) playClick(); setFilter('favorites'); }}
              className={`px-3 py-1 text-xs font-medium rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                filter === 'favorites'
                  ? 'bg-slate-100 text-slate-800 font-semibold'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
              <span>Saved Runs</span>
            </button>
          </div>
          <span className="text-4xs font-mono text-slate-400">
            {filteredHistory.length} entry{filteredHistory.length !== 1 ? 'ies' : ''}
          </span>
        </div>
      </div>

      {/* History Items list */}
      <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
        <AnimatePresence mode="popLayout">
          {filteredHistory.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-12 text-center text-slate-400 flex flex-col items-center justify-center gap-2"
            >
              <History className="w-8 h-8 opacity-30 stroke-1" />
              <p className="text-xs font-medium">No records found</p>
              <p className="text-4xs text-slate-400 max-w-40 leading-normal">
                {filter === 'favorites' ? 'Flag outputs as favorite to keep them listed here' : 'Generated logs will appear here during this session'}
              </p>
            </motion.div>
          ) : (
            filteredHistory.map((item) => (
              <motion.div
                key={item.id}
                layoutId={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="p-3.5 bg-white border border-slate-200/80 hover:border-slate-300 rounded-xl hover:shadow-xs transition-all space-y-2 group"
              >
                {/* Header info */}
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${
                        item.mode === 'classic' ? 'bg-indigo-500' :
                        item.mode === 'list' ? 'bg-teal-500' :
                        item.mode === 'dice' ? 'bg-amber-500' : 'bg-cyan-500'
                      }`} />
                      <span className="text-xs font-semibold text-slate-700 font-display">
                        {item.title}
                      </span>
                    </div>
                    <span className="text-4xs font-mono text-slate-400">
                      {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>

                  {/* Actions (favorite, copy, delete) */}
                  <div className="flex items-center gap-0.5 opacity-60 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => { if (!mute) playClick(); onToggleFavorite(item.id); }}
                      className="p-1 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                    >
                      <Star className={`w-3.5 h-3.5 ${item.isFavorite ? 'text-amber-500 fill-amber-500' : 'text-slate-400'}`} />
                    </button>
                    <button
                      onClick={() => copyToClipboard(item)}
                      className="p-1 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                      title="Copy results"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600 animate-bounce" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600" />
                      )}
                    </button>
                    <button
                      onClick={() => { if (!mute) playClick(); onDelete(item.id); }}
                      className="p-1 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                      title="Delete log"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-slate-400 hover:text-red-500" />
                    </button>
                  </div>
                </div>

                {/* Inline Results Preview */}
                <div className="flex flex-wrap gap-1.5 py-1 max-h-24 overflow-y-auto">
                  {item.results.map((res, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 bg-slate-50 border border-slate-100 text-slate-700 rounded-lg text-xs font-semibold font-mono"
                    >
                      {res}
                    </span>
                  ))}
                </div>

                {/* Meta details text */}
                <p className="text-4xs text-slate-400 italic">
                  {item.summaryText}
                </p>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
