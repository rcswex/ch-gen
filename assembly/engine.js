/* Four hexadecimal digits per system word, six per transfer cell. Input masks are a separate evidence stream, never bytes guessed from the text. */
(function (scope){
'use strict';
const {rows,programs,masks,channels}=scope.CharAssembly;
const channelIds=new Map(channels.map(r=>[r.name,r.id]));
const channelCodes=new Map(channels.map(r=>[r.id,r.name]));
const byOp=new Map(rows.map((r,i)=>[r.label,i]));
const byId=new Map(rows.map(r=>[r.id,r.label]));
const roles=['令','名','性','字'], scalar=n=>Number.isInteger(n)&&n>=0&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff);
const hex=(n,d=2)=>n.toString(16).padStart(d,'0').toUpperCase();
const qraw=t=>typeof t==='string'&&/^[QD]\+50[0-9A-F]{2}$/.test(t);
const ptr='P+8000',constants=new Map([[0x8000,0]]);
const display=t=>t===ptr?'↗':rawTel(t)?String.fromCodePoint(parseInt(t.slice(-2),16)):qraw(t)?String.fromCodePoint(parseInt(t.slice(2),16)):t;
function decodeGate(n){
 if(!Number.isInteger(n)||n<0||n>255)throw Error('每条线路指令占一个字节');
 const a=n>>6,p=(n>>4)&3,s=(n>>2)&3,v=n&3;
 if(![1,2].includes(a)||new Set([p,s,v]).size<3)throw Error(hex(n)+' 无此线路或重用了同一根线');
 return {op:a===1?'A':'B',p,s,v}
}
function simulate(code,initial='1100'){
 if(!/^[01]{4}$/.test(initial))throw Error('须给四根线的四位基输入');
 const w=[...initial].map(Number),steps=[initial];
 for(const n of code){
   const {op,p,s,v}=decodeGate(n);
   if(op==='A'){w[v]^=w[p]&w[s];w[s]^=w[p]}
   else{w[p]^=w[s];w[s]^=1}
   steps.push(w.join(''))
 }
 return steps
}
const gateDump=p=>p.rows.filter(r=>r[0]==='刻'&&qraw(r[3])&&r[3][0]==='Q').map(r=>parseInt(r[3].slice(-2),16));
const label=(c)=>c===ptr?'P8000':[...display(c)].map(t=>hex(t.codePointAt(0),4)).join(' ');
const escapeCell=c=>/^[\s\p{C}\u0085]$/u.test(c)?'U+'+label(c):c;
const safe=c=>escapeCell(c)===c?display(c):'◌';
const bits=p=>p.map(q=>q===null?'?':String(q)).join('');
const same=(v,t)=>v===null?null:+(t===v);
const clean=txt=>txt.split(/\r\n?|\n/).map((s,i)=>[s.split('//')[0].trim(),i+1]).filter(l=>l[0]);
function fromSource(t){
 if(t==='字身'||t==='【字】【身】')return '身·身';
 if(t==='字字U+02E0'||t==='【字】【字】U+02E0')return String.fromCodePoint(0x02e0);
 if(t==='【身】')return '识·身';
 if(t.toUpperCase()===ptr)return ptr;
 if(rawTel(t.toUpperCase())||qraw(t.toUpperCase()))return t.toUpperCase();
 if(/^U\+[0-9a-f]{4,6}$/i.test(t)){let n=parseInt(t.slice(2),16);if(scalar(n))return String.fromCodePoint(n);throw Error('码位不在标量区')}
 return t
}
const wakeMessage='0FFF【醒】是本层梦流结束的来码，不能发令。用 :入 00 和 :出 00 观察起止，用 字 醒 取得字形。';
const inboundMessage='FF FE 只登记【×】的到达。汉字字素意识机不能发出或执行这项来码。要保存字形，请在内容格写 × 或 U+00D7。';
function inspectAddress(address){
 if(!Number.isInteger(address)||address<0||address>65535)throw Error('须给出四位地址');
 const value=hex(address,4),op=byId.get(value);
 if(address===0xfff)return {address:value,glyph:'醒',mode:'receipt',executable:false};
 if(address===0x1110)return {address:value,glyph:'我',mode:'agency',executable:false};
 if(channelCodes.has(value))return {address:value,glyph:channelCodes.get(value),mode:'channel',executable:false};
 if(address>>8===0xa5)return {address:value,glyph:String.fromCodePoint(address&255),mode:'transfer',executable:false};
 if(address===1||address===255)return {address:value,glyph:address===1?'入梦':'出梦',mode:'switch',executable:false};
 return {address:value,glyph:address===0xfffe?'×':address===0?'':op??null,mode:address===0xfffe?'passive':address===0?'off':op?'local':'unassigned',executable:!!op}
}
class Boundary{
 constructor(){this.receipts=[]}
 receive(address,tick){
  if(address!==0xfffe)throw Error('边界只登记 FFFE');
  if(!Number.isSafeInteger(tick)||tick<0||tick<=(this.receipts.at(-1)?.tick??-1))throw Error('须给出递增的外层时刻');
  const receipt=Object.freeze({tick,number:this.receipts.length+1,address:'FFFE',glyph:'×'});
  this.receipts.push(receipt);return receipt
 }
}
function local(op){if(op==='×')throw Error(inboundMessage);if(op==='醒')throw Error(wakeMessage)}
// A2. Offsets, extents and service capacity count machine words. File I/O uses big-endian pairs.
const START=0x00a2,STOP=0xfe,DATA=0xf0,QUOTE=0xff0f;
const ctrl=new Map([[':空',0],[':隔',3],[':停',2]]);
const switchCode=4;
for(const r of rows){
 const d=r.scope;if(d==='*')continue;
 const q=parseInt(d,16)*256;
 ctrl.set(':入 '+d,d==='00'?1:[switchCode,q]);
 ctrl.set(':出 '+d,d==='00'?255:[switchCode,q+1])
}
const backCtrl=new Map([...ctrl].map(([key,id])=>[String(id),key]));
const sizeWord=count=>count<65535?[count]:[65535,count>>>16,count&65535];
const rawTel=t=>typeof t==='string'&&/^T\+A5[\dA-F]{2}$/.test(t);
const toBytes=w=>w.flatMap(n=>[n>>8,n&255]);
function toWords(bytes){
 if(bytes.length%2)throw Error('缺半字，四位机无法装入');
 const w=[];
 for(let a=0;a<bytes.length;a+=2){
  if(!Number.isInteger(bytes[a])||!Number.isInteger(bytes[a+1])||bytes[a]<0||bytes[a]>255||bytes[a+1]<0||bytes[a+1]>255)throw Error('文件字节超出范围');
  w.push(bytes[a]*256+bytes[a+1])
 }
 return w
}
function transferSymbol(text){
 const n=text.codePointAt(0);
 if(!scalar(n)||[...text].length!==1)throw Error('一格须给出一个 Unicode 标量');
 if(n<256)return [0xa500+n];
 if(n>65535||n===0x8000||n===QUOTE||[0xa4,0xa5,0xa6,0xaf].includes(n>>8))return [0xa600+(n>>16),n&65535];
 return [n]
}
function transferRegister(text,register=6,system=4){
 if(!Number.isInteger(register)||register<1||register>1024)throw Error('转存器位数超出范围');
 if(!Number.isInteger(system)||system<4||system>1024)throw Error('系统字宽至少为四位');
 const stored=[],serial=[];
 for(const x of text){
  const n=x.codePointAt(0);
  if(!scalar(n))throw Error('转存格须为 Unicode 标量');
  if(n.toString(16).length>register)throw Error('U+'+hex(n,4)+' 超出 '+register+' 位转存器，不能截去高位');
  stored.push(hex(n,register));for(const word of transferSymbol(x))serial.push(extend(word,system))
 }
 return {system,register,stored,slots:stored.length,serial,bodyWords:serial.length}
}
function inspectBody(text){
 const chars=Array.from(text),data=chars.flatMap(transferSymbol),size=data.length;
 if(!size||size>0xffffffff)throw Error('【字】包须有正文，且不能超出长度');
 const head=[...(size===1?[]:size<255?[0xfe00+size]:[0xfeff,size>>>16,size&65535]),QUOTE];
 return {head,data,size,glyphs:chars.length}
}
function routeOperand(frame){
 const [op,name]=frame.row,id=channelIds.get(name);if(!id)return null;
 const raw=operandCells(frame.row)[1];
 return {id,name,parent:channels.find(r=>r.id===id).parent,access:({态:'读',刻:'写',识:'截取'})[op]??'参照',
  agency:op==='刻'?+frame.voluntary:null,
  source:frame.offset+1+Number(frame.voluntary||false),words:raw.map(v=>hex(v,4)).join(''),length:raw.length,escaped:name==='身·身',
  scope:op==='态'&&id==='0205'?'身识汇看':'本路'}
}
function operandCells(row){
 local(row[0]);
 if(row.length!==4)throw Error('普通行请按「令 名 性 字」写四格');
 if(row[0]==='字'){
   if(row[1]||row[2])throw Error('【字】只取连续正文，如「字 智能小猫」');
   let z=inspectBody(row[3]);return [z.head,z.data]
 }
 return row.map((c,r)=>{
   if(!r){
    const id=rows[byOp.get(c)]?.id;
    if(!id)throw Error('“'+c+'”没有操作号，请查基本操作字表');
    return [parseInt(id,16)]
   }
   if(r===1&&channelIds.has(c))return [...(c==='身·身'?[QUOTE]:[]),parseInt(channelIds.get(c),16)];
   if(r===1&&c==='\u02E0')return [QUOTE,QUOTE,0x02E0];
   if(r===3&&c===ptr)return [0x8000];
   if(r===3&&rawTel(c))return [parseInt(c.slice(2),16)];
   if(r===3&&qraw(c)){
    const b=parseInt(c.slice(-2),16);
    if(c[0]==='Q')decodeGate(b);
    return [(c[0]==='Q'?0xa400:0xaf00)+b]
   }
   const w=transferSymbol(c);
   return c.codePointAt(0)<256||(r===1&&channelCodes.has(hex(c.codePointAt(0),4)))?[QUOTE,...w]:w
 })
}
function pack(row){
 if(row.length===5&&row[0]==='我'){
  if(row[1]!=='刻'||!channelIds.has(row[2]))throw Error('【我】只限定紧接的一笔通道写入');
  return toBytes([0x1110,...operandCells(row.slice(1)).flat()])
 }
 return toBytes(operandCells(row).flat())
}
function frameBody(bytes){
 const w=toWords(bytes),frames=[],stack=[];
 if(w[0]===0xfffe)throw Error(inboundMessage);
 if(w[0]!==START)throw Error('须有整字起始标志 00A2，旧版转储请由源行重编');
 let k=1;
 function take(){if(k>=w.length)throw Error('第 '+hex(k,4)+' 字处缺数据');return w[k++]}
 function literal(){
  let v=take();
  if(v>>8===0xa5)return String.fromCodePoint(v&255);
  if(v>>8===0xa6)v=(v&255)*65536+take();
  if(!scalar(v))throw Error('标量越界或落在代理码段');
  return String.fromCodePoint(v)
 }
 function field(role){
  const v=w[k];
   if(role===1&&v===QUOTE&&w[k+1]===0x02e0){take();take();return '身·身'}
   if(role===1&&v===QUOTE&&w[k+1]===QUOTE){
     take();take();if(take()!==0x02e0)throw Error('双重转义仅用于名格中与全身专址重合的字符');
     return String.fromCodePoint(0x02e0)
   }
   if(role===1&&v===0x02e0)throw Error('名格取全身须写【字】【身】，即 FF0F 02E0');
   if(v===QUOTE){take();return literal()}
   if(role===1&&Number.isInteger(v)&&channelCodes.has(hex(v,4)))return channelCodes.get(hex(take(),4));
  if(role===3){
   if(v===0x8000){take();return ptr}
   if(v>>8===0xa5)return 'T+'+hex(take(),4);
   if(v>>8===0xa4||v>>8===0xaf){
    take();if(v>>8===0xa4)decodeGate(v&255);
    return (v>>8===0xa4?'Q':'D')+'+50'+hex(v&255)
   }
  }
  return literal()
 }
 while(true){
  const p=k;let u=take(),cells,row,extra='';
  const voluntary=u===0x1110;
  if(voluntary){u=take();if(u!==0xffff)throw Error('【我】之后应为一次通道写入，标记不可重叠')}
  if(u===STOP){
   if(k!==w.length)throw Error('终止后仍有数据');
   if(stack.length)throw Error('有未退出的域');
   if(!frames.length)throw Error('未写程序正文');
   return frames
  }
  if(u===0xfff)throw Error(hex(p,4)+'　'+wakeMessage);
  if(u===0xfffe)throw Error(hex(p,4)+'　'+inboundMessage);
  const route=u===switchCode?[u,take()]:[u];
  if(u===switchCode&&!backCtrl.has(String(route)))throw Error(hex(p,4)+'　未知的域号或开关位');
  if(backCtrl.has(String(route))){
   const tag=backCtrl.get(String(route));
   if(tag.startsWith(':入'))stack.push(tag.slice(3));
   if(tag.startsWith(':出')&&stack.pop()!==tag.slice(3))throw Error(hex(p,4)+'　退出次序不合');
   row=[tag,'','',''];cells=[route]
  }else{
   if(u===START)throw Error('起始标志重复');
   let extent=1;
   if(u>>8===0xfe){
     extent=u&255;
     if(extent===255){extent=take()*65536+take();if(extent<255)throw Error('不得以长包表示短包')}
     u=take();if(extent<2||u!==QUOTE)throw Error('长度前缀须紧邻【字】，长度至少 2')
   }
   const d=hex(u>>8),op=byId.get(hex(u,4));
   if(stack.length&&op&&!['*',stack.at(-1)].includes(rows[byOp.get(op)].scope))throw Error(hex(p,4)+'　当前域不收此项');
   if(!op)throw Error(hex(p,4)+'　未分配的操作地址 '+hex(u,4));
   if(u===QUOTE){
    const stop=k+extent;
    if(stop>w.length)throw Error('【字】包短于声明长度');
    const chars=[];while(k<stop)chars.push(literal());
    if(k!==stop)throw Error('【字】包截断了换页');
    row=[op,'','',chars.join('')]
   }else row=[op,field(1),field(2),field(3)];
   cells=operandCells(row);
   if(voluntary){
    if(!channelIds.has(row[1]))throw Error('【我】只限定紧接的一笔通道写入');
    cells[0]=[0x1110,...cells[0]]
   }
   const expected=cells.flat();
   if(k-p!==expected.length||expected.some((a,i)=>w[p+i]!==a))throw Error(hex(p,4)+'　字形或转存类别不规范');
   if(w[k]===DATA){
    if(u===QUOTE)throw Error('字本体不带附料');
    k++;let n=take();
    if(n===65535){n=take()*65536+take();if(n<65535)throw Error('长计数不合')}
    if(!n||k+n>=w.length)throw Error('附料长度不合');
    const v=w.slice(k,k+n);
    if(v.some(i=>(i>>8)!==0xaf))throw Error('附料未逐字转存');
    extra=v.map(i=>hex(i&255)).join('');k+=n
   }
  }
  frames.push({offset:p,size:k-p,row,voluntary,raw:bytes.slice(p*2,k*2),words:w.slice(p,k),cells,extra})
 }
}
function unpack(bytes){return frameBody(bytes).map(f=>f.voluntary?['我',...f.row]:f.row)}
function frameObject(bytes,evidence=new Map()){
 bytes=Array.from(bytes);const frames=frameBody(bytes);
 return {bytes,words:toWords(bytes),frames,rows:frames.map(f=>f.row),evidence}
}
const bodyScalar=/^U\+[0-9a-f]{4,6}(?:,U\+[0-9a-f]{4,6})*$/i;
function sourceBody(s){
 return bodyScalar.test(s)?s.split(',').map(fromSource).join(''):s
}
function escapeBody(s){
 return bodyScalar.test(s)||s.includes('//')||/[\s\p{C}\u0085]/u.test(s)?Array.from(s,x=>'U+'+hex(x.codePointAt(0),4)).join(','):s
}
function parse(text){
 const w=[START],evidence=new Map(),src=clean(text);
 if(src.length>2048)throw Error('本页一次可试排 2048 行');
 if(!src.length)throw Error('先写一行，例如「刻 灯 绿 态」');
 for(const [str,i] of src){
  try{
   const t=str.split(/\s+/u);
   if(['我刻','【我】【刻】'].includes(t[0]))t.splice(0,1,'我','刻');
   if(t[0]==='我'||t[0]==='【我】'){
    t.shift();
    if(t[0]!=='刻'||t.length<4)throw Error('【我】之后须有一笔通道写入');
    w.push(0x1110)
   }
   if(str.startsWith(':')){
    const cmd=ctrl.get(t.join(' ').toUpperCase());if(cmd===undefined)throw Error('无此控制标志');
    w.push(...[cmd].flat());continue
   }
   if(t[0]==='字'){
    if(t.length!==2)throw Error('【字】只带一项连续正文，如「字 智能小猫」');
    const {head,data}=inspectBody(sourceBody(t[1]));
    w.push(...head);for(const n of data)w.push(n);
    continue
   }
   let payload=[];
   if(t.at(-1).startsWith('@')&&t.length>4){
    const hexstr=t.pop().slice(1);if(!/^(?:[0-9A-Fa-f]{2})+$/.test(hexstr))throw Error('@ 后请连写十六进制字节');
    if(hexstr.length>524288)throw Error('材料超过 256 KiB');
    payload=hexstr.match(/../g).map(z=>parseInt(z,16))
   }
   if(t.length===5){
    let z=t.pop();
    if(!/^[01?]{2}$/.test(z))throw Error('外给两问用 0、1 或 ?，如 1?');
    if(['态','刻','识'].includes(t[0]))throw Error('读写与结果由实际执行给出，不能另填答案');
    evidence.set(w.length,[...z].map(n=>n==='?'?null:+n))
   }
   const row=t.map((s,j)=>j?fromSource(s):s);w.push(...operandCells(row).flat());
   if(payload.length){
    w.push(DATA,...sizeWord(payload.length));for(const v of payload)w.push(0xaf00+v)
   }
  }catch(e){throw Error('第 '+i+' 行　'+e.message)}
 }
 w.push(STOP);
 return frameObject(toBytes(w),evidence)
}
function parseHex(text,width=4){
 if(!Number.isInteger(width)||width<4||width>1024)throw Error('字宽取 4 至 1024 位');
 const z=text.trim().split(/\s+/gu);
 if(z.some(t=>!t.length||t.length%width||!/^[\da-f]+$/i.test(t)))throw Error('每字须写满 '+width+' 个十六进制位，组内不可留空');
 const w=[];
 for(const s of z)for(let j=0;j<s.length;j+=width){
  const part=s.slice(j,j+width);
  if(/[^0]/.test(part.slice(0,-4)))throw Error('四位基本码的扩展位须补零');
  w.push(parseInt(part.slice(-4),16))
 }
 if(w.length>524288)throw Error('试验区只装入至多 524288 字');
 return frameObject(toBytes(w))
}
function decompile(program){
 return program.frames.map(f=>{
  const p=program.evidence.get(f.offset);
  if(f.row[0]==='字')return '字 '+escapeBody(f.row[3]);
  return f.row[0].startsWith(':')?f.row[0]:(f.voluntary?'我 ':'')+f.row.map((c,i)=>i===1&&c==='身·身'?'字身':c===String.fromCodePoint(0x02e0)?'U+02E0':escapeCell(c)).join(' ')+(p?' '+bits(p):'')+(f.extra?' @'+f.extra:'')
 }).join('\n')
}
function listing(p,width=4){
 const out=w=>extend(w,width);
 return [out(START),...p.frames.map(f=>f.words.map(out).join(' ')),out(STOP)].join('\n')
}
function ask(op,pair=[null,null]){
 if(op!=='醒')local(op);
 const mask=rows[byOp.get(op)].table,vals=v=>v===null?[0,1]:[v],rv=new Set();
 for(let a of vals(pair[0]))for(let b of vals(pair[1]))rv.add(+mask[2*a+b]);
 return rv.size===1?[...rv][0]:null
}
const push=(m,k,v)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(v)};

