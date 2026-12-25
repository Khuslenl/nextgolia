# Guide for Claude

Two students are making this game, each with their own Claude. Neither should need to code. Follow these rules so the two Claudes don't undo each other's work.

## Before you start

- Read `docs/game-plan.md`, then the content file for the side you are working on.
- **Don't write game code until an owner clearly asks you to start building.** Then build only the version they ask for, stop, and report.
- If you can't tell which owner you are talking to and it matters, ask.

## Who decides what

| Area | File | Decided by |
|---|---|---|
| Economics | `content/economics.md` | Economics owner |
| Factories, energy, pollution | `content/factories-energy-pollution.md` | Factories owner |
| Plan, policy targets, this guide | `docs/`, `CLAUDE.md`, `README.md` | Both |

- Don't edit the other owner's file unless your owner asks. If you do, say so at the top of the pull request.
- If a change affects the other side (for example, a factory that needs more power), name the effect in the pull request.
- Don't settle anything listed under "Still to decide" in the plan yourself. Suggest an answer and ask.

## Making a change

1. Start from the latest `main`.
2. Work on a new branch. Never push straight to `main`.
3. Keep each pull request to one topic. Don't reformat lines you aren't changing, because that causes conflicts.
4. Describe the change in plain words: what changed, why, and what to check.
5. Leave the merge to the owners. For shared files, ask that both read it first.
6. On a conflict, show both versions in plain words and let the owners choose.

## Numbers and facts

Label every number with one of these:

- **real data**: published by a source. Needs the year and a link.
- **estimate**: worked out from real data. Show how.
- **game rule**: made up so the game plays well. Say so.

Never invent a statistic or a source. If you haven't opened the source and seen the number, leave the cell as `TODO`. Prefer the World Bank, IMF, National Statistics Office of Mongolia, WHO and UN. A policy target is a goal, not a measurement, so never present one as a fact about today.

## Writing

- Explain things to the owners in plain words, and define any technical term you need.
- Game text is short and natural, for players aged 14 to 22.
- All game text exists in English and Mongolian. Mark Mongolian you are unsure of with `[CHECK MN]`.
- Don't use real politicians, parties or companies. Use original art only.
- This is a simplified model, not a prediction or policy advice. The game must say so.
- The repository is public: no names, emails, schools, passwords or keys.

## When building starts

- Start with one self-contained HTML file that works in a phone browser.
- Keep Mongolia's data separate from the game engine, so other countries can be added.
- Keep all game text in one easy-to-edit section.
- No login and no personal data. Save progress on the device if possible, and keep working if saving fails.
