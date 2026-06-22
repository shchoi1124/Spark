import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Star, Trash2, X, Award, Clock } from 'lucide-react';
import { HighlightEntry, GameMode } from '../types';

interface HighlightReelProps {
  highlights: HighlightEntry[];
  onToggleStar: (id: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onClose: () => void;
}

const MODE_THEMES: Record<GameMode, { title: string; color: string; badgeBg: string }> = {
  oracle: { title: 'AI Oracle', color: '#9B5DE5', badgeBg: 'rgba(155, 93, 229, 0.15)' },
  'would-you-rather': { title: 'Would You Rather', color: '#F15BB5', badgeBg: 'rgba(241, 91, 181, 0.15)' },
  dare: { title: 'Dare or Dare', color: '#00F5D4', badgeBg: 'rgba(0, 245, 212, 0.15)' },
  'hot-seat': { title: 'Hot Seat', color: '#FFE44D', badgeBg: 'rgba(255, 228, 77, 0.15)' },
  chaos: { title: 'Random Chaos', color: '#9B5DE5', badgeBg: 'rgba(155, 93, 229, 0.15)' },
};

export default function HighlightReel({
  highlights,
  onToggleStar,
  onDelete,
  onClearAll,
  onClose,
}: HighlightReelProps) {
  const [filterStarredOnly, setFilterStarredOnly] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Filter list
  const displayList = filterStarredOnly
    ? highlights.filter((h) => h.starred)
    : highlights;

  return (
    <div className="fixed inset-0 z-[1000] flex justify-end" id="highlight-reel-container">
      {/* Black backdrop overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.6 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black"
      />

      {/* Main Drawer Shell */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 240 }}
        className="relative w-full max-w-md h-full bg-[#130724] border-l border-white/10 flex flex-col justify-between shadow-[0_0_60px_rgba(0,0,0,0.8)] z-10"
      >
        {/* Drawer Header */}
        <div className="p-5 border-b border-white/8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl animate-pulse select-none leading-none">🎬</span>
            <div>
              <h3 className="text-lg font-display font-bold text-white tracking-wide leading-none select-none">
                Highlight Reel
              </h3>
              <p className="text-[10px] text-text-muted mt-1 leading-none select-none">
                Your memorable SPARK moments
              </p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-white transition-all cursor-pointer"
            id="btn-close-highlights"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filters and Counters */}
        <div className="px-5 py-3.5 bg-black/20 flex items-center justify-between border-b border-white/5 gap-3">
          <div className="flex gap-2">
            <button
              onClick={() => setFilterStarredOnly(false)}
              className={`px-3 py-1.5 rounded-full text-xs font-sans transition-all cursor-pointer font-medium ${
                !filterStarredOnly
                  ? 'bg-violet-glow text-white font-bold'
                  : 'bg-white/5 text-text-muted hover:bg-white/10'
              }`}
            >
              All ({highlights.length})
            </button>
            <button
              onClick={() => setFilterStarredOnly(true)}
              className={`px-3 py-1.5 rounded-full text-xs font-sans transition-all cursor-pointer font-medium flex items-center gap-1 ${
                filterStarredOnly
                  ? 'bg-amber-500 text-black font-bold shadow-[0_0_10px_rgba(245,158,11,0.4)]'
                  : 'bg-white/5 text-text-muted hover:bg-white/10'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${filterStarredOnly ? 'fill-black' : ''}`} />
              Favorites ({highlights.filter((h) => h.starred).length})
            </button>
          </div>

