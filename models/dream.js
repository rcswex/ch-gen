/* U+ words here select a recorded scenario. They do not purport to decode a sleeper. */
((root)=>{
'use strict';
const A=root.Assembly,Y=root.Yipin;
const check=(ok,why)=>{if(!ok)throw new Error(why)};
const choices=new Map([['推窗','叶响'],['回叩','回响']]);
const slots=[['tree','0201','眼',0],['knock','0202','耳',300000],['hand','0252','手',700000],['reply','0202','耳',1000000]];
const descriptors=['开关向出','来码有效','层号相合','收件就绪','登记留存'];
const samples={
 simple:':入 00\n刻 言 自 醒\n:出 00',
 nested:':入 00\n:入 00\n刻 言 自 醒\n:出 00\n态 言 自 醒\n:出 00',
 again:':入 00\n刻 言 自 醒\n:出 00\n:入 00\n刻 处 近 床\n:出 00',
 lucid:':入 00\n觉 人 梦 知 11\n我 刻 身·手 叩 窗\n:出 00'
};
const eyeCase='刻 识·眼 庭 前\n:入 00\n刻 识·眼 树 影\n刻 识·眼 树 影\n刻 识·眼 窗 外\n:出 00\n刻 识·眼 门 前';
const faults={ok:'逐项接通',early:'取样太早',late:'取样太迟',inverted:'开关反向',stale:'层号已过',busy:'收件处忙',power:'写入中断'};
const routes=['undo','path','group','feed'];
function sample(tick=4,k='ok'){
 check(Number.isInteger(tick)&&tick>=0&&tick<=8&&Object.hasOwn(faults,k),'本例只取 0 至 8 格及指定的故障');
 const flags=[(2<=tick&&tick<6)!==(k==='inverted'),3<=tick&&tick<7,k!=='stale',k!=='busy',k!=='power'].map(Number);
 return {tick,flags,registered:flags.every(Boolean)}
}
function fault(k){return sample(k==='early'?2:k==='late'?6:4,k)}
function boundary(source,mode='ok',report=true,override){
 const g=override===undefined?fault(mode):sample(override,mode),p=A.parse(source);
 let depth=0,outer=[];
 for(const f of p.frames){
  if(f.row[0]===':入 00')depth++;
  if(f.row[0]===':出 00'&&--depth===0)outer.push(f.offset)
 }
 check(outer.length>0,'须有完整梦域');
 const z=A.execute(p,p.rows.length,{missWakes:g.registered?[]:[outer[0]]});
 const wakes=z.review.wakes;
 return {sample:g,wakes,system:z.events.at(-1).system,waiting:z.awaitingWake,report:Boolean(report&&wakes.at(-1).main),reportAt:report?wakes.filter(q=>q.main).map(q=>q.at):[]}
}
function markers(source=eyeCase,enabled=1){
 check(enabled===0||enabled===1,'旁路限 0 或 1');
 const last=[null],out=[];
 for(const e of A.execute(A.parse(source)).events){
  if(e.op===':入 00')last.push(null);
  if(e.op===':出 00')last.pop();
  if(e.op!=='刻'||e.channel?.id!=='0201')continue;
  const c=+(e.system==='次'&&e.dreamDepth>0),o=+(last.at(-1)!==e.target);
  out.push({at:e.offset,c,o,b:enabled,mark:c*o*enabled});last[last.length-1]=e.target
 }
 return out
}
function enact(action='推窗',lucid=true,replay=false){
 check(choices.has(action),'本例只取推窗或回叩');
 let q=[':入 00','刻 识·眼 树 影','刻 识·耳 叩 窗'];
 if(lucid)q.push('觉 人 梦 知 11');
 return [...q,(replay?'':'我 ')+'刻 身·手 '+[...action].join(' '),'刻 识·耳 '+[...choices.get(action)].join(' '),':出 00'].join('\n')
}
function capture(source,omit=[]){
 check(omit.every(t=>slots.some(a=>a[0]===t)),'没有这一路');
 const z=A.execute(A.parse(source)),w=z.events.filter(e=>e.op==='刻');
 check(w.length===4&&z.review.wakes.length===1,'须为一层四项记录');
 const data=[],events=slots.map(([id,channel,track,t],i)=>{
  const e=w[i],gap=omit.includes(id);
  check(e.system==='次'&&e.channel?.id===channel,'通道或作用范围有误');
  const atom=Y.code.encode(gap?'':e.target);data.push(atom);
  const obj={id,track,kind:gap?'未录':'构拟',t,dt:200000,eps:0,format:gap?'none':'text',size:atom.length,channel};
  if(!gap)Object.assign(obj,{flow:e.agency?'出':'入',agency:e.agency});
  return obj
 });
 return Y.encode({title:'树影与叩窗',clock:1000000,length:1300000,events},data)
}
function examine(packet){
 const {d,data}=Y.decode(packet);
 check(d.title==='树影与叩窗'&&d.clock===1000000&&d.length===1300000&&data.length===4,'只接本例的四项梦境记录');
 const words=slots.map(([id,channel,track,t],i)=>{
   const e=d.events[i];
   check(Object.keys(e).every(k=>['id','track','kind','t','dt','eps','format','size','channel','flow','agency'].includes(k)),'附加字段不能变成行动');
   check(e.id===id&&e.channel===channel&&e.track===track&&e.t===t&&e.dt===200000&&e.eps===0,'事件、地址或时刻不合');
   if(e.kind==='未录'){
     check(!('flow'in e)&&!('agency'in e),'未录项不赋予发起位或流向');return null
   }
   check(e.kind==='构拟'&&e.format==='text','拒收其他试件');
   check(e.agency===+(id==='hand')&&e.flow===(id==='hand'?'出':'入'),'发起位或流向不符');
   return new TextDecoder('utf-8',{fatal:true}).decode(data[i])
 });
 const candidates=[...choices].filter(([op,e])=>['树影','叩窗',op,e].every((v,i)=>words[i]===null||v===words[i])).map(p=>p[0]);
 check(candidates.length,'记录与两条可行经过都不相合');
 return {words,candidates,fill:words.flatMap((v,i)=>v===null?[i]:[])}
}
function receive(packet,take=null,{session=1,signal=1,fail='ok'}={}){
 const x=examine(packet);
 check(!x.fill.some(i=>i<2),'开端两项不齐，不续写');
 const replay=take===null;
 if(replay){check(!x.fill.length,'有缺录，不能当作完整重放');take=x.words[2]}
 check(choices.has(take),'后续须由本地另选');
 check(Number.isSafeInteger(session)&&session>0&&session===signal,'没有相合的活动梦层');
 const source=enact(take,false,replay),p=A.parse(source);
 const stop=p.frames.at(-1).offset,z=A.execute(p,p.rows.length,{missWakes:fault(fail).registered?[]:[stop]});
 const w=z.events.filter(e=>e.op==='刻'),hostWrites=Object.keys(z.lanes.主).length;
 check(!hostWrites&&w.every(e=>e.system==='次'),'跨界写入');
 return {mode:replay?'重放':'续写',source,words:w.map(e=>e.target),agency:w.map(e=>e.agency),receipt:z.review.wakes[0],hostWrites,waiting:z.awaitingWake}
}
function phase(route,pi){
 check(routes.includes(route)&&Number.isFinite(pi),'相位或接法不合');
 // Conditional path states after measuring the mark, without renormalising.
 const c=Math.cos(Math.PI*pi),s=Math.sin(Math.PI*pi),q=Math.SQRT1_2;
 let v=route==='undo'?[[null,q,q*c,q*s]]:route==='path'?[[0,q,0,0],[1,0,q*c,q*s]]:[[0,.5,c/2,s/2],[1,.5,-c/2,-s/2]];
 const rows=v.map(([m,a,b,i])=>{
  if(route==='feed'&&m===1){b=-b;i=-i}
  return [m,((a+b)**2+i**2)/2,((a-b)**2+i**2)/2]
 });
 return {route,phasePi:pi,p0:rows.reduce((x,z)=>x+z[1],0),rows}
}
function template(action,pi){
 const p=['OPENQASM 3.0;','include "stdgates.inc";','qubit[2] q;'];
 if(action!=='undo')p.push('bit m;');
 p.push('bit b;','h q[0];','p('+pi+(Number.isInteger(pi)?'.0':'')+' * pi) q[0];','cx q[0], q[1];');
 if(action==='undo')p.push('cx q[0], q[1];');
 else{
  if(action!=='path')p.push('h q[1];');
  p.push('m = measure q[1];');
  if(action==='feed')p.push('if (m) { z q[0]; }')
 }
 p.push('h q[0];','b = measure q[0];');
 return p.join('\n')+'\n'
}
function thermal(temp,f=5){
 check(temp>0&&f>0&&Number.isFinite(temp)&&Number.isFinite(f),'温度和频率须为正值');
 return 1/(1+Math.exp(6.62607015e-34*f*1e9/(1.380649e-23*temp)))
}
root.DreamMachine={choices,slots,descriptors,samples,eyeCase,faults,routes,sample,fault,boundary,markers,enact,capture,examine,receive,phase,template,thermal};
})(globalThis);
