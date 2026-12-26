# Nextgolia

A free browser game about Mongolia's economy, in English and Mongolian. You lead the country from 2027 to 2050. Mining pays the bills today, but that money won't last forever. **What do you build before the mine runs out?**

The game is based on Vision 2050, Mongolia's real long-term development policy.

**Status:** version 2 is ready to test. It has 8 turns and five regions, and lives in [game/](game/README.md). Nextgolia is a working name.

## Where things are

| File | What it is | Who looks after it |
|---|---|---|
| [content/economics.md](content/economics.md) | Money, trade, jobs, skills | Economics owner |
| [content/factories-energy-pollution.md](content/factories-energy-pollution.md) | Factories, power, air, grassland | Factories owner |
| [docs/game-plan.md](docs/game-plan.md) | How the game works | Both |
| [docs/vision-2050.md](docs/vision-2050.md) | The real policy goals and targets | Both |
| [game/](game/README.md) | The game itself | Both |
| [CLAUDE.md](CLAUDE.md) | Rules that both of our Claudes follow | Both |

## How to change something

You don't need to know how to code.

1. Open [Claude Code](https://claude.ai/code) and pick `nextgolia`.
2. Say which side you are on and what you want. For example: "I'm the factories owner. Fill in the cost and downside for the wind project, with sources."
3. Claude makes the change on a separate copy, called a **branch**, and opens a **pull request**. That is a page showing exactly what would change.
4. Read it. If it touches a shared file or the other person's file, ask them to read it too.
5. Press **Merge**. The change is now in the main version for both of you.

If GitHub says there is a **conflict**, you both changed the same lines. Ask your Claude to explain the two versions, then choose together.

This repository is public. Don't put private information in it.
