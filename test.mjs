// SPDX-License-Identifier: MIT
// Development tests only; the production entrypoint never imports this file.
import assert from 'node:assert/strict';
import { identity, moves, multiply, decode, encode, apply, inverse, invertPath, reframe, faceTurns, solved, isSolved } from './cube.mjs';
import { buildTables, rank, unrank, twist, flip, slice, sliceOrientation, phase2 } from './tables.mjs';
import { solve } from './search.mjs';
let seed=0xabc1834;
const random=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;};
let checks=0;
const equal=(a,b)=>{assert.deepEqual(a,b);checks++;};
const frames=[[[1,0,0],[0,1,0],[0,0,1]],[[0,1,0],[0,0,1],[1,0,0]],[[0,0,1],[1,0,0],[0,1,0]]];
for(const text of ['',solved.slice(1),solved+'U','X'.repeat(54)]) {
  assert.throws(()=>decode(text));checks++;
}
for(let kind=0;kind<3;kind++) {
  const bad=identity();
  if(kind===0)bad.co[0]=1;
  if(kind===1)bad.eo[0]=1;
  if(kind===2)[bad.cp[0],bad.cp[1]]=[bad.cp[1],bad.cp[0]];
  assert.throws(()=>decode(encode(bad)));checks++;
}
for(let n=2;n<=8;n++)for(let i=0;i<1000;i++) {
  let max=1;for(let j=2;j<=n;j++)max*=j;
  const r=random(max);equal(rank(unrank(r,n)),r);
}
for(let m=0;m<18;m++) {
  equal(isSolved(apply(identity(),[m,3*((m/3)|0)+2-m%3])),true);
  const f=(m/3)|0;let text=solved;
  for(let j=0;j<=m%3;j++)text=Array.from(faceTurns[f],i=>text[i]).join('');
  equal(encode(apply(identity(),[m])),text);
}
let cube=identity();
for(let trial=0;trial<1000;trial++) {
  cube=multiply(cube,moves[random(18)]);
  equal(encode(decode(encode(cube))),encode(cube));
  equal(isSolved(multiply(cube,inverse(cube))),true);
  for(const frame of frames) {
    const v=reframe(encode(cube),frame),m=random(18);
    const forward=v.back.indexOf((m/3)|0)*3+m%3;
    equal(encode(apply(decode(v.text),[forward])),reframe(encode(apply(cube,[m])),frame).text);
  }
}
console.log('Algebra and geometry:',checks,'checks passed');
const t=buildTables();
for(let length=0;length<=12;length++)for(let trial=0;trial<30;trial++) {
  const c=apply(identity(),Array.from({length},()=>random(18)));
  equal(t.tso[twist(c.co)*7920+sliceOrientation(c)]<=length,true);
  equal(t.fs[flip(c.eo)*495+slice(c.ep)]<=length,true);
  const pre=random(18),path=[random(18),random(18),random(18)];
  // If (pre * cube) * solution = identity, cube * solution * pre = identity.
  const left=multiply(moves[pre],c),solution=invertPath(path);
  const sample=apply(identity(),path);
  equal(encode(multiply(moves[pre],multiply(c,sample))),encode(apply(left,path)));
  equal(isSolved(apply(multiply(moves[pre],sample),solution.concat(3*((pre/3)|0)+2-pre%3))),true);
}
for(let trial=0;trial<1000;trial++) {
  cube=apply(cube,[random(18)]);
  const m=random(18),next=apply(cube,[m]);
  equal(t.tw[twist(cube.co)*18+m],twist(next.co));
  equal(t.fl[flip(cube.eo)*18+m],flip(next.eo));
  equal(t.sl[slice(cube.ep)*18+m],slice(next.ep));
  equal(t.so[sliceOrientation(cube)*18+m],sliceOrientation(next));
}
for(let trial=0;trial<1000;trial++) {
  cube=apply(identity(),Array.from({length:20},()=>phase2[random(10)]));
  const k=random(10),next=apply(cube,[phase2[k]]);
  equal(t.c2[rank(cube.cp)*10+k],rank(next.cp));
  equal(t.e2[rank(cube.ep,0,8)*10+k],rank(next.ep,0,8));
  equal(t.s2[rank(cube.ep,8,4)*10+k],rank(next.ep,8,4));
}
for(let m=-1;m<18;m++) {
  cube=m<0?identity():apply(identity(),[m]);
  const r=solve(cube,t,{nodes:10000});
  equal(!!r.solution,true);
  equal(isSolved(apply(cube,r.solution)),true);
  equal(r.solution.length,m<0?0:1);
}
const cases=Number(process.argv[2]??64),lengths=[];
for(let trial=0;trial<cases;trial++) {
  const path=[];
  for(let i=0;i<16+trial%3;i++) {
    let m;do{m=random(18);}while(path.length&&((m/3)|0)===((path.at(-1)/3)|0));
    path.push(m);
  }
  cube=apply(identity(),path);
  let r=solve(cube,t,{nodes:1000000});
  if(!r.solution)r=solve(cube,t,{nodes:3000000});
  assert.ok(r.solution,'Failed unseen scramble '+trial);
  equal(isSolved(apply(cube,r.solution)),true);
  equal(isSolved(apply(inverse(cube),invertPath(r.solution))),true);
  lengths.push(r.solution.length);
}
console.log('All',checks,'checks passed;',cases,'unseen scrambles solved');
console.log('Unseen solution lengths:',lengths.join(','));
console.log('Mean length:',lengths.reduce((a,b)=>a+b,0)/lengths.length);
