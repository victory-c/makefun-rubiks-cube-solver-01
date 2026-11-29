// SPDX-License-Identifier: MIT
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { decode, encode, apply, inverse, invertPath, reframe, isSolved, moveName } from './cube.mjs';
import { buildTables } from './tables.mjs';
import { solve } from './search.mjs';
const input=process.env.MAKEFUN_INPUT_DIR??'/input';
const output=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const tables=buildTables();
const frames=[[[1,0,0],[0,1,0],[0,0,1]],[[0,1,0],[0,0,1],[1,0,0]],[[0,0,1],[1,0,0],[0,1,0]]];
for(const id of readdirSync(input).sort()) {
  const cube=decode(readFileSync(join(input,id,'cube.txt'),'utf8'));
  let best=null,nodes=0;
  for(let direction=0;direction<2;direction++)for(const frame of frames) {
    const view=reframe(encode(direction?inverse(cube):cube),frame);
    const toView=path=>path.map(m=>view.back.indexOf((m/3)|0)*3+m%3);
    const incumbent=best?toView(direction?invertPath(best):best):null;
    const result=solve(decode(view.text),tables,{nodes:3000000,best:incumbent});
    nodes+=result.nodes;
    if(result.solution) {
      let path=result.solution.map(m=>view.back[(m/3)|0]*3+m%3);
      if(direction)path=invertPath(path);
      if(!best||path.length<best.length)best=path;
    }
  }
  if(!best||!isSolved(apply(cube,best)))throw Error('No verified solution for '+id);
  mkdirSync(join(output,id),{recursive:true});
  writeFileSync(join(output,id,'solution.txt'),best.map(moveName).join(' ')+'\n');
  console.error(id,best.length,nodes);
}
