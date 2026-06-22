import { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { Player, GameCard, GameMode, Vibe, Screen, HighlightEntry } from './types';
import ParticleBackground from './components/ParticleBackground';
import Splash from './components/Splash';
import PlayerSetup from './components/PlayerSetup';
import GameModeSelect from './components/GameModeSelect';
import ActiveGame from './components/ActiveGame';
import ShareCardView from './components/ShareCardView';
import HighlightReel from './components/HighlightReel';
import WrapUp from './components/WrapUp';
import { playTapSound } from './utils/soundEffects';

export const gameState = {
  players: [] as Player[],
  vibe: 'spicy' as Vibe,
  round: 1,
  activePlayerIndex: 0,
  currentMode: null as GameMode | null,
  currentCard: null as GameCard | null,
  scores: {} as Record<string, number>,
  highlights: [] as HighlightEntry[],
};

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('splash');
  const [players, setPlayers] = useState<Player[]>(gameState.players);
  const [activePlayerIndex, setActivePlayerIndex] = useState<number>(gameState.activePlayerIndex);
  const [vibe, setVibe] = useState<Vibe>(gameState.vibe);
  const [currentMode, setCurrentMode] = useState<GameMode | null>(gameState.currentMode);
  const [currentCard, setCurrentCard] = useState<GameCard | null>(gameState.currentCard);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [round, setRound] = useState<number>(gameState.round);
  const [scores, setScores] = useState<Record<string, number>>(gameState.scores);
  const [highlights, setHighlights] = useState<HighlightEntry[]>(gameState.highlights);
  const [showHighlights, setShowHighlights] = useState<boolean>(false);

  useEffect(() => {
    const handleGlobalClick = (event: MouseEvent) => {
      try {
        const target = event.target as HTMLElement;
        if (!target) return;
        const isButton = target.closest('button');
        const isInteractive = target.closest('.cursor-pointer') || target.closest('[role="button"]');
        if (isButton && (isButton.id === 'btn-done-card' || isButton.className.includes('complete-tap-active'))) return;
        if (isButton || isInteractive) playTapSound();
      } catch (_) {}
    };
    window.addEventListener('click', handleGlobalClick, { capture: true });
    return () => window.removeEventListener('click', handleGlobalClick, { capture: true });
  }, []);

  const handleStartParty = () => setCurrentScreen('setup');
  const handleUpdatePlayers = (p: Player[]) => {
    setPlayers(p); gameState.players = p;
    const nextScores = { ...scores };
    p.forEach((player) => { if (nextScores[player.id] === undefined) nextScores[player.id] = 0; });
    setScores(nextScores); gameState.scores = nextScores;
  };
  const handleUpdateVibe = (v: Vibe) => { setVibe(v); gameState.vibe = v; };
  const handleConfirmPlayers = () => {
    if (players.length >= 2) {
      const randIdx = Math.floor(Math.random() * players.length);
      setActivePlayerIndex(randIdx); gameState.activePlayerIndex = randIdx;
      setCurrentScreen('select_mode');
    }
  };
  const handleBackToSplash = () => setCurrentScreen('splash');
  const handleBackToSetup = () => setCurrentScreen('setup');
  const handleBackToSelectMode = () => setCurrentScreen('select_mode');

  const addHighlight = (player: Player, modeSelected: GameMode, card: GameCard, roundNum: number) => {
    if (!player) return;
    const newEntry: HighlightEntry = {
      id: card.cardInstanceId || Math.random().toString(36).substring(2, 9), player, emoji: player.emoji,
      mode: modeSelected, content: card.text, forfeit: card.subtext || '', round: roundNum,
      timestamp: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }), starred: false,
    };
    gameState.highlights = [newEntry, ...gameState.highlights];
    setHighlights([...gameState.highlights]);
  };

  const fetchCard = async (modeSelected: GameMode, overridePlayerIndex?: number) => {
    setIsLoading(true);
    const actPlayerIdx = overridePlayerIndex !== undefined ? overridePlayerIndex : activePlayerIndex;
    const actPlayer = players[actPlayerIdx] || players[0];
    try {
      const response = await fetch('/api/generate-card', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: modeSelected, players, activePlayer: actPlayer, vibe }),
      });
      if (!response.ok) throw new Error(`API ${response.status}`);
      const cardData = await response.json();
      const newCard: GameCard = {
        cardInstanceId: Math.random().toString(36).substring(2, 9),
        text: cardData.text || `${actPlayer.name}, show us what you've got!`,
        subtext: cardData.subtext || '', choices: cardData.choices || [],
        targetPlayerName: cardData.targetPlayerName || '', vibeEmoji: cardData.vibeEmoji || '✨',
        isFallback: cardData.isFallback || false,
      };
      setCurrentCard(newCard); gameState.currentCard = newCard;
      addHighlight(actPlayer, modeSelected, newCard, round);
    } catch (e) {
      const fallbackPool = [
        `${actPlayer.name}, perform a 30-second dramatic monologue as if you just discovered pizza is alive.`,
        `${actPlayer.name}, you must describe your personality as a weather forecast for the next 45 seconds.`,
        `${actPlayer.name}, act as a news anchor reporting the most boring event of your week with maximum urgency.`,
        `${actPlayer.name}, give a TED Talk about why your least favorite household chore is actually revolutionary.`,
        `${actPlayer.name}, explain the plot of the last show you watched as if it were an ancient myth.`,
        `${actPlayer.name}, you have 30 seconds to convince everyone in the room that you are secretly a robot.`,
        `${actPlayer.name}, narrate everything you do for the next 60 seconds in the voice of a nature documentary.`,
        `${actPlayer.name}, invent and perform a handshake with the person to your left right now.`,
      ];

      const randomIdx = Math.floor(Math.random() * fallbackPool.length);
      const fallbackCard: GameCard = {
        cardInstanceId: Math.random().toString(36).substring(2, 9),
        text: fallbackPool[randomIdx],
        subtext: "Forfeit: Speak only in questions for the next 2 minutes.",
        choices: [], targetPlayerName: '', vibeEmoji: '🎭', isFallback: true,
      };
      setCurrentCard(fallbackCard); gameState.currentCard = fallbackCard;
      addHighlight(actPlayer, modeSelected, fallbackCard, round);
    } finally { setIsLoading(false); }
  };

  const handleSelectMode = (modeChosen: GameMode) => {
    try { setCurrentMode(modeChosen); gameState.currentMode = modeChosen; setCurrentScreen('active_game'); fetchCard(modeChosen); }
    catch (e) { setCurrentScreen('select_mode'); }
  };
  const handleDoneRound = () => {
    try {
      const actPlayer = players[activePlayerIndex];
      if (actPlayer) { const nextScores = { ...scores, [actPlayer.id]: (scores[actPlayer.id] || 0) + 1 }; setScores(nextScores); gameState.scores = nextScores; }
      const nextIdx = (activePlayerIndex + 1) % players.length;
      setActivePlayerIndex(nextIdx); gameState.activePlayerIndex = nextIdx;
      const nextRound = round + 1; setRound(nextRound); gameState.round = nextRound;
      setCurrentScreen('active_game');
      if (currentMode) { fetchCard(currentMode, nextIdx); } else { setCurrentScreen('select_mode'); }
    } catch (e) { setCurrentScreen('active_game'); }
  };
  const handleSkipPrompt = () => {
    try { if (players.length === 0) return; const nextIdx = (activePlayerIndex + 1) % players.length; setActivePlayerIndex(nextIdx); gameState.activePlayerIndex = nextIdx; if (currentMode) fetchCard(currentMode, nextIdx); } catch (e) {}
  };
  const handleRegenerate = () => { try { if (currentMode) fetchCard(currentMode); } catch (e) {} };
  const handleGoShare = () => setCurrentScreen('share');
  const handleWrapUp = () => setCurrentScreen('wrap_up');
  const handleNewGame = () => {
    Object.assign(gameState, { players: [], vibe: 'spicy', round: 1, activePlayerIndex: 0, currentMode: null, currentCard: null, scores: {}, highlights: [] });
    setPlayers([]); setActivePlayerIndex(0); setVibe('spicy'); setCurrentMode(null); setCurrentCard(null); setRound(1); setScores({}); setHighlights([]); setCurrentScreen('setup');
  };
  const isCurrentCardStarred = currentCard
    ? highlights.some((h) => 
        (currentCard.cardInstanceId ? h.id === currentCard.cardInstanceId : h.content === currentCard.text) 
        && h.starred
      )
    : false;
  const handleToggleStarCurrent = () => {
    if (!currentCard) return;
    const existingIdx = gameState.highlights.findIndex((h) => 
      currentCard.cardInstanceId 
        ? h.id === currentCard.cardInstanceId 
        : h.content === currentCard.text
    );
    if (existingIdx !== -1) { gameState.highlights = gameState.highlights.map((h, i) => i === existingIdx ? { ...h, starred: !h.starred } : h); }
    else {
      const actPlayer = players[activePlayerIndex] || players[0];
      gameState.highlights = [{ id: currentCard.cardInstanceId || Math.random().toString(36).substring(2, 9), player: actPlayer, emoji: actPlayer?.emoji || '✨', mode: currentMode || 'oracle', content: currentCard.text, forfeit: currentCard.subtext || '', round, timestamp: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }), starred: true }, ...gameState.highlights];
    }
    setHighlights([...gameState.highlights]);
  };

  return (
    <div className="relative min-h-screen text-white overflow-hidden flex flex-col justify-start">
      <ParticleBackground isLoading={isLoading} />
      <main className="relative z-10 w-full max-w-lg mx-auto flex flex-col justify-between py-6 px-1 flex-1">
        <AnimatePresence mode="wait">
          {currentScreen === 'splash' && <div key="splash" className="w-full"><Splash onStart={handleStartParty} /></div>}
          {currentScreen === 'setup' && <div key="setup" className="w-full"><PlayerSetup players={players} vibe={vibe} onUpdatePlayers={handleUpdatePlayers} onUpdateVibe={handleUpdateVibe} onNext={handleConfirmPlayers} onBack={handleBackToSplash} /></div>}
          {currentScreen === 'select_mode' && <div key="select_mode" className="w-full"><GameModeSelect onSelectMode={handleSelectMode} onBack={handleBackToSetup} onNewGame={handleNewGame} onOpenHighlights={() => setShowHighlights(true)} highlightsCount={highlights.length} /></div>}
          {currentScreen === 'active_game' && currentMode && <div key="active_game" className="w-full"><ActiveGame mode={currentMode} players={players} activePlayerId={players[activePlayerIndex]?.id || ''} round={round} currentCard={currentCard} isLoading={isLoading} vibe={vibe} onBack={handleBackToSelectMode} onDone={handleDoneRound} onSkip={handleSkipPrompt} onRegenerate={handleRegenerate} onShareCard={handleGoShare} scores={scores} onOpenHighlights={() => setShowHighlights(true)} highlightsCount={highlights.length} onToggleStarCurrent={handleToggleStarCurrent} isStarred={isCurrentCardStarred} onWrapUp={handleWrapUp} /></div>}
          {currentScreen === 'share' && <div key="share" className="w-full"><ShareCardView card={currentCard} mode={currentMode || 'oracle'} activePlayer={players[activePlayerIndex]} onNextRound={handleDoneRound} onClose={() => setCurrentScreen('active_game')} onToggleStarCurrent={handleToggleStarCurrent} isStarred={isCurrentCardStarred} /></div>}
          {currentScreen === 'wrap_up' && (
            <div key="wrap_up" className="w-full">
              <WrapUp
                players={players}
                scores={scores}
                highlights={highlights}
                round={round}
                onPlayAgain={() => {
                  gameState.round = 1;
                  gameState.scores = {};
                  gameState.highlights = [];
                  gameState.activePlayerIndex = 0;
                  setRound(1);
                  setScores({});
                  setHighlights([]);
                  setActivePlayerIndex(0);
                  setCurrentScreen('select_mode');
                }}
                onNewGame={handleNewGame}
              />
            </div>
          )}
        </AnimatePresence>
      </main>
      <AnimatePresence>
        {showHighlights && <HighlightReel highlights={highlights} onToggleStar={(id) => { gameState.highlights = gameState.highlights.map((h) => h.id === id ? { ...h, starred: !h.starred } : h); setHighlights([...gameState.highlights]); }} onDelete={(id) => { gameState.highlights = gameState.highlights.filter((h) => h.id !== id); setHighlights([...gameState.highlights]); }} onClearAll={() => { gameState.highlights = []; setHighlights([]); }} onClose={() => setShowHighlights(false)} />}
      </AnimatePresence>
    </div>
  );
}
