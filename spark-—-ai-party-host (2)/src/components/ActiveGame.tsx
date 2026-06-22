import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, SkipForward, Check, Share2, Star } from 'lucide-react';
import { Player, GameCard, GameMode, Vibe } from '../types';
import { playCelebrateSound, playMissionCardSound } from '../utils/soundEffects';

interface ActiveGameProps {
  mode: GameMode;
  players: Player[];
  activePlayerId: string;
  round: number;
  currentCard: GameCard | null;
  isLoading: boolean;
  vibe: Vibe;
  onBack: () => void;
  onDone: () => void;
  onSkip: () => void;
  onRegenerate: () => void;
  onShareCard: () => void;
  scores?: Record<string, number>;
  onOpenHighlights?: () => void;
  highlightsCount?: number;
  onToggleStarCurrent?: () => void;
  isStarred?: boolean;
  onToast?: (msg: string) => void;
  onWrapUp: () => void;
}

const MODE_DETAILS: Record<GameMode, { title: string; icon: string; color: string }> = {
  oracle: { title: 'AI Oracle', icon: '🔮', color: '#9B5DE5' },
  'would-you-rather': { title: 'Would You Rather', icon: '⚖️', color: '#F15BB5' },
  dare: { title: 'Dare or Dare', icon: '🎯', color: '#00F5D4' },
  'hot-seat': { title: 'Hot Seat', icon: '🏆', color: '#FFE44D' },
  chaos: { title: 'Random Chaos', icon: '🎲', color: '#9B5DE5' },
};

const THINKING_MESSAGES = [
  "Analyzing social dynamics...",
  "Cooking up some chaos...",
  "Consulting the oracle...",
  "Scanning camera rolls virtually...",
  "Calculating level of embarrassment...",
  "Re-routing awkward tension...",
  "Hacking the vibe frequency...",
  "Summoning the cyber host...",
  "Formulating the ultimate dilemma...",
  "Gathering dynamic tea...",
  "Generating screenshot-worthy material...",
  "Optimizing for maximum group laughter..."
];

