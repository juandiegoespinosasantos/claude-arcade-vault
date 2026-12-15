"use server";

import { updateTag } from "next/cache";
import { clientIp } from "@/lib/client-ip";
import { getGame } from "@/lib/games-data";
import { rateLimit, SCORE_RATE } from "@/lib/rate-limit";
import {
  validateScore,
  type ScoreInput,
  type SubmitScoreResult,
} from "@/lib/scores";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Saves a score of a game with a real engine.
 * Order: validation -> game check -> rate limit -> insert -> cache invalidation.
 */
export async function submitScore(
  input: ScoreInput,
): Promise<SubmitScoreResult> {
  const score = validateScore(input);
  if (!score) return { ok: false, error: "VALIDATION" };

  try {
    const game = await getGame(score.gameId);
    if (!game?.engine) return { ok: false, error: "VALIDATION" };

    const { max, windowMs } = SCORE_RATE;
    if (!rateLimit(`score:${await clientIp()}`, max, windowMs)) {
      return { ok: false, error: "RATE_LIMIT" };
    }

    const { error } = await createAdminClient().from("scores").insert({
      game_id: score.gameId,
      player_name: score.name,
      score: score.score,
    });
    if (error) {
      console.error("[scores] Insert error:", error);
      return { ok: false, error: "SAVE_FAILED" };
    }
  } catch (err) {
    console.error("[scores] Unexpected save failure:", err);
    return { ok: false, error: "SAVE_FAILED" };
  }

  updateTag("game-stats");
  updateTag(`scores:${score.gameId}`);
  return { ok: true };
}
