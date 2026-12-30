# Reversa — hardened baseline (fork)

This is a **hardened baseline** of [Reversa](https://github.com/sandeco/reversa), maintained in the fork `marcello-morsello/reversa`. Original Reversa by Sandeco; original README and docs remain in [`README.md`](README.md).

The fork starts from the upstream base and integrates its own fixes, tests and hardening changes. It is **not** a mirror of upstream `main`: upstream publishes releases to npm and its GitHub `main` can be behind or differ from the published package. See the divergence warning below.

## Install and update (origin: this repository, not npm)

This fork is distributed **from GitHub**, not from the npm registry; the published `reversa` npm package belongs to upstream. Use the fork spec explicitly:

```bash
npx github:marcello-morsello/reversa install
npx github:marcello-morsello/reversa update
npx github:marcello-morsello/reversa status
```

- Fork package version: `1.3.8-ma2is.1` (above upstream `1.3.7`, so `update` from an upstream install is detected and moves to the fork). Future fork releases bump this version.
- `update` and the skill version notice read the version from `https://raw.githubusercontent.com/marcello-morsello/reversa/main/package.json` instead of `registry.npmjs.org/reversa/latest`.
- Always run the fork spec, never `npx reversa`, or you get upstream's package.

> [!WARNING]
> ### Upstream divergence: npm × GitHub
>
> Upstream releases obtained from **npm** and from **GitHub can differ**. Example (2026-12-29): npm `reversa@1.3.7` was published from commit `a145ecda` (not present on GitHub), while GitHub `main` is still 1.3.6; branch `chore/sync-impeccable` also bumps to 1.3.7 with a different Impeccable version. Treat npm and GitHub as separate sources and check provenance before comparing or upgrading. Evidence, policy and the suggested upstream fix: [`docs/upstream-divergence/`](docs/upstream-divergence/README.md). Reported upstream as [sandeco/reversa#138](https://github.com/sandeco/reversa/issues/138).

## Statistics

Snapshot collected: **2026-12-30T02:36:48Z** (UTC).

| Metric | Value |
|---|---|
| Baseline commit | `1cb8c4e5` (snapshot) |
| Fork package version | `1.3.8-ma2is.1` |
| Upstream GitHub `main` reference | `0d4e01d` (1.3.6) |
| Ahead of upstream `main` | **308 commits** (0 behind) |
| Diverging files | **245** |
| Diff vs upstream `main` | **+6,568 / −3,038** lines |
| Minimal hardening PRs open upstream | **85** |
| Hardening PRs merged by upstream | **0** (12 closed without merge/superseded) |
| Regression test files in `tests/` | **89** (this fork created the suite; upstream has no `tests/` directory) |
| Test cases | **222** — 220 pass, 2 skipped (pwsh), 0 fail |

Full hardening inventory and refresh instructions: [`docs/upstream-divergence/hardening-stats.md`](docs/upstream-divergence/hardening-stats.md).

## What is hardened here

- **Installer / uninstall:** constrained paths and symlinks, removes only tracked/intact files, preserves modified skills and user files, cleanup markers, reinstall/update preservation.
- **Update:** records the running local package version, coherent version markers, refuses downgrade, fetch timeout, preserves modified manifest entries.
- **Hook / policy:** fails closed on malformed input, protects policy config and path identities, project-root and path normalization, policy edit restrictions.
- **Skills / docs:** checked command/producer references, agents-help catalog consistency, installation docs, missing templates and resources.
- **Front-end / vendor:** Impeccable v4.13.22 via branch `chore/sync-impeccable` with catalog regeneration.
- **Regression suite:** 89 test files covering the fixes above.
- **Distribution origin:** GitHub fork (`npx github:marcello-morsello/reversa`), no npm publication; fork version `1.3.8-ma2is.1`.

## Policy

- **Take what is useful, evaluate, fix, integrate locally.** We do not depend on upstream merging or publishing its source to keep our baseline working.
- New corrections start from `upstream/main` or a concrete upstream branch, and are proposed as minimal PRs; integration into this baseline uses merge commits (history preserved, never squash/rebase/force-push).
- **Partial imports with provenance:** good ideas from npm/upstream are reimplemented in our own partial PRs, not merged wholesale. Recorded in [`docs/upstream-divergence/partial-imports.md`](docs/upstream-divergence/partial-imports.md).
- Nothing new is integrated before a read-only evaluation (inventory, overlap, conflicts, tests) and owner authorization; see [`docs/upstream-divergence/README.md`](docs/upstream-divergence/README.md).

## Verify

```bash
npm ci
npm test          # or: node --test tests/*.test.mjs
```

Requirements: Node.js 18+. The upstream documentation in [`README.md`](README.md) still applies to the Reversa product itself.
