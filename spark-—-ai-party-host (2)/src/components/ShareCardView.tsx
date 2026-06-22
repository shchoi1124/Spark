import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, ArrowRight, Check, Share2, Sparkles, Download, Star } from 'lucide-react';
import { Player, GameCard, GameMode } from '../types';

interface ShareCardViewProps {
  card: GameCard | null;
  mode: GameMode;
  activePlayer: Player;
  onNextRound: () => void;
  onClose: () => void;
  onToggleStarCurrent?: () => void;
  isStarred?: boolean;
}

const MODE_GAMES: Record<GameMode, { name: string; gradient: string }> = {
  oracle: { name: 'AI Oracle Challenge', gradient: 'from-[#6200EE] via-[#9B5DE5] to-[#E100FF]' },
  'would-you-rather': { name: 'Would You Rather', gradient: 'from-[#E1007E] via-[#F15BB5] to-[#FF6EAE]' },
  dare: { name: 'Dare or Dare Showdown', gradient: 'from-[#00F5D4] via-[#05C1AC] to-[#00A1FF]' },
  'hot-seat': { name: 'Hot Seat Interrogation', gradient: 'from-[#FFB300] via-[#FFE44D] to-[#FFA000]' },
  chaos: { name: 'Random Chaos Event', gradient: 'from-[#9B5DE5] via-[#F15BB5] to-[#00F5D4]' },
};

