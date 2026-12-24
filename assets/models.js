/* Numerical companions to chapters 8, 11 and 18. Same code in the page and in tests. */
'use strict';
((expose)=>{
 const recipes=[
  ['Z-Z','复测 Z',false,'Z'],
  ['Z-copy','抄格 c',false,'c'],
  ['Z-write-Z','改写后复测 Z',true,'Z'],
  ['Z-write-copy','改写后抄格 c',true,'c'],
  ['Z-X','换基测 X',false,'X']
 ];
 // The table describes complete histories. Reading an ordinary register never changes q.
 function trace(row){
  const {initial,sequence,first,c,d,e}=row;
  const [,label,write,basis]=recipes.find(r=>r[0]===sequence);
  const plan=[];
  function stage(line,caption,from,to,value,pre,changes){
   const old=plan.at(-1);
   const state={q:old?.q??initial,c:old?.c??'',d:old?.d??'',e:old?.e??'',...changes};
   plan.push({...state,line,caption,from,to,value,pre,reads:(old?.reads||0)+Number(!!from),
    writes:(old?.writes||0)+Number(!!to),measures:(old?.measures||0)+Number(from==='q')})
  }
  stage('','制备一个量子比特，三个普通格尚未写入。','','','',1,{});
  stage('【刻】(c, 【态】(q, Z))','按 Z 读出 '+first+'。测后 q 留在相应基态，c 记下这一次结果。','q','c',first,2,{q:first,c:first});
  if(write)stage('【刻】(c, '+c+')','把 c 改成 '+c+'。这一步写入给定的常数，没有碰 q。','','c',c,2,{c});
  stage('【刻】(d, 【态】(c))','从 c 读出 '+c+'，写进 d。此处没有作量子测量。','c','d',d,2,{d});
  stage('【刻】(e, 【态】('+(basis==='c'?'c':'q, '+basis)+'))',
    basis==='c'?'再从 c 取值。结果跟随普通格，哪怕它已改过。':basis==='Z'?'沿原基再测 q。两次测量之间未改动 q，读数仍为 '+e+'。':'换到 X 基。给定上一次 Z 读数，两个结果仍各有一半机会。这条支路得到 '+e+'。',
    basis==='c'?'c':'q','e',e,basis==='X'?4:2,{e,q:basis==='X'?(e==='0'?'+':'-'):first});
  return {label,plan,basis,write}
 }
 function selectTrials(trials,{initial='+',sequence='Z-write-Z',first='1',x='0'}={}){
  const all=trials.filter(t=>t.initial===initial&&t.sequence===sequence);
  const row=all.find(t=>t.first===first&&(sequence!=='Z-X'||t.e===x));
  if(!row)throw Error('该支路不在表内');
  return {row,all,...trace(row)}
 }
 function speeches(book){
  const body=book.units.find(u=>u.id==='ch05').body;
  const table=body.find(a=>a[2]==='ch05t5')[4],next='我又改主意了。等我一下。';
  return table[0].slice(1).map((name,i)=>{
   const items=table.slice(1,5).map(r=>{
    let [start,end]=r[i+1].split('至').map(Number);
    return {key:r[0].replace(/[【】]/gu,''),start,end,duration:end-start}
   });
   const bins=[0,200,400,600].map(t=>Number(items.some(u=>u.start<=t&&u.end>t)));
   return {name,items,bins,fft:spectrum(bins),tail:i===2?next:'',gap:table[5][i+1],total:items.at(-1).end}
  })
 }
 function spectrum(bins){
  let denoise=x=>Math.abs(x-Math.round(x))<1e-10?Math.round(x):x;
  return bins.map((_,k)=>{
   let sum=fn=>denoise(bins.reduce((s,x,n)=>s+x*fn(-2*Math.PI*n*k/bins.length),0));
   let re=sum(Math.cos),im=sum(Math.sin);
   let str=im?(re?String(re):'')+(im<0?'−':re?'+':'')+(Math.abs(im)===1?'':Math.abs(im))+'i':String(re);
   return {re,im,str,power:denoise(re*re+im*im)}
  })
 }
 function projection(rows,level=2,ask='tail'){
  const required=ask==='when'?'when':ask==='gap'?'gap':'tail';
  const groups=new Map;
  for(const r of rows){
   let key=JSON.stringify([r.items.map(t=>t.key),level>=1?[r.total,r.items.map(x=>x.duration)]:null,level>=2?r.items.map(x=>x.start):null,level>=3?r.tail:null]);
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(r)
  }
  let certain=0,best=0;
  const parts=[...groups.values()].map(arr=>{
   const answers=arr.map(r=>required==='when'?(r.tail?'未定':'不适用'):required==='gap'?r.gap:r.tail?'有':'无');
   const equal=answers.every(x=>x===answers[0])&&!answers.includes('未定');
   if(equal)certain+=arr.length;
   if(required!=='when')best+=Math.max(...answers.map(x=>answers.filter(y=>y===x).length));
   return {names:arr.map(r=>r.name).join(''),answers,equal}
  });
  return {parts,certain:required==='when'?null:certain,best:required==='when'?null:best}
 }
 // Appendix F.6. Reuse is forbidden. Prefer more hits, then less absolute error.
 function match(a,b,d){
  if(![a,b].every(u=>Array.isArray(u)&&u.length<=64&&u.every((x,i)=>Number.isSafeInteger(x)&&x>=0&&x<=999999&&(!i||x>u[i-1])))||!Number.isSafeInteger(d)||d<0)throw RangeError('时刻须为依次递增的非负整数');
  const field=Array.from({length:a.length+1},()=>Array.from({length:b.length+1},()=>({n:0,sum:0,via:''})));
  const cmp=(p,q)=>q.n-p.n||p.sum-q.sum;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
   const delta=Math.abs(a[i-1]-b[j-1]),pre=field[i-1][j-1];
   let opts=[];
   if(delta<=d)opts.push({n:pre.n+1,sum:pre.sum+delta,via:'pair'});
   opts.push({...field[i-1][j],via:'a'},{...field[i][j-1],via:'b'});
   opts.sort(cmp);field[i][j]=opts[0]
  }
  const pairs=[];
  let i=a.length,j=b.length;
  while(i>0&&j>0){
   let s=field[i][j].via;
   if(s==='pair'){--i;--j;pairs.unshift({i,j,t:a[i],v:b[j],delta:b[j]-a[i]})}
   else if(s==='a')--i;else --j
  }
  const {n,sum}=field[a.length][b.length];
  return {a,b,d,pairs,n,sum,avg:n?sum/n:null,miss:a.length-n,extra:b.length-n,precision:b.length?n/b.length:null,recall:a.length?n/a.length:null,field}
 }
 const fixtures=[
  ['书中原例',[1000,2000,3000,4000],[1060,1940,2050,3085,4310],100],
  ['每秒报一次',[1000,2000,3000,4000],[1000,2000,3000,4000],100],
  ['两对同样近',[0,90],[80,100],80],
  ['先取最近者',[70,100],[50,80],20]
 ];
 expose(Object.freeze({recipes,trace,selectTrials,speeches,spectrum,projection,match,fixtures}))
})(x=>{if(typeof module==='object'&&module.exports)module.exports=x;else window.StudyModels=x});
