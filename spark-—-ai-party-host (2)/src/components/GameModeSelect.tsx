import { motion } from 'motion/react';
import { GameMode } from '../types';
import { Play } from 'lucide-react';

interface GameModeSelectProps {
  onSelectMode: (mode: GameMode) => void;
  onBack: () => void;
  onNewGame: () => void;
  onOpenHighlights?: () => void;
  highlightsCount?: number;
}

interface ModeTemplate {
  key: GameMode;
  name: string;
  emoji: string;
  description: string;
  accentColor: string;
  shadowClass: string;
  accentBarClass: string;
}

const MODES: ModeTemplate[] = [
  { key: 'oracle', name: 'AI Oracle', emoji: '🔮', description: 'AI reads the room and assigns you a cyber fate or witty dare', accentColor: '#9B5DE5', shadowClass: 'shadow-[0_0_24px_rgba(155,93,229,0.25)] hover:shadow-[0_0_35px_rgba(155,93,229,0.45)]', accentBarClass: 'from-[#9B5DE5] via-[#a370e8] to-[#9B5DE5]' },
  { key: 'would-you-rather', name: 'Would You Rather', emoji: '⚖️', description: 'Pick an agonizing side. Defend your dynamic choice to the squad', accentColor: '#F15BB5', shadowClass: 'shadow-[0_0_24px_rgba(241,91,181,0.25)] hover:shadow-[0_0_35px_rgba(241,91,181,0.45)]', accentBarClass: 'from-[#F15BB5] via-[#f77bc7] to-[#F15BB5]' },
  { key: 'dare', name: 'Dare or Dare', emoji: '🎯', description: "There's no soft escape routes here. Answer with physical or social action", accentColor: '#00F5D4', shadowClass: 'shadow-[0_0_24px_rgba(0,245,212,0.25)] hover:shadow-[0_0_35px_rgba(0,245,212,0.45)]', accentBarClass: 'from-[#00F5D4] via-[#46fbe4] to-[#00F5D4]' },
  { key: 'hot-seat', name: 'Hot Seat', emoji: '🏆', description: 'One player on central interrogations. Everyone grills. No escape', accentColor: '#FFE44D', shadowClass: 'shadow-[0_0_24px_rgba(255,228,77,0.18)] hover:shadow-[0_0_35px_rgba(255,228,77,0.35)]', accentBarClass: 'from-[#FFE44D] via-[#fff19a] to-[#FFE44D]' },
  { key: 'chaos', name: 'Random Chaos', emoji: '🎲', description: 'Absolute Mayhem. AI dictates extreme wildcard directives to the whole crew', accentColor: '#9B5DE5', shadowClass: 'shadow-[0_0_24px_rgba(241,91,181,0.2)] hover:shadow-[0_0_35px_rgba(0,245,212,0.3)]', accentBarClass: 'from-[#9B5DE5] via-[#F15BB5] to-[#00F5D4]' },
];

export default function GameModeSelect({ onSelectMode, onBack, onNewGame, onOpenHighlights, highlightsCount = 0 }: GameModeSelectProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} transition={{ duration: 0.3 }}
      className="flex flex-col items-center max-w-md mx-auto px-4 py-4 w-full"
      id="mode-select-screen"
    >
      <div className="w-full flex justify-between items-center mb-6">
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); onBack(); }}
          className="text-text-muted hover:text-white flex items-center gap-1.5 transition-colors font-semibold text-sm cursor-pointer py-1 px-2 rounded-lg active:scale-95"
        >
          ← Players
        </button>
        {onOpenHighlights ? (
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); onOpenHighlights(); }}
            className="text-xs font-sans font-medium text-cyan-glow hover:text-white bg-white/5 hover:bg-white/10 px-3 py-1.5 border border-white/8 rounded-full transition-all cursor-pointer flex items-center gap-1.5 select-none active:scale-95"
          >
            🎬 {highlightsCount > 0 ? `Reel (${highlightsCount})` : 'Reel'}
          </button>
        ) : (
          <span className="text-xs font-sans tracking-wider text-text-muted select-none uppercase">Select Mode</span>
        )}
      </div>

      <h2 className="text-2xl font-display font-bold text-white tracking-wide mr-auto mb-2 text-left">Pick Your Poison</h2>
      <p className="text-sm text-text-muted mr-auto text-left mb-6 leading-relaxed">Choose an AI hosting model. Each mode is customized with real-time generative cards.</p>

      <div className="w-full flex flex-col gap-4 overflow-y-auto max-h-[70vh] pr-1 pb-4">
        {MODES.map((mode, index) => (
          <motion.button
            key={mode.key}
            type="button"
            initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.08, duration: 0.25 }}
            whileHover={{ scale: 1.015 }} whileTap={{ scale: 0.97 }}
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onSelectMode(mode.key); }}
            style={{ borderColor: 'rgba(255,255,255,0.12)', textAlign: 'left', background: 'rgba(255,255,255,0.04)' }}
            className={`glass-panel card-noise relative overflow-hidden flex flex-col p-5 w-full transition-all duration-300 cursor-pointer group rounded-2xl border ${mode.shadowClass}`}
          >
            <div className={`absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r ${mode.accentBarClass} accent-bar-sweep`} />
            <div className="flex items-start gap-4 z-10">
              <span className="text-4xl select-none pt-1">{mode.emoji}</span>
              <div className="flex-1">
                <h3 className="font-display text-lg text-white font-semibold flex items-center justify-between">
                  {mode.name}
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-white/10 p-1.5 rounded-full">
                    <Play className="w-3.5 h-3.5 text-cyan-glow fill-cyan-glow" />
                  </span>
                </h3>
                <p className="font-sans text-xs text-text-muted mt-1 leading-relaxed pr-2">{mode.description}</p>
              </div>
            </div>
            <div className="mt-3.5 pt-3.5 border-t border-white/5 flex items-center justify-between text-[11px] font-sans text-text-muted opacity-85">
              <span>Vibe Level Active</span>
              <span className="text-white flex items-center gap-1 font-semibold">Tee up mode <span className="text-cyan-glow">→</span></span>
            </div>
          </motion.button>
        ))}
      </div>

      <div className="w-full mt-4 flex justify-center">
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); if (window.confirm('Start over? This will reset all players and scores.')) { onNewGame(); } }}
          style={{ color: '#555', fontSize: '12px' }}
          className="hover:text-white transition-colors cursor-pointer flex items-center gap-1 py-1 px-3 font-sans font-medium active:scale-95 rounded-lg"
        >
          🔄 New Game
        </button>
      </div>
    </motion.div>
  );
}