          {highlights.length > 0 && (
            <div>
              {!showClearConfirm ? (
                <button
                  onClick={() => setShowClearConfirm(true)}
                  className="text-[10px] uppercase tracking-wider font-semibold text-pink-glow hover:underline cursor-pointer"
                >
                  Clear Reel
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-white">Sure?</span>
                  <button
                    onClick={() => { onClearAll(); setShowClearConfirm(false); }}
                    className="text-[10px] font-bold text-pink-glow hover:underline cursor-pointer"
                  >
                    Yes, clear
                  </button>
                  <button
                    onClick={() => setShowClearConfirm(false)}
                    className="text-[10px] text-text-muted hover:underline cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Scrollable List container */}
        <div className="flex-1 overflow-y-auto p-5 no-scrollbar flex flex-col gap-4">
          <AnimatePresence initial={false}>
            {displayList.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex-grow flex flex-col items-center justify-center py-20 text-center gap-4 text-text-muted px-4"
              >
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                  <Award className="w-8 h-8 text-violet-glow/60" />
                </div>
                <div>
                  <h4 className="text-white text-sm font-bold font-sans">
                    {filterStarredOnly ? 'No starred moments yet' : 'Reel is empty'}
                  </h4>
                  <p className="text-xs text-text-muted mt-1 max-w-[240px] leading-relaxed mx-auto">
                    {filterStarredOnly 
                      ? "Star your favorite chaos cards during active play or inside the logs!"
                      : "Memories are automatically recorded when cards are presented. Start play to roll deep!"}
                  </p>
                </div>
              </motion.div>
            ) : (
              displayList.map((entry) => {
                const setting = MODE_THEMES[entry.mode] || { title: 'Game Mode', color: '#9B5DE5', badgeBg: 'rgba(155,93,229,0.1)' };
                const isExpanded = expandedId === entry.id;
                return (
                  <motion.div
                    key={entry.id}
                    layoutId={`reel-${entry.id}`}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                    className="p-4 bg-black/30 border border-white/8 rounded-2xl relative overflow-hidden group cursor-pointer"
                  >
                    {/* Mode Left-hand subtle accent line */}
                    <div 
                      className="absolute top-0 bottom-0 left-0 w-1" 
                      style={{ backgroundColor: setting.color }} 
                    />

                    {/* Metadata Header line */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-base select-none leading-none flex items-center justify-center">{entry.emoji}</span>
                        <span className="text-xs font-sans font-bold text-white tracking-tight leading-none flex items-center justify-center">
                          {entry.player?.name || 'Party Member'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span 
                          style={{
                            color: setting.color,
                            backgroundColor: setting.badgeBg,
                            borderColor: `${setting.color}25`
                          }}
                          className="text-[9px] uppercase font-sans font-semibold tracking-wider px-2 py-0.5 rounded-full border leading-none flex items-center justify-center"
                        >
                          {setting.title}
                        </span>
                        <span className="text-[10px] text-text-muted/70 font-sans font-medium flex items-center gap-0.5 leading-none">
                          <Clock className="w-3 h-3" /> {entry.timestamp}
                        </span>
                      </div>
                    </div>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <p className="text-sm font-sans text-slate-200 italic mt-2 leading-relaxed">
                            "{entry.content}"
                          </p>
                          {entry.forfeit && (
                            <div 
                              style={{ borderLeft: '2.5px solid #FFE44D', background: 'rgba(255,193,7,0.05)' }}
                              className="mt-2 p-2 rounded text-xs text-[#C9B8E8]/90 italic leading-relaxed"
                            >
                              ⚠️ {entry.forfeit}
                            </div>
                          )}
                          <div className="text-right mt-2">
                            <span className="text-[10px] text-text-muted select-none">▲ Collapse</span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {!isExpanded && (
                      <div className="text-[10px] text-[#555] mt-1 select-none">▼ Tap to expand</div>
                    )}

                    {/* Footer interactive actions */}
                    <div className="flex items-center justify-between border-t border-white/5 pt-2 mt-2 select-none">
                      <span className="text-[9px] text-[#8F81A5] uppercase font-sans tracking-widest leading-none">
                        Round {entry.round}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {/* Toggle star action */}
                        <button
                          onClick={(e) => { e.stopPropagation(); onToggleStar(entry.id); }}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            entry.starred 
                              ? 'bg-amber-500/15 text-amber-400 hover:bg-amber-500/25' 
                              : 'text-text-muted/60 hover:text-white hover:bg-white/5'
                          }`}
                          title={entry.starred ? 'Remove favorite' : 'Mark as favorite'}
                        >
                          <Star className={`w-3.5 h-3.5 ${entry.starred ? 'fill-amber-400' : ''}`} />
                        </button>

                        {/* Delete single highlight action */}
                        <button
                          onClick={(e) => { e.stopPropagation(); onDelete(entry.id); }}
                          className="p-1.5 text-text-muted/50 hover:text-pink-glow hover:bg-pink-glow/10 rounded-lg transition-colors cursor-pointer"
                          title="Delete from reel"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>

        {/* Top/Bottom drawer branding footer */}
        <div className="p-4 bg-black/40 text-center border-t border-white/5 text-[10px] text-[#8C7CAD] tracking-wider select-none font-sans flex items-center justify-center gap-1 font-medium">
          🎬 DYNAMIC REEL — TOTAL LOGGED: <b>{highlights.length}</b> ROUND(S)
        </div>
      </motion.div>
    </div>
  );
}
