# Hardening statistics and inventory

Snapshot collected: **2026-12-30T02:36:48Z** (UTC; 2026-12-29 23:36:48 -03).

## Baseline vs official sources

| Reference | Version | Commit | Date |
|---|---|---|---|
| npm `reversa@latest` (official release) | 1.3.7 | `a145ecda027d` (not on GitHub) | published 2026-12-07T00:39:04Z |
| GitHub `sandeco/reversa` main (secondary) | 1.3.6 | `0d4e01d9f289` | 2026-10-21T15:26:52Z |
| Our baseline `marcello-morsello/reversa` main | 1.3.8-ma2is.1 | `1cb8c4e5` | 2026-12-29T02:36Z |

- Ahead of GitHub main: **308 commits**, **0 behind**.
- Files differing from GitHub main: **245**; **+6568 / -3038** lines (GitHub compare API).
- Upstream PRs by us: **85 open**, **0 merged upstream**, **12 closed without merge** (superseded).
- Regression test files in our `tests/`: **89**; last full local run: **220 pass, 2 skipped (pwsh), 0 fail** of 222.

## Hardening inventory (minimal PRs proposed upstream)

Each open PR below is one hardening item. The hardened fork baseline integrates the corresponding fixes (with regression tests where applicable); upstream merge is not required for our baseline.

| PR | Hardening |
|---|---|
| #44 | fix(uninstall): detect modified skills tracked as directories |
| #45 | fix(forward): correct PROJECT_ROOT in all forward scripts |
| #46 | fix(uninstall): do not delete modified files inside .reversa |
| #48 | fix(update): write the local package version after updating |
| #49 | fix(installer): normalize manifest paths to POSIX separators |
| #52 | fix(installer): declare yoctocolors-cjs as an explicit dependency |
| #53 | fix(installer): escape TOML values and write the installed version |
| #54 | fix(docs): render navigation with safe DOM APIs |
| #55 | test(installer): exercise Writer.installSkill in transport smoke test |
| #56 | fix(cli): handle CRLF mermaid blocks and --output containing = |
| #60 | fix(installer): set executable bit on forward shell scripts |
| #61 | fix(installer): include reversa-extract-soul in DISCOVERY_CORE |
| #62 | fix(agent): unify doc_level default and remove dead Tracer reference |
| #63 | fix(agents): correct broken relative reference paths |
| #64 | fix(sync): validate --tag in sync-impeccable |
| #65 | fix(highcharts): harden CSV/number parsing and analysis |
| #67 | fix(uninstall): classify all engine entry files and list writable folders |
| #68 | fix(installer): include all writable folders in .gitignore |
| #70 | fix(ci): cover lib/templates and code-express; remove hardcoded personal path |
| #71 | docs: document reversa-config, bundled frontend and remove duplicate verifier |
| #72 | chore: remove dead code/imports and add timeout to registry fetch |
| #73 | fix(hook): consolidate the five check-legacy-policy fixes (BUG-01, -02, -10, -11, -17) |
| #74 | fix(update): consolidate manifest preservation and prefix-boundary fixes (BUG-03, BUG-07) |
| #76 | fix(installer): update config, state and skills on reinstall without data loss |
| #77 | fix(update): process shared skills dirs and entry files only once |
| #78 | fix(agents-help): add clean catalog of all agents and align short engine templates |
| #79 | fix(installer): propagate forward_folder and build setup.json as JSON |
| #80 | fix(hook): separate policy folders from mutable state |
| #81 | fix(uninstall): preserve untracked files under .reversa |
| #82 | fix(uninstall): prune empty skill parents created by install |
| #83 | fix(cli): disambiguate colliding diagram filenames |
| #84 | fix(highcharts): exclude non-finite values from JSON and statistics |
| #85 | fix(installer): preserve literal replacements and escape TOML DEL |
| #86 | fix(installer): preserve quoted and dotted TOML keys on reinstall |
| #87 | fix(test): exercise installed express skill and validate control fixtures |
| #88 | fix(ci): run regression tests across supported platforms |
| #89 | fix(forward): read custom output folders from setup.json |
| #90 | fix(uninstall): preserve directories replacing tracked files |
| #91 | fix(uninstall): normalize legacy Windows tracking paths |
| #92 | fix(forward): delimit $interfacesDir so prepare-roadmap.ps1 parses |
| #93 | fix(docs): align team selection and file changes with installer behavior |
| #94 | fix(hook): check project paths by physical directory identity |
| #95 | fix(highcharts): distinguish month labels and preserve grouped CSV values |
| #96 | fix(forward): reject missing requirements and document PowerShell arrays |
| #97 | fix(sync): validate inline tags and reject leading zeroes |
| #98 | fix(hook): document the limits of the legacy-policy hook in its README |
| #99 | fix(update): synchronize tracked installation version fields |
| #100 | fix(tests): exercise update, hook, writer and theme behavior |
| #101 | fix(highcharts): keep every series value aligned with its category |
| #102 | fix(cli): run mermaid-cli without cmd.exe on Windows |
| #103 | fix(cli): stop with a diagnostic when state.json cannot be read |
| #104 | fix(update): leave alone the entry files the user chose to skip |
| #105 | fix(installer): refresh the legacy-policy hook on update and reinstall |
| #106 | fix(hook): accept the output folder however it was typed |
| #107 | fix(ci): install dependencies before sync transport checks |
| #108 | fix(highcharts): validate US thousands groups before stripping commas |
| #109 | fix(tests): keep Highcharts checks active under PYTHONOPTIMIZE |
| #110 | fix(hook): protect policy config by file identity and normalized name |
| #111 | fix(hook): anchor policy to the project across directory changes |
| #112 | fix(forward): parse active feature from top-level JSON |
| #113 | fix(update): restore missing tracked plan and user config templates |
| #114 | fix(installer): refresh the managed gitignore block on reinstall and update |
| #115 | fix(uninstall): restrict removal to contained and tracked paths |
| #116 | fix(installer): keep skill folders Reversa cannot prove it installed |
| #117 | fix(agents-help): handle CRLF and symlinked paths in the catalog generator |
| #118 | fix(cli): fail diagram export when any render fails |
| #119 | fix(docs): distinguish unavailable dependency analysis from an empty graph |
| #120 | fix(installer): preserve private permissions on forward scripts |
| #121 | fix(packaging): keep Python bytecode out of bundled skills |
| #122 | fix(installer): refresh intact tracked entry files on reinstall |
| #123 | fix(installer): refresh intact assets before advancing reinstall version |
| #124 | fix(forward): emit valid JSON and support empty requirements on Bash 3 |
| #125 | fix(cli): group chat instructions by engine command prefix |
| #126 | fix(installer): prune intact skills exclusive to deselected engines |
| #127 | fix(uninstall): remove changed runtime markers while retaining edited project files |
| #128 | fix(hook): deny malformed requests and policy evaluation errors |
| #129 | fix(paths): distinguish parent traversal from local double-dot names |
| #130 | fix(update): reject older local packages before touching installed files |
| #131 | fix(cli): constrain diagram paths and skip broken or cyclic links |
| #132 | fix(installer): retain the original hash of customized config on reinstall |
| #133 | fix(skills): install documentation and n8n templates and resolve skill references |
| #134 | fix(cli): sync generated TOML and YAML engine lists on add-engine |
| #135 | fix(tests): isolate temporary projects and resolve fixtures from test modules |
| #136 | fix(update): record the running package version and refuse downgrades (#26) |
| #137 | fix(skills): drop dangling /reversa-documentation and /reversa-chronicler references |

