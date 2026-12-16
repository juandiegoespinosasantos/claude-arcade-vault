// The contract between a game engine and the player screen.
// See .claude/skills/add-game/engine-contract.md for the rules an engine must follow.

export interface GameStats {
  score: number;
  lives: number | null; // null when the game has no lives
  level: number;
}

export interface GameCallbacks {
  onStats: (stats: GameStats) => void; // on start, then only when a value changes
  onGameOver: (finalScore: number) => void; // exactly once per game
}

export interface GameEngine {
  pause: () => void;
  resume: () => void;
  destroy: () => void; // cancels the animation frame and removes every listener
}

/** Starts a new game immediately. */
export type CreateEngine = (
  canvas: HTMLCanvasElement,
  callbacks: GameCallbacks,
) => GameEngine;
