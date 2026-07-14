import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sliders, List, Dices, HelpCircle, 
  Volume2, VolumeX, Sparkles, RefreshCw
} from 'lucide-react';

import { GeneratorMode, HistoryItem } from './types';
import { playClick, setMute, getMute } from './utils/sound';

import ClassicGeneratorComponent from './components/ClassicGeneratorComponent';
import ListShufflerComponent from './components/ListShufflerComponent';
import DiceRollerComponent from './components/DiceRollerComponent';
import CoinFlipperComponent from './components/CoinFlipperComponent';
import HistoryComponent from './components/HistoryComponent';

export default function App() {
  const [activeTab, setActiveTab] = useState<GeneratorMode>('classic');
  const [mute, setMuteState] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Load configuration and history from localStorage on mount
  useEffect(() => {
    try {
      const savedMute = localStorage.getItem('rng_sound_mute');
      if (savedMute !== null) {
        const isMuted = savedMute === 'true';
        setMuteState(isMuted);
        setMute(isMuted);
      }

      const savedTab = localStorage.getItem('rng_active_tab');
      if (savedTab) {
        setActiveTab(savedTab as GeneratorMode);
      }

      const savedHistory = localStorage.getItem('rng_history_log');
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch (e) {
      console.error('Failed to read from localStorage:', e);
    }
  }, []);

  // Save history helper
  const updateAndPersistHistory = (newHistory: HistoryItem[]) => {
    setHistory(newHistory);
    try {
      localStorage.setItem('rng_history_log', JSON.stringify(newHistory));
    } catch (e) {
      console.error('Failed to write to localStorage:', e);
    }
  };

  // Toggle sound mute
  const handleToggleMute = () => {
    const nextMute = !mute;
    setMuteState(nextMute);
    setMute(nextMute);
    if (!nextMute) {
      setTimeout(() => playClick(), 50);
    }
    try {
      localStorage.setItem('rng_sound_mute', String(nextMute));
    } catch (e) {
      console.error(e);
    }
  };

  // Handle tab switching
  const handleTabChange = (tab: GeneratorMode) => {
    if (!mute) playClick();
    setActiveTab(tab);
    try {
      localStorage.setItem('rng_active_tab', tab);
    } catch (e) {
      console.error(e);
    }
  };

  // Handle new generation entries
  const handleNewGeneration = (results: (number | string)[], title: string, summaryText: string) => {
    const newItem: HistoryItem = {
      id: Math.random().toString(36).substring(2, 11),
      timestamp: new Date().toISOString(),
      mode: activeTab,
      title,
      results,
      summaryText,
      isFavorite: false,
    };

    const nextHistory = [newItem, ...history].slice(0, 100); // Limit to latest 100 items for performance
    updateAndPersistHistory(nextHistory);
  };

  // Toggle favorite flag
  const handleToggleFavorite = (id: string) => {
    const nextHistory = history.map((item) => {
      if (item.id === id) {
        return { ...item, isFavorite: !item.isFavorite };
      }
      return item;
    });
    updateAndPersistHistory(nextHistory);
  };

  // Delete a history entry
  const handleDeleteHistoryItem = (id: string) => {
    const nextHistory = history.filter((item) => item.id !== id);
    updateAndPersistHistory(nextHistory);
  };

  // Clear full history
  const handleClearHistory = () => {
    updateAndPersistHistory([]);
  };

  return (
    <div id="app-root" className="min-h-screen bg-slate-50/70 text-slate-800 font-sans antialiased selection:bg-indigo-100 selection:text-indigo-900 pb-12">
      {/* Upper Brand Nav */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-slate-200/80 z-20 transition-all duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-xs">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-slate-900 font-display">
                Random Number Generator
              </h1>
              <p className="text-5xs font-semibold text-slate-400 uppercase tracking-widest mt-0.5">
                Polyhedral sandbox
              </p>
            </div>
          </div>

          {/* Controls Bar */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleMute}
              className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold ${
                mute
                  ? 'bg-slate-100 border-slate-200 text-slate-400'
                  : 'bg-indigo-50 border-indigo-100 text-indigo-600 hover:bg-indigo-100'
              }`}
              title={mute ? 'Unmute Sound FX' : 'Mute Sound FX'}
            >
              {mute ? (
                <>
                  <VolumeX className="w-4 h-4" />
                  <span className="hidden sm:inline">Muted</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 animate-bounce" />
                  <span className="hidden sm:inline">Sound On</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Block: Generator Workspace */}
          <section className="lg:col-span-7 xl:col-span-8 space-y-6">
            
            {/* Nav Cards */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-1.5 shadow-xs flex flex-wrap gap-1">
              <button
                onClick={() => handleTabChange('classic')}
                className={`flex-1 min-w-[100px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                  activeTab === 'classic'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Sliders className="w-4 h-4" />
                <span>Range Pool</span>
              </button>

              <button
                onClick={() => handleTabChange('list')}
                className={`flex-1 min-w-[100px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                  activeTab === 'list'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <List className="w-4 h-4" />
                <span>List Shuffler</span>
              </button>

              <button
                onClick={() => handleTabChange('dice')}
                className={`flex-1 min-w-[100px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                  activeTab === 'dice'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Dices className="w-4 h-4" />
                <span>Polyhedral Dice</span>
              </button>

              <button
                onClick={() => handleTabChange('coin')}
                className={`flex-1 min-w-[100px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                  activeTab === 'coin'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <HelpCircle className="w-4 h-4" />
                <span>Coin Flip</span>
              </button>
            </div>

            {/* Generator Canvas Frame */}
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xs relative overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.15, ease: 'easeInOut' }}
                >
                  {activeTab === 'classic' && (
                    <ClassicGeneratorComponent onGenerate={handleNewGeneration} mute={mute} />
                  )}
                  {activeTab === 'list' && (
                    <ListShufflerComponent onGenerate={handleNewGeneration} mute={mute} />
                  )}
                  {activeTab === 'dice' && (
                    <DiceRollerComponent onGenerate={handleNewGeneration} mute={mute} />
                  )}
                  {activeTab === 'coin' && (
                    <CoinFlipperComponent onGenerate={handleNewGeneration} mute={mute} />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </section>

          {/* Right Block: History Analytics List */}
          <aside className="lg:col-span-5 xl:col-span-4 bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs">
            <HistoryComponent
              history={history}
              onToggleFavorite={handleToggleFavorite}
              onDelete={handleDeleteHistoryItem}
              onClearAll={handleClearHistory}
              mute={mute}
            />
          </aside>

        </div>
      </main>
    </div>
  );
}
