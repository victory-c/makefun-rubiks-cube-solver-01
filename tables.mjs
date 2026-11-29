// SPDX-License-Identifier: MIT
import { moves } from './cube.mjs';
export const phase2 = [0,1,2,4,7,9,10,11,13,16];
const fact=[1];
for(let i=1;i<=12;i++)fact[i]=fact[i-1]*i;
export function rank(p,start=0,n=p.length-start,subtract=0) {
  let value=0;
  for(let i=0;i<n;i++) {
    let less=0;
    for(let j=i+1;j<n;j++) if(p[start+j]<p[start+i])less++;
    value=value*(n-i)+less;
  }
  return value;
}
export function unrank(value,n) {
  const pool=Array.from({length:n},(_,i)=>i), out=new Uint8Array(n);
  for(let i=0;i<n;i++) {
    const f=fact[n-1-i],q=(value/f)|0;
    value%=f;out[i]=pool.splice(q,1)[0];
  }
  return out;
}
export const sliceMasks=[];
export const sliceIndex=new Int16Array(4096).fill(-1);
// Solved slice is index zero, simplifying goal tests.
for(let mask=4095;mask>=0;mask--) {
  let bits=mask,c=0;while(bits){bits&=bits-1;c++;}
  if(c===4){sliceIndex[mask]=sliceMasks.length;sliceMasks.push(mask);}
}
export function twist(co) {let x=0;for(let i=0;i<7;i++)x=x*3+co[i];return x;}
export function flip(eo) {let x=0;for(let i=0;i<11;i++)x=x*2+eo[i];return x;}
export function slice(ep) {let x=0;for(let i=0;i<12;i++)if(ep[i]>=8)x|=1<<i;return sliceIndex[x];}
export function sliceOrientation(c) {
  let flags=0,k=0;
  for(let i=0;i<12;i++)if(c.ep[i]>=8)flags|=c.eo[i]<<k++;
  return slice(c.ep)*16+flags;
}
function orientationTable(n,base,len,which) {
  const table=new Uint16Array(n*18),v=new Uint8Array(len),w=new Uint8Array(len);
  for(let s=0;s<n;s++) {
    let x=s,sum=0;
    for(let i=len-2;i>=0;i--){v[i]=x%base;sum+=v[i];x=(x/base)|0;}
    v[len-1]=(base-sum%base)%base;
    for(let m=0;m<18;m++) {
      const p=which==='co'?moves[m].cp:moves[m].ep,o=moves[m][which];
      for(let i=0;i<len;i++)w[i]=(v[p[i]]+o[i])%base;
      table[s*18+m]=base===3?twist(w):flip(w);
    }
  }
  return table;
}
function permutationTable(n,moveIds,which,offset=0) {
  const count=fact[n],width=moveIds.length,table=new Uint16Array(count*width),w=new Uint8Array(n);
  for(let s=0;s<count;s++) {
    const v=unrank(s,n);
    for(let k=0;k<width;k++) {
      const p=moves[moveIds[k]][which];
      for(let i=0;i<n;i++)w[i]=v[p[i+offset]-offset];
      table[s*width+k]=rank(w);
    }
  }
  return table;
}
export function pruning(a,b,na,nb,width) {
  const size=na*nb,dist=new Uint8Array(size).fill(255),queue=new Uint32Array(size);
  let read=0,write=1;queue[0]=0;dist[0]=0;
  while(read<write && write<size) {
    const s=queue[read++],x=(s/nb)|0,y=s%nb,d=dist[s]+1,ai=x*width,bi=y*width;
    for(let m=0;m<width;m++) {
      const next=a[ai+m]*nb+b[bi+m];
      if(dist[next]===255){dist[next]=d;queue[write++]=next;}
    }
  }
  if(write!==size)throw Error('Disconnected pruning table '+write+'/'+size);
  return dist;
}
export function buildTables() {
  const tw=orientationTable(2187,3,8,'co'),fl=orientationTable(2048,2,12,'eo');
  const sl=new Uint16Array(495*18);
  for(let s=0;s<495;s++)for(let m=0;m<18;m++) {
    let mask=0;
    for(let i=0;i<12;i++)if(sliceMasks[s]&(1<<moves[m].ep[i]))mask|=1<<i;
    sl[s*18+m]=sliceIndex[mask];
  }
  const cp=permutationTable(8,Array.from({length:18},(_,i)=>i),'cp');
  const c2=new Uint16Array(40320*10);
  for(let s=0;s<40320;s++)for(let k=0;k<10;k++)c2[s*10+k]=cp[s*18+phase2[k]];
  const e2=permutationTable(8,phase2,'ep'),s2=permutationTable(4,phase2,'ep',8);
  const so=new Uint16Array(7920*18),flags=new Int8Array(12);
  for(let s=0;s<7920;s++) {
    const mask=sliceMasks[(s/16)|0];let k=0;
    flags.fill(-1);
    for(let i=0;i<12;i++)if(mask&(1<<i))flags[i]=(s>>k++)&1;
    for(let m=0;m<18;m++) {
      let nextMask=0,nextFlags=0,n=0;
      for(let i=0;i<12;i++)if(flags[moves[m].ep[i]]>=0) {
        nextMask|=1<<i;nextFlags|=(flags[moves[m].ep[i]]^moves[m].eo[i])<<n++;
      }
      so[s*18+m]=sliceIndex[nextMask]*16+nextFlags;
    }
  }
  return {tw,fl,sl,cp,c2,e2,s2,so,tso:pruning(tw,so,2187,7920,18),ts:pruning(tw,sl,2187,495,18),fs:pruning(fl,sl,2048,495,18),
    cs:pruning(c2,s2,40320,24,10),es:pruning(e2,s2,40320,24,10)};
}
