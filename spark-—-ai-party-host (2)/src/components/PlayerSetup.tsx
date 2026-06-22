import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash, User, Info, Zap } from 'lucide-react';
import { Player, Vibe } from '../types';

interface PlayerSetupProps {
  players: Player[];
  vibe: Vibe;
  onUpdatePlayers: (players: Player[]) => void;
  onUpdateVibe: (vibe: Vibe) => void;
  onNext: () => void;
  onBack: () => void;
}

const PALETTE_COLORS = ['#9B5DE5', '#F15BB5', '#00F5D4', '#FFE44D', '#FF6B6B', '#4EA8DE', '#FF9F1C', '#90E0EF'];
const PALETTE_EMOJIS = ['🐸', '🦊', '🐼', '🦄', '🐯', '🐙', '🦋', '🔥'];

const QUICK_BUDDIES = [
  'Skater Boy', 'TikToker', 'Meme Lord', 'Vibe Master', 'Party Animal', 'Spicy Taco', 'Gamer Girl', 'Tech Bro'
];

export default function PlayerSetup({
  players,
  vibe,
  onUpdatePlayers,
  onUpdateVibe,
  onNext,
  onBack,
}: PlayerSetupProps) {
  const [nameInput, setNameInput] = useState('');
  const [errorLocal, setErrorLocal] = useState('');

  const handleAddPlayer = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;

    if (players.length >= 8) {
      setErrorLocal('Max 8 party legends allowed!');
      return;
    }

    if (players.some((p) => p.name.toLowerCase() === trimmed.toLowerCase())) {
      setErrorLocal('This player name is already claiming the throne!');
      return;
    }

    setErrorLocal('');
    const index = players.length;
    const assignedEmoji = PALETTE_EMOJIS[index % PALETTE_EMOJIS.length];
    const assignedColor = PALETTE_COLORS[index % PALETTE_COLORS.length];

    const newPlayer: Player = {
      id: Math.random().toString(36).substring(2, 9),
      name: trimmed,
      color: assignedColor,
      emoji: assignedEmoji,
    };

    onUpdatePlayers([...players, newPlayer]);
    setNameInput('');
  };

  const handleDeletePlayer = (id: string) => {
    setErrorLocal('');
    const updated = players.filter((p) => p.id !== id);
    onUpdatePlayers(updated);
  };

  const handleQuickFill = () => {
    setErrorLocal('');
    const candidates = QUICK_BUDDIES.filter(
      (b) => !players.some((p) => p.name.toLowerCase() === b.toLowerCase())
    );

    if (candidates.length === 0 || players.length >= 8) return;

    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    handleAddPlayer(pick);
  };

  const isValid = players.length >= 2;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center max-w-md mx-auto px-4 py-6 text-center h-full w-full"
      id="player-setup-screen"
    >
      {/* Title */}
      <h2 className="text-3xl font-display text-white mb-2 tracking-wide self-start mt-2">
        Who's Playing?
      </h2>
      <p className="text-sm text-text-muted self-start mb-6 text-left">
        Gather 2 to 8 players to unleash the SPARK. Enter names one by one.
      </p>

      {/* Input container */}
      <div className="w-full glass-panel p-5 bg-card-surf/40 relative z-10 flex flex-col gap-4 mb-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAddPlayer(nameInput);
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="text"
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                if (errorLocal) setErrorLocal('');
              }}
              placeholder="Enter player name..."
              maxLength={15}
              className="w-full pl-10 pr-3 py-3 rounded-xl bg-black/40 border border-white/10 text-white placeholder-text-muted/60 focus:outline-none focus:border-violet-glow focus:ring-1 focus:ring-violet-glow/50 text-sm font-sans"
              id="input-player-name"
            />
          </div>
          <button
            type="submit"
            className="p-3 bg-violet-glow text-white rounded-xl font-bold cursor-pointer hover:bg-opacity-90 active:scale-95 transition-all flex items-center justify-center min-w-[46px]"
            id="btn-add-player"
          >
            <Plus className="w-5 h-5" />
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {players.length < 8 && (
            <button
              onClick={handleQuickFill}
              type="button"
              className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs font-sans text-cyan-glow hover:bg-cyan-glow/15 transition-all flex items-center gap-1 cursor-pointer"
            >
              <Zap className="w-3 h-3" /> Auto-Invite Silly Buddy
            </button>
          )}
          <span className="text-xs font-sans text-text-muted">{players.length}/8 Loaded</span>
        </div>

        {/* Local validation warning */}
        {errorLocal && (
          <p className="text-xs text-pink-glow font-sans text-left animate-pulse">
            🚨 {errorLocal}
          </p>
        )}
      </div>

      {/* Chips Area */}
      <div className="w-full min-h-[140px] flex flex-wrap content-start items-center justify-center gap-3 py-2 border border-white/5 rounded-2xl bg-black/10 px-3 mb-6 relative overflow-y-auto max-h-[180px]">
        {players.length === 0 ? (
          <div className="text-text-muted/55 text-xs font-sans flex flex-col items-center gap-2 py-8">
            <span>No party players loaded yet</span>
            <span className="text-[10px]">Enter names above or press Auto-Invite</span>
          </div>
        ) : (
          <AnimatePresence>
            {players.map((player) => (
              <motion.div
                key={player.id}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.2 }}
                style={{
                  borderColor: `${player.color}44`,
                  boxShadow: `0 2px 8px ${player.color}15`,
                }}
                className="flex items-center gap-2 px-3.5 py-2 border rounded-full bg-card-surf/70 text-white font-sans font-semibold text-sm select-none"
              >
                <span>{player.emoji}</span>
                <span style={{ color: player.color }}>{player.name}</span>
                <button
                  type="button"
                  onClick={() => handleDeletePlayer(player.id)}
                  className="ml-1 text-text-muted hover:text-white transition-colors cursor-pointer flex items-center justify-center w-4 h-4 rounded-full hover:bg-white/10"
                >
                  <Trash className="w-3 h-3" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Vibe Check Panel */}
      <div className="w-full flex flex-col gap-3 mb-8 text-left">
        <label className="text-xs uppercase font-sans tracking-widest text-[#8F81A5] flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-pink-glow" /> Cyber Vibe Check
        </label>
        
        {/* Toggle option cards */}
        <div className="grid grid-cols-3 gap-2 w-full">
          {(['chill', 'spicy', 'unhinged'] as Vibe[]).map((v) => {
            const isSelected = vibe === v;
            const labelsMap = {
              chill: { m: '🧊 Chill', sub: 'Lighthearted' },
              spicy: { m: '🔥 Spicy', sub: 'Slightly cheeky' },
              unhinged: { m: '⚡ Wild', sub: 'Pure peak chaos' },
            };
            const colMap = {
              chill: 'border-[#00F5D4] shadow-[0_0_15px_rgba(0,245,212,0.45)]',
              spicy: 'border-[#F15BB5] shadow-[0_0_15px_rgba(241,91,181,0.45)]',
              unhinged: 'border-[#9B5DE5] shadow-[0_0_15px_rgba(155,93,229,0.45)]',
            };

            return (
              <button
                key={v}
                type="button"
                onClick={() => onUpdateVibe(v)}
                className={`py-3.5 px-1 rounded-2xl bg-card-surf/35 border text-center transition-all cursor-pointer ${
                  isSelected
                    ? `${colMap[v]} bg-card-surf border-2`
                    : 'border-white/10 hover:border-white/20'
                }`}
              >
                <div className={`font-display text-sm font-bold ${isSelected ? 'scale-105' : 'text-text-muted'}`}>
                  {labelsMap[v].m}
                </div>
                <div className="text-[10px] text-text-muted mt-1 select-none leading-none opacity-80">
                  {labelsMap[v].sub}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="w-full flex gap-3 mt-auto">
        <button
          onClick={onBack}
          type="button"
          className="flex-1 py-3.5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-2xl font-display text-text-muted font-bold tracking-wider cursor-pointer active:scale-95 transition-all text-sm"
          id="btn-back-setup"
        >
          BACK
        </button>
        <button
          onClick={onNext}
          disabled={!isValid}
          type="button"
          style={{
            background: isValid ? 'linear-gradient(90deg, #9B5DE5, #F15BB5)' : '',
            opacity: isValid ? 1 : 0.45,
          }}
          className="flex-[2] py-3.5 bg-white/10 text-white rounded-2xl font-display font-bold tracking-wider cursor-pointer active:scale-95 transition-all shadow-[0_0_15px_rgba(241,102,181,0.25)] text-sm"
          id="btn-confirm-players"
        >
          CONTINUE
        </button>
      </div>

      {!isValid && (
        <p className="text-[11px] font-sans text-text-muted/60 mt-3 select-none">
          ⚠️ Need at least 2 players to start!
        </p>
      )}
    </motion.div>
  );
}
