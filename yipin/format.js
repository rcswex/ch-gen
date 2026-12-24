/* YIP1: times are microseconds, offsets are byte offsets, zero payload is explicit. */
(function(scope){
'use strict';
const Max=4194304,Limit=60000000,code=new TextEncoder(),utf=b=>new TextDecoder('utf8',{fatal:true,ignoreBOM:true}).decode(b);
const dec=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0)),int=(t,min=0,max=Limit)=>Number.isInteger(t)&&min<=t&&t<=max;
const obj=a=>a&&Object.getPrototypeOf(a)===Object.prototype;
const str=(s,max=128)=>typeof s==='string'&&s.length&&[...s].length<=max&&!/[\u0000-\u001F\uD800-\uDFFF]/u.test(s);
const check=(pass,reason)=>{if(!pass)throw Error(reason)};
const keyNames=(a,ks,optional=[])=>obj(a)&&ks.every(k=>Object.hasOwn(a,k))&&Object.keys(a).every(k=>ks.includes(k)||optional.includes(k));
const choices=['测得','自述','推算','演算','未录','构拟'];
const hdr={幅:'身群邦文宙',域:'感情思造道',时:'瞬事生世劫',材:'',式:''},A=scope.Assembly;
const labelMap=new Map([['+','出'],['−','入'],['-','入']]);
const pathMap=new Map(Array.from('●◐▲▼■◆眼耳鼻舌身意',(v,i)=>[v,A.channels[i%6].name]));
function contextOK(d){
 check(obj(d)&&int(Object.keys(d).length,1,5),'境栏数不合');
 for(const [k,v] of Object.entries(d)){
   check(Object.hasOwn(hdr,k)&&str(v)&&v.trim()&&!/[「」]/.test(v),'境栏名称、长度或引号有误');
   if(hdr[k])check([...v].length===1&&hdr[k].includes(v),k+'的取值不合')
 }
}
function validateChannel(a){
 if('agency'in a)check('channel'in a&&int(a.agency,0,1)&&!['none','link','q8'].includes(a.format),'发起位须随完整通道事件取 0 或 1');
 if('channel' in a){
   check(A.channelCodes.has(a.channel),'须给四位通道名');
   check(!['q8','link'].includes(a.format),'另存线路与外指不强作某一路')
 }
 if('flow' in a){
   check(['入','出'].includes(a.flow),'流向取入或出，未给则不填');
   check(!['none','q8','link'].includes(a.format),'缺录、外指与另存线路不代填流向')
 }
 if('context'in a)contextOK(a.context)
}
function fields(s){
 let val='',q=false,out=[];
 for(const c of s){
  if(c==='「'){check(!q&&['材','式'].includes(val),'引号只用于材、式，不可套引');q=true}
  if(c==='」'){check(q,'意外的后引号');q=false}
  if(' 　\t'.includes(c)&&!q){if(val)out.push(val);val=''}else val+=c
 }
 check(!q,'引号未合');if(val)out.push(val);return out
}
function parseNote(source){
 check(typeof source==='string'&&[...source].length<=16384,'最多 16384 字符');
 const defaults={},rows=[];
 source.replace(/\r\n?/g,'\n').split('\n').forEach((s,no)=>{
  try{
   let t=fields(s);if(!t.length)return;let row={},sub={};
   if(pathMap.has(t[0])||A.channelIds.has(t[0])){
    const word=t.shift();row.channel=A.channelIds.get(pathMap.get(word)||word)
   }
   if(t.length&&!Object.hasOwn(hdr,t[0][0]))row.flow=[...t.shift()].map(c=>labelMap.get(c)??c).join('');
   for(const x of t){
    const k=x[0];check(Object.hasOwn(hdr,k)&&!Object.hasOwn(sub,k),'境栏重复或拼错');
    if(k==='材'||k==='式'){check(x[1]==='「'&&x.at(-1)==='」','材、式要用「」');sub[k]=x.slice(2,-1)}
    else sub[k]=x.slice(1)
   }
   if(Object.keys(sub).length)contextOK(sub);
   if(!Object.keys(row).length){
    check(!rows.length&&!Object.keys(sub).some(k=>Object.hasOwn(defaults,k)),'全段共用的境放在开头，每项一次');
    Object.assign(defaults,sub);return
   }
   if(Object.keys(defaults).length||Object.keys(sub).length)row.context={...defaults,...sub};
   validateChannel(row);rows.push(row)
  }catch(e){throw Error('第 '+(no+1)+' 行，'+e.message)}
 });
 check(Object.keys(defaults).length||rows.length,'请先写入记录');
 check(rows.length<=256,'最多 256 行记录');return {defaults,rows}
}
function attach(d,ids,text){
 const k=new Set(d.events.map(x=>x.id)),a=parseNote(text);
 check(ids.length&&new Set(ids).size===ids.length&&ids.every(x=>k.has(x)),'事件名称重复或不存在');
 const rows=a.rows.length?a.rows:ids.map(()=>({context:a.defaults}));
 check(rows.length===ids.length,'事件数和序列行数不等');
 const items=new Map(ids.map((key,i)=>[key,rows[i]]));
 return {...d,events:d.events.map(e=>{
   if(!items.has(e.id))return {...e};
   let {channel,context,flow,...b}=e;if(b.agency!=null&&channel!==items.get(e.id).channel)throw Error('改通道前须另核发起位，已保留原记录');Object.assign(b,items.get(e.id));validateChannel(b);return b
 })}
}
function select(d,id){
 check(A.channelCodes.has(id),'未分配的通道号');
 return d.events.filter(e=>e.channel===id||(id==='0205'&&A.channels.some(r=>r.id===e.channel&&r.parent===id)))
}

