// SPDX-License-Identifier: MIT
import { apply } from './cube.mjs';
import { phase2, rank, twist, flip, slice, sliceOrientation } from './tables.mjs';
// Opposite faces commute. Only one of the two orders needs searching.
const allowed=(f,last)=>f!==last && !(last>=3 && f===last-3);
export function solve(cube,t,options={}) {
  const limit=options.nodes??3000000;
  let nodes=0,stopped=false,best=options.best??null;
  const path=[],tail=[];
  let candidates=0,localNodes=0;
  function second(c,e,s,depth,last,level) {
    if(depth===0)return c===0&&e===0&&s===0;
    const ci=c*10,ei=e*10,si=s*10;
    const remaining=depth-1;
    for(let k=0;k<10;k++) {
      const m=phase2[k],f=(m/3)|0;
      if(!allowed(f,last))continue;
      nodes++;localNodes++;
      if(nodes>limit||localNodes>150000){stopped=nodes>limit;return false;}
      const nc=t.c2[ci+k],ne=t.e2[ei+k],ns=t.s2[si+k];
      if(t.cs[nc*24+ns]>remaining||t.es[ne*24+ns]>remaining)continue;
      tail[level]=m;
      if(second(nc,ne,ns,remaining,f,level+1))return true;
      if(stopped||localNodes>150000)return false;
    }
    return false;
  }
  function finish(depth,last) {
    candidates++;
    const c=apply(cube,path.slice(0,depth));
    const cp=rank(c.cp),ep=rank(c.ep,0,8),sp=rank(c.ep,8,4);
    const lower=Math.max(t.cs[cp*24+sp],t.es[ep*24+sp]);
    const upper=Math.min(18,(best?best.length-1:(options.ceiling??31))-depth);
    localNodes=0;
    for(let d=lower;d<=upper;d++) {
      nodes++;localNodes++;
      if(nodes>limit){stopped=true;return;}
      if(second(cp,ep,sp,d,last,0)) {
        best=path.slice(0,depth).concat(tail.slice(0,d));
        if(options.onSolution)options.onSolution(best);
        return;
      }
      if(stopped||localNodes>150000)return;
    }
  }
  function first(a,b,s,o,depth,last,level) {
    if(a===0&&b===0&&s===0) {
      if(depth===0) {
        // A subgroup move at the boundary is already explored at a shorter prefix.
        if(level===0||!phase2.includes(path[level-1]))finish(level,last);
        return;
      }
      if(depth<5)return;
    }
    if(depth===0)return;
    if(best&&level+depth>=best.length)return;
    const ai=a*18,bi=b*18,si=s*18,oi=o*18;
    const remaining=depth-1;
    for(let f=0;f<6;f++) {
      if(!allowed(f,last))continue;
      for(let p=0;p<3;p++) {
        const m=f*3+p;
        if(++nodes>limit){stopped=true;return;}
        const nb=t.fl[bi+m],ns=t.sl[si+m];
        if(t.fs[nb*495+ns]>remaining)continue;
        const na=t.tw[ai+m],no=t.so[oi+m];
        if(t.tso[na*7920+no]>remaining)continue;
        path[level]=m;
        first(na,nb,ns,no,remaining,f,level+1);
        if(stopped)return;
      }
    }
  }
  const a=twist(cube.co),b=flip(cube.eo),s=slice(cube.ep),o=sliceOrientation(cube);
  const lower=Math.max(t.tso[a*7920+o],t.fs[b*495+s]);
  for(let depth=lower;depth<=Math.min(12,options.ceiling??31);depth++) {
    if(++nodes>limit)break;
    first(a,b,s,o,depth,-1,0);
    if(stopped||best?.length===0)break;
  }
  return {solution:best,nodes,candidates};
}
