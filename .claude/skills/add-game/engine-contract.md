# Engine contract

Every playable game meets these rules. The types live in `lib/engines/types.ts`. `lib/asteroids/engine.ts` is the working example.

## Files

| File | Content |
| --- | --- |
| `lib/<id>/engine.ts` | `export const create<Name>: CreateEngine` |
| `lib/<id>/entities.ts` | Types, constants, drawing and math helpers |
| `lib/engines/ids.ts` | Add `<id>` to `ENGINE_IDS` |
| `lib/engines/registry.ts` | Add `{ create, initial: { lives, level } }` |
| `public/games/<id>/` | Images and sounds, only if the game has them |

`<id>` is the catalog id, and the value of `games.engine`.

The player screen, the canvas component, the Server Action and the leaderboards are shared. Do not add a per-game React component, and do not check a `game.id` or an engine id in a component. If a game cannot work within this contract, the spec must say what changes in the contract and why.

## Canvas

- Internal size 800×600. CSS scales it to the 4:3 CRT screen.
- A narrow board (e.g. Tetris) is centered, and panels such as "next piece" are drawn beside it.
- No score, lives, level, "PAUSA" or "GAME OVER" on the canvas. React shows them. Only game-specific information stays (power-up timer, next piece, line count).
- Neon palette: `#00f5ff`, `#ff006e`, `#f5ff00` on black.

## Lifecycle

- No module-level game state. Each call to `create` is an independent game.
- `create` returns synchronously and starts a new game. If assets must load, start the loop when they are ready, and do nothing if `destroy` ran first.
- Restart is a new instance. The engine has no restart function, key or button.
- `destroy` cancels the animation frame and timers, removes every listener (window and canvas) and stops all audio. It is safe to call twice.

## Callbacks

- `onStats({ score, lives, level })`: once on start, then only when a value changes.
- `onGameOver(finalScore)`: exactly once. Winning the game also calls it.
- `lives: null` for a game without lives, which hides the "Vidas" HUD. `0` shows "—".
- `level` is 1 or more.
- `score` is an integer from 0 to `SCORE_LIMITS.maxScore` (`lib/scores.ts`). Other values are rejected when saved.

## Input

- The engine owns its keyboard and mouse input.
- `preventDefault` only for the keys the game handles, and only while it is running.
- While paused or after game over, ignore input, so the name field and the page work.
- No pause key: the engine cannot tell React that it paused. "PAUSA" and "FIN" call `pause`.
- `pause` clears held keys. `resume` resets the frame timestamp, so there is no time jump.
- Mouse positions are converted from the CSS size to the 800×600 space with `getBoundingClientRect`.
