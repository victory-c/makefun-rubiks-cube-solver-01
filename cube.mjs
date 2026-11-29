// SPDX-License-Identifier: MIT
// Integer geometry generates the move group; no external cube library.
export const faces = 'URFDLB';
const normals = [[0,1,0],[1,0,0],[0,0,1],[0,-1,0],[-1,0,0],[0,0,-1]];
const rights = [[1,0,0],[0,0,-1],[1,0,0],[1,0,0],[0,0,1],[-1,0,0]];
const downs = [[0,0,1],[0,-1,0],[0,-1,0],[0,0,-1],[0,-1,0],[0,-1,0]];
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const stickers = [];
for (let f=0;f<6;f++) for (let r=-1;r<=1;r++) for (let c=-1;c<=1;c++) {
  stickers.push({n:normals[f],p:normals[f].map((v,i)=>v+c*rights[f][i]+r*downs[f][i])});
}
const key = (p,n) => p.join(',')+'/'+n.join(',');
const indexes = new Map(stickers.map((s,i)=>[key(s.p,s.n),i]));
function rotate(v,axis) {
  const q=cross(axis,v), d=dot(axis,v);
  return v.map((_,i)=>axis[i]*d-q[i]);
}
export const faceTurns = normals.map(axis => {
  const perm = new Uint8Array(54);
  stickers.forEach((s,i)=>{
    const active=dot(s.p,axis)===1;
    const dest=active?indexes.get(key(rotate(s.p,axis),rotate(s.n,axis))):i;
    perm[dest]=i;
  });
  return perm;
});
export const solved = [...faces].map(f=>f.repeat(9)).join('');
const cornerNames = ['URF','UFL','ULB','UBR','DFR','DLF','DBL','DRB'];
const edgeNames = ['UR','UF','UL','UB','DR','DF','DL','DB','FR','FL','BL','BR'];
function slots(names) {
  return names.map(name=>{
    const p=[0,0,0];
    for (const f of name) normals[faces.indexOf(f)].forEach((v,i)=>p[i]+=v);
    return [...name].map(f=>indexes.get(key(p,normals[faces.indexOf(f)])));
  });
}
const cs=slots(cornerNames), es=slots(edgeNames);
export function identity() {
  return {cp:Uint8Array.from({length:8},(_,i)=>i),co:new Uint8Array(8),ep:Uint8Array.from({length:12},(_,i)=>i),eo:new Uint8Array(12)};
}
export function decode(text) {
  const s=text.trim();
  if (!/^[URFDLB]{54}$/.test(s)) throw Error('Expected 54 URFDLB facelets');
  for(let f=0;f<6;f++)if(s[9*f+4]!==faces[f]||[...s].filter(x=>x===faces[f]).length!==9)throw Error('Invalid colours or centres');
  const cube=identity();
  for (let i=0;i<8;i++) {
    let o=cs[i].findIndex(j=>s[j]==='U'||s[j]==='D');
    if (o<0) throw Error('Invalid corner');
    const name=[0,1,2].map(k=>s[cs[i][(o+k)%3]]).join('');
    const j=cornerNames.indexOf(name);
    if (j<0) throw Error('Unknown corner');
    cube.cp[i]=j; cube.co[i]=o;
  }
  for (let i=0;i<12;i++) {
    const name=es[i].map(j=>s[j]).join('');
    let j=edgeNames.indexOf(name), o=0;
    if (j<0) {j=edgeNames.indexOf([...name].reverse().join(''));o=1;}
    if (j<0) throw Error('Unknown edge');
    cube.ep[i]=j;cube.eo[i]=o;
  }
  if (new Set(cube.cp).size!==8||new Set(cube.ep).size!==12) throw Error('Duplicate cubie');
  const parity=p=>{let v=0;for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)v^=Number(p[i]>p[j]);return v;};
  if(cube.co.reduce((a,b)=>a+b,0)%3||cube.eo.reduce((a,b)=>a+b,0)%2||parity(cube.cp)!==parity(cube.ep))throw Error('Unreachable cube');
  return cube;
}
export function multiply(a,b,out=identity()) {
  for (let i=0;i<8;i++) {out.cp[i]=a.cp[b.cp[i]];out.co[i]=(a.co[b.cp[i]]+b.co[i])%3;}
  for (let i=0;i<12;i++) {out.ep[i]=a.ep[b.ep[i]];out.eo[i]=a.eo[b.ep[i]]^b.eo[i];}
  return out;
}
export const moves=[];
for (let f=0;f<6;f++) {
  const base=decode(Array.from(faceTurns[f],i=>solved[i]).join(''));
  let c=identity();
  for (let p=0;p<3;p++) {c=multiply(c,base);moves.push(c);}
}
export function encode(c) {
  const out=[...solved];
  for(let i=0;i<8;i++) for(let n=0;n<3;n++) out[cs[i][(n+c.co[i])%3]]=cornerNames[c.cp[i]][n];
  for(let i=0;i<12;i++) for(let n=0;n<2;n++) out[es[i][(n+c.eo[i])%2]]=edgeNames[c.ep[i]][n];
  return out.join('');
}
export const moveName = m=>faces[(m/3)|0]+['','2',"'"][m%3];
export function apply(c,path) {for(const m of path)c=multiply(c,moves[m]);return c;}
export function inverse(c) {
  const out=identity();
  for(let i=0;i<8;i++){out.cp[c.cp[i]]=i;out.co[c.cp[i]]=(3-c.co[i])%3;}
  for(let i=0;i<12;i++){out.ep[c.ep[i]]=i;out.eo[c.ep[i]]=c.eo[i];}
  return out;
}
export const invertPath = path=>path.slice().reverse().map(m=>3*((m/3)|0)+2-m%3);
export function isSolved(c) {return encode(c)===solved;}
// Proper spatial rotations, including a corresponding recolouring of centres.
export function reframe(text, axes) {
  const transform=v=>v.map((_,i)=>axes[0][i]*v[0]+axes[1][i]*v[1]+axes[2][i]*v[2]);
  const map=normals.map(n=>normals.findIndex(m=>dot(m,transform(n))===1));
  const out=new Array(54);
  stickers.forEach((s,i)=>{out[indexes.get(key(transform(s.p),transform(s.n)))]=faces[map[faces.indexOf(text[i])]];});
  return {text:out.join(''), back:map.map((_,i)=>map.indexOf(i))};
}
