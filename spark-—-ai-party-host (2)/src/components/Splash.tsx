import { motion } from 'motion/react';

interface SplashProps {
  onStart: () => void;
}

export default function Splash({ onStart }: SplashProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-between min-h-[85vh] text-center px-4 py-8 max-w-lg mx-auto"
      id="splash-screen"
    >
      {/* Spacer */}
      <div></div>

      {/* Hero Content */}
      <div className="flex flex-col items-center gap-6">
        {/* Glowing pulsing logo container */}
        <div className="relative mb-2">
          {/* Neon shadow effects */}
          <div className="absolute inset-0 bg-violet-glow rounded-3xl opacity-30 blur-2xl animate-pulse"></div>
          
          <div className="p-6 bg-card-surf/50 rounded-full border border-violet-glow/30 shadow-[0_0_30px_rgba(155,93,229,0.3)] glass-panel pulse-spark relative z-10 w-24 h-24 flex items-center justify-center">
            <span className="text-5xl select-none">⚡</span>
          </div>
        </div>

        {/* Title SPARK with cycling gradient color */}
        <h1 className="text-6xl md:text-7xl font-display tracking-wider font-extrabold select-none bg-gradient-to-r from-violet-glow via-pink-glow to-cyan-glow bg-clip-text text-transparent animate-text-gradient">
          SPARK
        </h1>

        {/* Tagline */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="flex items-center justify-center mt-2 gap-1"
        >
          <motion.span
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.5, ease: 'easeOut' }}
            className="text-sm font-sans font-medium tracking-tight italic"
            style={{
              background: 'linear-gradient(90deg, #9B5DE5, #F15BB5, #00F5D4)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            The AI knows what you're afraid of.
          </motion.span>
          <motion.span
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.2, duration: 0.4, type: 'spring' }}
            className="select-none"
            style={{ fontSize: '18px', filter: 'none', opacity: 1 }}
          >
            😈
          </motion.span>
        </motion.div>
      </div>

      {/* CTA Button and bottom labels */}
      <div className="w-full flex flex-col items-center gap-6 mt-8">
        <motion.button
          whileHover={{ scale: 1.05, boxShadow: '0 0 25px rgba(241, 102, 181, 0.7)' }}
          whileTap={{ scale: 0.95 }}
          onClick={onStart}
          className="w-full max-w-[320px] py-4 bg-gradient-to-r from-violet-glow via-[#D15DE5] to-pink-glow text-white font-display text-lg font-bold rounded-full tracking-wide transition-shadow shadow-[0_0_20px_rgba(155,93,229,0.5)] cursor-pointer"
          id="btn-start-party"
        >
          START PARTY
        </motion.button>

        <p className="text-xs text-text-muted font-sans tracking-tight select-none">
          No accounts. No signup. Pure chaos.
        </p>
      </div>
    </motion.div>
  );
}
