"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { submitScore } from "@/app/juego/[id]/jugar/actions";
import { useAuth } from "@/components/auth-provider";
import { GameCanvas } from "@/components/game-canvas";
import { ENGINES } from "@/lib/engines/registry";
import type { Game } from "@/lib/games";
import { SCORE_ERROR_MESSAGES, type SubmitScoreResult } from "@/lib/scores";

const LIVES = 3;
const POINTS_PER_LEVEL = 2500;

type SaveState =
  | { status: "idle" | "saving" | "saved" }
  | { status: "error"; error: Extract<SubmitScoreResult, { ok: false }>["error"] };

export function GamePlayer({ game }: { game: Game }) {
  const { user, saveScore } = useAuth();
  const [score, setScore] = useState(0);
  const [paused, setPaused] = useState(false);
  // "quit" = ended with FIN; "died" = the engine reported game over.
  const [over, setOver] = useState<"quit" | "died" | null>(null);
  // Lives and level reported by a real engine.
  const initialVitals = game.engine
    ? ENGINES[game.engine].initial
    : { lives: LIVES, level: 1 };
  const [vitals, setVitals] = useState(initialVitals);
  // Each run is a new engine instance.
  const [run, setRun] = useState(0);
  // null = not edited yet; falls back to the logged-in user (read after mount) or guest.
  const [nameInput, setNameInput] = useState<string | null>(null);
  const [save, setSave] = useState<SaveState>({ status: "idle" });
  // Changes with every run, so a late save result cannot touch the next game.
  const saveRunRef = useRef(0);
  // A retry must not add a second local entry.
  const storedLocallyRef = useRef(false);

  const name = nameInput ?? user?.name ?? "INVITADO";
  const isReal = game.engine !== undefined;
  const lives = isReal ? vitals.lives : LIVES;
  const level = isReal
    ? vitals.level
    : 1 + Math.floor(score / POINTS_PER_LEVEL);

  // Simulated score ticker for games without a real engine. Starts in an effect to avoid hydration mismatch.
  useEffect(() => {
    if (isReal || over || paused) return;
    const t = setInterval(
      () => setScore((s) => s + Math.floor(10 + Math.random() * 90)),
      220,
    );
    return () => clearInterval(t);
  }, [isReal, over, paused]);

  const resetRun = () => {
    setPaused(false);
    setOver(null);
    setSave({ status: "idle" });
    saveRunRef.current += 1;
    storedLocallyRef.current = false;
  };

  const restart = () => {
    setScore(0);
    setRun((r) => r + 1);
    resetRun();
  };

  // The guards stop a focused button from acting behind the game-over modal.
  const togglePause = () => {
    if (!over) setPaused((p) => !p);
  };
  const quit = () => {
    if (!over) setOver("quit");
  };

  const handleSave = async () => {
    if (!storedLocallyRef.current) {
      saveScore({ game: game.id, score, name });
      storedLocallyRef.current = true;
    }
    // Simulated scores stay in this browser.
    if (!isReal) {
      setSave({ status: "saved" });
      return;
    }

    const saveRun = saveRunRef.current;
    setSave({ status: "saving" });
    let result: SubmitScoreResult;
    try {
      result = await submitScore({ gameId: game.id, name, score });
    } catch {
      // The request itself failed, e.g. the connection dropped.
      result = { ok: false, error: "SAVE_FAILED" };
    }
    if (saveRun !== saveRunRef.current) return;
    setSave(
      result.ok
        ? { status: "saved" }
        : { status: "error", error: result.error },
    );
  };

  const saving = save.status === "saving";

  return (
    <div className="av-player fade-in">
      <div className="player-hud">
        <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
          <div className="hud-stat">
            <div className="l">Jugador</div>
            <div className="v" style={{ color: "var(--ink)" }}>
              {name}
            </div>
          </div>
          <div className="hud-stat">
            <div className="l">Puntuación</div>
            <div className="v">{score.toLocaleString("es-ES")}</div>
          </div>
          {lives !== null && (
            <div className="hud-stat lives">
              <div className="l">Vidas</div>
              <div className="v">
                {lives > 0 ? "♥ ".repeat(lives).trim() : "—"}
              </div>
            </div>
          )}
          <div className="hud-stat level">
            <div className="l">Nivel</div>
            <div className="v">{String(level).padStart(2, "0")}</div>
          </div>
        </div>
        <div className="hud-actions">
          <button className="btn yellow" onClick={togglePause}>
            {paused ? "REANUDAR" : "PAUSA"}
          </button>
          <button className="btn magenta" onClick={quit}>
            FIN
          </button>
          <Link href={`/juego/${game.id}`} className="btn ghost">
            SALIR
          </Link>
        </div>
      </div>

      <div className="crt">
        <div className="crt-screen">
          {game.engine ? (
            <GameCanvas
              key={run}
              engine={game.engine}
              title={game.title}
              // After "died" the engine keeps running so the explosion finishes.
              paused={paused || over === "quit"}
              onStart={resetRun}
              onStats={(stats) => {
                setScore(stats.score);
                setVitals({ lives: stats.lives, level: stats.level });
              }}
              onGameOver={(finalScore) => {
                setScore(finalScore);
                setOver("died");
              }}
            />
          ) : (
            <div className="game-arena">
              <div className="grid-floor"></div>
              <div className="enemy e1"></div>
              <div className="enemy e2"></div>
              <div className="enemy e3"></div>
              <div className="player-ship"></div>
            </div>
          )}
          {paused && (
            <div
              className="crt-content"
              style={{ background: "rgba(0,0,0,0.6)", zIndex: 5 }}
            >
              <div>
                <div className="pixel neon-yellow" style={{ fontSize: 22 }}>
                  EN PAUSA
                </div>
                <div
                  className="mono"
                  style={{
                    fontSize: 11,
                    color: "var(--ink-dim)",
                    marginTop: 10,
                    letterSpacing: "0.16em",
                  }}
                >
                  PULSA REANUDAR PARA CONTINUAR
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="crt-bottom">
          <span className="led">SEÑAL OK</span>
          <span>{game.title} · CRT-83 · 60 HZ</span>
          <span>CARGA · 1MB</span>
        </div>
      </div>

      {over && (
        <div className="modal-bd">
          <div className="modal">
            <h2>FIN DEL JUEGO</h2>
            <div className="final-label">PUNTUACIÓN FINAL</div>
            <div className="final">{score.toLocaleString("es-ES")}</div>
            {save.status !== "saved" ? (
              <>
                <div className="input-row">
                  <input
                    value={name}
                    onChange={(e) =>
                      setNameInput(e.target.value.toUpperCase().slice(0, 10))
                    }
                    placeholder="TUS INICIALES"
                    aria-label="Tus iniciales"
                    disabled={saving}
                  />
                  <button
                    className="btn yellow"
                    onClick={handleSave}
                    disabled={saving || !name.trim()}
                  >
                    {saving
                      ? "GUARDANDO…"
                      : save.status === "error"
                        ? "REINTENTAR"
                        : "GUARDAR PUNTUACIÓN"}
                  </button>
                </div>
                {save.status === "error" && (
                  <p className="save-error" role="alert">
                    {SCORE_ERROR_MESSAGES[save.error]}
                  </p>
                )}
              </>
            ) : (
              <div className="toast-saved">▸ PUNTUACIÓN GUARDADA_</div>
            )}
            <div className="actions">
              <button className="btn" onClick={restart}>
                JUGAR DE NUEVO
              </button>
              <Link href="/biblioteca" className="btn magenta">
                VOLVER AL VAULT
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
