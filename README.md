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
permutation in phase two. Work-count limits, not wall-clock cutoffs, ensure
identical output on repeated runs. All tables are generated in RAM.

The competition scores short half-turn-metric solutions. This is a bounded
heuristic solver, not a claim of optimality or guaranteed prize winnings.

## make.fun

Built for make.fun's “Build the best Rubik's Cube solver, 29 November 2026”
bounty. The requirements API returned no README template, so this README
provides the repository, description, run instructions and referral explicitly.

Referral code: dsps50bd
https://make.fun/r/dsps50bd
make.fun may pay the referrer a bonus if you win, never out of your winnings.
