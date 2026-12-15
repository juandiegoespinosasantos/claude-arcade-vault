"use client";

import { useEffect, useState } from "react";
import { formatScoreDate, type ScoreRow } from "@/lib/scores";
import { createClient } from "@/lib/supabase/client";

/** Best saved score of a name in a game, with its real rank. Null if there is none. */
async function fetchPersonalBest(
  gameId: string,
  name: string,
): Promise<ScoreRow | null> {
  const supabase = createClient();

  const { data: best, error } = await supabase
    .from("scores")
    .select("id, player_name, score, created_at")
    .eq("game_id", gameId)
    .eq("player_name", name)
    .order("score", { ascending: false })
    .order("created_at", { ascending: true })
    .order("id", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!best) return null;

  // Rows ahead of it, in the same order as the leaderboard.
  const { score, id } = best;
  const at = `"${best.created_at}"`;
  const { count, error: countError } = await supabase
    .from("scores")
    .select("id", { count: "exact", head: true })
    .eq("game_id", gameId)
    .or(
      `score.gt.${score},` +
        `and(score.eq.${score},created_at.lt.${at}),` +
        `and(score.eq.${score},created_at.eq.${at},id.lt.${id})`,
    );
  if (countError || count === null) {
    throw new Error(countError?.message ?? "Missing rank count");
  }

  return {
    id,
    rank: count + 1,
    name: best.player_name,
    score,
    date: formatScoreDate(best.created_at),
  };
}

// Mount with a key per game and name, so a previous result is never shown.
export function PersonalBest({
  gameId,
  gameTitle,
  name,
  delay,
}: {
  gameId: string;
  gameTitle: string;
  name: string;
  delay: number;
}) {
  const [result, setResult] = useState<{ row: ScoreRow | null } | "error">();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let stale = false;
    fetchPersonalBest(gameId, name).then(
      (row) => !stale && setResult({ row }),
      () => !stale && setResult("error"),
    );
    return () => {
      stale = true;
    };
  }, [gameId, name, attempt]);

  if (result === "error") {
    return (
      <div className="data-error" role="alert">
        <p className="pixel neon-magenta">NO SE PUDIERON CARGAR LOS DATOS.</p>
        <button
          type="button"
          className="btn yellow"
          onClick={() => {
            setResult(undefined);
            setAttempt((n) => n + 1);
          }}
        >
          REINTENTAR
        </button>
      </div>
    );
  }

  const row = result?.row;
  if (!row) return null;

  return (
    <>
      <div className="tr you-label">▸ TU MEJOR MARCA EN {gameTitle}</div>
      <div className="tr you" style={{ animationDelay: `${delay}ms` }}>
        <div className="rk" style={{ color: "var(--yellow)" }}>
          #{String(row.rank).padStart(2, "0")}
        </div>
        <div className="pl" style={{ color: "var(--yellow)" }}>
          {row.name}
        </div>
        <div
          className="sc"
          style={{
            color: "var(--yellow)",
            textShadow: "0 0 6px rgba(245,255,0,0.5)",
          }}
        >
          {row.score.toLocaleString("es-ES")}
        </div>
        <div className="dt">{row.date}</div>
      </div>
    </>
  );
}
