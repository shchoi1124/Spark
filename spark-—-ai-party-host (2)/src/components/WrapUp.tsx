import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Player, HighlightEntry } from '../types';
import { Share2 } from 'lucide-react';

interface WrapUpProps {
  players: Player[];
  scores: Record<string, number>;
  highlights: HighlightEntry[];
  round: number;
  onPlayAgain: () => void;
  onNewGame: () => void;
}

// Single confetti particle
function ConfettiParticle({ color, x, delay, shape }: { color: string; x: number; delay: number; shape: 'circle' | 'rect'; key?: number }) {
  const size = Math.random() * 8 + 4;
  return (
    <motion.div
      initial={{ y: -10, x, opacity: 1, rotate: 0, scale: 1 }}
      animate={{
        y: typeof window !== 'undefined' ? window.innerHeight + 60 : 900,
        x: x + (Math.random() - 0.5) * 300,
        opacity: [1, 1, 0.8, 0],
        rotate: Math.random() * 720 - 360,
        scale: [1, 1, 0.5, 0.2],
      }}
      transition={{ duration: 2.2 + Math.random() * 1.8, delay, ease: 'easeIn' }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: size,
        height: shape === 'rect' ? size * 0.4 : size,
        backgroundColor: color,
        borderRadius: shape === 'circle' ? '50%' : '2px',
        pointerEvents: 'none',
        zIndex: 9999,
      }}
    />
  );
}

const CONFETTI_COLORS = ['#9B5DE5', '#F15BB5', '#00F5D4', '#FFE44D', '#FF6B6B', '#ffffff', '#B45FFF'];