const instruments={'凝':'据','化':'据','绝':'据','停':'迹','蓄':'迹','收':'迹','寂':'迹'};
function fromRecord(op,value){
 const criterion=instruments[op];
 if(!criterion)throw Error('这项须另给根据');
 const missing=[[null,null],'缺记录',null];
 const [prefix,count]=criterion==='据'?['取舍@',6]:['行迹@',10];
 if(!value?.startsWith(prefix))return missing;
 const hex=value.slice(prefix.length);
 if(hex.length!==count*2||!/^[a-fA-F0-9]+$/.test(hex))return missing;
 const data=hex.match(/../g).map(z=>parseInt(z,16)).map(n=>n===255?null:n);
 const test=(f,...cols)=>cols.includes(null)?null:+f(...cols);
 const known=v=>test(x=>x>0,v);
 let pair;
 if(criterion==='据'){
   const [a,b,c,d,u,v]=data,one=x=>x>0&&(x&(x-1))===0;
   if(op==='凝')pair=[test(x=>x>0&&!one(x),a),test((x,y)=>one(y)&&(x&y)===y,a,b)];
   if(op==='化')pair=[known(c),test((x,y)=>y>0&&y!==x,c,d)];
   if(op==='绝')pair=[known(u),test((x,y)=>x===y,u,v)];
   return [pair,'验据',data];
 }
 const before=data.slice(0,3),after=data.slice(3,6);
 function moving(xs){return new Set(xs.filter(v=>v!==null)).size>1?1:xs.includes(null)?null:0}
 if(data[2]!==null&&data[3]!==null&&data[2]!==data[3])return missing;
 if(op==='停')pair=[moving(before),moving(after)];
 if(op==='蓄')pair=[known(data[6]),known(data[7])];
 if(op==='收')pair=[test((a,b,c)=>a<=b&&b<=c&&a<c,...before),test((a,b,c)=>a>=b&&b>=c&&a>c,...after)];
 if(op==='寂')pair=[known(data[8]),known(data[9])];
 return [pair,'验迹',data]
}
function concentrationCheck(value){
 if(!/^量表@(?:0[0-9]){1,64}$/.test(value??''))return null;
 const data=value.slice(3).match(/../g).map(t=>parseInt(t,16));
 let ready=true,run=0;const pulses=[],confirmed=[];
 for(let i=0;i<data.length;i++){
   let c=data[i];if(c<=2)ready=true;
   if(ready&&c>=4){pulses.push(i+1);ready=false}
   run=c>=7?run+1:0;if(run===3)confirmed.push(i+1)
 }
 return {data,pulses,confirmed,ok:!pulses.length}
}
function eraserCheck(value){
 if(!/^标组@[0-9a-f]{16}$/i.test(value??''))return null;
 const counts=value.slice(3).match(/../g).map(t=>parseInt(t,16));
 if(counts.some(x=>x>100))return null;
 const [x,y,r,s,m,n,k,h]=counts;
 const ok=x>50&&x+y===100&&x===n&&y===m&&[r,s,k,h].every(v=>v===50);
 return {counts,means:[0,2,4,6].map(j=>(counts[j]+counts[j+1])/2),ok}
}

