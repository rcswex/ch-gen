/* Four-hex-digit glyph machine. Source is data. Only the local VM executes it. */
(function(global){
'use strict';
const A=global.Assembly;
const program=name=>A.programs.find(p=>p.name===name).source;
function run(src){return A.execute(A.parse(src))}
function summary(source){
 const p=A.parse(source),m=A.execute(p);
 return {length:p.words.length,transfer:m.transfer,scene:m.scene,review:m.review,results:m.events.map(e=>e.result),
  wakes:m.review.wakes,routes:m.events.filter(e=>e.channel).map(e=>({port:e.channel,origin:e.origin??null,agency:e.agency??null})),
  sources:m.events.map(e=>e.source),scopes:m.events.map(e=>e.scope),
  streams:m.flow.map(([at,name,entries,hits])=>({at,name,of:entries.map(v=>v[0]),hits})),
  pointers:m.marks,combines:m.projections,red:m.replies}
}
function reviewProgram(sequence){
 if(typeof sequence!=='string'||!/^[01?]*$/.test(sequence))throw Error('处置只取 1、0、?');
 const base=program('退域').split('\n').slice(0,5);
 for(let i=0;i<sequence.length;i++){
   const role='源据证时法'[i%5],choice={'0':'取','1':'舍','?':'待'}[sequence[i]];
   base.push('刻 '+role+' 甲 取','态 '+role+' 甲 取','刻 '+role+' 乙 '+choice,'态 '+role+' 乙 '+choice,'伦 声 察 '+role)
 }
 return base.join('\n')
}
function generate({theta=2,gain=2,cap=4,rate=1,allow=true}={}){
 const cfg={theta,gain,cap,rate};
 if(!theta||!Object.values(cfg).every(v=>Number.isInteger(v)&&v>=0&&v<=10))throw Error('各量限零至十的整数，阈值须为正');
 const instructions=[],seen=new Map(),steps=[],names='零一二三四五六七八九十';
 const action=(op,key,v)=>instructions.push([op,key,v<0?'负':'正',names[Math.abs(v)]].join(' '));
 function value(e){
  if(e.op!=='态'||e.value==null)throw Error('缺少读数');
  return (e.value[0]==='负'?-1:1)*names.indexOf(e.value[1])
 }
 action('刻','向',0);action('刻','适',0);
 for(let i=0;i<3*(2*cap+1)+2;i++){
  action('态','向',0);action('态','适',0);
  const log=run(instructions.join('\n')).events;
  const m=value(log.at(-2)),h=value(log.at(-1)),k=m+':'+h;
  if(i){
   if(seen.has(k)){
    const lead=seen.get(k),period=steps.length-1-lead;
    action('识','向',m);action('识','适',h);
    return {source:instructions.join('\n'),steps,lead,period}
   }
   seen.set(k,i-1)
  }
  const x=i?0:theta,can=!!i||allow,z=global.Generator.step([m,h],x,cfg,can);
  steps.push([m,h,x,z.v,z.d,z.b,z.h]);
  if(z.d&&can)action('刻','向',z.b);
  action('刻','适',z.h)
 }
 throw Error('有限状态数以外没有回返')
}
function recording(source,us=1000){
 if(!Number.isInteger(us)||us<1||us>1000000)throw Error('时基须为 1 至 1000000 微秒');
 const Y=global.Yipin,log=run(source).events;
 const directory={title:'字素意识机的执行记录',clock:1000000,length:log.length*us,events:[]},blobs=[];
 for(const [i,e] of log.entries()){
  const b=Y.code.encode(A.hex(e.offset,4)+' '+e.op+' '+e.name+' '+e.target+' | '+e.source+' '+e.bits+' '+(e.result??'?'));
  directory.events.push({id:'e'+(i+1),track:['态','刻','识'].includes(e.op)?'读写':'判别与控制',
    kind:'演算',t:i*us,dt:us,eps:0,format:'text',size:b.length});
  if(e.channel)directory.events.at(-1).channel=e.channel.id;
  if(e.agency!=null)directory.events.at(-1).agency=e.agency;
  blobs.push(b)
 }
 return Y.encode(directory,blobs)
}
function logicalWord(op,bits){
 const row=A.rows[A.byOp.get(op)],v=A.ask(op,[...bits].map(c=>c==='?'?null:+c));
 const circuit=A.circuit(row.table,bits),last=circuit.at(-1);
 if(last&&(last.state.slice(0,2)!==bits||+last.state[2]!==v))throw Error('判据和可逆短式不合');
 return {op,bits,value:v,steps:circuit,formula:A.masks[row.table],table:row.table,code:row.id}
}
global.GlyphMachine=Object.freeze({program,summary,run,generate,reviewProgram,recording,logicalWord})
})(globalThis);