export default function WrapUp({ players, scores, highlights, round, onPlayAgain, onNewGame }: WrapUpProps) {
  const [confetti, setConfetti] = useState<Array<{
    id: number; color: string; x: number; delay: number; shape: 'circle' | 'rect';
  }>>([]);
  const [badgeVisible, setBadgeVisible] = useState(false);
  const [titleVisible, setTitleVisible] = useState(false);

  useEffect(() => {
    // Staggered entrance
    setTimeout(() => setTitleVisible(true), 100);
    setTimeout(() => setBadgeVisible(true), 600);

    // Generate confetti burst
    const particles = Array.from({ length: 80 }, (_, i) => ({
      id: i,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      x: typeof window !== 'undefined' ? Math.random() * window.innerWidth : Math.random() * 400,
      delay: Math.random() * 1.2,
      shape: (Math.random() > 0.5 ? 'circle' : 'rect') as 'circle' | 'rect',
    }));
    setConfetti(particles);

    // Second burst at 1.5s
    const timer = setTimeout(() => {
      const burst2 = Array.from({ length: 40 }, (_, i) => ({
        id: i + 100,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        x: typeof window !== 'undefined' ? Math.random() * window.innerWidth : Math.random() * 400,
        delay: Math.random() * 0.8,
        shape: (Math.random() > 0.5 ? 'circle' : 'rect') as 'circle' | 'rect',
      }));
      setConfetti(prev => [...prev, ...burst2]);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  // Badge calculations
  const getMVP = () => players.length === 0 ? null :
    players.reduce((best, p) => (scores[p.id] || 0) > (scores[best.id] || 0) ? p : best, players[0]);

  const getBiggestChicken = () => players.length === 0 ? null :
    players.reduce((worst, p) => (scores[p.id] || 0) < (scores[worst.id] || 0) ? p : worst, players[0]);

  const getStarOfNight = () => {
    if (players.length === 0) return null;
    const starCounts: Record<string, number> = {};
    highlights.filter(h => h.starred).forEach(h => {
      starCounts[h.player.id] = (starCounts[h.player.id] || 0) + 1;
    });
    const topId = Object.entries(starCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
    return players.find(p => p.id === topId) || null;
  };

  const mvp = getMVP();
  const chicken = getBiggestChicken();
  const star = getStarOfNight();

  // FIX 4: off-by-one — show round - 1 as actual completed rounds
  const completedRounds = Math.max(0, round - 1);

  const badges = [
    mvp && {
      player: mvp,
      badge: '👑 MVP OF THE NIGHT',
      desc: `${scores[mvp.id] || 0} rounds completed`,
      color: '#FFE44D',
      glow: 'rgba(255,228,77,0.25)',
      borderColor: 'rgba(255,228,77,0.4)',
    },
    chicken && chicken.id !== mvp?.id && {
      player: chicken,
      badge: '🐔 BIGGEST CHICKEN',
      desc: `Only ${scores[chicken.id] || 0} completions`,
      color: '#FF6B6B',
      glow: 'rgba(255,107,107,0.2)',
      borderColor: 'rgba(255,107,107,0.35)',
    },
    star && {
      player: star,
      badge: '⭐ STAR OF THE NIGHT',
      desc: 'Most starred moments',
      color: '#00F5D4',
      glow: 'rgba(0,245,212,0.2)',
      borderColor: 'rgba(0,245,212,0.35)',
    },
  ].filter(Boolean);

  const handleShareReel = async () => {
    const starredItems = highlights.filter(h => h.starred).slice(0, 5);
    const items = starredItems.length > 0 ? starredItems : highlights.slice(0, 5);
    const reelText =
      `⚡ SPARK Party Night — ${completedRounds} Rounds of Chaos!\n\n` +
      (mvp ? `👑 MVP: ${mvp.emoji} ${mvp.name}\n` : '') +
      (chicken && chicken.id !== mvp?.id ? `🐔 Biggest Chicken: ${chicken.emoji} ${chicken.name}\n` : '') +
      `\n🎬 Tonight's Highlights:\n` +
      items.map((h, i) => `${i + 1}. ${h.emoji} ${h.player.name}: "${h.content.substring(0, 60)}..."`).join('\n') +
      `\n\n🎉 Play SPARK — AI Party Host\nspark.party`;

    if (navigator.share) {
      try { await navigator.share({ title: 'SPARK Party Night', text: reelText }); }
      catch (e) { console.log('Share cancelled'); }
    } else {
      try {
        await navigator.clipboard.writeText(reelText);
      } catch (e) {}
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center max-w-md mx-auto px-4 py-6 w-full min-h-[90vh]"
      id="wrap-up-screen"
    >
      {/* Confetti burst */}
      <AnimatePresence>
        {confetti.map(p => (
          <ConfettiParticle key={p.id} color={p.color} x={p.x} delay={p.delay} shape={p.shape} />
        ))}
      </AnimatePresence>

      {/* Header — FIX: replace emoji graphic with glowing animated title */}
      <div className="text-center w-full mt-4 mb-8">
        {/* Animated glow rings instead of emoji graphic */}
        <div className="relative flex items-center justify-center mb-6">
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', damping: 12, stiffness: 180, delay: 0.1 }}
            className="relative"
          >
            {/* Outer glow ring */}
            <motion.div
              animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.7, 0.4] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                position: 'absolute', inset: '-16px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(241,91,181,0.3) 0%, transparent 70%)',
              }}
            />
            {/* Inner glow ring */}
            <motion.div
              animate={{ scale: [1, 1.08, 1], opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
              style={{
                position: 'absolute', inset: '-8px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(155,93,229,0.4) 0%, transparent 70%)',
              }}
            />
            {/* Center icon */}
            <div
              style={{
                width: 72, height: 72,
                background: 'linear-gradient(135deg, #9B5DE5, #F15BB5, #00F5D4, #F15BB5)',
                backgroundSize: '300% 300%',
                animation: 'gradientShift 4s ease infinite',
                borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 0 30px rgba(241,91,181,0.5), 0 0 60px rgba(155,93,229,0.3)',
                fontSize: 32,
                position: 'relative', zIndex: 1,
              }}
            >
              <motion.span
                animate={{
                  rotate: [-12, 12, -8, 8, -4, 4, 0],
                  scale: [1, 1.15, 1, 1.1, 1, 1.05, 1],
                  y: [0, -4, 0, -3, 0, -2, 0],
                }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  repeatDelay: 1.2,
                  ease: 'easeInOut',
                }}
                style={{ display: 'inline-block', fontSize: 32, lineHeight: 1 }}
              >
                ⚡
              </motion.span>
            </div>
          </motion.div>
        </div>

        {/* FIX: "That's a Wrap!" with gradient glow animation like SPARK logo */}
        <AnimatePresence>
          {titleVisible && (
            <motion.h1
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="font-display font-extrabold tracking-wide mb-2"
              style={{
                fontSize: '2.4rem',
                background: 'linear-gradient(135deg, #9B5DE5, #F15BB5, #00F5D4, #F15BB5)',
                backgroundSize: '300% 300%',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                animation: 'gradientShift 4s ease infinite',
                textShadow: 'none',
                filter: 'drop-shadow(0 0 20px rgba(241,91,181,0.4))',
              }}
            >
              That's a Wrap!
            </motion.h1>
          )}
        </AnimatePresence>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.4 }}
          className="text-sm text-text-muted font-sans"
        >
          {completedRounds} rounds of pure chaos · {players.length} legends
        </motion.p>
      </div>

      {/* Badge Cards — FIX: animated entrance, smaller emoji, cleaner layout */}
      <div className="w-full flex flex-col gap-3 mb-6">
        <AnimatePresence>
          {badgeVisible && badges.map((b, i) => b && (
            <motion.div
              key={b.player.id + b.badge}
              initial={{ opacity: 0, x: -40, scale: 0.92 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{
                delay: i * 0.18,
                duration: 0.4,
                type: 'spring',
                damping: 16,
                stiffness: 200,
              }}
              style={{
                border: `1px solid ${b.borderColor}`,
                boxShadow: `0 0 24px ${b.glow}, inset 0 0 20px ${b.glow}`,
                background: `linear-gradient(135deg, ${b.glow}, rgba(255,255,255,0.02))`,
              }}
              className="flex items-center gap-3 p-4 rounded-2xl relative overflow-hidden"
            >
              {/* Subtle animated shimmer on badge */}
              <motion.div
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 2.5, delay: i * 0.2 + 0.8, ease: 'easeInOut' }}
                style={{
                  position: 'absolute', top: 0, left: 0, bottom: 0,
                  width: '40%',
                  background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)',
                  pointerEvents: 'none',
                }}
              />

              {/* FIX: smaller emoji in a circle instead of huge emoji */}
              <div
                style={{
                  width: 48, height: 48, flexShrink: 0,
                  background: `${b.color}22`,
                  border: `1.5px solid ${b.color}44`,
                  borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 22,
                }}
              >
                {b.player.emoji}
              </div>

              <div className="flex-1 min-w-0">
                <div
                  style={{ color: b.color }}
                  className="text-[10px] font-sans font-bold uppercase tracking-widest mb-0.5 leading-none"
                >
                  {b.badge}
                </div>
                <div className="text-white font-display font-bold text-lg leading-tight truncate">
                  {b.player.name}
                </div>
                <div className="text-text-muted text-xs font-sans mt-0.5 leading-none">
                  {b.desc}
                </div>
              </div>

              {/* Score pill */}
              <div
                style={{
                  background: `${b.color}22`,
                  border: `1px solid ${b.color}44`,
                  color: b.color,
                }}
                className="text-xs font-bold font-display px-2.5 py-1 rounded-full flex-shrink-0"
              >
                {scores[b.player.id] || 0}pts
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Stats row — FIX: use completedRounds */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9, duration: 0.4 }}
        className="w-full grid grid-cols-3 gap-2 mb-6"
      >
        {[
          { label: 'Rounds', value: completedRounds },
          { label: 'Highlights', value: highlights.length },
          { label: 'Starred', value: highlights.filter(h => h.starred).length },
        ].map(stat => (
          <div
            key={stat.label}
            className="p-3 rounded-2xl text-center bg-white/5 border border-white/8"
          >
            <div className="text-xl font-display font-bold text-white">{stat.value}</div>
            <div className="text-[10px] text-text-muted font-sans uppercase tracking-wider mt-0.5">
              {stat.label}
            </div>
          </div>
        ))}
      </motion.div>

      {/* Action buttons */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.1, duration: 0.4 }}
        className="w-full flex flex-col gap-3 pb-4"
      >
        <motion.button
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
          type="button"
          onClick={handleShareReel}
          className="w-full py-4 text-white font-display font-bold text-sm rounded-2xl 
                     flex items-center justify-center gap-2 cursor-pointer 
                     shadow-[0_0_20px_rgba(155,93,229,0.35)]"
          style={{ background: 'linear-gradient(135deg, #9B5DE5, #F15BB5)' }}
        >
          <Share2 className="w-4 h-4" /> ⚡ Share Tonight's Reel
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
          type="button"
          onClick={onPlayAgain}
          className="w-full py-3.5 bg-white/8 border border-white/15 text-white font-display 
                     font-bold text-sm rounded-2xl flex items-center justify-center gap-2 
                     cursor-pointer hover:bg-white/12 transition-all"
        >
          🔄 Play Again
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
          type="button"
          onClick={onNewGame}
          className="w-full py-3 bg-transparent border border-white/8 text-text-muted 
                     font-sans text-sm rounded-2xl flex items-center justify-center 
                     cursor-pointer hover:text-white hover:border-white/20 transition-all"
        >
          New Game
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
