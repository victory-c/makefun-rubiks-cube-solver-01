// SPDX-License-Identifier: MIT
import { apply } from './cube.mjs';
import { phase2, rank, twist, flip, slice } from './tables.mjs';
// Opposite faces commute. Only one of the two orders needs searching.
const allowed=(f,last)=>f!==last && !(last>=3 && f===last-3);
export function solve(cube,t,options={}) {
  const limit=options.nodes??3000000;
  let nodes=0,stopped=false,best=options.best??null;
  const path=[],tail=[];
  let candidates=0,localNodes=0;
  function second(c,e,s,depth,last,level) {
    nodes++;localNodes++;
    if(nodes>limit||localNodes>150000){stopped=nodes>limit;return false;}
    if(t.cs[c*24+s]>depth||t.es[e*24+s]>depth)return false;
    if(depth===0)return c===0&&e===0&&s===0;
    const ci=c*10,ei=e*10,si=s*10;
    for(let k=0;k<10;k++) {
      const m=phase2[k],f=(m/3)|0;
      if(!allowed(f,last))continue;
      tail[level]=m;
      if(second(t.c2[ci+k],t.e2[ei+k],t.s2[si+k],depth-1,f,level+1))return true;
      if(stopped||localNodes>150000)return false;
    }
    return false;
  }
  function finish(depth,last) {
    candidates++;
    const c=apply(cube,path.slice(0,depth));
    const cp=rank(c.cp),ep=rank(c.ep,0,8),sp=rank(c.ep,8,4);
    const lower=Math.max(t.cs[cp*24+sp],t.es[ep*24+sp]);
    const upper=Math.min(18,(best?best.length-1:31)-depth);
    localNodes=0;
    for(let d=lower;d<=upper;d++) {
      if(second(cp,ep,sp,d,last,0)) {
        best=path.slice(0,depth).concat(tail.slice(0,d));
        if(options.onSolution)options.onSolution(best);
        return;
      }
      if(stopped||localNodes>150000)return;
    }
  }
  function first(a,b,s,depth,last,level) {
    if(++nodes>limit){stopped=true;return;}
    if(t.ts[a*495+s]>depth||t.fs[b*495+s]>depth)return;
    if(depth===0){if(a===0&&b===0&&s===0)finish(level,last);return;}
    if(best&&level+depth>=best.length)return;
    const ai=a*18,bi=b*18,si=s*18;
    for(let f=0;f<6;f++) {
      if(!allowed(f,last))continue;
      for(let p=0;p<3;p++) {
        const m=f*3+p;
        path[level]=m;
        first(t.tw[ai+m],t.fl[bi+m],t.sl[si+m],depth-1,f,level+1);
        if(stopped)return;
      }
    }
  }
  const a=twist(cube.co),b=flip(cube.eo),s=slice(cube.ep);
  const lower=Math.max(t.ts[a*495+s],t.fs[b*495+s]);
  for(let depth=lower;depth<=12;depth++) {
    first(a,b,s,depth,-1,0);
    if(stopped||best?.length===0)break;
  }
  return {solution:best,nodes,candidates};
}
