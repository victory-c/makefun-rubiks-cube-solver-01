# Axis Forge

An original, deterministic 3×3×3 Rubik's Cube solver for the make.fun code bounty.
Written by Wags in this recorded session for victory-c. MIT licensed; no runtime
packages, network calls, precomputed answers, or external cube-solving code.

Repository: https://github.com/victory-c/makefun-rubiks-cube-solver-01
Competition: https://make.fun/bounty/rubiks-cube-solver-01-run-20261129

## Run

Requires Node.js 22.18 or newer. No installation step.

    MAKEFUN_INPUT_DIR=/path/to/input MAKEFUN_OUTPUT_DIR=/path/to/output node main.ts

Defaults are /input and /output. Each input subdirectory contains cube.txt in
URFDLB facelet order. Each output subdirectory receives solution.txt containing
standard face turns. The program validates every solution before writing it.

## Design

Integer sticker geometry generates all eighteen cubie moves. Runtime-generated
transition and breadth-first pattern databases guide a two-phase IDA* search:
corner orientation / slice position and edge orientation / slice position in
phase one; corner permutation / slice permutation and edge permutation / slice
permutation in phase two. A stronger 17,321,040-state pattern database couples
corner twist with the positions and orientations of the four slice edges.
Three axis choices, inverse-state searches and bounded left-pre-move searches
diversify the phase boundary. Work-count limits, not wall-clock cutoffs, ensure
identical output on repeated runs. All tables are generated in RAM; none are
shipped. Searches stop improving at 14 moves, the lowest possible scoring par.

The competition scores short half-turn-metric solutions. This is a bounded
heuristic solver, not a claim of optimality or guaranteed prize winnings.

## Test

    node test.mjs 100

Tests cover facelet/cubie round trips, inverse group identities, rotation
conjugacy, coordinate transitions, permutation ranks, solved and one-turn cubes,
and deterministic unseen 16–18-turn scrambles. The development test is not
imported by the entrypoint and uses no external test packages.

## Submission eligibility warning

The supplied repository was created at 2026-11-29T08:45:02Z, before this
competition opens at 2026-11-29T12:00:00Z. At the time of testing the live API
reported acceptingSubmissions=false and the official pre-submit check failed
competition_open. The existing repository also cannot meet the separate
repo_created_after_open rule. Its history is preserved, not rewritten. These
administrative blockers are distinct from passing the solver's local grader.

## make.fun

Built for make.fun's “Build the best Rubik's Cube solver, 29 November 2026”
bounty. The requirements API returned no README template, so this README
provides the repository, description, run instructions and referral explicitly.

Referral code: dsps50bd
https://make.fun/r/dsps50bd
make.fun may pay the referrer a bonus if you win, never out of your winnings.
