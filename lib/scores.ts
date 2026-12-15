export interface ScoreRow {
  id: number;
  rank: number;
  name: string;
  score: number;
  date: string; // "DD/MM/YYYY", formatted in UTC
}

// UTC on both sides, so server and browser never disagree.
export function formatScoreDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  });
}

export const SCORE_LIMITS = { name: 10, maxScore: 10_000_000 } as const;

export interface ScoreInput {
  gameId: string;
  name: string;
  score: number;
}

export type SubmitScoreResult =
  | { ok: true }
  | { ok: false; error: "VALIDATION" | "RATE_LIMIT" | "SAVE_FAILED" };

export const SCORE_ERROR_MESSAGES: Record<
  Extract<SubmitScoreResult, { ok: false }>["error"],
  string
> = {
  VALIDATION: "PUNTUACIÓN NO VÁLIDA. REVISA TU NOMBRE.",
  RATE_LIMIT: "DEMASIADOS ENVÍOS. ESPERA UNOS MINUTOS.",
  SAVE_FAILED: "NO SE PUDO GUARDAR. INTÉNTALO DE NUEVO.",
};

const CONTROL_RE = /\p{Cc}/u;

/** Returns the cleaned input, or null when any field is invalid. */
export function validateScore(raw: unknown): ScoreInput | null {
  if (typeof raw !== "object" || raw === null) return null;
  const { gameId, name, score } = raw as Record<string, unknown>;

  if (typeof gameId !== "string" || !gameId) return null;
  if (typeof name !== "string") return null;
  if (typeof score !== "number" || !Number.isInteger(score)) return null;
  if (score < 0 || score > SCORE_LIMITS.maxScore) return null;

  const clean = name.trim().toUpperCase();
  // Count code points, as the database does.
  const length = [...clean].length;
  if (length < 1 || length > SCORE_LIMITS.name) return null;
  if (CONTROL_RE.test(clean)) return null;

  return { gameId, name: clean, score };
}
