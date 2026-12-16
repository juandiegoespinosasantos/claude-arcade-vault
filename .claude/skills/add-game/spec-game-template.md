# Game spec template

This applies `../spec/template.md` to a game: same sections and writing rules, plus "Game rules".

Fill in every `<placeholder>`. Delete the `<!-- -->` comments and the branches that do not apply.

---

# SPEC NN — <TITLE>: playable game

> **Status:** Draft
> **Depends on:** SPEC 05, SPEC 06
> **Date:** <YYYY-MM-DD>
> **Objective:** <Port `references/started-games/<folder>` | Build <one line idea>> as a native TypeScript canvas engine and make <TITLE> playable, with its leaderboard.

---

## Why this spec exists

<!-- Optional, as in ../spec/template.md. Keep it only if this game breaks a project pattern. -->

<Reason.>

---

## Scope

**In:**

- An engine in `lib/<id>/` that follows `.claude/skills/add-game/engine-contract.md`, registered in `lib/engines/`.
- <Gameplay: one bullet per rule or feature.>
- <Look, assets and sound.>
- <What replaces each part of the reference that cannot be carried over.>
- Catalog: <upgrade the entry `<id>` | new entry `<id>` with a `.cover-<id>` cover>.
- Leaderboard: scores saved through the existing `submitScore`, shown on the detail page and in the Hall of Fame.

**Out of scope (for future specs):**

- Touch controls, gamepad, key remapping, keyboard pause.
- Real authentication and anti-cheat.
- Changes to the player screen, the leaderboard screens or the database schema beyond this game.
- Changes to `references/started-games/`.
- <Features of the source left out.>

---

## Game rules

- **Goal and end:** <how the game ends; whether it can be won>
- **Controls:** <key → action>
- **Scoring:** <event → points>
- **Lives:** <number | none (`lives: null`)>
- **Levels:** <what raises the level and what changes>
- **Key constants:** <sizes, speeds, timers>

---

## Data model

No schema change. The migration `supabase/migrations/<timestamp>_<id>_game.sql`:

- Recreates `games_engine_check` with every current engine id plus `<id>`.
- <Upgrade: `update public.games set engine = '<id>', controls = '<controls>'` and any new description | New: `insert` the row with all its columns and `sort_order` <n>.>
- <New entry, or seeds out of scale: 15 `is_seed = true` scores, literal values between <min> and <max> in steps of <step>, player names taken from the existing seed migration, fixed dates before the spec date. When replacing, first `delete ... where game_id = '<id>' and is_seed`.>

```sql
alter table public.games drop constraint games_engine_check;
alter table public.games add constraint games_engine_check
  check (engine in (<current ids>, '<id>'));
```

---

## Implementation plan

Before step 1, read the relevant guides in `node_modules/next/dist/docs/` (per `AGENTS.md`). Use the `/frontend-design` skill for UI work (per `CLAUDE.md`).

1. **Entities.** Create `lib/<id>/entities.ts`. Check: `npx tsc --noEmit` passes.
2. **Engine.** Create `lib/<id>/engine.ts`. <!-- Split into several runnable steps if it is large. --> Check: `npx tsc --noEmit` and `npm run lint` pass.
3. **Register.** Add `<id>` to `lib/engines/ids.ts` and `lib/engines/registry.ts`<, and assets to `public/games/<id>/`>. Check: `npm run build` passes and nothing changes on screen.
4. **Cover.** <New entry only: add `.cover-<id>` to `app/globals.css`, pure CSS or inline SVG.>
5. **Migration.** Write it and apply it through the Supabase MCP server. If that server is not available, stop and ask the user to apply it. Check: the security advisors report no new issue, and `/juego/<id>/jugar` runs the real game (restart `npm run dev` if the catalog is still cached).
6. **Polish.** Check 375 / 768 / 1280 px, run `npm run lint` and `npm run build`. Screenshots go to `.playwright-screenshots/`.

---

## Acceptance criteria

- [ ] `npm run lint` and `npm run build` finish without errors.
- [ ] `/juego/<id>` shows the cover, the description and the tag "<controls>".
- [ ] `/juego/<id>/jugar` starts a game with score 0, level 01 and <n lives | no "Vidas" block>.
- [ ] <One criterion per control.>
- [ ] <One criterion per scoring event and rule.>
- [ ] The handled keys do not scroll the page while the game runs.
- [ ] "PAUSA" freezes the game and "REANUDAR" continues with no jump.
- [ ] "FIN" and the game's own end both open "FIN DEL JUEGO" with the HUD score, and input stops moving the game.
- [ ] The name field accepts spaces and arrow keys while the modal is open.
- [ ] The canvas shows no score, lives, level or game-over text.
- [ ] "JUGAR DE NUEVO" starts a clean game.
- [ ] After "SALIR" and returning, the game runs at normal speed; on other pages the keys behave normally<, and no sound plays>.
- [ ] "GUARDAR PUNTUACIÓN" adds one row in `scores` with `game_id = '<id>'`, and it appears on the detail page and in the Hall of Fame.
- [ ] ASTEROIDS and one simulated game still work.
- [ ] At 375 px the canvas fits with no horizontal scroll.
- [ ] No console errors or hydration warnings.

---

## Decisions

- **Yes:** <decision and reason>
- **No:** <discarded option and reason>

---

## Risks

<!-- Only real ones. Delete the section if there are none. -->

| Risk | Mitigation |
| --- | --- |
| <risk> | <mitigation> |

---

## What is **not** in this spec

- <Short repeat of the out-of-scope list.>

Each one of those, if it lands, goes in its own spec.
