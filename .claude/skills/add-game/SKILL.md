---
name: add-game
description: Writes the spec for a new playable game with its leaderboard, ported from references/started-games/ or designed from scratch, ready for /spec-impl.
disable-model-invocation: true
argument-hint: '<reference folder | game name | short idea>'
allowed-tools: Read, Glob, Grep, Write, AskUserQuestion, Bash(ls:*), Bash(cat:*), Bash(date:*), Bash(wc:*)
---

# /add-game — Spec a new playable game

## Session context

Today's date (use it for the spec header):
!`date +%F`

Existing specs:
!`ls specs/`

Reference games:
!`ls references/started-games/ 2>/dev/null || echo "No reference games"`

Games that already have an engine:
!`cat lib/engines/ids.ts`

---

The game to add is: `$ARGUMENTS`

The output of this command is **one file**, `specs/NN-<id>-game.md`, in `Draft` state. You write no code and apply no migration: the user approves the spec and runs `/spec-impl`. Reply in the user's language; all UI text in the game is Spanish.

`/add-game` is `/spec` specialized for games. Before anything else, read:

- [../spec/SKILL.md](../spec/SKILL.md): the spec method. Follow it.
- [../spec/template.md](../spec/template.md): the sections of a spec and their writing rules.
- [engine-contract.md](engine-contract.md): the rules every engine must meet.
- [spec-game-template.md](spec-game-template.md): the `/spec` template with the game parts already filled in.
- `specs/05-asteroids-game.md`, `specs/06-games-and-leaderboard.md` and the two most recent specs: the project's conventions, the first game and its leaderboard. Where they name Asteroids-only files or types, `lib/engines/` and the contract win.

Read `/spec` from its file; do not invoke it. Its philosophy, hard rules, question style and saving rules apply here. Where the two differ, this skill wins: the phases below replace its command flow, and the description is the game in `$ARGUMENTS`.

If `$ARGUMENTS` is empty, list the reference games and ask which game to add.

## Phase 1 — Find the source

**A reference folder matches** (`tetris` matches `03-tetris`): read all its code, its README and its asset list. Note its rules, constants, controls, scoring and end condition. Then list what cannot be carried over as is: module-level state, listeners never removed, DOM outside the canvas, its own HUD and overlays, pause and restart keys, `localStorage`, level selectors. The spec must say what replaces each one.

**No reference matches:** design the game yourself and describe its rules in full in the spec. A request to copy someone else's commercial game from scratch becomes an original game, with its own name, characters, art, levels and music. Tell the user before asking questions.

## Phase 2 — Match the catalog

The catalog is the `games` table. Read the `supabase/migrations/` files for its rows, the current `engine` check constraint and the highest `sort_order`. If a Supabase MCP server is available, confirm with a `select`.

**The game matches an entry** (same game under another name, e.g. Tetris is `caida`, Arkanoid is `bloque-buster`): upgrade that entry.

- Keep `id`, `title`, `category`, `cover`, `color` and `sort_order`.
- Set `engine` to the id and `controls` to what the game accepts.
- Rewrite `short_description` or `long_description` only where they contradict the real game.
- Compare the seed scores with what a real player can reach. Keep them if they are plausible. If not (a different scale or step), the migration deletes the `is_seed` rows of this game and inserts 15 new ones.

Tell the user which entry you are upgrading.

**No entry matches:** add a new one. `sort_order` is the highest plus one unless the user wants another position. It needs a new `.cover-<id>` CSS class and 15 seed scores. The `id` is a kebab-case URL slug.

If the entry already has an engine, stop: the game is already playable.

## Phase 3 — Ask

This is Phase 2 of `/spec`, and it is never skipped. Ask only what the source and the contract do not settle, in blocks of up to 4 with `AskUserQuestion`, your recommendation first. Typical game topics:

- **Rules:** what scores points, what a level is, whether there are lives, how the game ends.
- **Controls:** keys, and mouse if the source uses it.
- **Assets and sound:** port them, redraw them in neon, or leave them out.
- **Look:** neon recolor (recommended) or the original colors.
- **Catalog:** title, category and color, for new entries only.

Do not ask about anything SPEC 05 or SPEC 06 already decided. Stop asking when you can fill every placeholder in the template without inventing anything.

## Phase 4 — Write and save the spec

This is Phases 3 and 4 of `/spec`: numbering, date, dependencies, `Draft` state, `specs/.spec-config.yml` and the section-by-section fallback when information is missing.

1. The file is `specs/NN-<id>-game.md`.
2. Fill in [spec-game-template.md](spec-game-template.md). Remove its guidance comments and every branch that does not apply.
3. Check the result against the rules in [../spec/template.md](../spec/template.md): verifiable criteria, concrete names, no TODOs, no long code, decisions with reasons. Write concrete values: points, speeds, sizes, keys, seed score range.
4. Report the path, the catalog decision, and the next step: review it, change the state to `Approved`, run `/spec-impl NN-<id>-game`. Then stop.
