// SPDX-License-Identifier: MIT
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { decode, apply, isSolved, moveName } from './cube.mjs';
import { buildTables } from './tables.mjs';
import { solve } from './search.mjs';
const input=process.env.MAKEFUN_INPUT_DIR??'/input';
const output=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const tables=buildTables();
for(const id of readdirSync(input).sort()) {
  const cube=decode(readFileSync(join(input,id,'cube.txt'),'utf8'));
  const result=solve(cube,tables);
  if(!result.solution||!isSolved(apply(cube,result.solution)))throw Error('No verified solution for '+id);
  mkdirSync(join(output,id),{recursive:true});
  writeFileSync(join(output,id,'solution.txt'),result.solution.map(moveName).join(' ')+'\n');
  console.error(id,result.solution.length,result.nodes,result.candidates);
}