function validate(d,data){
 check(keyNames(d,['title','clock','length','events'])&&str(d.title,64)&&d.clock===1000000&&int(d.length,1),'目录、标题、时基或片长不合');
 let q=d.events;
 check(Array.isArray(q)&&int(q.length,1,256)&&q.length===data.length,'事件数不合');
 const ids=new Set();
 q.forEach((a,i)=>{
   const b=data[i];
   check(keyNames(a,['id','track','kind','t','dt','eps','format','size'],['rate','ref','unit','caption','channel','flow','context','agency']),'轨项字段不合');
   validateChannel(a);
   check(str(a.id,32)&&!ids.has(a.id)&&str(a.track,32)&&choices.includes(a.kind),'代号重复或轨名、来源不合');ids.add(a.id);
   check(int(a.t)&&int(a.dt)&&int(a.eps)&&a.t+a.dt<=d.length,'时间超限');
   check(int(a.size,0,Max)&&b instanceof Uint8Array&&b.length===a.size,'载荷大小不合');
   if('ref'in a)check(Array.isArray(a.ref)&&a.ref.length===2&&int(a.ref[0])&&int(a.ref[1],a.ref[0],d.length),'回指时段有误');
   for(const k of ['unit','caption'])if(k in a)check(str(a[k]),'说明无效');
   check(('rate'in a)===(a.format==='pcm8'),'采样率只给声轨用');
   check((a.kind==='未录')===(a.format==='none'),'未录须另列');
   switch(a.format){
     case 'text':check(str(utf(b),1024),'文字记录无效');break;
     case 'pcm8':check(int(a.rate,8000,48000)&&b.length&&b.length*1000000===a.dt*a.rate,'声轨数据或采样率异常');break;
     case 'gray8':check(int(b.length,1,64),'灰阶超过范围');break;
     case 'none':check(!b.length,'未录项不能带数据');break;
     case 'link':check('ref'in a&&!b.length,'所指不可代填');break;
     case 'q8':check(int(b.length,1,512)&&a.kind==='演算','线路转储须另存为演算');b.forEach(scope.Assembly.decodeGate);break;
     case 'bytes':check(b.length,'通用记录为空');break;
     default:throw Error('不支持这种格式')
   }
 });return {d,data}
}
function decode(z){
 check(z instanceof Uint8Array&&z.length>=8&&z.length<=Max&&utf(z.subarray(0,4))==='YIP1','文件标志或长度有误');
 let at=8+new DataView(z.buffer,z.byteOffset,z.byteLength).getUint32(4,false);
 check(at<=z.length,'文件目录不全');
 const d=JSON.parse(utf(z.subarray(8,at))),data=[];
 check(obj(d)&&Array.isArray(d.events)&&int(d.events.length,1,256),'缺少事件目录或事件过多');
 for(const row of d.events){
   check(obj(row)&&int(row.size,0,Max)&&at+row.size<=z.length,'数据长度不合');
   data.push(z.slice(at,at+row.size));at+=row.size
 }
 check(at===z.length,'末项之后仍有数据');
 return validate(d,data)
}
function encode(d,data){
 validate(d,data);
 const h=code.encode(JSON.stringify(d)),size=8+h.length+data.reduce((z,q)=>z+q.length,0);
 check(size<=Max,'本页只处理 4 MiB 以内的试件');
 const out=new Uint8Array(size);out.set(code.encode('YIP1'));new DataView(out.buffer).setUint32(4,h.length,false);out.set(h,8);
 let at=8+h.length;
 for(const b of data){out.set(b,at);at+=b.length}
 return out
}
function delta(t,s){const r=t.t-s.t,q=t.eps+s.eps;return [r-q,r+q]}
scope.Yipin={select,parseNote,attach,utf,dec,code,validate,decode,encode,delta,Max}
})(globalThis);