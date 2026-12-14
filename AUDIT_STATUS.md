# MegaXolotls battle audit status

Updated: 2026-12-14

Baseline checked: `main` at `368b73efc452988d67b64dc012bcfb47764c752a`.

## Findings

| # | Finding from the historical review | Baseline verification | Patch |
|---|---|---|---|
| 1 | “18 types” had only 16 | Stale: the baseline already contained 18 canonical, 5 custom and 4 legacy types (27 total) plus a square matrix. | Preserved all 27 values and centralized the type union in `shared/elementalTypes.ts`. |
| 2 | Battle used the old six-type matcher | Confirmed in `useBattleLogic.ts`. | The battle engine now resolves damage through the expanded type matrix. |
| 3 | Damage ignored the move element | Confirmed. | Matchup uses `Move.elementalType`; STAB compares the move element with the attacking creature type. |
| 4 | Type contracts diverged | Confirmed duplicate unions in shared move data and client code. | Both now import one shared `ElementalType`. |
| 5 | Particles were not connected | Partly stale: `ParticleEffect` and `DamagePopup` already rendered; `ImpactEffect` was unused and completion timers restarted on parent rerenders. | Wired impact rings to successful hits and stabilized animation completion callbacks. |
| 6 | LIP rewards were isolated | Confirmed: hook had no consumer and did not load storage automatically. | Battle end now displays and persists browser-local demo points with a cooldown. These are **not on-chain LIP tokens**. |
| 7 | `onBattleEnd` was not called | Confirmed. | Callback fires once per completed battle and can fire again after reset. |
| 8 | AI ignored energy | Confirmed: it shared the player move pool and chose randomly without affordability checks. | AI now has an independent demo pool, filters by PP/energy and falls back to Struggle. |
| 9 | PP was never consumed | Confirmed. | Player and AI inventories decrement PP after each move; depleted moves leave the usable list. |

## Important boundary

There is no verified battle-to-contract LIP claim/mint flow in this repository baseline.
The reward feature patched here is explicitly a browser-local demo ledger. Do not treat it as
a wallet balance, transferable asset, or token mint.

## Validation added

- Shared registry and complete 27 x 27 matchup coverage.
- Move-element effectiveness and creature-type STAB.
- Neutral fallback for untyped moves.
- No direct damage for status moves.
- AI PP/energy eligibility and Struggle fallback.
- PP consumption.
- Client test files are now included by Vitest.

The GitHub API was used to prepare this patch because this execution environment could not
clone the repository. Local dependency installation, `pnpm check`, `pnpm test` and
`pnpm build` were therefore not executed in this session. CI must pass before merging.


## Additional regression discovered by enabling client tests

The newly enabled client test suite exposed an older catalogue bug: `getMovesByLevel`
always injected Struggle, even when the requested level had no learned moves, and also
made the high-level catalogue larger than `AXOLOTL_MOVES`. The fallback now lives only
in `getAvailableBattleMoves`, where it belongs. The catalogue function returns learned
moves only, matching its name and its existing tests.


## CI result

GitHub Actions run [#49240586473](https://github.com/Tamigucho/megaxolotls/actions/runs/49240586473)
passed on commit `f8c4e23a724109f44ad67b2ad6e3adadabbe24db`:
`pnpm check`, `pnpm test` (94 tests), and `pnpm build` all succeeded.
The commands were executed by GitHub Actions; this tool session did not run them locally.
