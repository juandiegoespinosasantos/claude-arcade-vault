"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import type { EngineId } from "@/lib/engines/ids";
import { ENGINES } from "@/lib/engines/registry";
import type { GameCallbacks, GameEngine } from "@/lib/engines/types";

type Props = GameCallbacks & {
  engine: EngineId;
  title: string;
  paused: boolean;
  onStart: () => void; // a fresh engine is about to start a new game
};

/** One mount is one game: change the React `key` to start a new one. */
export function GameCanvas({
  engine,
  title,
  paused,
  onStart,
  onStats,
  onGameOver,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const callbacksRef = useRef({ onStart, onStats, onGameOver });

  // Keeps the latest callbacks without recreating the engine.
  useLayoutEffect(() => {
    callbacksRef.current = { onStart, onStats, onGameOver };
  });

  // Must stay above the pause effect, which needs the engine to exist.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    callbacksRef.current.onStart();
    const instance = ENGINES[engine].create(canvas, {
      onStats: (stats) => callbacksRef.current.onStats(stats),
      onGameOver: (score) => callbacksRef.current.onGameOver(score),
    });
    engineRef.current = instance;
    return () => {
      instance.destroy();
      engineRef.current = null;
    };
  }, [engine]);

  useEffect(() => {
    if (paused) engineRef.current?.pause();
    else engineRef.current?.resume();
  }, [paused]);

  return (
    <canvas
      ref={canvasRef}
      className="game-canvas"
      width={800}
      height={600}
      role="img"
      aria-label={`Campo de juego de ${title}`}
    />
  );
}