export default function ShareCardView({
  card,
  mode,
  activePlayer,
  onNextRound,
  onClose,
  onToggleStarCurrent,
  isStarred = false,
}: ShareCardViewProps) {
  const [toastMessageText, setToastMessageText] = useState('📸 Saved to your camera roll!');
  const [showToast, setShowToast] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const triggerToast = (msg: string) => {
    setToastMessageText(msg);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 1800);
  };
  
  const setup = MODE_GAMES[mode] || { name: 'AI Party Host', gradient: 'from-[#9B5DE5] to-[#F15BB5]' };

  const handleDirectShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    const textToShare = `⚡ SPARK ${setup.name} ⚡\n\n"${card?.text}"\n\n${card?.subtext ? `Subtext/Forfeit: ${card.subtext}` : ''}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'SPARK Party Game',
          text: textToShare,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Share canceled or failed:', err);
      }
    } else {
      try {
        await navigator.clipboard.writeText(textToShare);
        triggerToast("📋 Copied to clipboard!");
      } catch (err) {
        console.error('Clipboard copy failed:', err);
      }
    }
  };

  const handleCapture = () => {
    setIsSaved(true);
    triggerToast('📸 Saved to your camera roll!');

    // Save button text reverts back to original in 2 seconds (2000ms)
    setTimeout(() => {
      setIsSaved(false);
    }, 2000);

    // Programmatically create a canvas and trigger a real PNG file download!
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 780;
      canvas.height = 960;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Draw overall background gradient
        const grad = ctx.createLinearGradient(0, 0, 0, 960);
        if (mode === 'oracle') {
          grad.addColorStop(0, '#12002b');
          grad.addColorStop(0.5, '#4a154b');
          grad.addColorStop(1, '#0e0018');
        } else if (mode === 'would-you-rather') {
          grad.addColorStop(0, '#2a001a');
          grad.addColorStop(0.5, '#e1007e');
          grad.addColorStop(1, '#08000f');
        } else if (mode === 'dare') {
          grad.addColorStop(0, '#002220');
          grad.addColorStop(0.5, '#05c1ac');
          grad.addColorStop(1, '#000c14');
        } else if (mode === 'hot-seat') {
          grad.addColorStop(0, '#291800');
          grad.addColorStop(0.5, '#d4af37');
          grad.addColorStop(1, '#080000');
        } else {
          grad.addColorStop(0, '#09001a');
          grad.addColorStop(0.5, '#7a1fa2');
          grad.addColorStop(1, '#004d40');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 780, 960);

        // Draw ambient glowing dots / grid lines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 780; i += 60) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i, 960);
          ctx.stroke();
        }
        for (let j = 0; j < 960; j += 60) {
          ctx.beginPath();
          ctx.moveTo(0, j);
          ctx.lineTo(780, j);
          ctx.stroke();
        }

        // Draw Card Boundary box
        ctx.fillStyle = 'rgba(26, 10, 46, 0.85)';
        ctx.fillRect(60, 60, 660, 840);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 3;
        ctx.strokeRect(60, 60, 660, 840);

        // Neon Top line
        const neonGrad = ctx.createLinearGradient(60, 60, 720, 60);
        neonGrad.addColorStop(0, '#9B5DE5');
        neonGrad.addColorStop(0.5, '#F15BB5');
        neonGrad.addColorStop(1, '#00F5D4');
        ctx.strokeStyle = neonGrad;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(60, 60);
        ctx.lineTo(720, 60);
        ctx.stroke();

        // SPARK Logo
        ctx.fillStyle = '#FFFFFF';
        ctx.font = "bold 44px 'Righteous', sans-serif";
        ctx.fillText("⚡ SPARK", 100, 150);

        // Sub description
        ctx.fillStyle = '#8B7A9E';
        ctx.font = "14px 'DM Sans', sans-serif";
        ctx.fillText("YOUR AI PARTY HOST", 100, 180);

        // Mode badge card text
        ctx.fillStyle = '#FFFFFF';
        ctx.font = "bold 24px 'Righteous', sans-serif";
        ctx.fillText(setup.name.toUpperCase(), 100, 240);

        // Main game instruction text wraps
        ctx.fillStyle = '#FFFFFF';
        ctx.font = "34px 'DM Sans', sans-serif";
        const text = card?.text || "Let the party begin!";
        let words = text.split(' ');
        let line = '';
        let y = 330;
        for (let n = 0; n < words.length; n++) {
          let testLine = line + words[n] + ' ';
          let metrics = ctx.measureText(testLine);
          if (metrics.width > 560 && n > 0) {
            ctx.fillText(line, 100, y);
            line = words[n] + ' ';
            y += 44;
          } else {
            line = testLine;
          }
        }
        ctx.fillText(line, 100, y);

        // Subtext box
        if (card?.subtext) {
          y += 60;
          ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
          ctx.fillRect(100, y - 30, 580, 130);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
          ctx.strokeRect(100, y - 30, 580, 130);

          ctx.fillStyle = '#FFA000';
          ctx.font = "bold 20px 'DM Sans', sans-serif";
          ctx.fillText("FORFEIT PENALTY:", 120, y + 10);

          ctx.fillStyle = '#E2E2E2';
          ctx.font = "18px 'DM Sans', sans-serif";
          ctx.fillText(card.subtext.substring(0, 55), 120, y + 45);
          if (card.subtext.length > 55) {
            ctx.fillText(card.subtext.substring(55, 110), 120, y + 75);
          }
        }

        // Footer Player name info
        ctx.fillStyle = '#00F5D4';
        ctx.font = "bold 24px 'DM Sans', sans-serif";
        ctx.fillText(`${activePlayer.emoji} ${activePlayer.name}`, 100, 830);

        // Brand tag bottom right
        ctx.fillStyle = '#F15BB5';
        ctx.font = "bold 20px 'DM Sans', sans-serif";
        ctx.fillText("@SPARK.party", 540, 830);

        // Convert and trigger download
        const url = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = `SPARK_${activePlayer.name}_moment.png`;
        link.href = url;
        link.click();
      }
    } catch (e) {
      console.error("Canvas export failed - fallback to screenshot instruction style", e);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center max-w-lg mx-auto px-4 py-3 justify-between min-h-[85vh] w-full relative"
      id="share-card-screen"
    >
      {/* FIX 1: Absolutely Positioned "✕" Close Button placed ABOVE the card top-right */}
      <button
        onClick={onClose}
        style={{
          position: 'fixed',
          top: '20px',
          right: '25px',
          width: '44px',
          height: '44px',
          background: 'rgba(255, 255, 255, 0.12)',
          color: '#fff',
          fontSize: '20px',
          borderRadius: '50%',
          zIndex: 999,
        }}
        className="flex items-center justify-center hover:bg-white/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
        id="btn-close-share"
        title="Close and return"
      >
        ✕
      </button>

      {/* Toast Notice — Centered Pill Shape */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: -30, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -30, x: '-50%' }}
            style={{
              left: '50%',
              background: '#1A0A2E',
              border: '1px solid #9B5DE5',
              color: '#fff',
              fontSize: '13px',
            }}
            className="fixed top-8 z-55 px-5 py-2.5 rounded-full shadow-[0_8px_32px_rgba(155,93,229,0.3)] flex items-center justify-center font-sans font-medium whitespace-nowrap text-center"
            id="share-toast"
          >
            {toastMessageText}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="top-row mb-3 self-start">
        <span className="text-xs font-sans tracking-widest text-[#9F8EB5] uppercase">Share-Ready Moment</span>
      </div>

      {/* Screen Card Body Frame: Fixed 360x450px */}
      <div 
        id="spark-shareable-card-canvas"
        className="w-[360px] h-[450px] relative rounded-[24px] p-px animated-border-card shadow-[0_0_40px_rgba(241,102,181,0.25)] flex items-center justify-center"
      >
        <div className="absolute inset-0 bg-black/15 rounded-3xl pointer-events-none z-1 overflow-hidden" />
        
        {/* Inner Card Solid surface */}
        <div className="w-full h-full bg-[#1A0A2E]/95 rounded-[22px] flex flex-col justify-between p-6 card-noise relative overflow-hidden">
          {/* Subtle radial inner glow overlay */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(155,93,229,0.15)_0%,transparent_70%)] pointer-events-none z-0" />

          {/* Neon animated sweep border top */}
          <div className={`absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r ${setup.gradient} accent-bar-sweep z-10`} />

          {/* Card Header */}
          <div className="flex justify-between items-start z-10">
            <div className="flex flex-col">
              <span className="text-xl font-display font-bold bg-gradient-to-r from-violet-glow to-pink-glow bg-clip-text text-transparent tracking-widest select-none font-sans">
                ⚡ SPARK
              </span>
              <span className="text-[9px] uppercase font-sans tracking-widest text-[#8B7A9E] mt-0.5">
                AI Party Host
              </span>
            </div>
            
            {/* Mode badge styled as specified in FIX 2 */}
            <span 
              style={{
                background: 'rgba(155, 93, 229, 0.3)',
                border: '1px solid #9B5DE5',
                letterSpacing: '2px',
              }}
              className="text-[11px] uppercase font-sans font-medium px-3 py-1 rounded-full text-white"
            >
              {mode.replace('-', ' ').toUpperCase()}
            </span>
          </div>

          {/* Central quote text of generated chaos with custom DM Sans specs, font-size adaptive & max 5 lines */}
          <div className="flex-1 flex flex-col justify-center my-6 pr-1 z-10">
            <h4 
              style={{
                fontFamily: '"DM Sans", sans-serif',
                fontStyle: 'italic',
                fontWeight: 700,
                fontSize: 'clamp(16px, 4vw, 21px)',
                lineHeight: 1.45,
                display: '-webkit-box',
                WebkitLineClamp: 5,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                wordBreak: 'break-word',
              }}
              className="text-slate-100 text-center leading-relaxed"
            >
              "{card?.text}"
            </h4>
            
            {card?.subtext && (
              <p 
                style={{
                  fontFamily: '"DM Sans", sans-serif',
                  fontSize: '13px',
                  color: '#9B8EC4',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  wordBreak: 'break-word',
                }}
                className="mt-3 leading-relaxed bg-[#0E031E] p-2 rounded-lg border border-white/5"
              >
                {card.subtext}
              </p>
            )}
          </div>

          {/* Card Footer details */}
          <div className="flex justify-between items-center z-10">
            {/* Player details */}
            <div className="flex items-center gap-1.5 px-3 py-1 bg-white/5 border border-white/10 rounded-full font-sans">
              <span className="text-sm select-none">{activePlayer.emoji}</span>
              <span className="text-xs font-bold text-white tracking-tight">{activePlayer.name}</span>
            </div>

            {/* Brand tag bottom right */}
            <span 
              style={{
                color: '#F15BB5',
                fontSize: '12px',
                fontWeight: 600,
              }}
              className="font-sans uppercase tracking-wider"
            >
              @SPARK.PARTY
            </span>
          </div>
        </div>
      </div>

      {/* Buttons Block below Card as requested in FIX 3 */}
      <div className="w-full flex flex-col gap-2.5 max-w-[360px] my-4 select-none pb-2">
        {/* Share Moment Web API and Clip Copy */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={handleDirectShare}
          className="w-full py-3 bg-gradient-to-r from-violet-glow to-pink-glow text-white font-display text-sm font-bold rounded-2xl shadow-[0_0_15px_rgba(241,102,181,0.25)] cursor-pointer flex items-center justify-center gap-1.5"
          id="btn-direct-share"
        >
          <Share2 className="w-4 h-4 text-white" /> ⚡ Share This Moment
        </motion.button>

        <div className="flex gap-2.5 w-full">
          {/* Screenshot / Save Card */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={handleCapture}
            className="flex-1 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-sans text-xs font-semibold rounded-2xl flex items-center justify-center gap-1 cursor-pointer transition-all"
            id="btn-screengrab"
          >
            {isSaved ? (
              <>
                <Check className="w-3.5 h-3.5 text-cyan-glow animate-bounce" /> Saved!
              </>
            ) : (
              <>
                <Camera className="w-3.5 h-3.5 text-text-muted" /> 📸 Capture Image
              </>
            )}
          </motion.button>

          {/* Toggle Star */}
          {onToggleStarCurrent && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onToggleStarCurrent();
                triggerToast(isStarred ? "Removed star" : "⭐ Starred!");
              }}
              className={`flex-1 py-3 border text-xs font-semibold rounded-2xl flex items-center justify-center gap-1 cursor-pointer transition-all ${
                isStarred 
                  ? 'bg-amber-500/15 border-amber-500/25 text-amber-400' 
                  : 'bg-white/5 hover:bg-white/10 border-white/10 text-white'
              }`}
              id="btn-share-star-current"
            >
              <Star className={`w-3.5 h-3.5 ${isStarred ? 'fill-amber-400 text-amber-400' : 'text-text-muted'}`} />
              {isStarred ? 'Starred!' : '⭐ Star This'}
            </motion.button>
          )}
        </div>

        {/* Next Round */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={onNextRound}
          className="w-full py-3.5 bg-transparent hover:bg-white/5 border border-white/10 text-white font-display text-sm font-bold rounded-2xl flex items-center justify-center gap-1.5 cursor-pointer transition-all mt-1"
          id="btn-next-story-round"
        >
          → Next Round
        </motion.button>
      </div>
    </motion.div>
  );
}
