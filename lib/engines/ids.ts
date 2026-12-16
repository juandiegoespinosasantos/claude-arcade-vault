// Ids of the games with a real implementation, as stored in games.engine.
// Safe for server and client code: it imports no engine.

export const ENGINE_IDS = ["asteroids"] as const;

export type EngineId = (typeof ENGINE_IDS)[number];

export function isEngineId(value: unknown): value is EngineId {
  return ENGINE_IDS.includes(value as EngineId);
}