/* The sample stream and the display are two systems. An event authorizes
   one variable-sized response, not a new dispatch at each visible sample.
   A response contains only the control address, payload length and body;
   it is NOT a four-cell executable instruction. */
const bookBlocks=Object.freeze([8,16,4,12]);
function clockConfig(period,blockSpec=''){
 const t=Number(period),s=Array.isArray(blockSpec)?blockSpec:String(blockSpec).split(/[.,-]/).map(Number);
 const us=Number.isInteger(t)&&t>=50&&t<=20000?t:1000;
 const sizes=s.length>0&&s.length<=32&&s.every(k=>Number.isInteger(k)&&k>=4&&k<=64)?s.slice():bookBlocks.slice();
 return {us,sizes,stride:4};
}
function trialBlock(index,B){
 if(!Number.isInteger(B)||B<4||B>64)throw Error('试件整包为 4 至 64 字');
 return Array.from({length:B-2},(_,j)=>hex(((10+index%4)*16+j)&255)).join('')
}
function controlReply(at,body,prev=null){
 if(!Number.isSafeInteger(at)||at<1||typeof body!=='string'||!/^(?:[0-9a-f]{2})+$/i.test(body))throw Error('异常包的时序或净载荷无效');
 const length=body.length/2;
 const bytes=rows[byOp.get('警')].id+sizeWord(length).map(n=>hex(n,4)).join('')+body.toUpperCase().replace(/../g,'AF$&');
 const size=bytes.length/4,ticks=Math.ceil(size/4);
 const start=Math.max(at,prev?prev.end+1:1);
 return {at,head:'警',bytes,size,bodyWords:length,ticks,start,end:start+ticks}
}
function displayClock(trace,config=clockConfig()){
 const packets=[];
 for(const [i,n]of trace.pulses.entries()){
  const body=trialBlock(i,config.sizes[i%config.sizes.length]);
  packets.push(controlReply(n,body,packets.at(-1)));
 }
 const total=Math.max(trace.data.length,packets.at(-1)?.end||0);
 const slots=[];
 for(let n=1;n<=total;n++){
  const index=packets.findIndex(p=>n>=p.start&&n<p.end);
  const next=packets.find(p=>p.at===n);
  const packet=index<0?null:packets[index],step=packet?n-packet.start+1:0;
  const chunk=packet?packet.bytes.slice((step-1)*16,step*16):'';
  slots.push({n,us:(n-1)*config.us,packet,index,step,chunk,request:next||null,
    returned:step===1?packet.head:'',visible:packet?packet.head:'',pending:packets.filter(p=>p.at<=n&&n<p.start).length});
 }
 return {packets,slots,total}
}
function extend(address,digits=4){
 if(!Number.isInteger(address)||address<0||address>65535||!Number.isInteger(digits)||digits<4||digits>1024)throw Error('操作地址为四位，显示宽度限于 4 到 1024 位');
 return address.toString(16).toUpperCase().padStart(digits,'0');
}
function classify(rule,obs){
 if(!['液','质','内'].includes(rule))throw Error('可用质、液或内');
 if(!obs)return null;
 if(obs.length!==(rule==='内'?2:4)||! /^(?:00|01|FF)+$/.test(obs))throw Error('质、液依次给是否为水与液态两项，内给一项。各用 01、00 或 FF');
 const tests=rule==='质'?[obs.slice(0,2)]:obs.match(/../g);
 return tests.includes('00')?0:tests.includes('FF')?null:1;
}

