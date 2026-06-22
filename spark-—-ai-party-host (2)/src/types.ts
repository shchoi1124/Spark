export type Vibe = 'chill' | 'spicy' | 'unhinged';

export type GameMode = 'oracle' | 'would-you-rather' | 'dare' | 'hot-seat' | 'chaos';

export interface Player {
  id: string;
  name: string;
  color: string; // Hex color from our palette
  emoji: string;  // Icon or cartoon avatar
}

export interface GameCard {
  text: string;
  subtext: string;
  choices: string[];
  targetPlayerName: string;
  vibeEmoji: string;
  isFallback?: boolean;
  cardInstanceId?: string;
}

export type Screen = 'splash' | 'setup' | 'select_mode' | 'active_game' | 'share' | 'wrap_up';

export interface HighlightEntry {
  id: string;
  player: Player;
  emoji: string;
  mode: GameMode;
  content: string;
  forfeit?: string;
  round: number;
  timestamp: string;
  starred: boolean;
}

export interface GameState {
  currentScreen: Screen;
  players: Player[];
  activePlayerId: string;
  currentMode: GameMode | null;
  vibe: Vibe;
  currentCard: GameCard | null;
  round: number;
}
