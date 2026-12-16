import { createAsteroids } from "@/lib/asteroids/engine";
import type { EngineId } from "@/lib/engines/ids";
import type { CreateEngine, GameStats } from "@/lib/engines/types";

interface EngineEntry {
  create: CreateEngine;
  initial: Pick<GameStats, "lives" | "level">; // HUD values before the first report
}

export const ENGINES: Record<EngineId, EngineEntry> = {
  asteroids: { create: createAsteroids, initial: { lives: 3, level: 1 } },
};