/* The observer can inspect an earlier whole decision. Closing a scope is a separate operation. */
const release={'掉':'支撑','炸':'蓄压','傻':'判法'},after={'凋':'余形','寂':'余势'},second={'凝':'取定','化':'转求','绝':'撤去旧准','觉':'反观处境'},formChars=['■','。','.','验空',null,'·'];
function finishKey(op){
 if(release[op])return [1,op,release[op]];
 if(after[op])return [3,op,after[op]];
 if(second[op])return [2,op,second[op]];
 return null
}
function glyphStep(pos,by=1){
 if(!Number.isSafeInteger(pos)||pos<0||pos>7||!Number.isSafeInteger(by))throw Error('字模位置或步数错误');
 const cycle=[0,1,2,3,5];
 return cycle.includes(pos)?cycle[(cycle.indexOf(pos)+by%cycle.length+cycle.length)%cycle.length]:pos
}
function testLevel(level,run,aware,available){
 const range=z=>z===null?[0,1]:[z],S=new Set();
 if(![1,2,3].includes(level)||![run,aware,available].every(v=>[0,1,null].includes(v)))throw Error('三项各取 0、1 或空');
 for(const u of range(run))for(const a of range(aware))for(const b of range(available))S.add(u?(a?2:1):(!a&&b?3:0));
 return {layers:[...S].sort(),match:!S.has(level)?0:S.size===1?1:null}
}
function capacity(k){
 if(typeof k==='number'&&!Number.isSafeInteger(k))throw Error('类数超过安全整数时请用十进制字符串');
 k=BigInt(k);if(k<1n)throw Error('类数须是正整数');
 return k===1n?0:(k-1n).toString(2).length
}
function horizon(n,probe=1){
 for(const v of [n,probe])if(!/^\d{1,250}$/.test(String(v))||(typeof v==='number'&&!Number.isSafeInteger(v)))throw Error('请输入非负整数');
 n=BigInt(n);probe=BigInt(probe);if(!probe)throw Error('条件号从一计');
 return {steps:String(n),depth:String(n+1n),remaining:n>=3n?0:3-Number(n),first:String(n+1n),probe:probe>n,independentBits:String(n),histories:n<=60n?String(1n<<n):'2^'+n,shortestNeed:String(n),exampleResidual:'1/'+2n*(n||1n)}
}
function branchdepth(a,b){
 if(![a,b].every(k=>Number.isSafeInteger(k)&&k>=1&&k<1e9))throw Error('支路深度须是正整数');
 return [1+Math.max(a,b),1+Math.max(a,b+1)]
}
function transmit(signal,choice,mode,parallel=false){
 if(!['通','抹','封','锁'].includes(mode)||![signal,choice].every(v=>[0,1].includes(v)))throw Error('传识参数错误');
 const heard=+(mode!=='抹'&&signal),direct=+(mode!=='封'&&heard),bypass=+(parallel&&heard);
 return {heard,direct,choice,bypass,acted:+(mode!=='锁'&&!!(direct||bypass||choice))}
}
class Review{
 constructor(){
  this.heads=new Map();this.stack=[];this.ledger=[];this.ends=[];this.dreamEntries=[];this.wakes=[];this.forms=[];this.moves=[];this.ports=new Map();this.levels=0
 }
 inspect(name,key,history,latest,e){
  const h=this.heads.get(name);e.prior=h?.at??null;
  if(!h)return [[null,null],'无原判'];
  if([...key].length!==1||key===name)throw Error('审查须另指一处成对的条件记录');
  const observed=(history.get(key)||[]).slice(-2);
  if(observed.length!==2||observed.some(v=>v[1]===null)||!latest(key))return [[null,null],'缺对照'];
  const [[a,v],[b,w]]=observed;Object.assign(e,{reads:[a,b],terms:[v,w]});
  if(a<=h.at)return [[1,0],'重问'];
  const [s,one]=[...v],[t,two]=[...w];
  if([v,w].some(k=>[...k].length!==2||!'取舍待'.includes([...k][1])))throw Error('察读两项单字条件，处置为取、舍或待');
  if(s===t)return [[0,null],'同条件'];
  if(one==='待'||two==='待')return [[1,null],'察未定'];
  if(one===two)return [[1,0],'同处置'];
  return [[1,1],'退域']
 }
 observe(row,e,reads,given){
  const [op,name,prop,last]=row,ok=e.result,at=e.offset;
  if(op.startsWith(':入')){this.stack.push(this.heads);this.heads=new Map()}
  if(op.startsWith(':出'))this.heads=this.stack.pop();
  if(op===':隔')this.heads.clear();
  if(op===':入 00')this.dreamEntries.push(at);
  if(op===':出 00'){
    const entry=this.dreamEntries.pop(),after=this.dreamEntries.length;
    if(entry===undefined||e.dreamDepth!==after)throw Error('梦深与边界记录不合');
    e.wake={address:'0FFF',glyph:'醒',at,entry,before:after+1,after,registered:e.registered,main:after===0&&e.registered};
    this.wakes.push(e.wake);
    e.terminal={at,name:'梦',grade:1,character:'醒',track:'本层梦流',result:1};this.ends.push(e.terminal)
  }
  let node=null;
  if(op==='辨'&&ok!==null){
   const q=given?[]:(reads.get(name)||[]).slice(-2);
   node={at,name,prev:null,depth:1,op,criterion:e.target,result:ok,reads:q.map(x=>x[0]),terms:q.map(x=>x[1])}
  }
  if(e.source==='退域'){
   const p=this.heads.get(name);
   node={at,name,prev:p.at,depth:p.depth+1,op,criterion:last,result:ok,reads:e.reads,terms:e.terms}
  }
  if(node){this.heads.set(name,node);this.ledger.push(node);this.levels=Math.max(this.levels,node.depth);e.node=node}
  if(op==='游'&&ok===1&&prop!==last&&[...last].length===1){
   const key=name+[prop,last].sort().join(''),old=this.ports.get(key)??prop;
   if(old!==prop)e.conflict='出发位置与此人的最近指向不合';
   else{this.ports.set(key,last);this.moves.push({at,name,before:prop,after:last})}
  }
  if(formChars.includes(op)&&ok===1)this.forms.push([at,name,formChars.indexOf(op)]);
  const part=finishKey(op);
  if(part){
   const [grade,character,track]=part;
   e.terminal={at,name,grade,character,track,result:ok};this.ends.push(e.terminal)
  }
  e.depth=this.heads.get(name)?.depth??0;e.scope=this.stack.length;e.maxDepth=this.levels
 }
 report(){
  const {ledger,levels,ends,forms,moves,wakes}=this;
  return {heads:Object.fromEntries([...this.heads].map(([k,v])=>[k,v.at])),ledger,levels,ends,forms,moves,wakes}
 }
}

