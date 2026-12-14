# Instructions for coding agents

Read these before changing anything:

1. [HANDOFF.md](HANDOFF.md): what changed last and why, how the pictures and animations are built, and which checks remain open.
2. [CLAUDE.md](CLAUDE.md): the current decisions, where to tune each one, and the verification steps. Despite its name it is the shared page for every contributor.
3. [README.md](README.md) for the player's view, and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the subject contract and the save format.
4. [docs/ANIMATION_PLAN.md](docs/ANIMATION_PLAN.md) before touching a crossing, an effect or a reward animation. It holds the rules every crossing must meet and the original review. See the handoff for what shipped and which art ideas are still open.

Rules that always apply:

- Start from the latest `main` on a fresh branch and open a pull request. The owner merges unless they ask otherwise.
- Run every test suite with `for t in tests/*.test.mjs; do node "$t"; done`, then play the changed screens in a browser.
- No build step, dependencies, accounts, analytics or network calls. The game is plain ES modules, local PNG illustrations, SVG and Canvas animation, and synthesised sound.
- Every new text needs Finnish and English. Finnish comes first.
- The game is for a six-year-old. Keep reading demands low and maths untimed.
- The repository is public. Keep names, photos, save backups and other family details out of it.
- When behaviour changes, update the affected row in CLAUDE.md and the player instructions in README.md.