export default function ActiveGame({
  mode,
  players,
  activePlayerId,
  round,
  currentCard,
  isLoading,
  vibe,
  onBack,
  onDone,
  onSkip,
  onRegenerate,
  onShareCard,
  scores,
  onOpenHighlights,
  highlightsCount = 0,
  onToggleStarCurrent,
  isStarred = false,
  onToast,
  onWrapUp,
}: ActiveGameProps) {
  const modeInfo = MODE_DETAILS[mode] || { title: 'AI Host', icon: '✨', color: '#9B5DE5' };
  const activePlayer = players.find((p) => p.id === activePlayerId) || players[0];

  // For choice tracking if cards contain options
  const [selectedChoiceIndex, setSelectedChoiceIndex] = useState<number | null>(null);
  const [thinkingMessage, setThinkingMessage] = useState<string>(THINKING_MESSAGES[0]);
  const [completeTapped, setCompleteTapped] = useState(false);

  const handleCompleteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (completeTapped) return;

    setCompleteTapped(true);

    try {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(60);
      }
    } catch (_) {}

    playCelebrateSound();

    setTimeout(() => {
      onDone();
      setCompleteTapped(false);
    }, 600);
  };

  // Force resets choices when active card changes
  useEffect(() => {
    setSelectedChoiceIndex(null);
  }, [currentCard]);

  // Play mission show sound when a card successfully loads/shows
  useEffect(() => {
    if (currentCard && !isLoading) {
      playMissionCardSound();
    }
  }, [currentCard, isLoading]);

  // Cycle thinking messages during loading
  useEffect(() => {
    if (isLoading) {
      const getRandomMsg = () => THINKING_MESSAGES[Math.floor(Math.random() * THINKING_MESSAGES.length)];
      setThinkingMessage(getRandomMsg());

      const interval = setInterval(() => {
        setThinkingMessage(getRandomMsg());
      }, 1400);

      return () => clearInterval(interval);
    }
  }, [isLoading]);

  // Auto scroll waiting players list to start when active player changes
  useEffect(() => {
    if (activePlayerId) {
      const timer = setTimeout(() => {
        const scroller = document.querySelector('.waiting-players-scroll');
        if (scroller) {
          scroller.scrollTo({ left: 0, behavior: 'smooth' });
        }
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [activePlayerId]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center max-w-md mx-auto px-4 py-4 w-full h-full relative"
      id="active-game-screen"
    >
      {/* Row 1: Top Bar Navigation (Height: 44px, padding: 0 16px) */}
      <div className="w-full flex justify-between items-center h-[44px] px-4 mb-4" id="top-bar-row1">
        {/* Left: Game Menu & Wrap Up */}
        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className="px-2.5 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs text-text-muted hover:text-white flex items-center gap-1 transition-all duration-200 font-semibold cursor-pointer whitespace-nowrap"
            id="btn-top-back"
          >
            ← Game Menu
          </button>

          <button
            type="button"
            onClick={(e) => { e.preventDefault(); onWrapUp(); }}
            className="px-2.5 py-1.5 bg-white/5 border border-white/10 rounded-xl text-xs text-text-muted hover:text-white flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap active:scale-95 animate-fade-in"
            id="btn-top-wrapup"
          >
            🎊 Wrap Up
          </button>
        </div>

        {/* Center: Mode (Max-width 140px, truncate, ellipsis) */}
        <div 
          style={{ maxWidth: '140px' }} 
          className="flex items-center gap-1.5 px-2.5 py-1 bg-white/5 border border-white/10 rounded-full min-w-0"
        >
          <span className="text-sm select-none flex-shrink-0 leading-none flex items-center justify-center">{modeInfo.icon}</span>
          <span className="text-xs font-sans font-bold text-white truncate leading-none flex items-center justify-center" style={{ color: modeInfo.color }}>
            {modeInfo.title}
          </span>
        </div>

        {/* Right: "🎬 Reel" button or dynamic spacer */}
        {onOpenHighlights ? (
          <button
            onClick={onOpenHighlights}
            className="px-2 py-1 bg-violet-glow/15 hover:bg-violet-glow/25 border border-violet-glow/25 rounded-lg text-[10px] text-cyan-glow hover:text-white flex items-center gap-1 transition-all duration-200 font-bold cursor-pointer whitespace-nowrap"
            title="Open Highlight Reel"
            id="btn-top-reel"
          >
            🎬 {highlightsCount > 0 ? `Reel (${highlightsCount})` : 'Reel'}
          </button>
        ) : (
          <div className="w-[80px]" />
        )}
      </div>

      {/* Row 2: Player Carousel (Active on left pinned, others circular on right scrollable) */}
      {(() => {
        const activeIdx = players.findIndex((p) => p.id === activePlayerId);
        const waitingPlayers: Player[] = [];
        if (activeIdx !== -1) {
          for (let i = 1; i < players.length; i++) {
            const idx = (activeIdx + i) % players.length;
            waitingPlayers.push(players[idx]);
          }
        } else {
          waitingPlayers.push(...players);
        }

        return (
          <div className="player-bar mb-5 w-full relative" id="row2-carousel-container">
            {/* Active player chip (leftmost, always, pinned, no truncate, no pts shown) */}
            <div
              key={activePlayer.id}
              style={{
                borderColor: activePlayer.color,
                backgroundColor: `${activePlayer.color}33`,
                '--pulse-color': `${activePlayer.color}99`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                verticalAlign: 'middle',
                lineHeight: '1',
              } as React.CSSProperties}
              className="active-chip-custom flex-shrink-0 gap-1.5 px-[18px] py-[10px] rounded-full border-2 text-[15px] font-bold text-white whitespace-nowrap"
              id={`player-chip-${activePlayer.id}`}
            >
              <span className="text-xl select-none leading-none flex items-center justify-center">{activePlayer.emoji}</span>
              <span className="font-sans leading-none flex items-center justify-center">{activePlayer.name}</span>
            </div>

            {/* Scrollable container with left/right fade edges */}
            <div className="relative flex-1 min-w-0" id="waiting-scroll-wrapper">
              {/* Left fade override */}
              <div 
                style={{
                  background: 'linear-gradient(to right, #08001A 0%, rgba(8, 0, 26, 0) 100%)',
                }} 
                className="absolute left-0 top-0 bottom-0 w-6 z-10 pointer-events-none"
              />
              
              {/* Right fade override */}
              <div 
                style={{
                  background: 'linear-gradient(to left, #08001A 0%, rgba(8, 0, 26, 0) 100%)',
                }} 
                className="absolute right-0 top-0 bottom-0 w-6 z-10 pointer-events-none"
              />

              {/* Waiting players scrollable container (hide scrollbar) */}
              <div className="waiting-players-scroll select-none">
                {waitingPlayers.map((p) => {
                  const truncated = p.name.length > 6 ? `${p.name.substring(0, 6)}…` : p.name;
                  return (
                    <div
                      key={p.id}
                      style={{
                        borderColor: 'rgba(255,255,255,0.15)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        verticalAlign: 'middle',
                        lineHeight: '1',
                      }}
                      className="flex-shrink-0 gap-1 px-3 py-1.75 rounded-full border bg-card-surf/25 font-medium opacity-50 text-xs text-text-muted select-none whitespace-nowrap scale-100"
                    >
                      <span className="text-sm select-none leading-none flex items-center justify-center">{p.emoji}</span>
                      <span className="font-sans leading-none flex items-center justify-center">{truncated}</span>
                    </div>
                  );
                })}

                {/* Round indicator pill at the far right */}
                <span className="flex-shrink-0 px-2.5 py-1 bg-white/5 border border-white/10 rounded-lg text-text-muted text-[10px] font-sans font-semibold uppercase tracking-wider select-none whitespace-nowrap">
                  R{round}
                </span>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Main Glassmorphic Card Area */}
      <div className="w-full flex-1 flex flex-col justify-center min-h-[360px] mb-6 relative">
        <AnimatePresence mode="wait">
          {isLoading ? (
            /* AI Loading State */
            <motion.div
              key="loader"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full glass-panel card-noise flex flex-col items-center justify-center p-8 text-center bg-[#180A2B]/85 border border-white/10 rounded-3xl min-h-[350px] shadow-[0_0_40px_rgba(155,93,229,0.15)]"
            >
              {/* Spinning Neon Loading arc */}
              <div className="relative w-16 h-16 mb-6">
                <div className="absolute inset-0 rounded-full border-4 border-white/5" />
                <div
                  className="absolute inset-0 rounded-full border-4 border-transparent border-t-pink-glow border-r-violet-glow animate-spin"
                  style={{ animationDuration: '0.8s' }}
                />
              </div>

              <h4 className="text-xl font-display font-bold text-cyan-glow tracking-wide transition-all duration-300 animate-pulse min-h-[56px] flex items-center justify-center">
                {thinkingMessage}
              </h4>
              <p className="text-xs text-text-muted mt-2 font-sans max-w-[220px]">
                Assembling {vibe} prompts on the {modeInfo.title} engine. No alcohol, purely fun.
              </p>
            </motion.div>
          ) : (
            /* Loaded Game Card */
            <motion.div
              key={currentCard ? currentCard.text : 'empty'}
              initial={{ rotateY: 90, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              exit={{ rotateY: -90, opacity: 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              style={{
                boxShadow: `0 0 32px ${modeInfo.color}25`,
              }}
              className="w-full glass-panel card-noise relative flex flex-col justify-between p-7 bg-[#1C0D33]/90 border border-white/12 rounded-3xl min-h-[350px] overflow-hidden"
              id="game-card-view"
            >
              {/* TOP COLOR-CODED ACCENT BAR */}
              <div
                style={{
                  background:
                    mode === 'chaos'
                      ? 'linear-gradient(90deg, #9B5DE5, #F15BB5, #00F5D4)'
                      : modeInfo.color,
                }}
                className="absolute top-0 left-0 right-0 h-[4px]"
              />

              {/* REGENERATE BUTTON top-right */}
              <button
                onClick={onRegenerate}
                className="absolute top-4 right-4 p-2.5 bg-white/5 border border-white/8 hover:bg-white/12 rounded-full transition-all text-text-muted hover:text-white cursor-pointer active:rotate-180 duration-300"
                title="Regenerate this card"
                id="btn-regen-card"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              {/* Card Meta Header */}
              <div className="flex items-center gap-2 select-none mb-4">
                <span className="text-2xl leading-none flex items-center justify-center">{currentCard?.vibeEmoji || '✨'}</span>
                <div>
                  <div
                    className="text-[10px] uppercase font-sans tracking-widest font-semibold"
                    style={{ color: modeInfo.color }}
                  >
                    FOR {activePlayer.name}
                  </div>
                </div>
              </div>

              {/* Central Card Text */}
              <div className="flex-1 flex flex-col justify-center my-4 pr-1">
                <h3 
                  style={{
                    fontSize: '19px',
                    lineHeight: 1.5,
                    overflow: 'visible',
                  }}
                  className="font-sans font-bold text-white"
                >
                  {currentCard?.text}
                </h3>

                {/* Subtext penalty or instructions styled exactly as requested in FIX 2 */}
                {currentCard?.subtext && (
                  <div
                    style={{
                      background: 'rgba(255, 193, 7, 0.08)',
                      borderLeft: '3px solid #FFE44D',
                      borderRadius: '10px',
                      padding: '10px 14px',
                      color: '#C9B8E8',
                      fontSize: '13px',
                      maxHeight: '105px',
                      overflowY: 'auto',
                    }}
                    className="font-sans italic mt-4 leading-relaxed flex items-start gap-2"
                  >
                    <span className="select-none text-sm leading-none">⚠️</span>
                    <span className="flex-1 whitespace-pre-line leading-relaxed">{currentCard.subtext}</span>
                  </div>
                )}

                {/* Choices interactive layout (Would You Rather / Dare or Dare) */}
                {currentCard?.choices && currentCard.choices.length === 2 && (
                  <div className="grid grid-cols-2 gap-3 mt-5">
                    {currentCard.choices.map((choice, idx) => {
                      const isSelected = selectedChoiceIndex === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedChoiceIndex(idx)}
                          style={{
                            borderColor: isSelected ? modeInfo.color : 'rgba(255,255,255,0.08)',
                            boxShadow: isSelected ? `0 0 12px ${modeInfo.color}35` : 'none',
                          }}
                          className={`p-3.5 rounded-2xl bg-black/20 border text-left transition-all text-xs font-semibold flex flex-col justify-between cursor-pointer active:scale-97 min-h-[82px] hover:border-white/15 ${
                            isSelected ? 'bg-[#2E184D]' : ''
                          }`}
                        >
                          <span className="text-text-muted text-[10px] font-sans uppercase block mb-1 font-semibold">
                            Option {idx === 0 ? 'A' : 'B'}
                          </span>
                          <span className="text-white flex-1">{choice}</span>
                          {isSelected && (
                            <span className="self-end mt-1 text-[10px] font-sans text-cyan-glow flex items-center gap-0.5 uppercase tracking-tighter font-bold">
                              <Check className="w-3 h-3 text-cyan-glow" /> Selected
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Bottom share action inside card */}
              <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-text-muted">
                <span className="flex items-center gap-1 font-sans text-[11px] font-bold tracking-wider">
                  ⚡ SPARK
                </span>
                
                <div className="flex items-center gap-2">
                  {/* Star current highlight on physical card */}
                  {onToggleStarCurrent && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        onToggleStarCurrent();
                      }}
                      className={`px-3 py-1.5 rounded-xl font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                        isStarred 
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                          : 'bg-white/5 hover:bg-white/10 text-text-muted hover:text-white border border-white/5'
                      }`}
                      id="btn-star-card"
                    >
                      <Star className={`w-3.5 h-3.5 ${isStarred ? 'fill-amber-400 text-amber-400' : ''}`} />
                      {isStarred ? 'Starred!' : 'Star'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      onShareCard();
                    }}
                    className="px-3 py-1.5 bg-violet-glow/15 hover:bg-violet-glow/25 text-violet-glow rounded-xl font-medium transition-colors cursor-pointer flex items-center gap-1.5"
                    id="btn-share-card-moment"
                  >
                    <Share2 className="w-3.5 h-3.5" /> Share Moment
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Screen Navigation Buttons */}
      <div className="w-full flex flex-col gap-3.5 mt-auto">
        <div className="flex gap-3">
          <button
            onClick={onSkip}
            className="flex-1 py-3.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-2xl font-display font-bold text-sm tracking-wide transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-95"
            id="btn-skip-card"
          >
            <SkipForward className="w-4 h-4 text-text-muted" /> Skip Card
          </button>

          <button
            onClick={handleCompleteClick}
            style={{
              background: 'linear-gradient(135deg, #9B5DE5, #F15BB5)',
              borderRadius: '18px',
              padding: '18px 0',
              fontSize: '17px',
              fontWeight: 800,
              letterSpacing: '0.5px',
              boxShadow: '0 4px 20px rgba(155, 93, 229, 0.4)',
            }}
            className={`flex-1 text-white font-sans tracking-wide transition-all hover:brightness-110 cursor-pointer flex items-center justify-center outline-none select-none ${
              completeTapped ? 'complete-tap-active' : ''
            }`}
            id="btn-done-card"
          >
            Complete
          </button>
        </div>

        {/* Instructive feedback help */}
        <p className="text-[10px] text-text-muted/65 font-sans text-center mb-1">
          Complete the prompt above to earn the next round. Refusal dares are mandatory for chicken outs!
        </p>
      </div>
    </motion.div>
  );
}