## Additional baseline hardenings not represented by an open PR

- Impeccable **v4.13.22** import from branch `chore/sync-impeccable` (`024b7560`) at merge `63335445`, including regeneration of `agents/reversa-agents-help/SKILL.md` for the new Impeccable description (3 catalog tests).
- PR **#137** / issue #28 fix merged into the baseline at `0ca63471` (`26fd463f`), with `tests/skill-references.test.mjs`.
- PR **#136** consolidated proposal for the #26 residual (consolidates #48/#99/#130); open upstream, not merged upstream; `tests/issue-26-update-version.test.mjs` 7 cases.
- Divergence record and README warning: `docs/upstream-divergence/` (merged `a1431a2e`) and README block (merged `230614f2`).
- Fork distribution origin moved to GitHub (no npm publication): commands use `npx github:marcello-morsello/reversa`, version checks read raw `main/package.json`, fork package version `1.3.8-ma2is.1`; `tests/github-origin.test.mjs`.

## How to refresh

```bash
gh api "repos/sandeco/reversa/compare/main...marcello-morsello:main" --jq '{ahead_by,behind_by,files_count:(.files|length),additions:([.files[].additions]|add),deletions:([.files[].deletions]|add)}'
gh pr list -R sandeco/reversa --author marcello-morsello --state open --limit 200 --json number,title
```
