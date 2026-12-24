/* The numerical core used by the book's interactive plates. No dependencies for the finite models.
   The concentration and coincidence predicates are also used by the assembler. */
(function(g){
'use strict';
const A=g.Assembly;
const inputs=[0,-2,2],cfg={theta:2,gain:2,cap:4,rate:1},clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),same=(x,y)=>String(x)===String(y);
function step([m,a],x,c=cfg,write=true){
 let v=x+c.gain*m-a,d=Number(v>=c.theta)-Number(v<=-c.theta),b=write&&d?d:m,h=clamp(a+c.rate*b,-c.cap,c.cap);
 return {m,a,x,v,d,b,h,next:[b,h]};
}
function series(xs,c=cfg,off=[],init=[0,0]){
 let s=init;return xs.map((x,i)=>{let z=step(s,x,c,!off.includes(i+1));s=z.next;return z})
}
function orbit(c=cfg){
 let s=step([0,0],c.theta,c).next,seen=new Map(),out=[];
 while(!seen.has(''+s)){
   seen.set(''+s,out.length);
   let z=step(s,0,c);out.push(z);s=z.next;
   if(out.length>3*(2*c.cap+1)+1)throw Error('状态计数超界')
 }
 return {pre:seen.get(''+s),period:out.length-seen.get(''+s),out,cycles:out.slice(seen.get(''+s))};
}
function reachable(xs=inputs){
 let a=[[0,0]];
 for(let s of a)for(let x of xs){
  const u=step(s,x).next;if(!a.some(t=>same(t,u)))a.push(u)
 }
 return a
}
function split(ss,x){
 const sets=new Map();
 for(const s of ss){
  const {d,next}=step(s,x);
  if(!sets.has(d))sets.set(d,[]);
  sets.get(d).push(next)
 }
 return sets
}
function tree(ss,n){
 if(ss.length===1)return {done:true};
 if(!n||ss.length>3**n)return null;
 for(const x of inputs){
   let branches={},ok=true;
   for(const [d,group]of split(ss,x)){
     if(new Set(group.map(String)).size<group.length){ok=false;break}
     const a=tree(group,n-1);
     if(!a){ok=false;break}branches[d]=a;
   }
   if(ok)return {x,branches};
 }
 return null
}
function distinguish(a,b){
 const seen=new Set(),q=[[a,b,[]]];
 for(const [p,r,word]of q){
  const k=p+'|'+r;if(seen.has(k))continue;seen.add(k);
  for(const x of inputs){
   const u=step(p,x),v=step(r,x);
   if(u.d!==v.d)return [...word,x];
   q.push([u.next,v.next,[...word,x]])
  }
 }
 return null
}
function code(s,xs){return series(xs,cfg,[],s).map(v=>v.d)}
function partition(ss,xs){
 const classes=new Map();
 for(const s of ss){
   const k=code(s,xs).join(',');
   if(!classes.has(k))classes.set(k,[]);
   classes.get(k).push(s)
 }
 return [...classes.values()]
}
function rivals(xs,hide=[]){
 let s=[0,0],clock=[0,0];const traces=[[],[],[]];
 for(let i=0;i<xs.length;i++){
  let a=step(s,xs[i]),b=step(clock,xs[i]),c=step(clock,i===0?xs[i]:0);
  s=a.next;clock=c.next;
  [a,b,c].forEach((z,k)=>traces[k].push(z.d))
 }
 const distance=[[0,1],[0,2],[1,2]].map(([i,j])=>traces[i].filter((v,k)=>!hide.includes(k)&&traces[j][k]!==v).length);
 return {traces,distance,min:Math.min(...distance),sum:distance.reduce((a,b)=>a+b,0)}
}
function plans(n,hide=[]){
 let list=[],xs=[3,...Array(8).fill(0)];
 function walk(i,n){
  if(n===0){list.push({xs:xs.slice(),...rivals(xs,hide)});return}
  for(let j=i;j<=9-n;j++){
   for(let x of [2,-2]){xs[j]=x;walk(j+1,n-1)}xs[j]=0
  }
 }
 walk(1,n);return list.sort((a,b)=>b.min-a.min||b.sum-a.sum)
}
function readAgain(mask,weights){
 let sum=weights.reduce((x,y)=>x+y,0);
 if(!(sum>0))return null;
 const p=weights.map(v=>v/sum),q=[0,0],f=[0,0];
 for(let i=0;i<p.length;i++){q[+mask[i]]+=p[i];f[+mask[i]]+=p[i]**2}
 const c=q.map(v=>v*v);
 return {p,q,c,f,coarse:c[0]+c[1],fine:f[0]+f[1]}
}
function radius(sigma,threshold){
 if(threshold<=0||threshold>1)throw Error('阈值范围');
 const r=sigma*Math.sqrt(2*Math.log(1/threshold));
 return {r,volume:4*Math.PI*r**3/3}
}
function phase(mode,vis=80,reversed=[]){
 // Four phase samples. A hundred trials per group. This is an expected table, no random sampling.
 const t=mode==='path'?0:vis/100,rows=[1,0,-1,0].map((u,i)=>{
   const a=Math.round(50+50*t*u*(reversed.includes(i)?-1:1));
   return [a,100-a]
 });
 const hex=rows.flat().map(n=>A.hex(n)).join('');
 return {rows,hex,status:A.eraserCheck('标组@'+hex)}
}
function alertTrace(word){
 const hex=Array.from(word,c=>'0'+c).join(''),t=A.concentrationCheck('量表@'+hex);
 if(!t)throw Error('浓度序列应为一至六十四个十进制数字');
 let run=0,ready=true;
 return {...t,hex,steps:t.data.map((c,i)=>{
   const prev=ready,red=t.pulses.includes(i+1);
   if(c<=2)ready=true;else if(c>=4)ready=false;
   run=c>=7?run+1:0;
   return {c,prev,red,ready,run,a:t.confirmed.includes(i+1)}
 })}
}

function probeAlert(word) {
 if(!/^[0-9]{1,3}$/.test(word)) throw Error('请输入一至三格浓度');
 // Each prefix drives the ordinary control program from home to the indicated state.
 const rows=['','4','7','77','777'].map((before,i)=>{
    const steps=alertTrace(before+word).steps;
    const last=before.length?steps[before.length-1]:{ready:true,run:0};
    const outputs=steps.slice(before.length).map(v=>v.red?'R':v.a?'A':'0').join('');
    return {name:'甲乙丙丁戊'[i],before,b:+last.ready,k:Math.min(3,last.run),outputs}
 });
 const groups=new Map();
 rows.forEach(r=>{if(!groups.has(r.outputs))groups.set(r.outputs,[]);groups.get(r.outputs).push(r.name)});
 return {rows,groups:[...groups.values()]};
}
function allProbes(n){
 if(![1,2,3].includes(n))throw Error('至多三步');
 const lengths=Array(6).fill(0),examples=[];
 for(let i=0;i<10**n;i++){
  const word=String(i).padStart(n,'0');
  const k=probeAlert(word).groups.length;
  lengths[k]++;
  if(k===5)examples.push(word);
 }
 return {lengths,examples}
}
function countSlot(sequence,times){
 // Execute a genuine train of reads. One write per change in input, no writeback on a read.
 let from=null,src=[];
 for(let i=0;i<times;i++){
  const v=sequence[i%sequence.length];
  if(v!==from){src.push('刻 窗 绿 '+v);from=v}
  src.push('态 窗 绿 态')
 }
 let p=A.parse(src.join('\n')),m=A.execute(p),reads=m.events.filter(e=>e.overlay);
 return {n:reads.length,writes:m.events.length-reads.length,match:reads.filter(e=>e.result).length,last:reads.at(-1).overlay[1],rows:reads.map((e,i)=>[i+1,e.offset,e.overlay[0],e.overlay[1],e.result])}
}
const moves={P:[2,2,2,3],Q:[1,1,3,3]};
function solve(start,goal,n,lock=0,allowed='PQ'){
 const seen=new Set(),paths=[[start,'']];
 for(const [s,path]of paths){
  if(s===goal)return path;
  if(seen.has(s)||path.length>=n)continue;
  seen.add(s);
  for(const op of allowed){
    const end=moves[op][s];
    if(((end^start)&lock)===0)paths.push([end,path+op])
  }
 }
 return null
}
function cloth(channels){
 const values=['0011','0101'],pairs=[];
 for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
   let differs=values.some((line,k)=>channels[k]&&line[i]!==line[j]);
   pairs.push({i,j,known:differs,pointsTo:differs?null:[i,j]})
 }
 return pairs
}
g.Generator=Object.freeze({cfg,clamp,inputs,step,series,orbit,reachable,tree,partition,distinguish,code,rivals,plans,readAgain,radius,phase,alertTrace,probeAlert,allProbes,countSlot,moves,solve,cloth});
})(globalThis);