function writeSize(capacity,current,previous=null,unit=8){
 if(!Number.isSafeInteger(unit)||unit<2||!Number.isSafeInteger(capacity)||capacity<1)throw Error('正容量，点档分母至少为 2');
 if([current,...(previous===null?[]:[previous])].some(n=>!Number.isSafeInteger(n)||n<0||n>capacity))throw Error('写入量须在零与容量之间');
 const band=current===0?'空':current===capacity?'满':current<=Math.floor(capacity/unit)?'点':'圈';
 const direction=previous===null||current===previous?'未定':current>previous?'展开':'收拢';
 const marker={空:'验空',满:'■',圈:'。',点:direction==='未定'?null:direction==='展开'?'·':'.'}[band];
 return {capacity,current,previous,unit,band,direction,marker,address:marker?rows[byOp.get(marker)].id:null}
}
function sizeEvidence(op,rec){
 const {capacity:c,current:n,unit,band,direction}=rec,up={未定:null,收拢:0,展开:1}[direction];
 if(op==='■')return [1,+(n===c)];
 if(op==='。')return [+(n>Math.floor(c/unit)),+(n<c)];
 if(op==='验空')return [1,+(n>0)];
 if(op==='.'||op==='·')return [+(band==='点'),up];
 throw Error('非写入量字')
}
function execute(p,n=p.rows.length,{missWakes=[]}={}){
 const missed=new Set(missWakes);
 const exits=new Set(p.frames.filter((f,i)=>p.rows[i][0]===':出 00').map(f=>f.offset));
 if([...missed].some(k=>!Number.isInteger(k)||!exits.has(k)))throw Error('缺登位置仅取本程序退出梦域的字址');
 let awaitingWake=false;
 let transfer=transferRegister('');
 const review=new Review(),lanes={主:new Map(),次:new Map()},owners=new Map();let dreamDepth=0;
 let reads=new Map();const stack=[],scene=new Map(),pending=new Map(),flow=[],marks=[],events=[];
 let checked=new Map(),order=new Map(),links=new Map(),limits=new Map();
 const stamps=new Map(),projections=[],replies=[];
 let bodySource='识·身',agencyBit=0;const origins=new Map();
 function latest(k){
   const z=(reads.get(k)||[]).at(-1);
   return !z||z[1]===null||z[0]<(stamps.get(k)??-1)?null:z
 }
 function control(e,c,prop,payload){
   const {op,name}=e,here=latest(name),there=latest(c),key=name+c;
   const missing=(src='缺读')=>[[null,null],src];
   if(prop==='验'&&instruments[op]===c){
     const [pair,source,data]=fromRecord(op,here?.[1]);
     e.record=data;e.read=here?.[0]??null;
     return [pair,source]
   }
   if(op==='界'){
     links.delete(name);limits.delete(name);
     if(name===c||[...c].length!==1)throw Error('划界须给出另一处对象');
     if(!here||!there)return missing();
     e.reads=[here[0],there[0]];
     const verdict=classify(prop,payload);
     if(verdict===null)return [[1,null],'未决'];
     limits.set(name,{c,a:here[0],b:there[0],verdict,prop,offset:e.offset});
     return [[1,verdict],verdict?'界内':'界外']
   }
   if(op==='妙'&&prop==='外'){
     if(name===c||[...c].length!==1)throw Error('外接口须另指一个名字');
     links.delete(name);
     if(!here||!there)return missing();
     const z=limits.get(name);
     if(!z||z.c!==c||z.a!==here[0]||z.b!==there[0])return missing('待界');
     Object.assign(e,{bound:z.offset,reads:[here[0],there[0]]});
     if(z.verdict)return [[0,1],'止内'];
     links.set(name,z);return [[1,0],'外指'];
   }
   if(op==='校'){
     if(!here){checked.delete(name);return missing()}
     let good=here[1]===e.target;
     checked.set(name,good?here[0]:null);e.read=here[0];
     return [[1,+good],'对校'];
   }
   if(op==='序'&&prop==='先'){
     if(!here||!there)return missing();
     const a=here[0],b=there[0];e.reads=[a,b];order.set(key,[a,b]);
     return [[1,+(a<b)],'定序']
   }
   if(op==='合'&&prop==='映'){
     const link=links.get(name);
     if(!link||link.c!==c)return missing('缺接口');
     if(!here||!there)return missing();
     const a=here[0],b=there[0];
     if(link.a!==a||link.b!==b||limits.get(name)!==link)return missing('待界');
     if(checked.get(name)!==a||checked.get(c)!==b)return missing('待校');
     if(order.get(key)?.join(',')!==[a,b].join(','))return missing('待序');
     if(a<b){
       const vals=[here[1],there[1]];
       e.reads=[a,b];e.projection=vals;projections.push([e.offset,name,c,vals])
     }
     return [[1,+(a<b)],'合成']
   }
   if(op==='警'&&prop==='验'&&(c==='浓'||c==='瞬')){
     const lamp=concentrationCheck(here?.[1]);if(!lamp)return missing('缺量');
     e.lamp=lamp;e.read=here[0];
     if(c==='瞬')return [[1,Number(!lamp.pulses.includes(lamp.data.length))],'验瞬'];
     return [[1,+lamp.ok],'验浓']
   }
   if(op==='警'&&prop+c==='验消'){
     const z=eraserCheck(here?.[1]);if(!z)return missing('缺表');
     e.test=z;e.read=here[0];return [[1,+z.ok],'核表']
   }
   return null
 }
 for(let i=0;i<Math.min(n,p.rows.length);i++){
  const [op,name,prop,literal]=p.rows[i],addr=p.frames[i].offset,target=prop+literal+(p.frames[i].extra?'@'+p.frames[i].extra:''),pair=p.evidence.get(addr);
  local(op);
  if(awaitingWake&&![':入 00',':空',':停'].includes(op))throw Error('本层虽已结束，0FFF 尚未登记。主系统不能继续取指。');
  if(op===':入 00'){dreamDepth++;awaitingWake=false}
  if(op===':出 00'&&--dreamDepth<0)throw Error('没有待退出的梦域');
  if(op===':出 00')awaitingWake=dreamDepth===0&&missed.has(addr);
  const lane=dreamDepth?'次':'主';
  const e={offset:addr,op,name,target,source:'',bits:'',result:null,system:op===':空'?'关':awaitingWake?'待':lane,dreamDepth};
  if(op===':出 00')e.registered=!missed.has(addr);
  agencyBit=Number(p.frames[i].voluntary);
  if(channelIds.has(name))e.channel=routeOperand(p.frames[i]);
  if(op.startsWith(':')){
  if(op.startsWith(':入')||op.startsWith(':出'))Object.assign(e,{switch:+op.startsWith(':出'),domain:op.slice(3)});
   e.source=op===':空'?'空位':'控制';if(op===':空')Object.assign(e,{energy:0,issued:false,green:null,red:null});
   if(op===':隔'){reads.clear();checked.clear();order.clear();links.clear();limits.clear()}
   if(op.startsWith(':入')){stack.push([reads,links,checked,order,limits]);reads=new Map();links=new Map();checked=new Map();order=new Map();limits=new Map()}
   if(op.startsWith(':出'))[reads,links,checked,order,limits]=stack.pop()
  }else if(op==='字'){
   transfer=transferRegister(literal);Object.assign(e,{stored:transfer.stored,source:'取字本体',result:1,bits:'11',body:literal,bodyWords:p.frames[i].cells[1].length});
  }else if(op==='刻'){
   if(channelIds.has(name)){origins.set(name,agencyBit);e.agency=agencyBit;e.latch=[0,agencyBit,0]}
   lanes[lane].set(name,target);owners.set(name,lane);e.owner=lane;
   if(channelIds.has(name)&&(name==='识·身'||name.startsWith('身·'))){bodySource=name;stamps.set('识·身',addr)}
   scene.set(name,target);stamps.set(name,addr);Object.assign(e,{value:target,source:'写入',result:1});push(pending,name,[addr,op,target]);
  }else if(op==='态'){
   const view=name==='识·身'?bodySource:name;
   const v=scene.get(view)??null;e.owner=owners.get(view)??null;
   if(channelIds.has(name))Object.assign(e,{agency:origins.get(view)??null,selected:channelIds.get(name),origin:v===null?null:channelIds.get(view)});
   const glyph=v===null?null:Array.from(v).slice(1);
   e.overlay=['态',glyph===null?null:display((rawTel(glyph.slice(0,6).join(''))||qraw(glyph.slice(0,6).join('')))?glyph.slice(0,6).join(''):glyph[0])];
   Object.assign(e,{value:v,source:'取值',result:same(v,target)});
   if(v==='指'+ptr)e.overlay=['态','↗'];
   if(prop==='取'&&literal===ptr&&!p.frames[i].extra){
    const hit=v==='指'+ptr;
    Object.assign(e,{source:'解指',resolved:hit?constants.get(0x8000):null,result:v===null?null:+hit,overlay:['态',hit?'0':null]});
   }
   push(reads,name,[addr,v]);push(pending,name,[addr,op,v])
  }else if(op==='识'){
   const entries=pending.get(name)||[],hits=entries.map(row=>same(row[2],target));pending.delete(name);
   Object.assign(e,{source:'截取',span:entries,hits,result:hits.at(-1)??null});
   flow.push([addr,name,entries,hits])
  }else{
   let q=(reads.get(name)||[]).slice(-2),u,source;
   if((op==='伦'&&prop==='察'||op==='界'||op==='妙'&&prop==='外'||op==='合'&&prop==='映'||op==='零'&&prop==='验'&&literal===ptr)&&(pair||op!=='界'&&p.frames[i].extra))throw Error('本步须取当前读数，不可外填答案或越过划界');
   if(prop==='验'&&instruments[op]===literal&&(pair||p.frames[i].extra))throw Error('验迹、验据须核最近一次有效读回，不得另填答案或附料');
   const redPayload=op==='界'||op==='警'&&prop==='验'&&literal==='瞬';
   let auto=op==='伦'&&prop==='察'?review.inspect(name,literal,reads,latest,e):(!p.frames[i].extra||redPayload)&&!pair&&rows[byOp.get(op)]?.group==='控制字'?control(e,literal,prop,p.frames[i].extra):null;
   if(rows[byOp.get(op)]?.scope==='07'&&prop==='量'&&literal==='档'){
     if(pair||p.frames[i].extra.length!==6)throw Error('量档附料须依次给容量、前量和本量，不能外填两问');
     const [cap,prev,now]=p.frames[i].extra.match(/../g).map(t=>parseInt(t,16));
     e.meter=writeSize(cap,now,prev);auto=[sizeEvidence(op,e.meter),'登记量']
   }
   if(auto)[u,source]=auto;
   else if(pair){u=pair;source='另给'}
   else if(op==='零'&&prop==='验'&&literal===ptr&&!p.frames[i].extra){
     const off=latest(name)?.[0],item=events.findLast(t=>t.offset===off);
     if(item?.resolved!=null){u=[1,+(item.resolved===0)];source='据值'}else{u=[null,null];source='未解指'}
   }
   else if(q.length===2&&['辨','妙'].includes(op)){
    const [a,b]=q.map(r=>r[1]);
    u=op==='辨'?[same(a,target),same(b,target)]:a!==null&&b!==null?[+(a!==b),+([...a][0]!==[...b][0])]:[null,null];
    source='两读'
   }else{u=[null,null];source='待据'}
   const z=ask(op,u);Object.assign(e,{bits:bits(u),result:z,source});
   if(source==='验瞬'&&z===1&&p.frames[i].extra){
     e.reply=controlReply(e.lamp.data.length,p.frames[i].extra,replies.at(-1));replies.push(e.reply)
   }
   if(op==='妙'&&z===1){e.pointer={slot:'??',where:pair?[]:q.map(r=>r[0]),value:null};if(source==='外指'){e.pointer.port=literal;e.pointer.where=e.reads;e.pointer.bound=e.bound}marks.push([addr,e.pointer])}
  }
  review.observe(p.rows[i],e,reads,!!pair);
  events.push(e);agencyBit=0
 }
 return {awaitingWake,agencyBit,transfer,lanes:{主:Object.fromEntries(lanes.主),次:Object.fromEntries(lanes.次)},owners:Object.fromEntries(owners),dreamDepth,scene:Object.fromEntries(scene),flow,marks,events,projections,replies,review:review.report()}
}
function circuit(mask,xy,a=0){
 let s=parseInt(xy,2)*2+a,moves=[{word:'',state:s.toString(2).padStart(3,'0')}];
 if(!/^[01]{2}$/.test(xy))return [];
 for(let step of masks[mask]){
  let u=s>>2,v=(s>>1)&1,w=s&1;
  if(step==='A'){w^=u&v;v^=u}else{u^=v;v^=1}
  s=4*u+2*v+w;moves.push({word:step,state:s.toString(2).padStart(3,'0')})
 }
 return moves
}
scope.Assembly={routeOperand,channels,channelIds,channelCodes,instruments,fromRecord,Boundary,writeSize,sizeEvidence,transferRegister,transferSymbol,inspectBody,escapeBody,toWords,toBytes,rawTel,inspectAddress,inboundMessage,testLevel,transmit,branchdepth,horizon,capacity,glyphStep,formChars,extend,classify,clockConfig,trialBlock,controlReply,displayClock,concentrationCheck,eraserCheck,qraw,display,decodeGate,simulate,gateDump,rows,programs,masks,byOp,roles,hex,label,escapeCell,safe,clean,pack,unpack,frameObject,parse,parseHex,decompile,listing,execute,ask,circuit,bits};
})(globalThis);
